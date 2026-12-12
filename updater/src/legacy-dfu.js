/*
 * Legacy Nordic DFU over Web Bluetooth.
 *
 * Protocol: Nordic nRF5 SDK legacy DFU (service 0x1530).
 * Adapted from the MIT-licensed "web-bluetooth-dfu" legacy implementation
 * (Copyright (c) 2017 Rob Moran) and Nordic's public DFU documentation.
 * This file is GPL-3.0 like the rest of this project; the MIT notice above
 * is retained for the protocol/implementation provenance.
 */

const SERVICE_UUID = '00001530-1212-efde-1523-785feabcd123';
const CONTROL_UUID = '00001531-1212-efde-1523-785feabcd123';
const PACKET_UUID = '00001532-1212-efde-1523-785feabcd123';
const VERSION_UUID = '00001534-1212-efde-1523-785feabcd123';

const OP = {
  START_DFU: 1,
  INITIALIZE_DFU_PARAMETERS: 2,
  RECEIVE_FIRMWARE_IMAGE: 3,
  VALIDATE_FIRMWARE: 4,
  ACTIVATE_IMAGE_AND_RESET: 5,
  RESET_SYSTEM: 6,
  REPORT_RECEIVED_IMAGE_SIZE: 7,
  PACKET_RECEIPT_NOTIFICATION_REQUEST: 8,
  RESPONSE_CODE: 16,
  PACKET_RECEIPT_NOTIFICATION: 17,
};

const IMAGE_TYPE_APPLICATION = 4;
const PACKET_SIZE = 20;
const NOTIFY_STEPS = 40;

export const LEGACY_DFU_SERVICE = SERVICE_UUID;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// CRC-CCITT (0xFFFF), the checksum used by Nordic's legacy DFU init packet.
export function crc16(data) {
  const view = new Uint8Array(data);
  let crc = 0xFFFF;
  for (let i = 0; i < view.byteLength; i++) {
    crc = ((crc >> 8) & 0x00FF) | ((crc << 8) & 0xFF00);
    crc ^= view[i];
    crc ^= (crc & 0x00FF) >> 4;
    crc ^= (crc << 8) << 4;
    crc ^= ((crc & 0x00FF) << 4) << 1;
  }
  return crc & 0xFFFF;
}

function makeInitPacket(image) {
  const buffer = new ArrayBuffer(14);
  const v = new DataView(buffer);
  v.setUint16(0, 0xFFFF, true);          // device type: any
  v.setUint16(2, 0xFFFF, true);          // device revision: any
  v.setUint32(4, 0xFFFFFFFF, true);      // app version: any
  v.setUint16(8, 1, true);               // one SoftDevice entry
  v.setUint16(10, 0xFFFE, true);         // any SoftDevice
  v.setUint16(12, crc16(image), true);
  return buffer;
}

export async function legacyUpdate(device, image, { log = () => {}, progress = () => {} } = {}) {
  if (!device) throw new Error('ไม่มีอุปกรณ์ DFU');
  if (!image || !image.byteLength) throw new Error('ไม่มี image firmware');

  let server = null;
  let control = null;
  let packet = null;
  let notificationHandler = null;
  const responseWaiters = new Map();
  let prnWaiter = null;
  let disconnected = false;

  const disconnectedPromise = new Promise((resolve) => {
    device.addEventListener('gattserverdisconnected', () => {
      disconnected = true;
      resolve();
    }, { once: true });
  });

  function onNotification(event) {
    const view = event.target.value;
    const opcode = view.getUint8(0);

    if (opcode === OP.RESPONSE_CODE) {
      const req = view.getUint8(1);
      const result = view.getUint8(2);
      const payload = new DataView(view.buffer, view.byteOffset + 3, Math.max(0, view.byteLength - 3));
      const waiter = responseWaiters.get(req);
      if (waiter) {
        responseWaiters.delete(req);
        if (result === 1) waiter.resolve(payload);
        else waiter.reject(new Error(`Legacy DFU: response ${req} error ${result}`));
      } else {
        log(`Legacy DFU: response ${req} result ${result}`);
      }
      return;
    }

    if (opcode === OP.PACKET_RECEIPT_NOTIFICATION) {
      const bytes = view.byteLength >= 5 ? view.getUint32(1, true) : 0;
      if (prnWaiter) {
        const resolve = prnWaiter;
        prnWaiter = null;
        resolve(bytes);
      } else {
        log(`Legacy DFU: PRN ${bytes}`);
      }
      return;
    }

    log(`Legacy DFU: notification ${opcode}`);
  }

  function waitResponse(opcode, timeoutMs = 12000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        responseWaiters.delete(opcode);
        reject(new Error(`Legacy DFU: timeout waiting response ${opcode}`));
      }, timeoutMs);
      responseWaiters.set(opcode, {
        resolve: (payload) => { clearTimeout(timer); resolve(payload); },
        reject: (err) => { clearTimeout(timer); reject(err); },
      });
    });
  }

  async function sendControl(bytes, expected = bytes[0], timeoutMs = 12000) {
    const response = waitResponse(expected, timeoutMs);
    await control.writeValue(new Uint8Array(bytes));
    return response;
  }

  function waitPrn(timeoutMs = 15000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        prnWaiter = null;
        reject(new Error('Legacy DFU: timeout waiting packet receipt'));
      }, timeoutMs);
      prnWaiter = (bytes) => { clearTimeout(timer); resolve(bytes); };
    });
  }

  try {
    server = await device.gatt.connect();
    // BlueZ/Chrome need a moment to refresh the GATT cache after the app
    // reboots into the bootloader.
    await sleep(1200);
    const service = await server.getPrimaryService(SERVICE_UUID);
    control = await service.getCharacteristic(CONTROL_UUID);
    packet = await service.getCharacteristic(PACKET_UUID);

    let major = 6;
    let minor = 0;
    try {
      const version = await service.getCharacteristic(VERSION_UUID);
      const value = await version.readValue();
      major = value.getUint8(0);
      minor = value.getUint8(1);
    } catch {
      log('Legacy DFU: no version characteristic, assuming 6.0');
    }
    log(`Legacy DFU: version ${major}.${minor}, image ${image.byteLength} bytes`);

    await control.startNotifications();
    notificationHandler = onNotification;
    control.addEventListener('characteristicvaluechanged', notificationHandler);

    await sendControl([OP.START_DFU, IMAGE_TYPE_APPLICATION]);

    const sizes = new ArrayBuffer(12);
    const sv = new DataView(sizes);
    sv.setUint32(0, 0, true);                  // SoftDevice length
    sv.setUint32(4, 0, true);                  // bootloader length
    sv.setUint32(8, image.byteLength, true);   // application length
    await packet.writeValue(sizes);

    if (major > 6) {
      await sendControl([OP.INITIALIZE_DFU_PARAMETERS, 0]);
      await packet.writeValue(makeInitPacket(image));
      await sendControl([OP.INITIALIZE_DFU_PARAMETERS, 1]);
    }

    let interval = Math.floor(image.byteLength / (PACKET_SIZE * NOTIFY_STEPS));
    if (interval < 1) interval = 1;
    if (interval > 0xFFFF) interval = 0xFFFF;
    const prn = new Uint8Array(3);
    prn[0] = OP.PACKET_RECEIPT_NOTIFICATION_REQUEST;
    prn[1] = interval & 0xFF;
    prn[2] = (interval >> 8) & 0xFF;
    await sendControl(prn);

    await sendControl([OP.RECEIVE_FIRMWARE_IMAGE]);

    progress(0, image.byteLength);
    let sent = 0;
    for (let offset = 0; offset < image.byteLength; offset += PACKET_SIZE) {
      const end = Math.min(offset + PACKET_SIZE, image.byteLength);
      const chunk = image.slice(offset, end);
      const willTriggerPrn = ((sent + 1) % interval === 0) && (end < image.byteLength);
      const prnPromise = willTriggerPrn ? waitPrn() : null;
      await packet.writeValue(chunk);
      sent++;
      progress(end, image.byteLength);
      if (prnPromise) await prnPromise;
    }

    const sizeResponse = await sendControl([OP.REPORT_RECEIVED_IMAGE_SIZE]);
    const received = sizeResponse.byteLength >= 4 ? sizeResponse.getUint32(0, true) : 0;
    log(`Legacy DFU: device received ${received}/${image.byteLength} bytes`);
    if (received !== image.byteLength) {
      throw new Error(`Legacy DFU: ขนาดไม่ตรง (${received}/${image.byteLength})`);
    }

    await sendControl([OP.VALIDATE_FIRMWARE]);
    await sendControl([OP.ACTIVATE_IMAGE_AND_RESET]);
    log('Legacy DFU: activate/reset sent');
    await Promise.race([disconnectedPromise, sleep(4000)]);
    return true;
  } finally {
    if (control && notificationHandler) {
      try { control.removeEventListener('characteristicvaluechanged', notificationHandler); } catch {}
    }
    if (!disconnected && server && server.device && server.device.gatt.connected) {
      try { server.device.gatt.disconnect(); } catch {}
    }
  }
}

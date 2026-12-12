import JSZip from 'jszip';
import CRC32 from 'crc-32';
import SecureDfu from 'web-bluetooth-dfu';
import { legacyUpdate, LEGACY_DFU_SERVICE } from './legacy-dfu.js';

const MANIFEST_URL = 'https://raw.githubusercontent.com/petchin/aprs-lora-techo/main/latest.json';

export function initUpdater() {
  const $ = (id) => document.getElementById(id);
  const statusEl = $('status');
  const logEl = $('log');
  const barEl = $('bar');
  const progressEl = $('progress');
  const versionEl = $('version');
  const devicesEl = $('devices');
  const backupStatusEl = $('backupStatus');
  const testStatusEl = $('testStatus');
  const DFU_SERVICE = '0000fe59-0000-1000-8000-00805f9b34fb';
  const CFG_SERVICE = 'f4e40001-7e5c-4b8a-9c1d-2a4f4c454b00';
  const CFG_RX = 'f4e40002-7e5c-4b8a-9c1d-2a4f4c454b00';
  const CFG_TX = 'f4e40003-7e5c-4b8a-9c1d-2a4f4c454b00';
  let selectedDfu = null;
  if (!statusEl || !devicesEl) return;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  let manifest = null;
  let busy = false;

  function setStatus(msg, cls = '') {
    statusEl.textContent = msg;
    statusEl.className = 'status ' + cls;
  }

  function log(msg) {
    const t = new Date().toLocaleTimeString();
    logEl.textContent += `[${t}] ${msg}\n`;
    logEl.scrollTop = logEl.scrollHeight;
  }

  function setProgress(current, total) {
    const pct = total ? Math.round((current / total) * 100) : 0;
    barEl.style.width = pct + '%';
    progressEl.textContent = total ? `${pct}% · ${current}/${total} bytes` : '';
  }

  async function loadManifest() {
    setStatus('กำลังดึงข้อมูลเวอร์ชันจาก GitHub…');
    try {
      const r = await fetch(MANIFEST_URL + '?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      manifest = await r.json();
      versionEl.textContent = `Firmware ล่าสุด: ${manifest.version} (${manifest.released})`;
      renderDevices();
      setStatus('พร้อมอัปเดต — เลือกเวอร์ชันแล้วกด Connect & Update', 'ok');
    } catch (e) {
      setStatus('ดึง manifest ไม่ได้: ' + e.message, 'err');
      log('manifest error: ' + e.message);
    }
  }

  function renderDevices() {
    devicesEl.innerHTML = '';
    for (const key of ['full', 'full_v7', 'min']) {
      const d = manifest[key];
      if (!d) continue;
      const card = document.createElement('div');
      card.className = 'device';
      card.innerHTML = `
        <div class="device-head">
          <strong>${d.label}</strong>
          <span class="ver">${d.version}</span>
        </div>
        <div class="device-sub">DFU .zip · SHA256 ${d.sha256.slice(0, 12)}…</div>
        <button data-key="${key}">Secure BLE</button>
        <button class="alt" data-legacy="${key}">Legacy DFU (BLE)</button>
        <button class="alt" data-usb="${key}">USB UF2</button>
      `;
      card.querySelector('button[data-key]').addEventListener('click', () => update(d));
      card.querySelector('button[data-legacy]').addEventListener('click', () => updateLegacy(d));
      card.querySelector('button[data-usb]').addEventListener('click', () => updateUsb(d));
      devicesEl.appendChild(card);
    }
  }

  async function fetchPackage(url) {
    log('ดาวน์โหลดแพ็กเกจ: ' + url);
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error('ดาวน์โหลดไม่สำเร็จ HTTP ' + r.status);
    return await r.arrayBuffer();
  }

  async function sha256(buffer) {
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  async function parsePackage(buffer) {
    const zip = await JSZip.loadAsync(buffer);
    const manifestFile = zip.file('manifest.json');
    if (!manifestFile) throw new Error('ไม่พบ manifest.json ในแพ็กเกจ DFU');
    const m = JSON.parse(await manifestFile.async('string')).manifest;
    const app = m.application;
    if (!app) throw new Error('แพ็กเกจนี้ไม่มี application image');
    const init = await zip.file(app.dat_file).async('arraybuffer');
    const image = await zip.file(app.bin_file).async('arraybuffer');
    return { init, image };
  }

  function setBackup(msg, cls = '') {
    backupStatusEl.textContent = msg;
    backupStatusEl.className = 'status ' + cls;
  }

  function setTest(msg, cls = '') {
    testStatusEl.textContent = msg;
    testStatusEl.className = 'status ' + cls;
  }

  async function backupConfig() {
    if (!navigator.bluetooth) {
      setBackup('เบราว์เซอร์ไม่รองรับ Web Bluetooth', 'err');
      return;
    }
    try {
      setBackup('เลือก T-Echo (โหมดแอป) ในหน้าต่าง Bluetooth…');
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: 'T-Echo' }],
        optionalServices: [CFG_SERVICE],
      });
      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(CFG_SERVICE);
      const rx = await service.getCharacteristic(CFG_RX);
      const tx = await service.getCharacteristic(CFG_TX);
      await tx.startNotifications();

      let buffer = '';
      let config = null;
      let done;
      const finished = new Promise((resolve) => { done = resolve; });
      const decoder = new TextDecoder();
      const handler = (event) => {
        const v = event.target.value;
        buffer += decoder.decode(new Uint8Array(v.buffer, v.byteOffset, v.byteLength), { stream: true });
        let i;
        while ((i = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, i).trim();
          buffer = buffer.slice(i + 1);
          if (!line) continue;
          try {
            const msg = JSON.parse(line);
            if (msg.config) { config = msg.config; done(); }
          } catch {}
        }
      };
      tx.addEventListener('characteristicvaluechanged', handler);
      await rx.writeValue(new TextEncoder().encode('{"cmd":"get"}\n'));
      await Promise.race([
        finished,
        new Promise((_, reject) => setTimeout(() => reject(new Error('อ่าน config ไม่ตอบกลับภายใน 5 วินาที')), 5000)),
      ]);
      tx.removeEventListener('characteristicvaluechanged', handler);
      device.gatt.disconnect();
      if (!config) throw new Error('ไม่ได้รับ config จากอุปกรณ์');

      const blob = new Blob([JSON.stringify({ exported: new Date().toISOString(), config }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `aprs-techo-config-before-update-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      setBackup('สำรอง config สำเร็จ — เก็บไฟล์ไว้ก่อนอัปเดต', 'ok');
      log('backup config: ' + a.download);
    } catch (e) {
      const m = e && e.message ? e.message : String(e);
      if (m.includes('GATT Server is disconnected') || m.includes('Cannot retrieve services')) {
        setBackup('GATT หลุดก่อนอ่านค่า — ให้ Pair T-Echo ใน Bluetooth ของระบบก่อน (PIN 123456), ปิดแอป BLE อื่น แล้ว refresh หน้านี้', 'err');
      } else {
        setBackup('สำรองไม่สำเร็จ: ' + m, 'err');
      }
      log('backup error: ' + (e && e.stack ? e.stack : e));
    }
  }



  async function enterBleOta() {
    if (!navigator.bluetooth) {
      setStatus('เบราว์เซอร์นี้ไม่รองรับ Web Bluetooth — ใช้ Chrome/Edge', 'err');
      return;
    }
    if (busy) return;
    busy = true;
    devicesEl.querySelectorAll('button').forEach((b) => (b.disabled = true));
    let device = null;
    try {
      setStatus('เลือก T-Echo (โหมดแอป) ในหน้าต่าง Bluetooth…');
      device = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: 'T-Echo' }],
        optionalServices: [CFG_SERVICE],
      });
      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(CFG_SERVICE);
      const rx = await service.getCharacteristic(CFG_RX);
      const tx = await service.getCharacteristic(CFG_TX);
      await tx.startNotifications();
      await rx.writeValue(new TextEncoder().encode('{"cmd":"ota"}\n'));
      log('BLE OTA: command sent to ' + (device.name || device.id));
      setStatus('ส่งคำสั่ง OTA แล้ว — บอร์ดจะ reboot เป็น AdaDFU; รอ 2–3 วินาที แล้วกด Connect & Update (BLE)', 'ok');
      await sleep(1500);
    } catch (e) {
      const m = e && e.message ? e.message : String(e);
      setStatus('สั่ง OTA ทาง Bluetooth ไม่สำเร็จ: ' + m, 'err');
      log('enter BLE OTA error: ' + (e && e.stack ? e.stack : e));
    } finally {
      try { if (device && device.gatt.connected) device.gatt.disconnect(); } catch {}
      busy = false;
      devicesEl.querySelectorAll('button').forEach((b) => (b.disabled = false));
    }
  }

  async function enterUsbDfu() {
    if (!navigator.serial) {
      setStatus('เบราว์เซอร์นี้ไม่รองรับ Web Serial — ใช้ Chrome/Edge บนคอมพิวเตอร์', 'err');
      return;
    }
    if (busy) return;
    busy = true;
    devicesEl.querySelectorAll('button').forEach((b) => (b.disabled = true));
    let port = null;
    try {
      setStatus('เลือกพอร์ต USB ของ T-Echo (โหมดแอป)…');
      port = await navigator.serial.requestPort();
      await port.open({ baudRate: 115200 });
      try { await port.setSignals({ dataTerminalReady: true, requestToSend: true }); } catch {}
      const writer = port.writable.getWriter();
      await writer.write(new TextEncoder().encode('dfu confirm\n'));
      writer.releaseLock();
      setStatus('ส่งคำสั่งเข้า UF2 แล้ว — รอไดรฟ์ NICENANO/TECHOBOOT แล้วกด “USB UF2”', 'ok');
      log('USB: sent dfu confirm');
      await sleep(1500);
    } catch (e) {
      const m = e && e.message ? e.message : String(e);
      setStatus('สั่งเข้า UF2 ไม่สำเร็จ: ' + m, 'err');
      log('USB DFU error: ' + (e && e.stack ? e.stack : e));
    } finally {
      if (port) { try { await port.close(); } catch {} }
      busy = false;
      devicesEl.querySelectorAll('button').forEach((b) => (b.disabled = false));
    }
  }


  async function updateLegacy(deviceInfo) {
    if (busy) return;
    if (!navigator.bluetooth) {
      setStatus('เบราว์เซอร์นี้ไม่รองรับ Web Bluetooth — ใช้ Chrome/Edge', 'err');
      return;
    }
    busy = true;
    barEl.style.width = '0%';
    progressEl.textContent = '';
    devicesEl.querySelectorAll('button').forEach((b) => (b.disabled = true));
    try {
      setStatus('เลือก AdaDFU (Legacy DFU) ในหน้าต่าง Bluetooth…');
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [LEGACY_DFU_SERVICE] }, { namePrefix: 'AdaDFU' }],
        optionalServices: [LEGACY_DFU_SERVICE],
      });
      log('Legacy DFU device: ' + (device.name || device.id));

      setStatus('ดาวน์โหลดและตรวจแพ็กเกจ…');
      const zipBuf = await fetchPackage(deviceInfo.dfu);
      const actual = await sha256(zipBuf);
      if (deviceInfo.sha256 && actual !== deviceInfo.sha256) {
        throw new Error(`SHA256 ไม่ตรง (ได้ ${actual.slice(0, 16)}…)`);
      }
      const { image } = await parsePackage(zipBuf);
      log(`Legacy image: ${image.byteLength} bytes`);

      setStatus('กำลังอัปเดต Legacy DFU — ห้ามปิดหน้าหรือออกจากระยะ');
      await legacyUpdate(device, image, {
        log,
        progress: (current, total) => setProgress(current, total),
      });
      setProgress(1, 1);
      setStatus('อัปเดต Legacy DFU เสร็จ! บอร์ดจะรีสตาร์ท', 'ok');
    } catch (e) {
      let m = e && e.message ? e.message : String(e);
      if (m.includes('No Services matching') || m.includes('not found')) {
        m = 'ไม่พบ Legacy DFU service 0x1530 — ตรวจว่าเลือก AdaDFU และบอร์ดอยู่ในโหมด OTA';
      }
      setStatus('Legacy DFU ล้มเหลว: ' + m, 'err');
      log('Legacy DFU error: ' + (e && e.stack ? e.stack : e));
    } finally {
      busy = false;
      devicesEl.querySelectorAll('button').forEach((b) => (b.disabled = false));
    }
  }

  async function updateUsb(deviceInfo) {
    if (busy) return;
    if (!window.showDirectoryPicker) {
      setStatus('เบราว์เซอร์นี้ไม่รองรับการเลือกโฟลเดอร์/ไดรฟ์ — ใช้ Chrome/Edge บนคอมพิวเตอร์ หรือลาก .uf2 ลงไดรฟ์เอง', 'err');
      return;
    }
    if (!deviceInfo || !deviceInfo.uf2) {
      setStatus('manifest ไม่มีไฟล์ .uf2 สำหรับเวอร์ชันนี้', 'err');
      return;
    }
    busy = true;
    barEl.style.width = '0%';
    progressEl.textContent = '';
    devicesEl.querySelectorAll('button').forEach((b) => (b.disabled = true));
    try {
      setStatus('เลือกไดรฟ์ UF2 (NICENANO / TECHOBOOT / NRF52) ในหน้าต่างที่เปิด…');
      // Debe llamarse sin await antes (gesto de usuario).
      const dir = await window.showDirectoryPicker({ mode: 'readwrite' });
      if (!/NICENANO|TECHOBOOT|NRF52|UF2/i.test(dir.name || '')) {
        if (!confirm(`ไดรฟ์ที่เลือกชื่อ "${dir.name || '?'}" ไม่ดูเหมือนไดรฟ์ UF2 ของ T-Echo. ดำเนินการต่อหรือไม่?`)) {
          throw new Error('ยกเลิก: ไม่ใช่ไดรฟ์ UF2');
        }
      }
      setStatus('ดาวน์โหลด .uf2…');
      const buf = await fetchPackage(deviceInfo.uf2);
      setStatus('กำลังเขียน firmware.uf2 ลงไดรฟ์…');
      const fh = await dir.getFileHandle('firmware.uf2', { create: true });
      const w = await fh.createWritable();
      await w.write(buf);
      await w.close();
      setProgress(1, 1);
      setStatus('เขียน .uf2 สำเร็จ — บอร์ดจะรีสตาร์ทเอง', 'ok');
      log('USB UF2: wrote firmware.uf2 (' + buf.byteLength + ' bytes)');
    } catch (e) {
      const m = e && e.message ? e.message : String(e);
      if (e && e.name === 'AbortError') setStatus('ยกเลิกการเลือกไดรฟ์', 'err');
      else setStatus('USB UF2 ไม่สำเร็จ: ' + m, 'err');
      log('USB UF2 error: ' + (e && e.stack ? e.stack : e));
    } finally {
      busy = false;
      devicesEl.querySelectorAll('button').forEach((b) => (b.disabled = false));
    }
  }

  async function testConnection() {
    if (!navigator.bluetooth) {
      setTest('เบราว์เซอร์ไม่รองรับ Web Bluetooth', 'err');
      return;
    }
    try {
      setTest('เลือกอุปกรณ์ DFU (AdaDFU) ในหน้าต่าง Bluetooth…');
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [DFU_SERVICE] }, { namePrefix: 'AdaDFU' }],
        optionalServices: [DFU_SERVICE],
      });
      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(DFU_SERVICE);
      const chars = await service.getCharacteristics();
      selectedDfu = device;
      setTest(`เชื่อมต่อสำเร็จ: ${device.name || device.id} (DFU service, ${chars.length} characteristics) — พร้อมอัปเดต`, 'ok');
      log('test DFU OK: ' + (device.name || device.id));
    } catch (e) {
      let m = e && e.message ? e.message : String(e);
      if (m.includes('Unable to find DFU service')) {
        m = 'ไม่พบ DFU service — อุปกรณ์ที่เลือกอาจเป็นโหมดแอป T-Echo. สั่งเข้า OTA ก่อน หรือใช้ USB UF2';
      }
      setTest('ทดสอบไม่สำเร็จ: ' + m, 'err');
      log('test DFU error: ' + (e && e.stack ? e.stack : e));
    }
  }

  async function update(deviceInfo) {
    if (busy) return;
    if (!navigator.bluetooth) {
      setStatus('เบราว์เซอร์นี้ไม่รองรับ Web Bluetooth — ใช้ Chrome/Edge บน Android หรือคอมพิวเตอร์', 'err');
      return;
    }

    busy = true;
    barEl.style.width = '0%';
    progressEl.textContent = '';
    devicesEl.querySelectorAll('button').forEach((b) => (b.disabled = true));
    try {
      // ถ้าเพิ่งทดสอบเชื่อมต่อไว้ ให้ใช้ device เดิมได้เลย; ถ้าไม่มีค่อยเลือกใหม่
      let device = selectedDfu;
      if (!device || !device.gatt.connected) {
        setStatus('เลือกอุปกรณ์ DFU (AdaDFU) ในหน้าต่าง Bluetooth…');
        device = await navigator.bluetooth.requestDevice({
          filters: [{ services: [DFU_SERVICE] }, { namePrefix: 'AdaDFU' }],
          optionalServices: [DFU_SERVICE],
        });
        selectedDfu = device;
      }
      log('เลือกอุปกรณ์: ' + (device.name || device.id));

      setStatus('ดาวน์โหลดและตรวจแพ็กเกจ…');
      const zipBuf = await fetchPackage(deviceInfo.dfu);
      const actual = await sha256(zipBuf);
      if (deviceInfo.sha256 && actual !== deviceInfo.sha256) {
        throw new Error(`SHA256 ไม่ตรง (ได้ ${actual.slice(0, 16)}…)`);
      }
      log('SHA256 ถูกต้อง: ' + actual.slice(0, 16) + '…');
      const { init, image } = await parsePackage(zipBuf);
      log(`แพ็กเกจพร้อม: init ${init.byteLength} B, image ${image.byteLength} B`);

      const dfu = new SecureDfu(CRC32.buf);
      dfu.addEventListener('log', (e) => log(e.message));
      dfu.addEventListener('progress', (e) => setProgress(e.currentBytes, e.totalBytes));

      setStatus('กำลังอัปเดต — ห้ามปิดหน้าหรือออกจากระยะ');
      await dfu.update(device, init, image);
      setProgress(1, 1);
      setStatus('อัปเดตเสร็จ! บอร์ดจะรีสตาร์ทเป็นเฟิร์มแวร์ใหม่', 'ok');
      log('อัปเดตเสร็จสมบูรณ์');
    } catch (e) {
      let m = e && e.message ? e.message : String(e);
      if (m.includes('Unable to find DFU service')) {
        m = 'อุปกรณ์ที่เลือกไม่ใช่ AdaDFU (อาจเป็นโหมดแอป T-Echo). กด "เชื่อม Bluetooth → สั่งเข้า OTA" ก่อน แล้วเลือก AdaDFU; ถ้าไม่ขึ้นให้ใช้ USB UF2';
      }
      setStatus('ล้มเหลว: ' + m, 'err');
      log('error: ' + (e && e.stack ? e.stack : e));
    } finally {
      busy = false;
      devicesEl.querySelectorAll('button').forEach((b) => (b.disabled = false));
    }
  }

  $('testDfu').addEventListener('click', testConnection);
  $('enterUsbDfu').addEventListener('click', enterUsbDfu);
  $('enterOtaBle').addEventListener('click', enterBleOta);
  $('backupCfg').addEventListener('click', backupConfig);

  loadManifest();
}

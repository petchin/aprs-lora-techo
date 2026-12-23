const CFG_SERVICE = 'f4e40001-7e5c-4b8a-9c1d-2a4f4c454b00';
const CFG_RX = 'f4e40002-7e5c-4b8a-9c1d-2a4f4c454b00';
const CFG_TX = 'f4e40003-7e5c-4b8a-9c1d-2a4f4c454b00';

const BW_OPTIONS = [
  { value: '62.5', label: '62.5 kHz' },
  { value: '125', label: '125 kHz (ค่าเริ่มต้น)' },
  { value: '250', label: '250 kHz' },
  { value: '500', label: '500 kHz' },
];

const PROFILE_NAMES = ['สถานี / Digi (Fixed)', 'เดิน (Walking)', 'จักรยาน (Bicycle)', 'รถ (Car)', 'มอเตอร์ไซค์ (Motorcycle)'];
const PROFILE_DEFAULT_SSID = [0, 0, 0, 0, 0];
const PROFILE_DEFAULT_SYMBOL = ['/#', '/[', '/b', '/>', '/<'];

// ★ ครบทุกคีย์ที่ firmware ยอมรับผ่าน config protocol (ยกเว้น tocall ที่ถูกล็อก
//   โดยเจตนา และ sotaRecent/sotaLast ที่เป็นค่าที่ firmware เขียนเอง)
//   ถ้าเพิ่มคีย์ใหม่ใน config.cpp ให้เพิ่มในตารางนี้ด้วย
const CFG_GROUPS = [
  {
    title: 'สถานี / APRS',
    fields: [
      { key: 'callsign', label: 'Callsign', type: 'text', maxlength: 15, placeholder: 'E23BMY-12', value: 'E23BMY-12', skipEmpty: true },
      { key: 'status', label: 'Status', type: 'text', maxlength: 63, placeholder: 'APRS-TH', value: 'APRS-TH', wide: true },
      { key: 'comment', label: 'Comment (beacon)', type: 'text', maxlength: 63, placeholder: 'APRS-TH T-Echo Plus 433.775', value: 'APRS-TH T-Echo Plus 433.775', wide: true },
      { key: 'msgText', label: 'ข้อความด่วน (Quick message)', type: 'text', maxlength: 47, wide: true },
      { key: 'msgRetries', label: 'Retries', type: 'int', min: 0, max: 5, step: 1, value: 3, help: 'จำนวนครั้งที่ส่งซ้ำเมื่อไม่มี ACK' },
      { key: 'symbol', label: 'Symbol code', type: 'text', maxlength: 1, placeholder: '#', value: '#', skipEmpty: true, help: 'รหัสไอคอน APRS 1 ตัวอักษร — ถ้าใช้ไอคอนตามโปรไฟล์ ให้คง #' },
      { key: 'overlay', label: 'Overlay / table', type: 'text', maxlength: 1, placeholder: '/', value: '/', skipEmpty: true, help: '/, \\, 0-9 หรือ A-Z — ถ้าใช้ไอคอนตามโปรไฟล์ ให้คง /' },
      { key: 'beaconInterval', label: 'Beacon interval', type: 'int', min: 15, max: 240, step: 5, value: 30, help: 'นาที (ขั้นต่ำ 15)' },
      { key: 'latitude', label: 'Latitude', type: 'float', min: -90, max: 90, step: 0.000001, value: 0, help: 'ละติจูดคงที่ (ถ้าไม่ใช้ GPS)' },
      { key: 'longitude', label: 'Longitude', type: 'float', min: -180, max: 180, step: 0.000001, value: 0, help: 'ลองจิจูดคงที่' },
      { key: 'posAmbiguity', label: 'Position ambiguity', type: 'int', min: 0, max: 4, step: 1, value: 0, help: '0 = แสดงเต็ม, 4 = ปิดหลักมากสุด' },
      { key: 'compressedPos', type: 'check', label: 'ส่งพิกัดแบบ compressed APRS' },
      { key: 'queriesEnabled', type: 'check', label: 'ตอบคำถาม ?APRS? / ?APRSP? / ?APRSD?' },
    ],
  },
  {
    title: 'เส้นทาง APRS (path)',
    fields: [
      { key: 'path', label: 'Path หลัก', type: 'text', maxlength: 31, value: 'WIDE1-1', wide: true, help: 'ใช้เป็นค่าสำรองเมื่อ path ของโหมดนั้นว่าง' },
      { key: 'pathDigi', label: 'Path โหมด Digi', type: 'text', maxlength: 31, value: 'WIDE1-1', placeholder: 'WIDE1-1' },
      { key: 'pathTracker', label: 'Path โหมด Tracker', type: 'text', maxlength: 31, value: 'WIDE1-1,WIDE2-1', placeholder: 'WIDE1-1,WIDE2-1' },
      { key: 'pathBoth', label: 'Path โหมด Both', type: 'text', maxlength: 31, value: 'WIDE1-1,WIDE2-1', placeholder: 'WIDE1-1,WIDE2-1' },
    ],
  },
  {
    title: 'โหมด / Digipeater / USB TNC',
    fields: [
      { key: 'mode', label: 'โหมดหลัก', type: 'select', numeric: 'int', value: '2', options: [
        { value: '2', label: 'Digi + Tracker (Both)' },
        { value: '1', label: 'Tracker only' },
        { value: '0', label: 'Digipeater only' },
      ] },
      { key: 'digiMode', label: 'Digipeater', type: 'select', numeric: 'int', value: '2', options: [
        { value: '2', label: 'WIDE1-1 + WIDE2' },
        { value: '1', label: 'WIDE1-1' },
        { value: '0', label: 'Off' },
      ] },
      { key: 'digiAuto', type: 'check', label: 'Digi อัตโนมัติเมื่อไม่มี host/iGate' },
      { key: 'blacklist', label: 'Blacklist', type: 'text', maxlength: 63, wide: true, help: 'callsign คั่นด้วยช่องว่าง รองรับ *' },
      { key: 'txDisabled', type: 'check', label: 'Mute TX (หยุดส่งทั้งหมด แต่ยังรับได้)' },
      { key: 'tncProtocol', label: 'USB TNC', type: 'select', numeric: 'int', value: '0', options: [
        { value: '0', label: 'Off (JSON/CLI)' },
        { value: '1', label: 'TNC2 text' },
        { value: '2', label: 'KISS' },
      ] },
    ],
  },
  {
    title: 'วิทยุ LoRa',
    fields: [
      { key: 'frequency', label: 'Frequency', type: 'int', min: 430000000, max: 928000000, step: 1000, value: 433775000, help: 'Hz — ค่าเริ่มต้น 433775000' },
      { key: 'spreadingFactor', label: 'Spreading Factor', type: 'int', min: 5, max: 12, step: 1, value: 12 },
      { key: 'codingRate4', label: 'Coding Rate', type: 'int', min: 5, max: 8, step: 1, value: 5, help: '5 = 4/5, 8 = 4/8' },
      { key: 'signalBandwidth', label: 'Bandwidth', type: 'select', numeric: 'float', value: '125', options: BW_OPTIONS },
      { key: 'power', label: 'TX Power', type: 'int', min: 2, max: 22, step: 1, value: 20, help: 'dBm' },
      { key: 'cadActive', type: 'check', label: 'CAD (ฟังก่อนส่ง)', checked: true },
    ],
  },
  {
    title: 'Tracker / Smart Beacon',
    fields: [
      { key: 'trackerIntervalSecs', label: 'Tracker interval', type: 'int', min: 10, max: 3600, step: 10, value: 120, help: 'วินาที' },
      { key: 'trackerMinDistanceM', label: 'Min distance', type: 'int', min: 0, max: 5000, step: 50, value: 150, help: 'เมตร (0 = ปิด)' },
      { key: 'trackerMinSpacing', label: 'Min spacing', type: 'int', min: 10, max: 120, step: 5, value: 30, help: 'วินาที' },
      { key: 'smartBeaconPreset', label: 'โปรไฟล์ปัจจุบัน', type: 'select', numeric: 'int', value: '3', help: 'Walking/Bicycle/Car/Motorcycle — เปลี่ยนแล้ว SSID และไอคอนจะตามโปรไฟล์', options: [
        { value: '0', label: 'No profile (fixed/digi)' },
        { value: '1', label: 'Walking' },
        { value: '2', label: 'Bicycle' },
        { value: '3', label: 'Car' },
        { value: '4', label: 'Motorcycle' },
      ] },
      { key: 'sendAltitude', type: 'check', label: 'ส่งความสูง', checked: true },
      { key: 'gpsEco', type: 'check', label: 'GPS saver (duty-cycle)' },
      { key: 'trackerSleep', type: 'check', label: 'Sleep between beacons' },
      { key: 'gpsInDigi', type: 'check', label: 'ใช้ GPS ในโหมด Digi' },
      { key: 'heightCorrection', label: 'Height correction', type: 'int', min: -1000, max: 10000, step: 1, value: 0, help: 'เมตร' },
    ],
  },
  {
    title: 'โปรไฟล์การใช้งาน (SSID / SmartBeacon / ไอคอน)',
    fields: [{ type: 'profiles' }],
  },
  {
    title: 'เซนเซอร์ / Telemetry / แบตเตอรี่',
    fields: [
      { key: 'wxSensorActive', type: 'check', label: 'เปิด BME280 / ส่ง WX', checked: true },
      { key: 'sendBatteryTelemetry', type: 'check', label: 'ส่ง telemetry แบตเตอรี่', checked: true },
      { key: 'rssiComment', type: 'check', label: 'ขอ RSSI จาก iGate ใน beacon (ส่ง ?RSSI → ขึ้น [RSSI:-xx.xdBm])', checked: true },
      { key: 'wxIntervalMin', label: 'WX interval', type: 'int', min: 0, max: 720, step: 15, value: 55, help: 'นาที (0 = ส่งมือเท่านั้น)' },
      { key: 'telemetryIntervalMin', label: 'Telemetry interval', type: 'int', min: 0, max: 720, step: 15, value: 53, help: 'นาที (0 = ส่งมือเท่านั้น)' },
      { key: 'temperatureCorrection', label: 'Probe correction', type: 'float', min: -5, max: 5, step: 0.1, value: 0, help: '°C' },
      { key: 'chipTempOffset', label: 'Chip temp offset', type: 'float', min: -10, max: 10, step: 0.1, value: -3, help: '°C' },
      { key: 'batteryCal', label: 'Battery calibration', type: 'float', min: 0.8, max: 1.2, step: 0.01, value: 1.0 },
      { key: 'sleepCutMv', label: 'Sleep cutoff', type: 'int', min: 2500, max: 4200, step: 50, value: 3200, help: 'mV' },
      { key: 'sleepWakeMv', label: 'Sleep wake', type: 'int', min: 2600, max: 4500, step: 50, value: 3400, help: 'mV (ต้องมากกว่า cutoff)' },
    ],
  },
  {
    title: 'หน้าจอ / UI',
    fields: [
      { key: 'epdRotation', label: 'EPD rotation', type: 'select', numeric: 'int', value: '1', options: [
        { value: '1', label: '1 - ตั้งตรง (ค่าเริ่มต้น)' },
        { value: '2', label: '2 - หมุน 90°' },
        { value: '3', label: '3 - กลับหัว 180°' },
        { value: '0', label: '0 - หมุน 270°' },
      ] },
      { key: 'screenTimeoutSecs', label: 'Screen off', type: 'int', min: 0, max: 3600, step: 15, value: 0, help: 'วินาที (0 = ไม่ปิด)' },
      { key: 'sceneAutoAdvance', type: 'check', label: 'Carousel เปลี่ยนหน้าอัตโนมัติ', checked: true },
      { key: 'showRssi', type: 'check', label: 'แสดง RSSI บนหน้าจอ Home', checked: true },
      { key: 'popups', type: 'check', label: 'แสดง popup เหตุการณ์', checked: true },
      { key: 'sleepMsg', label: 'ข้อความตอน sleep', type: 'text', maxlength: 63, wide: true, placeholder: 'เช่น เบอร์โทรหรือข้อความสั้น ๆ' },
    ],
  },
  {
    title: 'Bluetooth และ Remote',
    fields: [
      { key: 'bleEnabled', type: 'check', label: 'เปิด Bluetooth (BLE Config/KISS)' },
      { key: 'blePin', label: 'BLE PIN', type: 'text', maxlength: 6, value: '123456', skipEmpty: true, help: 'ตัวเลข 6 หลัก' },
      { key: 'remoteEnabled', type: 'check', label: 'รับคำสั่งระยะไกลผ่าน APRS message' },
      { key: 'managers', label: 'Managers (ACL)', type: 'text', maxlength: 63, wide: true, placeholder: 'E23BMY E29ABC-7', help: 'callsign ที่อนุญาต คั่นด้วยช่องว่าง' },
    ],
  },
  {
    title: 'SOTA',
    fields: [
      { key: 'sotaPlan', label: 'Plan activation', type: 'text', maxlength: 39, wide: true, placeholder: 'F/PE-103,EA2,145500,SSB', help: ' summit,prefix,freq,mode' },
    ],
  },
];

export function initConfig() {
  const $ = (id) => document.getElementById(id);
  const connEl = $('cfgConn');
  const logEl = $('cfgLog');
  if (!connEl) return;

  let device = null;
  let rxChar = null;
  let txChar = null;
  let bleDisconnecting = false;
  let serialPort = null;
  let serialReader = null;
  let rxBuffer = '';
  let connected = false;
  let configLoaded = false;
  let configWait = null;
  let saveWait = null;
  let lastConfig = null;
  let transportName = '-';
  let rxBytes = 0;
  let rxLines = 0;
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  const fieldId = (key) => 'cfgf_' + key.replace(/[^A-Za-z0-9_]/g, '_');

  function renderField(f) {
    const id = fieldId(f.key);
    const hint = f.help ? `<span class="hint">${f.help}</span>` : '';
    const wide = f.wide ? ' wide' : '';
    if (f.type === 'check') {
      const checked = f.checked ? ' checked' : '';
      return `<label class="check${wide}"><input type="checkbox" id="${id}" data-cfg-key="${f.key}"${checked} /> ${f.label} ${hint}</label>`;
    }
    if (f.type === 'select') {
      const opts = f.options.map((o) => {
        const sel = String(o.value) === String(f.value ?? '') ? ' selected' : '';
        return `<option value="${o.value}"${sel}>${o.label}</option>`;
      }).join('');
      const num = f.numeric ? ` data-cfg-type="${f.numeric}"` : '';
      return `<label class="${wide}">${f.label} ${hint}<select id="${id}" data-cfg-key="${f.key}"${num}>${opts}</select></label>`;
    }
    const type = f.type === 'int' || f.type === 'float' ? 'number' : 'text';
    const attrs = [
      `type="${type}"`,
      `id="${id}"`,
      `data-cfg-key="${f.key}"`,
      f.type === 'int' || f.type === 'float' ? `data-cfg-type="${f.type}"` : '',
      f.min !== undefined ? `min="${f.min}"` : '',
      f.max !== undefined ? `max="${f.max}"` : '',
      f.step !== undefined ? `step="${f.step}"` : '',
      f.maxlength !== undefined ? `maxlength="${f.maxlength}"` : '',
      f.placeholder !== undefined ? `placeholder="${f.placeholder}"` : '',
      f.skipEmpty ? 'data-skip-empty="1"' : '',
      f.value !== undefined ? `value="${f.value}"` : '',
    ].filter(Boolean).join(' ');
    return `<label class="${wide}">${f.label} ${hint}<input ${attrs} /></label>`;
  }

  function renderProfiles() {
    return `<div class="wide"><div class="cfgprofiles">` + [0, 1, 2, 3, 4].map((i) => `
      <div class="cfgprofile">
        <h4>โปรไฟล์ ${i} — ${PROFILE_NAMES[i]}</h4>
        <div class="cfggrid">
          <label>SSID <span class="hint">0 = ใช้ callsign หลัก (E23BMY-12); 1–15 = แทน SSID</span><input type="number" min="0" max="15" step="1" data-profile="${i}" data-pkey="ssid" value="${PROFILE_DEFAULT_SSID[i]}" /></label>
          <label>Slow (s) <input type="number" min="0" max="3600" step="1" data-profile="${i}" data-pkey="slowSec" value="0" /></label>
          <label>Fast (s) <input type="number" min="0" max="3600" step="1" data-profile="${i}" data-pkey="fastSec" value="0" /></label>
          <label>Dist (m) <input type="number" min="0" max="5000" step="10" data-profile="${i}" data-pkey="distM" value="0" /></label>
          <label>ไอคอน APRS <span class="hint">ใช้เมื่อ Symbol/Overlay หลักเป็น # และ /</span><input type="text" maxlength="2" data-profile="${i}" data-pkey="symbol" value="${PROFILE_DEFAULT_SYMBOL[i]}" /></label>
        </div>
      </div>`).join('') + `</div></div>`;
  }

  function renderConfigFields() {
    const host = $('cfgFields');
    if (!host) return;
    host.innerHTML = CFG_GROUPS.map((group) => {
      const fields = group.fields.map((f) => (f.type === 'profiles' ? renderProfiles() : renderField(f))).join('');
      return `<section class="cfgsec"><h3>${group.title}</h3><div class="cfggrid">${fields}</div></section>`;
    }).join('');
  }

  function log(msg) {
    const t = new Date().toLocaleTimeString();
    logEl.textContent += `[${t}] ${msg}\n`;
    logEl.scrollTop = logEl.scrollHeight;
  }

  function setConn(msg, cls = '') {
    connEl.textContent = msg;
    connEl.className = 'conn ' + cls;
  }

  function setEnabled(on) {
    connected = on;
    if (!on) configLoaded = false;
    for (const id of ['cfgRead', 'cfgSave', 'cfgStatusBtn', 'cfgBeacon', 'cfgSendMsg', 'cfgDisconnect']) {
      const el = $(id);
      if (!el) continue;
      if (id === 'cfgSave') el.disabled = !(on && configLoaded);
      else el.disabled = !on;
    }
  }

  function setStats(id, value) {
    const el = $(id);
    if (el) el.textContent = value ?? '-';
  }

  async function send(obj) {
    const data = encoder.encode(JSON.stringify(obj) + '\n');
    log('→ ' + JSON.stringify(obj));
    if (rxChar) {
      await rxChar.writeValue(data);
      return;
    }
    if (serialPort && serialPort.writable) {
      const writer = serialPort.writable.getWriter();
      try {
        await writer.write(data);
      } finally {
        writer.releaseLock();
      }
      return;
    }
    throw new Error('ยังไม่ได้เชื่อมต่อ');
  }

  function feedBytes(bytes) {
    if (!bytes || !bytes.length) return;
    rxBytes += bytes.length;
    rxBuffer += decoder.decode(bytes, { stream: true });
    let i;
    while ((i = rxBuffer.indexOf('\n')) >= 0) {
      const line = rxBuffer.slice(0, i);
      rxBuffer = rxBuffer.slice(i + 1);
      handleLine(line);
    }
  }

  function waitForConfig(ms) {
    if (configLoaded) return Promise.resolve(true);
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        configWait = null;
        resolve(false);
      }, ms);
      configWait = () => {
        clearTimeout(timer);
        resolve(true);
      };
    });
  }

  function waitForSave(ms) {
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        saveWait = null;
        resolve(null);
      }, ms);
      saveWait = (msg) => {
        clearTimeout(timer);
        saveWait = null;
        resolve(msg);
      };
    });
  }

  async function sendWait(obj, ms = 10000) {
    const pending = waitForSave(ms);
    await send(obj);
    const msg = await pending;
    if (!msg) throw new Error('ไม่ได้รับการตอบกลับจากเครื่อง');
    return msg;
  }

  function splitConfig(cfg) {
    // BLE input line is 1024 bytes in the firmware. Keep each `set` well below
    // that so a full-config save cannot be truncated into invalid JSON.
    const chunks = [];
    let cur = {};
    for (const [key, value] of Object.entries(cfg)) {
      const probe = { ...cur, [key]: value };
      if (JSON.stringify({ cmd: 'set', config: probe }).length > 850 && Object.keys(cur).length) {
        chunks.push(cur);
        cur = {};
      }
      cur[key] = value;
    }
    if (Object.keys(cur).length) chunks.push(cur);
    return chunks;
  }

  function applyConfig(cfg) {
    if (!cfg) return;
    document.querySelectorAll('[data-cfg-key]').forEach((el) => {
      const key = el.dataset.cfgKey;
      if (cfg[key] === undefined) return;
      if (el.type === 'checkbox') el.checked = !!cfg[key];
      else el.value = cfg[key] ?? '';
    });
    const profiles = Array.isArray(cfg.profiles) ? cfg.profiles : [];
    for (let i = 0; i < 5; i++) {
      const p = profiles[i] || {};
      for (const k of ['ssid', 'slowSec', 'fastSec', 'distM', 'symbol']) {
        const el = document.querySelector(`[data-profile="${i}"][data-pkey="${k}"]`);
        if (el && p[k] !== undefined) el.value = p[k] ?? '';
      }
    }
    configLoaded = true;
    lastConfig = cfg;
    const save = $('cfgSave');
    if (save) save.disabled = !connected;
    if (configWait) {
      const done = configWait;
      configWait = null;
      done(true);
    }
  }

  function batteryLabel(pct) {
    if (pct >= 75) return 'ดี (OK)';
    if (pct >= 50) return 'ปานกลาง';
    if (pct >= 25) return 'เริ่มอ่อน';
    if (pct >= 5) return 'อ่อน';
    return 'ควรชาร์จ';
  }

  function applyStatus(st) {
    if (!st) return;
    setStats('cfgFw', `${st.version || '?'} · ${st.build || ''}`);
    if (st.power && st.power.wake) setStats('cfgWake', st.power.wake);
    if (st.ble) {
      const b = st.ble;
      let txt;
      if (b.err) txt = 'ผิดพลาด: ' + b.err;
      else if (b.on) txt = b.conn ? 'เปิด · มีอุปกรณ์เชื่อมต่อ' : 'เปิด · กำลังกระจายสัญญาณ';
      else if (b.up) txt = 'ปิด (stack พร้อม)';
      else txt = 'ปิด';
      setStats('cfgBleState', txt);
    }
    if (st.radio) {
      setStats('cfgRssi', `${st.radio.lastRssi ?? '-'} dBm / ${st.radio.lastSnr ?? '-'} dB`);
      setStats('cfgCounts', `${st.radio.txCount ?? '-'} / ${st.radio.rxCount ?? '-'}`);
    }
    if (st.sensors) {
      const s = st.sensors;
      setStats('cfgWx', `${s.wxChip || (s.wx ? 'OK' : 'ไม่พบ')}`);
      setStats('cfgTemp', s.tempC ? `${Number(s.tempC).toFixed(1)} °C` : '-');
      setStats('cfgHum', s.hum ? `${Number(s.hum).toFixed(1)} %` : '-');
      setStats('cfgPress', s.hPa ? `${Number(s.hPa).toFixed(1)} hPa` : '-');
      const bat = s.batPct !== undefined ? `${s.batPct}%` : '-';
      setStats('cfgBat', s.usb ? `${bat} (USB)` : bat);
      const mv = s.vbatDivV ? (Number(s.vbatDivV) * 2000).toFixed(0) : null;
      setStats('cfgBatV', mv ? `${mv} mV` : '-');
      setStats('cfgBatState', s.batPct !== undefined ? batteryLabel(Number(s.batPct)) : '-');
    }
  }

  function handleLine(line) {
    line = line.trim();
    if (!line) return;
    rxLines++;
    log('← ' + line);
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      return;
    }
    if (msg.config) applyConfig(msg.config);
    if (msg.status) applyStatus(msg.status);
    if (saveWait && (msg.persisted !== undefined || msg.ok === false || msg.error)) {
      const done = saveWait;
      saveWait = null;
      done(msg);
    }
    if (msg.ok === false && msg.error) setConn('อุปกรณ์ตอบกลับ: ' + msg.error, 'err');
  }

  function handleNotification(event) {
    const v = event.target.value;
    feedBytes(new Uint8Array(v.buffer, v.byteOffset, v.byteLength));
  }

  async function connect() {
    if (serialPort) await closeUsb();
    if (!navigator.bluetooth) {
      setConn('เบราว์เซอร์นี้ไม่รองรับ Web Bluetooth — ใช้ Chrome/Edge (Android/คอม)', 'err');
      return;
    }
    try {
      setEnabled(false);
      transportName = 'Bluetooth';
      rxBytes = 0;
      rxLines = 0;
      setConn('กำลังเลือกอุปกรณ์…');
      device = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: 'T-Echo' }],
        optionalServices: [CFG_SERVICE],
      });
      device.addEventListener('gattserverdisconnected', () => {
        rxChar = txChar = null;
        if (bleDisconnecting) {
          bleDisconnecting = false;
          return;
        }
        setConn('ขาดการเชื่อมต่อ', 'err');
        setEnabled(false);
      });
      log('เลือกอุปกรณ์: ' + (device.name || device.id));
      setConn('กำลังเชื่อมต่อ GATT…');
      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(CFG_SERVICE);
      rxChar = await service.getCharacteristic(CFG_RX);
      txChar = await service.getCharacteristic(CFG_TX);
      await txChar.startNotifications();
      txChar.addEventListener('characteristicvaluechanged', handleNotification);
      setEnabled(true);
      setConn('เชื่อมต่อแล้ว: ' + (device.name || device.id), 'ok');
      await send({ cmd: 'get' });
      await sleep(400);
      await send({ cmd: 'status' });
      if (!(await waitForConfig(10000))) {
        setConn(`เชื่อมต่อ Bluetooth แล้ว แต่ไม่ได้รับ config (${transportName}, rx ${rxBytes} bytes / ${rxLines} lines) — คัดลอก Log ส่งมาได้`, 'err');
      }
    } catch (e) {
      const m = e && e.message ? e.message : String(e);
      setConn(m.includes('GATT Server is disconnected') ? 'GATT หลุด — Pair อุปกรณ์ใน Bluetooth ของระบบก่อน (PIN 123456) แล้ว refresh' : 'เชื่อมต่อไม่สำเร็จ: ' + m, 'err');
      log('error: ' + (e && e.stack ? e.stack : e));
      rxChar = txChar = null;
      setEnabled(false);
    }
  }

  function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

  async function closeUsb() {
    const port = serialPort;
    serialPort = null;
    if (serialReader) {
      try { await serialReader.cancel(); } catch {}
      serialReader = null;
    }
    if (port) {
      await sleep(100);
      try { await port.close(); } catch {}
    }
  }

  async function serialReadLoop(port) {
    // Some Web Serial stacks expose `readable` a moment after open(). Wait for
    // it instead of silently exiting with a port that looks connected.
    for (let i = 0; i < 30 && !port.readable; i++) await sleep(100);
    if (!port.readable) {
      log('USB: port.readable ไม่พร้อมหลังเปิดพอร์ต');
      setConn('USB เปิดพอร์ตแล้วแต่ยังอ่านไม่ได้ — ถอด/เสียบใหม่หรือเลือกพอร์ตอื่น', 'err');
      return;
    }
    log('USB: เริ่มอ่าน stream แล้ว');
    try {
      while (port.readable) {
        const reader = port.readable.getReader();
        serialReader = reader;
        try {
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value) feedBytes(value);
          }
        } finally {
          try { reader.releaseLock(); } catch {}
          if (serialReader === reader) serialReader = null;
        }
        return;
      }
    } catch (e) {
      if (serialPort === port) {
        log('USB อ่านไม่สำเร็จ: ' + (e && e.message ? e.message : e));
        setConn('USB หลุด — กด "เชื่อมต่อ USB" ใหม่', 'err');
        setEnabled(false);
        serialPort = null;
      }
    }
  }

  async function connectUsb() {
    if (!navigator.serial) {
      setConn('เบราว์เซอร์นี้ไม่รองรับ Web Serial — ใช้ Chrome/Edge บนคอมพิวเตอร์', 'err');
      return;
    }
    rxChar = txChar = null;
    if (device && device.gatt.connected) {
      bleDisconnecting = true;
      device.gatt.disconnect();
    }
    try {
      setEnabled(false);
      transportName = 'USB Serial';
      rxBytes = 0;
      rxLines = 0;
      setConn('กำลังเลือกพอร์ต USB…');
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 115200 });
      try { await port.setSignals({ dataTerminalReady: true, requestToSend: true }); } catch {}
      serialPort = port;
      rxBuffer = '';
      serialReadLoop(port);
      await sleep(1600);
      setEnabled(true);
      setConn('เชื่อมต่อ USB แล้ว (115200)', 'ok');
      log('USB Serial @115200');
      await send({ cmd: 'get' });
      await sleep(400);
      await send({ cmd: 'status' });
      if (!(await waitForConfig(10000))) {
        setConn(`เชื่อมต่อ USB แล้ว แต่ไม่ได้รับ config (${transportName}, rx ${rxBytes} bytes / ${rxLines} lines) — ตรวจพอร์ตและคัดลอก Log ส่งมา`, 'err');
      }
    } catch (e) {
      const m = e && e.message ? e.message : String(e);
      setConn('เชื่อมต่อ USB ไม่สำเร็จ: ' + m, 'err');
      log('USB error: ' + (e && e.stack ? e.stack : e));
      await closeUsb();
      setEnabled(false);
    }
  }

  function collectConfig() {
    const cfg = {};
    document.querySelectorAll('[data-cfg-key]').forEach((el) => {
      const key = el.dataset.cfgKey;
      if (el.type === 'checkbox') {
        cfg[key] = el.checked;
        return;
      }
      const type = el.dataset.cfgType;
      if (type === 'int') {
        if (el.value.trim() === '') return;
        const v = parseInt(el.value, 10);
        if (!Number.isNaN(v)) cfg[key] = v;
        return;
      }
      if (type === 'float') {
        if (el.value.trim() === '') return;
        const v = parseFloat(el.value);
        if (!Number.isNaN(v)) cfg[key] = v;
        return;
      }
      const v = el.value;
      if (el.dataset.skipEmpty === '1' && v.trim() === '') return;
      cfg[key] = v;
    });

    cfg.profiles = [0, 1, 2, 3, 4].map((i) => {
      const p = {};
      for (const k of ['ssid', 'slowSec', 'fastSec', 'distM']) {
        const el = document.querySelector(`[data-profile="${i}"][data-pkey="${k}"]`);
        const v = el ? parseInt(el.value, 10) : NaN;
        if (!Number.isNaN(v)) p[k] = v;
      }
      const sym = document.querySelector(`[data-profile="${i}"][data-pkey="symbol"]`);
      if (sym) p.symbol = sym.value.trim();
      return p;
    });

    if (cfg.blePin && !/^\d{6}$/.test(cfg.blePin)) {
      throw new Error('BLE PIN ต้องเป็นตัวเลข 6 หลัก');
    }
    if (cfg.sleepCutMv !== undefined && cfg.sleepWakeMv !== undefined && cfg.sleepWakeMv <= cfg.sleepCutMv) {
      throw new Error('Sleep wake ต้องมากกว่า Sleep cutoff');
    }
    return cfg;
  }

  async function saveConfig() {
    try {
      const full = collectConfig();
      const diff = {};
      for (const [key, value] of Object.entries(full)) {
        if (!lastConfig || JSON.stringify(lastConfig[key]) !== JSON.stringify(value)) {
          diff[key] = value;
        }
      }
      if (Object.keys(diff).length === 0) {
        setConn('ไม่มีการเปลี่ยนแปลง — ยังไม่ได้เขียนลงเครื่อง', 'ok');
        return;
      }
      const chunks = splitConfig(diff);
      setConn(`กำลังบันทึก ${chunks.length} ส่วน…`);
      for (let i = 0; i < chunks.length; i++) {
        const msg = await sendWait({ cmd: 'set', config: chunks[i] }, 10000);
        if (msg.ok === false) throw new Error(msg.error || 'เครื่องปฏิเสธค่า');
        if (msg.persisted === false) throw new Error('เครื่องรับค่าแล้วแต่เขียน flash ไม่สำเร็จ');
        if (chunks.length > 1) setConn(`บันทึกแล้ว ${i + 1}/${chunks.length}`, 'ok');
      }
      setConn('บันทึกและเขียนลงเครื่องแล้ว', 'ok');
    } catch (e) {
      setConn('บันทึกไม่สำเร็จ: ' + e.message, 'err');
    }
  }

  async function readAll() {
    configLoaded = false;
    rxBytes = 0;
    rxLines = 0;
    const save = $('cfgSave');
    if (save) save.disabled = true;
    await send({ cmd: 'get' });
    await sleep(300);
    await send({ cmd: 'status' });
    if (!(await waitForConfig(10000))) {
      setConn(`อ่านค่าไม่สำเร็จ: ไม่ได้รับ config ภายใน 10 วินาที (${transportName}, rx ${rxBytes} bytes / ${rxLines} lines) — คัดลอก Log ส่งมา`, 'err');
    }
  }

  function exportConfig() {
    const blob = new Blob([JSON.stringify({ exported: new Date().toISOString(), config: collectConfig() }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `aprs-techo-config-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setConn('ดาวน์โหลด config สำรองแล้ว', 'ok');
  }

  async function importConfig(file) {
    try {
      const data = JSON.parse(await file.text());
      applyConfig(data.config || data);
      setConn('โหลด config แล้ว — กด "บันทึกการตั้งค่า" เพื่อเขียนลงเครื่อง', 'ok');
    } catch (e) {
      setConn('โหลด config ไม่สำเร็จ: ' + e.message, 'err');
    }
  }

  async function sendMessage() {
    const to = $('cfgMsgTo').value.trim();
    const text = $('cfgMsgBody').value.trim();
    if (!text) { setConn('กรุณากรอกข้อความ', 'err'); return; }
    try {
      await send({ cmd: 'msg', to, text });
      setConn('ส่งข้อความแล้ว', 'ok');
    } catch (e) {
      setConn('ส่งไม่สำเร็จ: ' + e.message, 'err');
    }
  }

  async function sendBeacon() {
    try {
      await send({ cmd: 'beacon' });
      setConn('สั่งส่ง beacon แล้ว', 'ok');
    } catch (e) {
      setConn('ส่ง beacon ไม่สำเร็จ: ' + e.message, 'err');
    }
  }

  renderConfigFields();

  $('cfgConnect').addEventListener('click', connect);
  $('cfgConnectUsb').addEventListener('click', connectUsb);
  $('cfgDisconnect').addEventListener('click', async () => {
    if (device && device.gatt.connected) {
      bleDisconnecting = true;
      device.gatt.disconnect();
    }
    await closeUsb();
    setConn('ตัดการเชื่อมต่อแล้ว');
    setEnabled(false);
    rxChar = txChar = null;
  });
  $('cfgRead').addEventListener('click', async () => {
    try { await readAll(); } catch (e) { setConn('อ่านค่าไม่สำเร็จ: ' + e.message, 'err'); }
  });
  $('cfgSave').addEventListener('click', saveConfig);
  $('cfgSendMsg').addEventListener('click', sendMessage);
  $('cfgBeacon').addEventListener('click', sendBeacon);
  $('cfgStatusBtn').addEventListener('click', async () => {
    try { await send({ cmd: 'status' }); } catch (e) { setConn(e.message, 'err'); }
  });
  $('cfgCopyLog').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(logEl.textContent);
      setConn('คัดลอก Log แล้ว — วางส่งมาได้เลย', 'ok');
    } catch (e) {
      setConn('คัดลอก Log ไม่สำเร็จ: ' + e.message, 'err');
    }
  });
  $('cfgExport').addEventListener('click', exportConfig);
  $('cfgImport').addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) importConfig(e.target.files[0]);
  });
  $('cfgReboot').addEventListener('click', async () => {
    if (!confirm('รีสตาร์ท T-Echo ตอนนี้หรือไม่?')) return;
    try {
      await send({ cmd: 'reboot' });
      setConn('สั่งรีสตาร์ทแล้ว — การเชื่อมต่อจะหลุด', 'ok');
    } catch (e) {
      setConn('รีสตาร์ทไม่สำเร็จ: ' + e.message, 'err');
    }
  });}

# APRS LoRa — LilyGO T-Echo Plus (nRF52840 + SX1262 433 MHz)

Firmware, release files and BLE OTA channel for the **LilyGO T-Echo Plus**
(With BME280, China / worldwide, 433 MHz) running **APRS over LoRa**.

- Default callsign: **E23BMY-12**
- Frequency: **433.775 MHz**, SF12, BW125, CR4/5
- Hardware: nRF52840, SX1262, L76K GNSS, 1.54" 200×200 e-paper, BME280
- Default mode: **Digi + Tracker (mode 2)** — existing configs are migrated once on update
- Bluetooth is **OFF by default** for boot safety; enable it in the device menu or over USB Serial
- BLE Tools v3.0 exposes **all user-adjustable settings** over Bluetooth or USB Serial
- Header icons: 16x16 BLE while advertising, satellite when GPS has a fix
- Clock scene: large local date/time (UTC+7) plus UTC
- Touch-pad backlight levels 25/50/75/100% outside menus
- RX popup: callsign, packet type, distance and RSSI/SNR
- Beacon comment includes last-heard RSSI as `[RSSI:-xx.xdBm]` (toggle in BLE Tools: ส่ง RSSI ล่าสุดใน beacon)
- Fix b136: RadioLib 7.7.1 packet RSSI byte bug (was always `-0.0 dBm`); screen + comment now show real RSSI
- Touch pad NOPULL fix (b134)
- Web USB UF2 update: select the bootloader drive and write firmware.uf2
- License: **GPL-3.0**

> This repository is the update channel used by
> <https://aprs-lora.pizones.com/update/>. The web updater reads
> [`latest.json`](latest.json) from this repo and flashes the selected `.zip`
> over **Bluetooth LE** (Web Bluetooth), so no USB cable is needed after the
> first installation.

## Downloads

| Firmware | UF2 (USB drag & drop) | DFU ZIP (Serial / BLE OTA) |
|---|---|---|
| Full **S140 v6** (primary) | [Full-b136-s140v6.uf2](firmware/APRS-TH-TEcho-Plus-Full-b136-s140v6.uf2) | [Full-b136-s140v6-dfu.zip](firmware/APRS-TH-TEcho-Plus-Full-b136-s140v6-dfu.zip) |
| Full **S140 v7** (optional) | [Full-b136.uf2](firmware/APRS-TH-TEcho-Plus-Full-b136.uf2) | [Full-b136-dfu.zip](firmware/APRS-TH-TEcho-Plus-Full-b136-dfu.zip) |
| Minimal (ESP32APRS_LoRa port) | [Min-0.1.1.uf2](firmware/APRS-TH-TEcho-Plus-Min-0.1.1.uf2) | [Min-0.1.1-dfu.zip](firmware/APRS-TH-TEcho-Plus-Min-0.1.1-dfu.zip) |

SHA256:

```
7f21c293e6bbf3413d72292171b6dde4bbbc4589bb23cdde0ea7520948a992e9  Full-b136-s140v6-dfu.zip
f1815d7354fc00f163d54e2ab3e067cd89db14a622a1a2a63358f7abbb94fa5c  Full-b136-dfu.zip
fce372ba8b4b55da3a72a47da156d5c4a8b49bab9ace1866c557f3165f75d321  Full-b136-s140v6.uf2
721737a3ce22ff4a0f8a0e45e2e84394224223ee6adcfb52396da4ba1bdeb9be  Full-b136.uf2
3b572e9feddb527bc7201992e743c8946a26c37638ec418260595004d1e30cb8  Min-0.1.1-dfu.zip
5ec789c5f190e165d26873f9a15a3424e2d3433291933398e68cd8c506b489c8  Min-0.1.1.uf2
```

## Update methods

### 1. Bluetooth LE OTA (recommended after first install)

1. On the device, enter OTA mode:
   - **Full:** `Settings → BLE OTA` → confirm (press twice). The screen shows
     `BLE OTA: starting...` and reboots.
   - **Minimal:** hold the **User button** for **3 seconds** (or send `ota` over
     the USB console). The board reboots into the bootloader.
2. On a phone/computer with Bluetooth, open
   **<https://aprs-lora.pizones.com/update/>** (Chrome/Edge, Web Bluetooth).
3. Choose Full or Minimal → **Connect & Update** → select the device
   (`AdaDFU`) → wait for 100%.
4. The board reboots into the new firmware.

The web updater fetches the latest `latest.json` and the `.zip` from this
repository. It can also be used offline by downloading the `.zip` first.

Alternative apps that speak Nordic Secure DFU:

- **nRF Connect Device Manager** (Nordic Semiconductor) — Android/iOS
- **Adafruit Bluefruit Connect** — Android/iOS (nRF52 DFU)
- **nRF Toolbox** — Android/iOS

Use the `.zip` package (not `.uf2`), and set Packet Receipt Notification
(PRN) to **8 or less** if the app asks.

### 2. USB UF2 (first install / recovery)

1. Press **RESET twice** quickly → drive `NICENANO` (or `TECHOBOOT`/`NRF52`).
2. Copy the `.uf2` to the drive.
3. Wait for reboot.

### Configuration without Bluetooth (USB Serial)

If the device does not appear in Bluetooth, the **Config / messages** tab now
has a **Connect USB (backup)** button. It uses Web Serial at 115200 baud and
speaks the same JSON protocol as Bluetooth.

1. Connect a data-capable USB-A → USB-C cable.
2. Open <https://aprs-lora.pizones.com/tools/#config> in desktop Chrome/Edge.
3. Click **Connect USB (backup)** and select the T-Echo serial port.
4. Tick **Enable Bluetooth (BLE Config/KISS)** and save if you want BLE back.

The page also shows the live BLE state (`off`, advertising, connected, or the
firmware error) in the status table.

### Full settings editor

Once connected, press **Read device** first. The Save button unlocks after a
config response. The grouped editor covers:

- station/APRS, paths, mode/digi/USB TNC
- LoRa radio (frequency, SF, CR, BW, power, CAD)
- tracker and SmartBeacon, plus all four profiles (SSID, timings, distance, icon)
- sensors, telemetry, battery calibration and sleep thresholds
- display rotation/timeout/popups/sleep message
- Bluetooth, PIN and remote-control managers
- SOTA activation plan

`tocall` is fixed by firmware; `sotaRecent`/`sotaLast` are written by firmware.

### 3. USB Serial DFU

```bash
python3 -m pip install --user adafruit-nrfutil
adafruit-nrfutil dfu serial -pkg APRS-TH-TEcho-Plus-Full-b136-dfu.zip -p /dev/ttyACM0 -b 115200
```

### 4. SWD / J-Link recovery

Advanced, only if the bootloader is damaged. Erase-all and reflash
SoftDevice + bootloader + application. See the device manual.

## Important notes

- The main images target **SoftDevice S140 7.x**. The separate **S140 v6** files are for boards whose `INFO_UF2.TXT` says S140 6.1.1.
- Back up `CURRENT.UF2` from the DFU drive before the first flash.
- BLE OTA must be started from the device (menu/button/CLI); the normal
  application does not advertise the DFU service.
- The builds compile successfully but have not been field-tested on every
  board revision. Report issues with the board version and logs.

## Credits

This project builds on the work of the amateur radio and open-source community:

- **nakhonthai / ESP32APRS_LoRa** — original APRS over LoRa prototype and
  protocol ideas. <https://github.com/nakhonthai/ESP32APRS_LoRa>
- **F4LEK-TECHO-APRS** by remy33140 — T-Echo APRS firmware base (Full).
  <https://github.com/remy33140/F4LEK-TECHO-APRS>
- **EA2OY APRS System** (“Kacho System”) — upstream of F4LEK.
  <https://github.com/EA2OY/EA2OY-APRS-SYSTEM>
- **LilyGO** — T-Echo hardware, pinout, bootloader and examples.
  <https://github.com/Xinyuan-LilyGO/T-Echo>
- **cfr34k / t-echo-lora-aprs** — T-Echo low-power APRS reference and pinout.
  <https://github.com/cfr34k/t-echo-lora-aprs>
- **Adafruit nRF52 Arduino core / bootloader** — nRF52 support and UF2/DFU.
  <https://github.com/adafruit/Adafruit_nRF52_Arduino>
- **RadioLib**, **TinyGPSPlus**, **ArduinoJson** — radio, GNSS and config.
- **web-bluetooth-dfu** by Rob Moran (thegecko) — browser Nordic Secure DFU.
  <https://github.com/thegecko/web-bluetooth-dfu>
- **JSZip**, **crc-32** — DFU package handling in the browser.

If you redistribute binaries, keep the GPL-3.0 source available and preserve
these credits.

## Links

- Website / updater: <https://aprs-lora.pizones.com/update/>
- System + device manuals: <https://aprs-lora.pizones.com/>
- Hardware: LilyGO T-Echo Plus (BME280, 433 MHz)

---

Maintained by **E23BMY** · APRS LoRa Thailand

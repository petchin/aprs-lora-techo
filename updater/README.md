# BLE Tools (web app)

Two tabs: firmware update and config/messages.

Update tab:
- **BLE DFU** via Web Bluetooth (AdaDFU)
- **USB UF2** via File System Access: select the NICENANO/TECHOBOOT drive and the
  page writes firmware.uf2 for you
- **Connect USB → enter UF2 mode** sends `dfu confirm` over Web Serial
- Direct UF2/DFU downloads

Config tab exposes all user-adjustable firmware settings in grouped sections.
The page reads the device config first and keeps Save disabled until the response
arrives.

Important profile behaviour:
- The main Callsign is the digi/status identity.
- Tracker beacons may use the active profile's SSID (Walking/Bike/Car).
- Set a profile SSID to 0 to keep the main callsign for that profile.
- Global Symbol/Overlay overrides per-profile icons unless left at (# and /).

Transports: Bluetooth LE (PIN 123456) and USB Serial (115200 backup).
USB open asserts DTR/RTS and waits for the readable stream; a 10-second timeout
reports received bytes/lines. The log has a Copy log button.

Deploy `dist/` to `https://aprs-lora.pizones.com/tools/`.

Uses web-bluetooth-dfu (MIT), JSZip and crc-32.

# BLE Tools (web app)

Two tabs: firmware update (Web Bluetooth DFU) and config/messages.

The config tab exposes all user-adjustable firmware settings in grouped sections.
The page reads the device config first and keeps Save disabled until the response
arrives.

Important profile behaviour:
- The main Callsign is the digi/status identity.
- Tracker beacons may use the active profile's SSID (Walking/Bike/Car).
- Set a profile SSID to 0 to keep the main callsign for that profile.
- The global Symbol/Overlay overrides per-profile icons unless left at their
  factory values (# and /).

Transports: Bluetooth LE (PIN 123456) and USB Serial (115200 backup).
USB open asserts DTR/RTS and waits for the readable stream; a 10-second timeout
reports received bytes/lines. A live BLE state row shows off / advertising /
connected / error. The log has a Copy log button.

Deploy `dist/` to `https://aprs-lora.pizones.com/tools/`.

Uses web-bluetooth-dfu (MIT), JSZip and crc-32.

# BLE Tools (web app)

Single page with two tabs:

- **Update firmware** — Nordic Secure DFU over Web Bluetooth; pre-update config backup, DFU test and direct firmware file downloads
- **Config / messages** — status, comment, callsign, sensors, battery telemetry,
  RSSI toggle, IGate/Digi/Auto modes, remote-control ACL, backup/import, reboot

Fetches `latest.json` from this repository. Requires Chrome/Edge
(Android/desktop); iOS Safari does not support Web Bluetooth.

If you see `GATT Server is disconnected`, pair the device in the OS Bluetooth
settings first (PIN 123456), close other BLE apps, and reload the page.

Deploy `dist/` to `https://aprs-lora.pizones.com/tools/`.

Built with [web-bluetooth-dfu](https://github.com/thegecko/web-bluetooth-dfu),
JSZip and crc-32 (MIT).

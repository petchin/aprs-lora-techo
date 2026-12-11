# BLE Tools (web app)

Two tabs: firmware update (Web Bluetooth DFU) and config/messages (status,
sensor, battery, main mode, IGate/Digi/Auto, backup/import, reboot). Includes
direct firmware downloads for S140 v6/v7 and optional Meshtastic reference links.

Deploy `dist/` to `https://aprs-lora.pizones.com/tools/`.

If you see `GATT Server is disconnected`, pair the device in the OS Bluetooth
settings first (PIN 123456), close other BLE apps, and reload.

Uses web-bluetooth-dfu (MIT), JSZip and crc-32.

# BLE Tools (web app)

Two tabs: firmware update (Web Bluetooth DFU) and config/messages (status,
sensor, battery, main mode, IGate/Digi/Auto, backup/import, reboot).

The config tab supports two transports:
- **Bluetooth LE** (Web Bluetooth, PIN 123456)
- **USB Serial** (Web Serial, 115200 baud) as a backup when BLE is off or not visible

The USB path can enable Bluetooth again via the "Enable Bluetooth" checkbox.
A live BLE state row reports off / advertising / connected / firmware error.

Deploy `dist/` to `https://aprs-lora.pizones.com/tools/`.

If you see `GATT Server is disconnected`, pair the device in the OS Bluetooth
settings first (PIN 123456), close other BLE apps, and reload.

Uses web-bluetooth-dfu (MIT), JSZip and crc-32.

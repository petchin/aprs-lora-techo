# BLE Tools (web app)

Two tabs: firmware update (Web Bluetooth DFU) and config/messages.

The config tab exposes **all user-adjustable firmware settings** in grouped
sections: station/APRS, paths, mode/digi/USB TNC, radio, tracker, four profiles,
sensors/battery, display, BLE/remote and SOTA. The page reads the device config
first and keeps Save disabled until that response arrives.

Transports:
- **Bluetooth LE** (Web Bluetooth, PIN 123456)
- **USB Serial** (Web Serial, 115200 baud) as a backup when BLE is off or not visible

The USB path asserts DTR/RTS, can enable Bluetooth again via the "Enable
Bluetooth" checkbox, and reports a 3-second timeout if no config arrives.
A live BLE state row reports off / advertising / connected / firmware error.

Deploy `dist/` to `https://aprs-lora.pizones.com/tools/`.

If the log shows no JSON after "Read device", check the application USB port
(not the bootloader), use a data cable, close other serial apps, or pair BLE
with PIN 123456. If JSON is present but fields stay empty, hard-refresh.

Uses web-bluetooth-dfu (MIT), JSZip and crc-32.

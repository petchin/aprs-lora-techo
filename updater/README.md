# BLE Tools (web app)

Two tabs: firmware update (Web Bluetooth DFU) and config/messages.

The config tab exposes all user-adjustable firmware settings in grouped sections.
The page reads the device config first and keeps Save disabled until the response
arrives.

Transports:
- Bluetooth LE (Web Bluetooth, PIN 123456)
- USB Serial (Web Serial, 115200 baud) as a backup when BLE is off or not visible

USB open asserts DTR/RTS. If no config arrives, the page reports a 10-second
timeout plus received byte/line counters so the transport can be diagnosed.
The log has a "Copy log" button. A live BLE state row reports off / advertising
/ connected / firmware error.

If the log shows no JSON after "Read device", check the application USB port
(not the bootloader), use a data cable, close other serial apps, or pair BLE
with PIN 123456. If JSON is present but fields stay empty, hard-refresh.

Uses web-bluetooth-dfu (MIT), JSZip and crc-32.

# BLE Tools (web app)

v3.2: config saves send only changed fields, split into <850-byte JSON chunks
below the firmware BLE 1024-byte line limit, and wait for `ok`/`persisted`.

Update tab: BLE DFU, USB UF2 drive write, USB serial enter-UF2 helper.

Transports: Bluetooth LE and USB Serial (115200 backup). The log has a Copy log
button and RX byte/line counters.

Deploy dist/ to https://aprs-lora.pizones.com/tools/.

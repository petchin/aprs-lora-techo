# BLE Tools (web app)

v3.2: config saves send only changed fields, split into <850-byte JSON chunks
below the firmware BLE 1024-byte line limit, and wait for `ok`/`persisted`.

Update tab: BLE DFU, USB UF2 drive write, USB serial enter-UF2 helper.
Config tab: all settings, Bluetooth or USB Serial (115200 backup).

Deploy dist/ to https://aprs-lora.pizones.com/tools/.

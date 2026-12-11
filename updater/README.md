# BLE Tools (web app)

Two tabs: firmware update and config/messages.

Config saving sends only changed fields and splits them into <850-byte JSON
chunks so the BLE 1024-byte line limit cannot truncate the command. The page
waits for the device reply and checks `ok` and `persisted`.

Update tab: BLE DFU, USB UF2 drive write, USB serial enter-UF2 helper.

Transports: Bluetooth LE and USB Serial (115200 backup). The log has a Copy log
button and RX byte/line counters.

Deploy dist/ to https://aprs-lora.pizones.com/tools/.

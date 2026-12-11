# BLE Tools (web app)

Two tabs: firmware update and config/messages.

Update tab: BLE DFU, USB UF2 drive write via File System Access, USB serial
"enter UF2" helper, and direct downloads.

Config tab exposes all user-adjustable firmware settings. Profile SSID 0 keeps
the main callsign; profile icons follow Symbol/Overlay unless overridden.

Transports: Bluetooth LE and USB Serial (115200 backup). The log has a Copy log
button and RX byte/line counters.

Deploy dist/ to https://aprs-lora.pizones.com/tools/.

Uses web-bluetooth-dfu (MIT), JSZip and crc-32.

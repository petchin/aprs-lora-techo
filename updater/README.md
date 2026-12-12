# BLE Tools (web app)

v3.5: Web Bluetooth cannot access Nordic Legacy DFU 0x1530 (Chrome blocklist).
If Secure DFU reports `No Services matching 0xFE59`, the bootloader is legacy;
use USB UF2 or the native nRF Connect / nRF Toolbox app with the .zip.

Update tab: Secure BLE DFU, USB UF2, enter BLE OTA / enter UF2 helpers.
Config saves send only changed fields in <850-byte chunks.

Deploy dist/ to https://aprs-lora.pizones.com/tools/.

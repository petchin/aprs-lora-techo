# BLE Tools (web app)

v3.4: adds Legacy Nordic DFU (service 0x1530) for older Adafruit/nRF52
bootloaders whose `AdaDFU` does not expose Secure DFU 0xFE59.

Update tab:
- Secure BLE DFU
- Legacy DFU (BLE)
- USB UF2
- Enter BLE OTA / enter UF2 helpers

If Secure BLE reports `No Services matching 0xFE59`, use Legacy DFU (BLE).
USB UF2 remains the fallback.

Config saves send only changed fields in <850-byte chunks.

Deploy dist/ to https://aprs-lora.pizones.com/tools/.

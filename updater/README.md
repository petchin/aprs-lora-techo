# BLE Tools (web app)

v3.3: the Update tab can connect to the app BLE service and send `{"cmd":"ota"}`
before selecting the `AdaDFU` bootloader. The app-mode T-Echo is intentionally
not visible in the DFU chooser.

Config saves send only changed fields in <850-byte chunks (v3.2).

Update tab: BLE DFU, USB UF2, USB enter-UF2 helper.
Deploy dist/ to https://aprs-lora.pizones.com/tools/.

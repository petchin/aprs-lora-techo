# BLE Tools (web app)

v3.3: Update tab can send the app BLE `ota` command, then connect to AdaDFU.
If the chooser returns "Unable to find DFU service", the selected device was
the app-mode T-Echo, not AdaDFU. Use the enter-OTA button first, or USB UF2.
Config saves send only changed fields in <850-byte chunks.

Deploy dist/ to https://aprs-lora.pizones.com/tools/.

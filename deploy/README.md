# Site / tunnel configuration

- nginx serves `site/` on `127.0.0.1:8099`
- `Permissions-Policy` must allow Web Bluetooth: `bluetooth=(self)`
- Public hostname is configured on the existing Cloudflare Tunnel
  `raspberry-pi5` → `http://localhost:8099`

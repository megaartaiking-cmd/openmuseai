# Changelog

## v0.2.0 — 2026-12-17

First open-source release: the app source code now lives in this repository
(previously only a prebuilt zip was distributed).

### Improvements
- **Real source code published** — Electron app (`src/main.js`, `src/preload.js`, settings UI), buildable with `npm install && npm start`, packaged with electron-builder for Windows/macOS/Linux.
- **Persistent settings** — proxy, VPN profile, and window size are saved and restored on launch.
- **Proxy support expanded** — HTTP, HTTPS, and SOCKS5, with optional username/password authentication.
- **VPN import** — import OpenVPN (`.ovpn`) and WireGuard (`.conf`) profiles from the settings window; endpoint and protocol are detected and shown.
- **Settings window** — `File → Settings` or `Ctrl+,` / `Cmd+,`.
- **Keyboard shortcuts** — Reload (`Ctrl+R`), Home (`Ctrl+H`), zoom, fullscreen.
- **Session persistence** — sign-in survives restarts (default Electron session).
- **Single-instance lock** — launching again focuses the existing window instead of opening duplicates.

### Bug fixes
- External links no longer hijack the app window; they open in the system browser.
- Network failures behind proxies/VPNs now auto-retry once, then show a clear offline page with a Retry button instead of a blank window.
- Window size is remembered instead of resetting every launch.
- Renderer is sandboxed (`contextIsolation`, no `nodeIntegration`) with a minimal preload bridge.

## v0.1.1 — 2026-10-24
- Initial unofficial desktop app with proxy and VPN support (prebuilt zip only).

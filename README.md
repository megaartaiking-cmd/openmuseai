# 🤖 OpenMuseAI — Unofficial Muse AI Desktop App

> **Unofficial Muse AI desktop app with built-in proxy configuration and VPN import options for flexible connectivity. Lightweight, user-friendly, and designed to make accessing Muse AI from desktop easier.**

OpenMuseAI is a lightweight desktop app for accessing Muse AI from your computer, with flexible connectivity built in — configure a proxy, or import a VPN configuration, instead of being locked to one network setup.

> **Disclaimer:** OpenMuseAI is an unofficial, community project. It is not affiliated with, endorsed by, or sponsored by Meta or Muse AI.

## ✨ What's new in v0.2.0

First **open-source release** — the app source code now lives in this repo.

- **Persistent settings** — proxy, VPN profile, and window size saved across launches
- **Proxy expanded** — HTTP, HTTPS, and SOCKS5 with optional username/password
- **VPN import** — OpenVPN (`.ovpn`) and WireGuard (`.conf`) profiles with endpoint detection
- **Settings window** — `File → Settings` or `Ctrl+,`
- **Keyboard shortcuts** — Reload `Ctrl+R`, Home `Ctrl+H`, zoom, fullscreen
- **Session persistence** — sign-in survives restarts
- **Single-instance lock** — no duplicate windows

### Bug fixes
- External links open in the system browser instead of hijacking the app window
- Network failures auto-retry once, then show a clear offline page with Retry (no more blank window behind proxies/VPNs)
- Window size is remembered
- Sandboxed renderer (`contextIsolation`, no `nodeIntegration`)

Full history: [CHANGELOG.md](CHANGELOG.md)

## Why OpenMuseAI?

- **Desktop access to Muse AI** — use Muse AI from a dedicated desktop app, not just a browser tab.
- **Built-in proxy configuration** — set up a proxy directly in the app for flexible connectivity.
- **VPN import options** — import VPN settings to connect the way that works for your network.
- **Lightweight and user-friendly** — designed to stay simple and easy to use on desktop.
- **Flexible connectivity** — switch connection options without reinstalling or reconfiguring your system.

## Installation

1. Download the latest release from the [Releases](https://github.com/megaartaiking-cmd/openmuseai/releases) page.
2. Install / run the app for your desktop OS.
3. Open OpenMuseAI, configure your proxy or import your VPN settings if needed, and sign in to Muse AI.

### Build from source

```bash
git clone https://github.com/megaartaiking-cmd/openmuseai.git
cd openmuseai
npm install
npm start          # run in development
npm run dist:win   # Windows installer
npm run dist:mac   # macOS dmg
npm run dist:linux # Linux AppImage/deb
```

## Usage

1. Launch OpenMuseAI on your desktop.
2. Press `Ctrl+,` (or `File → Settings`) to open settings.
3. Enable the proxy and enter host/port (HTTP, HTTPS, or SOCKS5), or import a `.ovpn` / `.conf` VPN profile.
4. Click **Save & Reconnect** and use Muse AI from the desktop app.

## Proxy & VPN

- **Proxy:** HTTP, HTTPS, and SOCKS5, with optional authentication.
- **VPN import:** OpenVPN (`.ovpn`) and WireGuard (`.conf`) profiles. OpenMuseAI stores the profile and detects its endpoint/protocol; routing is handled by your VPN client.

## FAQ

**Is OpenMuseAI official?**
No. It is an unofficial community desktop app for Muse AI.

**Does it need a proxy or VPN?**
No — those are optional. They are there for flexible connectivity when your network needs them.

**Is it lightweight?**
Yes — it is designed as a lightweight, user-friendly desktop app.

## Contributing

Issues and pull requests are welcome. Please describe the problem, your setup, and the steps to reproduce.

## License

See [LICENSE](LICENSE).

*Keywords: Muse AI desktop app, unofficial Muse AI app, Muse AI proxy, VPN import, desktop AI app, lightweight*

## 🔗 More by MegaArtAiKing

Free AI skills and projects on [Agensi.io](https://www.agensi.io) and GitHub: [Universal Brain](https://github.com/megaartaiking-cmd/universal-ai-upgrade), [Viral Faceless Shorts Machine](https://github.com/megaartaiking-cmd/viral-faceless-shorts-machine), [Awwwards Website Designer](https://github.com/megaartaiking-cmd/awwwards-website-designer), [Faceless YouTube Automation](https://github.com/megaartaiking-cmd/faceless-youtube-automation), [Code Debugger](https://github.com/megaartaiking-cmd/code-debugger-incident-fixer), and more at https://github.com/megaartaiking-cmd

⭐ Star this repo if it helps you.


## Troubleshooting Connection Issues

If Muse does not load in the app:

1. First try with **no proxy or VPN** — both are optional, and a direct connection rules out a bad profile.
2. If you use a proxy, re-check the host, port, and protocol in your config; a single wrong digit prevents connecting.
3. If you imported a VPN profile (`.ovpn` or `.conf`), confirm your VPN client itself connects with that profile — OpenMuseAI stores and detects the profile, but routing is handled by your VPN client.
4. Test the same network in a regular browser. If Muse also fails there, the issue is the network or region, not the app.
5. Still stuck? Open an issue with your OS, whether a proxy/VPN was active, and the exact error you saw (without sharing passwords or private profile keys).


## Reporting a Bug So It Gets Fixed Fast

A vague "it doesn't work" issue is hard to act on. Before opening one, note down:

- **Your OS and app version** (for example Windows 10, OpenMuseAI v0.2.0) — or whether you ran it from source with `npm start`.
- **How you connect:** direct, proxy (HTTP / HTTPS / SOCKS5), or an imported `.ovpn` / `.conf` VPN profile. Never paste proxy passwords or VPN keys into an issue.
- **Exact steps** from launching the app to the failure, and the exact error text or a screenshot of it.
- **Whether it also happens in a regular browser** on the same network — that one detail separates app bugs from network problems.
- **What you already tried** from the troubleshooting steps above, so nobody asks you to repeat them.

# nyarch desktop (Tauri 2)

The desktop client wraps the same React/Vite frontend in a native window using
the system WebView (WebKitGTK on Linux, WebView2 on Windows). One codebase →
web + desktop, and later Android/iOS (Tauri 2 supports mobile).

## Why Tauri (not Electron)
- Tiny binaries (~5–10 MB vs ~120+ MB) and low RAM — uses the OS WebView.
- Same `src/` frontend, no rewrite.
- Path to mobile: Tauri 2 can target Android/iOS later from this project.

## Prerequisites

### All platforms
- Node.js 18+
- Rust (stable): https://rustup.rs

### Linux (build host)
```
# Debian/Ubuntu
sudo apt install libwebkit2gtk-4.1-dev build-essential librsvg2-dev \
  libssl-dev libayatana-appindicator3-dev patchelf

# Arch
sudo pacman -S webkit2gtk-4.1 base-devel librsvg openssl
```

### Windows (build host)
- Microsoft C++ Build Tools (Visual Studio Build Tools, "Desktop development with C++").
- WebView2 runtime (preinstalled on Windows 10/11; the installer also bundles it).

## Environment variables
The Supabase/Giphy keys are baked into the frontend **at build time** (same as
the web build). Make sure `.env.local` exists before building:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
VITE_GIPHY_API_KEY=        # optional
```

## Develop
```
npm install
npm run desktop:dev      # opens a native window with hot reload
```

## Build installers locally
```
npm run desktop:build
```

Output lands in `src-tauri/target/release/bundle/`:
- **Linux:** `.deb`, `.rpm`, and `.AppImage` (portable)
- **Windows:** `.msi` and `.exe` (NSIS) — only when built on Windows

### AppImage note (Linux)
The AppImage bundler downloads `linuxdeploy` on first run and needs network +
FUSE. If it fails (offline / no FUSE), build only the native packages:
```
npm run tauri build -- --bundles deb,rpm
```
The AppImage builds fine in the GitHub Actions workflow.

> Cross-compiling Linux → Windows is fragile (WebView2 + MSVC). Build Windows
> binaries either on a real Windows machine or via the GitHub Actions workflow.

## Build via GitHub Actions (recommended for Windows)
`.github/workflows/desktop-release.yml` builds Windows + Linux installers and
attaches them to a draft GitHub Release.

1. Push this repo to GitHub.
2. Add repository secrets (Settings → Secrets and variables → Actions):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_GIPHY_API_KEY` (optional)
3. Either push a tag:
   ```
   git tag v0.1.0
   git push origin v0.1.0
   ```
   or run the workflow manually from the **Actions** tab (workflow_dispatch).
4. Installers appear as assets on a draft Release. Publish when ready.

## Android (future)
Tauri 2 supports Android. When ready:
```
npm install -D @tauri-apps/cli@latest
npm run tauri android init
npm run tauri android dev      # needs Android Studio + NDK
npm run tauri android build    # produces an .apk / .aab
```
Icons for Android were already generated under `src-tauri/icons/`.

## Project layout
```
src/                 # shared React frontend (web + desktop)
src-tauri/           # Rust desktop shell
  ├─ Cargo.toml
  ├─ tauri.conf.json # window size, identifier, bundle targets, icons
  ├─ build.rs
  ├─ icons/          # generated app icons (desktop + mobile)
  └─ src/
     ├─ main.rs
     └─ lib.rs
```

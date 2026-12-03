<div align="center">

<img src="public/game-logo.png" alt="Christmas Days Logo" width="420" />

### Cozy Pixel-Art Cabin Decorating & Holiday Celebration Game

[![Studio](https://img.shields.io/badge/Studio-Champ%20Studio-B91C1C?style=for-the-badge)](https://t.me/Champ_Studio)
[![Developer](https://img.shields.io/badge/Made%20By-wtfchampion-15803D?style=for-the-badge&logo=github)](https://github.com/wtfchampion)
[![React](https://img.shields.io/badge/React-19-0F172A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-1E3A8A?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-4C1D95?style=for-the-badge&logo=vite&logoColor=FFD62E)](https://vite.dev/)
[![Windows EXE](https://img.shields.io/badge/Windows-Portable%20.EXE-0369A1?style=for-the-badge&logo=windows)](HOW_TO_BUILD_EXE.txt)

<p>
  <strong>Haul snowy crates inside, light the roaring brick fireplace, design your dream holiday cabin Sims-style, play carols on the piano, and capture a custom Christmas postcard with your family!</strong>
</p>

[Telegram Channel](https://t.me/Champ_Studio) • [GitHub Profile](https://github.com/wtfchampion) • [Game Design Doc](GAME_DESIGN_AND_GAMEPLAY.md) • [Windows EXE Guide](HOW_TO_BUILD_EXE.txt)

</div>

---

## ✨ Features

### 🏡 Cozy 2.5D Pixel-Art Winter World
- Crisp `1120×630` scaled pixel-art cabin (`2×` nearest-neighbor rendering over a `560×315` world) with dynamic warm fireplace glow, window snowdrifts, and auto-cycling multicolored Christmas lights.
- Starry winter sky featuring a glowing full moon, drifting night clouds, snowy evergreen pines, a lantern-lit porch, and calm village passersby strolling past the fence outside.

### 🛋️ Free-Form Sims-Style Cabin Decorating (27 Furniture & Decor Items)
- Carry **7 supply crates** (6 visible in the snow + 1 hidden secret mound crate!) indoors to unpack furniture into your single-row **Inventory**.
- Drag & drop items freely anywhere in the cabin, **rotate (`R`)**, rearrange anytime, or **Store in Bag**.
- Packed with cozy pieces: **Christmas Tree**, **Upright Piano**, **Vintage Gramophone**, **Holiday Toy Train**, **Giant Snowglobe**, **Festive Bookcase**, **Velvet Settee**, **Christmas Roast Table**, **Cookie Feast Table**, **Punch & Cake Bar**, **Hot Cocoa Cart**, **Cozy Cat Cushion**, **Garland Arch Stand**, **Grandfather Clock**, and more.

### 🧑‍🎄 Living Guests & Interactive Cabin Life
- Guests dynamically interact with what you place—sitting on sofas/chairs/settees, nibbling cookies and holiday roast, sipping hot cocoa, listening to music, playing with toys, heading outside for snowball fun, and petting/reacting to the mischievous cabin cat.

### ⚡ Winter Events & Heartwarming Opportunities
- **3-Wire Fuse Box Puzzle:** When a winter storm cuts the power, follow the flashing fuse box by the door and reconnect the torn colored wires (`Red`, `Blue`, `Yellow`).
- **Mischievous Cat & Broken Lights:** Tidy up the tree after the cat bats ornaments loose, or mend a flickering wall strand.
- **Positive Opportunities (No Penalties!):**
  - Follow glowing **Snow Tracks** in the yard to uncover and restore the buried **Old Family Sleigh**.
  - Help **Grandma Rose** recreate classic holiday snapshots from her **Old Photo Album**.

### ⛄ Custom Snowman Stylist
- Roll the snowball across the yard to build a full snowman, then collect sparkling props hidden in the snow to mix and match hats (**Tilted Top Hat**, **Cozy Beanie**), noses (**Carrot**, **Candy Cane**), and scarves (**Classic Red**, **Extra-Long Trailing Scarf**).

### 🎹 Interactive WASD Rhythm Piano Mini-Game
- Once everyone gathers inside for the celebration, sit on your **Upright Piano** to launch a live rhythm sheet-music mini-game.
- Hit the prompted **`W / A / S / D`** keys accurately inside the beat zone—avoid wrong keys and missed beats to earn a standing ovation and bonus score!

### 📸 Cinematic Christmas Postcard Keepsake
- Switch into **Postcard Camera Mode**, pan & zoom to frame the whole decorated cabin and smiling guests, choose from 4 nostalgic photo filters (**Warm Memory**, **Vintage Sepia**, **Golden Film**, **Crisp Night**), write a custom note, and download a framed **`.png` Christmas Postcard**!

### 🎵 Procedural Chiptune Audio & Desktop Settings
- Built-in Web Audio API synthesizer with zero external audio files required—multiple holiday tracks (**Auto Mix**, **Jingle Bounce**, **Snowflake Waltz**, **Fireside Carol**) plus crisp UI, fireplace, chime, and upright piano notes.
- Dedicated **Settings** menu with independent Music & SFX volume sliders, track selector, and **Borderless (default) / Fullscreen / Windowed** display modes.

---

## 🎮 Controls

| Action | Input |
| :--- | :--- |
| **Move Character** | `W A S D` / `Arrow Keys` / Click on ground |
| **Interact / Pick Up / Light Fire / Sit at Piano** | `Space` / `E` / Click object |
| **Place / Move Furniture** | Click item in Inventory or drag placed furniture |
| **Rotate Selected Furniture** | `R` (or **Rotate** button) |
| **Store Furniture Back to Bag** | **Store in Bag** button |
| **Piano Rhythm Mini-Game** | `W`, `A`, `S`, `D` on the beat (`Esc` to stand up) |
| **Postcard Camera Pan & Zoom** | `W A S D` / `Arrow Keys` / On-screen camera buttons |
| **Pause / Menu** | `Esc` |

---

## 🚀 Getting Started (Development)

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS recommended)

### Run Locally
```bash
# Install dependencies
npm install

# Start local dev server on http://localhost:3000
npm run dev
```

### Build & Typecheck
```bash
# Typecheck with TypeScript
npm run lint

# Build production web bundle into dist/
npm run build

# Preview production build
npm run preview
```

---

## 🪟 Packaging a Standalone Windows `.exe`

This repository comes pre-configured with Electron (`electron-main.cjs`, `electron-preload.cjs`, `electron-builder.json`) to produce a **single portable Windows executable** (`release/Christmas-Days.exe`) with the custom game icon (`public/game-icon.ico`), Borderless startup mode, and ready to bundle inside your own installer.

1. Double-click **`build-exe.bat`** (or run it from Command Prompt on Windows).
2. Wait for Vite and `electron-builder` to finish packaging.
3. Grab your single executable from:
   ```text
   release/Christmas-Days.exe
   ```
4. Need a fresh clean build? Run **`clean-build-cache.bat`** to clear cached build artifacts (`dist`, `release`, Vite cache, Electron cache).

See [`HOW_TO_BUILD_EXE.txt`](HOW_TO_BUILD_EXE.txt) for full details.

---

## 🗂️ Project Structure

```text
.
├── public/
│   ├── game-icon.ico             # Windows executable & taskbar icon
│   ├── game-icon.png             # High-res square game icon
│   ├── game-logo.png             # Official Christmas Days title logo
│   └── logo.png                  # Champ Studio splash logo
├── src/
│   ├── components/
│   │   ├── FuseBoxModal.tsx      # 3-wire electrical repair mini-game
│   │   ├── ItemPixelIcon.tsx     # Crisp 16x16 SVG furniture & crate icons
│   │   └── PianoModal.tsx        # Interactive WASD on-beat piano mini-game
│   ├── game/
│   │   ├── ChristmasGameEngine.ts    # Core loop, physics, NPC AI, events & camera
│   │   ├── stardewCabinRenderer.ts   # 2.5D pixel-art cabin, snow & lighting renderer
│   │   ├── pixelCharacters.ts        # Animated pixel sprites for player, guests & cat
│   │   ├── audio.ts                  # Procedural Web Audio synth music & SFX engine
│   │   └── types.ts                  # Game state, HUD, furniture & event types
│   ├── App.tsx                   # React HUD, menus, modals & desktop bridge
│   └── index.css                 # Tailwind v4 styles & pixel UI theme
├── electron-main.cjs             # Electron window & Borderless/Fullscreen IPC
├── electron-preload.cjs          # Secure desktop bridge preload script
├── electron-builder.json         # Portable Windows .exe packaging config
├── build-exe.bat                 # One-click Windows .exe build script
├── clean-build-cache.bat         # Build cache cleanup utility
├── GAME_DESIGN_AND_GAMEPLAY.md   # Detailed game design & mechanics reference
└── HOW_TO_BUILD_EXE.txt          # Windows EXE instructions
```

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Motion, Lucide Icons
- **Rendering & Audio:** Custom HTML5 2D Canvas Engine + Procedural Web Audio API Synth
- **Build & Desktop:** Vite 8, esbuild, Electron & `electron-builder` (Windows Portable x64)

---

## 👨‍💻 Creator & Credits

Built with warmth & holiday spirit by **wtfchampion** at **Champ Studio**.

- 📣 **Telegram:** [https://t.me/Champ_Studio](https://t.me/Champ_Studio)
- 💻 **GitHub:** [https://github.com/wtfchampion](https://github.com/wtfchampion)

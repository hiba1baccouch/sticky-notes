# Sticky Notes Application

A highly customizable sticky notes application with a modern, clean, and visually pleasing UI. Available for both **Desktop (Electron)** and as a **Chrome Extension**.

![Sticky Notes](https://via.placeholder.com/800x400/6366F1/FFFFFF?text=Sticky+Notes+App)

## ✨ Features

### Core Features
- 📝 Create, edit, and delete sticky notes
- 🖱️ Drag and resize notes anywhere on screen
- 💾 **Permanent persistence** - Notes survive restarts and shutdowns
- 🔐 **Encrypted storage** - All data encrypted at rest (AES-256)
- 🎨 Customizable colors, fonts, and styles
- 🖌️ Draw/paint custom note backgrounds
- 📌 Pin notes and always-on-top mode (Desktop)
- ⏱️ Optional expiration timer per note
- 🌙 Dark mode and light mode support

### Predefined Card Styles
- **Classic** - Soft yellow with paper texture
- **Neon** - Gradient borders with glow effects
- **Minimal** - Clean with subtle shadow
- **Glass** - Frosted glassmorphism effect
- **Gradient** - Colorful gradient backgrounds
- **Custom** - Draw your own style!

### Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `Ctrl+N` | Create new note |
| `Ctrl+D` | Delete selected note |
| `Ctrl+P` | Pin/unpin note |
| `Ctrl+T` | Toggle always-on-top |
| `Ctrl+,` | Open settings |
| `Ctrl+E` | Export all notes |
| `Ctrl+F` | Search notes |
| `Escape` | Deselect note |

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- npm (comes with Node.js)

### Auto Setup (Recommended)

**Windows:**
```bash
cd "Sticky notes"
./setup.bat
```

**Mac/Linux:**
```bash
cd "Sticky notes"
chmod +x setup.sh
./setup.sh
```

### Quick Launch (Clickable)

To open the app without using the command line:
1. Go to the root folder `Sticky notes/`.
2. Locate **`Launch Sticky Notes.vbs`**.
3. **Right-click** on it and select **Send to** > **Desktop (create shortcut)**.
4. Now you can launch the app directly from your desktop!

### Manual Setup
```bash
# Navigate to project directory
cd "Sticky notes"

# Install all dependencies
npm install

# Build shared package
npm run build:shared
```

## 💻 Desktop Application (Electron)

### Development
```bash
npm run dev:desktop
```

### Build for Production
```bash
npm run build:desktop
```

The built application will be in `packages/desktop/release/`.

## 🌐 Chrome Extension

### Development
```bash
npm run dev:extension
```

### Build for Production
```bash
npm run build:extension
```

### Load in Chrome
1. Build the extension using the command above
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked"
5. Select the `packages/extension/dist` folder

## 📁 Project Structure

```
Sticky notes/
├── packages/
│   ├── shared/           # Shared components & utilities
│   │   ├── src/
│   │   │   ├── components/   # React components
│   │   │   ├── hooks/        # Custom hooks
│   │   │   ├── types/        # TypeScript types
│   │   │   └── utils/        # Encryption & helpers
│   │   └── tailwind.config.js
│   │
│   ├── desktop/          # Electron application
│   │   ├── electron/         # Main process
│   │   ├── src/              # React renderer
│   │   └── index.html
│   │
│   └── extension/        # Chrome extension
│       ├── src/
│       │   ├── background/   # Service worker
│       │   ├── content/      # Content script
│       │   ├── popup/        # Extension popup
│       │   └── storage/      # chrome.storage wrapper
│       └── manifest.json
│
├── package.json          # Root package with workspaces
├── setup.bat             # Windows setup script
├── setup.sh              # Unix setup script
└── README.md
```

## 🔒 Security

- **Encryption at Rest**: All notes are encrypted using AES-256 before storage
- **Auto-generated Keys**: Encryption keys are automatically generated on first use
- **Secure Storage**: 
  - Desktop: SQLite database with encrypted columns
  - Extension: chrome.storage.local with encrypted values
- **No External Requests**: Notes never leave your device (unless you enable sync)

## 🎨 Customization

### Theme
Toggle between light, dark, or system theme in Settings.

### Note Appearance
- Choose from 8+ solid colors and 4 gradient options
- Select card style (Classic, Neon, Minimal, Glass, Gradient, Custom)
- Adjust font family (Inter, Roboto, Outfit, Handwritten, Monospace)
- Set font size (10-24px)
- Control opacity and border radius

### Custom Backgrounds
1. Select "Custom" card style
2. Use the drawing canvas to create your design
3. Apply to your note

## 📤 Import/Export

Export your notes as encrypted JSON for backup or transfer:
- **Desktop**: Settings → Export Notes
- **Extension**: Popup menu → Export

Import previously exported notes:
- **Desktop**: Settings → Import Notes
- **Extension**: Popup menu → Import

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| Desktop | Electron 28, React 18, Vite 5 |
| Extension | Chrome Extension MV3, React 18, CRXJS |
| Styling | Tailwind CSS 3, Custom animations |
| Storage | SQLite (Desktop), chrome.storage (Extension) |
| Encryption | CryptoJS (AES-256) |
| Build | npm Workspaces, TypeScript 5 |

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

---

Made with ❤️ using React & Tailwind CSS

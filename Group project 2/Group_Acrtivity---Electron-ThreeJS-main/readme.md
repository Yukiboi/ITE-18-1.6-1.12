
# Test Game - Electron + Vite + Three.js

A 3D game application built with Electron, Vite, and Three.js featuring FPS-style camera controls and a clean 3D environment.

## Setup

```bash
# Install dependencies (only the first time)
npm install

# Run development mode (Vite dev server + Electron) USE THIS :P
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Preview built files
npm run preview
```

## Development

- **Development Mode**: `npm run dev` - Starts Vite dev server and Electron with hot reload
- **Production Build**: `npm run build` - Creates optimized build in `dist/` folder
- **Production Run**: `npm start` - Runs the built Electron application

## Project Structure

```
├── src/                 # Source files
│   ├── index.html      # Main HTML file
│   ├── script.js       # Three.js scene and game logic
│   └── style.css       # Menu and UI styles
├── static/             # Static assets (textures, fonts)
├── main.js             # Electron main process
├── preload.js          # Electron preload script
├── vite.config.js      # Vite configuration
└── package.json        # Dependencies and scripts
```

## Dependecies

- **Electron** - Desktop application framework
- **Vite** - Build tool and dev server
- **Three.js** - 3D graphics library
- **lil-gui** - Debug interface

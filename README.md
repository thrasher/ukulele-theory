# Ukulele Theory

This is a playground app for applying basic music theory to the ukulele. The chords shown are calculated from the 12 semitones, the tuning of the ukulele, and each chord's interval spelling, then rendered on the fly.

## Try It Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended) and `npm`

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Local Dev Server
```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) to view:
- **Chord chart:** `/` (or `/index.html`)
- **Interactive fretboard:** `/fretboard.html`

### 3. Run Tests
```bash
# Run unit tests once
npm test

# Run unit tests in watch mode while editing
npm run test:watch
```

### 4. Build and Preview the Production Bundle
```bash
# Run all tests and generate the static site in dist/
npm run build

# Serve the built dist/ folder locally to verify it in your browser
npm run preview
```

`npm run build` runs the test suite first (`npm test && vite build`), so `dist/` is only generated if all tests pass.

## Publishing (Root or Subpath like `host.com/mypath/`)

1. Run `npm run build` to run the tests and generate a fresh `dist/` directory.
2. Upload the **contents** of `dist/` (`index.html`, `fretboard.html`, `assets/`, and `vendor/`) to your static host or server directory:
   - Root hosting: `https://host.com/`
   - Subpath hosting: `https://host.com/mypath/`

Because Vite is configured with relative asset paths (`base: './'`), the same `dist/` output works at any root or nested subpath without rebuilding or changing configuration.

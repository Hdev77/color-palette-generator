# Color Palette Generator

A modern and interactive color palette generator built with React, TypeScript, and Sass. Generate harmonious color palettes, customize individual colors, explore color formats, and save your favorite palettes.

## Features

- Generate random color palettes with five colors
- Generate palettes using different harmony modes:
  - Monochromatic
  - Complementary
  - Analogous
  - Triadic
- Select a custom base color
- Lock individual colors while generating new palettes
- Edit colors using HEX, RGB, and HSL formats
- Copy color values to the clipboard
- Explore color shades and tints
- View complementary, analogous, triadic, and monochromatic color harmonies
- Save, rename, load, and delete palettes
- Persist saved palettes using LocalStorage
- Responsive design

## Tech Stack

- React
- TypeScript
- Vite
- Sass (SCSS)
- Vitest
- React Testing Library
- HTML5

## Project Architecture

The project follows a feature-based structure with a 7-1 Sass architecture and BEM naming convention.

```text
src/
├── assets/
├── components/
├── features/
│   └── palette/
├── pages/
│   └── Home/
├── styles/
│   ├── abstracts/
│   ├── base/
│   ├── components/
│   └── pages/
├── App.tsx
└── main.tsx
```

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
git clone https://github.com/Hdev77/color-palette-generator.git
cd color-palette-generator
npm install
```

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

### Run Tests

```bash
npm run test:run
```

### Run Linter

```bash
npm run lint
```

## Testing

The project uses Vitest and React Testing Library for unit and integration testing.

## License

This project is licensed under the MIT License.

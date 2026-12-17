# ZingGrid x Astro - Part 2

Source code for blog post: [Adding ZingGrid to Your Astro Site The Easy Way - Part 2](#TODO)

[Country flags source](https://github.com/HatScripts/circle-flags)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v22.23.4 or later (`nvm use` picks it up from `.nvmrc`)
- npm (included with Node.js)

### Install

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd zinggrid-astro-pt-2
npm install
```

ZingGrid is bundled in `public/libraries/`, so no separate install is needed.

### Run the app

Start the development server:

```bash
npm run dev
```

Then open [http://localhost:4321](http://localhost:4321) in your browser. The page reloads as you edit files.

### Build for production

```bash
npm run build     # outputs static site to ./dist
npm run preview   # serves the production build locally
```

## Scripts

| Command           | Action                                      |
| :---------------- | :------------------------------------------ |
| `npm install`     | Install dependencies                        |
| `npm run dev`     | Start dev server at `localhost:4321`        |
| `npm run build`   | Build the production site to `./dist/`      |
| `npm run preview` | Preview the production build locally        |


## Testing

| Command             | Action                                                        |
| :------------------ | :------------------------------------------------------------ |
| `npm run test:unit` | Vitest unit tests (grid config, theme picker wiring)          |
| `npm run test:e2e`  | Playwright e2e tests (starts the dev server if not running)   |
| `npm test`          | Run both                                                      |

First time only: `npx playwright install chromium`.

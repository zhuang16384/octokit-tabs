# Octokit-Tabs

> A browser extension that enhances browser history recording and helps safely stash high-value text content like articles directly to your local file system.

This project is built using modern web extension development practices, specifically [WXT](https://wxt.dev/), [Preact](https://preactjs.com/), and [Tailwind CSS](https://tailwindcss.com/).

## Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed, along with **pnpm**, as this repository uses pnpm as its package manager.

```sh
npm install -g pnpm
```

## Running the Project

To start development and launch a live-reloading browser environment:

1. **Install Dependencies**
   ```sh
   pnpm install
   ```

2. **Start the Development Server**
   ```sh
   pnpm dev
   ```
   This command automatically launches a dedicated Chrome instance (for testing purposes) with the extension installed. As you make changes to the source code, the extension inside this browser will hot-reload or automatically update.

## Building for Production

When you are ready to package the extension for release:

1. **Build the extension files**
   ```sh
   pnpm build
   ```
   *The compiled extension will be placed inside the `.output/` directory.*

2. **Create a zip archive (for the Chrome Web Store / Firefox Add-ons)**
   ```sh
   pnpm zip
   ```
   *This compiles the extension and output a `.zip` file ready for store upload.*

## Debugging

- **Popup & UI Debugging:** Launch `pnpm dev` and right-click on the extension popup to "Inspect Element". You can use the standard Chrome DevTools to debug Preact components, network calls, and CSS.
- **Background / Content Scripts:** For scripts running in the background or injected into pages, open the Extensions page (`chrome://extensions/`) in the dev browser, enable "Developer mode", and inspect the respective service worker or page contexts.

## Documentation

For a detailed analysis of the project's goals, technical architecture, and module breakdown, refer to the [Project Docs](./docs/README.md).

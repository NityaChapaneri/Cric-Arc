# React + Vite Website

A simple React website built with Vite, TypeScript, and React 18.

## Getting Started

### Prerequisites

- Node.js (v20.19.0 or higher, or v22.12.0 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

### Development

Start the development server:
```bash
npm run dev
```

The application will open automatically in your default browser at `http://localhost:3000`.

### Building

Build for production:
```bash
npm run build
```

### Preview

Preview the production build:
```bash
npm run preview
```

## Project Structure

```
project/
├── src/
│   ├── App.tsx       # Main App component
│   ├── App.css       # App styles
│   ├── index.css     # Global styles
│   └── main.tsx      # Entry point
├── index.html        # HTML template
├── vite.config.ts    # Vite configuration
├── tsconfig.json     # TypeScript configuration
└── package.json      # Dependencies and scripts
```

## Features

- ⚡ Fast development server with Vite
- ⌨️ TypeScript for type safety
- 🎨 React 18 with Hooks
- 🔥 Hot Module Replacement (HMR)

## Deployment 🚀

To make the app available to everyone via a link (e.g. GitHub Pages, Netlify, Vercel):

1. **Build the production bundle**
   ```bash
   npm run build
   ```

2. **Host the `dist/` folder**
   - **GitHub Pages**
     - Install `gh-pages` as a dev dependency: `npm install --save-dev gh-pages`
     - Add a `homepage` field to `package.json` with your repo URL (e.g. `"homepage": "https://<username>.github.io/<repo>"`).
     - Add these scripts to `package.json`:
       ```json
       "scripts": {
         "predeploy": "npm run build",
         "deploy": "gh-pages -d dist"
       }
       ```
     - Run `npm run deploy` and GitHub will serve the site at the link above.
   - **Netlify / Vercel**
     - Connect the GitHub repository and set the build command to `npm run build` with the publish directory `dist`.
     - After deployment, you’ll get a shareable URL where anyone can open the app.

Once hosted, users can access the app with a simple click on the provided link.

## Learn More

- [Vite Documentation](https://vitejs.dev)
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org)

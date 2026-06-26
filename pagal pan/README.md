# ScoliAssist Backend

This workspace now includes a simple Node/Express backend for the `index (3).html` frontend.

## Available commands

- `npm install` - install server dependencies
- `npm run dev` - start the backend with `nodemon` and live reload support
- `npm start` - run the backend once

## What is included

- `server.js` - Express server exposing auth, patient history, scan upload, and progress APIs
- `package.json` - scripts and dependencies
- `.gitignore` - ignores `node_modules` and uploaded files

## Usage

1. Run `npm install`
2. Run `npm run dev`
3. Open `http://localhost:3000`

The server also injects live reload support for HTML changes.

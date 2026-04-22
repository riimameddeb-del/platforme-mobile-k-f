# Web Setup Instructions

## Fixed Issues

1. **Entry Point**: Changed from `expo-router/entry` to custom `index.js` with proper Expo Router context
2. **Bundler**: Changed from Metro to Webpack for web builds (app.json)
3. **Layout**: Updated `app/_layout.tsx` to use `<Slot />` instead of `<Stack />`
4. **Index Route**: Created `app/index.tsx` to handle initial routing
5. **Layouts**: Added missing layout files for (auth) and [slug] routes
6. **Webpack Config**: Added webpack.config.js for proper web bundling
7. **Metro Config**: Added metro.config.js for cross-platform support

## Installation Steps

```bash
cd frontend
npm install
```

## Running the Web App

```bash
npm run web
```

This will start the Expo development server and open the web app in your browser.

## Building for Production

```bash
npx expo export --platform web
```

The build output will be in the `dist/` directory.

## Troubleshooting

If you still see a blank page:

1. Clear the Expo cache: `npx expo start --clear`
2. Delete node_modules and reinstall: `rm -rf node_modules && npm install`
3. Check browser console for errors
4. Ensure all dependencies are installed correctly

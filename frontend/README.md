# Ko-Fi Creator Platform - Frontend

React Native + Expo SDK 51 frontend for the Ko-Fi Creator Platform.

## Features

- **Cross-platform**: iOS, Android, and Web from a single codebase
- **Expo Router v3**: File-based routing
- **NativeWind v4**: Tailwind CSS for React Native
- **Internationalization**: Support for English, French, and Arabic with RTL support
- **Real-time updates**: Socket.io integration for live dashboard
- **Secure authentication**: JWT with refresh token rotation
- **Platform abstractions**: Native and web implementations for file pickers, payments, and push notifications

## Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- EAS CLI (for native builds): `npm install -g eas-cli`

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
```
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
EXPO_PUBLIC_SOCKET_URL=http://localhost:3000
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_key
```

## Development

### Web
```bash
npm run web
```

### iOS (requires macOS)
```bash
npm run ios
```

### Android
```bash
npm run android
```

### Expo Go (all platforms)
```bash
npm start
```

## Project Structure

```
frontend/
├── app/                    # Expo Router screens
│   ├── (auth)/            # Authentication screens
│   ├── (tabs)/            # Tab-based navigation
│   │   ├── dashboard/     # Creator dashboard
│   │   └── supporter/     # Supporter screens
│   └── [slug].tsx         # Dynamic creator profile
├── components/            # Reusable components
├── hooks/                 # Custom hooks (useAuth, useI18n)
├── lib/                   # Utilities (API, Socket.io, i18n, storage)
├── locales/              # Translation files (en, fr, ar)
├── global.css            # Global Tailwind styles
└── app.json              # Expo configuration
```

## Key Libraries

- **expo-router**: File-based routing
- **nativewind**: Tailwind CSS for React Native
- **socket.io-client**: Real-time communication
- **axios**: HTTP client
- **i18n-js**: Internationalization
- **expo-secure-store**: Secure token storage (native)
- **js-cookie**: Cookie management (web)
- **@stripe/stripe-react-native**: Stripe payments (native)
- **@stripe/stripe-js**: Stripe payments (web)

## Testing

```bash
npm run test
```

## Building

### Web
```bash
expo export --platform web
```

### Native (via EAS)
```bash
eas build --platform ios
eas build --platform android
```

## Environment Variables

See `.env.example` for all available configuration options.

## Internationalization

The app supports three languages:
- **English (en)** - Default
- **French (fr)**
- **Arabic (ar)** - With RTL support

Language selection is persisted in device storage and can be changed from the home screen.

## Authentication

- JWT tokens are stored securely using platform-specific storage
- Automatic token refresh on expiration
- Auth guard redirects unauthenticated users to login
- Support for OAuth2 (Google, GitHub)

## Real-time Dashboard

The creator dashboard uses Socket.io to receive real-time updates:
- New donations
- New subscriptions
- New orders
- Visitor count changes

## Contributing

Follow the existing code style and structure. Use TypeScript for type safety.

## License

MIT

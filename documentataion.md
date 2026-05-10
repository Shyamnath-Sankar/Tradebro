# tradebro Documentation

tradebro is a mobile-first AI trading chart analysis app. It lets users sign in with Google, view market snapshots, scan or upload chart images, generate AI-powered technical analysis, save results, share signals, and browse saved analyses from a phone-style interface.

The app is built as a React/Vite web application and wrapped for Android with Capacitor.

## Tech Stack

- React 19 for UI rendering.
- Vite 8 for local development and production builds.
- Tailwind CSS 3 and custom CSS for styling, animations, spacing, and mobile-shell layout.
- Firebase Authentication for Google sign-in.
- Firebase Analytics when browser support is available.
- Capacitor 8 for native Android packaging and device APIs.
- Capacitor Camera for chart capture and gallery selection.
- Capacitor Preferences for native persistent storage.
- Capacitor Share for native sharing.
- Local storage for web persistent storage.
- Google Generative Language OpenAI-compatible chat completions API for chart analysis.
- lucide-react for app icons.

## Application Purpose

tradebro is designed for retail traders who want fast, structured chart analysis from an uploaded image. The app focuses on:

- Capturing or uploading chart screenshots.
- Sending chart images to an AI model for technical analysis.
- Returning structured trade information such as trend, confidence, support, resistance, indicators, entry zone, target, stop loss, and risk/reward.
- Presenting the analysis in a clean mobile UI.
- Saving and reviewing previous analyses.
- Displaying demo market data, recent analyses, and live-signal style cards.

The app is not a trading execution platform and does not place trades.

## Project Structure

```text
Tradebro/
  android/                 Capacitor Android project
  dist/                    Production web build output
  public/                  Public static assets
  src/
    assets/                Static source assets
    components/            Shared UI components
    data/                  Mock market and analysis data
    hooks/                 React hooks
    screens/               Screen-level React components
    services/              Firebase, AI, and storage services
    styles/                Extra animation CSS
    App.jsx                App-level screen state and navigation
    main.jsx               React entry point
    index.css              Global CSS and Tailwind imports
  .env.example             Environment variable template
  capacitor.config.ts      Capacitor app configuration
  package.json             npm scripts and dependencies
  tailwind.config.js       Tailwind theme configuration
  vite.config.js           Vite configuration
```

## Main Entry Points

- `src/main.jsx` mounts the React app into the root DOM element.
- `src/App.jsx` controls the current screen, authentication state, selected analysis, and navigation history.
- `src/services/firebase.js` initializes Firebase Auth and Analytics.
- `src/services/ai.js` handles AI chart analysis requests and demo-mode fallback.
- `src/services/storage.js` handles saved analyses, prompt templates, and settings.
- `capacitor.config.ts` configures the Android app ID, app name, and web output directory.

## Screens

### Splash Screen

File: `src/screens/SplashScreen.jsx`

Displays animated branding and then routes to either the home screen or authentication screen depending on the current auth state.

### Authentication Screen

File: `src/screens/AuthScreen.jsx`

Provides Google sign-in. On web, sign-in uses a Firebase popup. On native platforms, sign-in should be completed through an in-app browser flow (Chrome Custom Tabs / SFSafariViewController) with Firebase redirect and a deep-link callback back into the app.

### Home Screen

File: `src/screens/HomeScreen.jsx`

Shows the main dashboard after sign-in. It includes:

- Personalized greeting.
- Profile entry point.
- Market overview cards.
- Scan chart and upload chart actions.
- Ask AI visual entry card.
- Live signals entry card.
- Recent analyses.
- Trending tickers.

### Scan Screen

File: `src/screens/ScanScreen.jsx`

Lets the user take a chart photo or import one from the gallery using Capacitor Camera. After an image is selected, the user can run a full chart analysis. While analysis is running, progress messages are shown.

### Analysis Screen

File: `src/screens/AnalysisScreen.jsx`

Displays the AI result. The screen includes:

- Symbol and exchange.
- Trend and confidence.
- Uploaded/analyzed chart image.
- AI summary and strategy.
- Support and resistance levels.
- Indicator readings.
- Entry zone, target, stop loss, and risk/reward.
- Save to watchlist action.
- Native/share action.
- New analysis action.

### History / Signals Screen

File: `src/screens/HistoryScreen.jsx`

Displays demo live-signal cards and saved analyses. If there are no saved analyses, it falls back to mock recent analysis data.

### Markets Screen

File: `src/screens/MarketsScreen.jsx`

Displays available market cards from mock data, including index, crypto, commodity, and currency-style entries.

### Settings Screen

File: `src/screens/SettingsScreen.jsx`

Shows the signed-in user's profile, subscription-style card, settings rows, an AI management notice, and log-out action.

## Navigation

The app does not use a route library. Navigation is handled in `src/App.jsx` with local React state:

- `currentScreen` stores the active screen.
- `navigationHistory` stores previous screens for back navigation.
- `currentAnalysis` stores the analysis currently being displayed.

Supported screen keys are:

- `splash`
- `auth`
- `home`
- `scan`
- `analysis`
- `history`
- `markets`
- `settings`

Bottom navigation is implemented by `src/components/BottomNav.jsx` and includes Home, Charts, Scan, Signals, and Profile.

## Authentication

Authentication is implemented in:

- `src/hooks/useAuth.js`
- `src/services/firebase.js`

The Firebase config is initialized in `firebase.js`. The app uses Firebase's `onAuthStateChanged` listener to keep the UI in sync with the authenticated user.

Google sign-in behavior:

- Web: `signInWithPopup(auth, googleProvider)`
- Native Capacitor platform: in-app OAuth flow using Firebase redirect + app deep link return (instead of external browser handoff UX)

### Native In-App Google Sign-In Notes

Google OAuth does not allow username/password entry inside an embedded WebView for security reasons. The supported in-app experience on Android/iOS is:

1. Launch OAuth in a secure system in-app browser (Chrome Custom Tabs / SFSafariViewController).
2. Complete Google auth and Firebase redirect.
3. Return to the app via configured deep link / app link.
4. Restore app session from Firebase `onAuthStateChanged`.

This is considered in-app sign-in and avoids full browser-app context switching while remaining compliant with Google OAuth policy.

Sign out uses Firebase `signOut(auth)` and then returns the user to the authentication screen.

## AI Chart Analysis

AI analysis is implemented in `src/services/ai.js`.

The `analyzeChart(base64Image, analysisType)` function:

1. Reads AI environment variables from `import.meta.env`.
2. Uses demo mode when `LLM_API_KEY` or `LLM_BASE_URL` is missing.
3. Sends the chart image to an Azure/OpenAI-compatible chat completions endpoint when AI credentials are configured.
4. Requests a JSON response with a strict technical-analysis schema.
5. Returns either `{ ok: true, data }` or `{ ok: false, error }`.

Expected AI response fields include:

- `trend`
- `confidence`
- `volatility`
- `sentiment`
- `sentiment_score`
- `patterns`
- `support_levels`
- `resistance_levels`
- `indicators`
- `entry_zone`
- `target`
- `stop_loss`
- `risk_reward`
- `timeframe`
- `strategy`
- `summary`

### Demo Mode

When AI credentials are not present, the app waits briefly and returns `sampleAnalysis` from `src/data/mockData.js`. This allows the UI flow to work without a live AI backend.

### Production Security Note

The current AI request is made from client-side code. For production, AI calls should be proxied through a backend service so API keys, model settings, and prompt instructions are not shipped to browsers or mobile clients.

## Data and Storage

Persistent storage is implemented in `src/services/storage.js`.

Storage keys:

- `tradebro_analyses`
- `tradebro_prompt_templates`
- `tradebro_settings`

Storage behavior:

- On native platforms, the app uses Capacitor Preferences.
- On web, the app uses `localStorage`.

Available storage functions:

- `saveAnalysis(analysis)` saves or replaces an analysis by ID.
- `getAnalyses()` returns saved analyses sorted by most recent timestamp.
- `deleteAnalysis(id)` removes an analysis.
- `savePromptTemplate(template)` saves a custom prompt template.
- `getPromptTemplates()` returns saved prompt templates or defaults.
- `deletePromptTemplate(id)` removes a prompt template.
- `getSettings()` returns saved settings merged with defaults.
- `saveSettings(settings)` persists updated settings.

Default settings include model name, analysis type, language, confidence display, auto-save flag, notification preferences, chart theme, and compact mode.

## Mock Data

Demo data lives in `src/data/mockData.js` and includes:

- `marketCards` for market overview and charts.
- `recentAnalyses` for dashboard and fallback history content.
- `trendingTickers` for quick ticker cards.
- `sampleAnalysis` for demo AI output and default analysis display.

## Styling

Global styling is defined in `src/index.css` and `src/styles/animations.css`.

The UI is optimized for a mobile app layout:

- `app-shell` creates the full-page background.
- `mobile-frame` constrains the app to a phone-sized max width.
- `screen-scroll` enables internal screen scrolling.
- `pb-nav` and `nav-safe` handle bottom navigation and safe-area spacing.
- `tap-target` adds consistent touch interaction feedback.
- `card`, `glass-card`, and related classes provide shared visual treatment.

Tailwind theme values are extended in `tailwind.config.js` with:

- Inter font family.
- CSS variable-backed color names.
- Custom card and glow shadows.

## Environment Variables

Environment variables are documented in `.env.example`:

```env
LLM_API_KEY=your_api_key_here
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
LLM_MODEL=gemini-3-flash-preview
```

Vite is configured in `vite.config.js` to expose variables with these prefixes:

- `VITE_`
- `LLM_`

The AI service expects an OpenAI-compatible `chat/completions` path on top of `LLM_BASE_URL`.

Create a local environment file, usually `.env.local`, for development secrets and local model configuration.
Never commit real secret values. Keep `LLM_API_KEY` only in local/private environment configuration.

## Local Development

Install dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Build the production web app:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The current `package.json` does not define lint or test scripts.

## Android Development

The Android app is managed through Capacitor.

Capacitor configuration:

- App ID: `com.tradebro.app`
- App name: `tradebro`
- Web output directory: `dist`

Typical Android workflow:

```bash
npm run build
npx cap sync android
npx cap open android
```

To build a debug APK from the Android project on Windows:

```bash
cd android
.\gradlew.bat assembleDebug
```

Android package details are configured in `android/app/build.gradle`:

- Namespace: `com.tradebro.app`
- Application ID: `com.tradebro.app`
- Version code: `1`
- Version name: `1.0`

## Important Dependencies

Runtime dependencies:

- `@capacitor/android`
- `@capacitor/camera`
- `@capacitor/cli`
- `@capacitor/core`
- `@capacitor/preferences`
- `@capacitor/share`
- `firebase`
- `lucide-react`
- `react`
- `react-dom`

Development dependencies:

- `@vitejs/plugin-react`
- `autoprefixer`
- `postcss`
- `tailwindcss`
- `typescript`
- `vite`

## User Flow

1. User opens the app and sees the splash screen.
2. App checks Firebase authentication state.
3. Unauthenticated users are sent to Google sign-in.
4. Authenticated users land on the home dashboard.
5. User chooses Scan Chart or Upload Chart.
6. User captures or imports an image.
7. App sends the base64 chart image for AI analysis, or uses demo fallback if AI credentials are absent.
8. Analysis results are displayed with trend, confidence, levels, indicators, and trade plan.
9. User can save the analysis, share it, start another analysis, or view saved analyses from the Signals screen.

## Current Limitations

- Market cards, live signals, recent analyses, and trending tickers are mock/demo data.
- The Ask AI card on the home screen is currently visual only and does not open a chat screen.
- Settings rows are mostly presentational and do not yet expose editable settings UI.
- The AI API call currently runs client-side; production deployments should use a backend proxy.
- No automated tests or lint scripts are currently configured in `package.json`.

## Maintenance Notes

- Keep `src/data/mockData.js` updated if demo content changes.
- Keep AI schema changes synchronized between `src/services/ai.js` and `src/screens/AnalysisScreen.jsx`.
- Run `npm run build` before syncing Capacitor Android assets.
- Avoid committing `.env.local` or any file containing real API keys.
- If native plugins change, run `npx cap sync android` before opening Android Studio.

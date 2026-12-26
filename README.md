# OrtsSpur Mobile

React Native / Expo app for Android and iOS. The current delivery target is a directly installable Android APK.

## Included features

- Vehicle selection: car, motorcycle, truck, bicycle, walking.
- Background GPS tracking with an Android location foreground service.
- Automatic trip detection based on sustained movement and stop duration.
- Local trip archive and route rendering.
- German speech recognition connected to place search.
- Nominatim geocoding and saved place markers.
- Leaflet/OpenStreetMap map inside a React Native WebView (no Google Maps API key).
- Local data storage and migration from the earlier prototype.

## Install and validate

Use Node.js 20.19.4 or newer compatible with Expo SDK 54. The project is configured for npm.

```bash
npm install
npx expo install --fix
npm run check
```

The `expo-speech-recognition` package is pinned to 3.1.3, the SDK 54 distribution. Expo SDK 54's bundled native module versions are used for Location, TaskManager, StatusBar, AsyncStorage, React Native, and WebView.

## Build an Android APK in the cloud

```bash
npx eas-cli build --platform android --profile preview
```

The EAS `preview` profile produces an APK for direct installation. Expo EAS requires an Expo account, project initialization, and remote Android signing credentials. EAS can manage the Android keystore when prompted.

## Important limitations

This source project has not yet been dependency-installed, typechecked against installed package typings, compiled, signed, installed, or tested on a physical Android device in this environment. A cloud dependency install, Expo Doctor, APK build, and real-device QA are still required. Android manufacturers may restrict background GPS through battery management. A force-stop by the user or system can stop tracking; OrtsSpur does not claim to record through a force-stop or device shutdown.

The automatic trip detector is a heuristic, not a certified vehicle/activity classifier. Its thresholds need calibration on the target device and in real driving conditions.

## Data and privacy

Trip and saved-place records are stored locally on the device. Place search sends the typed/spoken place name to the Nominatim geocoding service. The map loads OpenStreetMap tiles and includes attribution. Internet access is required for geocoding and map tiles.

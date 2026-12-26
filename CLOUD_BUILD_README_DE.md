# OrtsSpur – Android APK mit Expo EAS erstellen

## Ergebnis

Das Profil `preview` ist auf eine **direkt installierbare Android-APK** eingestellt (`distribution: internal`, `android.buildType: apk`). Es wird kein Android Studio und kein lokaler Android-SDK benötigt, weil Expo den Build in der Cloud ausführt.

## Voraussetzungen

- Kostenloses Expo-Konto: https://expo.dev/signup
- Cloud-Terminal oder Rechner mit Node.js 20.19.4 und npm
- Einmalige Anmeldung am Expo-Konto

Der kostenlose Expo-Plan umfasst laut Preisseite derzeit bis zu 15 Android- und 15 iOS-Builds; die Warteschlange hat niedrige Priorität. Preise und Kontingente können sich ändern: https://expo.dev/pricing

## Build starten

Im Projektordner:

```bash
npm install
npx expo install --check
npx expo-doctor
npx tsc --noEmit
npx eas-cli@latest login
npx eas-cli@latest whoami
npx eas-cli@latest build:configure --platform android
npx eas-cli@latest build --platform android --profile preview
```

Alternativ unter Linux/macOS das Skript ausführen:

```bash
./BUILD_ANDROID_APK.sh
```

Beim ersten Build fragt EAS nach der Projektverknüpfung und Android-Signierung. Die Android-Keystore-Erstellung kann von EAS verwaltet werden. Keine Expo-Zugangsdaten oder Tokens in Projektdateien eintragen.

## APK installieren

Nach erfolgreichem Build stellt Expo eine Build-Seite mit Download-Link bzw. QR-Code bereit. Auf dem Android-Smartphone den Link öffnen, APK herunterladen und installieren. Falls Android nachfragt, dem Browser einmalig die Berechtigung „Unbekannte Apps installieren“ erteilen.

## Wichtige technische Hinweise

- `expo-speech-recognition` ist auf Version 3.1.3 festgelegt; diese Version ist beim Paket als `sdk-54` veröffentlicht.
- Native Sprach- und Hintergrundstandortmodule funktionieren nicht in Expo Go; sie benötigen einen nativen Build.
- Das `preview`-Profil erzeugt eine APK, kein Play-Store-AAB.
- Ein erfolgreicher Cloud-Build beweist nicht, dass GPS-Hintergrundaufzeichnung auf jedem Herstellergerät zuverlässig läuft. Akkuoptimierung und „Standort immer zulassen“ sind gerätespezifisch zu testen.
- Nominatim und OpenStreetMap werden über das Internet verwendet. Vor öffentlicher Verteilung sind Datenschutzinformationen und die aktuellen Nutzungsrichtlinien der Dienste zu prüfen.
- Dieses Paket ist ein Build-Kandidat. Es wurde hier nicht mit installierten npm-Abhängigkeiten typgeprüft, nicht durch Expo Doctor geprüft, nicht kompiliert und nicht auf einem Android-Gerät getestet.

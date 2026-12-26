#!/usr/bin/env bash
set -euo pipefail

printf '\nOrtsSpur – Android APK Cloud Build\n'
printf '%s\n' '---------------------------------'

if ! command -v node >/dev/null 2>&1; then
  echo 'FEHLER: Node.js fehlt. Verwende Node.js 20.19.4.' >&2
  exit 1
fi

NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$NODE_MAJOR" -lt 20 ]; then
  echo 'FEHLER: Node.js 20 oder neuer wird benötigt.' >&2
  exit 1
fi

if [ ! -f package.json ] || [ ! -f eas.json ]; then
  echo 'FEHLER: Bitte das Terminal im OrtsSpur-Projektordner öffnen.' >&2
  exit 1
fi

echo '1/5 – Abhängigkeiten installieren'
npm install

echo '2/5 – Expo-Paketversionen prüfen'
npx expo install --check

echo '3/5 – Projekt prüfen'
npx expo-doctor
npx tsc --noEmit

echo '4/5 – Expo-Konto prüfen'
npx eas-cli@latest whoami || {
  echo 'Bitte zuerst mit „npx eas-cli@latest login“ bei Expo anmelden.' >&2
  exit 2
}

echo '5/5 – EAS-Projekt konfigurieren und Android-APK in der Expo-Cloud bauen'
npx eas-cli@latest build:configure --platform android
npx eas-cli@latest build --platform android --profile preview

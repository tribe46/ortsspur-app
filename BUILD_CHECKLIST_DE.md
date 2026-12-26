# OrtsSpur – Freigabecheckliste Android

## Cloud-Build
- [ ] Kostenloses Expo-Konto vorhanden und angemeldet.
- [ ] Projekt mit `eas build:configure --platform android` verknüpft.
- [ ] `npm install` erfolgreich.
- [ ] `npx expo install --check` erfolgreich.
- [ ] `npx expo-doctor` ohne kritische Fehler.
- [ ] `npx tsc --noEmit` ohne Fehler.
- [ ] EAS Android-Keystore verwaltet/erstellt.
- [ ] `preview`-Build erfolgreich; APK-Datei aus EAS heruntergeladen.

## Gerätetest
- [ ] APK installiert und gestartet.
- [ ] Standortdienste, Mikrofon und Hintergrundstandort freigegeben.
- [ ] Akkuoptimierung für OrtsSpur geprüft.
- [ ] Fahrtstart bei anhaltender Bewegung erkannt.
- [ ] Route bei gesperrtem Bildschirm aufgezeichnet.
- [ ] Fahrtende nach vier Minuten Stillstand erkannt.
- [ ] Manuelles Stoppen speichert eine aktive Fahrt.
- [ ] Deutsche Spracheingabe funktioniert und Ort lässt sich geocodieren.
- [ ] Karte lädt OpenStreetMap-Kacheln und zeigt Route/Ortsmarkierungen.
- [ ] Archiv bleibt nach App-Neustart erhalten.
- [ ] Mehrere reale Fahrten mit unterschiedlichen Fahrzeugen geprüft.

## Bekannte Einschränkungen
- Android kann Standortdienste nach Force Stop oder abhängig von herstellerspezifischen Energiesparregeln beenden.
- Automatische Fahrterkennung ist eine Geschwindigkeits-/Stillstandsheuristik und muss im Alltag kalibriert werden.
- Die öffentliche Nominatim-Suche ist für moderate Nutzung gedacht; vor breiter Veröffentlichung muss ein geeigneter Geocoding-Dienst bzw. die Einhaltung der Nutzungsrichtlinien sichergestellt werden.

# Rohner AG – interaktive 3D-Webseite

Die Webseite verwendet Three.js und wird lokal mit der VS-Code-Erweiterung **Live Server** gestartet.

## Status
- Scrollgesteuerte 3D-Fahrt und Prototyp-LKW funktionieren.
- Optionaler GLB-Modellimport ist eingerichtet.
- Wenn keine Modell-Datei vorhanden ist, bleibt der bisherige LKW sichtbar.
- **Noch kein fotorealistisches Originalmodell vorhanden.** Die Fotos des Volvo FH 540 mit Fassi F545 dienen als Vorlage.

## Eigenes Fahrzeug einbinden

1. Ein für WebGL optimiertes Volvo-/Kranmodell als `GLB` erstellen oder lizenzieren.
2. Unter `assets/models/rohner-volvo-fh540.glb` speichern.
3. In VS Code über Live Server starten; der Loader ersetzt den Prototyp automatisch.
4. Modellkonvention: Fahrzeugfront Richtung `-Z`, oben `+Y`; das Modell sollte die originale Fahrzeugorientierung und sinnvoll dimensionierte Geometrie besitzen.

**Noch offen:** Bewegliche Räder und Fassi-Krangelenke eines importierten GLB separat verdrahten. Der bisherige Prototyp animiert seinen Kran; das GLB fährt zunächst als Ganzes mit.

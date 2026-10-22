# Rohner AG – interaktive 3D-Webseite

## Stand (Oktober 2026)

Die Firmenwebseite wird mit einer hochwertigen **fotorealistischen 3D-Reise** geplant: Der originale Rohner Volvo FH 540 (dunkelgrün/gelb), Fassi F545-Kran, Schweizer Landschaft, scrollgesteuerte Fahrt und Entladen.

Der erste rein geometrische JavaScript-LKW war qualitativ nicht ausreichend. Er ist **nicht mehr auf der Webseite sichtbar**. Die funktionierende Codeversion ist im GitHub-Branch `backup/volvo-prototyp-phase1-2026-10-22` gesichert. Die Startseite ist bis zur tatsächlichen Modellierung bewusst als schlanke Text-/Designansicht belassen.

## Vorgehen – ohne Kauf von 3D-Modellen

1. **Blender installieren**: https://www.blender.org/download/
2. Fahrzeug anhand der vorhandenen Originalfotos mit nachvollziehbaren Mass- und Formreferenzen modellieren (kein automatisches Fantasie-Modell).
3. Einmaliges statisches Qualitätsreview (Front, Seiten, Dach, Achsen, Original-Lackierung).
4. Kranbauteile als separate Objekte/Gelenke modellieren, danach Animation testen.
5. PBR-Materialien, realistische Beleuchtung und passende, optimierte Umgebung.
6. Export als `assets/models/rohner-volvo-fh540.glb` und Integration in die Three.js-Scrollszene.

**Wichtig:** Ein kostenfreies Blender-Modell kann sehr hochwertig werden, erfordert aber sorgfältige Modellierarbeit. Fotorealismus ist derzeit noch nicht erreicht.

Die früheren `js/main.js`- und `js/volvo-prototype.js`-Dateien sind nur als Referenz für die bestehende Scrolltechnik enthalten; sie werden im HTML derzeit **nicht geladen**.

## Bestehende Struktur

- `index.html`, `css/style.css`: aktuell laufende Text-/Designansicht
- `js/`: bisherige experimentelle 3D-Logik, vorübergehend deaktiviert
- `assets/models/`: künftiges GLB-Modell
- `assets/textures/`: hochwertige Oberflächentexturen
- `assets/hdr/`: Umgebungslicht / HDRI

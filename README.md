# Rohner AG – interaktive 3D-Webseite

Eine scrollgesteuerte Three.js-Webseite für die Rohner AG Transporte, Siglistorf.

## Starten
1. Das Repository in Visual Studio Code öffnen.
2. Die Erweiterung **Live Server** starten (`index.html` → "Open with Live Server").
3. Im Browser scrollen. Die Fahrt hält an der Kran-Station an und führt danach weiter.

**Es ist keine kostenpflichtige Software oder kein gekauftes Modell nötig.**
Eine Internetverbindung ist nötig, um Three.js über jsDelivr zu laden.

## Aktueller Stand – Phase 1

- Selbsterstellter, detaillierter **Volvo-FH-inspirierter 3D-Prototyp** mit Rohner-Grün und Gelb
- Fahrerhaus, Dachspoiler, Scheiben, Spiegel, Grill, Beleuchtung, Tank, Felgen, Reifen und 3 Achsen
- „ROHNER“-Beschriftung und dreiteiliger **Fassi-inspirierter Ladekran**
- Scrollgesteuertes Anfahren und Anhalten an der Kran-Station
- Bewegliche Kranabschnitte, Hydraulik-Nachführung, Haken und Abstützungen
- Szene mit Strasse, Bäumen und Baustellen-Elementen
- Keine fremden oder kostenpflichtigen 3D-Assets verwendet

Das ist **ein kostenloses, geometrisch modelliertes Zwischenmodell**, noch **keine fotorealistische 1:1-Rekonstruktion** des tatsächlichen Volvo FH 540 mit Fassi F545. Proportionen, Auflieger, Krangelenke und Originalbeschriftung müssen anhand von Referenzen und/oder Blender verfeinert werden.

## Dateien
- `js/main.js` – 3D-Szene, Kamera, Scrollfahrt, Licht und optionales GLB-Laden
- `js/volvo-prototype.js` – modelliertes Fahrzeug + scrollgesteuerte Kransimulation
- `css/style.css` – Webseite und Inhaltsstationen
- `assets/models/` – für spätere echte GLB-Modelle
- `assets/textures/` – für künftige Lack-/Oberflächentexturen
- `assets/hdr/` – für künftige Umgebungsbeleuchtung

## Später echtes GLB ersetzen

Ein eigenes 3D-Modell kann unter `assets/models/rohner-volvo-fh540.glb` abgelegt werden. Der Loader tauscht das prozedurale Modell automatisch aus. Modellfront sollte in Richtung **-Z**, **+Y** ist oben.

**Wichtig:** Die separate Kran-/Radanimation des prozeduralen Modells lässt sich nicht automatisch auf ein beliebiges GLB übertragen. Dafür müssen die Gelenke des Blender-Modells gezielt benannt und animiert werden.

## Nächste Schritte
1. Screenshot und Sichtkontrolle in VS Code / Browser.
2. Geometrie anhand der 9 Fahrzeugfotos verfeinern.
3. Originaltreue Lackierung/Schriftzüge und die Fassi-Kinematik ausarbeiten.
4. Materialien, Licht, Schatten und Gelände für Fotorealismus weiterentwickeln.

# Rohner AG – Cinematic × The Journey

**Status:** Vorschau V1.0 (Oktober 2026). Die aktuelle Webseite verwendet **keine 3D-Technik**. Sie dient als modernes, responsives Grunddesign, in das später eure besten Rohner-Fotos und Videos eingesetzt werden.

## Lokal anschauen

1. In VS Code das Projekt \`firmenwebseite-rohner\` öffnen.
2. Im Terminal einmal \`git pull origin main\` ausführen.
3. \`index.html\` mit der Erweiterung **Live Server** öffnen.
4. Durch die Seite scrollen, Leistungen anklicken, Galerie filtern und Fotos vergrössern.

## Designkonzept

- **Cinematic Hero:** Grosser Titel mit bildschirmfüllendem Foto.
- **The Journey:** Gelbe Routenlinie, Scrollfortschritt, dezente Einblendungen.
- **Leistungen:** Klickbare Service-Bereiche mit wechselnden Bildern und Text.
- **Fuhrpark:** Grosses Fahrzeugporträt plus weitere Fahrzeugbilder.
- **Über uns:** Ruhiger emotionaler Bereich.
- **Geschichte:** Zeitstrahl-Platzhalter ohne erfundene Jahreszahlen.
- **Galerie:** Filter mit Kran, Transport, Baustelle; Bilder in Grossansicht.
- **Kontakt:** Einfache E-Mail-Handlung, bevor ein echtes Anfrageformular dazukommt.

## Platzhalterfotos

Derzeit verwenden mehrere Bildbereiche **temporäre Bilder von Unsplash**, teils mit fremden Fahrzeugen und Orten. Die Bilder sind **nicht** als Rohner-eigene Einsätze zu verstehen. Die sichtbar gekennzeichneten Bildplätze werden später gegen eigene Firmenfotos ersetzt.

Die externen Bild-URLs stehen aktuell in \`index.html\` und für das interaktive Leistungsbild in \`js/main.js\`. Die Fotoplätze sind absichtlich so gebaut, dass vorhandene URLs durch lokale Pfade getauscht werden können, ohne die Layouts anzupassen.

| Platz | Vorschlag für das finale Motiv | Späterer lokaler Pfad |
|---|---|---|
| 01 Hero | Querformatfoto eures markanten Volvo oder kurzer Film beim Anfahren | \`assets/images/hero-rohner.webp\` |
| 02 Hauptfahrzeug | Volvo FH 540 / Fassi mit sauberen Fahrzeugdetails, seitlich | \`assets/images/fuhrpark-volvo.webp\` |
| 03 Kipper | Euer Kipper beim Abladen / im Einsatz | \`assets/images/kipper.webp\` |
| 04 Beton & Silo | Euer Fahrmischer oder Silozug, bevorzugt vor Ort | \`assets/images/beton-silo.webp\` |
| 05 Über uns | Team, Fuhrpark oder Arbeitssituation | \`assets/images/team.webp\` |
| 06–11 Galerie | Echte Transporte und Kranarbeiten aus unterschiedlichen Blickwinkeln | \`assets/images/galerie-01.webp\` … |

**Kriterien für gute Aufnahmen:**
- Hero: Querformat (ideal 16:9), mindestens etwa 1920 px breit, freie Fläche für Text links.
- Fuhrpark: Fahrzeug vollständig sichtbar, ruhiger Hintergrund, gute Lichtstimmung.
- Galerie: Mix aus Übersicht, Detail, Arbeitssituation, Perspektiven und Tageszeiten.
- Möglichst keine erkennbaren Personen oder Kennzeichen ohne Prüfung der Rechte/Einwilligung.
- Vor Veröffentlichung Bildoptimierung (WebP/AVIF) und Freigabe.

## Anpassen

\`css/style.css\` – Layout, Schriftgrössen, Rohner-Grün und Goldgelb.

\`js/main.js\` – Menü, Scroll- und Routenanimation, Dienstleistungsumschaltung, Galerie-Filter und Bildgrossansicht.

\`index.html\` – Texte und alle fest eingebauten Bildplatzhalter.

## Vor öffentlicher Veröffentlichung unbedingt prüfen

1. Echte Rohner-Fotos bzw. lizenzierte Bilder verwenden, externe Vorschau-Platzhalter entfernen.
2. **Kontaktadresse** (\`info@rohner-ag.ch\`) prüfen – stammt aus der früheren Testseite und wurde noch nicht verifiziert.
3. Unternehmens- und Leistungsangaben, Rechtstexte, Datenschutzerklärung und Impressum vervollständigen.
4. Gegebenenfalls Social-Media-Links und Logo als Originaldatei ergänzen.
5. Mobilgeräte, Tastaturbedienung und Performance abschliessend testen.
6. Google Fonts und externe Unsplash-Bilder derzeit benötigen Internetzugang; für Veröffentlichung nach Möglichkeit lokal hosten und datenschutzrechtlich prüfen.

## Bildlizenz im Entwurf

Die verwendeten Vorschau-Fotos stammen aus **Unsplash** und unterliegen der [Unsplash-Lizenz](https://unsplash.com/license). Die Site kennzeichnet sie als vorläufig und nennt die Bildquelle im Footer. Vor dem echten Launch bevorzugen wir ausschliesslich eigene freigegebene Rohner-Motive.

## Backup

Die frühere 3D-Version liegt im GitHub-Branch \`backup/vor-cinematic-v1-2026-10-22\` und wurde nicht gelöscht. Der experimentelle Code \`js/volvo-prototype.js\` wird von der neuen Seite nicht mehr geladen.

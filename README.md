# Rohner AG – Cinematic Website

**Status:** Entwurf V1.7 (22.10.2026). Modernes Webdesign mit Platzhalterfotos, Scrollanimationen und einem vorbereiteten Kontaktformular. Das frühere 3D-Projekt ist gesichert; es wird aktuell **kein 3D** verwendet.

## Vorschau starten

1. VS Code öffnen → Projektordner `firmenwebseite-rohner`.
2. Im Terminal `git pull origin main` ausführen.
3. `index.html` über **Live Server** öffnen.
4. Im Browser die Seite mit `Ctrl + Shift + R` aktualisieren.

## V1.9 – Originalfotos in Fuhrpark, Geschichte und Galerie

Die Fotos aus dem Ordner „Rohner – The Journey“ sind eingebaut und fürs Web optimiert (WebP, je 800 px und 1400 px lange Kante, **ohne EXIF/GPS-Daten**).

- **Fuhrpark** (`images/fuhrpark/fahrzeug-NN-X-*.webp`): Ordner „WG N“ = Fahrzeug N. Es werden nur die 18 aktuellen Fahrzeuge gezeigt (Wagennummern 13 und 18–23 gibt es derzeit nicht). Das Schild zeigt einen Ausschnitt (`cover` wählt das Foto, `focus` den Ausschnitt); beim Darüberfahren mit der Maus wächst das ganze Foto samt gelber „rohner“-Leiste und Wagennummer animiert aus dem Schild heraus. Die Detailansicht zeigt das ganze Foto. Die Detailansicht zeigt alle Bilder als Vorschaubilder. Die Fahrzeugdaten stehen in `fleetData` in `js/main.js`; Modell und Kran wurden aus Fotos und Kran-Datenblättern abgeleitet und müssen noch geprüft werden. Der Volvo FH 540 mit Fassi F545RA ist jetzt **Fahrzeug 11** (Ordner WG 11).
- **Geschichte** (`images/geschichte/`): Archivbereich mit 6 historischen Bildern, per Klick in der Lightbox.
- **Filmsequenz** (`images/filmsequenz/`): vier Fotos aus „Gallerie“ (Flotte, unterwegs, Kraneinsatz, Spiegelung), 1200 und 2200 px.
- **Galerie** (`images/galerie/`): 56 Bilder, Filter Kranarbeiten / Holz & Rohre / Baustelle / Wegbau / Flotte & Unterwegs. Es werden zuerst 12 Bilder gezeigt, der Rest über „Weitere Bilder anzeigen“.
- **Leistungen** (`images/leistungen/`): Titelbilder Kranarbeiten (WG 11), Kippertransporte (WG 9), Silotransporte (WG 7), Betontransporte (WG 10) und Spezialtransporte (WG 8).

Neue Fotos: als WebP in den passenden Ordner legen und in `index.html` (Galerie/Geschichte) bzw. `fleetData` (Fuhrpark) eintragen.

## Hero V1.8 – Firmenclaim als Titel

Der Startbildschirm trägt neu den offiziellen Claim **„Ihr Partner rund um den Transport“** als grosse, **dreizeilige** Hauptüberschrift. „Ihr Partner“ ist gelb, „rund um den Transport“ weiss. Die Gestaltung ist bewusst kleiner und auf die **linke Bildhälfte** begrenzt, sodass die echte, bei Nacht beleuchtete Rohner-Flotte auf dem Titelmotiv sichtbar bleibt. Der bisherige Titel „WIR BEWEGEN MEHR.“ und die kleine doppelte Claim-Zeile wurden entfernt.

Der erklärende Text **„Nicht einfach von A nach B. Sondern mit Erfahrung, Präzision und Leidenschaft.“** bleibt erhalten. Ebenso werden die Buttons, der Scrollhinweis und die Kapitelnummer unverändert angezeigt. Die Entwicklungsbeschriftung **„Bildplatz 01 / Titelmotiv“** ist entfernt.

Dateien: `index.html` und `css/style.css`. Zur Kontrolle nach `git pull origin main` den Browser mit `Ctrl + Shift + R` aktualisieren. Für die endgültige Abnahme auf Desktop und Smartphone die Text-/Bildbalance nochmals visuell prüfen.

## Titelmotiv 01 – Rohner-Flotte bei Nacht

Das Startbild `BILDPLATZ 01 / TITELMOTIV` nutzt jetzt die echte Rohner-Flottenaufnahme `images/titelmotiv-01.jpg` (1920 × 1080, optimiertes JPEG). Grundlage ist die vom Nutzer eingereichte Originalfotografie. Die ebenfalls lokal abgelegte PDF-Version ist **nicht** als Bildquelle für das HTML nötig: Ein `<img>`-Element kann PDF-Dateien nicht unmittelbar anzeigen. Beim nächsten `git pull origin main` wird die benötigte JPEG-Datei automatisch in den Projektordner geladen.

Die CSS-Regel `.hero-image` verwendet `width:100%; height:100%; object-fit:cover; object-position:center 53%`. Dadurch wird das Motiv je nach Bildschirmformat **beschnitten, aber nie in die Breite oder Höhe verzerrt**. Auf sehr schmalen Smartphone-Displays zeigt der Cover-Ausschnitt naturgemäss nur einen mittleren Teil des breiten Flottenfotos.

## Offizielles Rohner AG Logo

Die Datei `assets/rohner-logo-offiziell.svg` ist die **Web-Vektorfassung des vom Unternehmen gelieferten offiziellen Logos** aus `2023_Logo_Rohner_rechts_4f.pdf`. Sie enthält die grün-gelbe Wortmarke **„rohner ag“**, die beiden grünen Querlinien und den Zusatz **„Transporte 5462 Siglistorf“**. Diese Datei ist ab jetzt die Referenz für die Website; statt eines frei nachgebauten Schriftzugs immer dieses Originalmotiv verwenden.

Sie ist in **Header**, **Footer** und als **SVG-Favicon** in `index.html` eingebunden. **Seit V1.7 (23.10.2026):** Die bisherige, ungenaue SVG-Nachbildung wurde komplett verworfen. Das Logo wird direkt aus den **unveränderten Illustrator-Vektorpfaden** der vom Nutzer eingereichten Datei `2023_Logo_Rohner_rechts_4f.pdf` gewonnen. Originalfarben, Konturen und Buchstaben bleiben erhalten. Es gibt **keine CSS-Schatten-, Farb- oder Verzerrungseffekte** mehr. Die SVG enthält nur einen knappen, sicheren Ansichtsbereich mit transparentem Hintergrund und genügend Rand; ihre Darstellung wird als Ganzes proportional skaliert. Zum Schutz der grünen Logo-Schrift vor zu wenig Kontrast verwenden Header und Footer eine durchgehende helle Grundfarbe – **kein weisses Rechteck hinter dem Logo**. Die Navigation bleibt gross und mobil optimiert. Die HTML-Bild-URLs tragen einen Versionsparameter gegen veraltete Browser-Caches. Nach weiteren Änderungen immer die Original-PDF als Quelle verwenden, nicht die frühere manuell umgezeichnete SVG. Für andere spätere Ausgaben kann die PDF-Originaldatei beibehalten werden; das SVG ist eine weboptimierte Umwandlung des eingereichten Logos.

## V1.5 – Fahrzeugdetails als eigene Fuhrpark-Unteransicht

Ein Klick auf eine gelbe Fahrzeugraute öffnet nun eine **separate Detailansicht innerhalb des Fuhrpark-Bereichs**, statt eines modalen Dialogfensters am Ende der Startseite. Die Fahrzeugübersicht wird vorübergehend ausgeblendet und durch das grosse Fahrzeugporträt mit technischen Informationen ersetzt. Dadurch entsteht kein unerwünschter Rücksprung zur Startseite mehr.

- **„Zur Fahrzeugübersicht“** bringt die Besucher zur Übersicht und zur vorher gewählten Raute zurück.
- **„Vorheriges Fahrzeug“ / „Nächstes Fahrzeug“** wechseln direkt in der Detailansicht.
- **Pfeiltasten links/rechts** blättern, **Escape** schliesst die Unteransicht.
- Der aktive **Kategoriefilter bleibt erhalten**.
- Der Button **„Transport anfragen“** führt weiterhin zur Kontaktsektion.
- Die Ansicht ist responsiv und funktioniert ohne Reload, neue Dateien oder zusätzliche Bibliotheken.

Technisch liegt das neue \`<section id="vehicle-detail-panel">\` innerhalb der bestehenden Fuhrpark-Sektion. Das modale \`<dialog>\` für Fahrzeugdetails wurde entfernt; nur der Galerie-Lightbox-Dialog bleibt erhalten. JavaScript in \`js/main.js\` schaltet zwischen \`#fleet-overview\` und \`#vehicle-detail-panel\` um. Gezieltes Scrollen führt nur zur Unteransicht oder zurück zur zuvor ausgewählten Raute. Fokuswechsel erfolgen mit \`preventScroll\`.

**Test:** \`git pull origin main\`, Live Server aktualisieren, im Fuhrpark ein Fahrzeug anklicken und anschliessend zwischen den Fahrzeugen wechseln und zurückkehren.

Vor dem Umbau gesichert unter \`backup/vor-fuhrpark-unteransicht-2026-10-22\`.

## V1.4.1 – Rohner-Schild mit Bild und funktionierende Detailnavigation

Die Fahrzeugfelder orientieren sich jetzt am übermittelten Rohner-Schriftzug-Schild: **längliche, an beiden Enden spitz zulaufende gelbe Schilder mit dunkelgrüner Kontur**, etwas höher als das Original, damit Platz für ein Foto bleibt. Im unteren Bereich steht in grüner Schrift **„rohner“** mit der Fahrzeugnummer. Die Karten wachsen beim Darüberfahren leicht.

Für jedes Fahrzeug wird derzeit je nach Demo-Kategorie ein Bildmotiv aus dem bestehenden Unsplash-Prototyp gezeigt. Es handelt sich weiterhin nicht um Rohner-Originalfotos. Sobald die echten Fahrzeugbilder bereitstehen, werden die Bilder pro Fahrzeug in `fleetVehicles` bzw. `fleetPhoto` in `js/main.js` ersetzt.

**Fehlerbehebung:** Bei den Fahrzeugfiltern verwendete die vorherige Version `querySelector` statt `querySelectorAll`. Dadurch wurde das Skript bei `.forEach` abgebrochen und die Ereignisbehandlung im Detailfenster sowie eventuell nachfolgende JavaScript-Funktionen nicht mehr eingerichtet. Die Abfrage ist korrigiert; die Detailschaltflächen werden zuverlässig am Dialog selbst behandelt:

- **X** oder Klick auf den Hintergrund schliesst die Detailansicht.
- **Vorheriges / Nächstes Fahrzeug** wechseln auch innerhalb eines gefilterten Katalogs.
- Mit **Pfeil links / rechts** lässt sich die Auswahl ebenfalls ändern.
- **Escape** schliesst das native HTML-Dialogfenster.
- Der Tastaturfokus springt nach dem Schliessen zurück zur gewählten Raute.

Die Abläufe wurden mit simulierten Klicks und Tastatureingaben für alle wichtigen Fälle geprüft (25 Plätze, Filter, Öffnen, Zurück/Weiter, Übergang zwischen Fahrzeug 01 und 25). Die optische Kontrolle erfolgt anschliessend lokal im Browser.

Backup vor den Änderungen: `backup/vor-rohner-schild-fuhrpark-2026-10-22`.

## V1.4 – Fuhrpark mit 25 gelben Rauten

Direkt unter dem bisherigen Fuhrpark-Fotobereich befindet sich ein **interaktiver Fahrzeugkatalog** mit 25 gelben Rauten. Auf Desktop wachsen diese beim Darüberfahren sanft an, per Mausklick oder Tastatur öffnet sich ein grosses Detailfenster mit Bild, Fahrzeugbezeichnung, Aufbau und Einsatzbereich. Auf Smartphones genügt Antippen.

Der Katalog bietet Beispiel-Filter für Kran, Kipper, Silo, Fahrmischer und Spezialfahrzeuge. Diese **Gruppeneinteilung ist derzeit eine reine Design-Demonstration**, nicht die tatsächliche Zusammensetzung des Rohner-Fuhrparks. Die Rauten und das Detailfenster werden aus einer einzigen Datenliste in `js/main.js` erzeugt, die wir später gegen eure echten Stammdaten ersetzen.

**Bereits konkret:** Fahrzeug 01 wurde als Volvo FH 540 mit Fassi F545 angelegt (aus den zuvor bereitgestellten Rohner-Referenzbildern). Fahrzeuge 02–25 sind bewusst nur Musterplätze mit generischen Titeln. Für diese Modelle sind weder technische Daten noch Originalaufnahmen behauptet.

**Zum späteren Ergänzen pro Fahrzeug:** Kennung, Modell, Fahrzeugkategorie, Aufbau/Kran, Beschreibung, Foto. Eigene Bilder kommen vorzugsweise nach `assets/images/fuhrpark/`; in der Datenliste ersetzt man dann die Foto-URL durch den lokalen Pfad.

Bedienung:
- **Gelbe Raute:** Fahrzeug auswählen; per Hover wird die Raute etwas grösser.
- **Detailfenster:** Grosses Foto, Modell, Aufbau, Einsatzbereich und Link zur Kontaktsektion.
- **Vorheriges / nächstes Fahrzeug:** Wechsel zwischen den aktuell gefilterten Fahrzeugen.
- **Filter:** Kategorie wählen, die Anzahl sichtbarer Rauten wird angezeigt.
- **Schliessen:** X, Escape oder ausserhalb des Fensters klicken.

Der Detaildialog basiert auf dem nativen HTML-`dialog`-Element. Tastatur-Fokus wird beim Schliessen zurückgesetzt. Mobile Ansichten zeigen die Rauten zweispaltig, Desktop fünfspaltig. Animationen berücksichtigen `prefers-reduced-motion`.

**Noch nicht erledigt:** Echte Liste der rund 25 Fahrzeuge und eigene Fotos. Der Katalog ist als Designentwurf gedacht, nicht als öffentlich freigegebene Fuhrparkliste.

Vor der Änderung wurde der Backup-Branch `backup/vor-fuhrpark-rauten-2026-10-22` angelegt.

## V1.3 – Horizontale Filmreise (22.10.2026)

Die vier Szenen fahren jetzt **als eine durchgehende horizontale Bildstrecke von rechts nach links**. Während eine Szene links aus dem Fenster verschwindet, kommt die folgende gleichzeitig von rechts herein. Die Steuerung erfolgt weiterhin durch normales vertikales Scrollen.

- **Kein Bildwechsel per Überblendung:** Die Szenen liegen exakt nebeneinander und bewegen sich als zusammenhängendes Band.
- **Längerer Scrollweg:** Ruhigere, besser steuerbare Fahrt am grossen PC-Monitor.
- **Leichter Kameraversatz** innerhalb der Bilder, ohne künstliches 3D.
- **Kapitelmarken 01–04:** Springen jetzt genau auf die jeweilige Bildposition; gelbe Striche zeigen den Fortschritt.
- **Bewegung in beide Richtungen:** Auch beim Zurückscrollen laufen die Bilder passend nach rechts.
- **Mobilgeräte:** Die Filmreise bleibt horizontal, mit angepassten Überschriftgrössen und kürzerem Scrollweg.
- **Barrierefreiheit:** Bei aktivierter Einstellung „Reduzierte Bewegung“ erscheinen die Szenen statisch untereinander statt seitlich animiert.
- **Formular:** Kontakt- und CAPTCHA-Vorschau bleiben unverändert; Versand erfordert weiterhin Formspree + Turnstile.

### Test im Browser

1. In VS Code `git pull origin main`, dann Browser mit `Ctrl + Shift + R` neu laden.
2. Nach dem Hero langsam nach unten scrollen: Eine Szene muss links hinausgleiten, während die nächste rechts erscheint.
3. Rückwärts scrollen: Die Filmstrecke fährt in die Gegenrichtung.
4. Auf **01–04** klicken: Jede Auswahl muss das passende Bild zentrieren.
5. „Filmsequenz überspringen“ anklicken: Normaler Unternehmensbereich folgt.
6. Auch am Smartphone testen und prüfen, ob grosse Schrift und Bildausschnitte gut wirken.

**Bildmaterial:** Nach wie vor provisorische Unsplash-Fotos. Das Design ist für spätere echte Rohner-Aufnahmen vorbereitet.

Backup vor dem Umbau: `backup/vor-horizontaler-scrollreise-2026-10-22`.

## Korrektur V1.2.1 – Scrollanimation

Nach Auswertung einer Bildschirmaufnahme wurde ein Selektorfehler korrigiert: Die 3D-freie Filmszene hat zuvor nur die erste Fotostation gefunden. Jetzt werden alle **vier** Szenen verarbeitet. Zudem verbessert:

- Sanftes, scrollabhängiges Überblenden der vier Fotos mit kurzen Ruhephasen zum Lesen.
- Eine weniger auffällige Kamerabewegung statt starker Verschiebungen.
- Die Kapitelmarken 01–04 zeigen die aktuelle Station und springen beim Anklicken zur richtigen Position.
- Erster Filmschritt nutzt jetzt ein separates vorläufiges Foto und wiederholt nicht mehr das Hero-Motiv.
- Die Aktion **„Filmsequenz überspringen“** führt direkt zum nächsten regulären Abschnitt.
- Verborgene Kapitellinks sind per Tastatur nicht erreichbar, bis ihre Szene aktiv ist.
- Das Nachladen der übrigen Fotos beginnt rechtzeitig vor der Sequenz.
- Die ursprüngliche Navigation und das Kontaktformular bleiben unverändert.

Die Animationslogik wurde anhand aller vier Kapitel und mehrerer Scrollpositionen überprüft. Ein realer Browser-Check auf dem Zielgerät ist der nächste Schritt. Erst danach werden die Motive und Geschwindigkeiten endgültig abgestimmt.

## Transport Journey × Cinematic Scroll – Prototyp V1.2

Die neue Scrollsequenz befindet sich **direkt nach dem Startbildschirm** und vor dem Unternehmensabschnitt. Sie zeigt vier filmisch inszenierte Etappen eines Transports. Die Motive sind bewusst nur **Platzhalter**; vor einem öffentlichen Launch durch eigene Rohner-Fotos ersetzen.

- **01 Abfahrt:** Start mit einem Lastwagenmotiv, später idealerweise ein Foto beim Verlassen des Firmenareals.
- **02 Unterwegs:** Transport auf der Strasse, später euer Fahrzeug während der Fahrt.
- **03 Im Einsatz:** Kran-/Abladevorgang, später Fassi F545 bei der Arbeit.
- **04 Ziel erreicht:** Abgelieferter Auftrag, später Abschluss des Einsatzes.

Im Browser scrollt man durch die Sequenz; pro Kapitel bleibt das Bild zunächst ruhig sichtbar und geht dann in die nächste Szene über. Unten gibt es **vier anwählbare Kapitel** und oben „Filmsequenz überspringen“. Das funktioniert auch auf Mobilgeräten; `prefers-reduced-motion` reduziert die Bewegung.

Die **frühere gelbe Routenlinie („Dein Weg durch Rohner“) und die seitliche Fortschrittsanzeige bleiben entfernt**. Der Film erzählt die Reise nur durch die Aufnahmen und die Übergänge.

Technik: Standbilder, CSS und JavaScript; keine 3D-Modelle, kein GSAP und kein kostenpflichtiger Dienst notwendig. Die vier Motive stehen in `index.html` unter `<section id="filmreise">`; die Animation in `js/main.js` unter `syncCinema()`, die Gestaltung in `css/style.css` unter `ROHNER CINEMATIC SCROLL`.

**Fototipps:**
1. Für **Abfahrt** Querformat 16:9 mit Platz links für die Überschrift.
2. Für **Unterwegs** seitliche / fahrende Perspektive oder Begleitfahrzeugaufnahme.
3. Für **Kranarbeiten** Detail und Gesamtaufnahme; deutlich erkennbare Last und Kran.
4. Für **Ziel** ruhige Aufnahme nach getaner Arbeit, Baustelle oder fertig abgeladene Ladung.

Alle Bildplätze verwenden derzeit externe Unsplash-URLs. Einige können in der Vorschau fehlen; dann wird eine beschriftete Ersatzfläche gezeigt.

### Testen
1. VS Code → Terminal: `git pull origin main`.
2. Browser mit Live Server öffnen und `Ctrl + Shift + R` drücken.
3. Nach dem Startbildschirm langsam scrollen: vier Kapitel und Übergänge prüfen.
4. Die vier kleinen Kapitelmarken anklicken; „Filmsequenz überspringen“ ausprobieren.
5. Auf Smartphone und Desktop überprüfen, ob Titel und Bildausschnitte passen.

Backup vor diesem Umbau: `backup/vor-cinematic-scroll-prototyp-2026-10-22`.

## Änderungen V1.1

- Gelbe Routenlinie „Dein Weg durch Rohner“ entfernt.
- Seitliche „The Journey“-Fortschrittsanzeige entfernt.
- Kapitel, Bildplätze, Galerie und dezente Scroll-Einblendungen bleiben erhalten.
- Hochwertiges Kontaktformular mit Name, optionaler Firma, E-Mail, optionalem Telefon, Anfrageart, Nachricht, Honeypot und Turnstile-CAPTCHA-Bereich.
- Versand ist bewusst **noch deaktiviert**, weil keine Formspree-Form-ID oder Turnstile-Site-Key vorhanden sind.

## Kontaktformular AKTIVIEREN – Formspree + Cloudflare Turnstile

Die Webseite wird derzeit ohne eigenen Server betrieben. Zur echten Übermittlung nutzen wir den Formularservice **Formspree** und das CAPTCHA **Cloudflare Turnstile**. Formspree validiert das CAPTCHA-Token **serverseitig**, sofern Turnstile in den Formspree-Einstellungen aktiviert und korrekt konfiguriert ist. **Es genügt nicht, nur ein sichtbares CAPTCHA auf der Webseite anzuzeigen.**

### 1. Formspree einrichten

- Bei https://formspree.io anmelden und E-Mail-Adresse bestätigen.
- Neues Formular erstellen, z. B. „Rohner AG – Kontakt“.
- Die gewünschten E-Mail-Benachrichtigungen hinterlegen.
- Im Formular **Settings → CAPTCHA / Spam Protection** aktivieren.
- **Cloudflare Turnstile** als CAPTCHA-Lösung auswählen (Schritt 2).
- In den **Integrations** die Formular-ID ablesen, etwa `abcdefgh`.

### 2. Cloudflare Turnstile einrichten

- Cloudflare-Konto unter https://dash.cloudflare.com anlegen.
- In **Turnstile** ein Widget erstellen.
- Für lokale Tests `localhost` als erlaubte Domain aufnehmen, später die echte Rohner-Webdomain hinzufügen.
- Öffentlichen **Site Key** kopieren.
- **Geheimen Secret Key ausschliesslich in den CAPTCHA-Einstellungen von Formspree hinterlegen** und niemals in GitHub, HTML, JavaScript oder im Chat veröffentlichen.
- In Formspree die Einstellung speichern und prüfen, dass Turnstile aktiv ist.

### 3. Nur zwei ÖFFENTLICHE Kennungen in index.html eintragen

Am Anfang des Kontaktformulars steht:

```html
<form id="contact-form" method="post" action="#" data-formspree-id="" data-turnstile-sitekey="">
```

Dort **nur** die öffentlich nutzbare Formspree-Form-ID und den öffentlichen Turnstile-Site-Key ergänzen:

```html
<form id="contact-form" method="post" action="#"
      data-formspree-id="FORM_ID_VON_FORMSPREE"
      data-turnstile-sitekey="ÖFFENTLICHER_TURNSTILE_SITE_KEY">
```

Der JavaScript-Code in `js/main.js` aktiviert daraufhin den Turnstile-Widget und den Absende-Button, sobald der Bot-Schutz bestanden ist. Der Versand nutzt das HTTPS-Formspree-Endpoint, prüft den HTTP-Erfolg und zeigt eine Bestätigung oder Fehlermeldung. Nach dem Senden wird das Token zurückgesetzt.

**Wichtig:** Die derzeitigen Platzhalter `FORM_ID_VON_FORMSPREE` und `ÖFFENTLICHER_TURNSTILE_SITE_KEY` sind keine echten Werte. Ein funktionierendes CAPTCHA kann erst nach der Einrichtung getestet werden. Das Browser-CAPTCHA ersetzt die serverseitige Prüfung bei Formspree **nicht**.

### 4. Vor dem Go-live testen

- Echte Formularübermittlung auf **localhost** und später der richtigen Produktionsdomain testen.
- Prüfen, ob E-Mail-Benachrichtigungen korrekt ankommen.
- Prüfen, ob das Formular ohne erfolgreich gelöstes CAPTCHA nicht senden kann.
- Fehlerfall (Netzwerk getrennt) testen; keine falschen Erfolgsmeldungen anzeigen.
- Absender-, Empfänger- und Spam-Einstellungen prüfen.
- Den Link `mailto:info@rohner-ag.ch` **verifizieren**; dieser stammt aus der bisherigen Testseite.
- Datenschutzerklärung und Impressum ergänzen. Die Drittanbieter Formspree und Cloudflare, deren Datenverarbeitung und mögliche Übermittlungen ins Ausland müssen datenschutzrechtlich beurteilt und transparent erklärt werden.
- Bei Formspree gegebenenfalls „Restrict to Domain“ für die später freigeschaltete Domain verwenden.

### Anbieter-Dokumentation

- https://help.formspree.io/articles/form-and-project-settings/protecting-your-forms-with-cloudflare-turnstile
- https://help.formspree.io/articles/building-your-form/building-an-html-form/
- https://help.formspree.io/articles/building-your-form/honeypot-spam-filtering

## Bilder und Design

Platzhalterbilder stammen von Unsplash und sind als solche erkennbar. Die URLs stehen in `index.html` bzw. bei interaktiven Dienstleistungen in `js/main.js`. Später ersetzen wir sie durch freigegebene Rohner-Fotos; ideal sind Querformataufnahmen mit freier Textfläche.

| Platz | Gewünschtes Motiv |
|---|---|
| Hero | Euer Volvo in Aktion, vorzugsweise im Querformat mit Platz links für Text |
| Fuhrpark | Volvo FH 540 / Fassi F545, eine ruhige, präzise Fahrzeugaufnahme |
| Weitere Fahrzeugbilder | Kipper / Fahrmischer / Silo aus eurem Fuhrpark |
| Über uns | Team oder authentische Arbeitsszene |
| Galerie | Kranarbeiten, Transporte und Baustellen aus mehreren Perspektiven |

## Struktur

- `index.html`: Inhalte, Navigation, Kontaktformular, Foto-Platzhalter.
- `css/style.css`: Design, Layout, responsives Verhalten.
- `js/main.js`: Navigation, Dienstleistungsauswahl, Galerie, Formspree + Turnstile.
- `js/volvo-prototype.js`: alter, nicht mehr verwendeter 3D-Versuch.
- `assets/`: für eigene Bilder, Texturen und spätere Medien.

## Backup

Der Stand unmittelbar vor dem Kontaktformular liegt im Branch `backup/vor-kontaktformular-2026-10-22`.
Die frühere 3D-Version ist ebenfalls in einem separaten Backup-Branch gespeichert.

## V1.10 – Einfachere Startseite, eigene Seiten für Geschichte und Galerie

- **Startseite (`index.html`)** zeigt nur noch das Transportorientierte: Start, Leistungen (01), Fuhrpark (02), Über uns (03) mit Team (20 Platzhalter mit Name und Funktion, Fotos später in `images/team/`), ein kleiner Galerie-Teaser („Bilder sagen mehr als Worte“) und Kontakt (04). Laufband, Scrollhinweis, Kapitelzähler, „Mehr als Transport“ und die Filmsequenz sind entfernt; der Satz aus „Mehr als Transport“ steht jetzt bei „Über uns“, dort mit dem Flottenfoto am Waldrand statt des Platzhalters.
- **Chronik:** `geschichte.html` zeigt die Firmengeschichte von 1962 bis 2012 (Gründung durch Thomas Rohner, AG 1978, Neubau Oberdorfstrasse 2002, Winterdienst ab 2007) und die vier Inhaber Peter, René, Urs und Heinz mit Eintrittsjahr. Auf der Startseite sind sie die ersten vier Team-Karten.
- **`geschichte.html`** und **`galerie.html`** sind eigene Seiten mit gleichem Kopf, Menü und Fusszeile. Sie nutzen dieselben `css/style.css` und `js/main.js`.
- **Menü:** Ein Klick auf einen Abschnitt der Startseite blendet kurz aus und springt direkt dorthin, statt über die ganze Seite zu scrollen.

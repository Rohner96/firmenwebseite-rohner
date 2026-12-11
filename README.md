# Rohner AG Transporte – Firmenwebseite

**Status:** Entwurf V2.0 (11.12.2026) – noch nicht veröffentlicht.
Design, Aufbau und Funktionen stehen. Die meisten Fotos und viele Angaben sind noch **Platzhalter** (siehe unten).

Die Seite besteht nur aus HTML, CSS und JavaScript. Sie braucht keinen eigenen Server, keine Datenbank und keine Zusatzprogramme.

---

## Vorschau starten

1. VS Code öffnen → Projektordner `firmenwebseite-rohner`.
2. Im Terminal `git pull` ausführen (holt den neuesten Stand).
3. `index.html` mit **Live Server** öffnen (Rechtsklick → *Open with Live Server*).
4. Nach Änderungen im Browser `Ctrl + Shift + R` drücken (lädt alles frisch).

---

## Dateien

| Datei / Ordner | Inhalt |
|---|---|
| `index.html` | Alle Texte, die Reihenfolge der Abschnitte, Bild-Adressen, Kontaktformular |
| `css/style.css` | Gestaltung: Farben, Schriften, Abstände, Handy-Ansicht. Oben in der Datei steht ein Inhaltsverzeichnis. |
| `js/main.js` | Bewegung und Bedienung: Menü, Filmreise, Leistungen, Fahrzeugliste, Galerie, Formular |
| `images/` | Eigene Fotos (z. B. `titelmotiv-01.jpg`) |
| `assets/rohner-logo-offiziell.svg` | Offizielles Logo (siehe unten) |
| `assets/fonts/` | Schriften DM Sans und Manrope (lokal, siehe unten) |
| `favicon.ico`, `assets/icons/` | Symbol im Browser-Tab und auf dem Handy-Startbildschirm (gelb-grünes «r») |

### Abschnitte der Seite (in dieser Reihenfolge)

1. **Startbild** – echtes Rohner-Foto, Firmenclaim „Ihr Partner rund um den Transport“
2. **Laufband** (gelb)
3. **Filmreise** – vier Vollbild-Fotos fahren beim Scrollen von rechts nach links
4. **Haltung** – „Mehr als Transport.“
5. **Leistungen** – fünf Leistungen zum Anklicken
6. **Fuhrpark** – Fahrzeugporträt + **Fahrzeugübersicht** mit 25 gelben Rohner-Schildern; ein Klick öffnet die Detailansicht an derselben Stelle
7. **Über uns**
8. **Geschichte**
9. **Galerie** – mit Filter und Vollbild-Ansicht
10. **Kontakt** – Formular (Versand noch nicht aktiv)

---

## Was ist echt – was ist Platzhalter?

| Element | Stand |
|---|---|
| Logo | ✅ Original, korrigiertes Logo ab April 2024, rechtsbündige Variante |
| Farben | ✅ Logo-Gelb und Logo-Grün (siehe „Farben“) |
| Symbol im Browser-Tab | ✅ Original-Signet «r» in Gelb/Grün |
| Startbild | ✅ Echtes Foto der Rohner-Flotte bei Nacht |
| Claim „Ihr Partner rund um den Transport“ | ✅ Offizieller Firmenclaim |
| Volvo FH 540 mit Fassi F545 | ✅ Aus Rohner-Referenzbildern |
| Alle übrigen Fotos | ⚠️ Fremde Gratisfotos von Unsplash, mit „BILDPLATZ“ beschriftet |
| Leistungen (Kran, Kipper, Silo, Beton, Spezial) | ⚠️ Noch zu bestätigen |
| „25 Fahrzeuge“ und Fahrzeug-Kategorien | ⚠️ Beispiel – echte Fahrzeugliste fehlt |
| Geschichte | ⚠️ Nur Platzhaltertexte |
| E-Mail `info@rohner-ag.ch` | ⚠️ Nicht bestätigt |
| Adresse, Telefon, Impressum, Datenschutzerklärung | ❌ Fehlen noch |

---

## Logo

`assets/rohner-logo-offiziell.svg` ist die Web-Fassung des offiziellen Logos (grün-gelbe Wortmarke „rohner ag“, zwei grüne Linien, „Transporte 5462 Siglistorf“). Die Vektorpfade stammen unverändert aus der Original-PDF. Sie entsprechen genau dem **korrigierten Logo ab April 2024** (`2024_Logo_Rohner_gelb_gruen.pdf`, obere Variante; am 11.12.2026 Punkt für Punkt verglichen).

**Immer die rechtsbündige Variante verwenden** (Schriftzug rechts auf den Linien). Bei Änderungen immer von der Original-PDF ausgehen, nie das Logo nachzeichnen.

Kopf- und Fusszeile sind hell, damit die grüne Schrift gut lesbar bleibt. Das Logo wird ohne Schatten, Rahmen oder Farbeffekte gezeigt. Der Zusatz `?v=…` an der Bildadresse sorgt dafür, dass Browser keine alte Version aus dem Zwischenspeicher zeigen.

## Farben

Alle Farben der Webseite stammen aus dem Logo. Im Logo sind sie als Druckfarben (CMYK) angelegt; für den Bildschirm wurden sie mit einem Standard-Farbprofil umgerechnet:

| Farbe | Druck (CMYK) | Bildschirm | Verwendung (Name in `css/style.css`) |
|---|---|---|---|
| Logo-Gelb | 0 / 20 / 93 / 0 | `#ffcb27` | Knöpfe, Hervorhebungen, Laufband (`--gold`) |
| Logo-Grün | 89 / 33 / 77 / 26 | `#086a4e` | grüne Akzente auf hellem Grund (`--logo-green`) |
| Tiefes Logo-Grün | – | `#043527` | dunkle Flächen (`--green`) |
| Schriftfarbe | – | `#082019` | Text auf hellem Grund (`--ink`) |
| Dunkles Logo-Gelb | – | `#856500` | gelbe Schrift auf hellem Grund, gut lesbar (`--gold-text`) |
| Hellgrund | – | `#f2f0ea` | helle Abschnitte (`--ivory`) |

Alle übrigen Grün- und Gelbtöne sind hellere oder dunklere Stufen dieser beiden Logo-Farben. Regel: Logo-Gelb nie als kleine Schrift auf hellem Grund verwenden (zu schwacher Kontrast), dafür gibt es `--gold-text`.

## Symbol im Browser-Tab (Favicon)

Das gelb-grüne «r» liegt als `favicon.ico` (16, 32 und 48 Pixel) im Hauptordner, dazu in `assets/icons/` als 180 px (iPhone-Startbildschirm) und 192 px (Android, Google-Suche). Die Farben sind dieselben wie im Logo. Falls das Symbol nach einer Änderung im Browser nicht wechselt: Die Zahl hinter `?v=` in `index.html` erhöhen.

## Schriften

Die Schriften **DM Sans** (Fliesstext) und **Manrope** (Titel) liegen in `assets/fonts/` und werden direkt von der eigenen Seite geladen, nicht von Google. Dadurch werden beim Seitenaufruf keine Besucherdaten an Google übertragen. Beide Schriften stehen unter der freien SIL Open Font License (Lizenztexte im selben Ordner).

---

## Fotos ersetzen

Eigene Fotos kommen in den Ordner `images/`. Ideal sind Querformat-Aufnahmen (mind. 1920 px breit) mit ruhiger Fläche links für den Text.

| Bildplatz | Wo im Code |
|---|---|
| Startbild | `index.html`, Abschnitt `id="start"` |
| Filmreise A–D | `index.html`, Abschnitt `id="filmreise"` |
| Leistungen 1–5 | `js/main.js`, Liste `serviceImages` (+ erstes Bild in `index.html`) |
| Fuhrpark-Porträt, Bildplatz 03/04 | `index.html`, Abschnitt `id="fuhrpark"` |
| Fahrzeugübersicht | `js/main.js`, `fleetPhoto` bzw. pro Fahrzeug in `fleetVehicles` |
| Über uns | `index.html`, Abschnitt `id="unternehmen"` |
| Galerie 01–06 | `index.html`, Abschnitt `id="galerie"` |

Bilder werden immer **proportional zugeschnitten** (`object-fit: cover`), nie verzerrt. Lädt ein Foto nicht, erscheint automatisch eine beschriftete Ersatzfläche.

## Fahrzeugliste pflegen

Alle 25 Fahrzeuge werden aus einer einzigen Liste in `js/main.js` erzeugt (`fleetVehicles`). Pro Fahrzeug: Nummer, Kategorie, Bezeichnung, Modell, Aufbau/Kran, Einsatzbereich, Beschreibung, Foto. Die Kategorien-Filter (Kran, Kipper, Silo, Fahrmischer, Spezial) stehen in `index.html` und in `fleetCategories`.

---

## Kontaktformular aktivieren (Formspree + Cloudflare Turnstile)

Das Formular ist vorbereitet, verschickt aber noch nichts. Für den Versand braucht es zwei Dienste:

1. **Formspree** (https://formspree.io): Formular anlegen, Empfänger-E-Mail bestätigen, unter *Settings → CAPTCHA* „Cloudflare Turnstile“ wählen. Die **Formular-ID** notieren (z. B. `abcdefgh`).
2. **Cloudflare Turnstile** (https://dash.cloudflare.com): Widget erstellen, Domains `localhost` und später die echte Webadresse eintragen. Den **öffentlichen Site Key** notieren. Den **geheimen Secret Key nur bei Formspree** eintragen – niemals in GitHub, im Code oder im Chat.
3. In `index.html` beim Formular die beiden öffentlichen Werte eintragen:

```html
<form id="contact-form" method="post" action="#"
      data-formspree-id="FORM_ID_VON_FORMSPREE"
      data-turnstile-sitekey="ÖFFENTLICHER_TURNSTILE_SITE_KEY">
```

Danach lädt die Seite automatisch die Sicherheitsprüfung und schaltet den Senden-Knopf frei, sobald sie bestanden ist. Bei Fehlern erscheint nie eine falsche Erfolgsmeldung.

**Vor dem Go-live testen:** echte Anfrage senden, E-Mail-Eingang prüfen, Versand ohne gelöste Prüfung muss scheitern, Verhalten ohne Internet prüfen, bei Formspree „Restrict to Domain“ setzen. Formspree und Cloudflare müssen in der Datenschutzerklärung erwähnt werden.

Anleitungen: [Formspree + Turnstile](https://help.formspree.io/articles/form-and-project-settings/protecting-your-forms-with-cloudflare-turnstile) · [HTML-Formular](https://help.formspree.io/articles/building-your-form/building-an-html-form/) · [Honeypot](https://help.formspree.io/articles/building-your-form/honeypot-spam-filtering)

---

## Offene Punkte vor der Veröffentlichung

- [ ] Adresse, Telefon und bestätigte E-Mail einsetzen
- [ ] Impressum und Datenschutzerklärung ergänzen
- [ ] Echte Fotos für alle Bildplätze
- [ ] Leistungen, Fahrzeugliste und Firmengeschichte bestätigen
- [ ] Kontaktformular aktivieren oder bewusst weglassen
- [ ] Unsplash-Bildnachweise in der Fusszeile entfernen, sobald keine Fremdfotos mehr verwendet werden
- [ ] Hinweise „Entwurf“ / „BILDPLATZ“ entfernen

---

## Änderungsverlauf

- **V2.0 (11.12.2026)** – Farben der ganzen Seite auf Logo-Gelb und Logo-Grün umgestellt (gelbe Schrift auf hellem Grund besser lesbar), gelb-grünes «r» als Symbol im Browser-Tab, gut sichtbarer Rahmen für Tastaturbedienung, Zählung „01 / 07“ im Startbild entfernt.
- **V1.9 (11.12.2026)** – Aufgeräumt: Gestaltungsdatei neu geordnet (gleiches Aussehen, jede Regel nur noch einmal), unbenutzte Dateien des alten 3D-Versuchs entfernt, Schriften lokal eingebunden, durchgehend „Sie“, Menü-Hervorhebung und Sprungziele korrigiert.
- **V1.8** – Firmenclaim „Ihr Partner rund um den Transport“ als Haupttitel im Startbild.
- **V1.7** – Echtes Titelfoto (Flotte bei Nacht); Logo direkt aus den Original-Vektorpfaden der PDF; helle Kopf- und Fusszeile.
- **V1.5** – Fahrzeugdetail als eigene Ansicht im Fuhrpark statt Popup-Fenster.
- **V1.4** – Fahrzeugübersicht mit 25 Plätzen, Filtern und Detailansicht; gelbe Rohner-Schilder.
- **V1.3** – Filmreise als durchgehendes horizontales Filmband.
- **V1.1–V1.2** – Kontaktformular mit Spamschutz-Vorbereitung; Filmreise mit vier Stationen.
- **V1.0** – Erstes Design.

## Sicherungen

Ältere Stände liegen als Branches `backup/…` auf GitHub. Zusätzlich speichert Git jede einzelne Änderung, sodass jeder frühere Stand wiederhergestellt werden kann.

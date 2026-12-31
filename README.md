# Gator Guide

Inoffizielle Begleit-App zu GTA VI auf Deutsch: Fundort-Karte in 2D und 3D, Filter, Routen, Album mit Kartensets, Überfall-Planung, Missionen, Leitfaden pro Kapitel, Nebenmissionen, Trophäen, 100-%-Vorgaben, Anleitungen und eine eigene Videosammlung.

Die App besteht aus statischen Dateien ohne Build-Schritt und läuft direkt auf GitHub Pages. Haken, eigene Punkte und Videos liegen nur im Browser des Geräts. Unter «Mehr» lassen sie sich sichern und wieder einlesen.

## Installieren

Seite https://zaddyp.github.io/gator-guide/ im Browser öffnen und der Anleitung in der Einführung oder unter «Mehr» folgen. Es gibt Schritte für iPhone, iPad, Android, Windows, Mac, Linux und Chromebook. Installiert läuft die App auch ohne Internet.

## Begleiter

Neben dem Spiel zeigt die App die nächste Mission, offene Funde rund um eine selbst gesetzte Position und Vorschläge nach verfügbarer Zeit. Dazu kommen Sitzungen, Merkzettel, eigene Fotos (nur auf dem Gerät) und Abzeichen. Versionsverlauf, Neuigkeiten, Tutorial und Handbuch stehen in `neues.js`. Bei jeder neuen Version dort `VERLAUF` ergänzen und in `index.html` und `sw.js` die Nummer erhöhen.

## Fortschritt

Jede Angabe wird nur einmal gespeichert. `zuV()` in `app.js` legt fest, zu welchen der 35 Vorgaben ein Haken zählt, `folgen()` leitet weitere Haken ab (`stand._a`), `stand._o` merkt sich die Zahl der Haken bei einer Eingabe von Hand.

`lexikon.json` enthält alles, was die Fortschrittsanzeige des Spiels einzeln zählt (Fahrzeuge, Waffen, Tiere, Herausforderungen), nach denselben Reitern. Jeder Eintrag hat eine feste Id (`bv-` Modell, `so-` Standout, `sw-` Standardwaffe, `uv-` Variante, `ti-` Tier, `hf-` Herausforderung) und die Ids seiner Fundorte. `PK` in `app.js` beschreibt die zwölf Karten.

## Private Dateien

Die App und dieses Verzeichnis enthalten keine Bildschirmfotos, keine Originalsymbole und keine Originalkarte, und die App lädt solche auch nicht von anderen Seiten. Unter «Mehr», «Private Dateien» lassen sich eigene Dateien einlesen. Die App erkennt die Art selbst. Alle bleiben auf dem Gerät und gehören nicht in dieses Verzeichnis.

### Detailkarte

Format: ZIP ohne Kompression mit `karte.json` (`{"app":"gator-guide","art":"karte","v":1,"name":"…","min":3,"max":6,"meer":"#2f90b0"}`) und Kacheln `z/x/y.jpg`. Eine Kachel deckt 256/2^z Karteneinheiten ab, eine Einheit sind 32 Meter. Freiwillig dazu `bauten.json` für die 3D-Ansicht: `{"v":2,"haus":[[Höhe, Stil, Farbe, [x,y,…], [Loch …]], …],"bahn":[[[x,y,…]], …],"pfeiler":[[x,y,…], …],"baum":[[Palmen x,y,…],[Laubbäume x,y,…]]}`, alles in Karteneinheiten. Dazu freiwillig `e` (gemessene Höhen), `hg` (Zugehörigkeit der Teile zu einem Bau), `bz` (Höhe je Bahntrasse in Metern) und `bh` (Höhe je Baum in Metern). Ein Satellitenbild kommt mit `"sat":{"min":2,"max":7,"meer":"#…"}` in `karte.json` und Kacheln `s/z/x/y.webp`. Stil ist `g` (Glas), `s` (Stein), `w` (Weiss), `d` (Art déco) oder leer. Für Berge in 3D freiwillig `hoehen.json` (`{"x":160,"y":200,"b":980,"h":1190,"q":2,"f":50}`) und `hoehen.bin`: b mal h Werte (Uint16, kleinstes Byte zuerst) ab Punkt x, y mit q Werten je Karteneinheit. Meter über Meer ist Wert durch f. Freiwillig `strassen.json` für Strassennamen: `{"r":[96,48,…],"n":[Name, …],"o":[[x,y,Winkel,Stufe, …], …]}`, Stufe s wird sichtbar, sobald r[s] Einheiten genug Platz bieten. Dieses Verzeichnis enthält keine Höhendaten und keine Strassennamen.

### Bilder

Format: ZIP ohne Kompression mit `bilder.json` (`{"app":"gator-guide","art":"bilder","v":1,"name":"…"}`) und Bildern `b/<Dateiname>`. Der Dateiname steht im Feld `b` von `fundorte.json` und `orte.json`. Freiwillig: `l/<Id>.webp` zu Einträgen aus `lexikon.json`, `karten` mit `c/<Datei>.webp` für Sammelkarten, `figuren` mit `p/<Datei>.webp` für Kontaktfotos und `symbole` mit eigenen Symbolen.

### Symbole

Format: `symbole.json` (`{"app":"gator-guide","art":"symbole","v":1,"name":"…","bilder":{"herz:4":"bilder/herz_4.png"}}`). Plätze stehen in `symbole.js` unter `SLOT`, einzelne Bilder zu Punkten heissen `alb:<Punkt-Id>`. Eine Bilderdatei hat Vorrang.

## Daten

- Karte und Fundorte: [Open GTA 6 Map](https://github.com/fbritoferreira/gta6), CC BY 4.0, vereinfacht und auf Deutsch aufbereitet. Gebäudehöhen sind geschätzt. Laut Quelle sind Umrisse und Strassen von Rockstars Druckkarte und der Karte im Spiel nachgezeichnet. Die offene Lizenz deckt die Arbeit der Community ab, nicht mögliche Rechte von Rockstar.
- Zusätzliche Kartendetails: [Benoît Allard, Leonida Map](https://github.com/benallard/gta6-leonida-osm), CC BY 4.0, umgerechnet und vereinfacht.
- Zusätzliche Gebäude und Ortsnamen: [gtadb.org](https://map.gtadb.org) und Mitwirkende, CC BY 4.0, nachgezeichnet von [Ruchira Edirisinghe](https://github.com/ruchira-edirisinghe/leonida-secrets), gefiltert.
- Zusätzliche Läden und Bars: [GTA6Help](https://github.com/clientswebynite-blip/gta6-leonida-data), CC BY 4.0.
- Startpunkte der Missionen: Ortsangaben aus [Six Companion](https://github.com/m0rhua/six-companion) und [Paradrew](https://paradrew.com/en/gta-6/map/missions/), den Gebäuden der Karte zugeordnet.
- 3D-Ansicht: eigene Darstellung (`drei.js`). Farben, Fenster, Dächer, Bäume und Höhen sind frei gestaltet oder geschätzt. Dreiecke: [earcut](https://github.com/mapbox/earcut), ISC-Lizenz.
- Routen: eigene Berechnung (`wege.js`) auf den Strassen und Wegen der mitgelieferten Karte. Fahrzeiten sind geschätzt, Einbahnen nicht bekannt.
- Beute, Erträge und Codes (`beute.json`): in eigenen Worten zusammengetragen aus Codex HQ, MetaForge, Conquest Capped, Leonida Players, VI Field Guide und Timesaver, Links in der App.
- Überfall-Planung (`plan.json`): Zugang, Wachen, Alarm und Zeiten in eigenen Worten aus Community-Anleitungen, unter anderem GameRant, GTA6Heists, Alcasthq, GamerPillar und RareThief. Links stehen bei jedem Ort. Offizielle Zeiten gibt es nicht.
- Symbole: [Lucide](https://lucide.dev/license), ISC-Lizenz.
- Weitere Quellen stehen in der App unter «Mehr».
- Bilder aus dem Spiel sind nicht enthalten. Die App verlinkt bei jedem Fundort auf die Quelle.

## Rückmeldungen

In der App unter «Mehr», «Rückmeldung senden», oder als [Issue](https://github.com/zaddyp/gator-guide/issues).

## Copyright

© 2026 @zaddyp. Alle Rechte vorbehalten. Das gilt für Programm, Gestaltung, eigene Zeichnungen und eigene Texte. Für Inhalte Dritter gelten die Angaben unter «Daten» und die Lizenzen in `LIZENZEN.txt`. Nutzung nur privat und nicht kommerziell.

Grand Theft Auto, GTA VI, Figuren, Orte, Logos und Bilder des Spiels sind geistiges Eigentum von Take-Two Interactive und Rockstar Games.

## Rechtlicher Hinweis

Privates, nicht kommerzielles Fanprojekt für den persönlichen Gebrauch. Keine Verbindung zu Rockstar Games, Take-Two Interactive, Sony oder Meta. Alle Angaben ohne Gewähr, Nutzung auf eigene Verantwortung. Soweit gesetzlich zulässig, wird jede Haftung ausgeschlossen. Namen, Marken und Spielbilder gehören ihren Rechteinhabern.

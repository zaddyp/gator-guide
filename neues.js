/* Texte rund um die App: Versionsverlauf, Neuigkeiten, Tutorial und Anleitung */
const VERLAUF=[
{v:'1.5.0',d:'2026-12-23',t:['Neu: «Begleiter» auf der Karte mit Sitzung, nächster Mission, Funden in deiner Nähe, Vorschlägen und Merkzettel','Neu: eigene Position auf der Karte, sie springt auf Wunsch zum letzten Fund','Neu: lange auf die Karte drücken öffnet ein Menü für diese Stelle','Neu: eigene Fotos zu jedem Fundort und jeder Mission','Neu: Abzeichen und Verlauf deiner Sitzungen unter Sammeln, Fortschritt','Neu: Die Suche findet auch Orte und Gebäude','Neu: Tutorial, Anleitung zur App, Neuigkeiten und dieser Versionsverlauf','Neu: einzelne Funktionen lassen sich unter «Mehr» ausschalten','3D-Ansicht: Eigene Kartendateien können Gebäudeteile, Farben, eine Hochbahn und Bäume mitbringen']},
{v:'1.4.0',d:'2026-12-22',t:['«Alles abwählen» schaltet wirklich alle Kategorien aus','Unterfilter für 17 Kategorien','Farbige 3D-Gebäude mit Fenstern, Schatten, Bäumen und Nachtlicht']},
{v:'1.3.1',d:'2026-12-22',t:['Behoben: Nach einem Update blieb die App beim Laden stehen','Neu: eigene Kartendatei laden']},
{v:'1.3.0',d:'2026-12-22',t:['Startpunkte aller 91 Missionen mit Ablauf und Tipps','Schnellwahl für Missionen, Überfälle, Läden und Sammelobjekte','«Sammeln» nach Kategorien und Gebieten gegliedert','1123 zusätzliche Gebäude und viele Ortsnamen']},
{v:'1.2.0',d:'2026-12-22',t:['PS5-Abgleich mit Fotos der Fortschrittsmenüs','Symbole für Trophäen, Fahndungssterne und Anleitungen','Überfälle, Läden, Orte und Dienste auf der Karte']},
{v:'1.1.0',d:'2026-12-22',t:['Installation als App mit Anleitung für alle Geräte','Funktioniert auch ohne Internet']},
{v:'1.0.0',d:'2026-12-22',t:['Erste Version: Karte in 2D und 3D, Routen, Kartensets, Missionen, 55 Trophäen, Anleitungen und Videos']}];
/* Neuigkeiten beim Start: Version, Symbol, Titel, Text, Ziel, Knopf */
const NEUES=[
['1.5.0','gamepad-2','Dein Begleiter neben dem Spiel','Der neue Knopf auf der Karte zeigt die nächste Mission, offene Funde in deiner Nähe und Vorschläge für 15, 30 oder 60 Minuten. Dazu zählt eine Sitzung mit, was du geschafft hast.','bg','Begleiter öffnen'],
['1.5.0','navigation','Wo bin ich?','Drück lange auf die Karte und wähle «Ich bin hier». Die App rechnet dann Entfernungen und Routen ab dieser Stelle. Hakst du etwas ab, springt deine Position dorthin.','karte','Zur Karte'],
['1.5.0','camera','Eigene Fotos','Zu jedem Fundort und jeder Mission kannst du ein Foto ablegen, zum Beispiel einen Screenshot aus der PlayStation App. Die Fotos bleiben auf deinem Gerät.','',''],
['1.5.0','medal','Abzeichen und Sitzungen','Unter Sammeln, Fortschritt findest du 16 Abzeichen der App und deine letzten Spielsitzungen.','stand','Ansehen'],
['1.4.0','list-checks','Feinere Filter','Mit dem Pfeil neben einer Kategorie wählst du einzelne Arten, etwa nur Juweliere oder nur Tresore ohne Code. «Alles aus» leert die Karte.','filter','Filter öffnen']];
/* Tutorial: Ansicht, Ziel (oder leer), Titel, Text, Unteransicht */
const TOUR=[
['karte','','Willkommen beim Gator Guide','Der Begleiter für GTA VI. Wir gehen kurz durch die fünf Bereiche unten. Du kannst jederzeit überspringen.'],
['karte','.srch','Suchen und filtern','Such nach Fundorten, Missionen oder Gebäuden. «Filter» öffnet alle Kategorien samt Unterarten.'],
['karte','#chips','Schnellwahl','Ein Tipp blendet ganze Gruppen ein, zum Beispiel alle Missionen oder Überfälle. «Alles aus» leert die Karte wieder.'],
['karte','.zoom','Kartenwerkzeuge','3D, Drehen und Neigen, Route planen, eigenen Punkt setzen und zoomen. In 3D drehst du die Karte auch mit zwei Fingern.'],
['karte','#bgl','Begleiter','Leg dein Gerät neben den Controller und öffne den Begleiter. Er zeigt die nächste Mission, Funde in deiner Nähe, Vorschläge und deinen Merkzettel.'],
['karte','#cv','Lange drücken','Drück lange auf eine Stelle der Karte. Dort setzt du deine Position oder einen eigenen Punkt oder startest eine Route.'],
['sammeln','#sa','Sammeln','«Fundorte» listet alles nach Kategorie und Gebiet, «Kartensets» die 18 Sets. Unter «Fortschritt» gleichst du deinen PS5-Stand ab.'],
['story','#st','Story','91 Missionen mit Startpunkt, Ablauf und Tipps sowie alle 55 Trophäen. Heikle Titel sind verdeckt.'],
['hilfe','#hi','Hilfe','Anleitungen zum Spiel, zum Beispiel zu Fahndungssternen. Unter «Videos» sammelst du Links und deine Instagram-Sammlung.'],
['info','#bk','Sicherung','Erstelle ab und zu eine Sicherung. Deine Häkchen, Notizen und Punkte lassen sich damit auf jedes Gerät mitnehmen.'],
['info','#hz','Hilfe zur App','Hier startest du das Tutorial neu, liest die Anleitung und siehst, was sich geändert hat. Viel Spass in Vice City!']];
const HANDBUCH=[
['map','Karte',['Tippe auf einen Punkt für Beschreibung, Bildlink und Videosuche. «Gefunden» hakt ihn ab, «Nächster in der Nähe» springt zum nächsten offenen Punkt derselben Art.','Lange drücken öffnet ein Menü für diese Stelle.','«3D» kippt die Karte. Der Knopf darunter dreht sie, der Winkel ändert die Neigung.']],
['list-checks','Filter',['Der Schalter zeigt oder versteckt eine Kategorie. Der Pfeil daneben öffnet die Arten.','«Offen», «Gefunden» und «Alle» gelten für Karte und Liste zugleich.','Unter «Verlässlichkeit» blendest du Punkte aus, die nur eine Quelle kennt.']],
['route','Routen',['Die Route verbindet offene Fundorte deiner Filter ab deiner Position, dem gewählten Punkt oder der Kartenmitte.','Gerechnet wird Luftlinie. Berge, Wasser und Einbahnen kennt die App nicht.']],
['gamepad-2','Begleiter',['Eine Sitzung zählt Zeit, Funde, Missionen und Trophäen, bis du sie beendest.','«Bildschirm anlassen» verhindert, dass dein Gerät beim Spielen einschläft. Nicht jeder Browser unterstützt das.','Die Zeiten der Vorschläge sind grobe Schätzungen.','Der Merkzettel ist für alles, was du dir im Spiel merken willst: Codes, Fahrzeuge, offene Ziele.']],
['navigation','Deine Position',['Die App kann deine Position im Spiel nicht auslesen. Du setzt sie selbst mit langem Drücken.','Beim Abhaken springt sie zum Fund. Das lässt sich unter «Mehr» ausschalten.']],
['camera','Eigene Fotos',['Öffne einen Punkt und tippe auf «Foto». Screenshots der PS5 kommen am einfachsten über die PlayStation App auf dein Handy.','Fotos werden verkleinert und nur auf diesem Gerät gespeichert. Sie sind nicht Teil der Sicherung.']],
['clipboard-list','PS5-Abgleich',['Ein Spielstand der PS5 lässt sich nicht direkt auslesen. Fotografiere die Fortschrittsmenüs, die App zeigt dir welche, und übernimm die Zahlen.']],
['save','Sicherung',['Die Sicherung enthält Häkchen, eigene Punkte, Videos, Zahlen, Merkzettel und Sitzungen, aber keine Fotos und keine Kartendatei.','Beim Einlesen wird ergänzt, nichts wird gelöscht.']],
['layers','Eigene Kartendatei',['Unter «Mehr» lädst du eine eigene Kartendatei. Der Knopf «Detailkarte» über der Karte wechselt zwischen ihr und der eingebauten Karte.','Öffne die ZIP-Datei auf dem iPhone nicht vorher, sonst wird sie entpackt.']]];

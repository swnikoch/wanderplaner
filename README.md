# Wanderplaner

Statische Tourenübersicht mit **Rügen zu Fuß**, einem interaktiven Etappenplaner für Rügen, Ummanz und Hiddensee. Alle veröffentlichten Dateien liegen unter `site/`.

## Lokale Vorschau

Im Repository-Stamm ausführen und [die Startseite](http://127.0.0.1:8000/) öffnen.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

## Weitere Touren hinzufügen

1. Einen Ordner wie `site/malerweg/` mit einer `index.html` und den zugehörigen Dateien anlegen.
2. In `site/index.html` einen Eintrag in der Tourenliste ergänzen, etwa mit `href="./malerweg/"`.
3. Von der Tourenseite mit `href="../"` zurück zur Übersicht verlinken. Relative Pfade funktionieren auch unter dem Repository-Pfad auf GitHub Pages.

## Plan sichern, übertragen und teilen

Auf **Rügen zu Fuß** lädt **JSON exportieren** den aktuellen Stand aller drei Touren herunter. Die Datei enthält auch persönliche Notizen und Checklisten. Mit **JSON importieren** lässt sich die Datei auf einem anderen Gerät oder nach einem Wechsel der Hosting-Adresse wieder einlesen. Nach Prüfung und Bestätigung ersetzt sie den bisherigen Plan im Browser.

## GitHub Pages

Unter **Settings → Pages → Build and deployment** einmalig **GitHub Actions** als Quelle auswählen. Der Workflow veröffentlicht `site/` bei Pushes auf `main` und lässt sich im Tab **Actions** manuell starten. Die Projektadresse lautet bei der Standardkonfiguration `https://swnikoch.github.io/wanderplaner/`.

Persönliche Änderungen, Fortschritt und Checklisten von **Rügen zu Fuß** liegen im Browser-Speicher unter `ruegen-wanderplan-v1`. Für den Wechsel auf die GitHub-Pages-Adresse lässt sich der bisherige Stand per JSON übertragen. Wenn weitere Touren Browser-Daten speichern, sollte jede Tour einen eigenen Speicherschlüssel verwenden.

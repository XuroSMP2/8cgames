# 8cgames

50 Browser-Spiele in reinem HTML/JavaScript, ohne Abhängigkeiten. Läuft am PC und am Handy.

**Starten:** `index.html` im Browser öffnen.

Die acht großen Spiele:

| Spiel | Extras |
|---|---|
| Klotzwelt | 3D-Bauspiel: 10 Blöcke, Wasser, Fliegen, Tag und Nacht, Speichern |
| Schlange | Bonusfrüchte, offene oder tödliche Wände |
| Blockfall | Vorschau, Halten, Schattenstein, Level |
| Paddelduell | drei Stärken oder zu zweit |
| Mauerbrecher | Level, Bonus-Kapseln |
| Minenfeld | drei Größen, Bestzeiten |
| 2048 | Zurück-Knopf, Spielstand bleibt |
| Vier gewinnt | Computergegner oder zu zweit |

Die 42 weiteren (Brett, Rätsel, Tempo, Glück, Action) laufen über `spiel.html` und stehen in `js/spiele/`. Ein neues Spiel ist ein `game(...)`-Aufruf in einer dieser Dateien.

Bestwerte und Spielstände liegen nur im Browser des Spielers.

**Online mit Netlify:** auf app.netlify.com das Repo importieren. Kein Build-Befehl nötig, die Einstellungen stehen in `netlify.toml`.

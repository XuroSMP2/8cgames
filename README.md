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

## Konten, Admin und Online-Spiele

Online-Schach und Online-Vier-gewinnt (mit Elo, Uhr, Remis, Aufgeben, Bestenliste) laufen über eine Netlify Function (`netlify/functions/api.mjs`). Die Daten liegen in Netlify Blobs. Die Regeln stehen in `shared/rules.mjs` und gelten auf Server und im Browser.

**Einrichtung in Netlify** (Site configuration → Environment variables):

| Variable | Pflicht | Bedeutung |
|---|---|---|
| `ADMIN_PASSWORD` | ja | Passwort des Admin-Kontos |
| `ADMIN_USER` | nein | Name des Admins (Standard: `admin`) |
| `AUTH_SECRET` | nein | Schlüssel für Anmelde-Tokens (sonst automatisch erzeugt) |

Zusätzlich:
- **Globale Bestenlisten** (`bestenliste.html`): angemeldete Spieler werden mit ihren Rekorden automatisch eingetragen. Admins können Einträge löschen.
- **Schach:** Revanche mit getauschten Farben, fertige Partien nachspielen, Partie-Verlauf im Konto.
- **App:** Die Seite lässt sich auf dem Handy installieren (`manifest.webmanifest`, `sw.js`). Dazu vier Farbthemen.

Danach unter `/admin` mit diesem Konto anmelden: Konten anlegen, sperren, löschen, Passwörter und Elo ändern, Partien abbrechen, Registrierung ein- und ausschalten.

**Online mit Netlify:** auf app.netlify.com das Repo importieren. Kein Build-Befehl nötig, die Einstellungen stehen in `netlify.toml`.

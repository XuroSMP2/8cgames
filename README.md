# 8cgames

59 Browser-Spiele in reinem HTML/JavaScript, ohne Abhängigkeiten. Läuft am PC und am Handy.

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

## Betrieb auf Fly.io

Der Ordner enthält alles für Fly.io: `server.mjs` (liefert die Seiten aus und betreibt die API), `Dockerfile` und `fly.toml`. Die Daten (Konten, Partien, Bestenlisten) liegen als Dateien auf einem Fly-Volume unter `/data`.

```bash
fly launch --no-deploy --copy-config      # Namen in fly.toml ggf. ändern, falls "8cgames" vergeben ist
fly volumes create data --size 1 --region fra
fly secrets set ADMIN_PASSWORD='dein-passwort'
fly deploy --ha=false
```

Danach ist die Seite unter `https://<name>.fly.dev` erreichbar, der Admin-Bereich unter `/admin`.

- Es darf nur **eine** Maschine laufen (ein Volume gehört zu genau einer Maschine): `fly scale count 1`.
- Lokal testen: `ADMIN_PASSWORD=test node server.mjs`, dann `http://localhost:8080`. Die Daten landen im Ordner `data/`.
- Sicherung: Volume-Snapshots (`fly volumes list`, dann `fly volumes snapshots create <volume-id>`).
- Mit Netlify funktioniert das Projekt weiterhin unverändert.

**Online mit Netlify:** auf app.netlify.com das Repo importieren. Kein Build-Befehl nötig, die Einstellungen stehen in `netlify.toml`.


## Neu
- **Klotzwelt 2.0**: Überlebensmodus mit Herzen, Sturzschaden, Ertrinken und Lava; Inventar und Herstellen mit Werkbank; Spitzhacken und Schwerter in vier Stufen; Höhlen, Erze (Kohle, Eisen, Gold, Diamant); Tag und Nacht mit Monstern; Schweine und Kühe; Laternen; Kreativmodus. Gespeichert wird nur die Weltzahl plus deine Änderungen.
- **Schach gegen Bot** in vier Stufen (läuft komplett im Browser, `js/schachbot-worker.js`).
- 8 neue Klassiker: Punktefresser, Ärgere dich nicht, Mühle, Solitär, Keks-Klicker, Farbkarten, Rennfahrer, Schleuderkugel.
- Startseite mit Bereich „Beliebt" ganz oben.

- **Werwolf** (`werwolf.html`): Raumcode und Spitzname, ohne Konto, für ganze Klassen auf iPads (bis 30 Spieler). Rollen: Werwolf, Dorfbewohner, Seherin, Hexe, Jäger. Spielleitung kann mitspielen oder nur zuschauen (sieht dann alle Rollen), Bots füllen auf. Freier Chat ist standardmäßig aus. Logik: `shared/werwolf.mjs`, Server-Routen: `/api/ww/*`. Räume werden nach 12 Stunden gelöscht.

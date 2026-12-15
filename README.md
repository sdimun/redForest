# Arthion · Boss timer (zdieľaný)

Spoločný boss timer pre celú skupinu. Všetky akcie (Kill now, Not found, korekcie) sa cez Firebase Realtime Database hneď zobrazia všetkým hráčom. Časy sa ukladajú v UTC a každému sa zobrazujú v jeho miestnom čase. Zvuk, hlas a notifikácie si nastavuje každý hráč sám vo svojom prehliadači.

## Súbory

| Súbor | Na čo slúži |
|---|---|
| `index.html` | samotná aplikácia |
| `firebase-config.js` | tvoje Firebase údaje + názov skupiny |
| `database.rules.json` | bezpečnostné pravidlá databázy |
| `firebase.json` | nastavenie pre Firebase CLI (len ak použiješ Firebase Hosting) |

## Nastavenie (raz, cca 10 minút)

### 1. Prihlasovanie
Firebase console → **Build → Authentication** → *Get started* → záložka **Sign-in method** → **Anonymous** → *Enable* → *Save*.

Hráči sa nemusia registrovať. Prehliadač dostane anonymnú identitu a do skupiny sa hráč pridá menom a kódom skupiny.

### 2. Databáza
Ak ju ešte nemáš: **Build → Realtime Database** → *Create Database* → zvoľ lokalitu (pre EU `europe-west1`) → **Start in locked mode** → *Enable*.

### 3. Pravidlá
V Realtime Database otvor záložku **Rules**, celý obsah (aj šablónu s `".read": false`) nahraď obsahom súboru `database.rules.json` a klikni na **Publish**.

### 4. Kód skupiny
V Realtime Database otvor záložku **Data**. Pri koreni databázy (hore, kde je URL) klikni na **+** a vytvor:
- kľúč `secrets` → pod ním (opäť **+**) kľúč `main` → pod ním kľúč `code` s hodnotou tvojho tajného kódu skupiny, napr. `drak-2026`.

Výsledok má byť `secrets / main / code = "drak-2026"`. Kód zadaj ako text v úvodzovkách. Číslo bez úvodzoviek by sa nezhodovalo. Tento kód pošli hráčom. Z aplikácie sa nedá prečítať.

### 5. Napojenie aplikácie
**Project settings** (ozubené koliesko) → *Your apps* → ikona **`</>`** (Web) → zaregistruj appku (Firebase Hosting zatiaľ nezaškrtávaj) → skopíruj hodnoty z `firebaseConfig` do `firebase-config.js`.

Skontroluj, či je v nich **`databaseURL`**. Ak chýba, skopíruj adresu zo záložky **Data** v Realtime Database (napr. `https://tvoj-projekt-default-rtdb.europe-west1.firebasedatabase.app`).

Tieto hodnoty nie sú tajné a môžu byť vo verejnom repozitári. Databázu chránia pravidlá z kroku 3.

### 6. Zverejnenie cez GitHub Pages
1. Nahraj všetky súbory do koreňa repozitára (vetva `main`).
2. Repozitár → **Settings → Pages** → *Source: Deploy from a branch* → `main` / `/ (root)` → *Save*.
3. O minútu bude stránka na `https://<tvoje-meno>.github.io/<repo>/`.

Ak by sa pri prihlásení objavila chyba o nepovolenej doméne: Authentication → **Settings → Authorized domains** → pridaj `<tvoje-meno>.github.io`.

### Alternatíva: Firebase Hosting
```
npm install -g firebase-tools
firebase login
firebase use --add            # vyber svoj projekt
firebase deploy               # nahrá stránku aj pravidlá databázy
```
Stránka potom beží na `https://<projekt>.web.app`.

## Lokálne skúšanie
Súbor sa nedá otvoriť dvojklikom (`file://`), pretože prehliadač nenačíta `firebase-config.js`. Spusti v priečinku:
```
python -m http.server 8000
```
a otvor `http://localhost:8000`.

## Správa skupiny
- **Zmeniť kód (vyhodí všetkých):** v Data uprav `secrets/main/code`. Každý, kto sa pridal so starým kódom, okamžite stratí prístup a stránka ho vyzve na zadanie nového kódu. Nový kód potom pošli iba tým, ktorí majú v skupine zostať.
- **Vyhodiť jedného hráča:** jeho záznam v `rooms/main/members` (podľa `name`) zmaž a zmeň kód. Inak sa so starým kódom hneď vráti.
- **Zmazať kill:** Data → `rooms/main/channels/CHx/kills` → otvor kill a zmaž ho (iba v konzole, z aplikácie sa mazať nedá).
- **Viac skupín (guild):** zmeň `ROOM` v `firebase-config.js` (alebo nasaď druhú kópiu) a vytvor `secrets/<room>/code`.
- Kód nikdy nemaž. Bez neho sa do skupiny nedostane nikto.

## Ako to funguje
Dáta v databáze sú rozdelené podľa kanálov:
```
rooms/main/channels/CH1/kills/<id>
    at        čas killu (ms od 1970, UTC)
    by        kto kill zapísal
    skipped   koľko spawnov sa odvtedy preskočilo (Not found / Update spawns)
    editedBy  kto naposledy upravil čas alebo kill vymazal (ak niekto)
    cleared   true, ak niekto dal „Clear timer“
    checks/   kto a kedy dal „Not found“
```
- **Korekcie (±min, Correct last kill)** priamo prepíšu `at` v kille. Samostatný záznam sa nevytvára.
- Keď dvaja hráči stlačia **Kill now** do 2 minút po sebe, druhý kill sa nezapíše. Ak sa aj zapíše (presne v tej istej chvíli), timer ho ignoruje.
- Súčasné **Not found** alebo **Update spawns** nikdy nepreskočia ten istý spawn dvakrát.
- Čas sa berie zo servera, takže nepresné hodiny na počítači hráča nevadia.
- Pri výpadku spojenia Firebase akcie podrží a odošle ich, keď sa spojenie obnoví.
- Každý prehliadač načíta posledných `HISTORY_LIMIT` killov **na kanál**.

## Bezplatné limity (Spark plán)
Realtime Database sa v bezplatnom pláne obmedzuje najmä na **približne 100 súčasne pripojených prehliadačov**, 1 GB uložených dát a 10 GB stiahnutých dát mesačne. Jedna udalosť má okolo 150 bajtov, takže bežná skupina sa k limitom ani nepriblíži. Pri väčšej skupine zníž `HISTORY_LIMIT`. Aktuálne limity nájdeš na firebase.google.com/pricing.

## Poznámka
Staré časy z pôvodnej offline verzie (localStorage) sa neprenášajú. Po spustení stačí na každom kanáli raz zadať čas posledného killu.

## Prechod zo staršej verzie
Staršia verzia ukladala všetko do `rooms/main/events`. Tento uzol už nie je potrebný, v záložke Data ho zmaž. Na každom kanáli potom raz zadaj čas posledného killu cez **Set time**.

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
- **Vyhodiť hráča:** Realtime Database → Data → `rooms/main/members` → zmaž jeho záznam (podľa `name`). Ak má kód, vie sa pridať znova, preto vtedy zmeň aj kód.
- **Zmeniť kód:** uprav `secrets/main/code`. Hráči, ktorí sú už v skupine, zostanú.
- **Viac skupín (guild):** zmeň `ROOM` v `firebase-config.js` (alebo nasaď druhú kópiu) a vytvor `secrets/<room>/code`.
- História sa z aplikácie nedá upraviť ani zmazať. Každá udalosť má uložené, kto ju zapísal.

## Ako to funguje
- Každá akcia je samostatná udalosť v `rooms/main/events`. Stav kanálov si každý prehliadač vypočíta z posledných `HISTORY_LIMIT` udalostí (predvolene 300).
- Keď dvaja hráči stlačia **Kill now** do 2 minút po sebe, počíta sa to ako jeden kill. Ani súčasné **Not found** či **Update spawns** nezapíšu ten istý preskok dvakrát.
- Čas killu sa berie zo servera, takže nepresné hodiny na počítači hráča nevadia.
- Pri výpadku spojenia Firebase akcie podrží a odošle ich, keď sa spojenie obnoví.

## Bezplatné limity (Spark plán)
Realtime Database sa v bezplatnom pláne obmedzuje najmä na **približne 100 súčasne pripojených prehliadačov**, 1 GB uložených dát a 10 GB stiahnutých dát mesačne. Jedna udalosť má okolo 150 bajtov, takže bežná skupina sa k limitom ani nepriblíži. Pri väčšej skupine zníž `HISTORY_LIMIT`. Aktuálne limity nájdeš na firebase.google.com/pricing.

## Poznámka
Staré časy z pôvodnej offline verzie (localStorage) sa neprenášajú. Po spustení stačí na každom kanáli raz zadať čas posledného killu.

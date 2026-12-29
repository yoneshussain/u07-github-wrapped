# Året i kod (GitHub Wrapped) – Av Yones, Abiha och Kevin
**Året i kod** är en app som sammanfattar den valda användarens GitHub aktivitet under året 2026. Användaren skriver in sitt GitHub användarnamn och därefter ser man full statistik äver årets kodande, bland annat hur många bidrag man har, användarens bästa dag, den längsta sviten man haft, samt det mest använda programmeringsspråket. 
Appen använder också en AI modell för att skapa en kort sammanfattning av året, baserat på vilket resultat man får i statistiken. Det går också att spara ett användarnamn i webbläsaren, för att direkt komma åt det genom sidan *Sparade*. 

**Publicerad app:** https://u07-github-wrapped.netlify.app/#/

**GitHub-repo:** https://github.com/yoneshussain/u07-github-wrapped

## Kom igång
### Du behöver:
* Nodejs
* GitHub-token
* OpenRouter API-nyckel för den riktiga AI-sammanfattningen
* npm

### Installation: 
Klona repot och installera allt med:

`npm install`

Starta utvecklingsservern:

`npm run dev`

Öppna adressen som visas i terminalen, till exempel `http://localhost:5173`

### Miljövariabler
För att använda riktig Github data och AI sammanfattningar behöver en .env-fil skapas i projektets rotmapp. I filen lägger du till:

`GITHUB_TOKEN=din_github_token
OPENROUTER_API_KEY=din_openrouter_api_key`

Nycklarna används bara på servern och ska aldrig delas eller checkas in i Github, se till att .env filen är inkluderad i .gitignore

### Testa med falsk data:
För att testa appen utan att använda APIn kan man lägga till ?fake i adressen:

`http://localhost:5173/?fake`

Den falska Github adaptern och den falska skribenten används istället. Det gör det möjligt att testa appen utan API-nycklar och utan att använda Openrouters gratisanrop.

## Appens funktioner
* Sök efter en Github användare
* Visa totalt antal bidrag under 2026
* Visa antal aktiva dagar
* Visa årets bästa dag och antal bidrag den dagen
* Visa den längsta sviten av aktiva dagar.
* Visa det mest använda programmeringsspråket baserat på commits per repository
* Generera en AI sammanfattning av statistiken
* Spara Github användare i en lista på webbläsarens localStorage
* Navigera mellan startsidan, användarens år och sparade år
* Hantera fel vid hämtning av data och när AI-sammanfattningen inte kan hämtas

## Projektstruktur
Projektet är uppdelat i tre delar: `domain`, `data` och `ui`. Filen `main.ts` kopplar ihop delarna och väljer vilka adaptrar som ska användas.

`domain:`
    – `facts.ts`
    – `login.ts`
    – `ports.ts`
    – `stats-test.ts`
    – `stats.ts`
    – `year.ts`

`data:`
    – `github-fake.ts`
    – `github-live.ts`
    – `parse-github.ts`
    – `saved-fake.ts`
    – `saved-local.ts`
    – `writer-fake.ts`
    – `writer-live.ts`

`ui:`
    – `render.ts`
    – `router.ts`

`main.ts`

### Domain
Domänen har projektets typer, portar och funktioner för statistik. Här finns funktionerna `total`, `activeDays`, `bestDay`, `longestStreak` och `topLanguage`. Statistiken beräknas i domänen med rena funktioner. Alltså att samma indata alltid ger samma resultat och att funktionerna inte hämtar data från externa tjänster. I `facts.ts` omvandlas statistiken till meningar, som skickas till AI skribenten.

### Data
Data-delen har adaptrarna som hämtar, sparar och kontrollerar informationen. Det finns riktiga och falska adaptrar för Github och AI skribenten. De uppfyller samma portar, vilket gör att appen kan byta mellan riktig och falsk data utan att resten av appen behöver ändras. `parse-github.ts` kontrollerar Githubs svar och översätter informationen till projektets egna typer. `saved-local.ts` hanterar sparade användarnamn genom localStorage.

### UI
UI delen ansvarar för vad användaren ser och hur användaren interagerar med appen. `render.ts` skapar formulär, statistik, knappar och andra vyer. `router.ts` hanterar navigeringen med webbläsaren och avgör vilken vy som ska visas beroende på adressen. Den har vi inte ändrat och kom med startkoden.

### Main
main.ts kopplar samman domänen, adaptrarna och gränssnittet. Här väljs också om appen ska använda riktig eller falsk data.

## Arkitektur
Projektet använder en uppdelning mellan domän, data och gränssnitt för att hålla koden organiserad och minska beroendena. Domänen känner inte till adaptrarna eller gränssnittet. Den beskriver istället vad applikationen behöver genom portarna. De tre portarna är:

`GitHubSource` - hämtar Github år.
`Writer` - skapar en text baserad på faktan.
`SavedYears` - sparar och hämtar användarnamn.

Adaptrarna implementerar portarna. Alltså att resten av applikationen inte behöver veta hur informationen hämtas eller sparas.

## Arkitekturbeslut
### 1. Github datan som hämtas med serverless funktion
**Ansvarig:** Yones

Jag valde att hämta Github datan med en serverless funktion istället för att ropa på Githubs GraphQL API direkt från webbläsaren. Ett annat alternativ hade vart att använda Githubs REST API direkt. Problemet är att REST API inte ger oss bidrag dag för dag, vilket behövdes för att räkna ut t.ex den längsta sviten och den bästa dagen. En serverless funktion gjorde också att token hålls på serversidan och aldrig exponeras i webben.

### 2. AI-sammanfattningen är separat från statistiken
**Ansvarig:** Kevin

Kevin valde att hålla AI sammanfattningen separat från beräkning av statistiken. Man hade också kunnat låta AI modellen räkna ut både statistiken och skriva sammanfattningen. Men vi valde istället att beräkna all statistik själva, i domänen och endast skicka färdig fakta till modellen. Då påverkas inte statistikens riktighet av vad modellen skriver. Om AI anropet misslyckas kan användaren fortfarande se statistiken.

### 3. Sparade år lagras i localStorage bakom en port
**Ansvarig:** Abiha
Abiha valde att spara användarnas Github användarnamn i localStorage istället för att använda en databas. Eftersom listan endast behöver finnas i användarens egen webbläsare räcker localStorage för projektet. Vi använde `SavedYears` porten och det gör att lagringen kan bytas ut utan att resten av applikationen behöver känna till hur den fungerar. Informationen kontrolleras också när den läses från localStorage.

## Dataflöde
1. Användaren skriver in ett Github namn.
2. Routern navigerar till användarens sida.
3. main.ts kontrollerar användarnamnet och ropar på Github adaptern.
4. Github funktionen hämtar information från Githubs GraphQL API.
5. Adaptern kontrollerar svaret och översätter det till projektets egna typer.
6. Domänen räknar fram statistiken.
7. Gränssnittet visar statistiken.
8. Fakta skickas till skribenten som genererar en AI sammanfattning.
9. Användaren kan också spara användarnamnet genom SavedYears-porten.

Om AI-sammanfattningen misslyckas visas fortfarande statistiken.

## Testning och publicering
För att kontrollera TypeScript och kodreglerna användes: `npm run check`. Projektet innehåller även statistiktester i `src/domain/stats-test.ts`. Den falska datan kan användas för att kontrollera att statistikfunktionerna ger förväntade resultat.

Projektet publicerades med Netlify. Netlify bygger projektet med `npm run build` och använder serverless funktionerna för Github och Openrouter.
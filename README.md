# Mexican Train – Family Edition 1.0

Svensk regelbok och hjälpmedel för en fysisk omgång Mexican Train med familjens husregler. Webbplatsen innehåller alla tolv kapitel, en snabbguide, sju spelvarianter, poängprotokoll, poängräknare, spelförberedelser och omgångsräknare.

Det är en statisk webbplats byggd med React, TypeScript och Vite. Typsnitt, illustrationer och PDF finns i projektet. Webbplatsen behöver varken konto, serverprogram, databas eller API-nycklar.

## Installera och starta lokalt

Installera Node.js 22.18 eller senare med npm. Kör följande i projektmappen.

```sh
npm ci
npm run dev
```

Öppna adressen som Vite skriver ut, normalt [localhost på port 5173](http://localhost:5173/). Avsluta servern med Ctrl+C.

## Använd vid bordet

1. Välj **Starta nytt spel** och ange namnen i medurs ordning. Pilarna flyttar platserna. Markera den yngsta spelaren. Tomma namn får ett platsnummer.
2. Välj spelsätt. Klassiskt spel har 13 omgångar och maraton har 25. För snabbspel och anpassat spel kan ni ändra både antal och motorer. Vid kombinationer väljer ni **Anpassat spel** och kommer överens vid bordet om de övriga reglerna.
3. Ange brickpoäng, även 0 för en tom hand. Lägg straffpoäng i den egna kolumnen. Räknaren vid spelarens namn kan föra över en hand till rätt omgång. Tryck på **För över** innan du stänger räknaren.
4. Spara omgången. Ställningen bygger på registrerade omgångar. Välj en tidigare omgång med pennan för att rätta den. Vid lika lägsta slutpoäng gör ni den fysiska skiljeomgången och väljer sedan vinnaren.
5. Omgångsräknaren kan följa protokollet eller användas fristående. När den följer protokollet är bläddring en förhandsvisning. Protokollet går vidare när ni sparar poängen.

En öppen fråga i kapitel 7 gäller om omgången ska återupptas efter ett sent påpekat straff när en spelare redan gått ut. Kapitel 7 anger straff och tidsgräns. Om ni behöver avgöra fortsättningen gäller det gemensamma beslutet i kapitel 12. Protokollet fattar inget regelbeslut åt er.

## Lokal lagring

Webbläsaren sparar ett pågående eller senast avslutat protokoll i `localStorage` under nyckeln `mt:game`. Där ingår namn, bordsordning, yngsta spelare, variant, motorer, registrerade omgångar, påbörjade poängfält, rättningar och eventuell vinnare av skiljeomgången. **Starta om** behåller spelarna och upplägget men raderar poängen. **Avsluta spel** eller **Nytt spel** tar bort protokollet. Åtgärderna kräver bekräftelse.

Andra nycklar med prefixet `mt:` innehåller tema, förberedelseval, formuläret för ett nytt spel, den fristående räknarens hand och omgångsräknarens inställningar. Protokollets räknare använder en egen hand per spelare och omgång. Ingen äldre spelhistorik lagras.

Fortsätt i samma webbläsarprofil på samma enhet och samma adress, inklusive protokoll, värd och port. En ny domän, ett privat fönster eller rensade webbplatsdata kan göra att sparade uppgifter saknas. Var och en som använder samma profil kan läsa uppgifterna. Inga speldata skickas till någon server.

## GitHub Pages

Webbplatsen har adressen [rubbedubb.github.io/mexican-train/](https://rubbedubb.github.io/mexican-train/). Varje uppdatering av `main` kör [arbetsflödet för GitHub Pages](.github/workflows/pages.yml). Det installerar låsta paket, kör testerna, bygger webbplatsen och provar varje undersida efter en omladdning. Bara innehållet i `dist/` publiceras efter godkända kontroller. Följ körningarna under [Actions](https://github.com/Rubbedubb/mexican-train/actions/workflows/pages.yml).

Välj **GitHub Actions** som källa under **Settings → Pages** om webbplatsen behöver aktiveras igen. Arbetsflödet använder GitHubs inbyggda behörigheter. Inga egna nycklar behövs.

Så här testar du GitHub Pages-versionen lokalt med installerad Chrome eller Chromium.

```sh
npm ci
npm test
npm run build:pages
npm run test:pages
npm run preview:pages
```

Byggläget `pages` använder sökvägen `/mexican-train/` i [vite.config.ts](vite.config.ts). Länkarna använder ett fragment, till exempel [kapitel 6](https://rubbedubb.github.io/mexican-train/#/regelbok/6). Webbläsaren hämtar samma startsida vid omladdning och öppnar sedan rätt vy. Om du lägger till nya statiska resurser, uppdatera också listan i [tests/pages.mjs](tests/pages.mjs).

## Publicera på ett annat statiskt webbhotell

```sh
npm run build
npm run preview
```

Öppna den lokala adress som visas och kontrollera resultatet. Publicera sedan **innehållet i `dist/`** på ett statiskt webbhotell via HTTPS. Behåll mappstrukturen med `index.html`, `assets/`, `regelbok.pdf`, illustrationerna och licenserna. Vid automatisk byggning använder du `npm ci`, byggkommandot `npm run build` och utdatakatalogen `dist`.

Relativa resurssökvägar och länkar som `#/regelbok/6` fungerar även under en undermapp. Ingen omdirigering behövs. Öppna sidan via en webbserver för att ladda JavaScript-modulerna. Välj ett webbhotell med öppen läsbehörighet om familjen ska kunna besöka sidan utan inloggning.

## Uppdatera regelboken och PDF-filen

Ändra kapitlen, varianterna, versionen, motorerna och starttabellen i [src/rules.ts](src/rules.ts). [src/Book.tsx](src/Book.tsx) använder samma data i kapitlen, helvyn och utskriften. Där finns även illustrationer, den kortare snabbguiden och indelningen i trycksidor. Kontrollera snabbguiden mot nya regler och uppdatera poänglogiken i [src/model.ts](src/model.ts) om en beräkning ändras.

Knappen **Skriv ut** skriver ut hela regelboken, även från ett enskilt kapitel. **Ladda ner PDF** hämtar en färdig [A4-fil](public/regelbok.pdf) från samma webbplats. Chrome eller Chromium behövs bara lokalt för att skapa en ny PDF eller köra webbläsartesterna. Använd installerad Google Chrome eller installera Chromium med `npx playwright install chromium`.

Kör följande efter en ändring.

```sh
npm run pdf
npm test
npm run test:browser
npm run build
```

PDF-kommandot startar tillfälligt Vite och skriver ut samma vy som webbläsaren. Vid oväntat sidantal sparas ett utkast i `regelbok-utkast.pdf`. Kontrollera styckegrupper och sidindelning i [src/Book.tsx](src/Book.tsx) samt marginaler i [src/print.css](src/print.css). Granska alla sidor och innehållsförteckningen. Spara den uppdaterade PDF-filen tillsammans med koden. Ett vanligt bygge kopierar den befintliga PDF-filen.

## Kontroller

- `npm test` testar utdelning, 91 möjliga brickor, dubbletter, motorföljder, medurs rotation, omgångspoäng, straff, rättningar och skiljeomgång.
- `npm run test:browser` kör ett separat webbläsarfönster utan att använda dina speldata. Det kontrollerar bland annat alla kapitel och varianter, ljus och mörk visning, utskrift, PDF-hämtning, omgångsräknare, registrering med åtta spelare vid 320 pixlars bredd och fortsatt spel efter omladdning.
- `npm run build` typkontrollerar koden och bygger publiceringsmappen.

Lokillustrationen skapades med imagegen. Licenstexterna för typsnitt, ikoner och gränssnittsbibliotek finns i [public/licenser.txt](public/licenser.txt).

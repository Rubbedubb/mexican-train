// Gemensam källa för kapitel, helvy, tryck, PDF och spelverktyg.
export const version = '1.0'
export const startTiles: Record<number, number> = { 2: 16, 3: 16, 4: 15, 5: 14, 6: 12, 7: 10, 8: 9 }
export const classic = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
export const marathon = [...classic, ...classic.slice(0, -1).reverse()]
export const blankScore = 25
export type Block = string | string[] | { table: 'start' | 'score' | 'engines' }
export type Chapter = { title: string; blocks: Block[] }
export const chapters: Chapter[] = [
  {
    title: 'Spelets mål och utrustning',
    blocks: [
      'Mexican Train – Family Edition spelas av 2–8 spelare med en uppsättning om 91 dominobrickor, med värden från 0 till 12.',
      'Spelet består av 13 omgångar.',
      'Målet är att samla så få poäng som möjligt under spelets samtliga omgångar.',
      'Den spelare som har lägst sammanlagd poäng efter sista omgången vinner.',
    ],
  },
  {
    title: 'Spelförberedelser',
    blocks: [
      'Varje omgång har en motor, bestående av en dubbelbricka.',
      'Omgångarna spelas i följande ordning:',
      { table: 'engines' },
      'Motorn tas fram och placeras i stationen innan brickorna delas ut.',
      'Övriga brickor blandas med prickarna nedåt.',
      'Antalet startbrickor bestäms av antalet spelare:',
      { table: 'start' },
      'De återstående brickorna bildar draghögen.',
      'Den yngsta spelaren börjar första omgången.',
      'Startspelaren roterar därefter medurs mellan omgångarna.',
      'Spelets turordning går medurs.',
    ],
  },
  {
    title: 'Grundläggande spelregler',
    blocks: [
      'En dominobricka får läggas om dess ena värde matchar värdet på den tillgängliga änden av tåget.',
      'Brickor får inte läggas mitt i ett befintligt tåg.',
      'En spelare får normalt lägga exakt en bricka under sin tur. Detta gäller även spelarens första tur.',
      'Dubbelbrickor utgör ett undantag från denna regel.',
      'En spelare som har ett giltigt drag måste lägga en bricka.',
      'Om flera giltiga drag finns får spelaren själv välja vilket drag som ska utföras.',
      'Om spelaren inte har något giltigt drag måste spelaren dra en bricka från draghögen.',
      'Om den dragna brickan är spelbar måste den läggas direkt.',
      'Om den dragna brickan inte är spelbar öppnas spelarens eget tåg och turen går vidare.',
      'Ett drag får ändras fram tills nästa spelare påbörjar sin tur. Ändringen måste fortfarande resultera i ett giltigt drag.',
      'Tågen får flyttas och böjas för att skapa plats på spelbordet, förutsatt att brickornas ordning och kopplingar bevaras.',
    ],
  },
  {
    title: 'Spelarnas egna tåg',
    blocks: [
      'Varje spelare har ett eget tåg som utgår från stationens motor.',
      'Den första brickan på ett eget tåg måste matcha motorns värde.',
      'En spelare måste ha ett startat eget tåg innan spelaren får lägga brickor på andra tåg.',
      'Detta krav kan åsidosättas av en obligatorisk stängning av en dubbelbricka.',
      'Ett eget tåg är normalt stängt för övriga spelare.',
      'Ägaren får spela på sitt eget tåg oavsett om tåget är öppet eller stängt, så länge inga andra regler blockerar draget.',
      'Ett tåg öppnas när ägaren inte kan utföra ett giltigt drag, inte heller efter att ha dragit en bricka.',
      'Ett öppet tåg markeras med en tågmarkör.',
      'Ett tåg får inte öppnas frivilligt.',
      'Andra spelare får lägga brickor på ett öppet tåg.',
      'Även ett tåg som ännu inte har startats kan öppnas. Andra spelare får då starta tåget åt ägaren.',
      'Om någon annan startar spelarens tåg räknas det som startat, även om ägaren själv ännu inte har lagt någon bricka där.',
      'Ett öppet tåg stängs när ägaren själv lägger en bricka på sitt eget tåg. Tågmarkören tas då bort.',
      'Om någon annan lägger en bricka på tåget förblir tåget öppet.',
      'Om ägaren lägger en bricka på ett annat tåg förblir det egna tågets status oförändrad.',
    ],
  },
  {
    title: 'Mexican Train',
    blocks: [
      'Högst ett gemensamt Mexican Train får startas under varje omgång.',
      'Mexican Train placeras separat från stationen.',
      'Vilken spelare som helst vars eget tåg redan har startats får starta Mexican Train under sin tur.',
      'Mexican Train får startas med en bricka av valfritt värde, oberoende av motorns värde.',
      'Mexican Train får inte startas med en dubbelbricka.',
      'Mexican Train får byggas vidare från båda ändarna.',
      'Exempel:',
      'Om Mexican Train startas med brickan 4–9 får en spelare bygga vidare från både änden med värdet 4 och änden med värdet 9.',
      'Mexican Train är alltid tillgängligt för spelare vars egna tåg är startade, förutsatt att inga obligatoriska dubbelregler blockerar draget.',
      'Mexican Train kan inte stängas för andra spelare genom en tågmarkör.',
    ],
  },
  {
    title: 'Dubbelbrickor',
    blocks: [
      'En dubbelbricka är en dominobricka med samma värde på båda sidor.',
      'Dubbelbrickor placeras alltid på tvären.',
      'En dubbelbricka som lagts men ännu inte följts av en matchande bricka är en öppen dubbelbricka.',
      'Motorn i stationen omfattas inte av reglerna om obligatorisk stängning.',
      'När en spelare lägger en dubbelbricka måste spelaren omedelbart försöka stänga den genom att lägga en matchande bricka på samma tåg.',
      'Om spelaren inte har en bricka som kan stänga dubbelbrickan måste spelaren dra en bricka.',
      'Om den dragna brickan kan stänga dubbelbrickan måste den läggas.',
      'Om dubbelbrickan fortfarande inte kan stängas öppnas spelarens eget tåg och turen går vidare.',
      'Det egna tåget öppnas oavsett vilket tåg dubbelbrickan ligger på.',
      'Om en spelare först drar en spelbar dubbelbricka och sedan lägger den, får spelaren dra ytterligare en bricka för att försöka stänga dubbelbrickan.',
      'En öppen dubbelbricka har högsta prioritet.',
      'Så länge en öppen dubbelbricka finns får inga andra drag utföras.',
      'Nästa spelare måste försöka stänga dubbelbrickan.',
      'Detta gäller även om spelaren:',
      ['Har andra möjliga drag.', 'Ännu inte har startat sitt eget tåg.', 'Måste lägga brickan på en annan spelares stängda tåg.'],
      'Om spelaren inte kan stänga dubbelbrickan måste spelaren dra en bricka.',
      'Om den dragna brickan inte kan stänga dubbelbrickan öppnas spelarens eget tåg och turen går vidare.',
      'En spelare som stänger en dubbelbricka som lagts under en tidigare tur har därmed utfört sitt ordinarie drag. Spelaren får inte lägga ytterligare en vanlig bricka i det klassiska spelsättet.',
      'I det klassiska spelsättet får maximalt en dubbelbricka läggas per tur.',
      'Maximalt en öppen dubbelbricka får finnas samtidigt.',
      'Om en spelare stänger en dubbelbricka på någon annans tåg förändras inte det tågets öppna eller stängda status.',
      'Om en spelare stänger en dubbelbricka på någon annans tåg förändras inte heller statusen på spelarens eget tåg.',
      'Dubbel-0 omfattas av samma spelregler som övriga dubbelbrickor.',
    ],
  },
  {
    title: 'Sista brickan',
    blocks: [
      'En spelare måste uppmärksamma övriga spelare på att endast en bricka återstår innan den allra sista brickan läggs.',
      'Detta görs genom att säga till eller knacka i bordet.',
      'Regeln gäller även om spelarens sista bricka läggs under samma tur som en tidigare bricka.',
      'Om spelaren glömmer detta och någon annan spelare påpekar det innan den skyldiges nästa tur måste spelaren dra två straffbrickor.',
      'Om spelaren avslutar omgången innan någon påpekat den glömda upplysningen får straffet fortfarande utdelas, förutsatt att omgångens poäng ännu inte har registrerats.',
      'Straffbrickor får inte spelas ut som en del av själva straffet.',
      'Om endast en bricka återstår i draghögen när spelaren ska dra två straffbrickor, drar spelaren den sista brickan och tilldelas dessutom 20 straffpoäng.',
      'Om draghögen redan är tom ersätts straffbrickorna med 20 straffpoäng.',
    ],
  },
  {
    title: 'Omgångens avslutning',
    blocks: [
      'En omgång avslutas när:',
      ['En spelare har lagt sin sista bricka.', 'Draghögen tar slut.'],
      'Om den sista brickan som dras ur draghögen är en vanlig dragen bricka och den är spelbar, får den läggas innan omgången avslutas.',
      'Om den sista dragna brickan är en straffbricka får den inte spelas.',
      'Om en spelares sista bricka är en dubbelbricka får spelaren gå ut, men omgången fortsätter tills dubbelbrickan har stängts eller draghögen tar slut.',
      'Spelaren som har gått ut deltar inte längre i omgången.',
      'Övriga spelare måste försöka stänga dubbelbrickan enligt de ordinarie dubbelreglerna.',
      'Om en annan spelare stänger dubbelbrickan med sin egen sista bricka har båda spelarna blivit av med sina brickor.',
      'Om draghögen tar slut innan dubbelbrickan kan stängas avslutas omgången ändå.',
      'Att vinna en enskild omgång ger ingen bonus och påverkar inte slutresultatet utöver spelarens poäng.',
    ],
  },
  {
    title: 'Poängberäkning',
    blocks: [
      'När en omgång avslutas räknar varje spelare samman prickarna på sina kvarvarande dominobrickor.',
      'Varje bricka är värd summan av sina båda värden, med ett undantag:',
      'Dubbel-0 är värd 25 poäng.',
      'Exempel:',
      { table: 'score' },
      'Övriga dubbelbrickor har inga särskilda poängtillägg.',
      'Eventuella straffpoäng läggs till spelarens omgångspoäng.',
      'En spelare utan kvarvarande brickor får 0 poäng för brickorna, men eventuella straffpoäng räknas fortfarande.',
      'Poängen från samtliga omgångar summeras.',
      'Den spelare som har lägst sammanlagd poäng efter sista omgången vinner spelet.',
    ],
  },
  {
    title: 'Lika slutresultat',
    blocks: [
      'Om flera spelare delar den lägsta sammanlagda slutpoängen avgörs spelet genom en skiljeomgång.',
      'De berörda spelarna tilldelas varsin slumpmässig dominobricka.',
      'Spelaren vars bricka har flest faktiska prickar vinner.',
      'Dubbel-0 räknas därför som noll prickar i skiljeomgången, inte som 25 poäng.',
      'Om flera spelare delar det högsta antalet prickar går endast dessa spelare vidare till nästa dragning.',
      'Övriga spelare är utslagna ur skiljeomgången.',
      'De dragna brickorna läggs åt sidan mellan dragningarna.',
      'Proceduren upprepas tills en ensam vinnare har utsetts.',
      'Om brickorna tar slut blandas de använda brickorna om och dragningen fortsätter.',
    ],
  },
  {
    title: 'Regelbrott och korrigeringar',
    blocks: [
      'Felaktigt brickvärde:\nBrickan tas tillbaka och spelaren måste utföra ett giltigt drag.',
      'Otillåtet spel på ett stängt tåg:\nBrickan tas tillbaka och spelaren måste utföra ett giltigt drag.',
      'Otillåten dragning:\nOm en spelare drar en bricka trots att ett giltigt drag finns, läggs den dragna brickan tillbaka och spelaren måste utföra ett giltigt drag.',
      'För många dragna brickor:\nÖverflödiga brickor läggs tillbaka och draghögen blandas.',
      'Spel utanför turordningen:\nDraget återställs utan ytterligare bestraffning.',
      'Glömd markering av öppet tåg:\nTåget räknas fortfarande som öppet och markeringen korrigeras.',
      'Glömd borttagning av tågmarkör:\nTåget räknas fortfarande som stängt och markeringen korrigeras.',
      'Sent upptäckt regelbrott:\nSamtliga berörda drag återställs så långt det är möjligt.',
      'Glömd upplysning om sista brickan:\nBestraffas enligt kapitel 7.',
    ],
  },
  {
    title: 'Situationer som inte omfattas av regelboken',
    blocks: [
      'Om en situation uppstår som inte omfattas av regelboken ska spelarna fatta ett gemensamt beslut.',
      'Beslutet gäller under resten av det pågående spelet.',
    ],
  },
]
export const variantIntro = 'Huvudregelboken gäller alltid om inte spelvariantens regler uttryckligen anger något annat. Spelvarianter får kombineras.'
export const variants = [
  {
    id: 'klassiskt', title: 'Klassiskt',
    blocks: [
      'Det ordinarie spelsättet med 13 omgångar och samtliga huvudregler.',
    ],
  },
  {
    id: 'snabbspel', title: 'Snabbspel',
    blocks: [
      'Spelarna kommer överens om ett mindre antal omgångar innan spelet börjar.',
      'Spelarna kommer själva överens om vilka motorer som ska användas.',
    ],
  },
  {
    id: 'maraton', title: 'Maraton',
    blocks: [
      'Spelet består av 25 omgångar.',
      'Motorerna används i följande ordning:',
      marathon.join(', ') + '.',
    ],
  },
  {
    id: 'kedjespel', title: 'Kedjespel',
    blocks: [
      'Spelaren får lägga flera sammanhängande brickor på samma tåg under sin tur.',
      'Spelaren måste lägga minst en bricka om ett giltigt drag finns, men får därefter själv välja när kedjan avslutas.',
      'Flera dubbelbrickor får läggas under samma tur.',
      'Varje dubbelbricka måste stängas innan kedjan fortsätter.',
      'Om en dubbelbricka inte kan stängas gäller de ordinarie dubbelreglerna.',
    ],
  },
  {
    id: 'litet-kedjespel', title: 'Litet kedjespel',
    blocks: [
      'Spelaren får lägga flera brickor under samma tur endast om spelaren därmed kan bli av med samtliga sina kvarvarande brickor.',
      'Brickorna får fördelas över flera tillgängliga tåg.',
      'Samtliga drag måste vara giltiga.',
      'Flera dubbelbrickor får läggas under samma tur, förutsatt att varje dubbelbricka stängs innan andra drag utförs.',
      'Om spelaren inte kan bli av med samtliga brickor gäller de vanliga reglerna om antal brickor per tur.',
    ],
  },
  {
    id: 'oppet-spel', title: 'Öppet spel',
    blocks: [
      'Samtliga spelares brickor är synliga för alla spelare under hela omgången.',
    ],
  },
  {
    id: 'anpassat', title: 'Anpassat spel',
    blocks: [
      'Spelarna får kombinera de olika spelvarianterna och komma överens om vilka alternativa regler som gäller.',
    ],
  },
] as const

export type Variant = typeof variants[number]['id']

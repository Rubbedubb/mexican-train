import { BookOpen, ChevronLeft, ChevronRight, Clock3, Download, List, Printer } from 'lucide-react'
import { chapters, classic, startTiles, variantIntro, variants, version, type Block } from './rules'
import { tileScore, type Tile } from './model'
import { Domino, Page } from './ui'

function Table({type}: { type: 'start'|'engines'|'score' }) {
  if (type === 'engines') return <ol className="engines">
    {classic.map(m => <li key={m}>Dubbel-{m}</li>)}
  </ol>
  const example: Tile[] = [[12,8],[6,6],[2,3],[0,0]]
  return type === 'start' ? <table>
    <thead><tr><th>Antal spelare</th><th>Brickor per spelare</th></tr></thead>
    <tbody>{Object.entries(startTiles).map(([n,count]) => <tr key={n}><td>{n}</td><td>{count}</td></tr>)}</tbody>
  </table> : <table>
    <thead><tr><th>Bricka</th><th>Poäng</th></tr></thead>
    <tbody>{example.map(([a,b]) => <tr key={a}><td><Domino a={a} b={b}/>{a}–{b}</td><td>{tileScore([a,b])}</td></tr>)}</tbody>
    <tfoot><tr><td>Totalt</td><td>{example.reduce((n,t) => n + tileScore(t),0)}</td></tr></tfoot>
  </table>
}

function Text({block}: {block: Block}) {
  if (Array.isArray(block)) return <ul>{block.map(item => <li key={item}>{item}</li>)}</ul>
  if (typeof block !== 'string') return <Table type={block.table}/>
  if (block.includes('\n')) {
    const [error,action] = block.split(':\n')
    return <p><strong>{error}</strong><br/>{action}</p>
  }
  return <p>{block}</p>
}

function Example({chapter}: {chapter: number}) {
  if (chapter === 3) return <figure>
    <div><Domino a={2} b={5}/><Domino a={5} b={3}/></div>
    <figcaption>Femma mot femma. Nästa bricka ska ha en trea.</figcaption>
  </figure>
  if (chapter === 5) return <figure>
    <div><Domino a={2} b={4}/><Domino a={4} b={9}/><Domino a={9} b={7}/></div>
    <figcaption>Bygg åt båda hållen från 4–9.</figcaption>
  </figure>
  if (chapter === 6) return <figure>
    <div><Domino a={3} b={6}/><Domino a={6} vertical/><Domino a={6} b={2}/></div>
    <figcaption>Dubbel-6 läggs på tvären och stängs här med 6–2.</figcaption>
  </figure>
  return null
}

// Combine short consecutive sentences in print without duplicating any rule text.
function printParagraphs(n: number, blocks: Block[]) {
  const starts: Record<number, number[]> = {
    3: [0,2,4,6,9,10],
    4: [0,2,4,6,9,10,12,14],
    5: [0,2,3,6,8],
    6: [0,2,4,5,7,9,10,12,14,15,17,18,20,22],
  }
  if (!starts[n]) return blocks
  const lines: Block[] = []
  blocks.forEach((b, i) => {
    if (starts[n].includes(i) || typeof b !== 'string' || typeof lines.at(-1) !== 'string') lines.push(b)
    else lines[lines.length-1] += ' ' + b
  })
  return lines
}

function Chapter({n, print = false}: {n: number; print?: boolean}) {
  const {title,blocks} = chapters[n-1]
  return <article className="prose" id={(print ? 'tryck-' : 'kapitel-') + n}>
    <h2><span>{n}.</span> {title}</h2>
    {(print ? printParagraphs(n,blocks) : blocks).map((b,i) => <Text key={i} block={b}/>)}
    <Example chapter={n}/>
  </article>
}

function BookActions() {
  return <div className="row book-actions">
    <button className="btn secondary" onClick={() => window.print()}><Printer/>Skriv ut</button>
    <a className="btn primary" href="./regelbok.pdf" download="Mexican-Train-Family-Edition-1.0.pdf"><Download/>Ladda ner PDF</a>
  </div>
}

function Contents({current}: {current: number}) {
  return <nav className="contents" aria-label="Kapitel">
    {chapters.map((chapter, i) => <a key={i} href={'#/regelbok/' + (i+1)} aria-current={current === i+1 ? 'page' : undefined}>
      <span>{i+1}.</span>{chapter.title}<ChevronRight size={17}/>
    </a>)}
  </nav>
}

export function Book({part}: {part?: string}) {
  const all = part === 'hela'
  const n = Number(part)
  const single = Number.isInteger(n) && !!chapters[n-1]
  const reading = single || all
  return <Page title="Regelbok" wide actions={<BookActions/>}>
    <div className={'reader' + (reading ? ' reading' : '')}>
      <aside className="panel stack">
        <h2>Innehåll</h2>
        <a className="btn secondary" href="#/regelbok/hela" aria-current={all ? 'page' : undefined}><BookOpen/>Läs hela regelboken</a>
        <Contents current={n}/>
        <a className="text-btn" href="#/varianter">Spelvarianter</a>
      </aside>
      {reading && <div>
        <div className="book-links">
          <a className="text-btn" href="#/regelbok"><List/>Innehåll</a>
          {!all && <a className="text-btn" href="#/regelbok/hela"><BookOpen/>Läs hela</a>}
        </div>
        <div className="panel">
          {all ? chapters.map((_,i) => <Chapter n={i+1} key={i}/>) : <Chapter n={n}/>}
          <div className="split turn-page">
            <a className="text-btn" href={single && n>1 ? '#/regelbok/'+(n-1) : '#/regelbok'}>
              <ChevronLeft/>{single && n>1 ? 'Föregående' : 'Innehåll'}</a>
            <a className="text-btn" href={single && n<chapters.length ? '#/regelbok/'+(n+1) : '#/varianter'}>
              {single && n<chapters.length ? 'Nästa kapitel' : 'Spelvarianter'}<ChevronRight/></a>
          </div>
        </div>
      </div>}
    </div>
  </Page>
}

export function Variants({part}: {part?: string}) {
  const selected = variants.find(v => v.id === part)
  if (selected) return <Page title={selected.title} back="Spelvarianter" to="varianter">
    <div className="panel stack">
      <article className="prose">{selected.blocks.map((block,i) => <Text block={block} key={i}/>)}</article>
      <p className="muted">{variantIntro}</p>
      <a className="text-btn" href="#/regelbok"><BookOpen/>Till regelboken</a>
    </div>
  </Page>
  return <Page title="Spelvarianter">
    <div className="panel stack">
      <p>{variantIntro}</p>
      <nav className="contents" aria-label="Varianter">
        {variants.map(v => <a key={v.id} href={'#/varianter/' + v.id}>{v.title}<ChevronRight size={18}/></a>)}
      </nav>
    </div>
  </Page>
}

export function QuickGuide() {
  return <Page title="Snabbguide" actions={<span className="text-btn"><Clock3/>Cirka 2 minuter</span>}>
    <div className="panel prose">
      <h2>1. Samla så få poäng som möjligt</h2>
      <p>Ni är 2–8 spelare. Efter 13 omgångar vinner den som har lägst totalpoäng.</p>
      <h2>2. Förbered bordet</h2>
      <p>Placera dubbel-12 i stationen som motor. Sänk värdet ett steg varje omgång till dubbel-0. Blanda resten av de 91 brickorna med prickarna nedåt. Dela ut enligt tabellen och lämna resten i draghögen.</p>
      <Table type="start"/>
      <p>Yngst börjar. Spela medurs och flytta startplatsen ett steg medurs varje omgång.</p>
      <h2>3. Lägg en bricka</h2>
      <p>Starta ditt eget tåg med en bricka som matchar motorn. Lägg normalt en bricka per tur, även första gången. Matcha värdet längst ut på ett tillgängligt tåg. Kan du lägga måste du lägga, men du väljer bland giltiga drag.</p>
      <Example chapter={3}/>
      <h2>4. Om du inte kan lägga</h2>
      <p>Dra en bricka. Lägg den direkt om du kan. Annars öppnar du ditt tåg med en markör och turen går vidare.</p>
      <p>Ditt tåg är normalt stängt för andra. När det är öppet får andra bygga på det, även starta det åt dig. Ta bort markören först när du själv spelar på ditt tåg.</p>
      <h2>5. Bygg på fler tåg</h2>
      <p>När ditt tåg har startat kan du även spela på andras öppna tåg och på det gemensamma Mexican Train. Det får startas en gång per omgång, separat från stationen. Börja med valfri bricka som inte är dubbel.</p>
      <Example chapter={5}/>
      <h2>6. Stäng dubbelbrickor först</h2>
      <p>Lägg en dubbelbricka på tvären och försök genast stänga den med en matchande bricka på samma tåg. Dra en bricka om du behöver, även om du nyss drog dubbeln. Kan du fortfarande inte stänga, öppna ditt eget tåg och lämna över turen.</p>
      <Example chapter={6}/>
      <p>En öppen dubbel måste stängas före alla andra drag, även på ett stängt tåg eller om ditt eget tåg inte har startat. Samma dragregel gäller nästa spelare. Om du stänger en dubbel från en tidigare tur är det ditt ordinarie drag. Högst en dubbel per tur. Motorn behöver aldrig stängas.</p>
      <h2>7. Säg till när du har en kvar</h2>
      <p>Säg till eller knacka i bordet innan du lägger sista brickan, även om du lägger den under samma tur. Missar du det kan du få två straffbrickor. Se <a href="#/regelbok/7">kapitel 7</a> för tidsgräns och straff vid liten eller tom draghög.</p>
      <h2>8. Avsluta och räkna</h2>
      <p>Omgången slutar när någon går ut eller draghögen tar slut. En spelbar sista dragen bricka får läggas om den inte är en straffbricka. Går du ut med en dubbel fortsätter de andra tills den stängts eller draghögen är tom.</p>
      <p>Räkna prickarna på brickorna som är kvar. Dubbel-0 ger 25 poäng. Lägg till eventuella straffpoäng. Vid delad lägsta slutpoäng avgör en <a href="#/regelbok/10">fysisk skiljeomgång</a>.</p>
      <a className="btn primary" href="#/regelbok"><BookOpen/>Öppna regelboken</a>
    </div>
  </Page>
}

// Deliberate A4 groupings keep related chapters together in print and PDF.
const groups = [[1,2], [3,4], [5,6], [7,8], [9,10], [11,12]]
export function PrintBook() {
  return <div className="print-book">
    <section className="cover">
      <div className="eyebrow">Family Edition</div>
      <h1>Mexican Train</h1>
      <p>Regelbok · Version {version}</p>
      <img src="./lok.webp" alt=""/>
      <h2>Innehåll</h2>
      {chapters.map((c,i) => <div key={i}><b>{i+1}.</b>{c.title}<span/>{groups.findIndex(row => row.includes(i+1))+2}</div>)}
      <div><b>+</b>Spelvarianter<span/>{groups.length+2}</div>
    </section>
    {groups.map((group,i) => <section key={i}>
      {group.map(n => <Chapter key={n} n={n} print/>)}
    </section>)}
    <section className="prose">
      <h1>Spelvarianter</h1>
      <p>{variantIntro}</p>
      {variants.map(v => <div key={v.id}>
        <h2>{v.title}</h2>
        {v.blocks.map((b,i) => <Text key={i} block={b}/>)}
      </div>)}
    </section>
  </div>
}

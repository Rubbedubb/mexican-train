import { useState } from 'react'
import { Calculator as CalcIcon, Check, ChevronLeft, ChevronRight, Pencil, Plus, RotateCcw, Settings2, Trash2 } from 'lucide-react'
import { classic, variants } from './rules'
import { complete, currentRound, deal, defaultPlan, duplicate, starter, tileScore, type Game, type Plan, type Tile } from './model'
import { Domino, Modal, Page, PlanFields, Players, Progress } from './ui'
import { useStored } from './storage'

export function Preparation() {
  const [players, setPlayers] = useStored('players', 4)
  const {count, dealt, left} = deal(players)
  return <Page title="Spelförberedelser">
    <div className="panel stack">
      <Players count={players} change={setPlayers}/>
      <div className="stats" aria-live="polite">
        <div><strong>{count}</strong>Per spelare</div>
        <div><strong>{dealt}</strong>Utdelade</div>
        <div><strong>{left}</strong>I draghögen</div>
      </div>
      <div className="split"><div><h2>Första motorn</h2><p>Dubbel-12 i klassiskt spel</p></div><Domino a={12}/></div>
      <ol className="steps">
        <li>Placera motorn i stationen. Blanda de 90 andra brickorna med prickarna nedåt.</li>
        <li>Dela ut {count} brickor till var och en av de {players} spelarna. Låt de {left} brickorna som blir över bilda draghögen.</li>
        <li>Den yngsta spelaren börjar. Fortsätt medurs och låt nästa spelare medurs börja nästa omgång.</li>
      </ol>
      <a className="btn secondary" href="#/regelbok/2">Läs kapitel 2</a>
    </div>
  </Page>
}

type CalculatorProps = {hand: Tile[]; change: (tiles: Tile[]) => void; transfer?: (total: number) => void; name?: string}
export function Calculator({hand, change, transfer, name}: CalculatorProps) {
  const [tile, setTile] = useState<Tile>([0, 0])
  const [edit, setEdit] = useState(-1)
  const [confirm, setConfirm] = useState(false)
  const total = hand.reduce((acc, t) => acc + tileScore(t), 0)
  const exists = duplicate(hand, tile, edit)

  function clearSelection() {
    setEdit(-1)
    setTile([0, 0])
  }
  function apply() {
    if (exists) return
    change(edit < 0 ? [...hand, tile] : hand.map((t, i) => i === edit ? tile : t))
    clearSelection()
  }
  return <div className="stack calculator">
    <div className="totals split" aria-live="polite">
      <span>{hand.length} {hand.length === 1 ? 'bricka' : 'brickor'}</span>
      <strong>{total} poäng</strong>
    </div>
    <div className="tile-picker">
      {['Första värdet','Andra värdet'].map((label, i) => <label key={label}>{label}
        <select value={tile[i]} onChange={event => {
          const next: Tile = [...tile]
          next[i] = +event.target.value
          setTile(next)
        }}>
          {[...classic].reverse().map(n => <option key={n}>{n}</option>)}
        </select>
      </label>)}
      <Domino a={tile[0]} b={tile[1]}/>
    </div>
    <div className="stack tight">
      <div className="row">
        <button className="btn primary grow" disabled={exists} onClick={apply}>{edit < 0 ? <Plus/> : <Check/>}
          {edit < 0 ? 'Lägg till bricka' : 'Spara bricka'} · {tileScore(tile)} p
        </button>
        {edit >= 0 && <button className="btn secondary" onClick={clearSelection}>Avbryt</button>}
      </div>
      {exists ? <p role="status" className="notice">Brickan finns redan i handen. Välj en annan bricka.</p>
        : <small>Dubbel-0 ger 25 poäng. Övriga brickor ger summan av prickarna.</small>}
    </div>
    {transfer && <button className="btn secondary" disabled={edit >= 0} onClick={() => transfer(total)}>
      <Check/>För över {total} p till {name}
    </button>}
    {hand.length > 0 && <div>
      <div className="split"><h2>Brickor</h2>
        <button className="text-btn" onClick={() => setConfirm(true)}><RotateCcw/>Nollställ</button>
      </div>
      {confirm && <div className="stack tight notice"><p>Ta bort alla brickor?</p><div className="row">
        <button className="btn danger" onClick={() => {change([]); clearSelection(); setConfirm(false)}}>Ja, nollställ</button>
        <button className="btn secondary" onClick={() => setConfirm(false)}>Avbryt</button>
      </div></div>}
      <ul className="hand">{hand.map(([a,b], i) => <li key={i}>
        <Domino a={a} b={b}/><span>{a}–{b}</span><b>{tileScore([a,b])} p</b>
        <button className="icon-btn" aria-label={'Ändra bricka ' + a + '–' + b} onClick={event => {
          setTile([a,b]); setEdit(i)
          const picker = event.currentTarget.closest('.calculator')!.querySelector('select')!
          picker.focus()
          picker.scrollIntoView({block: 'center'})
        }}><Pencil/></button>
        <button className="icon-btn" aria-label={'Ta bort bricka ' + a + '–' + b} onClick={() => {
          change(hand.filter((_, n) => n !== i)); clearSelection(); setConfirm(false)
        }}><Trash2/></button>
      </li>)}</ul>
    </div>}
  </div>
}

export function CalculatorPage() {
  const [hand, setHand] = useStored<Tile[]>('hand', [])
  return <Page title="Poängräknare"><div className="panel"><Calculator hand={hand} change={setHand}/></div></Page>
}

export function Counter({game}: {game: Game | null}) {
  const [standalone, setStandalone] = useStored('round', {plan: defaultPlan, index: 0})
  const [sync, setSync] = useStored('sync', true)
  const [preview, setPreview] = useState<number>()
  const [config, setConfig] = useState<Plan>()
  const linked = sync && game
  const {motors, variant} = linked || standalone.plan
  const current = linked ? currentRound(linked) : standalone.index
  const index = linked ? Math.min(preview ?? current, motors.length - 1) : current
  function go(n: number) {
    if (linked) setPreview(n)
    else setStandalone({...standalone, index: n})
  }
  return <Page title="Omgångsräknare">
    <div className="panel stack">
      {game && <div className="choices" aria-label="Källa">
        <button aria-pressed={!!linked} onClick={() => {setSync(true); setPreview(undefined)}}>Från protokollet</button>
        <button aria-pressed={!linked} onClick={() => setSync(false)}>Fristående</button>
      </div>}
      <div className="split"><strong>{variants.find(v => v.id === variant)?.title}</strong>
        {!linked && <button className="text-btn" onClick={() => setConfig(standalone.plan)}><Settings2/>Inställningar</button>}
        {linked && <a className="text-btn" href="#/protokoll"><CalcIcon/>Poängprotokoll</a>}
      </div>
      <div className="counter" aria-live="polite">
        <div className="eyebrow">{linked && index !== current ? 'Förhandsvisning' : linked && complete(linked) ? 'Avslutat spel' : 'Aktuell omgång'}</div>
        <h2>{index+1} av {motors.length}</h2>
        <Progress index={index} total={motors.length}/>
        <Domino a={motors[index]}/>
        <h3>Dubbel-{motors[index]}</h3>
        {linked && <p>{linked.names[starter(linked,index)]} börjar</p>}
        <div className="next">{index+1 < motors.length ? <>Nästa motor <Domino a={motors[index+1]}/> Dubbel-{motors[index+1]}</> : 'Sista omgången'}</div>
      </div>
      <div className="row">
        <button className="btn secondary grow" disabled={index === 0} onClick={() => go(index - 1)}><ChevronLeft/>Föregående</button>
        <button className="btn primary grow" disabled={index+1 === motors.length} onClick={() => go(index + 1)}>Nästa<ChevronRight/></button>
      </div>
      {linked && <small>Bläddra fritt. Protokollet går vidare när ni sparar poängen.</small>}
      {linked && index !== current && <button className="btn secondary" onClick={() => setPreview(undefined)}>Visa protokollets omgång</button>}
    </div>
    {config && <Modal title="Omgångar" onClose={() => setConfig(undefined)}>
      <form className="stack" onSubmit={event => {
        event.preventDefault()
        setStandalone({plan: config, index: 0})
        setConfig(undefined)
      }}>
        <PlanFields counter plan={config} onChange={setConfig}/>
        <button className="btn primary">Börja på omgång 1</button>
      </form>
    </Modal>}
  </Page>
}

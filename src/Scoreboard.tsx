import { useEffect, useRef, useState } from 'react'
import { Calculator as CalcIcon, Check, ChevronDown, ChevronUp, CircleStop, Pencil, Play, RotateCcw, Trophy } from 'lucide-react'
import { variants } from './rules'
import {
  complete, defaultPlan, newGame, ranking, saveRound, starter, sum,
  type Game, type Plan, type Score, type Setup, type Tile,
} from './model'
import { Domino, Modal, Page, PlanFields, Players, Progress } from './ui'
import { Calculator } from './Tools'
import { useStored } from './storage'

type Update = (g: Game | null) => void
const scrollTop = () => window.scrollTo(0, 0)
const initialSetup: Setup = { ...defaultPlan, names: ['', '', '', ''], youngest: 0 }

function SetupForm({save}: {save: Update}) {
  const [setup, setSetup] = useStored('setup', initialSetup)
  const {names, youngest} = setup
  const rename = (index: number, name: string) => setSetup({...setup, names: names.map((n,i) => i === index ? name : n)})
  const displayName = (n: string, i: number) => n.trim() || 'Spelare ' + (i + 1)
  const players = names.map(displayName)
  const duplicates = new Set(players.map(n => n.toLocaleLowerCase('sv'))).size !== names.length

  function move(i: number, j: number) {
    const next = [...names]
    ;[next[i], next[j]] = [next[j], next[i]]
    setSetup({...setup, names: next, youngest: youngest === i ? j : youngest === j ? i : youngest})
  }
  return <Page title="Poängprotokoll">
    <form className="panel stack" onSubmit={e => {
      e.preventDefault()
      if (duplicates) return
      save(newGame({...setup, names: players}))
      setSetup(initialSetup)
      scrollTop()
    }}>
      <h2>Nytt spel</h2>
      <Players count={names.length} change={n => setSetup({
        ...setup, names: Array.from({length: n}, (_,i) => names[i] ?? ''), youngest: youngest >= n ? 0 : youngest,
      })}/>
      <div>
        <h3>Placering runt bordet</h3>
        <p className="muted">Ange namnen i medurs ordning. Markera den yngsta spelaren, som börjar första omgången.</p>
      </div>
      <div className="players">
        {names.map((name,i) => <div key={i} className="player-row">
          <span>{i+1}</span>
          <input aria-label={'Namn på spelare ' + (i+1)} placeholder={'Spelare ' + (i+1)} maxLength={32}
            value={name} onChange={e => rename(i,e.target.value)}/>
          <label><input type="radio" name="youngest" checked={youngest === i}
            aria-label={players[i] + ' är yngst'} onChange={() => setSetup({...setup, youngest:i})}/>Yngst</label>
          <div className="row reorder">
            <button type="button" className="icon-btn" disabled={!i} aria-label={'Flytta upp ' + players[i]} onClick={() => move(i,i-1)}><ChevronUp/></button>
            <button type="button" className="icon-btn" disabled={i === names.length-1} aria-label={'Flytta ned ' + players[i]} onClick={() => move(i,i+1)}><ChevronDown/></button>
          </div>
        </div>)}
      </div>
      {duplicates && <p role="alert" className="notice">Ange olika namn så att ni kan skilja spelarna åt i protokollet.</p>}
      <PlanFields plan={setup} onChange={(p: Plan) => setSetup({...setup, ...p})}/>
      <button className="btn primary" disabled={duplicates}><Play/>Starta spelet</button>
    </form>
  </Page>
}

function RoundEntry({game, save}: {game: Game; save: Update}) {
  const correction = game.correction
  const rows = correction?.scores ?? game.draft
  const index = correction?.index ?? game.rounds.length
  const [calculator, setCalculator] = useState<{id: number; hand: Tile[]}>()
  const motor = game.motors[index]

  function change(player: number, partial: Partial<Score>) {
    const scores = rows.map((s, i) => player === i ? {...s, ...partial} : s)
    save(correction ? {...game, correction: { index, scores }} : {...game, draft: scores})
  }
  return <div className="stack">
    <div className="stack tight round-info">
      <div className="split">
        <div>
          <div className="eyebrow">{correction ? 'Korrigering' : variants.find(v => v.id === game.variant)?.title}</div>
          <h2>Omgång {index+1} av {game.motors.length}</h2>
          <p><b>{game.names[starter(game,index)]}</b> börjar</p>
        </div>
        <div className="motor"><Domino a={motor}/><b>Dubbel-{motor}</b></div>
      </div>
      <Progress index={index} total={game.motors.length}/>
    </div>
    <form className="stack" onSubmit={event => {
      event.preventDefault()
      save(saveRound(game))
      scrollTop()
    }}>
      <div className="score-list">
        <div className="score-row heading"><span>Spelare</span><span>Brickpoäng</span><span>Straff</span><span>Summa</span></div>
        {rows.map((entry,i) => <div className="score-row" key={i}>
          <b>{game.names[i]}</b>
          <div>
            <input required inputMode="numeric" pattern="[0-9]{1,8}" maxLength={8} placeholder="–" value={entry.points}
              aria-label={'Brickpoäng för ' + game.names[i]}
              onChange={e => { if (!e.target.validity.patternMismatch) change(i,{points:e.target.value, hand: undefined}) }}/>
            <button type="button" className="icon-btn" aria-label={'Räkna brickor för ' + game.names[i]}
              onClick={() => setCalculator({id:i,hand:entry.hand ?? []})}><CalcIcon/></button>
          </div>
          <input inputMode="numeric" pattern="[0-9]{0,8}" maxLength={8} placeholder="0" value={entry.penalty}
            aria-label={'Straffpoäng för ' + game.names[i]} onChange={e => { if (!e.target.validity.patternMismatch) change(i,{penalty:e.target.value}) }}/>
          <strong>{entry.points === '' ? '–' : sum(entry)}</strong>
        </div>)}
      </div>
      <small>Fyll i 0 för en tom hand. Använd räknaren vid ett namn för att räkna brickorna. Straffpoäng är valfria.</small>
      <button className="btn primary"><Check/>{correction ? 'Spara ändringar' : index+1 === game.motors.length ? 'Spara och visa slutställning' : 'Spara och gå till nästa omgång'}</button>
      {correction && <button className="btn secondary" type="button" onClick={() => {save({...game,correction:undefined}); scrollTop()}}>Avbryt ändringar</button>}
    </form>
    {calculator && <Modal title="Poängräknare" onClose={() => setCalculator(undefined)}>
      <h3>{game.names[calculator.id]} · Omgång {index+1}</h3>
      <Calculator hand={calculator.hand} name={game.names[calculator.id]}
        change={hand => setCalculator({...calculator, hand})}
        transfer={total => {
          change(calculator.id, {points:String(total), hand: calculator.hand})
          setCalculator(undefined)
        }}/>
    </Modal>}
  </div>
}

function Final({game,save}: {game: Game; save: Update}) {
  const leaders = ranking(game).filter(p => p.rank === 1)
  const [choice, setChoice] = useState('')
  if (leaders.length === 1) return <div className="result stack">
    <Trophy size={44}/>
    <div className="eyebrow">Vinnare{game.tiebreak != null && ' efter skiljeomgång'}</div>
    <h2>{leaders[0].name}</h2>
    <p>{leaders[0].total} poäng efter {game.motors.length} {game.motors.length === 1 ? 'omgång' : 'omgångar'}</p>
    {game.tiebreak != null && <button className="text-btn" onClick={() => {setChoice(''); save({...game,tiebreak:undefined})}}>Ändra vinnare av skiljeomgången</button>}
  </div>
  return <div className="stack">
    <h2>Skiljeomgång behövs</h2>
    <p>{leaders.map(p => p.name).join(', ')} delar lägsta poängen. Genomför en fysisk skiljeomgång enligt <a href="#/regelbok/10">kapitel 10</a>. Dra varsin bricka. Flest faktiska prickar vinner, så dubbel-0 har värdet 0. Vid lika högsta antal drar bara de som delar ledningen igen. Lägg använda brickor åt sidan och blanda om dem ifall de tar slut.</p>
    <label>Vinnare av skiljeomgången
      <select value={choice} onChange={e => setChoice(e.target.value)}>
        <option value="">Välj vinnare</option>
        {leaders.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}
      </select>
    </label>
    <button className="btn primary" onClick={() => save({...game,tiebreak:Number(choice)})} disabled={!choice}><Trophy/>Registrera vinnare</button>
  </div>
}

function History({game, save}: {game: Game; save: Update}) {
  const region = useRef<HTMLDivElement>(null)
  const [overflow, setOverflow] = useState(false)
  useEffect(() => {
    const node = region.current!
    const observer = new ResizeObserver(() => setOverflow(node.scrollWidth > node.clientWidth))
    observer.observe(node)
    observer.observe(node.querySelector('table')!)
    return () => observer.disconnect()
  }, [])
  return <section className="panel history">
    <h2>Registrerade omgångar</h2>
    {overflow && <small>Rulla i sidled för att se alla spelare.</small>}
    <div ref={region} role="region" aria-label="Poängtabell" tabIndex={0} className="scroll">
      <table>
        <thead><tr><th>Omgång</th>{game.names.map(name => <th key={name}>{name}</th>)}</tr></thead>
        <tbody>
          {game.rounds.map((row,i) => <tr key={i}>
            <th><button disabled={!!game.correction} className="text-btn" aria-label={'Ändra omgång ' + (i+1)}
              onClick={() => {save({...game,correction:{index:i,scores:row}}); scrollTop()}}>
              <Pencil/>{i+1} <span>({game.motors[i]}–{game.motors[i]})</span>
            </button></th>
            {row.map((entry,j) => <td key={j}>{sum(entry)}{Number(entry.penalty)>0 && <small>{Number(entry.points)} + {Number(entry.penalty)}</small>}</td>)}
          </tr>)}
        </tbody>
        <tfoot><tr><th>Totalt</th>{game.names.map((name,i) => <td key={name}>{game.rounds.reduce((n,row) => n+sum(row[i]),0)}</td>)}</tr></tfoot>
      </table>
    </div>
    <small>Välj en omgång för att rätta poäng. Vid straff visas även brickpoäng + straffpoäng.</small>
  </section>
}

export function Scoreboard({game, save}: {game: Game | null; save: Update}) {
  const [action, setAction] = useState<'restart'|'end'>()
  if (!game) return <SetupForm save={save}/>
  const done = complete(game)
  const restart = action === 'restart'
  const endLabel = done ? 'Nytt spel' : 'Avsluta spel'
  return <Page title="Poängprotokoll" wide actions={<a href="#/omgangar" className="text-btn">Omgångsräknare</a>}>
    <div className="stack">
      <div className="board">
        <section className="panel">{done && !game.correction ? <Final game={game} save={save}/> :
          <RoundEntry key={game.correction?.index ?? game.rounds.length} game={game} save={save}/>}</section>
        <section className="panel standings">
          <h2>{done ? 'Slutställning' : 'Aktuell ställning'}</h2>
          <small>{game.rounds.length} av {game.motors.length} omgångar registrerade</small>
          <ol>{ranking(game).map(p => <li key={p.id}>
            <span>{p.rank}</span><b>{p.name}</b><strong>{p.total} p</strong>
          </li>)}</ol>
        </section>
      </div>
      {game.rounds.length > 0 && <History game={game} save={save}/>}
      <div className="split manage">
        <button className="text-btn" onClick={() => setAction('restart')}><RotateCcw/>Starta om</button>
        <button className="text-btn" onClick={() => setAction('end')}><CircleStop/>{endLabel}</button>
      </div>
    </div>
    {action && <Modal title={(restart ? 'Starta om' : endLabel)+'?'} onClose={() => setAction(undefined)}>
      <p>Alla poäng i protokollet raderas. {restart ? 'Ni börjar om med samma spelare, ordning och motorer.' : 'Du kan sedan välja nya spelare och inställningar.'}</p>
      <div className="row">
        <button className="btn secondary" onClick={() => setAction(undefined)}>Avbryt</button>
        <button className="btn danger" onClick={() => {
          save(restart ? newGame(game) : null)
          setAction(undefined)
          scrollTop()
        }}>{restart ? 'Starta om' : endLabel}</button>
      </div>
    </Modal>}
  </Page>
}

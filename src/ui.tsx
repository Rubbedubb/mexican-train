import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, X } from 'lucide-react'
import { classic, startTiles, variants, type Variant } from './rules'
import { planFor, type Plan } from './model'

const patterns = [
  [], [7], [0,14], [0,7,14], [0,2,12,14], [0,2,7,12,14],
  [0,2,6,8,12,14], [0,2,6,7,8,12,14], [0,1,2,6,8,12,13,14], [0,1,2,6,7,8,12,13,14],
  [0,2,3,5,6,8,9,11,12,14], [0,2,3,5,6,7,8,9,11,12,14], [0,1,2,3,4,5,9,10,11,12,13,14],
]
function Pips({value}: {value: number}) {
  return <svg viewBox="0 0 42 42" aria-hidden="true">
    {patterns[value].map(n => {
      const y = Math.floor(n / 3)
      return <circle key={n} cx={7 + (n % 3) * 14} cy={value === 12 ? [6,16,0,26,36][y] : 6 + y * 7.5}
        r={value === 10 || value === 11 ? 3.1 : 3.8} fill="currentColor"/>
    })}
  </svg>
}

export function Domino({a, b = a, vertical = false}: {a: number; b?: number; vertical?: boolean}) {
  return <span className={'domino' + (vertical ? ' vertical' : '')} role="img" aria-label={a + '–' + b}>
    <Pips value={a}/><Pips value={b}/>
  </span>
}

export function Page({title, back = 'Hem', to = '', children, wide = false, actions}: {
  title: string; back?: string; to?: string; children: ReactNode; wide?: boolean; actions?: ReactNode
}) {
  return <div className={'shell page' + (wide ? ' wide' : '')}>
    <a className="back" href={'#/' + to}><ChevronLeft size={17}/>{back}</a>
    <div className="page-title"><h1>{title}</h1>{actions}</div>
    {children}
  </div>
}

export function Modal({title, onClose, children}: {title: string; onClose: () => void; children: ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} aria-labelledby="modal-title" onCancel={onClose}
    onClick={e => { if (e.target === e.currentTarget) onClose() }}>
    <div className="dialog-content stack">
      <div className="split"><h2 id="modal-title">{title}</h2><button className="icon-btn" aria-label="Stäng" onClick={onClose}><X/></button></div>
      {children}
    </div>
  </dialog>
}

export function Players({count, change}: {count: number; change: (n: number) => void}) {
  return <fieldset><legend>Antal spelare</legend>
    <div className="choices">{Object.keys(startTiles).map(Number).map(n =>
      <button type="button" key={n} aria-pressed={count === n} onClick={() => change(n)}>{n}</button>)}
    </div>
  </fieldset>
}

export function PlanFields({plan, onChange, counter = false}: {
  plan: Plan; onChange: (p: Plan) => void; counter?: boolean
}) {
  const [length, setLength] = useState(String(plan.motors.length))
  const {variant, motors} = plan
  const custom = variant === 'anpassat' || variant === 'snabbspel'
  const max = variant === 'snabbspel' ? 12 : 999
  return <div className="stack">
    <label>Spelvariant
      <select value={variant} onChange={event => {
        const next = planFor(event.target.value as Variant)
        onChange(next)
        setLength(String(next.motors.length))
      }}>
        {variants.filter(v => !counter || ['klassiskt','maraton','anpassat'].includes(v.id)).map(v =>
          <option value={v.id} key={v.id}>{v.title}</option>)}
      </select>
    </label>
    {custom ? <>
      <label>Antal omgångar
        <input type="number" inputMode="numeric" min="1" max={max} required value={length} onChange={e => {
          const n = e.target.valueAsNumber
          setLength(e.target.value)
          if (Number.isInteger(n) && n > 0 && n <= max) {
            onChange({variant, motors: Array.from({length: n}, (_, i) => motors[i] ?? classic[i % classic.length])})
          }
        }}/>
      </label>
      <fieldset><legend>Motor per omgång</legend><div className="engine-grid">
        {motors.map((motor, i) => <label key={i}>Omgång {i + 1}
          <select value={motor} onChange={e => onChange({variant, motors: motors.map((x,j) => i === j ? +e.target.value : x)})}>
            {classic.map(v => <option value={v} key={v}>{v}–{v}</option>)}
          </select>
        </label>)}
      </div></fieldset>
    </> : <p className="muted">{motors.length} omgångar · {variant === 'maraton' ? 'Dubbel-12 till dubbel-0 och tillbaka' : 'Dubbel-12 till dubbel-0'}</p>}
  </div>
}

export function Progress({index, total}: {index: number; total: number}) {
  return <progress aria-label="Spelets framsteg" value={index + 1} max={total}/>
}

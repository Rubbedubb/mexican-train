import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen, Calculator, ChevronDown, ChevronRight, ClipboardList, Layers, Menu, Moon, Play,
  Repeat, Route, Sun, UsersRound, X, Zap, type LucideIcon,
} from 'lucide-react'
import { Book, PrintBook, QuickGuide, Variants } from './Book'
import { CalculatorPage, Counter, Preparation } from './Tools'
import { Scoreboard } from './Scoreboard'
import { complete, type Game } from './model'
import { useStored } from './storage'
import { version } from './rules'
import './style.css'
import './print.css'

const tools = [
  { path: 'protokoll', title: 'Poängprotokoll', description: 'För poäng och följ ställningen.', icon: ClipboardList, color: 'green' },
  { path: 'raknare', title: 'Poängräknare', description: 'Räkna poäng för dina brickor.', icon: Calculator, color: 'rust' },
  { path: 'forberedelser', title: 'Spelförberedelser', description: 'Se hur många brickor ni får.', icon: Layers, color: 'blue' },
  { path: 'omgangar', title: 'Omgångsräknare', description: 'Håll koll på omgång och motor.', icon: Repeat, color: 'purple' },
]
const guides = [
  { path: 'regelbok', title: 'Regelbok', description: 'Alla 12 kapitel och PDF', icon: BookOpen, color: 'green' },
  { path: 'snabbguide', title: 'Snabbguide', description: 'Lär dig spelet på 2 minuter', icon: Zap, color: 'gold' },
  { path: 'varianter', title: 'Spelvarianter', description: '7 sätt att spela', icon: Route, color: 'rust' },
]

function Header({path}: {path: string}) {
  const [theme, setTheme] = useStored('theme','light')
  const [menu, setMenu] = useState<'mobile' | 'tools'>()
  const ref = useRef<HTMLElement>(null)
  const isDark = theme === 'dark'
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', isDark ? '#13251f' : '#fffdf8')
  }, [theme])
  useEffect(() => {
    const outside = (e: Event) => {if (!ref.current?.contains(e.target as Node)) setMenu(undefined)}
    const close = (e: KeyboardEvent) => {if (e.key === 'Escape') setMenu(undefined)}
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', close)
    }
  },[])
  const link = (target: string, label: string, Icon?: LucideIcon) =>
    <a key={target} href={'#/'+target} aria-current={path === target ? 'page' : undefined}>
      {Icon && <Icon size={19}/>}{label}
    </a>
  const toolLinks = tools.map(item => link(item.path,item.title,item.icon))
  const nav = <>{link('','Hem')}{guides.map(item => link(item.path,item.title))}</>
  return <header ref={ref} onClick={e => { if ((e.target as Element).closest('a')) setMenu(undefined) }}>
    <div className="shell topbar">
      <a href="#/" className="brand"><img src="./domino.svg" alt=""/>Mexican Train</a>
      <nav className="desktop" aria-label="Huvudmeny">
        {nav}
        <div className="dropdown">
          <button className={tools.some(t => t.path === path) ? 'active' : ''} aria-expanded={menu === 'tools'}
            onClick={() => setMenu(menu === 'tools' ? undefined : 'tools')}>Spelverktyg<ChevronDown size={16}/></button>
          {menu === 'tools' && <div className="menu">{toolLinks}</div>}
        </div>
      </nav>
      <button className="icon-btn theme" aria-label={isDark ? 'Byt till ljust tema' : 'Byt till mörkt tema'}
        onClick={() => {setTheme(isDark ? 'light' : 'dark');setMenu(undefined)}}>{isDark ? <Sun/> : <Moon/>}</button>
      <button className="icon-btn mobile" aria-label="Meny" aria-expanded={menu === 'mobile'}
        onClick={() => setMenu(menu === 'mobile' ? undefined : 'mobile')}>{menu === 'mobile' ? <X/> : <Menu/>}</button>
      {menu === 'mobile' && <nav aria-label="Mobilmeny" className="menu mobile">{nav}{toolLinks}</nav>}
    </div>
  </header>
}

function Cards({title, items, game}: {title: string; items: typeof tools; game?: Game | null}) {
  return <section className={'cards ' + (items === guides ? 'guides' : 'tools')}>
    <h2>{title}</h2>
    <div>
      {items.map(({title, path, description, icon: Icon, color}) => <a key={path} href={'#/'+path} className="card">
        <span className={'symbol '+color}><Icon/></span>
        <div>
          <h3>{title}</h3>
          <p>{path === 'protokoll' && game ? (complete(game) ? 'Visa slutställningen' : 'Omgång ' + (game.rounds.length+1) + ' av ' + game.motors.length) : description}</p>
        </div>
        <ChevronRight className="chevron"/>
      </a>)}
    </div>
  </section>
}

function Home({game}: {game: Game | null}) {
  return <>
    <section className="hero">
      <div className="landscape"><img src="./lok.webp" alt="" fetchPriority="high"/></div>
      <div className="shell">
        <div className="edition">Family Edition</div>
        <h1>Mexican Train</h1>
        <div className="facts">
          <span><UsersRound/>2–8 spelare</span>
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <g transform="rotate(32 12 12)"><rect x="6" y="1.75" width="12" height="20.5" rx="2.4"/><path d="M6 12h12"/><path strokeLinecap="round" strokeWidth="2.5" d="M10 5.5h0m4 3h0m-4 7h0m4 3h0m-2-1.5h0"/></g>
          </svg>91 brickor</span>
          <span><Repeat/>13 omgångar</span>
        </div>
        <div className="row">
          <a className="btn primary" href="#/protokoll"><Play fill="currentColor"/>{game ? (complete(game) ? 'Visa resultat' : 'Fortsätt spela') : 'Starta nytt spel'}</a>
          <a className="btn secondary" href="#/snabbguide"><Zap/>Snabbguide</a>
        </div>
      </div>
    </section>
    <div className="shell home">
      <Cards title="Spelverktyg" items={tools} game={game}/>
      <Cards title="Regler & guider" items={guides}/>
    </div>
  </>
}

function App() {
  const [hash,setHash] = useState(location.hash)
  const [game, saveGame] = useStored<Game | null>('game',null)
  const [path, part] = hash.replace(/^#\/?/,'').split('/')
  const title = [...tools,...guides].find(item => path === item.path)?.title
  useEffect(() => {
    const handle = () => setHash(location.hash)
    window.addEventListener('hashchange',handle)
    return () => window.removeEventListener('hashchange',handle)
  },[])
  useEffect(() => {
    document.title = (title ? title+' · ' : '') + 'Mexican Train – Family Edition'
    window.scrollTo(0,0)
    if (hash) document.querySelector('main')?.focus({preventScroll:true})
  },[hash,title])
  function content() {
    switch (path) {
      case 'protokoll': return <Scoreboard game={game} save={saveGame}/>
      case 'raknare': return <CalculatorPage/>
      case 'forberedelser': return <Preparation/>
      case 'omgangar': return <Counter game={game}/>
      case 'regelbok': return <Book part={part}/>
      case 'snabbguide': return <QuickGuide/>
      case 'varianter': return <Variants part={part}/>
      default: return <Home game={game}/>
    }
  }
  return <>
    <div className="screen">
      <a className="skip" href="#main" onClick={event => {event.preventDefault();document.querySelector('main')?.focus()}}>Till innehållet</a>
      <Header path={path}/>
      <main id="main" data-route={hash} key={hash} tabIndex={-1}>{content()}</main>
      <footer className="shell">
        <span>Mexican Train <i/> Family Edition</span>
        <span>Version {version}</span>
        <p>Det här är ett inofficiellt och oberoende projekt med egna husregler. Projektet har ingen koppling till någon spelutgivare.</p>
      </footer>
    </div>
    {path === 'regelbok' && <PrintBook/>}
  </>
}

window.addEventListener('storage-unavailable', () => {
  if (document.getElementById('storage-alert')) return
  const p = document.createElement('p')
  p.id = 'storage-alert'
  p.className = 'notice'
  p.role = 'alert'
  p.textContent = 'Lokal lagring är inte tillgänglig. Dina ändringar kan försvinna om du lämnar sidan.'
  document.body.prepend(p)
})
createRoot(document.getElementById('root')!).render(<App/>)

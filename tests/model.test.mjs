import test from 'node:test'
import assert from 'node:assert/strict'
import { chapters, classic, marathon, variants } from '../src/rules.ts'
import { complete, currentRound, deal, duplicate, newGame, planFor, ranking, saveRound, starter, tileScore } from '../src/model.ts'

test('Alla spelarantal, utdelning och draghög med motorn borttagen', () => {
  const tiles = [16,16,15,14,12,10,9]
  const pile = [58,42,30,20,18,20,18]
  for (let i=0; i<7; i++) {
    assert.deepEqual(deal(i+2),{count:tiles[i],dealt:tiles[i]*(i+2),left:pile[i]})
  }
})

test('Samtliga 91 brickor, båda riktningarna, redigering och omvända dubbletter', () => {
  const hand = []
  for (let a=0; a<=12; a++) for (let b=a; b<=12; b++) {
    assert.ok(!duplicate(hand,[a,b]))
    hand.push([a,b])
    for (const tile of [[a,b],[b,a]]) {
      assert.equal(tileScore(tile), a+b || 25)
      assert.ok(duplicate(hand,tile))
      assert.ok(!duplicate(hand,tile,hand.length-1))
    }
  }
  assert.equal(hand.length,91)
  assert.equal([[12,8],[6,6],[2,3],[0,0]].map(tileScore).reduce((a,b)=>a+b),62)
})

test('Tolv kapitel och sju separata varianter med korrekt motorföljd', () => {
  assert.equal(chapters.length,12)
  assert.equal(variants.length,7)
  assert.ok(!JSON.stringify(chapters).includes('snabbspel'))
  assert.deepEqual(classic,[12,11,10,9,8,7,6,5,4,3,2,1,0])
  assert.deepEqual(marathon,[...classic,1,2,3,4,5,6,7,8,9,10,11,12])
  assert.equal(planFor('klassiskt').motors.length,13)
  assert.equal(planFor('maraton').motors.length,25)
  assert.ok(planFor('snabbspel').motors.length < 13)
})

const scores = (...points) => points.map(p => ({points:String(p),penalty:''}))
const setup = {variant:'anpassat', motors:[4,3], names:['Anna','Bo','Cia'], youngest:2}
test('Startplatsen går medurs över 25 omgångar och övergången till avslutat spel', () => {
  for (let n=2; n<=8; n++) {
    const names = Array.from({length:n},(_,i)=>String(i))
    let g=newGame({...planFor('maraton'),names,youngest:n-1})
    for (let i=0;i<25;i++) {
      assert.equal(complete(g),false)
      assert.equal(currentRound(g),i)
      assert.equal(starter(g,i),(i+n-1)%n)
      g=saveRound({...g,draft:scores(...names)})
    }
    assert.ok(complete(g))
    assert.equal(currentRound(g),24)
    assert.equal(ranking(g).at(-1).total,25*(n-1))
  }
})

test('Straff, lika resultat, korrigerad slutställning och gammal skiljeomgång', () => {
  let g = newGame(setup)
  assert.throws(()=>saveRound(g))
  g.draft=scores(0,20,40)
  g.draft[0].penalty='20'
  g=saveRound(g)
  const draft=scores(1,1,2)
  g=saveRound({...g,draft,correction:{index:0,scores:g.rounds[0]}})
  assert.deepEqual(g.draft,draft)
  g=saveRound(g)
  assert.deepEqual(ranking(g).map(p=>[p.rank,p.total]),[[1,21],[1,21],[3,42]])
  g.tiebreak=1
  assert.deepEqual(ranking(g).map(p=>p.name),['Bo','Anna','Cia'])
  g=saveRound({...g,correction:{index:0,scores:scores(20,20,39)}})
  assert.equal(g.tiebreak,1)
  g=saveRound({...g,correction:{index:0,scores:scores(21,27,3)}})
  assert.equal(g.tiebreak,undefined)
  assert.deepEqual(ranking(g).map(p=>[p.name,p.total]),[['Cia',5],['Anna',22],['Bo',28]])
  assert.equal(newGame(g).rounds.length,0)
})

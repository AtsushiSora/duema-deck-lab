// From the project root: node tools/verify-library-games.mjs. One match per unique recipe plus challenge rules.
import {e,data,details,snapshot,PRESETS} from '../tests/target-fixture.mjs'
import {readFileSync} from 'node:fs'
import {librarySources,libraryIndex} from '../dist/deck-library.js'
import {createCatalogue} from '../dist/catalogue.js'
import {resolveEnvironmentDecks} from '../dist/environment.js'
import {resolveStarter25Decks} from '../dist/starter25.js'
import {resolveHeroDecks,resolveRivalDecks} from '../dist/hero-challenge.js'
import {resolveCharacterDecks} from '../dist/character-challenge.js'
import {resolveChampions,isOriginalChampion} from '../dist/champions.js'
const reg=createCatalogue(snapshot,data.cards,details),read=n=>JSON.parse(readFileSync(new URL('../dist/'+n+'-decks.json',import.meta.url),'utf8')),signature=d=>JSON.stringify(reg.resolveRows(d.cards).sort((a,b)=>a.id.localeCompare(b.id)));
const all=[...resolveCharacterDecks(read('character'),reg),...resolveRivalDecks(read('rival'),reg),...resolveHeroDecks(read('hero'),reg)]
const characters=all;
const rows=libraryIndex(librarySources({environment:resolveEnvironmentDecks(reg),champions:resolveChampions(read('champion'),reg).records.filter(r=>r.playable&&isOriginalChampion(r)),starter:resolveStarter25Decks(reg),characters,beginner:PRESETS,saved:{decks:[],friends:[]},signature}),signature)
import {challengeOptions} from '../dist/hero-challenge.js'
import {gameOutcome} from '../dist/game-outcome.js'
import {fork} from 'node:child_process'
import {mkdirSync,writeFileSync,appendFileSync} from 'node:fs'
if (!process.send) {
 mkdirSync('tmp',{recursive:true})
 const offset=Number(process.argv[2]||0),limit=Number(process.argv[3]||10000)
 if(!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(limit)||limit<1)throw Error('Invalid job range')
 const prefix='tmp/library-completions'+(process.argv[2]?'-'+offset:'')
 let failed=0
 const jobs=rows.map((r,i)=>({i,j:(i+67)%rows.length,seed:752000+i}))
 for(const [j,r] of rows.entries())if(r.challengeId)jobs.push({i:j%3+rows.length-3,j,seed:753000+j,boss:true})
 jobs.splice(0,offset)
 jobs.splice(limit)
 writeFileSync(prefix+'.json',JSON.stringify({rows:rows.map(r=>({id:r.id,name:r.deck.name,groups:r.groups,challenge:r.challengeId})),jobs}))
 writeFileSync(prefix+'.jsonl','')
 const start=Date.now()
 let count=0
 function addWorker(){
  if(!jobs.length||Date.now()-start>535000)return
  const p=fork(import.meta.filename)
  let job,last,timer
  function done(r){
   clearTimeout(timer)
   appendFileSync(prefix+'.jsonl',JSON.stringify({...job,...r})+'\n')
   count++
   if(!['win','draw','mutual-loss'].includes(r.status)||!r.check)failed++
   if(count%20===0||r.status!=='win')console.log(count,Math.round((Date.now()-start)/1000),job,r.status,r.reason?.slice(0,100))
   job=null
  }
  function next(){
   if(!jobs.length||Date.now()-start>535000){p.disconnect();return}
   job=jobs.shift()
   last={}
   timer=setTimeout(()=>p.kill('SIGKILL'),Math.min(140000,560000-(Date.now()-start)))
   p.send(job)
  }
  p.on('message',r=>{if(r.ready)next();else if(r.progress)last=r;else {done(r);next()}})
  p.on('exit',(code,sig)=>{if(job){done({...last,status:'stopped',reason:String(sig||code)});addWorker()}})
 }
 const total=jobs.length
 process.on('beforeExit',()=>{
  console.log({decks:rows.length,total,finished:count,failed})
  if(!total||count!==total||failed)process.exitCode=1
 })
 for(let n=0;n<3;n++)addWorker()
 setTimeout(()=>process.exit(2),565000).unref()
} else {
 process.on('message',({i,j,seed,boss})=>{
  const start=Date.now(),d=rows[i].deck,o=rows[j].deck
  let s,check=true
  const status=()=>({turn:s?.turn,actions:s?.actions,phase:s?.phase,decision:s?.decision?.kind,ms:Date.now()-start,check})
  try{
   s=e.createGame([d,o],{seed,first:0,...(boss?{challenge:challengeOptions(o)}:{})})
   if(boss&&!s.challenge)throw Error('no challenge')
   const original=new Set(e.physicalCards(s).map(c=>c.uid))
   while(!e.gameFinished(s)&&s.turn<160&&s.actions<2500){
    if(s.actions%20===0)process.send({...status(),progress:true})
    const a=e.chooseAI(s)
    if(!a)break
    e.step(s,a)
    const cards=e.physicalCards(s)
    if(cards.length!==80||new Set(cards.map(c=>c.uid)).size!==80||cards.some(c=>!original.has(c.uid)))check=false
   }
   process.send({...status(),status:gameOutcome(s)||'incomplete',reason:s.reason||'no result',winner:s.winner,log:s.log.at(-1)?.type})
  }catch(err){process.send({...status(),status:'error',reason:err.stack.slice(0,500)})}
 })
 process.send({ready:true})
}

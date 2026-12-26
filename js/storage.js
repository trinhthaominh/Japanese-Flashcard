'use strict'
function deck(name,rows){return {name,rows,parts:{},progress:{},split:false}}
const defaultDeck=()=>deck(defaultName,defaultRows.map(w=>w.slice()))
// Saved workspaces may still hold the old 10-word sample deck. Swap it in place so deck indexes stay valid.
// Its progress is keyed by No, so it cannot carry over to different words.
function replaceSample(s){let changed=false
 s.decks.forEach((d,i)=>{if(d.custom||d.rows.length!==10||d.rows[0][1]!=='努力'||d.rows[9][1]!=='未来')return
 s.decks[i]=defaultDeck();changed=true
 if(s.lesson?.refs.some(a=>a[0]===i))s.lesson=null})
 return changed}
let state={version:4,history:[],decks:[defaultDeck()],active:0,theme:0,goal:20,days:{},lesson:null},db,page='',pending
const D=()=>state.decks[state.active], L=()=>state.lesson
ensureCovers(state)
const media=matchMedia('(prefers-color-scheme: dark)')
function theme(){document.documentElement.classList.toggle('dark',state.theme===2||(!state.theme&&media.matches))}
media.onchange=theme
function limited(){$('warning').textContent='Không lưu được trên trình duyệt này. Hãy xuất bản sao JSON trong Cài đặt trước khi đóng trang.'}
function save(){ensureCovers(state)
 if(!db)return
 try{const t=db.transaction('mimi','readwrite');t.onabort=limited;t.objectStore('mimi').put(state,'v4')}catch{limited()}}
// IndexedDB stores the entire local workspace as one atomic snapshot.
function init(){
 try{let r=indexedDB.open('MiniWebTV4',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('mimi')
 r.onerror=()=>{limited();home()}
 r.onsuccess=()=>{db=r.result;let get=db.transaction('mimi').objectStore('mimi').get('v4')
 get.onsuccess=()=>{let changed=!get.result
 if(get.result){state=get.result;changed=replaceSample(state)}
 if(ensureCovers(state)||changed)save()
 home()};get.onerror=()=>{limited();home()}}
 }catch{limited();home()}}

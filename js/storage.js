'use strict'
function deck(name,rows){return {name,rows,parts:{},progress:{},split:false}}
let state={version:4,history:[],decks:[deck('Mimi N3 · Bộ mẫu',sample.split('\n').map(x=>x.split(',')))],active:0,theme:0,goal:20,days:{},lesson:null},db,page='',pending
const D=()=>state.decks[state.active], L=()=>state.lesson
const media=matchMedia('(prefers-color-scheme: dark)')
function theme(){document.documentElement.classList.toggle('dark',state.theme===2||(!state.theme&&media.matches))}
media.onchange=theme
function limited(){$('warning').textContent='Không lưu được trên trình duyệt này. Hãy xuất bản sao JSON trong Cài đặt trước khi đóng trang.'}
function save(){if(!db)return
 try{const t=db.transaction('mimi','readwrite');t.onabort=limited;t.objectStore('mimi').put(state,'v4')}catch{limited()}}
// IndexedDB stores the entire local workspace as one atomic snapshot.
function init(){
 try{let r=indexedDB.open('MiniWebTV4',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('mimi')
 r.onerror=()=>{limited();home()}
 r.onsuccess=()=>{db=r.result;let get=db.transaction('mimi').objectStore('mimi').get('v4')
 get.onsuccess=()=>{if(get.result)state=get.result;home()};get.onerror=()=>{limited();home()}}
 }catch{limited();home()}}

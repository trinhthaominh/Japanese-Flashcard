'use strict'
function dateKey(offset=0){let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function streak(){let n=0,start=state.days[dateKey()]?0:1;while(state.days[dateKey(-start-n)])n++;return n}
// days counts ratings (streak and goal). daily keeps each word's latest result of the day: 1 memorised, 0 not yet.
// Words are keyed by text and reading, so deleting or reordering decks does not mix them up.
function log(w,grade){let key=dateKey();state.days[key]=(state.days[key]||0)+1
 ;((state.daily??={})[key]??={})[w[1]+'|'+w[2]]=grade===3?1:0}
function dayResult(key){let v=Object.values(state.daily?.[key]||{}),known=v.filter(x=>x===1).length;return {known,unknown:v.length-known}}
const pair=w=>w[0].includes('-')
function halves(w){let a=w[0].split('-'),cols=w.slice(1,4).map(t=>t.split(/\s*[/／・]\s*/))
 return a.map((id,i)=>[id,...cols.map(c=>c.length===2?c[i]:''),...w.slice(4)])}
function splitRows(d,w){if(d.parts[w[0]])return d.parts[w[0]]
 let parts=halves(w)
 return parts.every(x=>x.slice(1,4).every(Boolean))&&!/[①-⑳\n]/.test(w[3])?parts:null}
function words(d=D(),split=d.split){return d.rows.flatMap(w=>split&&pair(w)?splitRows(d,w)||[w]:[w])}
function progress(w,d=D()){return d.progress[w[0]]||{}}
function counts(d){let a=words(d),p=a.map(w=>progress(w,d));return {total:a.length,seen:p.filter(x=>x.seen).length,known:p.filter(x=>x.grade===3).length,unknown:p.filter(x=>x.grade&&x.grade!==3).length}}
const percent=(n,total)=>Math.round(100*n/total)||0
const meter=(n,t)=>`<div class="meter"><div style="width:${Math.min(100,percent(n,t))}%"></div></div>`

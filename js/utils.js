'use strict'
const $=id=>document.getElementById(id), app=$('app'), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={
 home:'M3 10L12 3 21 10V21H15V14H9V21H3Z',book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',chart:'M4 20V13H7V20ZM11 20V4H14V20ZM18 20V9H21V20Z',
 sun:'M17 12A5 5 0 1 1 7 12 5 5 0 1 1 17 12M12 1V3M12 21V23M1 12H3M21 12H23M4 4L5 5M19 19L20 20M4 20L5 19M19 5L20 4',
 moon:'M20 15A9 9 0 0 1 9 4A9 9 0 1 0 20 15Z',settings:'M3 7H7M11 7H21M3 17H13M17 17H21M11 7A2 2 0 1 1 7 7A2 2 0 1 1 11 7M17 17A2 2 0 1 1 13 17A2 2 0 1 1 17 17',
 plus:'M12 4V20M4 12H20',next:'M9 5L16 12 9 19',back:'M20 12H4M11 5L4 12 11 19',
 review:'M3 11A9 9 0 1 1 5 18M3 4V11H10M12 7V12L16 14',
 star:'M12 2L15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z',
 upload:'M12 16V3M6 9L12 3 18 9M3 15V21H21V15',sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',play:'M6 4L20 12 6 20Z',list:'M4 6H20M4 12H20M4 18H20'}
function icon(k,fill=false){return `<svg class="i" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`}
const btn=(label,action,cls='',attrs='')=>`<button class="${cls}" onclick="${esc(action)}" ${attrs}>${label}</button>`
const opt=(values,v)=>values.map((x,i)=>`<option value="${i}" ${i==v?'selected':''}>${esc(x)}</option>`).join('')
const select=(id,title,values,v=0,change='')=>`<label>${title}<select id="${id}" onchange="${esc(change)}">${opt(values,v)}</select></label>`
const check=(id,t,c=false,fn='')=>`<label><input type="checkbox" id="${id}" ${c?'checked':''} onchange="${esc(fn)}">${t}</label>`
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

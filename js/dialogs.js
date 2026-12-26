'use strict'
// Themed replacements for alert(), confirm() and prompt().
// openDialog() resolves to null when cancelled, otherwise to true, or to the typed text when `input` is given.
function openDialog({title,message='',input=null,ok='Đồng ý',cancel='Hủy',danger=false}){
 return new Promise(done=>{
  let d=document.createElement('dialog')
  d.className='modal'+(danger?' danger':'')
  d.innerHTML=`<form method="dialog">${sticker(Math.floor(Math.random()*stickerCount))}<h3>${esc(title)}</h3>
  ${message?`<p>${esc(message)}</p>`:''}
  ${input===null?'':`<input name="text" value="${esc(input)}" aria-label="${esc(title)}" required autocomplete="off">`}
  <div class="choices"><button class="primary" value="ok">${esc(ok)}</button>${cancel?`<button value="cancel" formnovalidate>${esc(cancel)}</button>`:''}</div></form>`
  d.onclose=()=>{let field=d.querySelector('input'),yes=d.returnValue==='ok';d.remove();done(yes?(field?field.value:true):null)}
  document.body.append(d);d.showModal()
  d.querySelector('input')?.select()
 })
}
// A short message that disappears by itself. kind: 'ok' or 'error'.
function toast(message,kind='ok'){
 let box=$('toasts')
 if(!box){box=document.createElement('div');box.id='toasts';box.setAttribute('aria-live','polite');document.body.append(box)}
 let t=document.createElement('div')
 t.className='toast '+kind;t.textContent=(kind==='ok'?'✓ ':'! ')+message
 box.replaceChildren(t)
 setTimeout(()=>t.remove(),kind==='ok'?2500:4500)
}

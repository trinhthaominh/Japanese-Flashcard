'use strict'
function header(){
 theme()
 $('bar').innerHTML=btn('<img class="logo" alt="" width="154" height="72" src="images/logo.png">','home()','brand','aria-label="Mimi – Trang chủ"')+'<nav>'+[['home','Trang chủ'],['book','Thư viện'],['chart','Thống kê']].map(([k,t],i)=>btn(icon(k)+t,['home()','library()','stats()'][i],page===k?'on':'')).join('')+'</nav><div class="actions">'+btn(icon(document.documentElement.matches('.dark')?'moon':'sun'),'state.theme=document.documentElement.matches(".dark")?1:2;save();header()','flat','aria-label="Đổi sáng tối"')+btn(icon('settings'),'settings()','flat','aria-label="Cài đặt"')+'</div>'
}
function view(p,html,wide=false){if(page==='card'&&p!=='card')window.speechSynthesis?.cancel();page=p;header();app.className=wide?'stack':'stack narrow';app.innerHTML=html;window.scrollTo(0,0)}
const heading=(title,back='home()')=>`<div class="actions">${btn(icon('back'),back,'flat','aria-label="Quay lại"')}<h2>${esc(title)}</h2></div>`

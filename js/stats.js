'use strict'
function quizHistory(){
 const rows=(state.history||[]).slice(-10).reverse()
 if(!rows.length)return ''
 return '<section class="panel stack"><h3>Luyện tập gần đây</h3>'+rows.map(r=>`<div class="row entry"><small>${esc(r.date)}</small><span class="grow">${esc(types[r.type])}</span><b>${esc(r.score)} / ${esc(r.total)}</b></div>`).join('')+'</section>'
}
function stats(){
 let n=state.days[dateKey()]||0,today=dayResult(dateKey())
 let week=Array.from({length:7},(_,i)=>{let k=dateKey(i-6);return {date:k.slice(5).split('-').reverse().join('/'),...dayResult(k)}})
 let max=Math.max(1,...week.flatMap(d=>[d.known,d.unknown])),height=v=>v?Math.max(4,Math.round(100*v/max)):0
 let all=state.decks.map(counts).reduce((a,c)=>({total:a.total+c.total,known:a.known+c.known,unknown:a.unknown+c.unknown}),{total:0,known:0,unknown:0})
 let box=(count,label,cls='')=>`<div class="${cls}"><b>${count}</b><span>${label}</span></div>`
 view('chart',heading('Thống kê')+`<section class="panel stack"><h3>${streak()} ngày liên tiếp</h3><span>Hôm nay</span>
 <div class="score">${box(today.known,'từ đã thuộc')}${box(today.unknown,'từ chưa thuộc')}</div>
 <div><small>Mục tiêu · ${n} / ${state.goal} lượt đánh giá</small>${meter(n,state.goal)}</div>${btn('Đổi mục tiêu','settings()')}</section>
 <section class="panel stack"><h3>7 ngày gần đây</h3>
 <div class="trend">${week.map(d=>`<div><span><b>${d.known}</b> · <em>${d.unknown}</em></span><span class="bars"><i style="height:${height(d.known)}px"></i><i style="height:${height(d.unknown)}px"></i></span>${d.date}</div>`).join('')}</div>
 <small class="center">Xanh: đã thuộc · Đỏ: chưa thuộc</small></section>
 <section class="panel stack"><h3>Tất cả bộ từ</h3>
 <div class="score three">${box(all.known,'đã thuộc')}${box(all.unknown,'chưa thuộc')}${box(all.total-all.known-all.unknown,'chưa học','rest')}</div></section>`+books()+quizHistory())}

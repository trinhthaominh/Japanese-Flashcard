'use strict'
function quizHistory(){
 const rows=(state.history||[]).slice(-10).reverse()
 if(!rows.length)return ''
 return '<section class="panel stack"><h3>Luyện tập gần đây</h3>'+rows.map(r=>`<div class="row entry"><small>${esc(r.date)}</small><span class="grow">${esc(types[r.type])}</span><b>${esc(r.score)} / ${esc(r.total)}</b></div>`).join('')+'</section>'
}
function stats(){let n=state.days[dateKey()]||0
 view('chart',heading('Thống kê')+`<section class="panel stack"><h3>${streak()} ngày liên tiếp</h3><div>Hôm nay · ${n} / ${state.goal} lượt đánh giá thẻ ${meter(n,state.goal)}</div>
 <div class="hist">${Array.from({length:7},(_,i)=>{let k=dateKey(i-6),v=state.days[k]||0;return `<div>${v}<b style="height:${Math.max(2,80*v/Math.max(state.goal,...Object.values(state.days)))}px"></b>${k.slice(5).split('-').reverse().join('/')}</div>`}).join('')}</div>${btn('Đổi mục tiêu','settings()')}</section>`+books()+quizHistory())}

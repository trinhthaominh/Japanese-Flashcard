'use strict'
const types=['Chọn nghĩa đúng','Chọn cách đọc','Chọn Kanji','Điền từ vào câu','Nhập Hiragana','Luyện hỗn hợp']
function quizSetup(){view('config',heading('Luyện tập','resume()')+`<section class="panel stack">${select('kind','Dạng bài',types,5)}${select('lengthQ','Số câu',['5 câu','10 câu','20 câu','Tất cả','Một nửa'],4)}<small>Tối đa ${L().ids.length} câu theo số thẻ đã chọn.</small>${btn('Bắt đầu luyện tập','quiz(+$("kind").value,+$("lengthQ").value)','primary')}</section>`)}
// Never mask an approximate match or a conjugation guessed from the entry.
function sentence(w){return (w[4]||'').split(/\n| \/ |(?<=。)/).find(x=>x.includes(w[1])&&x.replaceAll(w[1],'').replace(/[\s。、]/g,''))||''}
function hira(t){return t.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/\s/g,'')}
function quiz(kind,len){
 let l=L(),n=l.ids.length,size=Math.min(n,[5,10,20,n,Math.ceil(n/2)][len]),pool=shuffle(l.ids),fallback=0,self=0
 if(kind===3)pool.sort((a,b)=>+!!sentence(wordAt(b))- +!!sentence(wordAt(a)))
 let questions=pool.slice(0,size).map(id=>{
 let w=wordAt(id),k=kind===5?Math.floor(Math.random()*5):kind,s=sentence(w)
 if(k===3&&!s){k=0;fallback++}
 let col=[3,2,1,1,2][k],prompt=[w[1],w[1],w[2],s.replaceAll(w[1],'＿＿＿'),w[1]][k],answer=k===4?hira(w[2]):w[col]
 let options=[]
 if(k!==4){let others=new Set()
 for(let j of shuffle(l.ids)){let x=wordAt(j)
 if(x[col]===answer||(k===3?s.includes(x[col]):x[k===2?2:1]===prompt))continue
 others.add(x[col]);if(others.size===3)break}
 if(!others.size)self++;else options=shuffle([answer,...others])}
 return {id,k,prompt,answer,options}})
 l.quiz={questions:shuffle(questions),kind,len,i:0,start:Date.now(),notice:(fallback?fallback+' câu thiếu ví dụ phù hợp đã chuyển sang hỏi nghĩa. ':'')+(self?self+' câu tự kiểm tra vì thiếu lựa chọn.':'')}
 l.step='quiz';save();ask()}
const question=()=>L().quiz.questions[L().quiz.i]
function ask(){let q=L().quiz,a=question(),done=a.ok!==undefined
 let controls=a.k===4?`<form onsubmit="event.preventDefault();answerText()"><input id="kana" placeholder="Nhập Hiragana" required autocomplete="off" value="${esc(a.input)}" ${done?'disabled':''}>${done?'':'<button style="margin-top:10px" class="primary">Kiểm tra</button>'}</form>`:a.options.length?a.options.map((t,i)=>btn('ABCD'[i]+' · '+esc(t),`answer(${i})`,done?t===a.answer?'good':a.pick===i?'bad':'':'',done?'disabled':'')).join(''):!a.reveal?btn('Xem đáp án','question().reveal=true;save();ask()'):`<b>${esc(a.answer)}</b>`+(done?'':btn('Chưa đúng','mark(false)')+btn('Đúng','mark(true)'))
 view('quiz',heading('Luyện tập · '+(q.i+1)+' / '+q.questions.length)+meter(q.i+(done?1:0),q.questions.length)+`<div class="panel stack">${q.notice?'<small>'+esc(q.notice)+'</small>':''}<h3>${types[a.k]}</h3>
 <div class="jp center big" style="padding:24px 0;overflow-wrap:anywhere">${esc(a.prompt)}</div>${controls}
 ${done?`<b class="${a.ok?'good':'red'}">${a.ok?'Chính xác!':'Đáp án đúng · '+esc(a.answer)}</b>${btn(q.i+1===q.questions.length?'Xem kết quả':'Câu tiếp →','advance()','primary')}`:''}</div>`)}
function answer(i){let a=question();a.pick=i;mark(a.options[i]===a.answer)}
function answerText(){let a=question();a.input=$('kana').value;mark(hira(a.input)===a.answer)}
function mark(ok){question().ok=ok;save();ask()}
function advance(){let q=L().quiz;if(q.i+1===q.questions.length){q.elapsed=Math.round((Date.now()-q.start)/1000);L().step='result'
 ;(state.history??=[]).push({date:dateKey(),type:q.kind,score:q.questions.length-wrong().length,total:q.questions.length})
 save();result()}else{q.i++;save();ask()}}
function wrong(){return L().quiz.questions.filter(a=>!a.ok).map(a=>a.id)}
function result(){let q=L().quiz,n=q.questions.length,bad=wrong().length,t=q.elapsed
 view('result',`<section class="panel stack" style="text-align:center"><div>${shuffle([...Array(stickerCount).keys()]).slice(0,3).map(sticker).join("")}</div><h1 class="jp red">おめでとう！</h1><h2>正解率 ${percent(n-bad,n)}%</h2>
 <p>Đúng ${n-bad}/${n} · Sai ${bad}/${n}</p><p>${L().ids.length} thẻ · ${Math.floor(t/60)} phút ${t%60} giây</p>
 ${bad?btn('Ôn lại '+bad+' từ sai','study(wrong())','primary'):''}${btn('Làm lại bài tập','quiz(L().quiz.kind,L().quiz.len)')}${endBtns()}</section>`)}

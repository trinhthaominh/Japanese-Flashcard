'use strict'
const modes=['Nhận diện Kanji','Nhớ cách đọc','Nhớ nghĩa','Học ngược','Nghe và nhớ']
function voice(){return window.speechSynthesis?.getVoices().find(v=>/^ja(-|$)/i.test(v.lang)&&v.localService)}
function speak(){let v=voice();if(!v)return toast('Thiết bị chưa có giọng đọc tiếng Nhật ngoại tuyến.','error')
 let u=new SpeechSynthesisUtterance(current()[2].replace(/[・/]/g,'、'));u.voice=v;u.lang='ja-JP';u.rate=.88;speechSynthesis.cancel();speechSynthesis.speak(u)}
function updateVoice(){if($('mode'))$('mode').options[4].disabled=!voice()}
if(window.speechSynthesis){speechSynthesis.onvoiceschanged=updateVoice;voice()}
function setup(){setupDraft=null;let d=D()
 view('setup',heading('Tạo bài học mới')+`<section class="panel stack">
 <div class="row" style="align-items:end"><div class="grow">${select('deck','Bộ từ vựng',state.decks.map(d=>d.name),state.active,'state.active=+this.value;save();setup()')}</div>${btn(icon('upload')+'Nhập CSV','importPage()','red','style="flex:none" title="Nhập bộ từ vựng mới"')}</div>
 <div class="grid"><label>Từ số<input type="number" min="1" id="from" placeholder="${parseInt(d.rows[0][0])}" oninput="refresh()"></label>
 <label>Đến số<input type="number" min="1" id="to" placeholder="${+d.rows.at(-1)[0].split('-').at(-1)}" oninput="refresh()"></label></div>
 ${d.rows.some(pair)?select('split','Từ vựng ghép cặp',['Giữ cặp','Tách riêng'],+d.split,'refresh()'):''}
 <div id="pairs"></div><b id="available"></b>
 <div class="actions">${[10,20,30,50,'Tất cả'].map(x=>btn(x,`amount('${x}')`,'size')).join('')}</div>
 <label>Số lượng thẻ<input type="number" id="amount" min="1" value="${Math.min(20,words().length)}" oninput="this.dataset.all='';this.dataset.manual=1;refresh()"></label>
 <div class="grid">${select('order','Cách chọn từ',['Theo thứ tự','Ngẫu nhiên trong phạm vi','Ưu tiên từ chưa nhớ'])}
 ${select('mode','Chế độ học',modes)}</div>
 <small id="voiceMsg">Chế độ nghe cần giọng tiếng Nhật ngoại tuyến trên thiết bị.</small>
 ${check('mix','Xáo trộn thứ tự thẻ')}${check('omit','Loại từ đã thuộc',false,'refresh()')}${check('only','Chỉ học từ đánh dấu',false,'refresh()')}
 <div id="start" class="stack"></div></section>`)
 updateVoice();refresh()}
function amount(x){$('amount').dataset.manual=1;$('amount').dataset.all=x==='Tất cả'?'1':'';if(x!=='Tất cả')$('amount').value=x;refresh()}
// Range boundaries are inclusive. Either number matches a combined card.
function selection(){
 let lo=+$('from').value||1,hi=+$('to').value||Infinity,split=$('split')?.value==='1'
 let within=w=>parseInt(w[0])<=hi&&+w[0].split('-').at(-1)>=lo
 let unresolved=split?D().rows.filter(w=>pair(w)&&within(w)&&!splitRows(D(),w)):[]
 let pool=words(D(),split).filter(w=>within(w)&&(!split||!pair(w))&&(!$('omit').checked||progress(w).grade!==3)&&(!$('only').checked||progress(w).star))
 return {pool,unresolved,split,invalid:lo>hi||!$('from').validity.valid||!$('to').validity.valid}}
function refresh(){
 let {pool,unresolved,invalid}=selection(),n=pool.length,input=$('amount')
 if(!input.dataset.manual)input.value=Math.min(20,n);else if(input.dataset.all)input.value=n
 let count=+input.value
 document.querySelectorAll('.size').forEach(b=>b.classList.toggle('selected',input.dataset.all?b.textContent==='Tất cả':+b.textContent===count))
 $('pairs').innerHTML=unresolved.length?`<div class="warn">${unresolved.length} cặp cần xác nhận trước khi tách. Có thể bỏ qua các cặp này.</div>`+unresolved.map(w=>`<details><summary>${w[0]} · ${esc(w[1])}</summary><div style="white-space:pre-line">${esc(w[3])}</div>${halves(w).map(a=>`<fieldset><legend>${a[0]}</legend>${a.slice(1,4).map((t,i)=>`<label>${fields[i+1]}<input id="part${a[0]}_${i}" value="${esc(i===2?'':t)}"></label>`).join('')}</fieldset>`).join('')}${btn('Lưu cặp này',`editPair('${w[0]}')`)}</details>`).join(''):''
 $('available').textContent=invalid?'Phạm vi không hợp lệ':n+' thẻ khả dụng trong phạm vi'
 let msg=invalid?'Kiểm tra lại số bắt đầu và kết thúc.':!n?'Không có thẻ phù hợp.':count>n?'Tối đa '+n+' thẻ. Hãy chọn “Tất cả”.':count<1||!Number.isInteger(count)?'Nhập số thẻ nguyên dương.':''
 $('start').innerHTML=msg?'<div class="warn">'+msg+'</div>':btn('Bắt đầu học '+count+' thẻ','begin()','primary')+(unresolved.length?'<small>Các cặp chưa xác nhận sẽ được bỏ qua.</small>':'')}
function editPair(id){let parts=halves(D().rows.find(w=>w[0]===id))
 for(let w of parts)for(let i=0;i<3;i++){w[i+1]=$('part'+w[0]+'_'+i).value.trim();if(!w[i+1])return toast('Điền đủ từ, cách đọc và nghĩa cho cả hai thẻ.','error')}
 D().parts[id]=parts;save();refresh();toast('Đã lưu cặp từ')}
function begin(){let {pool,split}=selection(),order=+$('order').value
 if(order===1)pool=shuffle(pool).sort((a,b)=>+!!progress(a).seen- +!!progress(b).seen)
 if(order===2)pool.sort((a,b)=>(progress(a).grade||0)-(progress(b).grade||0))
 D().split=split
 startLesson(pool.map(w=>[state.active,w[0]]),+$('amount').value,+$('mode').value,$('mix').checked,order)}
function quick(type){let refs=queue(type)
 if(!refs.length)return view('empty',heading(type==='due'?'Ôn hôm nay':'Đã đánh dấu')+`<section class="panel stack">${type==='due'?'Chưa có thẻ đến hạn. Hãy đánh giá thẻ để lên lịch ôn.':'Nhấn ngôi sao trên thẻ để lưu từ tại đây.'}${btn('Tạo bài học mới','setup()','primary')}</section>`)
 startLesson(refs,refs.length,0,false,0)}
// A reference is [deck index, original No]. A batch keeps the same order on resume.
function startLesson(refs,size,mode,mix,order){state.lesson={refs,size,mode,mix,order,offset:0};batch()}
function batch(){let l=L(),ids=l.refs.map((_,i)=>i).slice(l.offset,l.offset+l.size)
 if(l.order===1)ids.sort((a,b)=>parseInt(wordAt(a)[0])-parseInt(wordAt(b)[0]))
 l.base=l.mix?shuffle(ids):ids;study(l.base)}

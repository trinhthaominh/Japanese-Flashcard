'use strict'
function settings(){view('settings',heading('Cài đặt')+`<section class="panel stack">${select('theme','Giao diện',['Theo hệ thống','Sáng','Tối'],state.theme,'state.theme=+this.value;save();header()')}
<label>Mục tiêu đánh giá thẻ mỗi ngày<input type="number" min="1" value="${state.goal}" onchange="if(this.value>0&&Number.isSafeInteger(+this.value)){state.goal=+this.value;save()}else this.value=state.goal"></label>
<h3>Dữ liệu trên thiết bị</h3><p class="sub">Hãy sao lưu trước khi chuyển trình duyệt, di chuyển file HTML hoặc xóa dữ liệu duyệt web.</p>
${btn('Xuất bản sao JSON',"download('mimi-'+dateKey()+'.json',JSON.stringify(state))")}${btn('Khôi phục từ JSON',"$('json').click()")}${L()?btn('Kết thúc bài hiện tại',"endLesson()",'red'):''}</section>`)}
async function endLesson(){
 if(!await openDialog({title:'Kết thúc bài hiện tại?',message:'Tiến độ của từng thẻ vẫn được giữ lại.',ok:'Kết thúc'}))return
 state.lesson=null;save();home();toast('Đã kết thúc bài học')}
function download(name,data){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:name.endsWith('csv')?'text/csv':'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('json').onchange=async e=>{let file=e.target.files[0];e.target.value='';if(!file)return
 try{let obj=JSON.parse(await file.text());validateBackup(obj)
 if(await openDialog({title:'Khôi phục dữ liệu?',message:'Dữ liệu hiện tại sẽ được thay bằng bản sao gồm '+obj.decks.length+' bộ từ.',ok:'Khôi phục',danger:true})){state=obj;replaceSample(state);save();home();toast('Đã khôi phục dữ liệu')}}
 catch{toast('Bản sao không hợp lệ hoặc không đúng phiên bản Mimi V4.','error')}}
function validateBackup(s){
 const ok=b=>{if(!b)throw Error()}
 const row=w=>Array.isArray(w)&&w.length>=4&&w.every(t=>typeof t==='string')&&/^\d+(-\d+)?$/.test(w[0])&&w.slice(1,4).every(Boolean)
 ok(s.version===4&&Number.isSafeInteger(s.active)&&s.decks[s.active]&&Number.isSafeInteger(s.goal)&&s.goal>0&&[0,1,2].includes(s.theme)&&Object.values(s.days).every(Number.isSafeInteger))
 ok(!s.history||Array.isArray(s.history)&&s.history.every(r=>r&&Number.isInteger(r.type)&&Number.isInteger(r.total)&&Number.isInteger(r.score)))
 for(let d of s.decks){
 ok(Array.isArray(d.rows)&&typeof d.name==='string'&&d.rows.length&&d.rows.every(row))
 for(let a of Object.values(d.parts))ok(Array.isArray(a)&&a.length===2&&a.every(row))
 for(let p of Object.values(d.progress))ok(p&&typeof p==='object'&&(!p.level||Number.isSafeInteger(p.level)))}
 let l=s.lesson;if(!l)return
 ok(Array.isArray(l.refs)&&Array.isArray(l.ids)&&Array.isArray(l.base)&&l.base.length&&l.offset>=0&&typeof l.rated==='object')
 ok(['quiz','result','card','done'].includes(l.step)&&[0,1,2,3,4].includes(l.mode)&&Number.isSafeInteger(l.size)&&l.size>0&&Number.isSafeInteger(l.offset)&&Number.isSafeInteger(l.index)&&l.ids[l.index]!=null&&l.rated)
 ok(l.refs.every(([i,id],j)=>Number.isInteger(i)&&row(wordAt(j,l,s)))&&l.ids.concat(l.base).every(i=>Number.isInteger(i)&&l.refs[i]))
 if(l.step==='quiz'||l.step==='result'){let q=l.quiz;ok(Array.isArray(q.questions)&&Number.isInteger(q.i)&&q.questions[q.i]&&Number.isSafeInteger(q.start)&&Number.isInteger(q.kind)&&Number.isInteger(q.len)&&q.questions.every(a=>Number.isInteger(a.id)&&l.ids.includes(a.id)&&Number.isInteger(a.k)&&typeof a.answer==='string'&&Array.isArray(a.options)))}
}

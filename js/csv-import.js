'use strict'
// Newlines and doubled quotes inside quoted cells are part of the value.
function parseCSV(text){
 let rows=[],row=[],value='',quoted=false
 const finish=()=>{row.push(value.trim());if(row.some(Boolean))rows.push(row);row=[];value=''}
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
 for(let i=0;i<text.length;i++){let c=text[i]
 if(c==='"'&&quoted&&text[i+1]==='"'){value+='"';i++}
 else if(c==='"'&&(quoted||!value))quoted=!quoted
 else if(!quoted&&c===','){row.push(value.trim());value=''}
 else if(!quoted&&c==='\n')finish()
 else value+=c}
 if(quoted)throw Error('Dấu ngoặc kép chưa đóng.')
 finish();return rows}
let setupDraft
function restoreSetup(){
 if(!setupDraft)return setup()
 view('setup','')
 app.replaceChildren(...setupDraft.nodes)
 window.scrollTo(0,setupDraft.scroll)
 setupDraft=null
 updateVoice()
}
function importPage(){
 setupDraft=page==='setup'?{nodes:[...app.childNodes],scroll:window.scrollY}:null
 view('book',heading('Nhập từ vựng',setupDraft?'restoreSetup()':'home()')+`<div class="panel stack"><div class="drop" id="drop">${icon('upload')}<b>Kéo thả file CSV vào đây</b>${btn('Chọn file CSV',"$('csv').click()",'primary')}</div>
 <p class="sub">File UTF-8, phân cách bằng dấu phẩy. Dòng đầu là tên cột. Dữ liệu chỉ được đọc trên thiết bị này.</p>
 ${btn('Tải CSV mẫu','downloadTemplate()','flat red')}</div><div id="preview" class="stack"></div>`)
 $('drop').ondragover=e=>e.preventDefault();$('drop').ondrop=e=>{e.preventDefault();readCsv(e.dataTransfer.files[0])}}
function downloadTemplate(){
 let cell=t=>/[",\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t
 download('mimi.csv','\uFEFF'+[fields,...defaultRows.slice(0,10)].map(w=>w.map(cell).join(',')).join('\n'))}
$('csv').onchange=e=>{readCsv(e.target.files[0]);e.target.value=''}
async function readCsv(file){if(!file)return
 try{let [headers,...rows]=parseCSV(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()))
 if(!rows.length)throw Error('Cần một dòng tiêu đề và dữ liệu.')
 pending={headers,rows}
 $('preview').innerHTML=`<label>Tên bộ từ<input id="name" value="${esc(file.name.replace(/\.csv$/i,''))}"></label><h3>Ghép cột dữ liệu</h3><div class="grid">${fields.map((k,i)=>select('col'+i,['Số thứ tự','Từ vựng *','Cách đọc *','Nghĩa *','Ví dụ','Liên quan','Đồng nghĩa','Trái nghĩa','Cụm từ'][i],[i?'Bỏ qua':'Tự đánh số',...headers],headers.findIndex(x=>x.toLowerCase()===k.toLowerCase())+1,'preview()')).join('')}</div><div id="report" class="stack"></div>`;preview()}
 catch(e){if($('preview'))$('preview').textContent='Không đọc được CSV. '+e.message}}
function analyze(rows,map){
 let seen=new Set(),valid=[],errors=[],duplicates=[],pairs=0
 rows.forEach((row,i)=>{let w=map.map(j=>row[j]||'')
 if(!w[0])w[0]=String(i+1)
 w[0]=w[0].replace(/\s*[-–〜~]\s*/g,'-')
 let [a,b=a]=w[0].split('-').map(Number)
 if(!/^\d+(?:-\d+)?$/.test(w[0])||!Number.isSafeInteger(b)||a<1||(pair(w)&&b!==a+1)||!w.slice(1,4).every(Boolean)){errors.push(i+2);return}
 if(seen.has(a)||seen.has(b)){duplicates.push(w[0]);return}
 seen.add(a);seen.add(b);if(pair(w))pairs++;valid.push(w)})
 return {valid:valid.sort((a,b)=>parseInt(a[0])-parseInt(b[0])),errors,duplicates,pairs}}
function preview(){let map=fields.map((_,i)=>+$('col'+i).value-1),used=map.filter(j=>j>=0)
 let {valid,errors,duplicates,pairs}=analyze(pending.rows,map);pending.valid=valid
 $('report').innerHTML=new Set(used).size!==used.length||map.slice(1,4).includes(-1)?'<div class="warn">Chọn đủ 3 cột bắt buộc và không dùng lại một cột.</div>':`<b>${valid.length} hợp lệ · ${errors.length} lỗi · ${duplicates.length} trùng số · ${pairs} cặp</b>
 ${errors.length||duplicates.length?`<details><summary class="red">Các dòng sẽ bỏ qua</summary>Dòng lỗi (tính theo bản ghi) ${errors.join(', ')}<br>No trùng ${duplicates.join(', ')}</details>`:''}
 <div class="scroll"><table><tr>${fields.map(t=>'<th>'+t+'</th>').join('')}</tr>${valid.slice(0,5).map(w=>'<tr>'+w.map(t=>'<td>'+esc(t)+'</td>').join('')+'</tr>').join('')}</table></div>${valid.length?btn('Lưu '+valid.length+' thẻ','commitCsv()','primary'):''}`}
function commitCsv(){let name=$('name').value.trim();if(!name)return toast('Nhập tên bộ từ.','error')
 state.decks.push({...deck(name,pending.valid),custom:true});pending=null;state.active=state.decks.length-1;save();setup();toast('Đã lưu bộ từ “'+name+'”')}



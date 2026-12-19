'use strict';
/* ===== app.js ===== */
'use strict'
const $ = s=>document.querySelector(s)
const main=$('main'), key='quizpro.study.v2'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>s.normalize().trim().toLowerCase().replace(/\s+/g,' ').replace(/[’‘]/g,"'").replace(/[‑‐]/g,'-')
const fold=s=>norm(s).normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
const paths={
 book:'M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21',
 pause:'M8 5v14M16 5v14',skip:'M5 5l10 7-10 7V5M19 5v14',
 bolt:'M14 2L4 14h7l-1 8 10-12h-7l1-8Z',
 shuffle:'M3 6h3c5 0 6 12 11 12h4m-3-3 3 3-3 3M3 18h3c2 0 3-1 4-3m4-6c1-2 2-3 4-3h3m-3-3 3 3-3 3',
 palette:'M12 3a9 9 0 1 0 0 18c2 0 2-2 1-3-1-2 0-3 2-3h3q4 0 3-5Q19 3 12 3ZM7 10h.1M10 7h.1M15 7h.1M17 11h.1',

 home:'M3 5Q8 3 12 6Q16 3 21 5V20Q16 18 12 21Q8 18 3 20Z M12 6V21',
 wrong:'M5 4Q5 2 7 2H17Q19 2 19 4V22L12 17L5 22Z M12 6V10 M12 13v.2',
 history:'M3 11A9 9 0 1 1 5 18 M3 5V11H9 M12 7V12L16 14',
 moon:'M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15Z',
 sun:'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0 M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1',
 find:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0 M15 15l6 6',
 arrow:'M3 12H21M14 5l7 7-7 7',
 sound:'M3 9h4l5-5v16l-5-5H3Z M16 8q4 4 0 8M19 5q7 7 0 14'
}
const icon=k=>`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
const btn=(go,label,cls='')=>`<button type="button" class="${cls}" data-go="${go}">${label}</button>`
const bank={}, lessons={}, groups=[]
if(typeof registerWords==="function")registerWords()
for(const t of RAW_DATA){
 const ids=[]
 t.questions.forEach(({q,a},i)=>{
   const answers=a.map(x=>x.trim()).filter(Boolean)
   if(!q.trim()||!answers.length)return
   const id=t.questions[i].customId||t.id+'_'+i
   bank[id]={q:q.trim(),a:answers,lesson:t.id,customIPA:t.questions[i].customIPA}
   ids.push(id)
 })
 if(!ids.length)continue
 const [,num,title,p]=t.title.match(/^Topic\s*(\d*)\s*:\s*(.*?)(?: part (\S+))?$/i)
 const name=title.replace('Appearrance','Appearance').replace('Từ vựng lập trình game (','').replace(/\)$/,'').replace(/^(.*\(.*)$/,'$1)')
 const cat=num?(/Letter /.test(name)?'A–Z':'Chủ đề'):/Unity|tên biến|lập trình/.test(title)?'Lập trình':'Bổ trợ'
 let g=groups.find(x=>x.name===name&&x.cat===cat)
 if(!g)groups.push(g={name,cat,n:+num,parts:[],image:t.image})
 const label=name+(p?' · Part '+p:'')
 lessons[t.id]={id:t.id,label,p,ids,search:fold([t.title,name,p?'part '+p:'',...ids.map(id=>[bank[id].q,...bank[id].a].join(' '))].join(' | '))}
 g.parts.push(lessons[t.id])
}
groups.sort((a,b)=>(a.n||100)-(b.n||100))
for(const g of groups)g.parts.sort((a,b)=>a.p-b.p)
// Phân biệt những câu có cùng nghĩa tiếng Việt nhưng khác từ đích.
const prompts=new Map()
for(const item of Object.values(bank)){
 const key=norm(item.q)
 if(!prompts.has(key))prompts.set(key,new Set())
 prompts.get(key).add(norm(item.a[0]))
}
function hint(item){
 const options=prompts.get(norm(item.q))
 if(options.size<2)return ''
 const target=norm(item.a[0])
 let n=1
 while(n<target.length-1&&[...options].some(other=>other!==target&&other.length===target.length&&other.startsWith(target.slice(0,n))))n++
 return '<p class="hint">Gợi ý cho nghĩa trùng · '+esc(target.slice(0,n))+'… ('+target.length+' ký tự)</p>'
}
addChinese()
bank['cn-t210_2'].han=['黑','黒']
bank['cn-t171_4'].han=['高速公路']
bank['cn-t171_4'].a=['cao tốc công lộ']
if(typeof PIN!=='undefined')PIN['cn-t171_4']='gāosù gōnglù'
if(typeof ZH_BY_ID!=='undefined'){
 ZH_BY_ID['cn-t171_4']='高速公路'
 ZH_BY_ID['cn-t210_2'] ||= '黒'
 ZH_AUDIO['高速公路']='highway';ZH_AUDIO['黑']=ZH_AUDIO['黒']
}
let state={done:{},wrong:{},drafts:{},history:[],shuffle:true}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
lang=state.lang||"all"
let writeTimer
function save(){
 clearTimeout(writeTimer)
 try{localStorage.setItem(key,JSON.stringify(state))}
 catch{$('#warning').textContent='Trình duyệt không lưu được tiến độ. Hãy giữ tab này mở.'}
}
let view='home',category='Tất cả',query='',session,report,position=0
const errors=()=>Object.keys(state.wrong).filter(id=>bank[id])
const total=()=>Object.keys(state.done).filter(id=>lessons[id]).length
const drafts=()=>Object.values(state.drafts).filter(r=>r.ids.every(id=>bank[id])).sort((a,b)=>b.time-a.time)
function header(){
 document.body.dataset.view=view
 palette()
 $('#theme').innerHTML=icon('palette')
 $('nav').innerHTML=Object.entries({home:'Thư viện',book:'Từ vựng',wrong:'Từ sai',history:'Lịch sử'}).map(([k,v])=>btn(k,icon(k)+v+(k==='wrong'&&errors().length?`<b>${errors().length}</b>`:''),view===k?'active':'')).join('')
}
function show(page){
 stopPlayback()
 if(view==='quiz'&&page!=='quiz')save()
 document.body.classList.remove("writing")
 clearInkPreviews()
 view=page
 header()
 window.scrollTo(0,0)
 if(page==='home')home()
 if(page==='book')dictionary()
 if(page==='wrong')wrong()
 if(page==='history')historyPage()
 if(page==='quiz')quiz()
 if(page==='result')result()
}
let searchTimer
function home(){
 main.innerHTML=`${langMenu()}${homePanel()}
 <div class="toolbar" id="library"><h2>Thư viện bài học</h2>
 <label class="finder">${icon('find')}<input id="search" type="search" autocomplete="off" placeholder="Tìm từ, nghĩa, T2 P3 hoặc HSK1 P2…" aria-label="Tìm bài học" value="${esc(query)}"><kbd>/</kbd></label>
 ${btn('random',icon('bolt')+'Ôn nhanh 10 từ','primary')}</div>
 <div class="line filters"></div><div id="hits" aria-live="polite"></div><div id="suggestions"></div><div class="grid"></div><div class="pages" aria-label="Chọn trang"></div>`
 $('#search').oninput=e=>{query=e.target.value;page=1
 clearTimeout(searchTimer)
 searchTimer=setTimeout(()=>{if(view==='home')cards()},130)}
 cards()
}
function cards(){
 clearTimeout(searchTimer)
 const cats=['Tất cả',...new Set(groups.filter(languageFits).map(g=>g.cat)),'★ Yêu thích','Đang học','Đã xong']
 $('.filters').innerHTML=cats.map(c=>btn('cat:'+c,c,c===category?'selected':'')).join('')+
 btn('shuffle',icon('shuffle')+'Trộn câu '+(state.shuffle?'· Bật':'· Tắt'),'toggle')
 const q=fold(query).replace(/^topic 0+(?=[1-9])/,'topic ')
 let count=0
 const tiles=groups.map((g,i)=>{
 if(!languageFits(g))return ''
 const parts=g.parts.filter(l=>(category==='Tất cả'||category===g.cat||category==='★ Yêu thích'&&favorite(g)||category==='Đang học'&&state.drafts[l.id]||category==='Đã xong'&&state.done[l.id])&&matches(g,l,q))
 if(!parts.length)return ''
 count+=parts.length
 return ()=>{
 const done=g.parts.filter(l=>state.done[l.id]).length
 const tag=g.zh?'中文':g.n?'Topic '+String(g.n).padStart(2,'0'):g.cat
 return `<article style="--stagger:${i%3*55}ms" class="lesson ${g.zh?'cnCard':''}">
 <button class="star" data-go="star:${i}" aria-label="Yêu thích ${esc(g.name)}" aria-pressed="${favorite(g)}">${favorite(g)?'★':'☆'}</button>
 <button class="cover" data-go="zoom:${i}" aria-label="Xem ảnh ${esc(g.name)}"><img data-cover="${i}" alt="${esc(tag+' · '+g.name)}" loading="${i<3?'eager':'lazy'}" decoding="async" referrerpolicy="no-referrer"><span hidden>${esc(g.name)}<br><small>Ảnh chưa tải được · Thử lại</small></span></button>
 <div class="caption"><small>${tag}</small><h3>${esc(g.name)}</h3></div>
 <div class="parts">${parts.slice(0,5).map(partButton).join('')}</div>
 ${g.zh&&g.parts.length>5?btn('parts:'+i,'Xem tất cả '+g.parts.length+' Part <span>⌄</span>','allParts'):''}<div class="line meta">${g.parts.reduce((n,l)=>n+l.ids.length,0)} câu <progress value="${done}" max="${g.parts.length}"></progress> ${done}/${g.parts.length} bài</div></article>`
 }
 }).filter(Boolean)
 $('.grid').innerHTML=paginate(tiles).map(render=>render()).join('')||`<article class="empty">Chưa có bài phù hợp. ${btn('clear','Xem tất cả','soft')}</article>`
 const first=document.querySelector('.parts button')
 $('#hits').innerHTML=q||category!=='Tất cả'?`<span>${count} bài phù hợp${q&&first?' · Enter để mở '+esc(lessons[first.dataset.go.split(':')[1]].label):''}</span>${btn('clear','Xóa bộ lọc ×')}`:''
 suggest(q)
 document.querySelectorAll('[data-cover]').forEach(el=>loadPhoto(el,groups[el.dataset.cover].image))
}
function loadPhoto(el,url){
 const local=PHOTOS[url]
 let retried=false
 el.onerror=()=>{
   if(local&&!retried){retried=true;el.src=url;return}
   el.hidden=true
   el.nextElementSibling.hidden=false
 }
 if(local&&el.hasAttribute('data-cover')){
  const fallback=el.onerror
  el.onerror=()=>{el.onerror=fallback;el.src=local}
  el.src=local.replace('photos/','thumb/').replace(/\.[^.]+$/,'.webp')
 }else el.src=local||url
}
function previewPhoto(g){
 const modal=document.createElement('dialog')
 modal.innerHTML=`<div class="line between"><strong>${esc(g.name)}</strong><button aria-label="Đóng ảnh">Đóng ×</button></div><img alt="${esc(g.name)}" referrerpolicy="no-referrer"><p hidden>Chưa tải được ảnh. Hãy kiểm tra kết nối mạng hoặc đường dẫn gốc.</p>`
 document.body.append(modal)
 modal.onclose=()=>modal.remove()
 modal.onclick=()=>modal.close()
 loadPhoto(modal.querySelector('img'),g.image)
 modal.showModal()

}

function shuffle(ids){
 const arr=[...ids]
 for(let i=arr.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[arr[i],arr[j]]=[arr[j],arr[i]]
 }
 return arr
}
function start(k,ids,label){
 if(view==='home')position=scrollY
 const l=lessons[k]
 session=state.drafts[k]
 if(!session){
  ids=ids||l?.ids
  if(!ids?.length)return
  session={key:k,label:label||l.label,ids:state.shuffle?shuffle(ids):[...ids],rows:[],text:''}
 }
 initRound(session)
 persist()
 show('quiz')
}
function persist(){
 session.time=Date.now()
 state.drafts[session.key]=session
 save()
}
function checkOrNext(){
 if(!canAnswer())return
 const input=$('#answer-field')
 const value=$('#han-field')?readCN():input.value
 if(typeof value==='string'?value.trim():value.hv.trim()||value.hz.trim())answer(value)
 else{
   $('#answer-note').textContent='Nhập đáp án hoặc chọn Bỏ qua để xem đáp án.'
   input.focus()
 }
}
const listen=id=>`<button aria-label="Nghe lại" type="button" data-go="listen:${id}">${icon('sound')}</button>`
let shelf='en'
const isCN=id=>Boolean(bank[id]?.han||String(id).startsWith('cn-'))
const inShelf=(id,code=shelf)=>isCN(id)===(code==='zh')
const shelfTitle=code=>code==='zh'?'Tiếng Trung':'Tiếng Anh'
const shelfErrors=code=>errors().filter(id=>inShelf(id,code))
const hasLanguage=(r,c)=>r.ids?.some(id=>inShelf(id,c))
function splitTabs(counter){
 return `<div class="splitLang" role="group" aria-label="Ngôn ngữ">${['en','zh'].map(code=>`<button type="button" data-go="shelf:${code}" aria-pressed="${shelf===code}"><em>${code==='en'?'Aa':'汉'}</em><span>${shelfTitle(code)}</span><b>${counter(code)}</b></button>`).join('')}</div>`
}
function ipaFor(item,word){
 const ipa=item.customIPA || (word==='graduate'&&item.q.trim().toLowerCase()==='tốt nghiệp'?'ˈɡɹædʒueɪt':IPA[word])
 return ipa?`<div class="pron ipa"><b lang="en-US">/${esc(ipa)}/</b></div>`:''
}
function readout(id){
 const rad=RADICALS[id]
 if(!rad)return PIN[id]?`<div class="pron">${esc(PIN[id])}</div>`:''
 const [base,py,name,namePy]=rad
 return `<div class="radRead"><div class="pron"><span>Âm gốc</span><b lang="zh">${base}</b> ${py}</div>${name?`<button data-go="radname:${id}" aria-label="Nghe tên bộ ${name}">${icon('sound')} Tên bộ · ${name} <strong>${namePy}</strong></button>`:''}</div>`
}

if(typeof window.addEventListener==='function')window.addEventListener('pagehide',()=>{if(view==='quiz'){save();stopPlayback()}})
window.addEventListener('pageshow',e=>{if(e.persisted&&view==='quiz')quiz()})
document.addEventListener('keydown',e=>{
 if(document.querySelector('#inkLog')?.open||document.querySelector('#inkDialog')?.open||e.isComposing||e.keyCode===229||$('#settings').open)return
 if(view==='quiz'&&session.feedback&&e.key==='Enter'&&e.target===document.body){e.preventDefault();if(!e.repeat)advance();return}
 if(e.key==='Enter'&&e.repeat){e.preventDefault();return}
 if(view==='quiz'&&e.key==='Enter'&&e.target.id==='answer-field'&&$('#han-field')){e.preventDefault();$('#han-field').focus();return}
 if(view==='quiz'&&e.key==='Enter'&&(e.target.id==='han-field'||e.target.id==='answer-field'||e.target.id==='submit'||e.target===document.body)){
   e.preventDefault()
   checkOrNext()
   return
 }
 if(view==='home'&&e.target.id==='search'){
   if(e.key==='Enter'&&query.trim()){e.preventDefault();cards();document.querySelector('.parts button')?.click()}
   if(e.key==='Escape'){e.preventDefault();query='';e.target.value='';cards()}
 }
 if(view==='home'&&e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();$('#search').focus()}
 if(view==='quiz'&&e.key==='Escape')leave()
})
function leave(){show('home');window.scrollTo(0,position)}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]')
 if(!b||!b.isConnected)return
 e.preventDefault()
 const [go,k]=b.dataset.go.split(':')
 if(go==='inkLog')InkLog.open()
 if(go==='book')show('book')
 if(go==='strokes'||go==='write')drawWord(k,go==='write')
 if(go==='zoom')previewPhoto(groups[+k])
 if(view==='quiz'&&session?.feedback&&(go==='theme'||go==='tunes')){
  const active=session
  stopPlayback()
  $('#auto').textContent='Tạm dừng chuyển câu'
  $('#settings').addEventListener('close',()=>{
   if(view==='quiz'&&session===active&&session.feedback)scheduleNext(3000,'Tiếp tục')
  },{once:true})
 }
 settingsClick(go,k)
 if(go==='openen'||go==='openzh'){shelf=go.slice(4);show(k)}
 if(go==='shelf'){stopPlayback();shelf=k;view==='wrong'?wrong():historyPage()}
 if(go==='radname'){
  const w='name_'+k
  if(view==='quiz'&&session.feedback)autoFeedback(w,session.feedback==='good',true,k)
  else speak(w)
 }
 if(go==='lang')changeLanguage(k)
 if(go==='page'){page=Number(k);cards();$('#library').scrollIntoView()}
 if(go==='shuffle'){state.shuffle=!state.shuffle;save();cards()}
 if(go==='star')toggleStar(+k)
 if(go==='filter'||go==='inspect'){if(go==='inspect')$('#reviewSearch').value='';showRows(k);if(go==='inspect')$('#reviewList').scrollIntoView({block:'start'})}
 if(go==='cat'){page=1;category=k;if(b.closest('.quick')){query='';$('#search').value=''}cards();if(b.closest('.quick'))$('#library').scrollIntoView()}
 if(go==='clear'){page=1;query='';category='Tất cả';$('#search').value='';cards();$('#search').focus()}
 if(go==='parts')openParts(groups[+k])
 if(go==='start'){$('#settings').close();start(k)}
 if(go==='random')start('quick-'+lang,shuffle(groups.filter(languageFits).flatMap(g=>g.parts.flatMap(l=>l.ids))).slice(0,10),'Ôn nhanh · '+({en:'Tiếng Anh',zh:'Tiếng Trung',all:'Anh & Trung'})[lang])
 if(go==='box')pickBox(Number(k))
 if(go==='check')checkOrNext()
 if(go==='skip'&&view==='quiz'&&!session.feedback)answer('')
 if(go==='report'){report=state.history[+k];show('result')}
 if(go==='retry')start('retry'+Date.now(),report.rows.filter(r=>!r.ok&&!r.fixed).map(r=>r.id),'Ôn câu sai')
 if(go==='again'){
   let id=report.key
   if(state.drafts[id]&&!confirm('Bài này đang làm dở. Bắt đầu lại từ đầu?'))return
   delete state.drafts[id]
   start(id,lessons[id]?.ids||report.ids,report.label)
 }
 if(go==='slow'&&view==='quiz'&&session.feedback)autoFeedback(solutionWord(bank[k],session.text),session.feedback==='good',true,k,slowRate())
 if(go==='listen'){
   if(view==='quiz'&&session.feedback)autoFeedback(solutionWord(bank[k],session.text),session.feedback==='good',true,k)
   else speak(bank[k].han?.[0]||bank[k].a[0],null,k)
 }
 if(go==='leave')leave()
 if(go==='history'||go==='wrong'){
  const has=c=>go==='wrong'?shelfErrors(c).length:[...drafts(),...state.history].some(r=>hasLanguage(r,c))
  shelf=lang!=='all'?lang:(!has('en')&&has('zh')?'zh':'en')
 }
 if(['home','history','wrong'].includes(go))show(go)
})

function partButton(l){
 const draft=state.drafts[l.id],score=state.done[l.id]
 return `<button data-go="start:${l.id}" class="${draft?'busy':score?'done':''}" aria-label="${esc(l.label)}${draft?', đang học':score?', đã xong':''}" title="${esc(l.label)} • ${l.ids.length} câu${score?' • Cao nhất '+score.pct+'%':''}">${l.p?'<span class="partStatus" aria-hidden="true"></span>':''}${l.p?'Part '+String(l.p).replace(/ \(lần (\d)\)/,'·$1'):draft?'Tiếp tục':'Vào học'}</button>`
 }
function openParts(g){
 const d=$('#settings')
 d.innerHTML=`<div class="panelTop"><h2>${esc(g.name)}</h2>${btn('close','Đóng ×')}</div>
 <p>Chọn một trong ${g.parts.length} Part · ${g.parts.filter(l=>state.done[l.id]).length} đã hoàn thành</p>
 <div class="parts partGrid">${g.parts.map(l=>(g.name==='HSK6'&&l.p==='28'?'<button disabled>Part 27<br>Chưa có dữ liệu</button>':'')+partButton(l)).join('')}</div>`
 d.showModal()
 d.scrollTop=0
}

musicSetup()
show('home')
;

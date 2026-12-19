'use strict';
/* ===== cards.js ===== */
'use strict'
let glyphNo=0, tracker
function clearInkPreviews(){
 tracker?.disconnect()
 tracker=null
}
function inkPreview(i,quiz=false){
 if(Array.from(HANZI[i]).some(c=>!GLYPHS[c]))return '<small>Chưa có đủ dữ liệu nét viết</small>'
 const n=Array.from(HANZI[i]).length
 return `<div class="inkLine${quiz?' inQuiz':''}"><button class="inkStrip" data-go="strokes:${i}" aria-label="Xem nét và tập viết ${esc(HANZI[i])}" style="--cells:${n}">${Array.from(HANZI[i],c=>`<span class="miniGlyph" data-ink="${c}">${c}</span>`).join('')}</button>${quiz?`<button type="button" class="writeNow" data-go="write:${i}" aria-label="Tập viết ${esc(HANZI[i])}"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4M13 21h9"/></svg>Tập viết</button>`:''}</div>`
}
async function runGlyph(el){
 const c=el.dataset.ink,version=++glyphNo
 el.dataset.epoch=version
 try{
 const data=(await loadPack(GLYPHS[c]))[c]
 if(!el.isConnected||el.dataset.epoch!=version||el.closest('.flipped'))return
 const {strokes,medians}=data,count=strokes.length
 const quick=el.closest('.inQuiz'),duration=quick?Math.min(1500,count*220):Math.max(1650,count*370)
 const step=duration/count
 const svg=strokes.map((d,j)=>{
  const line=medians[j],a=line[0],b=line[1]||a,len=Math.hypot(b[0]-a[0],b[1]-a[1])||1
  const ext=[a[0]+(a[0]-b[0])*100/len,a[1]+(a[1]-b[1])*100/len]
  const id='g'+version+'s'+j
  return `<path d="${d}" fill="#dedee6"/><clipPath id="${id}"><path d="${d}"/></clipPath><path clip-path="url(#${id})" d="M${[ext,...line].join(' L')}" pathLength="1" stroke="#24212f" stroke-linecap="round" stroke-linejoin="round" stroke-width="205" fill="none" stroke-dasharray="1.1 1.1"/>`
 }).join('')
 el.innerHTML=`<svg aria-hidden="true" viewBox="-20 -144 1064 1064"><g transform="translate(0 768) scale(1 -1)">${svg}</g></svg>`
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 el.querySelectorAll('path[clip-path]').forEach((p,j)=>p.animate([
 {strokeDashoffset:1.1,stroke:'#f3454d'},{strokeDashoffset:0,stroke:'#f3454d',offset:.84},{strokeDashoffset:0,stroke:'#24212f'}
 ],{duration:step,delay:j*step,fill:'backwards'}))
 }catch{if(el.isConnected)el.textContent=c}
}
function observeInk(){
 const tiles=main.querySelectorAll('.inkStrip')
 if(!tiles.length)return
 tracker=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting&&!e.target.closest('.flipped')){
   tracker?.unobserve(e.target)
   e.target.querySelectorAll('.miniGlyph').forEach(runGlyph)
  }
 },{threshold:.5})
 tiles.forEach(el=>tracker.observe(el))
}
function marked(sentence,word,zh){
 const variants=word.split(/[|,，]/).map(s=>s.trim()).filter(Boolean).sort((a,b)=>b.length-a.length)
 const lower=sentence.toLowerCase()
 for(const variant of variants){
  let n=lower.indexOf(variant.toLowerCase())
  while(n>=0){
   let end=n+variant.length
   if(zh||(!/[a-z]/i.test(sentence[n-1]||'')&&!/[a-z]/i.test(sentence[end]||''))){
    return esc(sentence.slice(0,n))+'<strong>'+esc(sentence.slice(n,end))+'</strong>'+esc(sentence.slice(end))
   }
   n=lower.indexOf(variant.toLowerCase(),n+1)
  }
 }
 return esc(sentence)
}
function flashCard(i){
 const [w,p,ex,vi,,tag]=ENTRIES[i],item=bank[i],zh=!!item.han
 const meaning=item.lesson==='t310'?item.a[0]:item.q.split('\n')[0].replace('❓','')
 const note=esc(lessons[item.lesson].label)
 const type=`<span class="wordClass">${esc(tag)}</span>`
 const phon=!p?"":`<span class="transcription">${zh?esc(p):'/'+esc(p)+'/'}</span>`
 return `<article class="flash${zh?' hanCard':''}" data-id="${i}" aria-label="${note}">
 <div class="turntable">
 <section class="face recto">
 <div class="faceHead"><small>${note}</small><span class="cardNo">${String(lessons[item.lesson].ids.indexOf(i)+1).padStart(2,'0')}</span></div>
 <div class="wordCore"><button class="tapTerm" type="button" title="Nghe phát âm" aria-label="Nghe ${esc(w)}" data-go="listen:${i}"><strong lang="${zh?'zh':'en'}">${esc(w)}</strong></button>${zh?phon+type:type+phon}${!zh&&unavailable(item.a[0])?'<small class="noOriginal">Chưa có bản Ôn Luyện</small>':''}</div>
 ${zh?inkPreview(i):''}
 </section>
 <section class="face verso" inert aria-hidden="true">
 <div class="sense">${zh?'<strong>'+esc(item.a.join(' / '))+'</strong><span>'+esc(meaning)+'</span>':'<strong>'+esc(meaning)+'</strong>'}</div>
 <button type="button" class="sample" ${ENTRIES[i][4]?'data-ex="'+i+'"':'disabled'} title="Nghe câu ví dụ" lang="${zh?'zh':'en'}"><span>${marked(ex,w,zh)}</span></button>
 <span class="sampleVN">${esc(vi)}</span>
 </section></div>
 <button type="button" class="turnCard" aria-pressed="false" aria-label="Lật thẻ ${esc(w)}"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 4v6h-6M4 20v-6h6M5 9a8 8 0 0 1 14-2l1 3M4 14l1 3a8 8 0 0 0 14-2"/></svg>Turn</button>
 </article>`
}
function bindCards(){
 const box=$('#entries')
 box.onclick=e=>{
  const card=e.target.closest('.flash')
  if(!card)return
  if(!e.target.closest('.turnCard'))return
  stopPlayback()
  const back=card.classList.toggle('flipped')
  card.querySelector('.turnCard').setAttribute('aria-pressed',back)
  for(const side of card.querySelectorAll('.face')){
   side.inert=side.classList.contains('recto')===back
   side.setAttribute('aria-hidden',String(side.inert))
  }
 }
 observeInk()
}
;
/* ===== book.js ===== */
'use strict'
const pendingPacks=new Map(), packCache=new Map()
function provide(k,data){
 packCache.set(k,data)
 if(packCache.size>6)packCache.delete(packCache.keys().next().value)
}
function loadPack(k){
 if(packCache.has(k))return Promise.resolve(packCache.get(k))
 if(pendingPacks.has(k))return pendingPacks.get(k)
 const task=new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  tag.src=k==='entries'?'assets/data/entries.js':(k.startsWith('h')?'assets/strokes/':'assets/audio/')+k+'.js'
  tag.onload=tag.onerror=()=>{
   tag.remove();pendingPacks.delete(k)
   const obj=k==='entries'?window.ENTRIES:packCache.get(k)
   if(k==='entries'&&obj)Object.assign(obj,customEntries)
   obj?resolve(obj):reject(Error('Gói chưa tải được'))
  }
  document.head.append(tag)
 })
 pendingPacks.set(k,task)
 return task
}
const lexMemory={},lexFold={}
let dictCat='',shelfLang='en',dictGroup='',dictLesson='',dictPage=0,dictText='',dictTimer,dictIndex
async function dictionary(){
 main.innerHTML='<p>Đang mở sổ từ vựng…</p>'
 try{
 const data=window.ENTRIES||await loadPack('entries')
 if(view!=='book')return
 dictIndex??=Object.fromEntries(Object.entries(data).map(([i,r])=>[i,fold([r[0],r[1],bank[i].q,...bank[i].a].join(' '))]))
 const zh=shelfLang==='zh'
 const cats=zh?['HSK','Bộ thủ']:['Chủ đề','Bổ trợ','Lập trình']
 const categoryName=c=>c==='Chủ đề'?'30 Topic':c
 const groupName=g=>g.cat==='Chủ đề'?'Topic '+g.n+' · '+g.name:g.name
 const choice=(v,name,current)=>`<button data-choice="${esc(v)}" aria-pressed="${v===current}">${esc(name)}</button>`
 main.innerHTML=`<section class="lex library18">
 <div class="lexPanel">
 <button class="lexMini" aria-expanded="false" aria-controls="lexControls" hidden>${icon('book')}<span><small></small><strong></strong></span><b>Đổi bài <i></i></b></button>
 <div id="lexControls">
 <div class="lexBanner">${landscape()}<h1><i>${icon('book')}</i>Sổ từ vựng</h1><button class="lexFold" aria-expanded="true" aria-controls="lexControls">Thu gọn <i></i></button>
 <div class="langSwitch" role="group" aria-label="Chọn ngôn ngữ"><button data-dict="en" aria-pressed="${!zh}"><em>Aa</em>Tiếng Anh</button><button data-dict="zh" aria-pressed="${zh}"><em>汉</em>Tiếng Trung</button></div></div>
 <div class="lexTools">
 <div class="lexCats" role="group" aria-label="Danh mục"></div>
 <div class="lexQuery"><label>${icon('find')}<input type="search" id="findWord" value="${esc(dictText)}" placeholder="${zh?'Tìm chữ Hán, phiên âm, Hán Việt…':'Tìm từ tiếng Anh, phiên âm, nghĩa…'}" aria-label="Tìm từ vựng"></label>
 <button id="groupSelect" aria-haspopup="dialog"><span class="gridIcon" aria-hidden="true"></span><strong></strong><i></i></button></div>
 <div id="partSelect"></div>
 <div class="lexPrefs">
 ${zh?'':`<label class="voiceChoice">${icon('sound')}<select id="enVoice" aria-label="Giọng đọc từ" title="Giọng đọc từ · Câu ví dụ dùng giọng riêng"><option value="original">Ôn Luyện</option><option value="amy" ${state.englishAmy?'selected':''}>Amy · Nữ Mỹ</option></select></label>`}
 <label class="viSwitch"><input type="checkbox" id="showVi"><i></i>Bản dịch</label>
 <button id="clearLex">↺ Đặt lại</button></div>
 ${zh?'':'<div class="sourceNote"></div>'}</div></div>
 </div><div class="dictMeta"></div><div id="entries"></div><div class="dictPager"></div>
 <dialog id="lexPicker" aria-labelledby="pickTitle"><div class="pickHead"><h2 id="pickTitle"></h2><button aria-label="Đóng">×</button></div>
 <label>${icon('find')}<input type="search" id="findGroup" aria-label="Tìm bài"></label>
 <div class="pickItems"></div></dialog></section>`
 const mini=$('.lexMini'),controls=$('#lexControls'),foldButton=$('.lexFold')
 function setFold(closed,manual=false){
  lexFold[shelfLang]=closed
  const g=groups[dictGroup],l=lessons[dictLesson]
  const name=g?groupName(g):dictCat?categoryName(dictCat):'Tất cả bài học'
  const part=l?'Part '+l.p:g?.parts.length>1?'Tất cả Part':''
  mini.querySelector('small').textContent=[zh?'Tiếng Trung':'Tiếng Anh',part,dictText.trim()?'“'+dictText.trim()+'”':''].filter(Boolean).join(' · ')
  mini.querySelector('strong').textContent=name
  mini.title=name+' · '+(closed?'Mở bộ lọc':'Thu gọn')
  const switcher=$('.langSwitch')
  if(closed)mini.after(switcher)
  else $('.lexBanner').append(switcher)
  controls.hidden=closed;mini.hidden=!closed
  if(manual){
   const target=closed?mini:foldButton
   target.focus({preventScroll:true})
   if($('.lexPanel').getBoundingClientRect().top<0)$('.lexPanel').scrollIntoView({block:'start'})
  }
 }
 foldButton.onclick=()=>setFold(true,true)
 mini.onclick=()=>setFold(false,true)
 const group=$('#groupSelect'),part=$('#partSelect'),vi=$('#showVi'),search=$('#findWord'),dialog=$('#lexPicker')
 if(!zh)$('#enVoice').onchange=e=>{stopPlayback();state.englishAmy=e.target.value==='amy';save();listWords()}
 vi.checked=!!state.translateExamples
 function syncVi(){main.classList.toggle('withVi',vi.checked)}
 vi.onchange=()=>{state.translateExamples=vi.checked;save();syncVi()}
 syncVi()
 function choose(cat='',key='',lesson='',reset=false){
  clearTimeout(dictTimer);stopPlayback()
  dictCat=cat;dictGroup=key;dictLesson=lesson;dictPage=0
  if(reset)dictText=search.value=''
  refresh();setFold(false);listWords()
 }
 function refresh(){
  const g=groups[dictGroup],category=$('.lexCats')
  category.innerHTML=['',...cats].map(c=>choice(c,c?categoryName(c):'Tất cả',dictCat)).join('')
  category.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   const c=b.dataset.choice
   const k=groups.findIndex(a=>a.cat===c&&!!a.zh===zh)
   choose(c,c==='Bộ thủ'?String(k):'')
  })
  const name=g?groupName(g):dictCat==='Chủ đề'?'Chọn Topic':dictCat==='HSK'?'Chọn cấp HSK':zh?'Chọn HSK hoặc bộ thủ':'Chọn chủ đề hoặc bài học'
  group.querySelector('strong').textContent=name;group.title=name
  part.innerHTML=''
  if(!g||g.parts.length<2)return
  if(g.parts.length<=5){
   part.innerHTML=choice('','Tất cả Part',dictLesson)+g.parts.map(l=>choice(l.id,'Part '+l.p,dictLesson)).join('')
   part.querySelectorAll('button').forEach(b=>b.onclick=()=>choose(dictCat,dictGroup,b.dataset.choice))
  }else{
   const index=g.parts.findIndex(l=>l.id===dictLesson)
   part.innerHTML=`<button aria-label="Part trước" ${index<=0?'disabled':''}>‹</button><button aria-haspopup="dialog">${index<0?'Tất cả '+g.parts.length+' Part':'Part '+g.parts[index].p+' / '+g.parts.length} <i></i></button><button aria-label="Part sau" ${index===g.parts.length-1?'disabled':''}>›</button>`
   const [prev,pick,next]=part.children
   prev.onclick=()=>choose(dictCat,dictGroup,g.parts[index-1].id)
   next.onclick=()=>choose(dictCat,dictGroup,g.parts[index+1].id)
   pick.onclick=()=>openPicker(true)
  }
 }
 function openPicker(parts){
  const item=groups[dictGroup],find=$('#findGroup'),box=$('.pickItems')
  $('#pickTitle').textContent=parts?item.name:zh?'Chọn bài tiếng Trung':'Chọn bài tiếng Anh'
  find.value='';find.placeholder=parts?'Nhập số Part…':zh?'Tìm HSK hoặc bộ thủ…':'Nhập tên bài hoặc số Topic…'
  find.inputMode=parts?'numeric':'search'
  box.classList.toggle('partGrid',parts)
  function draw(){
   const q=fold(find.value).replace(/\s+/g,'').replace(/^(topic|hsk|part)?0+(?=\d)/,'$1')
   if(parts){
    box.innerHTML=(q?'':choice('','Tất cả',dictLesson))+item.parts.filter(l=>!q||String(l.p).startsWith(q.replace(/^part/,''))).map(l=>choice(l.id,'Part '+l.p,dictLesson)).join('')
   }else{
    const rows=groups.map((g,i)=>({g,i})).filter(({g})=>!!g.zh===zh&&(!dictCat||dictCat===g.cat)&&(!q||fold(groupName(g)).replace(/\s+/g,'').includes(q)))
    box.innerHTML=(q?'':choice('',dictCat?'Tất cả trong nhóm':'Tất cả bài học',dictGroup))+rows.map(({g,i})=>choice(String(i),groupName(g),dictGroup)).join('')
   }
   if(!box.children.length)box.innerHTML='<p>Không tìm thấy bài phù hợp.</p>'
   box.scrollTop=0
  }
  box.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   const k=b.dataset.choice
   dialog.close()
   if(parts)choose(dictCat,dictGroup,k)
   else choose(groups[k]?.cat||dictCat,k)
  }
  find.oninput=draw
  find.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&find.value.trim()){e.preventDefault();box.querySelector('button')?.click()}}
  draw();dialog.showModal()
  if(matchMedia('(pointer:fine)').matches)find.focus()
  box.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 }
 dialog.querySelector('.pickHead button').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
 group.onclick=()=>openPicker(false)
 $('#clearLex').onclick=()=>choose('','','',true)
 search.oninput=e=>{dictText=e.target.value;dictPage=0;clearTimeout(dictTimer);dictTimer=setTimeout(listWords,120)}
 for(const button of main.querySelectorAll('[data-dict]'))button.onclick=()=>{
  if(button.dataset.dict===shelfLang)return
  stopPlayback();clearInkPreviews();clearTimeout(dictTimer)
  lexMemory[shelfLang]={dictCat,dictGroup,dictLesson,dictText,dictPage}
  shelfLang=button.dataset.dict
  const old=lexMemory[shelfLang]||{}
  dictCat=old.dictCat||'';dictGroup=old.dictGroup||'';dictLesson=old.dictLesson||'';dictText=old.dictText||'';dictPage=old.dictPage||0
  dictionary()
 }
 refresh()
 setFold(!!lexFold[shelfLang])
 listWords()
 }catch(e){if(view==='book')main.innerHTML='<p>Chưa mở được dữ liệu. Hãy kết nối và tải gói ngoại tuyến.</p>'}
}
function listWords(){
 if(view!=='book'||!$('#entries'))return
 const zh=shelfLang==='zh',q=fold(dictText)
 const ids=(dictGroup?[groups[dictGroup]]:groups.filter(g=>!!g.zh===zh&&(!dictCat||g.cat===dictCat))).flatMap(g=>g.parts.filter(l=>!dictLesson||l.id===dictLesson).flatMap(l=>l.ids)).filter(i=>!q||dictIndex[i].includes(q)||(zh&&dictIndex[i].replaceAll(' ','').includes(q.replaceAll(' ',''))))
 const pages=Math.max(1,Math.ceil(ids.length/pageSize182))
 dictPage=Math.min(dictPage,pages-1)
 const slice=ids.slice(dictPage*pageSize182,(dictPage+1)*pageSize182)
 $('.dictMeta').innerHTML=`<b>${ids.length.toLocaleString('vi-VN')} từ</b><small>Chạm từ để nghe · Turn để lật</small>`
 $('.dictPager').replaceChildren()
 function jump(p){stopPlayback();dictPage=p;listWords();$('.dictMeta').scrollIntoView({block:'start'})}
 for(const host of [$('.dictMeta'),$('.dictPager')])mountPager(host,dictPage,pages,jump)
 clearInkPreviews()
 $('#entries').innerHTML=slice.map(flashCard).join('')||'<div class="lexEmpty">Không tìm thấy từ trong bộ lọc này.<button id="extendLex">Tìm trong tất cả bài</button></div>'
 if(!zh){
  const missing=slice.filter(i=>unavailable(bank[i].a[0])).length
  $('.sourceNote').textContent=(missing?missing+' thẻ trên trang này chưa có bản Ôn Luyện. Chạm từ để chọn nghe Amy một lần. ':'')
 }
 if(!ids.length){const expand=$('#extendLex');if(dictCat||dictGroup)expand.onclick=()=>main.querySelector('.lexCats button').click();else{expand.textContent='Xóa tìm kiếm';expand.onclick=()=>$('#clearLex').click()}}
 bindCards()
 for(const a of main.querySelectorAll('[data-ex]'))a.onclick=()=>{
  const i=a.dataset.ex
  if(a.classList.contains('reading')){stopPlayback();return}
  speak('',ok=>{a.classList.remove('reading');if(!ok)$('#warning').textContent='Chưa phát được câu. Kiểm tra gói ngoại tuyến.'},i,1,ENTRIES[i][4])
  a.classList.add('reading')
 }
}
// Release document-level mouse and touch handlers when leaving a character.
class PracticeWriter extends HanziWriter{
 _setupListeners(){
  this.events=new AbortController()
  this.target.addPointerEndListener=finish=>{
   for(const name of ['mouseup','touchend','touchcancel'])
    document.addEventListener(name,finish,{signal:this.events.signal})
  }
  super._setupListeners()
 }
}
let writer,inkRun=0
function drawWord(id,practice=false){
 const dialog=$('#inkDialog'),word=HANZI[id],chars=Array.from(word)
 const inQuiz=view==='quiz'&&session.feedback
 stopPlayback()
 if(inQuiz){$('#auto').classList.remove('counting');$('#auto').textContent='Tạm dừng chuyển câu'}
 dialog.setAttribute('aria-label','Luyện chữ '+word)
 dialog.innerHTML=`<div class="inkHead"><b>Luyện chữ Hán</b><button id="gridInk" title="Đổi kiểu ô luyện viết">Ô 米</button><button id="inkClose">Đóng ×</button></div>
 <div class="inkTabs"><button id="watchInk">Xem nét</button><button id="writeInk">Tập viết</button><button id="freeInk">Tự viết</button></div>
 <div class="charList"><button type="button" id="openInkLog" data-go="inkLog" aria-label="Lịch sử luyện viết">${icon("history")} Lịch sử</button>${chars.map((c,i)=>`<button data-char="${i}" lang="zh">${esc(c)}</button>`).join('')}</div>
 <div class="inkOptions">
 <div id="watchOptions"><button id="prevStep" aria-label="Nét trước">‹</button><input id="stepInk" type="range" min="0" value="0" aria-label="Chọn nét để xem"><button id="nextStep" aria-label="Nét sau">›</button><button id="loopInk" aria-pressed="false">Lặp chữ</button></div>
 <div id="quizOptions"><select id="difficulty" aria-label="Chế độ tập"><option value="normal">Cơ bản</option><option value="coach">Dẫn từng nét</option><option value="test">Thử trí nhớ</option></select><button id="gradePractice">Tổng quan</button><span id="bestInk" hidden></span></div>
 <div id="freeOptions"><label>Nét bút <input type="range" id="penWidth" min="9" max="65" value="32"></label><button id="redoInk" aria-label="Khôi phục nét">↷</button><button id="gradeFree">Tổng quan</button></div>
 </div>
 <div id="paper" aria-label="Ô viết chữ Hán"></div>
 <progress id="inkMeter" aria-label="Số nét đúng"></progress>
 <div id="inkState" aria-live="polite"></div>
 <div class="inkTools" id="viewTools"><button id="repeatInk">↻ Xem lại</button><button id="pauseInk">Tạm dừng</button><button id="speedInk">1×</button></div>
 <div class="inkTools" id="penTools"><button id="outlineInk"></button><button id="retryInk">Viết lại</button><button id="hintInk">Gợi ý</button></div>
 <div class="inkTools" id="freeTools"><button id="undoInk">Hoàn tác</button><button id="clearInk">Xóa hết</button><button id="compareInk" aria-pressed="false">So mẫu</button></div>`
 const board=$('#paper'),line=$('#inkState'),meter=$('#inkMeter'),hint=$('#hintInk'),outline=$('#outlineInk')
 const buttons=[...dialog.querySelectorAll('[data-char]')],done=new Map()
 let pos=0,speed=1,paused=false,guide=true,drawSize=0
 let free=false,loop=false,grid=0,mode='normal',sample,step=0,manual=false
 const sheets=chars.map(()=>({lines:[],undone:[],complete:false}))
 const rounds=chars.map(()=>null)
 const slider=$('#stepInk')
 function overview(){
  if(!sample)return
  const report=document.createElement('dialog')
  report.className='strokeReport'
  report.setAttribute('aria-label','Tổng quan nét viết')
  const sheet=sheets[pos],round=rounds[pos]
  const count=sample.strokes.length
  const rows=Array.from({length:free?Math.max(count,sheet.lines.length):count},(_,i)=>{
   const raw=sheet.lines[i],attempt=round?.steps[i]
   if(free)return {ok:raw&&!raw.issue,miss:raw?.issue,points:raw?.points}
   return {ok:attempt?.ok,miss:attempt?.issue,tries:attempt?.misses,points:attempt?.points}
  })
  const right=rows.filter(x=>x.ok).length,missing=rows.filter(x=>!x.ok&&!x.miss).length
  const flaws=rows.filter(x=>x.miss).length
  const trials=free?flaws:rows.reduce((n,x)=>n+(x.tries||0),0)
  const complete=right===count&&rows.length===count
  const heading=complete?'✓ Hoàn thành':flaws?'Cần xem lại':'Đang viết'
  const secret=!free&&mode==='test'&&!complete
  report.innerHTML=`<div class="inkHead"><b>${free?'Tự viết':'Tập viết'} · Tổng quan</b><button id="backInk">Đóng ×</button></div>
   <h3>${heading}${secret?'':' · '+esc(chars[pos])}</h3>
   <div class="gradeStats"><span><b>${right}/${count}</b>Nét đúng</span><span><b>${trials}</b>${free?'Nét sai':'Lần sai'}</span><span><b>${free?missing:round?.hints||0}</b>${free?'Còn thiếu':'Gợi ý'}</span></div>
   <div id="inspectInk"></div>
   <div class="strokeRows">${rows.map((r,i)=>`<button data-row="${i}"><b>Nét ${i+1}</b><span>${r.ok?(r.miss?'✓ Đã sửa · '+r.tries+' lần sai':'✓ Đúng'):r.miss||'Chưa viết'}</span></button>`).join('')}</div>
   <p>${free?'Chấm theo mẫu nét với dung sai. Độ dày bút không ảnh hưởng kết quả.':esc($('#bestInk').textContent)+' · Số lần sai tính trong lượt này.'}</p>`
  const detail=report.querySelector('#inspectInk')
  function select(i){
   const row=rows[i]
   report.querySelectorAll('[data-row]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.row===i))
   detail.innerHTML=`${secret?'':InkGrade.diagram(sample,i,row.points)}<div><b>Nét ${i+1}</b><p>${row.miss|| (row.ok?'Đúng nét, đúng chiều':'Chưa viết')}</p>
    ${secret?'Đang thử trí nhớ. Mẫu sẽ hiện khi hoàn thành.':i<count?'Đi từ chấm đặc đến vòng tròn rỗng.'+(row.points?.length?' Nét tay màu đỏ.':''):''}
    ${free&&i<sheet.lines.length?' <button id="fixFrom">Viết lại từ đây</button>':''}</div>`
   const fix=detail.querySelector('#fixFrom')
   if(fix)fix.onclick=()=>{while(sheet.lines.length>i)sheet.undone.push(sheet.lines.pop());sheet.draw();report.close()}
  }
  report.querySelectorAll('[data-row]').forEach(b=>b.onclick=()=>select(+b.dataset.row))
  const firstError=rows.findIndex(x=>x.miss)
  select(firstError>=0?firstError:Math.max(0,rows.findIndex(x=>!x.ok)))
  report.querySelector('#backInk').onclick=()=>report.close()
  report.onclose=()=>report.remove()
  dialog.append(report);report.showModal()
 }
 $('#gradeFree').onclick=$('#gradePractice').onclick=overview
 function remember(){
  const key='qp20.writing.'+chars[pos]
  let record={attempts:0}
  try{record=JSON.parse(localStorage.getItem(key))||record}catch{}
  if(done.has(pos)&&!done.get(pos).saved){
   const result=done.get(pos)
   result.saved=true
   record.attempts++
   const misses=result.errors+result.hints
   if(mode==='test'&&!misses)record.recalled=true
   try{localStorage.setItem(key,JSON.stringify(record))}catch{}
  }
  $('#bestInk').textContent=(record.recalled?'✓ Nhớ đúng · ':'')+record.attempts+' lượt xong'
 }
 function freeBoard(data,ink){
  const sheet=sheets[pos],{lines,undone}=sheet
  board.innerHTML=`<svg viewBox="0 0 1024 1024" aria-label="Viết tự do"><g id="rawInk"></g><g id="refInk" transform="translate(0 900) scale(1 -1)" fill="#d13549" opacity=".44" visibility="hidden">${data.strokes.map(d=>`<path d="${d}"/>`).join('')}</g></svg>`
  const check=InkGrade.create(data)
  const pad=board.firstChild,compare=$('#compareInk'),ref=$('#refInk')
  let drawing=null
  sheet.draw=redraw
  function redraw(){
   $('#rawInk').innerHTML=lines.map(stroke=>`<path d="${stroke.d}" fill="none" stroke="${stroke.issue?'#bb2046':stroke.issue===''?'#086951':ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${stroke.width}"/>`).join('')
   $('#undoInk').disabled=$('#clearInk').disabled=!lines.length
   $('#redoInk').disabled=!undone.length
   const correct=lines.filter(s=>s.issue==='').length
   meter.value=correct
   const on=ref.getAttribute('visibility')==='visible'
   compare.setAttribute('aria-pressed',on);compare.textContent=on?'Ẩn mẫu':'So mẫu'
   const bad=lines.findIndex(s=>s.issue),last=lines.at(-1)
   const success=correct===meter.max&&lines.length===meter.max
   const tip=bad>=0?'Nét '+(bad+1)+' · '+lines[bad].issue:success?'Đúng thứ tự và chiều nét.':last?.issue===''?'✓ Đúng nét '+lines.length+' · Viết tiếp nét '+(lines.length+1):'Viết từng nét, nhấc tay để chấm.'
   line.innerHTML=`<b>${success?'✓ Hoàn thành':'Đúng '+correct+'/'+meter.max+' nét'} · ${lines.length} nét đã viết</b><span>${tip}</span>`
   $('#gradeFree').classList.toggle('hasErrors',bad>=0)
   sheet.complete=success;buttons[pos].classList.toggle('done',success)
  }
  function point(e){
   const r=pad.getBoundingClientRect()
   return [Math.round((e.clientX-r.left)*1024/r.width),Math.round((e.clientY-r.top)*1024/r.height)].join(' ')
  }
  pad.onpointerdown=e=>{
   if(drawing!==null||e.button!==0)return
   e.preventDefault();pad.setPointerCapture(e.pointerId);drawing=e.pointerId
   const start=point(e)
   undone.length=0;lines.push({points:[start.split(' ').map(Number)],d:'M'+start+'l.1 .1',width:$('#penWidth').value});redraw()
  }
  pad.onpointermove=e=>{
   if(e.pointerId!==drawing)return
   const stroke=lines.at(-1)
   const xy=point(e)
   stroke.points.push(xy.split(' ').map(Number))
   stroke.d+='L'+xy
   $('#rawInk').lastChild.setAttribute('d',stroke.d)
  }
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
   if(e.pointerId!==drawing)return
   drawing=null
   if(e.type==='pointercancel'){lines.pop();redraw();return}
   const last=lines.at(-1)
   if(e.type==='pointerup'){
    const end=point(e)
    last.d+='L'+end;last.points.push(end.split(' ').map(Number))
   }
   last.issue=check(last.points,lines.length-1)
   redraw()
   if(last.issue)InkLog.miss(chars[pos],lines.length-1,last.issue,last.points,'Tự viết')
   else if(sheet.complete)InkLog.pass(chars[pos])
  }
  $('#undoInk').onclick=()=>{if(lines.length&&drawing===null)undone.push(lines.pop());redraw()}
  $('#redoInk').onclick=()=>{if(undone.length&&drawing===null)lines.push(undone.pop());redraw()}
  $('#clearInk').onclick=()=>{if(drawing===null)while(lines.length)undone.push(lines.pop());redraw()}
  compare.onclick=()=>{ref.setAttribute('visibility',compare.getAttribute('aria-pressed')==='true'?'hidden':'visible');redraw()}
  redraw()
 }
 function inspect(n){
  if(!sample||free||practice)return
  stop();manual=true
  step=Math.max(0,Math.min(n,sample.strokes.length))
  slider.value=meter.value=step
  board.innerHTML=`<svg viewBox="-32 -156 1088 1088"><g transform="translate(0 768) scale(1 -1)">${sample.strokes.map((d,j)=>`<path d="${d}" fill="${j===step-1?'#cb3147':j<step?'var(--tone1)':'#e2e5ea'}"/>`).join('')}</g></svg>`
  line.textContent=chars[pos]+' · Nét '+step+' / '+slider.max
  $('#pauseInk').textContent='Phát tiếp'
 }
 slider.oninput=()=>inspect(+slider.value)
 $('#prevStep').onclick=()=>inspect(step-1)
 $('#nextStep').onclick=()=>inspect(step+1)
 $('#loopInk').onclick=e=>{loop=!loop;e.currentTarget.setAttribute('aria-pressed',loop);if(loop&&!writer&&!manual)play(pos)}
 $('#difficulty').onchange=e=>{mode=e.target.value;guide=mode!=='test';play(pos)}
 $('#gridInk').onclick=e=>{grid=(grid+1)%3;board.dataset.grid=grid;e.target.textContent=['Ô 米','Ô 田','Ô trơn'][grid]}
 const resize=new ResizeObserver(()=>{
  const size=board.clientWidth
  if(writer&&size&&size!==drawSize){drawSize=size;writer.updateDimensions({width:size,height:size})}
 })
 resize.observe(board)
 function stop(){
  inkRun++
  if(writer){writer.events.abort();writer.cancelQuiz();writer.pauseAnimation();writer=null}
 }
 function refresh(){
  buttons.forEach((el,i)=>{
   el.setAttribute('aria-pressed',i===pos)
   el.classList.toggle('done',free?!!sheets[i].complete:done.has(i))
   el.textContent=practice&&mode==="test"&&!done.has(i)?String(i+1):chars[i]
  })
  outline.textContent=guide?"Ẩn mẫu":"Hiện mẫu"
  outline.setAttribute('aria-pressed',guide)
 }
 async function play(n,from=0){
  stop();pos=n;const token=inkRun,c=chars[n]
  manual=false;step=0;sample=null;slider.value=0
  $('#freeInk').setAttribute('aria-pressed',free)
  $('#freeTools').hidden=$('#freeOptions').hidden=!free
  $('#quizOptions').hidden=!practice
  $('#watchOptions').hidden=free||practice
  outline.disabled=mode==='test'
  paused=false;$('#pauseInk').textContent='Tạm dừng'
  $('#watchInk').setAttribute('aria-pressed',!practice&&!free)
  $('#writeInk').setAttribute('aria-pressed',practice)
  $('#penTools').hidden=!practice;$('#viewTools').hidden=practice||free
  hint.disabled=true;hint.textContent='Gợi ý'
  if(practice)done.delete(n)
  refresh();remember()
  board.replaceChildren();line.textContent='Đang mở chữ '+c+'…';meter.value=0
  try{
   const data=(await loadPack(GLYPHS[c]))[c]
   if(inkRun!==token)return
   const size=board.clientWidth,count=data.strokes.length
   sample=data;slider.max=meter.max=count
   const ink=getComputedStyle(document.documentElement).getPropertyValue('--tone1').trim()||'#352155'
   if(free)return freeBoard(data,ink)
   drawSize=size
   writer=new PracticeWriter('paper',{width:size,height:size,padding:12,showCharacter:false,showOutline:!practice||guide,
    strokeAnimationSpeed:speed,delayBetweenStrokes:220/speed,strokeColor:ink,drawingColor:ink,
    drawingWidth:Math.max(5,size/32),outlineColor:'#e0e4eb',highlightColor:'#dc4558',highlightCompleteColor:'#10816d',charDataLoader:()=>data})
   await writer.setCharacter(c)
   if(inkRun!==token)return
   if(practice){
    let current=0,errors=0,hints=0
    const round=rounds[n]={steps:Array.from({length:count},()=>({misses:0})),hints:0}
    const check=InkGrade.create(data)
    function status(msg){
     line.innerHTML=`<b>Nét ${Math.min(count,current+1)}/${count} · Sai ${errors}</b><span>${msg}</span>`
    }
    status(mode==='test'?'Viết chữ thứ '+(n+1)+' từ trí nhớ.':mode==='coach'?'Viết theo nét màu đỏ.':'Viết từng nét, nhấc tay sau mỗi nét.')
    hint.disabled=mode==='test'
    hint.onclick=()=>{hints++;round.hints=hints;writer.highlightStroke(current);status('Viết theo hướng của nét vừa sáng.')}
    await writer.quiz({acceptBackwardsStrokes:false,markStrokeCorrectAfterMisses:false,leniency:mode==='coach'?1.2:1,showHintAfterMisses:mode==='test'?false:2,
     onMistake(e){
      if(token!==inkRun)return
      errors=e.totalMistakes
      const attempt=round.steps[e.strokeNum]
      attempt.misses++
      attempt.points=e.drawnPath.points.map(p=>[p.x,900-p.y])
      attempt.issue=e.isBackwards?'Ngược chiều':check(attempt.points,e.strokeNum)||'Cần chỉnh đường nét'
      InkLog.miss(c,e.strokeNum,attempt.issue,attempt.points,'Tập viết')
      status(mode!=='test'&&e.mistakesOnStroke>=2?'Thử lại theo nét gợi ý.':attempt.issue)
     },
     onCorrectStroke(e){
      if(token!==inkRun)return
      round.steps[e.strokeNum].ok=true
      current=e.strokeNum+1;meter.value=current
      status('Đúng rồi! Viết tiếp nét sau.')
      if(mode==='coach'&&current<count)setTimeout(()=>{if(token===inkRun&&current===e.strokeNum+1)writer.highlightStroke(current)},220)
     },
     onComplete(){
      if(token!==inkRun)return
      if(!errors&&!hints)InkLog.pass(c)
      done.set(n,{errors,hints});refresh();remember();hint.disabled=false
      const next=chars.findIndex((_,j)=>!done.has(j)),all=next<0
      const results=all?[...done.values()]:[done.get(n)]
      line.innerHTML=`<b>✓ Hoàn thành ${esc(all?word:c)}</b><span>${done.size}/${chars.length} chữ · Sai ${results.reduce((s,v)=>s+v.errors,0)} lần · Xin gợi ý ${results.reduce((s,v)=>s+v.hints,0)} lần</span>`
      hint.textContent=all?'Xong':'Chữ tiếp'
      hint.onclick=()=>all?dialog.close():play(next)
     }
    })
    if(mode==='coach'&&token===inkRun)writer.highlightStroke(0)
    return
   }
   for(let i=0;i<count;i++){
    if(i<from){if(token!==inkRun)return;await writer.animateStroke(i,{strokeAnimationSpeed:999,strokeFadeDuration:0});continue}
    slider.value=step=i+1
    if(inkRun!==token)return
    line.textContent=c+' · Nét '+(i+1)+' / '+count
    const path=board.querySelectorAll('path[clip-path]')[count+i]
    if(path)path.style.stroke='#e54555'
    await writer.animateStroke(i)
    if(inkRun!==token)return
    meter.value=i+1
    if(path)path.style.removeProperty('stroke')
    await new Promise(r=>setTimeout(r,180/speed))
    while(paused&&inkRun===token)await new Promise(r=>setTimeout(r,90))
   }
   if(inkRun!==token)return
   if(loop||n+1<chars.length){await new Promise(r=>setTimeout(r,720));while(paused&&inkRun===token)await new Promise(r=>setTimeout(r,90));if(inkRun===token&&(loop||n+1<chars.length))play(loop?n:n+1)}
   else{line.textContent='Đã viết xong · '+word;$('#pauseInk').textContent='Từ đầu'}
  }catch(err){if(token===inkRun){console.error(err);line.textContent='Chưa mở được nét. Kiểm tra dữ liệu ngoại tuyến.'}}
 }
 dialog.onclose=()=>{resize.disconnect();stop();if(inQuiz&&view==='quiz'&&session.feedback)scheduleNext(inQuiz==='good'?1000:3000,'Tiếp tục')}
 $('#inkClose').onclick=()=>dialog.close()
 $('#watchInk').onclick=()=>{if(practice||free){free=practice=false;play(pos)}}
 $('#writeInk').onclick=()=>{if(!practice){free=false;practice=true;play(pos)}}
 $('#freeInk').onclick=()=>{if(!free){free=true;practice=false;play(pos)}}
 outline.onclick=()=>{guide=!guide;refresh();if(writer)guide?writer.showOutline():writer.hideOutline()}
 $('#retryInk').onclick=$('#repeatInk').onclick=()=>play(pos)
 $('#pauseInk').onclick=()=>{
  if(manual)return play(pos,step===+slider.max?0:step)
  if($('#pauseInk').textContent==='Từ đầu')return play(0)
  if(!writer)return
  paused=!paused;paused?writer.pauseAnimation():writer.resumeAnimation()
  $('#pauseInk').textContent=paused?'Tiếp tục':'Tạm dừng'
 }
 $('#speedInk').onclick=e=>{speed=speed===1?.5:speed===.5?2:1;e.target.textContent=speed+'×';play(pos)}
 buttons.forEach(a=>a.onclick=()=>{if(+a.dataset.char!==pos)play(+a.dataset.char)})
 dialog.showModal();play(0)
}
;

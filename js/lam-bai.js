'use strict';
/* ===== practice.js ===== */
'use strict'
// Preserve internal spaces after answer() trims the edges. Search still uses the looser normalization.
const spelling=s=>s.normalize().toLowerCase().replace(/[’‘]/g,"'").replace(/[‑‐]/g,'-')
function align(value,target){
 const x=Array.from(value.normalize()),y=Array.from(target.normalize())
 const a=x.map(spelling), b=y.map(spelling)
 let i=a.length,j=b.length
 const cost=Array.from({length:i+1},(_,r)=>Array.from({length:j+1},(_,c)=>r+c))
 const change=(r,c)=>a[r-1]===b[c-1]?0:(a[r-1]===' '||b[c-1]===' '?1.5:1)
 const swap=(r,c)=>r>1&&c>1&&a[r-1]===b[c-2]&&a[r-2]===b[c-1]
 for(let r=1;r<=i;r++)for(let c=1;c<=j;c++){
   cost[r][c]=Math.min(cost[r-1][c]+1,cost[r][c-1]+1,
     cost[r-1][c-1]+change(r,c),swap(r,c)?cost[r-2][c-2]+1:Infinity)
 }
 const distance=cost[i][j],edits=[]
 function add(kind,from,to){edits.push({kind,from,to})}
 while(i||j){
  if(i&&j&&a[i-1]===b[j-1])add('equal',x[--i],y[--j])
  else if(swap(i,j)&&cost[i][j]===cost[i-2][j-2]+1){
   add('swap',x[i-1],y[j-1]);add('swap',x[i-2],y[j-2]);i-=2;j-=2
  }else if(i&&j&&cost[i][j]===cost[i-1][j-1]+change(i,j))add('replace',x[--i],y[--j])
  else if(i&&cost[i][j]===cost[i-1][j]+1)add('extra',x[--i],'')
  else add('missing','',y[--j])
 }
 return {distance,target,edits:edits.reverse()}
}
function closest(text,item){
 return item.a.map(a=>align(text,a)).sort((a,b)=>a.distance-b.distance)[0]
}
function corrections(text,item,id=null,title='Bạn nhập'){
 const d=closest(text,item)
 function draw(side){
   let html='',active=false
   for(const op of d.edits){
    const ch=op[side]
    if(!ch)continue
    const changed=op.kind!=='equal'
    if(active!==changed)html+=changed?'<mark>':'</mark>'
    active=changed
    html+=changed&&/\s/.test(ch)?'␣':esc(ch)
   }
   return html+(active?'</mark>':'')
 }
 const bad=d.edits.filter(e=>e.kind!=='equal')
 const spaces=bad.some(e=>/\s/.test(e.from+e.to))
 const phrase=v=>'“'+v.replace(/\s/g,'␣')+'”'
 let hint=''
 if(text&&bad.length){
   const k=bad[0].kind
   if(bad.every(e=>e.kind===k)&&bad.length<=4){
     const from=phrase(bad.map(e=>e.from).join('')), to=phrase(bad.map(e=>e.to).join(''))
     hint={missing:'Thiếu '+to,extra:'Thừa '+from,swap:'Đảo vị trí '+from+' thành '+to,replace:'Đổi '+from+' thành '+to}[k]
   }
   if(spaces)hint+=(hint?' · ':'')+'␣ là dấu cách'
 }
 return `<div class="comparison"><div class="mine"><b>${esc(title)}</b><div>${text?draw('from'):'Bỏ qua'}</div></div>
 <div class="keyline"><b>Đáp án</b><div>${draw('to')}</div>${id?listen(id):''}</div></div>${hint?`<div class="tips">${esc(hint)}</div>`:''}`
}

// Cancel callbacks before changing the lesson, pausing or replaying.
let turn=0, timer, watchdog, player
function stopPlayback(){
 document.querySelector('.tapTerm.activeAudio')?.classList?.remove('activeAudio')
 if(typeof document.querySelector==="function")document.querySelector(".sample.reading")?.classList?.remove("reading")

 document.querySelector('.voicePanel .playingNow')?.classList?.remove('playingNow')
 turn++
 clearTimeout(timer)
 clearTimeout(watchdog)
 if(player){player.onended=player.onerror=null;player.pause();player=null}

}
function prepareVoice(item,id){
 const word=item.han?.[0]||item.a[0]
 const hash=item.han?ZH_AUDIO[ZH_BY_ID[id]||word]:englishClip(word)
 if(hash)loadPack(CLIPS[hash]).catch(()=>{})
}
async function speak(word,done,id,rate=1,example){
 stopPlayback()
 const token=turn
 const ctx=rate<1?openVoiceContext():null
 const playing=view==='quiz'?document.querySelector(rate<1?'.slowPlay':'.normalPlay'):null
 playing?.classList.add('playingNow')
 const key=typeof ZH_BY_ID!=='undefined'&&ZH_BY_ID[id]&&bank[id]?.han?.[0]===word?ZH_BY_ID[id]:word
 const clip=example|| (Object.hasOwn(VOICES,key)?englishClip(key):typeof ZH_AUDIO!=='undefined'&&Object.hasOwn(ZH_AUDIO,key)?ZH_AUDIO[key]:null)
 let ended=false
 function finish(ok){
  if(ended||token!==turn)return
  ended=true
  playing?.classList.remove("playingNow")
  soundButton?.classList.remove('activeAudio')
  clearTimeout(watchdog)
  if(player){player.onended=player.onerror=null;player.pause();player=null}
  if(done)done(ok)
  else if(!ok)$('#warning').textContent='Không phát được bản ghi. Hãy thử lại bằng Chrome hoặc Edge.'
 }
 const soundButton=id&&view==='book'&&!example?document.querySelector('.flash[data-id="'+id+'"] .tapTerm'):null
 soundButton?.classList.add('activeAudio')
 if(!clip&&unavailable(word)&&!done){soundButton?.classList.remove('activeAudio');return askForAmy(word,id)}
 if(!clip&&customEntries[id]&&!done){finish(false);$('#warning').textContent='Từ mới này chưa có bản thu.';return}
 if(!clip)return finish(false)
 try{
  watchdog=setTimeout(()=>finish(false),9500)
  const data=await loadPack(CLIPS[clip])
  if(token!==turn||ended)return
  if(rate<1)return await playSlow(ctx,data[clip],rate,token,finish)
  clearTimeout(watchdog)
  const audio=player=new Audio('data:audio/mpeg;base64,'+data[clip])
  audio.preservesPitch=true;audio.playbackRate=rate
  audio.onended=()=>finish(true)
  audio.onerror=()=>finish(false)
  watchdog=setTimeout(()=>finish(false),5000)
  audio.onplaying=()=>{if(token===turn){clearTimeout(watchdog);watchdog=setTimeout(()=>finish(false),20000)}}
  audio.play().catch(()=>finish(false))
 }catch{finish(false)}
}
function scheduleNext(ms,message){
 if($('#settings')?.open||$('#inkDialog')?.open)return
 if($('#holdNext')?.getAttribute('aria-pressed')==='true'){
  $('#auto').textContent='Đã dừng đếm'
  return
 }
 const token=turn
 timeBar(ms,message)
 timer=setTimeout(()=>{
   if(token===turn&&view==='quiz'&&session.feedback)advance()
 },ms)
}
function autoFeedback(word,good,replay=false,id,rate=1){
 stopPlayback()
 if(typeof customEntries!=="undefined" && customEntries[id] && !(bank[id].han?Object.hasOwn(ZH_AUDIO,word):Object.hasOwn(VOICES,word)))return scheduleNext(3000,"Tự chuyển sau 3 giây")
 if(unavailable(word)&&!replay)return scheduleNext(3000,'Chưa có bản Ôn Luyện · Tự chuyển sau 3 giây')
 if(!good&&!replay)return scheduleNext(3000,'Tự chuyển sau 3 giây')
 const el=$('#auto')
 el.classList.remove('counting')
 el.innerHTML='<span class="speaking"><i></i><i></i><i></i><i></i><i></i></span> '+(rate===1?'Đang phát âm…':'Đang nghe chậm…')
 speak(word,ok=>scheduleNext(good?1000:3000,ok?
   (good?'Tự chuyển sau 1 giây':'Tự chuyển sau 3 giây'):
   'Không phát được âm thanh · Tự chuyển câu'),id,rate,unavailable(word)?AMY[word]:null)
}
function quiz(){
 if(view!=='quiz')return
 clearInkPreviews()
 document.body.classList.toggle('writing',!session.feedback&&session.phase!==INTRO&&session.phase!==SELECT)
 if(session.phase===INTRO||session.phase===SELECT)return phoenixScreen()
 window.scrollTo(0,0)
 const s=session, rows=s.rows
 const id=s.review||s.ids[rows.length-(s.feedback?1:0)]
 const item=bank[id],good=s.feedback==='good'
 const word=s.feedback?solutionWord(item,s.text):''
 const count=rows.length+(s.feedback?0:1)
 const correct=rows.filter(r=>r.finalCorrect).length
 main.innerHTML=`<div class="narrow play ${item.han?'chinese':''}">
 <div class="line between topRow">
 ${btn('leave',icon('pause')+'<span>Tạm dừng</span>','soft')}
 <strong title="${esc(s.label)}"><span class="miniCount">${count}/${s.ids.length} · </span>${esc(s.label)}</strong>
 <div class="quizTools"><button type="button" class="quizPaint" data-go="theme" aria-label="Đổi màu giao diện" title="Đổi màu giao diện" aria-haspopup="dialog">${icon('palette')}</button>
 <button type="button" class="quizMusic" data-go="tunes" aria-label="Chọn nhạc nền" aria-haspopup="dialog"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-3v13M9 9l12-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="15" rx="3" ry="2.5"/></svg><span>Nhạc</span></button></div></div>
 <div class="line stats"><strong>${s.review?'Chuộc lỗi':`Câu ${count} / ${s.ids.length}`}</strong><b>✓ ${correct} đúng</b><b>× ${rows.length-correct} sai</b></div>
 ${trackProgress(s)}
 <article class="question ${s.review?'redeeming':''} ${s.feedback||''}">
 ${renderPrompt(item,s.review)}
 <div class="answer-box">
 ${s.feedback?`<div class="verdict"><div class="reviewBody" role="status">
 <strong>${good?'✓ Chính xác!':s.text?'✕ Chưa đúng':'Đã bỏ qua'}</strong>
 
 ${item.han?chineseFeedback(item,id,s.text,good):englishFeedback(item,id,s.text,word,good)}
 </div>${voicePanel(id,word)}
 <div class="nextBar"><button id="holdNext" aria-pressed="false">Dừng đếm</button><div id="auto"></div><button id="nextNow">Câu tiếp ${icon('arrow')}</button></div></div>`:
 `${item.han?cnInput(s):`<input id="answer-field" enterkeyhint="done" maxlength="300" aria-describedby="answer-note" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Đáp án tiếng Anh" placeholder="Nhập đáp án…" value="${esc(s.text)}">`}
 <div class="line between">${btn('skip',icon('skip')+'Bỏ qua','soft')}
 <button type="button" class="primary" id="submit" data-go="check">Kiểm tra ${icon('arrow')}</button></div><p id="answer-note" class="bad" role="alert"></p>`}
 </div></article><p>${s.feedback?'Kéo thanh tốc độ để nghe thử':s.review?'Sửa đúng để cộng lại điểm cho câu này.':item.han?'Enter chuyển ô hoặc chấm bài · Esc tạm dừng':'Enter để kiểm tra · Esc để tạm dừng'}</p></div>`
 if(s.feedback){
   fitQuiz()
   $('#nextNow').onclick=()=>advance()
   $('#holdNext').onclick=e=>{
    const btn=e.currentTarget,hold=btn.getAttribute('aria-pressed')!=='true'
    btn.setAttribute('aria-pressed',hold)
    btn.textContent=hold?'Đếm tiếp':'Dừng đếm'
    clearTimeout(timer)
    if(hold)$('#auto').textContent='Đã dừng đếm'
    else{stopPlayback();scheduleNext(3000,'Tiếp tục')}
   }
   bindSpeed(id)
   if(item.han)observeInk()
   if(good)celebrate()
   autoFeedback(word,good,false,id)
   return
 }
 const input=$('#answer-field')
 input.oninput=()=>{
   $('#answer-note').textContent=''
   s.text=item.han?readCN():input.value
   s.time=Date.now()
   clearTimeout(writeTimer)
   writeTimer=setTimeout(save,250)
 }
 if(item.han)$('#han-field').oninput=input.oninput
 fitQuiz()
 input.focus({preventScroll:true})
 prepareVoice(item,id)
 if(item.han)for(const pack of new Set(Array.from(HANZI[id],c=>GLYPHS[c])))if(pack)loadPack(pack).catch(()=>{})
}

function renderPrompt(item,review){
 const lines=item.q.split(/\r?\n/).map(l=>l.trim()).filter(Boolean)
 const details=lines.length>1&&/[👉❓❗]/u.test(item.q)
 const title=details?lines.shift().replace(/[❓?]/gu,'').trim():item.q
 const notes=details?lines.map(l=>l.replace(/^(?:👉🏻?|❗|📌|⚠️?|\uFE0F)\s*/u,'')).filter(Boolean):[]
 return `<div class="prompt${details?' annotated':''}">
 ${landscape()}${review?'<small>Chuộc lỗi</small>':''}
 <h1 class="${title.length>54?'longPrompt':''}">${esc(title)}</h1>
 ${notes.length?'<div class="readingNotes">'+notes.map(n=>'<p>'+esc(n)+'</p>').join('')+'</div>':''}
 ${item.han?'':hint(item)}</div>`
}

function wordType(id){
 const tag=WORD_TYPES[id]
 return tag?`<div class="posLabel" title="Từ loại">${esc(tag)}</div>`:''
}
function englishFeedback(item,id,text,word,good){
 return `<div class="englishReview">${good?'<div class="solution">'+esc(word)+'</div>':corrections(text,item)}
 ${wordType(id)}${ipaFor(item,word)}
 ${item.a.length>1?'<p>Cũng đúng · '+esc(item.a.filter(a=>a!==word).join(' / '))+'</p>':''}</div>`
}
function chineseFeedback(item,id,text,good){
 return `${good?'':cnAnswers(item,text,id)}
 <div class="inkReview">
 <div class="inkText"><b lang="zh">${esc(HANZI[id])}</b>${readout(id)}
 <span>${esc(item.a.join(' / '))}</span>${wordType(id)}</div>
 <div class="inkDemo">${inkPreview(id,true)}</div>
 </div>`
}
;
/* ===== redemption.js ===== */
'use strict'
// Local practice rules. Counts are derived from original rows, never from box clicks.
const phoenixConfig={questionsPerSlot:10,minimumQuestionGap:3,minimumPhoenixGap:3,maxBoxes:3,preferUnseen:true}
const MAIN='MAIN_QUESTION',MF='MAIN_FEEDBACK',INTRO='REDEMPTION_INTRO',
 SELECT='REDEMPTION_SELECT',RETRY='REDEMPTION_QUESTION',RF='REDEMPTION_FEEDBACK',RESULT='RESULT'
function calculateRedemptionSlots(totalQuestions){
 return Math.ceil(totalQuestions/phoenixConfig.questionsPerSlot)
}
function syncSlots(s){
 const n=s.rows.length,total=s.ids.length
 s.totalRedemptionSlots=calculateRedemptionSlots(total)
 s.unlockedRedemptionSlots=n===total?s.totalRedemptionSlots:Math.min(s.totalRedemptionSlots,Math.floor(n/phoenixConfig.questionsPerSlot))
 s.usedRedemptionSlots=s.rows.filter(r=>r.redeemedOnce).length
 s.availableRedemptionSlots=Math.max(0,s.unlockedRedemptionSlots-s.usedRedemptionSlots)
}
function mainRow(id,index,text,ok){
 return {id,questionId:id,originalIndex:index,text,ok,firstAttemptCorrect:ok,finalCorrect:ok,
 wrongAtMainProgress:ok?null:index,redeemedOnce:false,redeemSuccess:null,shownInPhoenixCount:0,
 lastShownInPhoenixEvent:0,redemptionAnswer:null,fixed:false}
}
function initRound(s){
 if(!s.phase){
   s.phase=s.review?(s.feedback?RF:RETRY):(s.feedback?MF:MAIN)
   s.eventNo=0
   s.boxes=[]
   s.rows=s.rows.map((r,i)=>{
    const row=mainRow(r.id,i+1,r.text,r.ok)
    if(r.tried&&!(s.review===r.id&&!s.feedback)){
     row.redeemedOnce=true
     row.finalCorrect=row.fixed=row.redeemSuccess=!!r.fixed
    }
    return row
   })
   s.eventNo=s.rows.filter(r=>r.redeemedOnce).length
   if(s.eventNo)s.lastPhoenix=s.rows.length
 }
 syncSlots(s)
}
function eligibleWrongQuestions(s){
 const n=s.rows.length
 return s.rows.filter(r=>!r.firstAttemptCorrect&&!r.finalCorrect&&!r.redeemedOnce&&
  (n===s.ids.length||n-r.wrongAtMainProgress>=phoenixConfig.minimumQuestionGap))
}
function offerPhoenix(s){
 syncSlots(s)
 const n=s.rows.length,end=n===s.ids.length
 if(!s.availableRedemptionSlots||s.feedback||s.review||s.boxes.length)return false
 if(!end&&(n-(s.lastPhoenix??-Infinity)<phoenixConfig.minimumPhoenixGap))return false
 const candidates=shuffle(eligibleWrongQuestions(s))
 if(!candidates.length)return false
 if(phoenixConfig.preferUnseen)candidates.sort((a,b)=>
  a.shownInPhoenixCount-b.shownInPhoenixCount||a.lastShownInPhoenixEvent-b.lastShownInPhoenixEvent)
 const shown=shuffle(candidates.slice(0,Math.max(1,Math.min(3,phoenixConfig.maxBoxes))))
 s.lastPhoenix=n
 s.eventNo++
 s.boxes=shown.map(r=>r.id)
 for(const r of shown){r.shownInPhoenixCount++;r.lastShownInPhoenixEvent=s.eventNo}
 s.phase=INTRO
 return true
}
function delayed(ms,fn){
 const token=turn,s=session
 timer=setTimeout(()=>{if(view==='quiz'&&session===s&&token===turn)fn()},ms)
}
function phoenixScreen(){
 const s=session
 stopPlayback()
 main.innerHTML=`<section class="phoenix">
 <div class="eventHead">${btn('leave','← Tạm dừng','soft')}<span>Đã làm ${s.rows.length}/${s.ids.length} câu</span></div>
 <div class="fireStage">
 <div class="emberField" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="--x:${(i*37)%97}%;--d:${(i*17)%29/10}s;--shift:${i%2?1:-1}"></i>`).join('')}</div>
 <div class="aura" aria-hidden="true"></div>
 <img src="assets/images/phoenix.png" alt="Phượng hoàng" class="bird">
 <h1>REDEMPTION QUESTION</h1>
 <p>Chọn một hộp để sửa lại một câu sai.</p>
 <div class="boxes" role="group" aria-label="Hộp bí ẩn">${s.boxes.map((_,i)=>`<button type="button" data-go="box:${i}" aria-label="Hộp ${i+1}" ${s.phase===INTRO?'disabled':''}><span>${'<i></i>'.repeat(i+1)}</span></button>`).join('')}</div>
 <div class="eventNote">Lượt chuộc lỗi ${s.usedRedemptionSlots+1}/${s.totalRedemptionSlots} · Mỗi câu chỉ được sửa một lần</div>
 </div></section>`
 addBurst()
 if(s.phase===INTRO)delayed(1120,()=>{
   s.phase=SELECT
   document.querySelectorAll('.boxes button').forEach(b=>b.disabled=false)
   persist()
 })
}
function pickBox(index){
 const s=session
 if(view!=='quiz'||s.phase!==SELECT||!Number.isInteger(index)||!s.boxes[index])return
 const id=s.boxes[index]
 if(!eligibleWrongQuestions(s).some(r=>r.id===id))return
 s.review=id
 s.phase=RETRY
 s.boxes=[]
 stopPlayback()
 persist()
 document.querySelectorAll('.boxes button').forEach((b,i)=>{
   b.disabled=true
   b.classList.add(i===index?'opened':'closed')
 })
 delayed(640,quiz)
}
function canAnswer(){
 return view==='quiz'&&(session.phase===MAIN||session.phase===RETRY)&&!!$('#answer-field')&&!session.feedback
}
function answer(text){
 if(!canAnswer())return
 text=typeof text==='string'?text.trim():{hv:(text?.hv||'').trim(),hz:(text?.hz||'').trim()}
 const s=session,id=s.review||s.ids[s.rows.length]
 const ok=bank[id].han?cnGrade(bank[id],text).ok:!!text&&bank[id].a.some(a=>spelling(a)===spelling(text))
 if(s.phase===RETRY){
   const r=s.rows.find(r=>r.id===id)
   if(!r||r.redeemedOnce||r.firstAttemptCorrect)return
   s.phase=RF
   r.redeemedOnce=true
   r.redemptionAnswer=text
   r.fixed=r.redeemSuccess=r.finalCorrect=ok
 }else{
   s.phase=MF
   s.rows.push(mainRow(id,s.rows.length+1,text,ok))
 }
 syncSlots(s)
 if(ok)delete state.wrong[id]
 else state.wrong[id]=text
 s.text=text
 s.feedback=ok?'good':'bad'
 persist()
 header()
 quiz()
}
function accuracy(s){
 const n=s.ids.length
 const first=s.rows.filter(r=>r.ok).length
 const fixed=s.rows.filter(r=>r.fixed).length
 const failed=s.rows.filter(r=>(r.redeemedOnce||r.tried)&&!r.fixed).length
 return {first,fixed,failed,final:first+fixed,firstAccuracy:first*100/n,finalAccuracy:(first+fixed)*100/n}
}
function advance(){
 const s=session
 if(view!=='quiz'||![MF,RF].includes(s.phase)||!s.feedback)return
 stopPlayback()
 s.feedback=null
 s.text=''
 s.review=null
 s.phase=MAIN
 if(!offerPhoenix(s)&&s.rows.length===s.ids.length){
   s.phase=RESULT
   const stats=accuracy(s)
   const pct=Math.round(stats.finalAccuracy)
   report={...s,...stats,pct,time:Date.now()}
   if(lessons[s.key]&&!(state.done[s.key]?.pct>=pct))state.done[s.key]={pct}
   state.history.unshift(report)
   state.history.length=Math.min(100,state.history.length)
   delete state.drafts[s.key]
   save()
   show('result')
   return
 }
 persist()
 quiz()
}
;
/* ===== extras.js ===== */
'use strict'
function favorite(g){return (state.stars||[]).includes(g.cat+'/'+g.name)}
function toggleStar(i){
 const g=groups[i],k=g.cat+'/'+g.name
 state.stars=favorite(g)?state.stars.filter(x=>x!==k):[...(state.stars||[]),k]
 save();cards()
}
function homePanel(){
 const draft=drafts().find(d=>lang==='all'||d.ids.every(id=>languageFits(lessons[bank[id].lesson]))),ls=groups.filter(languageFits).flatMap(g=>g.parts)
 const next=draft||ls.find(l=>!state.done[l.id])||ls[0]
 const today=state.history.filter(r=>new Date(r.time).toDateString()===new Date().toDateString()).flatMap(r=>r.rows)
 function hub(type,title,count,unit){
  if(lang!=='all')return btn(type,icon(type)+'<span>'+title+'<strong>'+count(lang)+' '+unit+'</strong></span>')
  return '<div class="hub">'+btn(type,icon(type)+title,'hubTitle')+['en','zh'].map(c=>btn('open'+c+':'+type,'<span>'+(c==='en'?'Anh':'Trung')+'</span><b>'+count(c)+'</b>','hubItem')).join('')+'</div>'
 }
 return `<section class="welcome">${landscape()}
 <div class="pick"><small>${draft?'TIẾP TỤC BÀI HỌC':ls.every(l=>state.done[l.id])?'ÔN TẬP':'BÀI HỌC TIẾP THEO'}</small>
 <h1>${esc(next.label)}</h1>
 <p>${draft?draft.rows.length+' / '+draft.ids.length+' câu đã làm':next.ids.length+' câu · '+(next.zh?'Hán Việt & Hán tự':'Việt → Anh')}</p>
 ${btn('start:'+(next.key||next.id),(draft?'Học tiếp':'Bắt đầu học')+icon('arrow'),'begin')}</div>
 ${folio()}
 <div class="quick">
 ${hub('history','Hôm nay',c=>today.filter(x=>inShelf(x.id,c)).length,'câu')}
 ${hub('wrong','Từ sai',c=>shelfErrors(c).length,'từ')}
 ${btn('cat:Đã xong',icon('home')+`<span>Hoàn thành<strong>${ls.filter(l=>state.done[l.id]).length}/${ls.length} bài</strong></span>`)}
 </div></section>`
}
function matches(g,l,q){
 if(!q)return true
 const cn=cnSearch(g,l,q)
 if(cn!==null)return cn
 const normalized=q.replace(/[:·,–-]/g,' ').replace(/\s+/g,' ').trim()
 const code=normalized.match(/^(?:topic\s*|t\s*)?0*(\d+)(?:\s*(?:part|p)\s*0*(\d+))?$/)
 if(code)return !g.zh&&g.n===Number(code[1])&&(!code[2]||Number(l.p)===Number(code[2]))
 const part=normalized.match(/^(.*?)\s*(?:part|\bp)\s*0*(\d+)$/)
 if(part)return +part[2]===Number(l.p)&&(!part[1]||fold(g.name).includes(part[1]))
 return l.search.includes(q)||fold(g.name+' part '+l.p).includes(normalized)
}
let resultTab='all'
function rowType(r){return r.ok?'correct':r.fixed?'fixed':'miss'}
function detail(r){
 if(bank[r.id].han)return cnDetail(r)
 const {id,text,ok,fixed,redeemedOnce,redemptionAnswer,originalIndex}=r
 const item=bank[id],kind=rowType(r)
 return `<article class="wordrow ${kind}">
 <div class="rowtitle"><small>${originalIndex?'Câu '+originalIndex:esc(lessons[item.lesson].label)}</small>
 <h3>${esc(item.q)}</h3><span>${ok?'✓ Đúng':fixed?'↻ Đã sửa đúng':text?'✕ Cần ôn':'Bỏ qua'}</span></div>
 ${ok?`<div class="rightword">${esc(text)} ${listen(id)}</div>`:corrections(text,item,id)}
 ${ipaFor(item,solutionWord(item,text))}
 ${redeemedOnce?`<div class="second ${fixed?'good':'bad'}">Chuộc lỗi · ${fixed?'Đúng':'Chưa đúng'}<strong>${fixed?esc(redemptionAnswer||''):''}</strong></div>${!fixed?corrections(redemptionAnswer,item,null,'Lần sửa') : ''}`:''}
 ${item.a.length>1?`<p>Đáp án được chấp nhận · ${esc(item.a.join(' / '))}</p>`:''}</article>`
}
function suggest(q){
 const box=$('#suggestions')
 box.replaceChildren()
 if(q.length<2||/^(?:topic|part|t|p)?\s*\d/.test(q))return
 const list=[]
 for(const button of document.querySelectorAll('.parts button')){
  const l=lessons[button.dataset.go.split(':')[1]]
  if(fold(l.label).includes(q))continue
  for(const id of l.ids){
   const item=bank[id]
   const names=[item.q,...item.a,...(item.han||[])].map(fold)
   if(!names.some(v=>v.includes(q)))continue
   list.push({id,l,item,rank:names.includes(q)?0:names.some(v=>v.startsWith(q))?1:2})
  }
 }
 box.innerHTML=list.sort((a,b)=>a.rank-b.rank).slice(0,4).map(({id,l,item})=>
  `<div class="match">${btn('start:'+l.id,`<strong>${esc((item.han?item.han.join(' / ')+' · ':'')+item.a.join(' / '))}</strong><span>${esc(item.q)}</span><small>${esc(l.label)}</small>`)} ${listen(id)}</div>`).join('')
}
;
/* ===== bilingual.js ===== */
'use strict'
function addChinese(){
 const byName=new Map()
 for(const t of CN_DATA){
   if(t.id==='t8')continue
   if(t.id==='t122'||t.id==='t231')t.questions=[...CN_DATA.find(l=>l.id===(t.id==='t122'?'t123':'t232')).questions.filter(q=>!q.customId),...t.questions.filter(q=>q.customId)]
   const [title,part]=t.title.split(' part ')
   const name=title.includes('HSK')?title.split('Tiếng Trung ')[1]:'Bộ thủ'
   const cat=name==='Bộ thủ'?name:'HSK',key='cn-'+t.id
   if(!byName.has(name))byName.set(name,{name,cat,zh:true,n:0,image:t.image,parts:[]})
   const group=byName.get(name),ids=[]
   t.questions.forEach((q,i)=>{
    const id=q.customId||key+'_'+i
    ids.push(id)
    bank[id]={q:q.q.trim(),a:q.hanviet.map(x=>x.trim()),han:q.hantu.map(x=>x.trim()),lesson:key}
   })
   const label=name+' · Part '+part
   lessons[key]={id:key,ids,p:part,label,zh:true,search:fold([label,...ids.flatMap(i=>[bank[i].q,...bank[i].han,...bank[i].a])].join(' | '))}
   group.parts.push(lessons[key])
 }
 const sort=new Intl.Collator('vi',{numeric:true}).compare
 const ordered=[...byName.values()].sort((a,b)=>Number(a.name==='Bộ thủ')-Number(b.name==='Bộ thủ')||sort(a.name,b.name))
 for(const g of ordered){g.parts.sort((a,b)=>sort(a.p,b.p));groups.push(g)}
}
function cnGrade(item,text){
 const hv=text?.hv||'',hz=text?.hz||''
 const v=item.a.some(x=>spelling(x.trim())===spelling(hv.trim()))
 const z=item.han.some(x=>x.normalize()===hz.trim().normalize())
 return {hv,hz,v,z,ok:v&&z}
}
function solutionWord(item,text){
 return item.han?closest(text?.hz?.trim()||'',{a:item.han}).target:closest(text,item).target
}
function cnAnswers(item,text,id){
 const {hv,hz,v,z}=cnGrade(item,text)
 function line(name,value,options,ok){
  const d=closest(value.trim(),{a:options})
  function format(side){
   return d.edits.map(op=>op.kind==='equal'?esc(op[side]):op[side]?'<'+'mark>'+esc(op[side].replace(/\s/g,'␣'))+'</mark>':'').join('')
  }
  return `<div class="cnline ${ok?'yes':'no'}"><b>${ok?'✓':'✕'} ${name}</b>
  <div class="cnval">${value?format('from'):'—'}</div>
  <div class="cngold">${format('to')}${options.length>1?' / '+esc(options.filter(a=>a!==d.target).join(' / ')):''}</div></div>`
 }
 return `<div class="cncompare"><div class="cnline cap"><span>Đối chiếu</span><span>Bạn nhập</span><span>Đáp án</span></div>
 ${line('Hán Việt',hv,item.a,v)}${line('Hán tự',hz,item.han,z)}</div>${view==="quiz"?"":readout(id)+btn("strokes:"+id,"<span>永</span> Xem cách viết","inkBtn")}`
}
function cnDetail(r){
 const item=bank[r.id]
 return `<article class="wordrow ${rowType(r)}"><div class="rowtitle"><small>${r.originalIndex?'Câu '+r.originalIndex+' · ':''}${esc(lessons[item.lesson].label)}</small><span>${r.ok?'✓ Đúng':r.fixed?'↻ Đã sửa đúng':'Cần ôn'}</span></div><h3>${esc(item.q)} ${listen(r.id)}</h3>
 ${cnAnswers(item,r.text,r.id)}
 ${r.redeemedOnce?'<p>Chuộc lỗi · '+(r.fixed?'Đã sửa đúng':'Chưa đúng')+'</p>'+cnAnswers(item,r.redemptionAnswer,r.id):''}</article>`
}
function fieldReport(r){
 const rows=r.rows.filter(row=>bank[row.id].han)
 if(!rows.length)return ''
 const grade=(row,final)=>cnGrade(bank[row.id],final&&row.fixed?row.redemptionAnswer:row.text)
 return `<div class="fieldsReport"><b>Tiếng Trung · ${rows.length} câu</b><span>Lần đầu</span><span>Cuối bài</span>${[['Hán Việt','v'],['Hán tự','z'],['Đúng cả hai','ok']].map(([name,k])=>`<b>${name}</b>${[false,true].map(end=>`<strong>${rows.filter(row=>grade(row,end)[k]).length}/${rows.length}</strong>`).join('')}`).join('')}</div>`
}
function cnInput(s){
 return `<div class="cnInputs"><label><b>Hán Việt</b><input id="answer-field" enterkeyhint="next" autocomplete="off" maxlength="200" lang="vi" autocapitalize="off" spellcheck="false" placeholder="Nhập âm Hán Việt" value="${esc(s.text?.hv||'')}" enterkeyhint="next"></label>
 <label><b>Hán tự</b><input id="han-field" enterkeyhint="done" lang="zh-Hans" autocomplete="off" maxlength="200" spellcheck="false" placeholder="Nhập chữ Hán" value="${esc(s.text?.hz||'')}" enterkeyhint="done"></label></div>`
}
function readCN(){return {hv:$('#answer-field').value,hz:$('#han-field').value}}
function cnSearch(g,l,q){
 const match=q.replace(/[:·,–()-]/g,' ').trim().match(/^hsk\s*(\d)(?:\s*phan\s*(\d))?(?:\s*(?:part|p)\s*0*(\d+))?$/)
 if(!match)return null
 return g.name.startsWith('HSK'+match[1])&&(!match[2]||g.name.includes('Phần '+match[2]))&&(!match[3]||parseInt(l.p)===+match[3])
}
function languageFits(x){return lang==='all'||(lang==='zh')===!!x.zh}
function changeLanguage(code){
 lang=state.lang=code
 category='Tất cả';query='';page=1
 save();home()
}
function langMenu(){
 return `<div class="languages" role="group" aria-label="Chọn ngôn ngữ">${[['all','Tất cả'],['en','Tiếng Anh'],['zh','Tiếng Trung']].map(([code,name])=>`<button data-go="lang:${code}" aria-pressed="${lang===code}">${code==='all'?'':`<em>${code==='en'?'Aa':'汉'}</em>`}${name}</button>`).join('')}</div>`
}
function cols(){return matchMedia('(max-width:740px)').matches?1:matchMedia('(max-width:1000px)').matches?2:3}
let page=1,layoutCols=0,lang='all'
function paginate(list){
 layoutCols=cols()
 const n=layoutCols*7,pages=Math.max(1,Math.ceil(list.length/n))
 page=Math.max(1,Math.min(page,pages))
 const links=Array.from({length:pages},(_,i)=>btn('page:'+(i+1),i+1,page===i+1?'selected':'')).join('')
 $('.pages').innerHTML=pages>1?`${page>1?btn('page:'+(page-1),'‹ Trước'):''}${links}${page<pages?btn('page:'+(page+1),'Sau ›'):''}`:''
 return list.slice((page-1)*n,page*n)
}
function trackProgress(s){
 const total=s.ids.length,now=s.rows.length,prev=now-(s.feedback&&!s.review?1:0)
 return `<div class="journey" role="progressbar" aria-label="Câu đã làm" aria-valuemin="0" aria-valuenow="${now}" aria-valuemax="${total}"><div class="trackFill" style="--from:${Math.max(0,prev)*100/total}%;--to:${now*100/total}%"></div></div>`
}
;

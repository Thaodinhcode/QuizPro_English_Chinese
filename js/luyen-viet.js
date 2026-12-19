'use strict';
/* ===== ink-grade.js ===== */
'use strict'
// Compare the pen trajectory with the ordered medians in the offline character pack.
// Distances use 1024-unit paper coordinates, independent of screen size and pen width.
const InkGrade=(()=>{
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 function sample(points){
  const lengths=[0]
  for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+dist(points[i],points[i-1]))
  const length=lengths.at(-1),path=[]
  let j=1
  for(let k=0;k<=24;k++){
   const x=length*k/24
   while(j+1<points.length&&lengths[j]<x)j++
   const a=points[j-1],b=points[j]||a,r=(x-lengths[j-1])/(lengths[j]-lengths[j-1]||1)
   path.push([a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r])
  }
  return {path,length}
 }
 function score(a,b,reverse){
  const ratio=a.length/Math.max(b.length,1)
  if(ratio<.48||ratio>1.8||a.length<15)return Infinity
  let mean=0,peak=0,angle=0
  const ref=i=>b.path[reverse?24-i:i]
  for(let i=0;i<=24;i++){
   const d=dist(a.path[i],ref(i))
   mean+=d/25;peak=Math.max(peak,d)
   if(i%4===0&&i){
    const [x,y]=a.path[i],[u,v]=a.path[i-4],[m,n]=ref(i),[p,q]=ref(i-4)
    const dot=(x-u)*(m-p)+(y-v)*(n-q)
    angle+=Math.max(0,1-dot/Math.max(1,Math.hypot(x-u,y-v)*Math.hypot(m-p,n-q)))/6
   }
  }
  const tol=Math.min(118,63+b.length*.11)
  if(peak>tol*1.75||angle>.48)return Infinity
  return (mean*.72+peak*.28)/tol+.48*angle+.22*Math.abs(Math.log(ratio))
 }
 function create(data){
  const refs=data.medians.map(m=>sample(m.map(([x,y])=>[x,900-y])))
  return (points,index)=>{
   if(index>=refs.length)return 'Thừa nét'
   const a=sample(points)
   if(a.length<15)return 'Nét quá ngắn'
   let best=Infinity,match=-1,back=false
   refs.forEach((b,j)=>{
    for(const rev of [false,true]){
     const s=score(a,b,rev)+(j===index?0:.085)
     if(s<best){best=s;match=j;back=rev}
    }
   })
   if(best>1)return 'Sai vị trí hoặc hình nét'
   if(match!==index)return 'Sai thứ tự · giống nét '+(match+1)+(back?' (ngược)':'')
   return back?'Ngược chiều':''
  }
 }
 function diagram(data,index,actual){
  const median=data.medians[index]
  if(!median)return ''
  const line=median.map(([x,y])=>[x,900-y]),start=line[0],end=line.at(-1)
  return `<svg class="traceGuide" viewBox="0 0 1024 1024" aria-label="Mẫu nét ${index+1}">
  <g transform="translate(0 900) scale(1 -1)">${data.strokes.map((d,i)=>`<path fill="${i===index?'#a9d9cd':'#e2e5e9'}" d="${d}"/>`).join('')}</g>
  ${actual?.length?`<polyline points="${actual.join(' ')}" fill="none" stroke="#cf4157" stroke-width="22" stroke-linecap="round" opacity=".85"/>`:''}
  <polyline points="${line.join(' ')}" fill="none" stroke="#086951" stroke-width="18" pathLength="1" stroke-dasharray="1"/>
  <circle cx="${start[0]}" cy="${start[1]}" r="28" fill="#086951"/><circle cx="${end[0]}" cy="${end[1]}" r="22" fill="#fff" stroke="#086951" stroke-width="12"/></svg>`
 }
 return {create,diagram}
})()
;
/* ===== ink-log.js ===== */
'use strict'
// Keep stroke samples out of the quiz save. Read only the selected character's paths.
const InkLog=(()=>{
 let connection,queue=Promise.resolve(),volatile=false
 const scratch=new Map()
 function db(){
  if(!connection)connection=new Promise((resolve,reject)=>{
   const req=indexedDB.open('QuizProInkHistory',1)
   req.onupgradeneeded=()=>{
    const database=req.result
    database.createObjectStore('letters',{keyPath:'c'})
    database.createObjectStore('events',{autoIncrement:true}).createIndex('letter','c')
   }
   req.onsuccess=()=>resolve(req.result)
   req.onerror=()=>reject(req.error)
  })
  return connection
 }
 async function transaction(stores,mode,fn){
  const database=await db()
  return new Promise((resolve,reject)=>{
   const tx=database.transaction(stores,mode)
   const output=fn(tx)
   tx.oncomplete=()=>resolve(output?.result)
   tx.onabort=()=>reject(tx.error)
  })
 }
 function change(old,event){
  if(!event.issue)return old&&{...old,reviewed:true}
  return {c:event.c,at:event.at,count:(old?.count||0)+1,reviewed:false,index:event.index,issue:event.issue}
 }
 function record(event){
  queue=queue.then(async()=>{
   try{
    if(volatile)throw Error()
    await transaction(['letters','events'],'readwrite',tx=>{
     const store=tx.objectStore('letters'),get=store.get(event.c)
     get.onsuccess=()=>{
      const row=change(get.result,event)
      if(row)store.put(row)
      if(event.issue)tx.objectStore('events').add(event)
     }
    })
   }catch{
    volatile=true
    const item=scratch.get(event.c)||{events:[]}
    item.row=change(item.row,event)
    if(event.issue)item.events.unshift(event)
    scratch.set(event.c,item)
    const warning=document.querySelector('#inkLog .saveWarning,#inkDialog[open] .saveWarning')
    if(warning)warning.hidden=false
   }
  })
  return queue
 }
 function miss(c,index,issue,points,source){
  const n=Math.min(points.length,96)
  const path=Array.from({length:n},(_,i)=>points[Math.round(i*(points.length-1)/Math.max(1,n-1))].map(Math.round))
  return record({c,index,issue,path,source,at:Date.now()})
 }
 const pass=c=>record({c})
 async function read(c){
  await queue
  let data=[]
  try{
   data=c?await transaction(['events'],'readonly',tx=>tx.objectStore('events').index('letter').getAll(c)):
    await transaction(['letters'],'readonly',tx=>tx.objectStore('letters').getAll())
  }catch{volatile=true}
  if(c)return [...(scratch.get(c)?.events||[]),...data.reverse()]
  const rows=new Map(data.map(a=>[a.c,a]))
  for(const [letter,item] of scratch)if(item.row)rows.set(letter,{...item.row,count:item.row.count+(rows.get(letter)?.count||0)})
  return [...rows.values()].sort((a,b)=>b.at-a.at)
 }
 const date=at=>new Date(at).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
 const sessionKey='quizpro.ink.batch.1'
 let pending=null
 function saveBatch(batch){
  pending=batch
  try{
   if(batch)localStorage.setItem(sessionKey,JSON.stringify(batch))
   else localStorage.removeItem(sessionKey)
  }catch{ /* Keep the in-memory session if browser storage is unavailable. */ }
 }
 function resumeBatch(items){
  try{
   const batch=pending||JSON.parse(localStorage.getItem(sessionKey))
   const known=new Set(items.map(x=>x.c))
   if(batch?.letters?.length&&Array.isArray(batch.results)&&batch.results.length<batch.letters.length&&
      batch.letters.every(c=>known.has(c))&&batch.results.every(x=>['pass','miss','skip'].includes(x)))return batch
  }catch{}
  return null
 }
 function open(){
  if(document.querySelector('#inkLog'))return
  const modal=document.createElement('dialog')
  modal.id='inkLog'
  modal.setAttribute('aria-label','Lịch sử luyện viết')
  modal.innerHTML=`<div class="logHead"><button id="logBack" aria-label="Quay lại" hidden>‹</button><h2>Lịch sử luyện viết</h2><button id="logClose">Đóng ×</button></div>
   <p class="saveWarning" hidden>Không lưu được trên thiết bị. Lỗi mới chỉ được giữ đến khi tải lại trang.</p><div class="logContent"></div>`
  document.body.append(modal)
  const root=modal.querySelector('.logContent'),back=modal.querySelector('#logBack')
  let focusChar='',filter='all',query='',page=0,seq=0,pen,resize
  let autoTimer
  function cleanup(){
   clearTimeout(autoTimer)
   ++seq;resize?.disconnect()
   if(pen){pen.cancelQuiz();pen.events.abort();pen=null}
  }
  modal.querySelector('#logClose').onclick=()=>modal.close()
  modal.onclose=()=>{cleanup();modal.remove()}
  modal.showModal()
  function frame(html,parent){
   root.innerHTML=html
   modal.querySelector('.saveWarning').hidden=!volatile
   back.hidden=!parent;back.onclick=parent||null
   modal.scrollTop=0
  }
  async function list(){
   cleanup()
   const run=seq,items=await read()
   if(run!==seq)return
   if(!items.length){
    frame('<div class="logEmpty"><strong>Chưa có chữ viết sai</strong><p>Khi bạn viết sai trong Tập viết hoặc Tự viết, nét sai sẽ được lưu ở đây để ôn lại.</p></div>')
    return
   }
   const saved=resumeBatch(items)
   frame(`${saved?`<button id="continueBatch">Tiếp tục · Chữ ${saved.results.length+1}/${saved.letters.length} ›</button>`:''}<div class="logFilters"><button data-filter="all">Tất cả · ${items.length}</button><button data-filter="todo">Cần ôn · ${items.filter(x=>!x.reviewed).length}</button><button data-filter="ok">Đã ôn</button></div>
    <input type="search" id="inkSearch" aria-label="Tìm chữ Hán" placeholder="Tìm chữ Hán…" value="${esc(query)}"><button class="logAction" id="allInk"></button><div class="logRows"></div><div class="logPages"></div>`)
   if(saved)root.querySelector('#continueBatch').onclick=()=>playBatch(saved)
   function render(){
    const filtered=items.filter(x=>(filter==='all'||x.reviewed===(filter==='ok'))&&(!query||query.includes(x.c)))
    const all=root.querySelector('#allInk')
    all.hidden=!filtered.length
    const caption=query?'Ôn kết quả tìm kiếm':filter==='todo'?'Ôn tất cả chữ cần ôn':filter==='ok'?'Ôn lại nhóm đã ôn':'Ôn tất cả chữ sai'
    all.innerHTML=`<span>${caption}</span><b>${filtered.length} chữ →</b>`
    all.onclick=()=>playBatch({letters:filtered.map(item=>item.c),results:[]})
    const pages=Math.ceil(filtered.length/10)
    page=Math.max(0,Math.min(page,pages-1))
    root.querySelectorAll('[data-filter]').forEach(btn=>{
     btn.setAttribute('aria-pressed',filter===btn.dataset.filter)
     btn.onclick=()=>{filter=btn.dataset.filter;page=0;render()}
    })
    root.querySelector('.logRows').innerHTML=filtered.slice(page*10,page*10+10).map(x=>`<button data-letter="${esc(x.c)}"><b lang="zh">${esc(x.c)}</b><span>${x.reviewed?'✓ Đã ôn':'Cần ôn'} · ${x.count} lần sai<small>Nét ${x.index+1} · ${esc(x.issue)}</small><time>${date(x.at)}</time></span><i>›</i></button>`).join('')||'<p>Không có chữ phù hợp.</p>'
    root.querySelectorAll('[data-letter]').forEach(btn=>btn.onclick=()=>{focusChar=btn.dataset.letter;detail(focusChar)})
    const pager=root.querySelector('.logPages')
    pager.innerHTML=pages>1?`<button ${page?'':'disabled'}>Trước</button>${page+1} / ${pages}<button ${page+1<pages?'':'disabled'}>Sau</button>`:''
    pager.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{page+=i?1:-1;render();modal.scrollTop=0})
   }
   root.querySelector('input').oninput=e=>{query=e.target.value.trim();page=0;render()}
   render()
  }
  async function detail(c){
   cleanup()
   const run=seq
   frame('<p>Đang mở nét viết…</p>',list)
   const events=await read(c)
   if(run!==seq)return
   if(!events.length)return list()
   let data
   try{data=(await loadPack(GLYPHS[c]))[c]}catch{}
   if(run!==seq)return
   frame(`<div class="logTitle"><b lang="zh">${esc(c)}</b><span>${events.length} lần sai<small>${new Set(events.map(e=>e.index)).size} vị trí cần xem</small></span><button class="logAction" ${data?'':'disabled'}>Ôn lại</button></div>
    <div id="logPreview"></div>
    <label class="logSelect">Xem lỗi <select aria-label="Chọn lần viết sai">${events.map((e,i)=>`<option value="${i}">${i+1}. Nét ${e.index+1} · ${esc(e.issue)} · ${date(e.at)}</option>`).join('')}</select></label>
    <div class="logPages"><button id="newer">Mới hơn</button><span></span><button id="older">Cũ hơn</button></div>`,list)
   const select=root.querySelector('select')
   function display(i){
    const e=events[i],extra=data&&e.index>=data.strokes.length
    select.value=String(i)
    const picture=!data?'<p>Chưa tải được mẫu. Hãy kiểm tra gói ngoại tuyến.</p>':extra?
     `<svg class="traceGuide" viewBox="0 0 1024 1024"><g transform="translate(0 900) scale(1 -1)" fill="#dee5eb">${data.strokes.map(d=>`<path d="${d}"/>`).join('')}</g><polyline points="${e.path.join(' ')}" fill="none" stroke="#cf4157" stroke-width="24"/></svg>`:InkGrade.diagram(data,e.index,e.path)
    root.querySelector('#logPreview').innerHTML=`<strong>Nét ${e.index+1} · ${esc(e.issue)}</strong><small>${esc(e.source)} · ${date(e.at)}</small>${picture}
     <p>${extra?'Nét đỏ bị thừa. Chữ này chỉ có '+data.strokes.length+' nét.':data?'Đỏ là nét bạn viết. Theo mẫu xanh từ chấm đặc đến vòng tròn rỗng.':''}</p>`
    const graph=root.querySelector('#logPreview svg')
    if(graph&&e.path.length>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     const ns='http://www.w3.org/2000/svg'
     const dot=document.createElementNS(ns,'circle'),motion=document.createElementNS(ns,'animateMotion')
     dot.setAttribute('r','19');dot.setAttribute('fill','#d02546');dot.setAttribute('stroke','#fff');dot.setAttribute('stroke-width','4')
     motion.setAttribute('path','M'+e.path.join(' L'));motion.setAttribute('dur','2s');motion.setAttribute('repeatCount','indefinite')
     dot.append(motion);graph.append(dot)
    }
    root.querySelector('.logPages span').textContent=(i+1)+' / '+events.length
    root.querySelector('#newer').disabled=i===0;root.querySelector('#older').disabled=i===events.length-1
    root.querySelector('#newer').onclick=()=>display(i-1);root.querySelector('#older').onclick=()=>display(i+1)
   }
   select.onchange=()=>display(+select.value)
   root.querySelector('.logAction').onclick=()=>retry(c,data)
   display(0)
  }
  function summary(batch){
   cleanup();saveBatch(null)
   const {letters,results}=batch
   const remaining=letters.filter((_,i)=>results[i]!=='pass')
   const skipped=results.filter(x=>x==='skip').length
   frame(`<section class="inkFinish"><small>KẾT QUẢ LUYỆN VIẾT</small>
    <h3>${letters.length-remaining.length}/${letters.length} chữ đúng trọn lượt</h3>
    <p>${remaining.length-skipped} chữ còn sai · ${skipped} chữ bỏ qua</p>
    ${remaining.length?`<div lang="zh">${esc(remaining.join(' '))}</div><button class="logAction" id="repeatMiss">Ôn lại ${remaining.length} chữ này</button>`:'<p>✓ Bạn đã viết đúng toàn bộ chữ trong lượt này.</p>'}
    <button id="returnList">Về danh sách</button></section>`,list)
   root.querySelector('#returnList').onclick=list
   const again=root.querySelector('#repeatMiss')
   if(again)again.onclick=()=>playBatch({letters:remaining,results:[]})
  }
  async function playBatch(batch){
   cleanup()
   const {letters,results}=batch,index=results.length
   if(index===letters.length)return summary(batch)
   saveBatch(batch)
   const c=letters[index],run=seq
   frame(`<p role="status">Đang mở chữ ${index+1} / ${letters.length}…</p>`,list)
   let data
   try{data=(await loadPack(GLYPHS[c]))[c]}catch{}
   if(run!==seq||!modal.open)return
   if(!data){
    frame(`<p>Chưa tải được mẫu chữ ${esc(c)}. Hãy kiểm tra gói ngoại tuyến.</p><div class="logPages"><button id="skipLoad">Bỏ qua</button><button id="retryLoad" class="logAction">Thử lại</button></div>`,list)
    root.querySelector('#retryLoad').onclick=()=>playBatch(batch)
    root.querySelector('#skipLoad').onclick=()=>{results.push('skip');playBatch(batch)}
    return
   }
   await retry(c,data,batch)
  }
  async function retry(c,data,batch=null){
   cleanup()
   const run=seq
   const index=batch?.results.length||0,total=batch?.letters.length||1
   const title=batch?`Chữ ${index+1} / ${total} · ${data.strokes.length} nét`:`Ôn lại · ${data.strokes.length} nét`
   frame(`<div class="logTitle"><b lang="zh">${esc(c)}</b><span>${title}<small>${batch?'Viết xong sẽ tự chuyển.':'Viết đúng trọn lượt để đánh dấu đã ôn.'}</small></span></div>
    ${batch?`<progress class="batchProgress" max="${total}" value="${index}" aria-label="Số chữ hoàn thành"></progress>`:''}
    <div id="reviewPaper"></div><p role="status">Viết nét đầu tiên.</p>
    <div class="logPages"><button id="logAgain">Viết lại</button>${batch?'<button id="skipInk">Bỏ qua</button>':''}<button class="logAction">${batch?'Tạm dừng':'Danh sách'}</button></div>`,batch?list:()=>detail(c))
   const paper=root.querySelector('#reviewPaper'),status=root.querySelector('[role=status]')
   let size=paper.clientWidth,completed=false
   const again=root.querySelector('#logAgain'),skip=root.querySelector('#skipInk')
   again.onclick=()=>retry(c,data,batch)
   root.querySelector('.logAction').onclick=list
   if(skip)skip.onclick=()=>{
    if(completed||seq!==run)return
    batch.results.push('skip');playBatch(batch)
   }
   pen=new PracticeWriter('reviewPaper',{width:size,height:size,padding:12,showCharacter:false,showOutline:true,strokeColor:'#23324a',drawingColor:'#23324a',outlineColor:'#e0e4eb',highlightColor:'#db4051',charDataLoader:()=>data})
   await pen.setCharacter(c)
   if(run!==seq)return
   resize=new ResizeObserver(()=>{const n=paper.clientWidth;if(run===seq&&n&&n!==size){size=n;pen.updateDimensions({width:n,height:n})}})
   resize.observe(paper)
   let errors=0
   const check=InkGrade.create(data)
   pen.quiz({acceptBackwardsStrokes:false,markStrokeCorrectAfterMisses:false,showHintAfterMisses:2,
    onMistake(e){
     if(run!==seq)return
     errors++
     const path=e.drawnPath.points.map(p=>[p.x,900-p.y])
     const issue=e.isBackwards?'Ngược chiều':check(path,e.strokeNum)||'Cần chỉnh đường nét'
     status.textContent='Nét '+(e.strokeNum+1)+' · '+issue
     miss(c,e.strokeNum,issue,path,'Ôn lại')
    },
    onCorrectStroke(e){if(run===seq)status.textContent='✓ Đúng nét '+(e.strokeNum+1)+' / '+data.strokes.length},
    onComplete(){
     if(run!==seq)return
     if(!errors)pass(c)
     if(batch){
      if(completed)return
      completed=true;again.disabled=skip.disabled=true
      batch.results.push(errors?'miss':'pass')
      root.querySelector('progress').value=index+1
      saveBatch(index+1<total?batch:null)
      status.textContent=errors?'Đã viết xong · Cần ôn lại':'✓ Đúng toàn bộ nét'
      autoTimer=setTimeout(()=>{if(run===seq&&modal.open)playBatch(batch)},800)
      return
     }
     status.textContent=errors?'Hoàn thành · Sai '+errors+' lần. Thử lại một lượt không lỗi nhé.':'✓ Đã ôn · Đúng toàn bộ nét'
    }})
  }
  list()
 }
 return {open,miss,pass}
})()
;

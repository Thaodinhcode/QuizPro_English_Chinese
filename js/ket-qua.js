'use strict';
/* ===== summary.js ===== */
'use strict'
const reviewTypes={all:'Tất cả',miss:'Cần ôn',fixed:'Đã sửa đúng',correct:'Đúng lần đầu'}
function reviewValue(r){
 const x=bank[r.id]
 return solutionWord(x,r.fixed?r.redemptionAnswer:r.text||'')
}
function result(){
 const r=report,s=accuracy(r),n=r.ids.length,miss=n-s.final,pct=Math.round(s.finalAccuracy)
 const zh=r.rows.filter(a=>bank[a.id].han)
 const en=r.rows.filter(a=>!bank[a.id].han)
 const prev=state.history.find(a=>a.key===r.key&&a.time<r.time&&a.ids.length===n&&a.ids.every(id=>r.ids.includes(id)))
 const diff=prev?pct-Math.round(accuracy(prev).finalAccuracy):0
 let streak=0,best=0
 for(const a of r.rows){streak=a.ok?streak+1:0;best=Math.max(best,streak)}
 const split=[['correct',s.first,'✓'],['fixed',s.fixed,'↻'],['miss',miss,'×']]
 const date=new Date(r.time).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
 const compare=prev?(diff===0?'Bằng lần trước':(diff>0?'Tăng ':'Giảm ')+Math.abs(diff)+' điểm phần trăm so với lần trước.'):''
 const small=(title,value)=>`<div><span>${title}</span><b>${value}</b></div>`
 main.innerHTML=`<div class="recap report16">
 <section class="rHero">${landscape()}
 <div class="rIntro"><div><div class="rKicker">${icon('book')} TỔNG KẾT · ${zh.length?en.length?'SONG NGỮ':'TIẾNG TRUNG':'TIẾNG ANH'}</div>
 <h1>${esc(r.label)}</h1><time>${date}</time>
 <p>${miss?`Còn <b>${miss} câu</b> cần ôn.`:s.fixed?'Bạn đã sửa đúng tất cả câu sai.':'Bạn đã đúng tất cả ngay lần đầu.'} ${compare}</p></div>
 <div class="rDial"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="53"/><circle cx="60" cy="60" r="53" pathLength="100" stroke-dasharray="${s.finalAccuracy} 100"/></svg><strong>${pct}%</strong><span>${s.final}/${n} đúng</span></div></div>
 <div class="rActions">${miss?btn('retry','Ôn '+miss+' câu sai '+icon('arrow'),'rStart'):''}${btn('again','Làm lại bài',miss?'':'rStart')}${btn('leave','Thư viện')}</div></section>
 <div class="rTiles">${split.map(([k,count,mark])=>btn('inspect:'+k,`<i>${mark}</i><b>${count}</b><span>${reviewTypes[k]}</span>`,k)).join('')}</div>
 <section class="rMetrics">${small('Lần đầu → Cuối bài',Math.round(s.firstAccuracy)+'% → '+pct+'%')}${small('Chuỗi đúng dài nhất',best+' câu')}${small('Phượng hoàng',s.fixed+s.failed?s.fixed+'/'+(s.fixed+s.failed)+' lần sửa đúng':'Chưa sử dụng')}</section>
 ${zh.length?`<div class="rFields">${[['Hán Việt','v'],['Hán tự','z']].map(([label,k])=>{
 const count=end=>zh.filter(a=>cnGrade(bank[a.id],end&&a.fixed?a.redemptionAnswer:a.text)[k]).length
 const final=count(true)
 return `<div><strong>${label}</strong><span>${count(false)} → <b>${final}/${zh.length}</b> đúng</span><progress max="${zh.length}" value="${final}" aria-label="${label}"></progress></div>`
 }).join('')}</div>`:''}
 <section id="reviewList"><div class="rHead"><h2>Xem lại từng câu</h2><label>${icon('find')}<input type="search" id="reviewSearch" placeholder="Tìm từ, nghĩa, số câu…" aria-label="Tìm trong bài"></label></div>
 <div class="tabs"></div><div class="answers"></div></section></div>`
 $('#reviewSearch').oninput=()=>showRows(resultTab)
 showRows('all')
}
function showRows(tab){
 if(tab!==resultTab)$('#reviewSearch').value=''
 resultTab=tab
 const rows=report.rows.map((a,i)=>({...a,originalIndex:i+1}))
 const q=fold($('#reviewSearch').value)
 $('.tabs').innerHTML=Object.entries(reviewTypes).map(([k,v])=>`<button data-go="filter:${k}" aria-pressed="${tab===k}" class="${tab===k?'selected':''}">${v} ${k==='all'?rows.length:rows.filter(a=>rowType(a)===k).length}</button>`).join('')
 const list=rows.filter(a=>{
 const x=bank[a.id]
 return (tab==='all'||rowType(a)===tab)&&(!q||String(a.originalIndex)===q||fold([x.q,...x.a,...(x.han||[]),PIN[a.id]||'',a.text?.hv,a.text?.hz,typeof a.text==='string'?a.text:''].join(' ')).includes(q))
 })
 $('.answers').innerHTML=list.map(a=>{
 const x=bank[a.id],w=reviewValue(a),k=rowType(a)
 return `<article class="rAnswer ${k}"><div class="rLine"><button class="rExpand" aria-expanded="false"><i>${a.originalIndex}</i><span><b>${esc(w)}</b>${x.han?' · '+esc(x.a[0]):''}<small>${esc(x.q)}</small></span><em>${reviewTypes[k]}</em></button><button class="rPlay" aria-label="Nghe ${esc(w)}">${icon('sound')}</button></div><div hidden class="rBody"></div></article>`
 }).join('')||'<p role="status">Không có câu phù hợp. Hãy thử bộ lọc khác.</p>'
 main.querySelectorAll('.rAnswer').forEach((el,i)=>{
 const a=list[i],id=a.id,b=el.querySelector('.rExpand'),box=el.querySelector('.rBody')
 el.querySelector('.rPlay').onclick=()=>speak(reviewValue(a),null,id)
 b.onclick=async()=>{
  box.hidden=!box.hidden;b.setAttribute('aria-expanded',String(!box.hidden))
  if(box.hidden||box.childElementCount)return
  box.innerHTML=detail(a)
  try{
   const entries=window.ENTRIES||await loadPack('entries')
   const [w,,ex,vi,h]=entries[id]
   box.insertAdjacentHTML('beforeend',`<button class="rExample">${icon('sound')}<span>${marked(ex,w,!!bank[id].han)}<small>${esc(vi)}</small></span></button>`)
   if(!h){box.querySelector('.rExample').disabled=true;return}
   box.querySelector('.rExample').onclick=()=>speak('',null,id,1,h)
  }catch{box.insertAdjacentHTML('beforeend','<p>Chưa tải được ví dụ ngoại tuyến.</p>')}
 }
 })
}
;
/* ===== shelves.js ===== */
'use strict'
function wrong(){renderShelf(true)}
function historyPage(){renderShelf(false)}
const pageSize182=10
function mountPager(host,index,total,go){
 if(total<2)return
 const row=document.createElement('div')
 row.className='quickPages'
 row.innerHTML=`<button data-shift="-1" aria-label="Trang trước" ${index?'':'disabled'}>‹</button>
 <button class="pagePick" aria-haspopup="dialog" aria-label="Chọn trang, hiện tại ${index+1} trên ${total}"><b>${index+1}</b> / ${total}<i></i></button>
 <button data-shift="1" aria-label="Trang sau" ${index+1===total?'disabled':''}>›</button>`
 host.append(row)
 const [prev,trigger,next]=row.children
 prev.onclick=()=>go(index-1)
 next.onclick=()=>go(index+1)
 trigger.onclick=()=>{
  const box=document.createElement('dialog')
  box.className='pagePopup'
  box.setAttribute('aria-label','Chọn trang')
  document.body.append(box)
  let first=Math.floor(index/20)*20,ranges=false
  const label=p=>(p+1)+'–'+Math.min(p+20,total)
  function draw(){
   const count=ranges?Math.ceil(total/20):Math.min(20,total-first)
   box.innerHTML=`<div class="pageTop">${total<=20?'<strong>Chọn trang</strong>':`<button class="rangeToggle">${ranges?'‹ Quay lại':'Trang '+label(first)+' ▾'}</button>`}<button class="dismissPage" aria-label="Đóng">×</button></div>
   <div class="pageCells ${ranges?'ranges':''}">${Array.from({length:count},(_,i)=>{
    const n=ranges?i*20:first+i
    return `<button data-page="${n}" ${(ranges?n===first:n===index)?'aria-current="page"':''}>${ranges?label(n):n+1}</button>`
   }).join('')}</div>`
   if(box.open){
    position()
    const chosen=box.querySelector('[aria-current]')||box.querySelector('[data-page]')
    chosen.focus({preventScroll:true})
    chosen.scrollIntoView({block:'nearest'})
   }
  }
  function position(){
   const r=trigger.getBoundingClientRect()
   const h=box.offsetHeight,w=box.offsetWidth
   const top=innerHeight-r.bottom>=h+14?r.bottom+7:r.top-h-7
   box.style.top=Math.max(6,Math.min(top,innerHeight-h-6))+'px'
   box.style.left=Math.max(6,Math.min(innerWidth-w-6,(r.left+r.right-w)/2))+'px'
  }
  box.onclick=e=>{
   if(e.target===box){
    const r=box.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()
    return
   }
   const b=e.target.closest('button')
   if(!b)return
   if(b.classList.contains('dismissPage'))return box.close()
   if(b.classList.contains('rangeToggle')){ranges=!ranges;draw();return}
   const n=Number(b.dataset.page)
   if(ranges){first=n;ranges=false;draw();return}
   box.close()
   if(n!==index&&trigger.isConnected)go(n)
  }
  box.onclose=()=>{window.removeEventListener('resize',position);box.remove()}
  draw();box.showModal();position();window.addEventListener('resize',position)
  box.querySelector('[aria-current]')?.focus({preventScroll:true})
 }
}

const shelfSize=pageSize182
function renderShelf(isWrong){
 const history=[...drafts().map(r=>({r,active:true})),...state.history.map((r,index)=>({r,index,active:false}))]
 const ids=shelfErrors(shelf).reverse()
 const list=isWrong?ids.map(id=>{
  const x=bank[id],l=lessons[x.lesson],w=x.han?.[0]||x.a[0]
  return {id,w,l,term:fold([x.q,...x.a,...(x.han||[]),PIN[id]||IPA[w]||'',l.label].join(' '))}
 }):history.filter(({r})=>hasLanguage(r,shelf)).map(a=>{
  const {r,active}=a,rows=r.rows.filter(x=>inShelf(x.id)),n=r.ids.filter(id=>inShelf(id)).length
  const correct=rows.filter(x=>x.finalCorrect||x.ok||x.fixed).length
  const date=new Date(r.time).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'})
  return {...a,date,n,correct,total:rows.length,mixed:r.ids.length!==n,term:fold(r.label+' '+date)}
 })
 const options=isWrong?[['','Tất cả bài'],...Array.from(new Map(list.map(({l,id})=>[bank[id].lesson,l.label]))).sort((a,b)=>a[1].localeCompare(b[1],'vi',{numeric:true}))]:[['','Tất cả trạng thái'],['active','Đang học'],['done','Đã hoàn thành'],['miss','Còn câu sai'],['full','Đạt 100%']]
 let page=0,filtered=[],byTime=false
 main.innerHTML=`<section class="shelf17">
 <div class="sTop">${landscape()}<div><small>${icon(isWrong?'book':'history')} ${isWrong?'ÔN TẬP':'NHẬT KÝ HỌC TẬP'}</small>
 <h1>${isWrong?'Từ sai':'Lịch sử học'}</h1>
 <p>${isWrong?'Trả lời đúng để loại từ khỏi danh sách.':list.filter(a=>a.active).length+' bài đang học · '+list.filter(a=>!a.active).length+' bài đã hoàn thành'}</p></div>
 <button id="sPrimary"></button></div>
 ${splitTabs(c=>isWrong?shelfErrors(c).length:history.filter(a=>hasLanguage(a.r,c)).length)}
 ${isWrong?'':`<button class="openWriting" data-go="inkLog"><span>${icon('history')} Lịch sử luyện viết</span><span>Ôn chữ Hán ›</span></button>`}
 <div class="sSheet"><div class="sTools"><label>${icon('find')}<input id="sFind" type="search" aria-label="Tìm kiếm" placeholder="${isWrong?'Tìm từ, nghĩa, phiên âm…':'Tìm bài hoặc ngày học…'}"></label>
 <select id="sSelect" aria-label="Lọc danh sách">${options.map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('')}</select></div>
 <div class="sMeta"><span role="status"></span><div class="sPager sPagerTop" role="group" aria-label="Phân trang đầu danh sách"></div><button id="sBatch"></button></div>
 <div class="sList"></div><div class="sPager sPagerBottom" role="group" aria-label="Phân trang cuối danh sách"></div></div></section>`
 const find=$('#sFind'),sel=$('#sSelect'),primary=$('#sPrimary'),batch=$('#sBatch'),box=$('.sList')
 function filter(){
  const q=fold(find.value),mode=sel.value
  filtered=list.filter(a=>(!q||a.term.includes(q))&&(!mode||(isWrong?bank[a.id].lesson===mode:mode==='active'?a.active:!a.active&&(mode==='done'||(mode==='full'?a.correct===a.n:a.correct<a.n)))))
  if(byTime)filtered.sort((a,b)=>b.r.time-a.r.time)
  page=0;draw()
 }
 function study(items){
  start('review'+Date.now(),items.map(a=>a.id),'Ôn từ sai · '+shelfTitle(shelf))
 }
 function draw(){
  const n=filtered.length,pages=Math.ceil(n/shelfSize),offset=page*shelfSize,slice=filtered.slice(offset,offset+shelfSize)
  $('.sMeta span').textContent=(n?`${offset+1}–${offset+slice.length} / `:'')+n+(isWrong?' từ':' bài')
  const pending=filtered.find(a=>a.active)
  primary.hidden=isWrong?!n:!pending
  primary.innerHTML=isWrong?icon('bolt')+'Ôn '+Math.min(20,n)+' từ':'Học tiếp '+icon('arrow')
  primary.onclick=()=>isWrong?study(filtered.slice(0,20)):pending&&start(pending.r.key)
  batch.hidden=!n||(isWrong?n<=shelfSize:false)
  batch.textContent=isWrong?'Ôn trang này':byTime?'Ưu tiên bài dở':'Mới nhất ↓'
  batch.onclick=()=>{
   if(isWrong)return study(slice)
   byTime=!byTime;filter()
  }
  box.innerHTML=slice.map(a=>isWrong?wordLine(a):historyLine(a)).join('')||`<div class="sEmpty">${icon(isWrong?'book':'history')}<h3>${list.length?'Không tìm thấy kết quả':isWrong?'Không có từ cần ôn':'Chưa có bài học'}</h3>${list.length?'<button class="soft" id="clearShelf">Xóa bộ lọc</button>':btn('home','Thư viện bài học','soft')}</div>`
  if($('#clearShelf'))$('#clearShelf').onclick=()=>{find.value='';sel.value='';filter()}
  box.querySelectorAll('.sToggle').forEach((b,i)=>b.onclick=()=>{
   const detailBox=b.closest('.sItem').querySelector('.sDetail'),was=detailBox.hidden
   box.querySelectorAll('.sDetail').forEach(el=>{el.hidden=true;el.replaceChildren()})
   box.querySelectorAll('.sToggle').forEach(el=>el.setAttribute('aria-expanded','false'))
   if(!was)return
   const id=slice[i].id
   b.setAttribute('aria-expanded','true')
   detailBox.hidden=false;detailBox.innerHTML=detail({id,text:state.wrong[id]})+'<button class="soft">Ôn riêng từ này</button>'
   detailBox.lastElementChild.onclick=()=>study([slice[i]])
   b.scrollIntoView({block:'nearest'})
  })
  function jump(p){stopPlayback();page=p;draw();$('.sSheet').scrollIntoView({block:'start'})}
  main.querySelectorAll('.sSheet .sPager').forEach(host=>{
   host.replaceChildren()
   mountPager(host,page,pages,jump)
  })
 }
 find.oninput=sel.onchange=filter
 filter()
}
function wordLine({id,l,w}){
 const x=bank[id],sub=x.han?PIN[id]:IPA[w],title=x.lesson==='t310'?x.q:w
 return `<div class="sItem"><div class="sRow">
 <button class="sToggle" aria-expanded="false"><span class="sName"><strong>${esc(title)}</strong> ${sub?'<em>'+esc(x.han?sub:'/'+sub+'/')+'</em>':''}
 <small>${esc(x.lesson==='t310'?w:x.q.split('\n')[0])}</small></span><span class="sTag">${esc(l.label)}</span><span class="sCaret">⌄</span></button>
 ${listen(id)}</div><div class="sDetail" hidden></div></div>`
}
function historyLine({r,index,active,date,n,correct,total,mixed}){
 const valid=r.ids.every(id=>bank[id]),pct=Math.round(100*(active?total:correct)/n)
 return `<button class="sHistory" ${valid?'data-go="'+(active?'start:'+esc(r.key):'report:'+index)+'"':'disabled'}>
 <span class="sName"><strong>${esc(r.label)}</strong><small>${date}${mixed?' · Bài kết hợp':''}</small></span>
 <span class="sTag ${active?'pending':''}">${!valid?'Dữ liệu cũ':active?'Đang học':correct===n?'Hoàn thành':n-correct+' câu sai'}</span>
 <span class="sScore">${active?total+'/'+n+' câu':pct+'%'}<span><i style="width:${pct}%"></i></span></span>${icon('arrow')}</button>`
}
;

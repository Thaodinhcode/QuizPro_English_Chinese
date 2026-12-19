'use strict';
/* ===== offline.js ===== */
'use strict'
;(()=>{
 const bar=$('#installbar')
 const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
 bar.innerHTML=`<div class="wrap offlineBox"><img src="assets/icons/icon192.png" width="38" height="38" alt=""><div class="offlineCopy"><strong id="offTitle">Học ngoại tuyến</strong><span id="offNote" role="status">Đang kiểm tra dữ liệu…</span><progress id="offMeter" hidden max="100"></progress></div><button id="offStart" disabled>Tải dữ liệu</button><button id="installBtn">Cài ứng dụng</button></div>`
 const start=$('#offStart'),setup=$('#installBtn'),meter=$('#offMeter'),note=$('#offNote')
 setup.hidden=!!installed()
 let prompt,reg,running=false
 const phone=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0||navigator.userAgentData?.mobile
 let automatic=phone&&!!installed(), requested=false, paused=false, failed=false, complete=false
 const gate=document.createElement('dialog')
 gate.id='firstSetup'
 gate.setAttribute('aria-labelledby','setupHeading')
 gate.innerHTML=`<img src="assets/icons/icon192.png" width="56" height="56" alt="QuizPro">
 <h2 id="setupHeading">Chuẩn bị QuizPro</h2>
 <p>Đang kiểm tra dữ liệu trên máy…</p>
 <progress max="100" aria-label="Tiến độ tải"></progress>
 <small role="status">Nên dùng Wi-Fi và giữ ứng dụng mở.</small>
 <button type="button" disabled>Đang kiểm tra…</button>
 <button id="zipChoose" type="button" hidden>Dùng tệp ZIP có sẵn</button>
 <input id="zipFile" type="file" accept=".zip,application/zip" hidden>
 <small id="zipHint" hidden>Chọn bản QuizPro đầy đủ trong thư mục Tải xuống. Không cần giải nén.</small>`
 document.body.append(gate)
 const action=gate.querySelector('button')
 const choose=gate.querySelector('#zipChoose'),input=gate.querySelector('#zipFile')
 let canImport=false,lastMessage=0
 try{new DecompressionStream('deflate-raw');canImport=true}catch{}
 choose.onclick=()=>input.click()
 input.onchange=()=>{
  const file=input.files[0]
  if(!file||!reg?.active)return
  input.value=''
  failed=paused=false
  choose.disabled=true
  reg.active.postMessage({qp13:'import',file})
 }
 gate.oncancel=e=>e.preventDefault()
 gate.onkeydown=e=>e.stopPropagation()
 function showGate(){
  if(!gate.open)gate.showModal()
 }
 function fail(message){
  failed=true;requested=false;choose.disabled=false
  note.textContent=message
  gate.querySelector('p').textContent=message
  gate.querySelector('small').textContent='Các tệp đã lưu sẽ được giữ lại.'
  action.disabled=false;action.textContent='Thử lại'
 }
 function sync(){
  if(reg)post('status')
 }
 action.onclick=()=>{
  if(!reg)return location.reload()
  if(failed){failed=false;paused=false;sync();return}
  start.click()
 }
 window.addEventListener('online',()=>{if(automatic&&!paused&&!complete){failed=false;sync()}})

 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e})
 window.addEventListener('appinstalled',()=>{
  setup.hidden=true
  if(phone&&!complete){automatic=true;showGate();sync()}
 })
 setup.onclick=async()=>{
  if(prompt){await prompt.prompt();prompt=null;return}
  const d=$('#settings')
  d.innerHTML=`<div class="panelTop"><h2>Cài QuizPro</h2>${btn('close','Đóng ×')}</div><p><b>Android · Chrome</b></p><p>Trong menu ⋮ chọn Thêm vào màn hình chính hoặc Cài đặt và tạo lối tắt, sau đó chọn Cài đặt.</p><p><b>iPhone · Safari</b></p><p>Chọn Chia sẻ, Thêm vào MH chính, bật Mở dưới dạng ứng dụng web nếu có, rồi bấm Thêm.</p><p>Trên điện thoại, mở QuizPro từ biểu tượng mới để tự tải đủ dữ liệu (khoảng 318 MB). Nên dùng Wi-Fi. Giữ ứng dụng mở đến khi thấy Sẵn sàng ngoại tuyến.</p>`
  d.showModal()
 }
 const post=qp13=>(reg?.active||navigator.serviceWorker.controller)?.postMessage({qp13})
 if(!('serviceWorker' in navigator)||!isSecureContext||location.protocol==='file:'){
  start.hidden=setup.hidden=true;note.textContent=location.protocol==='file:'?'Đang dùng thư mục cục bộ · Cài ứng dụng qua GitHub Pages':'Hãy mở đường dẫn HTTPS để cài đặt.';return
 }
 if(automatic)showGate()
 else if(phone)note.textContent='Cài ứng dụng để tải đầy đủ · Nên dùng Wi-Fi'
 start.onclick=()=>{
  paused=running;failed=false;requested=!running;action.disabled=true
  start.disabled=true
  if(!running)navigator.storage?.persist?.().catch(()=>{})
  post(running?'pause':'download')
 }
 navigator.serviceWorker.addEventListener('message',e=>{
  const msg=e.data
  if(msg?.type!=='qp13')return
  lastMessage=Date.now()
  const {total,done,problem}=msg,ready=done===total&&!msg.running
  complete=ready
  if(msg.running||problem||ready)requested=false
  running=msg.running
  const percent=Math.floor(done*100/total)
  meter.hidden=ready||(!running&&percent<2);meter.value=percent
  start.hidden=ready;start.disabled=false
  start.textContent=running?'Tạm dừng':percent>=2?'Tiếp tục':'Tải dữ liệu'
  $('#offTitle').textContent=ready?'✓ Sẵn sàng ngoại tuyến':running?'Đang tải · '+percent+'%':'Học ngoại tuyến'
  if(automatic){
   if(ready){gate.close();automatic=false}
   else{
    showGate()
    const mb=(done/1e6).toFixed(1)+' / '+Math.ceil(total/1e6)+' MB'
    choose.hidden=gate.querySelector('#zipHint').hidden=!canImport||!!msg.local
    choose.disabled=false
    gate.querySelector('h2').textContent=paused?'Đã tạm dừng':msg.local?'Đang lưu từ ZIP':running?'Đang tải QuizPro':'Chuẩn bị QuizPro'
    gate.querySelector('p').textContent=percent+'% · '+mb
    gate.querySelector('progress').value=percent
    const speed=msg.rate>0?(msg.rate>=1000000?(msg.rate/1e6).toFixed(2)+' MB/s':Math.ceil(msg.rate/1000)+' KB/s'):''
    const minutes=speed?Math.ceil((total-done)/msg.rate/60):0
    const eta=minutes>1?' · Còn khoảng '+minutes+' phút':''
    gate.querySelector('small').textContent=paused?'Tiếp tục từ phần đã lưu.':msg.local?'Đang kiểm tra từng tệp trên máy.':speed?speed+eta+' · Giữ ứng dụng mở.':'Giữ ứng dụng mở. Nên dùng Wi-Fi.'

    action.disabled=false;action.textContent=running?'Tạm dừng':'Tiếp tục'
    if(problem||(!navigator.onLine&&!running&&!paused))return fail(problem||'Đang chờ kết nối mạng.')
    if(!running&&!paused&&!requested&&!failed)start.click()
   }
  }
  note.textContent=ready?'100% · Đã lưu bài học, âm thanh và nét viết':problem||((running||percent>=2)?(done/1e6).toFixed(1)+' / '+Math.ceil(total/1e6)+' MB · Giữ ứng dụng mở':'Tải một lần · '+Math.ceil(total/1e6)+' MB · Nên dùng Wi-Fi')
 })
 // A suspended service worker may be restarted by a status request.
 setInterval(()=>{if(reg&&running&&!document.hidden&&Date.now()-lastMessage>9000)sync()},10000)
 const timeout=setTimeout(()=>{if(!reg)fail('Chưa kết nối được. Kiểm tra mạng rồi thử lại.')},30000)
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(async registration=>{
  const update=()=>{if(registration.waiting)note.textContent='Có bản mới. Đóng các cửa sổ QuizPro rồi mở lại.'}
  registration.addEventListener('updatefound',()=>registration.installing?.addEventListener('statechange',update))
  reg=await navigator.serviceWorker.ready
  clearTimeout(timeout);failed=false
  post('status');update()
 }).catch(()=>{clearTimeout(timeout);fail('Chưa bật được ngoại tuyến. Kiểm tra mạng và tải lại trang.')})
 window.addEventListener('pageshow',sync)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(!paused&&navigator.onLine)failed=false;sync()}})
})()
;

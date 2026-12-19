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
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e})
 window.addEventListener('appinstalled',()=>{setup.hidden=true})
 setup.onclick=async()=>{
  if(prompt){await prompt.prompt();prompt=null;return}
  const d=$('#settings')
  d.innerHTML=`<div class="panelTop"><h2>Cài QuizPro</h2>${btn('close','Đóng ×')}</div><p><b>Android · Chrome</b></p><p>Trong menu ⋮ chọn Thêm vào màn hình chính hoặc Cài đặt và tạo lối tắt, sau đó chọn Cài đặt.</p><p><b>iPhone · Safari</b></p><p>Chọn Chia sẻ, Thêm vào MH chính, bật Mở dưới dạng ứng dụng web nếu có, rồi bấm Thêm.</p><p>Mở QuizPro từ biểu tượng mới, bấm Tải dữ liệu khi có Wi-Fi. Giữ ứng dụng mở đến khi thấy Sẵn sàng ngoại tuyến.</p>`
  d.showModal()
 }
 const post=qp13=>(reg?.active||navigator.serviceWorker.controller)?.postMessage({qp13})
 if(!('serviceWorker' in navigator)||!isSecureContext||location.protocol==='file:'){
  start.hidden=setup.hidden=true;note.textContent=location.protocol==='file:'?'Đang dùng thư mục cục bộ · Cài ứng dụng qua GitHub Pages':'Hãy mở đường dẫn HTTPS để cài đặt.';return
 }
 start.onclick=()=>{
  start.disabled=true
  if(!running)navigator.storage?.persist?.().catch(()=>{})
  post(running?'pause':'download')
 }
 navigator.serviceWorker.addEventListener('message',e=>{
  const msg=e.data
  if(msg?.type!=='qp13')return
  const {total,done,problem}=msg,ready=done===total
  running=msg.running
  const percent=Math.floor(done*100/total)
  meter.hidden=ready||(!running&&percent<2);meter.value=percent
  start.hidden=ready;start.disabled=false
  start.textContent=running?'Tạm dừng':percent>=2?'Tiếp tục':'Tải dữ liệu'
  $('#offTitle').textContent=ready?'✓ Sẵn sàng ngoại tuyến':running?'Đang tải · '+percent+'%':'Học ngoại tuyến'
  note.textContent=ready?'100% · Đã lưu bài học, âm thanh và nét viết':problem||((running||percent>=2)?(done/1e6).toFixed(1)+' / '+Math.ceil(total/1e6)+' MB · Giữ ứng dụng mở':'Tải một lần · '+Math.ceil(total/1e6)+' MB · Nên dùng Wi-Fi')
 })
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(async registration=>{
  const update=()=>{if(registration.waiting)note.textContent='Có bản mới. Đóng các cửa sổ QuizPro rồi mở lại.'}
  registration.addEventListener('updatefound',()=>registration.installing?.addEventListener('statechange',update))
  reg=await navigator.serviceWorker.ready
  post('status');update()
 }).catch(()=>{note.textContent='Chưa bật được ngoại tuyến. Kiểm tra mạng và tải lại trang.'})
 window.addEventListener('pageshow',()=>post('status'))
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)post('status')})
})()
;

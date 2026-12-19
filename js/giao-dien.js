'use strict';
/* ===== studio.js ===== */
'use strict'
const studioThemes={
 violet:['27144e','54289a','8044c4','da95ff','e2d5fb','ridge'],
 ivory:['483733','705548','957156','eed3ae','f0dcd5','sun'],
 grey:['202c41','3e5166','56697f','accce2','d3e4f3','lines'],
 beige:['402b29','674537','895b43','e6ac7a','efd5cb','ridge'],
 cream:['493223','7b4a24','975b2c','ffc374','f2d8c9','sun'],
 black:['07080d','171827','343248','afa1cf','dcd8f4','lines'],
 coal:['1a1d27','333849','424d60','bac8d2','d3dfeb','ridge'],
 blue:['092650','12498a','17689d','70ddff','c7e6ff','waves'],
 navy:['070f24','112e59','195074','6dcbd8','bfe7ee','waves'],
 pastel:['412044','743867','875081','ffb3d2','f2d4ec','sun'],
 warm:['471b29','802f42','a44636','ff9d73','ffd2cb','sun'],
 forest:['062e30','105442','196855','7fdab4','bfead9','ridge']
}
function tint(theme){
 const root=document.documentElement,[a,b,c,d,e,motif]=studioThemes[theme]||studioThemes.violet
 ;[a,b,c,d,e].forEach((v,i)=>root.style.setProperty('--tone'+i,'#'+v))
 root.dataset.motif=motif
}
function landscape(){
 const paths=['M-15 71 Q52 112 150 127T334 166 T620 161 Q750 151 830 69 L830 208 H-15Z','M-15 98 Q100 154 230 155 T435 182 Q720 182 830 99 V210H-15Z','M-15 90 Q120 187 370 190 T830 119 V210H-15Z']
 return `<svg class="scenery" viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden="true">
 <g class="ridges">${paths.map((p,i)=>`<path d="${p}" opacity="${.15+i*.1}" fill="${i===1?'var(--tone3)':'var(--tone0)'}"/>`).join('')}</g>
 <g class="silk" fill="none" stroke="var(--tone3)" stroke-width=".75">${Array.from({length:14},(_,i)=>`<path d="M-10 ${35+i*7} C170 ${256-i*5} 263 ${133+i*6} 446 ${185+i*3} S714 ${110+i*9} 820 ${51+i*6}" opacity="${.12+i*.018}"/>`).join('')}</g>
 <g class="orbit" stroke="var(--tone4)" stroke-width=".8" fill="none">${[32,54,76,98,120].map(r=>`<circle cx="757" cy="8" r="${r}" opacity=".26"/><circle cx="31" cy="206" r="${r}" opacity=".18"/>`).join('')}</g></svg>`
}
function folio(){
 return `<div class="folio" aria-hidden="true"><div class="sweep"></div><div class="leaf backLeaf">汉</div><div class="leaf faceLeaf">Aa</div><div class="medal">✓</div></div>`
}
function paintPreview(){
 document.querySelectorAll('[data-go^="paint:"]').forEach(b=>{
 const [a,c,d]=studioThemes[b.dataset.go.split(':')[1]]
 b.querySelector('i').style.background='linear-gradient(115deg,#'+a+',#'+c+',#'+d+')'
 })
}
document.addEventListener('pointerdown',event=>{
 const b=event.target.closest('button')
 if(!b||b.disabled||matchMedia('(prefers-reduced-motion:reduce)').matches||!b.animate)return
 b.animate([{scale:'1'},{scale:'.95'},{scale:'1'}],{duration:255,easing:'ease-out'})
})
document.addEventListener('pointermove',event=>{
 if(event.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const el=event.target.closest('.welcome,.finish,.lesson,.deck')
 if(!el)return
 const r=el.getBoundingClientRect()
 el.style.setProperty('--pointerX',(event.clientX-r.left)/r.width*100+'%')
 el.style.setProperty('--pointerY',(event.clientY-r.top)/r.height*100+'%')
},{passive:true})




function showCredits(){
 const d=$('#settings')
 d.innerHTML='<div class="panelTop"><h2>Nguồn phát âm</h2>'+btn('close','Đóng ×')+'</div><p>Ví dụ theo thẻ in của bạn và nội dung bổ sung. Giọng câu mẫu tổng hợp bằng Piper (Lessac, Huayan). Thứ tự nét dùng Hanzi Writer và Make Me a Hanzi (Arphic).</p><p>Thẻ từ vựng tiếng Anh và tiếng Trung của Ôn Luyện. Các bản ghi bổ sung dùng Google Translate TTS và bộ audio-cmn.</p><p>Chen Wang thu các âm tiết và Yue Tan thu các từ HSK trong <a href="https://github.com/hugolpz/audio-cmn" target="_blank" rel="noopener">audio-cmn</a>. Các bản ghi này được giữ nguyên theo giấy phép CC BY-SA của nguồn.</p><p>Phát âm được lưu trong ứng dụng. Bạn có thể học khi không kết nối mạng.</p>'
 d.showModal()
}

function celebrate(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const tag=$('.verdict>strong')
 if(!tag||!tag.animate)return
 for(let j=0;j<14;j++){
  const spark=document.createElement('i')
  spark.className='spark10'
  const side=j%2===0?1:-1
  spark.style.background=['var(--tone2)','var(--green)','#e09837','var(--tone3)'][j%4]
  spark.style.left=side===1?'100%':'0'
  tag.append(spark)
  const dx=side*(24+(j*41)%68),dy=-(16+(j*29)%53)
  spark.animate([{transform:'scale(0)'},{transform:`translate(${dx*.65}px,${dy}px) rotate(100deg)`,opacity:1,offset:.45},{transform:`translate(${dx}px,${dy+45}px) rotate(230deg) scale(.4)`,opacity:0}],{duration:650+(j%3)*110,easing:'ease-out'}).onfinish=()=>spark.remove()
 }
}
;
/* ===== preferences.js ===== */
'use strict'
const themes=[['violet','Tím','7c3aed'],['ivory','Trắng ngà','fff9e8'],['grey','Xám nhạt','b6c0d0'],['beige','Be','d8bf9b'],['cream','Kem','ffeab4'],['black','Đen','090811'],['coal','Than đậm','323643'],['blue','Xanh dương','1974ed'],['navy','Xanh navy','142955'],['pastel','Pastel','eeb6da'],['warm','Tông ấm','e7714f'],['forest','Thiên nhiên','269678']]
const titles=['Corporate Lofi Flute','Lofi Jazz Melody','Lofi Restaurant','Lofi','Good Night','Lofi Study','Cute Lofi','Lofi Gaming','Lofi House','Lofi Sad']
const artists=['Alex Morgan','Alex Morgan','Alex Morgan','BleskSound','FASSounds','Sub_Clair','ZephiraMusic','ZephiraMusic','ZephiraMusic','ZephiraMusic']
const lengths=[200, 143, 127, 240, 147, 179, 113, 155, 194, 181]
const tracks=['assets/music/lofi.mp3','assets/music/1.mp3','assets/music/2.mp3','assets/music/3.mp3','assets/music/4.mp3','assets/music/5.mp3','assets/music/6.mp3','assets/music/7.mp3','assets/music/8.mp3','assets/music/9.mp3']
function palette(){
 const theme=state.theme||(state.dark?'coal':'violet')
 document.documentElement.dataset.theme=theme;tint(theme)
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#'+(studioThemes[theme]||studioThemes.violet)[1])
 document.documentElement.classList.toggle('dark',['coal','black','navy'].includes(theme))
}
function themePanel(){
 const dialog=$('#settings')
 dialog.innerHTML=`<div class="panelTop"><h2>Màu giao diện</h2>${btn('close','Đóng ×')}</div><div class="swatches">${themes.map(([id,name,color])=>`<button data-go="paint:${id}" aria-pressed="${document.documentElement.dataset.theme===id}"><i style="background:#${color}"></i>${name}</button>`).join('')}</div>`
 paintPreview();dialog.showModal()
}
function clock(sec){
 sec=Math.max(0,Math.floor(sec||0))
 return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
}
function musicSetup(){
 miniPlayer()
 const song=$('#lofi'),vol=$('#volume')
 state.track=Number.isInteger(state.track)&&tracks[state.track]?state.track:0
 song.src=tracks[state.track]
 vol.value=state.volume??23
 song.volume=vol.value/100
 vol.oninput=()=>{state.volume=Number(vol.value);song.volume=vol.value/100;syncMusic()}
 vol.onchange=save
 $('#playSong').onclick=toggleMusic
 for(const e of ['play','pause','durationchange','timeupdate','seeked','loadedmetadata'])song.addEventListener(e,()=>{if(e!=='timeupdate'||$('#settings').open)syncMusic();else $('.miniTime').style.width=(song.currentTime/(song.duration||lengths[state.track])*100)+'%'})
 song.onended=()=>playTrack(state.repeatOne?state.track:(state.track+1)%tracks.length)
 syncMusic()
}
function toggleMusic(){const a=$('#lofi');a.paused?playTrack():a.pause()}
function playTrack(i){
 const a=$('#lofi')
 if(i!==undefined){
  if(i!==state.track){state.track=i;a.src=tracks[i];save()}
  else a.currentTime=0
 }
 a.play().catch(e=>{if(e.name!=='AbortError')$('#warning').textContent='Không phát được nhạc trên thiết bị này.'})
 syncMusic()
}
const glyphs={
 play:'M7 4L20 12 7 20Z',pause:'M6 4H10V20H6ZM14 4H18V20H14Z',
 prev:'M5 5H7V19H5ZM19 5V19L8 12Z',next:'M17 5H19V19H17ZM5 5V19L16 12Z',
 more:'M5 8L12 15 19 8',close:'M6 6L18 18M6 18L18 6',
 repeat:'M17 2L21 6 17 10M21 6H8Q3 6 3 11M7 22L3 18 7 14M3 18H16Q21 18 21 13',
 one:'M17 2L21 6 17 10M21 6H8Q3 6 3 11M7 22L3 18 7 14M3 18H16Q21 18 21 13M10 11L12 10V15',
 list:'M3 5H21M3 12H13M3 19H11M17 10L22 15 17 20Z',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15'
}
function glyph(name){
 const solid=['play','pause','prev','next'].includes(name)
 return `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="${glyphs[name]}" fill="${solid?'currentColor':'none'}" stroke="currentColor" stroke-width="${solid?1:1.8}" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}
function art(i){
 return `<span class="album" style="--h:${[263,15,204,164,242,190,326,270,24,217][i]}" aria-hidden="true"><i></i></span>`
}
function miniPlayer(){
 $('.music').innerHTML=`<button id="playSong"></button><button id="tunes" data-go="tunes" aria-label="Chọn nhạc nền" aria-haspopup="dialog"><span id="miniArt"></span><span class="trackName"><span class="mobileNow"><i aria-hidden="true"></i><span id="playState"></span></span><b></b><small></small></span><span class="chooseSong">${glyph('list')}Chọn nhạc</span>${glyph('more')}</button><button data-go="nextSong" aria-label="Bài tiếp theo" title="Bài tiếp theo">${glyph('next')}</button><input type="range" min="0" max="100" id="volume" aria-label="Âm lượng nhạc nền"><span class="miniTime"></span>`
}
function syncMusic(){
 const a=$('#lofi'),i=state.track,play=$('#playSong'),d=$('#settings')
 const duration=Number.isFinite(a.duration)?a.duration:lengths[i],pos=a.currentTime||0
 const mode=a.paused?'play':'pause'
 if(play.dataset.mode!==mode){play.innerHTML=glyph(mode);play.dataset.mode=mode}
 play.classList.toggle('playing',!a.paused)
 play.title=(a.paused?'Phát · ':'Tạm dừng · ')+titles[i]
 play.setAttribute('aria-label',play.title)
 const mini=$('#tunes')
 const caption=(a.paused?(pos>0?'Tạm dừng':'Nhạc nền'):'Đang phát')+' · '+String(i+1).padStart(2,'0')+'/10'
 if($('#playState').textContent!==caption)$('#playState').textContent=caption
 if(mini.dataset.song!==String(i)){
  mini.dataset.song=i
  mini.setAttribute('aria-label','Chọn nhạc nền · '+titles[i])
  mini.title='Nhạc · '+titles[i]+' — '+artists[i]
  $('#miniArt').innerHTML=art(i)
  $('.trackName b').textContent=titles[i]
  $('.trackName small').textContent=artists[i]
 }
 $('.miniTime').style.width=pos/duration*100+'%'
 if(!d.open||!$('#seek'))return
 const deck=$('.deck')
 deck.classList.toggle('onAir',!a.paused)
 const control=$('#toggleMusic')
 if(control.dataset.mode!==mode){
  control.dataset.mode=mode;control.innerHTML=glyph(mode);control.setAttribute('aria-label',a.paused?'Phát':'Tạm dừng')
 }
 if(deck.dataset.song!==String(i)){
  deck.dataset.song=i
  $('#nowTitle').textContent=titles[i]
  $('#nowBy').textContent=artists[i]
  $('.nowArt').innerHTML=art(i)
  $('#order').textContent=String(i+1).padStart(2,'0')+' / 10'
  document.querySelectorAll('[data-go^="track:"]').forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
  const chosen=$('.songs [aria-pressed=true]')
  if(chosen)chosen.parentNode.scrollTop=chosen.offsetTop-50
 }
 $('#seek').max=duration
 $('#seek').value=pos
 $('#seek').style.setProperty('--fill',pos/duration*100+'%')
 $('#elapsed').textContent=clock(pos)
 $('#duration').textContent=clock(Math.round(duration))
 $('#gain').value=$('#volume').value
 $('#gain').style.setProperty('--fill',$('#gain').value+'%')
 $('#gainText').textContent=$('#volume').value+'%'
 const mute=$('#muteMusic')
 if(mute.dataset.muted!==String(a.volume===0)){
  mute.dataset.muted=a.volume===0;mute.innerHTML=a.volume===0?glyph('mute'):icon('sound');mute.setAttribute('aria-label',a.volume===0?'Bật âm thanh':'Tắt âm thanh')
 }
 for(const id of ['one','all'])$('#'+id).setAttribute('aria-pressed',(id==='one')===!!state.repeatOne)
}
function tunes(){
 const d=$('#settings')
 d.innerHTML=`<div class="panelTop"><h2>Nhạc nền</h2><button class="closeMix" data-go="close" aria-label="Đóng">${glyph('close')}</button></div>
 <div class="mixGrid">
 <section class="deck">
 <div class="onTop"><span>LO-FI</span><div class="soundbars">${Array.from({length:8},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div><span id="order"></span></div>
 <div class="nowArt"></div><h3 id="nowTitle"></h3><p id="nowBy"></p>
 <input type="range" id="seek" aria-label="Tua nhạc" min="0" step=".01">
 <div class="times"><span id="elapsed"></span><span id="duration"></span></div>
 <div class="ctrl"><button data-go="prev" aria-label="Bài trước">${glyph('prev')}</button><button id="toggleMusic" data-go="toggle"></button><button data-go="nextSong" aria-label="Bài tiếp theo">${glyph('next')}</button></div>
 <div class="volRow"><button id="muteMusic" data-go="mute"></button><input type="range" id="gain" aria-label="Âm lượng nhạc nền" min="0" max="100"><span id="gainText"></span></div></section>
 <section class="queue"><div class="modes"><button id="one" data-go="one">${glyph('one')} Lặp một bài</button><button id="all" data-go="all">${glyph('repeat')} Lặp danh sách</button></div>
 <h3 class="queueName">Danh sách phát <span>10 bài</span></h3><div class="songs">${titles.map((name,i)=>btn('track:'+i,`${art(i)}<div>${name}<small>${artists[i]}</small></div><span>${clock(lengths[i])}</span>`)).join('')}</div></section></div>`
 $('#seek').oninput=e=>{const a=$('#lofi');if(a.readyState)a.currentTime=+e.target.value;syncMusic()}
 $('#gain').oninput=e=>{$('#volume').value=e.target.value;$('#volume').oninput()}
 $('#gain').onchange=save
 d.showModal()
 d.scrollTop=0
 syncMusic()
}
let lastGain=23

function settingsClick(go,k){
 if(go==='sourceMenu'){
  const d=$('#settings')
  d.innerHTML='<div class="panelTop"><h2>Nguồn tham khảo</h2>'+btn('close','Đóng ×')+'</div><div class="sourceLinks">'+$('.sources').innerHTML+'</div>'
  d.showModal();d.scrollTop=0
 }
 if(go==='credits')showCredits()
 if(go==='theme')themePanel()
 if(go==='close')$('#settings').close()
 if(go==='paint'){state.theme=k;palette();header();save();$('#settings').close()}
 if(go==='tunes')tunes()
 if(go==='track')playTrack(Number(k))
 if(go==='mute'){
  const v=$('#volume')
  if(+v.value>0){lastGain=+v.value;v.value=0}else v.value=lastGain
  v.oninput();save()
 }
 if(go==='toggle')toggleMusic()
 if(go==='prev'||go==='nextSong')playTrack((state.track+(go==='prev'?9:1))%10)
 if(go==='one'||go==='all'){state.repeatOne=go==='one';save();syncMusic()}
}

function timeBar(ms,message){
 const el=$('#auto')
 if(!el)return
 const end=performance.now()+ms,token=turn
 let tick=-1
 el.innerHTML='<span></span><div class="remaining"><i></i></div>'
 const line=el.querySelector('i'),caption=el.querySelector('span')
 function animate(now){
  if(token!==turn||!el.isConnected)return
  const left=Math.max(0,Math.min(ms,end-now))
  line.style.transform='scaleX('+left/ms+')'
  if(tick!==Math.round(left/100)){tick=Math.round(left/100);caption.textContent=message.startsWith('Không')?message:'Tự chuyển sau '+(left/1000).toFixed(1).replace('.',',')+' giây'}
  if(left>0)requestAnimationFrame(animate)
 }
 animate(performance.now())
}
function addBurst(){
 const container=$('.fireStage')
 if(!container)return
 const fx=document.createElement('div')
 fx.className='burst'
 fx.setAttribute('aria-hidden','true')
 fx.innerHTML=Array.from({length:34},(_,i)=>`<i style="--r:${i*360/34}deg;--far:${75+i%6*22}px;--lag:${i%4*.065}s"></i>`).join('')
 container.prepend(fx)
}
window.addEventListener('resize',()=>{if(view==='home'&&cols()!==layoutCols){page=1;cards()}})
;
/* ===== mobile.js ===== */
// The keyboard may resize the layout viewport or just the visual viewport.
function fitQuiz(){
 const box=document.querySelector('body[data-view=quiz] .play')
 if(!box)return
 const vv=window.visualViewport
 const h=Math.floor(vv?.height||innerHeight)
 box.style.setProperty('--screen',h+'px')
 box.style.setProperty('--pan',(vv?.offsetTop||0)+'px')
 box.classList.toggle('compact',h<535)
 box.classList.toggle('shortQuiz',h<705)
 box.classList.toggle('smallQuiz',h<601)
 box.classList.toggle('tiny',h<355)
 box.classList.toggle('wideKeys',h<285&&innerWidth>510)
}
{
 let frame=0
 const update=()=>{
  if(frame||document.body.dataset.view!=='quiz')return
  frame=requestAnimationFrame(()=>{frame=0;fitQuiz()})
 }
 window.addEventListener('resize',update)
 window.visualViewport?.addEventListener('resize',update)
 window.visualViewport?.addEventListener('scroll',update)
 document.addEventListener('focusin',e=>{
  if(e.target.matches('#answer-field,#han-field')){
   update()
   setTimeout(()=>{
    if(!e.target.isConnected||document.activeElement!==e.target)return
    fitQuiz()
    const r=e.target.getBoundingClientRect(),v=window.visualViewport,y=v?.offsetTop||0
    if(r.top<y||r.bottom>y+(v?.height||innerHeight))e.target.scrollIntoView({block:'center',behavior:'instant'})
   },320)
  }
 })
}
;

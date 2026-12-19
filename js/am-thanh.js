'use strict';
/* ===== speech.js ===== */
'use strict'
let voiceContext
const slowRate=()=>Math.max(1,Math.min(9,Math.round((Number(state.slowRate)||.8)*10)))/10
const speedText=v=>v.toFixed(1).replace('.',',')+'×'
function voicePanel(id,word){
 if(customEntries[id] && !(bank[id].han?Object.hasOwn(ZH_AUDIO,word):Object.hasOwn(VOICES,word)))return "<small>Từ mới này chưa có bản thu.</small>"
 const r=slowRate()
 return `<section class="voicePanel" aria-label="Phát âm">
 ${unavailable(word)?'<small>Chưa có bản Ôn Luyện · Chỉ phát Amy khi bạn chọn nghe</small>':''}
 <div class="voiceActions">
 <button class="normalPlay" data-go="listen:${id}">${icon('sound')}${unavailable(word)?'Nghe Amy':'Nghe lại'}</button>
 <button class="slowPlay" data-go="slow:${id}"><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l12-8z" fill="currentColor"/></svg>${unavailable(word)?'Amy chậm':'Nghe chậm'} <output for="speechSpeed">${speedText(r)}</output></button>
 </div>
 <div class="speedTrack"><span>0,1×</span><input type="range" id="speechSpeed" aria-label="Tốc độ nghe chậm" min="0.1" max="0.9" step="0.1" value="${r}"><span>0,9×</span></div>
 </section>`
}
function bindSpeed(id){
 const slider=$('#speechSpeed'),label=$('.slowPlay output')
 if(!slider)return
 let held=false,settle
 function sync(){
  label.textContent=speedText(Number(slider.value))
  slider.setAttribute('aria-valuetext',label.textContent)
  slider.style.setProperty('--fill',((slider.value-.1)/.8*100)+'%')
 }
 function suspend(){
  clearTimeout(settle);stopPlayback()
  $('#auto').textContent='Đang chỉnh tốc độ'
  openVoiceContext()
 }
 function play(){
  clearTimeout(settle)
  if(!slider.isConnected||!session.feedback||$('#inkDialog').open)return
  state.slowRate=Number(slider.value);save()
  autoFeedback(solutionWord(bank[id],session.text),session.feedback==='good',true,id,slowRate())
 }
 slider.onpointerdown=e=>{held=true;slider.setPointerCapture(e.pointerId);suspend()}
 slider.oninput=()=>{sync();if(!held){suspend();settle=setTimeout(play,200)}}
 slider.onlostpointercapture=slider.onpointerup=slider.onpointercancel=()=>{if(held){held=false;play()}}
 slider.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();play()}}
 sync()
}
function openVoiceContext(){
 try{
  if(!voiceContext||voiceContext.state==='closed')voiceContext=new (window.AudioContext||window.webkitAudioContext)({sampleRate:24000})
  if(voiceContext.state!=='running')voiceContext.resume().catch(()=>{})
 }catch{}
 return voiceContext
}
// Time-scale speech by overlap-adding short, waveform-aligned segments.
// This avoids the browser's silent range at very low media playbackRate.
function stretchSpeech(ctx,src,rate){
 const x=src.getChannelData(0),sr=src.sampleRate
 const hop=Math.round(sr*.021),search=Math.round(sr*.009)
 const dest=ctx.createBuffer(1,Math.round(x.length/rate),sr),out=dest.getChannelData(0)
 out.set(x.subarray(0,2*hop))
 const fade=Float32Array.from({length:hop},(_,i)=>.5-.5*Math.cos(Math.PI*i/hop))
 for(let at=hop;at<out.length;at+=hop){
  const target=Math.round(at*rate)
  let best=Math.max(0,Math.min(target,x.length-hop)),top=-Infinity
  if(at+hop<out.length&&target+hop<x.length){
   const lo=Math.max(0,target-search),hi=Math.min(x.length-hop,target+search)
   const score=(idx,stride)=>{
    let dot=0,xx=1e-10,yy=1e-10
    for(let j=0;j<hop;j+=stride){
     const a=out[at+j],b=x[idx+j];dot+=a*b;xx+=a*a;yy+=b*b
    }
    return dot/Math.sqrt(xx*yy)-.04*Math.abs(idx-target)/search
   }
   for(let i=lo;i<=hi;i+=4){
    const s=score(i,6);if(s>top){top=s;best=i}
   }
   const mid=best;top=-Infinity
   for(let i=Math.max(lo,mid-3);i<=Math.min(hi,mid+3);i++){
    const s=score(i,2);if(s>top){top=s;best=i}
   }
  }
  for(let j=0;j<hop&&at+j<out.length;j++){
   out[at+j]+=fade[j]*((x[best+j]||0)-out[at+j])
   if(at+hop+j<out.length)out[at+hop+j]=x[best+hop+j]||0
  }
 }
 return dest
}
async function playSlow(ctx,base64,rate,token,finish){
 if(!ctx)throw Error('Audio unavailable')
 const raw=Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
 const decoded=await ctx.decodeAudioData(raw.buffer)
 if(token!==turn)return
 if(ctx.state!=='running')await ctx.resume()
 if(token!==turn)return
 const source=ctx.createBufferSource()
 source.buffer=stretchSpeech(ctx,decoded,rate)
 source.connect(ctx.destination)
 const start=ctx.currentTime
 player={duration:source.buffer.duration,get currentTime(){return ctx.currentTime-start},
  pause(){source.onended=null;try{source.stop()}catch{}source.disconnect()}}
 source.onended=()=>finish(true)
 clearTimeout(watchdog)
 watchdog=setTimeout(()=>finish(false),source.buffer.duration*1000+4000)
 source.start()
}
;
/* ===== english.js ===== */


// The two indexes overlap for supplemental entries without a source recording.
function hasOriginal(w){return Object.hasOwn(VOICES,w)&&VOICES[w]!==AMY[w]}
function englishClip(w){return state.englishAmy?AMY[w]:hasOriginal(w)?VOICES[w]:null}
function unavailable(w){return Object.hasOwn(AMY,w)&&!state.englishAmy&&!hasOriginal(w)}
function askForAmy(w,id){
 const box=document.createElement('dialog')
 box.className='sourceBox'
 box.innerHTML=`<h2>${esc(w)}</h2><p>Từ này chưa có bản thu Ôn Luyện. Bạn có thể nghe Amy một lần và giữ nguyên giọng đã chọn.</p><div>${btn('cancelSource','Đóng','soft')}${btn('acceptSource',icon('sound')+'Nghe Amy','primary')}</div>`
 document.body.append(box)
 box.onclose=()=>box.remove()
 box.querySelector('.soft').onclick=()=>box.close()
 box.querySelector('.primary').onclick=()=>{box.close();speak(w,null,id,1,AMY[w])}
 box.showModal()
}
;

function section(name){
 if(name==='entries.js')return fs.readFileSync(__dirname+'/../data/entries.js','utf8')
 const paths={"tu-vung/tieng-anh/bai-hoc.js": "data", "tu-vung/tieng-trung/bai-hoc.js": "chinese", "tu-vung/tieng-trung/pinyin.js": "pinyin", "assets/data/phat-am.js": "sounds types", "assets/data/ban-thu.js": "voices chinese-audio amy clips", "assets/data/net-viet.js": "glyphs", "assets/data/anh-bia.js": "photos", "js/nap-tu.js": "additions", "js/am-thanh.js": "speech english", "js/lam-bai.js": "practice redemption extras bilingual", "js/giao-dien.js": "studio preferences mobile", "js/hanzi-writer.min.js": "writer", "js/luyen-viet.js": "ink-grade ink-log", "js/so-tu.js": "cards book", "js/ket-qua.js": "summary shelves", "app.js": "app", "js/ngoai-tuyen.js": "offline"}
 const path=Object.keys(paths).find(p=>paths[p].split(' ').includes(name.slice(0,-3)))
 return fs.readFileSync(__dirname+'/../../'+path,'utf8').split('/* ===== '+name+' ===== */')[1].split('\n;\n/* ===== ')[0].trim().replace(/;$/,'')
}

const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({assert,console,document:{querySelector:()=>({}),querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){}},clearTimeout,localStorage:{getItem(){}}})
let count=0
for(const f of ['voices.js','amy.js','english.js','sounds.js','chinese-audio.js','data.js','chinese.js','bilingual.js','studio.js','practice.js','redemption.js','app.js','glyphs.js','entries.js','clips.js']){
 let code=section(f)
 if(f==='app.js')code=code.trim().replace('musicSetup()','').replace(/show\('home'\)$/,'')
 vm.runInContext(code,ctx)
}
const [clips,glyphs]=vm.runInContext('[CLIPS,GLYPHS]',ctx)
const verified=new Set()
for(const name of [...fs.readdirSync(__dirname+'/../strokes'),...fs.readdirSync(__dirname+'/../audio')]){
 const code=fs.readFileSync(__dirname+(name.startsWith('h')?'/../strokes/':'/../audio/')+name,'utf8')
 const batch=JSON.parse(code.slice(code.indexOf('{'),-1))
 for(const [k,v] of Object.entries(batch)){
   assert.equal((clips[k]||glyphs[k])+'.js',name)
   if(typeof v==='string'){
    const bytes=Buffer.from(v,'base64')
    assert(bytes.length>300)
    if(k.length===16)assert(require('crypto').createHash('sha256').update(bytes).digest('hex').startsWith(k))
   }else assert(v.strokes.length&&v.medians.length===v.strokes.length)
   verified.add(k)
 }
}
for(const k of [...Object.keys(clips),...Object.keys(glyphs)])assert(verified.has(k),k)
vm.runInContext(`
for(const [i,x] of Object.entries(bank)){
 const [word,ph,example,vi,h]=window.ENTRIES[i]
 assert(word&&ph&&example&&vi&&CLIPS[h],i)
 if(x.han)for(const c of HANZI[i])assert(GLYPHS[c],i+c)
 for(const w of (x.han||x.a)){
 const k=x.han&&x.han[0]===w?ZH_BY_ID[i]||w:w
 assert(CLIPS[(x.han?ZH_AUDIO:VOICES)[k]],i+' '+k)
 }
}
assert.equal(Object.keys(bank).length,8363)
assert.equal(Object.keys(AMY).length,3030)
const topics=Object.entries(bank).filter(([id,x])=>!x.han&&+id.split('_')[0].slice(1)<=150)
assert.equal(topics.length,2976)
state.englishAmy=false
for(const [,x] of topics)for(const w of x.a)assert(hasOriginal(w),w)
assert.equal(Object.keys(AMY).filter(hasOriginal).length,2664)
for(const w of Object.keys(AMY))assert(englishClip(w)!==AMY[w])
state.englishAmy=true
for(const w of Object.keys(AMY))assert.equal(englishClip(w),AMY[w])
for(const [w,h] of Object.entries(AMY))assert(CLIPS[h]&&CLIPS[VOICES[w]],w)
console.log('OK: 8363 entries,',Object.keys(GLYPHS).length,'characters,',Object.keys(CLIPS).length,'recordings')
`,ctx)

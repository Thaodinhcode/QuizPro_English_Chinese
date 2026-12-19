function section(name){
 if(name==='entries.js')return fs.readFileSync(__dirname+'/../data/entries.js','utf8')
 const paths={"tu-vung/tieng-anh/bai-hoc.js": "data", "tu-vung/tieng-trung/bai-hoc.js": "chinese", "tu-vung/tieng-trung/pinyin.js": "pinyin", "assets/data/phat-am.js": "sounds types", "assets/data/ban-thu.js": "voices chinese-audio amy clips", "assets/data/net-viet.js": "glyphs", "assets/data/anh-bia.js": "photos", "js/nap-tu.js": "additions", "js/am-thanh.js": "speech english", "js/lam-bai.js": "practice redemption extras bilingual", "js/giao-dien.js": "studio preferences mobile", "js/hanzi-writer.min.js": "writer", "js/luyen-viet.js": "ink-grade ink-log", "js/so-tu.js": "cards book", "js/ket-qua.js": "summary shelves", "app.js": "app", "js/ngoai-tuyen.js": "offline"}
 const path=Object.keys(paths).find(p=>paths[p].split(' ').includes(name.slice(0,-3)))
 return fs.readFileSync(__dirname+'/../../'+path,'utf8').split('/* ===== '+name+' ===== */')[1].split('\n;\n/* ===== ')[0].trim().replace(/;$/,'')
}

// Verify the self-writing grader against all bundled median trajectories.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const Ink=vm.runInThisContext(section('ink-grade.js')+'\nInkGrade')
let chars=0,strokes=0,reverseAccepted=0,orderAccepted=0
for(const name of fs.readdirSync(__dirname+'/../strokes').filter(x=>/^h\d+\.js$/.test(x))){
 const data=JSON.parse(fs.readFileSync(__dirname+(name.startsWith('h')?'/../strokes/':'/../audio/')+name,'utf8').match(/\{.*\}/s)[0])
 for(const [char,d] of Object.entries(data)){
  const check=Ink.create(d)
  chars++
  for(const [i,median] of d.medians.entries()){
   const points=median.map(([x,y])=>[x,900-y])
   assert.equal(check(points,i),'',char+' #'+i)
   if(!check(points.slice().reverse(),i))reverseAccepted++
   if(!check(points,i+1))orderAccepted++
   strokes++
  }
 }
}
console.log({chars,strokes,reverseAccepted,orderAccepted})
assert.ok(chars>1600)
assert.equal(reverseAccepted,0)
assert.equal(orderAccepted,0)

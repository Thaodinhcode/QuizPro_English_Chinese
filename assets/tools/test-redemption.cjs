function section(name){
 if(name==='entries.js')return fs.readFileSync(__dirname+'/../data/entries.js','utf8')
 const paths={"tu-vung/tieng-anh/bai-hoc.js": "data", "tu-vung/tieng-trung/bai-hoc.js": "chinese", "tu-vung/tieng-trung/pinyin.js": "pinyin", "assets/data/phat-am.js": "sounds types", "assets/data/ban-thu.js": "voices chinese-audio amy clips", "assets/data/net-viet.js": "glyphs", "assets/data/anh-bia.js": "photos", "js/nap-tu.js": "additions", "js/am-thanh.js": "speech english", "js/lam-bai.js": "practice redemption extras bilingual", "js/giao-dien.js": "studio preferences mobile", "js/hanzi-writer.min.js": "writer", "js/luyen-viet.js": "ink-grade ink-log", "js/so-tu.js": "cards book", "js/ket-qua.js": "summary shelves", "app.js": "app", "js/ngoai-tuyen.js": "offline"}
 const path=Object.keys(paths).find(p=>paths[p].split(' ').includes(name.slice(0,-3)))
 return fs.readFileSync(__dirname+'/../../'+path,'utf8').split('/* ===== '+name+' ===== */')[1].split('\n;\n/* ===== ')[0].trim().replace(/;$/,'')
}

// Run with node test-redemption.cjs. No network or third party packages.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({assert,console,document:{querySelector:()=>({}),querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){}},clearTimeout,localStorage:{getItem(){}}})
for(const f of ['data.js','chinese.js','bilingual.js','practice.js','redemption.js','app.js']){
 let code=section(f)
 if(f==='app.js')code=code.trim().replace('musicSetup()','').replace(/show\('home'\)$/,'')
 vm.runInContext(code,ctx)
}
vm.runInContext('('+run.toString()+')()',ctx)
function run(){
 header=save=persist=quiz=stopPlayback=()=>{}
 show=page=>{view=page}
 delayed=()=>{}
 function setup(n=20){
   view='quiz'
   session={ids:Object.keys(bank).slice(0,n),key:'test',rows:[]}
   initRound(session)
   return session
 }
 const zh={a:['bán niên'],han:['半年']}
 assert.ok(cnGrade(zh,{hv:' bán niên ',hz:' 半年 '}).ok)
 assert.ok(!cnGrade(zh,{hv:'bán  niên',hz:'半年'}).ok)
 assert.ok(!cnGrade(zh,{hv:'bán niên',hz:'半 年'}).ok)
 for(const [input,expected] of [['  ice cream ',true],['icecream',false],['ice  cream',false]]){
   const round=setup()
   bank.spaceTest={a:['ice cream']}
   round.ids[0]='spaceTest'
   answer(input)
   assert.equal(round.rows[0].firstAttemptCorrect,expected)
   delete bank.spaceTest
 }
 function submit(ok){
   const id=session.review||session.ids[session.rows.length]
   answer(ok?'  '+bank[id].a[0]+'  ':'!')
   const len=session.rows.length
   answer('!')
   assert.equal(session.rows.length,len)
   advance()
   advance()
 }
 function choose(i=0){
   assert.equal(session.phase,INTRO)
   session.phase=SELECT
   const id=session.boxes[i],used=session.usedRedemptionSlots
   pickBox(i);pickBox(0)
   assert.equal(session.review,id)
   assert.equal(session.usedRedemptionSlots,used)
 }
 for(const n of [1,7,10,19,20,21,30,40,50,60,100]){
   const s=setup(n)
   assert.equal(s.totalRedemptionSlots,Math.ceil(n/10))
   for(let i=0;i<n;i++)submit(true)
   assert.equal(s.eventNo,0);assert.equal(report.pct,100)
 }
 let s=setup()
 for(let i=1;i<=8;i++){
  submit(i!==5)
  assert.equal(eligibleWrongQuestions(s).length,i<8?0:1)
 }
 for(let i=9;i<=10;i++)submit(true)
 assert.equal(s.boxes.length,1)
 choose();submit(false)
 assert.equal(s.phase,MAIN);assert.equal(s.rows.length,10)
 while(view==='quiz')submit(true)
 assert.equal(s.eventNo,1);assert.equal(report.final,19)
 s=setup()
 for(let i=1;i<=14;i++){
  submit(i!==11)
  if(i>=10)assert.equal(s.availableRedemptionSlots,1)
  if(i<14)assert.equal(s.phase,MAIN)
 }
 choose();submit(true)
 assert.equal(s.rows.length,14);assert.equal(s.phase,MAIN)
 for(let i=15;i<=20;i++)submit(true)
 assert.equal(report.final,20);assert.equal(s.eventNo,1)
 for(const n of [1,2,3]){
   s=setup()
   for(let i=0;i<20;i++)submit(i<20-n)
   assert.equal(s.boxes.length,Math.min(3,n))
   const previous=s.boxes.slice()
   choose(previous.length-1)
   const picked=s.review
   submit(true)
   assert.equal(s.rows.filter(r=>r.redeemedOnce).length,1)
   assert.equal(s.rows.find(r=>r.id===picked).finalCorrect,true)
   if(n>1){
     assert.equal(s.phase,INTRO)
     assert(!s.boxes.includes(picked))
     choose();submit(false)
   }
   assert.equal(s.phase,RESULT);assert.equal(report.final,21-n)
 }
 s=setup()
 for(let i=0;i<18;i++)submit(i<14)
 choose();submit(true);submit(false);submit(false);choose();submit(true)
 assert.equal(report.firstAccuracy,70);assert.equal(report.finalAccuracy,80)
 assert.equal(report.rows.length,20)
 s=setup(40)
 for(let i=1;i<=26;i++)submit(i!==22&&i!==23)
 assert.equal(s.phase,INTRO)
 choose();submit(false);submit(true);submit(true)
 assert.equal(s.phase,MAIN)
 submit(true);assert.equal(s.phase,INTRO)
 s=setup()
 for(let i=0;i<10;i++)submit(false)
 assert.equal(s.phase,INTRO);assert.equal(s.boxes.length,3)
 assert(s.boxes.every(id=>s.ids.indexOf(id)<7))
 const seen=s.boxes.slice()
 choose();submit(true)
 for(let i=10;i<20;i++)submit(false)
 assert.equal(s.phase,INTRO);assert(!s.boxes.some(id=>seen.includes(id)));choose();submit(false)
 assert.equal(report.final,1)
 for(let k=0;k<200;k++){
  const n=1+Math.floor(Math.random()*100)
  s=setup(n)
  let mainIndex=0,used=new Set()
  while(view==='quiz'){
    if(s.phase===INTRO){
      assert(s.boxes.length<=3&&s.boxes.length>0)
      assert(s.boxes.every(id=>!used.has(id)))
      choose(Math.floor(Math.random()*s.boxes.length));used.add(s.review)
    }else{assert.equal(s.phase,MAIN);mainIndex++}
    submit(Math.random()>.33)
    assert(mainIndex<=n)
  }
  assert.equal(mainIndex,n)
  assert.equal(used.size,s.usedRedemptionSlots)
  assert.equal(s.usedRedemptionSlots,Math.min(n-report.first,Math.ceil(n/10)))
  assert.equal(report.final,s.rows.filter(r=>r.finalCorrect).length)
  assert.deepEqual(s.ids,s.rows.map(r=>r.id))
 }
 console.log('OK: slot, delay, priority, retry, score and 200 randomized sessions')
}

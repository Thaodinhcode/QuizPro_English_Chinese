'use strict';
/* ===== additions.js ===== */
// Chỉ bổ sung vào cuối bài. Mã của từ mới không phụ thuộc vị trí trong tệp.
const customEntries=Object.create(null)
function registerWords(){
 const errors=[]
 function append(rows,zh){
  const lessonsById=new Map((zh?CN_DATA:RAW_DATA).map(t=>[t.id,t]))
  for(const row of rows){
   const {ma,bai,nghia,tu,han,hanViet,ipa,pinyin,loai,viDu,dich}=row||{}
   const id=(zh?'cn-':'')+'user-'+ma
   const lesson=lessonsById.get(bai)
   const word=zh?han:tu
   const text=x=>typeof x==='string'&&x.trim()
   if(!text(ma)||!/^[a-zA-Z0-9_-]+$/.test(ma)||customEntries[id]||!lesson||
      (zh&&bai==='t8')||!text(nghia)||!text(word)||(zh&&!text(hanViet))){
    errors.push(String(ma||bai||'?'));continue
   }
   const w=word.trim(),ph=text(zh?pinyin:ipa)||''
   const q={customId:id,q:nghia.trim()}
   if(zh){
    q.hantu=[w];q.hanviet=[hanViet.trim()]
    HANZI[id]=w;PIN[id]=ph
   }else{q.a=[w];q.customIPA=ph}
   lesson.questions.push(q)
   WORD_TYPES[id]=text(loai)||''
   customEntries[id]=[w,ph,text(viDu)||'',text(dich)||'',null,WORD_TYPES[id]]
  }
 }
 if(typeof THEM_ANH!=='undefined')append(THEM_ANH,false)
 else errors.push('tieng-anh/them-tu.js')
 if(typeof THEM_TRUNG!=='undefined')append(THEM_TRUNG,true)
 else errors.push('tieng-trung/them-tu.js')
 if(errors.length)alert('Chưa thêm được các mục sau. Hãy kiểm tra mã, bài và cú pháp trong them-tu.js.\n'+errors.join(', '))
}

;

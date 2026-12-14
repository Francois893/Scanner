let engine
async function recognizeLabel(img){
 const base=new URL('./',location.href).href
 engine??=await Tesseract.createWorker('eng',1,{workerPath:base+'worker.min.js',corePath:base+'tesseract-core-lstm.wasm.js',langPath:base.slice(0,-1),workerBlobURL:false})
 await engine.setParameters({tessedit_pageseg_mode:'11',tessedit_char_whitelist:'0123456789*'})
 let c=document.createElement('canvas'),g=c.getContext('2d')
 let votes=new Map(),best=null;for(let angle of [0,6,-6,96,-84,90,-90,84,-96,180]){
 c.width=680;c.height=520
 let scale=1350/Math.min(img.width,img.height)
 g.translate(340,260);g.rotate(angle*Math.PI/180);g.scale(scale,scale);g.drawImage(img,-img.width/2,-img.height/2)
 let {data}=await engine.recognize(c)

 for(const line of data.text.split(/\n/)){
 const m=line.replace(/\s/g,'').match(/^(\*?)(\d{8,9})(\*?)$/)
 if(!m)continue
 const ref=m[2], score=(votes.get(ref)||0)+1+m[1].length+m[3].length
 votes.set(ref,score)
 if(!best||score>best.score)best={ref,score}
 if(score>=2)return ref
 }
 }
 return best?.ref||''
}

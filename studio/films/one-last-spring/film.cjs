const {chromium}=require('playwright'),{spawn,execFileSync}=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict')
const [output,song,cues]=process.argv.slice(2)
const duration=song?Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',song])):24
assert(Number.isFinite(duration)&&duration>0)
const count=Math.max(2,Math.round(duration*24))
const seconds=require("./timing.cjs")(duration,cues?JSON.parse(require("fs").readFileSync(cues,"utf8")):[])
;(async()=>{
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||undefined})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 await p.goto(require('node:url').pathToFileURL(__dirname+'/index.html').href+'?render')
 async function frame(t){return Buffer.from(await p.evaluate(t=>{draw(t);return canvas.toDataURL('image/jpeg',.94).split(',')[1]},t),'base64')}
 if(!output){
 for(let t of [0,1.6,4.8,5.85,6,7,7.8,8.6,9.9,11,12.85,14.8,16.35,17.6,18.6,24])
 require('fs').writeFileSync('test'+String(Math.round(t*100)).padStart(4,'0')+'.jpg',await frame(t))
 }else{
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-',...(song?['-i',song,'-map','0:v','-map','1:a:0','-c:a','aac','-b:a','256k']:[]),'-c:v','libx264','-preset','veryfast','-threads','3','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart',output],{stdio:['pipe','inherit','inherit']})
 const exit=once(ff,'exit')
 for(let f=0;f<count;f++){
 let t=f===count-1?24:seconds(f/24)
 if(f%48===0)console.log(f,count);if(!ff.stdin.write(await frame(t)))await once(ff.stdin,'drain')
 }
 ff.stdin.end();assert.equal((await exit)[0],0)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

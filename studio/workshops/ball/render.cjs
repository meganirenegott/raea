const {chromium}=require('playwright'),{spawn}=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(__dirname+'/index.html').href)
 await p.click('#next');assert.equal(await p.inputValue('#seek'),'1')
 await p.click('#marks button:first-child');assert(+await p.inputValue('#seek')>90)
 await p.click('#reset')
 assert(await p.evaluate(()=>defs.every(d=>+$(d[0]).value===d[4]) && model.launch===2.25))
 for(const f of [0,54,103,121,216,287]){
 await p.evaluate(f=>draw(f),f);await p.locator('canvas').screenshot({path:'still'+f+'.png'})
 }
 assert.deepEqual(errors,[])
 if(process.argv[2]){
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-threads','3','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart',process.argv[2]],{stdio:['pipe','inherit','inherit']})
 const exit=once(ff,'exit')
 for(let f=0;f<288;f++){
 let data=await p.evaluate(f=>{draw(f);return canvas.toDataURL('image/jpeg',.96).split(',')[1]},f)
 if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
 }
 ff.stdin.end();assert.equal((await exit)[0],0)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

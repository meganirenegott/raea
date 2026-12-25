const fs=require('fs')
const read=p=>fs.readFileSync(p,'utf8')
const html=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>'+read(file).replace(/<\/script/gi,'<\\/script')+'</script>')
fs.writeFileSync(process.argv[2]||'One-Last-Spring.html',html+'\n<!--\n'+read('node_modules/three/LICENSE')+'\n-->')

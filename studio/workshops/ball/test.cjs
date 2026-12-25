const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const scope={}
vm.runInNewContext(fs.readFileSync('index.html','utf8').split('<script id="physics">')[1].split('</script>')[0],scope)
for(const gravity of [680,940,1400])for(const bounce of [.4,.72,.85])for(const speed of [145,188,225]){
 const {at,hits,edge}=scope.sim(gravity,bounce,speed)
 assert.equal(at(2).x,378)
 assert(Math.abs(at(edge).x-612)<1e-6)
 assert(hits.length>=3)
 for(let i=0;i<hits.length;i++){
  const t=hits[i],p=at(t)
  assert(Math.abs(p.y+24*p.sy-464)<.001)
  assert(Math.abs(p.sx*p.sy-1)<1e-6)
  if(i>1)assert(t-hits[i-1]<hits[i-1]-hits[i-2])
 }
 let last=378
 for(let i=0;i<288;i++){
  const p=at(i/24)
  assert(p.x>=last && p.x-last<=speed/24+.001)
  assert(p.y+24*p.sy<=464.001)
  assert(Math.abs(p.sx*p.sy-1)<1e-6)
  last=p.x
 }
 assert(last>1160)
}
console.log('27 configurations passed')

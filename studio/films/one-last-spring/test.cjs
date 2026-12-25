const fs=require('fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const s={}
vm.runInNewContext(fs.readFileSync('index.html','utf8').split('<script id="motion">')[1].split('</script>')[0],s)
for(let i=0;i<=576;i++){
 const p=s.position(i/24)
 assert(Number.isFinite(p.a+p.x+p.y))
 if(i<=144)assert.deepEqual([p.x,p.y,p.a],[478,204,0])
 if(i>0){const q=s.position((i-1)/24);assert(Math.hypot(q.x-p.x,q.y-p.y)<51)}
}
for(let [t,x,y] of [[6,478,204],[7,1014,440],[7.8,1400,440],[9.25,2160,380],[12.85,3790,60],[15,4650,400],[18.6,5850,340],[24,7310,410]]){
 let p=s.position(t);assert(Math.abs(p.x-x)+Math.abs(p.y-y)<.01)
}
assert.equal(s.position(25).x,7310)
assert(s.position(24).x-s.position(23.95).x<.2)
console.log('577 time samples, 8 key poses and final rest passed')
const timing=require('./timing.cjs')
const seconds=timing(120,[[12,6],[47,12.85],[98,18.6]])
assert.equal(seconds(0),0)
assert.equal(seconds(12),6)
assert.equal(seconds(47),12.85)
assert.equal(seconds(98),18.6)
assert.equal(seconds(120),24)
for(let f=1;f<=2880;f++)assert(seconds(f/24)>seconds((f-1)/24))
assert.throws(()=>timing(20,[[14,6],[9,13]]))
assert.throws(()=>timing(20,[[9,13],[10,6]]))
assert.throws(()=>timing(20,[[6,28]]))
assert.throws(()=>timing(5,[[2,NaN]]))
console.log('Cue alignment, ordering and duration passed')

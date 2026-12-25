const T=THREE,canvas=document.querySelector('canvas'),render=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
render.setSize(832,468,false);render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.12
const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,16/9,2,11800),V=T.Vector3
scene.background=new T.Color(0x254456);scene.fog=new T.FogExp2(0x426071,.00062)
let seed=182
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function tex(type){
 const a=document.createElement('canvas');a.width=a.height=512
 let ctx=a.getContext('2d'),img=ctx.createImageData(512,512)
 for(let i=0;i<512*512;i++){
 let x=i%512,y=i>>9,n=167+86*random()
 if(type==='wood')n-=28*Math.sin(y*.24+Math.sin(x*.028)*.45+Math.sin(y*.05)*4)+19*Math.sin(y*1.6+Math.cos(x*.03))
 if(type==='wool')n-=40*Math.cos(x*2+y*.5)*Math.sin(y*1.4)
 for(let j=0;j<3;j++)img.data[i*4+j]=n
 img.data[i*4+3]=255
 }
 ctx.putImageData(img,0,0)
 let m=new T.CanvasTexture(a);m.wrapS=m.wrapT=T.RepeatWrapping;m.colorSpace=T.SRGBColorSpace;return m
}
const woodT=tex('wood'),felt=tex('wool'),grain=tex('')
function mat(color,roughness=.6,metalness=0,map=null,bumpScale=.36){
 return new T.MeshStandardMaterial({color,roughness,metalness,map,bumpMap:map,bumpScale})
}
const wood=mat(0xba6e37,.42,0,woodT),black=mat(0x243547,.7,0,felt),cream=mat(0xffe3ba,.8,0,felt),gold=mat(0xe7a947,.33,.48,grain),steel=mat(0x314655,.39,.48,grain),iron=mat(0x182931,.63,.25),red=mat(0xff2010,.36,.08,grain,.54),wall=mat(0x286268,.78,0,grain),pink=mat(0xbb6958),bronze=mat(0xb45424,.39,.52,grain),glass=mat(0xf6ad22,.19,.13),pupil=mat(0x070807,.14)
const bright=new T.MeshBasicMaterial({color:0xffebba}),light=new T.DirectionalLight(0xffdcaf,3.1)
light.castShadow=true;Object.assign(light.shadow.camera,{left:-680,right:680,top:680,bottom:-680,near:5,far:3300})
light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.95;light.shadow.bias=-.00015
scene.add(light,light.target,new T.HemisphereLight(0x92bdef,0x82472c,1.15))
const rim=new T.DirectionalLight(0xffaf68,4.2);rim.position.set(1,.6,-1);scene.add(rim)
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,32,20),cyl=new T.CylinderGeometry(1,1,1,32)
function put(o,x,y,z,parent=scene){o.position.set(x,y,z);parent.add(o);return o}
function group(x,y,z,parent){return put(new T.Group(),x,y,z,parent)}
function mesh(geo,m,x,y,z,w,h,d,parent){
 let o=put(new T.Mesh(geo,m),x,y,z,parent);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;return o
}
const box=(...args)=>mesh(cube,...args),ov=(...args)=>mesh(sphere,...args)
function rod(m,x,y,z,r,h,parent){return mesh(cyl,m,x,y,z,r,h,r,parent)}
function limb(o,a,b,r){let v=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.set(r,v.length()/2+r*.6,r);o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())}
function hoop(m,x,y,z,r,s,parent){return mesh(new T.TorusGeometry(r,s,10,96),m,x,y,z,1,1,1,parent)}
const ball=group(0,0,0),spin=group(0,0,0,ball)
ov(red,0,0,0,24,24,24,spin)
for(let [r,s] of [[23.2,1],[23.95,2.25]]){
 let h=hoop(cream,0,0,r<23.9?6:0,r,s,spin);h.rotation.y=1.35
}
ov(gold,0,0,23.6,2.5,2.5,.9,spin)
// Interior lit through a bank of windows
const room=group(0,0,0)
for(let i=0;i<16;i++)box(wood,330,-475,i*82-623,1620,22,80,room)
box(wall,-358,-140,0,22,850,1380,room)
box(wall,440,-180,-598,1590,930,30,room)
box(iron,440,-421,-573,1590,75,20,room)
for(let i=0;i<8;i++){
 let x=-110+i*148
 box(wood,x,-153,-575,9,588,12,room)
 if(i<5){box(bright,x+74,26,-573,127,376,12,room);for(let k=0;k<4;k++)box(wood,x+74,177-k*93,-560,130,6,12,room)}
}
for(let k of [-1]){
 box(wall,1090,-110,k*445,60,716,525,room)
 box(wood,1060,-117,k*194,91,704,27,room)
}
box(wood,1090,205,0,85,55,423,room)
box(wall,1110,-158,-312,46,585,295,room).rotation.y=-.63
for(let i=0;i<7;i++)box(wood,130,-240,-240+i*80,964,24,79.5,room)
box(bronze,132,-258,0,960,13,553,room)
for(let x of [-201,551])for(let z of [-225,225]){
 rod(wood,x,-363,z,24,202,room);for(let y of [-285,-319,-431])rod(gold,x,y,z,28,9,room)
}
for(let i=0;i<5;i++){let h=125+random()*80;box(i%2?bronze:wall,100+i*55,-228+h/2,-193,49,h,116,room);box(gold,100+i*55,-206,-193,50,6,117,room)}
// Articulated felt hunter
const feline=group(0,0,0),body=ov(black,0,0,0,1,1,1,feline),rump=ov(black,0,0,0,61,59,61,feline),bib=ov(cream,0,0,0,41,54,42,feline)
const head=group(0,0,0,feline)
ov(black,0,0,0,60,63,72,head)
let eyes=[],ears=[],legs=[],tail=[]
for(let k of [-1,1]){
 let ear=group(-10,36,k*40,head);ears.push(ear)
 for(let inner=0;inner<2;inner++){
 let pin=mesh(new T.ConeGeometry(1,1,4),inner?pink:black,inner?12:0,21,0,inner?10:24,inner?60:84,inner?20:35,ear);pin.rotation.y=.2
 }
 let eye=group(49,7,k*30,head);eye.rotation.y=-k*.39;eyes.push(eye)
 ov(glass,0,0,0,13,21,18,eye);ov(pupil,10,0,0,5.6,18,8,eye);ov(bright,15,8,3,2,3,2,eye)
 ov(cream,51,-19,k*15,20,18,22,head)
 for(let i=0;i<4;i++){
 let hair=rod(cream,63,-15-i*4,k*61,.56,80,head)
 hair.rotation.x=k*(1.42+i*.106);hair.rotation.z=.09
 }
 for(let rear of [true,false])legs.push({k,rear,upper:ov(black,0,0,0,1,1,1,feline),lower:ov(black,0,0,0,1,1,1,feline),foot:ov(cream,0,0,0,23,14,18,feline)})
}
ov(pink,70,-9,0,6,6,10,head)
for(let i=0;i<27;i++)tail.push(ov(i>23?cream:black,0,0,0,14,14,14,feline))
const S=(t,a,b)=>smooth((t-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u
function cat(t){
 let watch=S(t,1.05,1.47),load=S(t,2.5,4.66)*(1-S(t,5.52,5.93)),leap=S(t,5.57,6.2),air=Math.sin(leap*Math.PI)
 let hip=new V(112-35*load+208*leap,-158+8*load+83*air,-32),chest=new V(232-47*load+164*leap,-143-46*load+57*air,-30)
 rump.position.copy(hip);limb(body,hip,chest,56-12*air)
 bib.position.copy(chest);bib.scale.y=53-load*19
 head.position.copy(chest).add(new V(17+watch*16,55-21*load+3*Math.sin(t*3),10))
 head.rotation.set(.07*Math.sin(t*2),-1.05+.91*watch,-.12-.18*watch+.19*load-.42*S(t,6.31,6.91))
 eyes.forEach((o,i)=>{o.scale.y=(.28+.72*watch-.4*load)*(1-.94*Math.sin(Math.PI*S(t,.79,1.12)));o.children[1].scale.z=5+4*watch-3*load;ears[i].rotation.z=.55-.51*S(t,.74+i*.18,1.2+i*.18)+load*.68;ears[i].rotation.x=(i?1:-1)*(.22+.55*load)})
 for(let {k,rear,upper,lower,foot} of legs){
 let u=rear?S(t,5.92,6.36):S(t,5.62,k>0?6:6.15)
 let x=rear?123+191*u:268+(k>0?163:124)*u+35*S(t,6,6.25),y=-214+Math.sin(u*Math.PI)*(rear?50:82)
 let paw=new V(x,y,k>0?0:-69),a=rear?hip:chest,joint=a.clone().lerp(paw,.54)
 joint.y+=rear?11:-11;joint.x+=(rear?22:-16)*(1-air);joint.z=k>0?5:-74
 limb(upper,a,joint,rear?32:21);limb(lower,joint,paw,16);foot.position.copy(paw)
 }
 tail.forEach((o,i)=>{let u=i/26;o.position.set(hip.x-43-132*Math.sin(u*2.4)-65*u*air,hip.y-22+u*u*(155-67*load)+u**4*22*Math.sin(9*t)*(1-S(t,4.7,5.15)),hip.z+u*62*Math.sin(t*3-2*u))})
}
// A suspended railway and its clockwork
let wheels=[],planks=[],springs=[]
function cog(x,y,z,r,rate){
 let g=group(x,y,z)
 hoop(bronze,0,0,0,r,r*.106,g)
 for(let i=0;i<16;i++){
 let pivot=group(0,0,0,g);pivot.rotation.z=i*Math.PI/8
 box(gold,r*1.1,0,0,.21*r,.18*r,.17*r,pivot)
 if(i%2===0)box(steel,r*.48,0,0,r*.94,r*.125,.13*r,pivot)
 }
 rod(gold,0,0,0,r*.24,r*.48,g).rotation.x=Math.PI/2
 wheels.push({g,rate})
}
function track(x,end,y,parent){
 const mid=(x+end)/2
 box(wood,mid,-y-10,0,end-x,20,145,parent)
 for(let z of [-72,72]){
 box(gold,mid,-y-6,z,end-x,12,8,parent)
 box(steel,mid,-y-29,z,end-x,34,9,parent)
 for(let k=x+19;k<end;k+=62)ov(gold,k,-y-25,z*1.08,4,4,3,parent)
 }
}
track(1110,1354,464);track(3490,4600,424);track(5808,5920,364);track(6260,7350,434)
for(let [x,y,time] of [[1400,464,7.8],[2780,404,10.25],[4672,424,15]]){
 let pad=group(x,-y,0)
 track(-46,46,0,pad);box(bronze,0,-13,0,94,24,168,pad)
 for(let i=0;i<10;i++)hoop(gold,x,-y-46-i*12,0,35,5).rotation.x=Math.PI/2+.1
 box(iron,x,-y-472,0,93,660,122)
 springs.push({pad,time,y})
}
for(let i=0;i<12;i++){let g=group(2136+i*52,-404,0);track(0,51,0,g);planks.push(g)}
for(let z of [-67,67]){
 hoop(steel,3790,-230,z,205,12);hoop(gold,3790,-230,z,196,4)
}
for(let i=0;i<56;i++){
 let pivot=group(3790,-230,0);pivot.rotation.z=i*Math.PI/28
 box(wood,0,-201,0,21,14,136,pivot)
}
const gate=group(4160,0,0)
box(steel,0,0,0,56,444,214,gate)
for(let i=0;i<7;i++)mesh(new T.ConeGeometry(13,33,5),gold,0,-237,i*30-90,1,1,1,gate).rotation.z=Math.PI
for(let z of [-126])box(bronze,4160,-134,z,28,690,34)
for(let x of [1150,3530,4180,4510,5860,6290,6740,7150])box(iron,x,-990,0,65,1100,98)
for(let i=0;i<23;i++)cog(1450+i*204,-670-i%2*50,-174,91,i%2?1.2:-1.2)
for(let j=0;j<3;j++)cog(4940+322*j,-[423,335,418][j],0,104,j%2?3:-3)
cog(3790,-230,-189,130,.7)
for(let i=0;i<80;i++){
 let x=1100+random()*8700,z=-970-random()*2450,h=600+random()*1390
 mesh(new T.ConeGeometry(290+random()*560,h,6),i%2?steel:wall,x,h/2-1190,z,1,1,1)
}
for(let i=0;i<17;i++){
 let x=1400+i*400
 rod(iron,x,-1760,-1090,60,3684)
 rod(bronze,x,83,-1090,79,44)
 mesh(new T.ConeGeometry(108,178,8),steel,x,193,-1090,1,1,1)
 for(let k=0;k<6;k++)box(bright,x,-k*109,-1031,15,57,5)
}
const dust=new T.BufferGeometry(),pts=[]
for(let i=0;i<3500;i++)pts.push(random()*8400-150,random()*1100-730,random()*1270-920)
dust.setAttribute('position',new T.Float32BufferAttribute(pts,3))
let motes=new T.Points(dust,new T.PointsMaterial({color:0xffdf91,size:2,opacity:.56,transparent:true}));scene.add(motes)
function draw(t){
 const p=position(t)
 room.visible=p.x<2450;feline.visible=p.x<1780
 cat(t)
 for(let {g,rate} of wheels){g.visible=Math.abs(g.position.x-p.x)<1220;g.rotation.z=rate*t}
 planks.forEach((g,i)=>{let u=Math.max(0,t-9.42-i*.084);g.position.y=-404-780*u*u;g.rotation.z=-u*2;g.visible=u<1.4})
 gate.position.y=282-451*S(t,14.43,14.87)
 for(let {pad,y,time} of springs){
 let u=Math.max(0,t-time)
 pad.position.y=-y-(time===15?47*(1-(1-clamp(u/1.55))**3)*(1-S(t,16.55,16.76)):25*Math.sin(24*u)*Math.exp(-7*u))
 }
 let sy=1
 for(let h of [7,7.8,9.25,10.25,11.55,15,16.55,18.6,19.5,20.15,20.58]){
 let u=t-h;if(u>=0&&u<.25)sy+=(-.32*(1-S(u,.028,.11))+.12*Math.sin(Math.PI*S(u,.11,.25)))*(h>19?.5:1)
 }
 if(t>6&&t<6.23)sy-=.24*Math.sin(Math.PI*(t-6)/.23)
 if(t>15&&t<16.55)sy-=.18*S(t,15.25,16.25)
 ball.position.set(p.x,-p.y+24*(sy-1),0);ball.scale.set(1/Math.sqrt(sy),sy,1/Math.sqrt(sy));spin.rotation.z=-p.a
 light.position.set(p.x+750,799,290);light.target.position.set(p.x,-265,0)
 motes.position.y=t*4
 let framing=S(t,11.2,11.82)*(1-S(t,13.85,14.45)),big=S(t,16.4,17.4)*(1-S(t,17.5,19.5)),end=S(t,20.4,24)
 let target=new V(p.x+86,-p.y+13,0),eye=new V(p.x+110,-p.y+56,535)
 if(t<6.28){
 let close=S(t,.72,2.32),wide=S(t,4.78,5.49),release=S(t,5.96,6.28)
 target.set(379,-157,-11).lerp(new V(head.position.x+18,head.position.y,-22),close).lerp(new V(274,-128,-20),wide).lerp(new V(p.x+86,-p.y+13,0),release)
 eye.set(654,-148,330).lerp(new V(head.position.x+235,head.position.y+7,99),close).lerp(new V(384,-108,548),wide).lerp(new V(p.x+110,-p.y+56,535),release)
 }else{
 let spring=S(t,14.91,15.8)*(1-S(t,16.32,16.95))
 target.lerp(new V(3790,-230,0),framing).lerp(new V(p.x+16,-p.y+4,0),spring).lerp(new V(p.x,-251,0),big).lerp(new V(p.x+18,-411,0),end)
 eye.lerp(new V(3924,-127,740),framing).lerp(new V(p.x+130,-p.y+3,192),spring).lerp(new V(p.x-316,21,830),big).lerp(new V(p.x+137,-393,159),end)
 }
 // Pull focus from the launch to the mechanism, then reveal the drop.
 if(t>6.28&&t<11.2){
 let wide=S(t,7.45,8.6)*(1-S(t,8.85,9.85))
 eye.z+=230*wide;eye.y+=100*wide;target.y=mix(target.y,-254,wide)
 }
 cam.position.copy(eye);cam.lookAt(target)
 cam.rotateZ(-.1*Math.sin(t*3)*framing-.09*big)
 render.render(scene,cam)
}
if(!location.search.includes('render')){
 let start=performance.now()
 function animate(now){let f=Math.min(576,Math.floor((now-start)*.024));draw(f/24);if(f<576)requestAnimationFrame(animate)}
 requestAnimationFrame(animate)
}

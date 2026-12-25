// Smooth monotone time remapping. Each pair is [recording seconds, scene seconds].
module.exports=function timing(duration,cues=[]){
 if(!(duration>0&&Number.isFinite(duration)))throw Error('Invalid duration')
 const pts=[[0,0],...cues,[duration,24]]
 const slopes=[]
 for(let i=1;i<pts.length;i++){
  const [x,y]=pts[i], [a,b]=pts[i-1]
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<=a||y<=b)throw Error('Cue times must increase strictly within the recording and film')
  slopes.push((y-b)/(x-a))
 }
 const tangent=pts.map((_,i)=>i===0?slopes[0]:i===pts.length-1?slopes.at(-1):2/(1/slopes[i-1]+1/slopes[i]))
 return time=>{
  if(time<=0)return 0
  if(time>=duration)return 24
  let i=0
  while(pts[i+1][0]<time)i++
  const [a,b]=pts[i],[x,y]=pts[i+1],w=x-a,u=(time-a)/w
  return b+(y-b)*u*u*(3-2*u)+w*u*(1-u)*((1-u)*tangent[i]-u*tangent[i+1])
 }
}

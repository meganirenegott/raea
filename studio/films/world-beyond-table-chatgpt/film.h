#pragma once
#include "scene.h"
#include "work/cues.h"
float lerpTime(float a,float b,float t){return sat((t-a)/(b-a));}
float arc(float u){return 4*u*(1-u);}
V fly(float u,V a,V b,float h){return mix(a,b,u)+V(0,h*arc(u),0);}
float square(float v){return v*v;}
float tail(float t,float amp,float rate,float damp){return t<0?0:amp*sin(t*rate)*expf(-t*damp);}
const V pivot(62,-5.35,-1.4),bowl(66,-6.35,0),peg(289,-16,0);
float lever(float t){
 float u=t-LEVER;
 return .56f*smooth(0,.195f,u)*(1-smooth(.21f,.61f,u))+tail(u-.61f,-.125f,18,3);
}
#include "opening.h"
struct Mark {int f;V p;float h=0,s=.18f;};
template<size_t N> V poseAt(float f,const Mark (&m)[N]){
 for(int i=1;i<N;i++)if(f<=m[i].f)return fly(lerpTime(m[i-1].f,m[i].f,f),m[i-1].p,m[i].p,m[i-1].h);
 return m[N-1].p;
}
template<size_t N> V squashAt(float f,const Mark (&m)[N]){
 float s=1;for(auto a:m){float d=f-a.f;if(d>=0&&d<5)s+=a.s*(-(1-smooth(.1,1.68,d))+.53*arc(lerpTime(1.33,4.8,d)));}
 return {1/sqrt(s),s,1/sqrt(s)};
}
Shot chase(V p,V eye,float lead,float deg=43,float roll=0,float lift=0){return {p+eye,p+V(lead,lift,0),deg,roll};}
#include "entry.h"
#ifdef GARDEN
#include "garden.h"
#endif
#ifdef KITCH
#include "supper.h"
#endif
#ifdef ATELIER
#include "atelier.h"
#endif
#ifdef VOYAGE
#include "voyage.h"
#endif
#ifdef RETURN
#include "ascent.h"
#endif
// The origin of each set and its placement in the unrolled route.
struct Stage {V off;};
Stage stage(int f){
 if(f<240)return {{}};
 if(f<680)return {{263,-39,0}};
 if(f<1200)return {{704,-39,0}};
 if(f<1800)return {{1220,-39,0}};
 if(f<2520)return {{1892,-36,0}};
 return {{2676.8,-33,0}};
}
int frameOf(float t){return std::clamp(int(roundf(t*24)),0,3573);}
V localPath(int f){
 if(f<240)return Entry::path(f);
#ifdef GARDEN
 if(f<680)return Garden::path(f);
#endif
#ifdef KITCH
 if(f<1200)return Supper::path(f);
#endif
#ifdef ATELIER
 if(f<1800)return Atelier::path(f);
#endif
#ifdef VOYAGE
 if(f<2520)return Voyage::path(f);
#endif
#ifdef RETURN
 if(f>=2520)return Ascent::path(f);
#endif
 return {float(f),1,0};
}
V path(float t){int f=frameOf(t);return localPath(f)+stage(f).off;}
V scaleBall(float t){
 int f=frameOf(t);
 if(f<240)return Entry::size(f);
#ifdef GARDEN
 if(f<680)return Garden::size(f);
#endif
#ifdef KITCH
 if(f<1200)return Supper::size(f);
#endif
#ifdef ATELIER
 if(f<1800)return Atelier::size(f);
#endif
#ifdef VOYAGE
 if(f<2520)return Voyage::size(f);
#endif
#ifdef RETURN
 if(f>=2520)return Ascent::size(f);
#endif
 return {1,1,1};
}
V axis(float t){
 static V axes[3581];static bool once=false;
 if(!once){
  V q=unit(V(-.68,1,.29)),w;
  for(int i=0;i<=3580;i++){
   V d=path(i/24.f)-path((i-1)/24.f);
   if(i==240||i==680||i==1200||i==1800||i==2520)q=unit(V(.18,1,.32));
   if(i>4&&i<=3573){
    w=V(d.z,0,-d.x);
    if(i>=240)w=w*min(1.f,1.16f/max(.001f,len(w)));
    q=unit(rz(w.z)*rx(w.x)*q);
   }
   axes[i]=q;
  }once=true;
 }
 return axes[frameOf(t)];
}

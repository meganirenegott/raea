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
float arm(float t){
 return -.78f*smooth(HIT,HIT+.245f,t)*(1-smooth(HIT+.255f,HIT+.89f,t))+tail(t-HIT-.89f,.12f,16,3);
}
V pan(float t){
 float f=t*24,u=lerpTime(694,804,f);
 // The cross section of the spoon is a paraboloid. A fast rim run with
 // a decreasing radius, then one final stroke of the lever on the downbeat.
 float a=PI+2*PI*(10*u+.72f*u*u);
 float r=1.87f-.42f*u-.37f*smooth(782,803,f);
 float b=lerpTime(804,808,f);
 a+=b*2.64f;
 V p=bowl+V(r*cos(a),1+.126f*r*r,.94f*r*sin(a));
 return pivot+rz(lever(t))*(p-pivot);
}
float cableZ(float x){return 1.8f+4.1f*sin((x-39)*.073f);}
float cableY(float x){return 16.3f+.026f*(x-39)+.56f*sin((x-39)*.12f);}
float bed(float x){return -14.f+.72f*square((x-281)*.21f);}
float hornY(float r){return -9+5.4f*square((r-1.35f)/6.4f);}
constexpr float Mouth=1497/24.f, Throat=1784/24.f, Exit=1794/24.f;
V horn(float t){
 float u=lerpTime(Mouth,Throat,t);
 // Constant tangential speed as the radius shrinks. Phase changes accelerate
 // from a lap in four beats to a lap in two. The final hook drops into the tube.
 float r=8.48f-5.35f*u;
 float a=PI+2*PI*(14.1f*logf(8.48f/r));
 r*=1-smooth(1779,1784,t*24);
 float d=max(0.f,r-1.35f);
 return {171+r*cos(a),hornY(d+1.35f)+sqrt(1+square(.264f*d))+.34f*(1-smooth(0,.078,u)),r*sin(a)};
}
// A folding ribbon of oak slats, seen edge-on, overhead and then along its length.
// Five straightaways are joined by banked hairpins with tangent entry and exit.
V runway(float u){
 constexpr float r=6.25f,L=57,turn=r*PI;
 float s=u*(5*L+4*turn),x=178,z=50;
 for(int j=0;j<5;j++){
  float d=j%2?-1:1;
  if(s<=L||j==4){x+=d*s;break;}
  x+=d*L;s-=L;
  if(s<=turn){float a=s/r; x+=d*r*sin(a);z-=r*(1-cos(a));break;}
  z-=2*r;s-=turn;
 }
 // Keep the last lane away from the wheel until the tangent point.
 x-=10*smooth(.84,1,u);
 return {x,-11-10*u,z};
}
V chute(float u){
 float a=PI*u*.89f;
 return {171+7*u+6.5f*sin(2*PI*u),-15+4*u-1.8f*sin(a)+1.8f*sin(.89f*PI)*smooth(.86,1,u),50*u};
}
V wheel(float u){
 float a=u*6*PI+.13f*sin(6*PI*u);
 return {225+10*sin(a)+6*u,-11-10*cos(a),5*u};
}
float swing(float t){
 float f=t*24.f;
 return .065f-.99f*smooth(2252,2268,f)*(1-smooth(2337,2347,f))+.64f*(smooth(2250,2252,f)-smooth(2252,2260,f))+tail(t-CHIME,.55f,4,1.4f);
}
#include "opening.h"
#include "flights.h"
#include "home.h"
#include "arcade.h"
#include "keys.h"
V path(float t){
 if(t<=PAW)return opening(t);
 auto k=[&](float a,float b){return lerpTime(a,b,t);};
 if(t<=PAW||t>=END)return {0,1,0};
 float f=t*24;
 if(f<694)return travel(f,kitchenRun);
 if(f<808)return pan(t);
 if(f<818)return fly(lerpTime(808,818,f),pan(808/24.f),chinaRun[1].p,2.9);
 if(t<KEYS)return travel(f,chinaRun);
 if(t<EJECT)return keyboard(t);
 if(t<Mouth)return fly(k(EJECT,Mouth),{151.16,-7,0},horn(Mouth),8.9);
 if(t<Throat)return horn(t);
 if(t<Exit)return mix(V(171,-8,0),chute(0),k(Throat,Exit));
 if(t<BRIDGE)return chute(k(Exit,BRIDGE));
 if(t<LOOP)return runway(k(BRIDGE,LOOP));
 if(t<OUT)return wheel(k(LOOP,OUT));
 if(t<REST)return travel(f,drums);
 if(t<HIT)return arcade(t);
 if(t<HIT+.2f)return peg+rz(arm(t))*(V(282.6,bed(282.6),0)-peg);
 if(t<CABLE)return fly(k(HIT+.2f,CABLE),path(HIT+.19999f),{246,cableY(246),cableZ(246)},20.8f)+V(0,0,20.f*arc(k(HIT+.2f,CABLE)));
 if(t<REPRISE){float u=k(CABLE,REPRISE),x=246-207*(u+.045f*arc(u));return {x,cableY(x),cableZ(x)};}
 return home(f);
}
V scaleBall(float t){
 float s=1,h=1; if(t>=KEYS&&t<EJECT){s=keySquash(t);return {1/sqrt(s),s,1/sqrt(s)};} if(t<=PAW)s=openingSquash(t);
 if(t>PAW&&t<KEYS){
  s=t*24<804?impulse(t*24,kitchenRun):impulse(t*24,chinaRun);
  h-=.24f*arc(lerpTime(PAW,PAW+.13f,t));
  return {h/sqrt(s),s/sqrt(h),1/sqrt(s*h)};
 }
 if(t>=REPRISE){
  for(auto h:{V(3139,.21),V(3459,.19),V(3524,.095),V(3534,.079)}){
   float d=t*24-h.x;
   if(d>=0&&d<3)s-=h.y*(1-smooth(.1f,1.55f,d));
  }
  return {1/sqrt(s),s,1/sqrt(s)};
 }
 if(t>=REST&&t<HIT){s=arcadeSquash(t);return {1/sqrt(s),s,1/sqrt(s)};}
 for(auto hit:{V(TEA,.28),V(PIN,.32),V(CHINA,.18),V(SPOON,.22),V(LEVER+.05f,.24),V(PLATE,.26),V(PLATE2,.21),V(PLATE3,.21),V(KEYS,.27),V(TRIP,.31),V(EJECT-.1f,.23),V(BELL,.1),V(BRIDGE,.16),V(CHIME,.25),V(REST,.2),V(HIT+.03f,.32),V(CABLE,.23),V(LAND,.33),V(AGAIN,.25),V(136.55,.16),V(138.31,.09),V(139.55,.048)}){
  float u=t-hit.x;
  if(u>=0&&u<.32f)s+=hit.y*(-(1-smooth(.025,.125,u))+.42f*arc(lerpTime(.103,.32,u)));
 }
 h-=.29f*arc(lerpTime(PAW,PAW+.145f,t));
 return {h/sqrt(s),s/sqrt(h),1/sqrt(s*h)};
}
// Integrate angular displacement from contact travel. Coast in the air.
V axis(float t){
 static V axes[3581];static bool once=false;
 if(!once){
  V q=unit(V(-.68,1,.29));V w;
  for(int i=0;i<=3580;i++){
   float a=i/24.f;V d=path(a)-path(a-1/24.f);
   if(a>4/24.f&&a<=END){
    if(a>LOOP&&a<=OUT)w={0,0,-len(d)};
    else if(a>=HIT+.24f&&a<CABLE)w={.01,0,.41};
    else if(a>=3119/24.f&&a<LAND)w={0,0,.72};
    else if(a>LEVER+.18f&&a<PLATE)w={.014f,0,-.224f};
    else w={d.z,0,-d.x};
    q=unit(rz(w.z)*rx(w.x)*q);
   }
   // Impacts at the piano and clock change the spin axis.
   if(i==1043)q=unit(V(-.2736419737,.9598689079,-.0614146963));
   if(i==2426)q=unit(V(.1689539105,-.3789459765,-.9098650217));
   axes[i]=q;
  }once=true;
 }
 return axes[std::clamp(int(roundf(t*24)),0,3580)];
}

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
 float u=lerpTime(SPOON,LEVER,t);
 float a=PI*(1+5.35f*(1.64f*u-.64f*u*u));
 float r=1.62f*square(1-u)+.038f*arc(u);
 V p=bowl+V(r*cos(a),1+.12f*r*r+.38f*abs(tail(t-SPOON,1,13,2)),r*sin(a));
 return pivot+rz(lever(t))*(p-pivot);
}
float cableZ(float x){return 1.8f+4.1f*sin((x-39)*.073f);}
float cableY(float x){return 16.3f+.026f*(x-39)+.56f*sin((x-39)*.12f);}
float bed(float x){return -14.f+.72f*square((x-281)*.21f);}
float hornY(float r){return -9+5.4f*square((r-1.35f)/6.4f);}
V horn(float t){
 float u=lerpTime(BELL,DRAIN,t),a=PI*(1+5.75f*(.46f*u+.54f*u*u));
 float r=(8.48f-7.3f*(u*.65f+.35f*square(u)))*(1-smooth(.925f,1,u));
 float d=max(0.f,r-1.35f);
 return {171+r*cos(a),hornY(d+1.35f)+sqrt(1+square(.264f*d))+.34f*(1-smooth(0,.078,u)),r*sin(a)};
}
V runway(float u){return {178+47*u,-18-3*u,3.6f*sin(2*PI*u)};}
V wheel(float u){
 float a=u*2*PI+.32f*sin(2*PI*u);
 return {225+10*sin(a)+6*u,-11-10*cos(a),2.7f*sin(PI*u)*sin(PI*u)+5*u};
}
float swing(float t){
 float q=lerpTime(OUT,CHIME,t);
 return .065f-.84f*sin(PI*q)+tail(t-CHIME,-.41f,1.32f,.44f);
}
V path(float t){
 auto k=[&](float a,float b){return lerpTime(a,b,t);};
 if(t<=PAW||t>=END)return {0,1,0};
 if(t<TEA)return fly(k(PAW,TEA),{0,1,0},{13,1,-.8},2.74);
 if(t<PIN)return fly(k(TEA,PIN),{13,1,-.8},{27,-1,0},1.87);
 if(t<CHINA)return fly(k(PIN,CHINA),{27,-1,0},{38,1,0},6.14);
 if(t<GLANCE){float u=k(CHINA,GLANCE);return {38+18.14f*u,1+.72f*abs(tail(t-CHINA,1,6,1.83)),.22f*sin(PI*u)-.25f*u};}
 if(t<LIP)return mix(V(56.14,1,-.25),V(57.55,1,.11),k(GLANCE,LIP));
 if(t<SPOON)return fly(k(LIP,SPOON),{57.55,1,.11},pan(SPOON),1.56f);
 if(t<LEVER+.157f)return pan(t);
 if(t<PLATE)return fly(k(LEVER+.157f,PLATE),pan(LEVER+.157f),{78,.7,0},10.5);
 if(t<PLATE2)return fly(k(PLATE,PLATE2),{78,.7,0},{90,-1.3,1.4},3.5);
 if(t<PLATE3)return fly(k(PLATE2,PLATE3),{90,-1.3,1.4},{102,-3.3,.6},2.13);
 if(t<KEYS)return fly(k(PLATE3,KEYS),{102,-3.3,.6},{113,-7,0},3.84);
 if(t<TRIP){
  float u=k(KEYS,TRIP),x=113+37*(u+.14f*arc(u)),z=.82f*sin(u*4*PI);
  return {x,-7+.46f*abs(tail(t-KEYS,1,8,1.86))-.14f*square(cos((x-113)*PI/2))*smooth(KEYS,KEYS+.1f,t)*(1-smooth(147,149,x)),z};
 }
 if(t<EJECT){
  float u=k(TRIP,EJECT);return {150+1.16f*smooth(0,.32f,u),-7-1.28f*smooth(.24f,.58f,u)+1.28f*smooth(.92,1,u),0};
 }
 if(t<BELL)return fly(k(EJECT,BELL),{151.16,-7,0},horn(BELL),9.6);
 if(t<DRAIN)return horn(t);
 if(t<BRIDGE){
  float u=k(DRAIN,BRIDGE);float g=lerpTime(.22f,1,u);
  return {171+7*g*g,-8-10*u+.71f*arc(u)*sin(u*2*PI),0};
 }
 if(t<LOOP){float u=k(BRIDGE,LOOP);return runway(.58f*u+.42f*u*u);}
 if(t<OUT)return wheel(k(LOOP,OUT));
 if(t<CHIME)return mix(wheel(1),V(254,-21,5),k(OUT,CHIME));
 if(t<REST)return fly(k(CHIME,REST),{254,-21,5},{276,bed(276),0},10.8);
 if(t<HIT){float u=k(REST,HIT),x=276+6.6f*(1-powf(1-u,3))+1.8f*tail(t-REST,1,2.35f,.46f);
  return {x,bed(x)+abs(tail(t-REST,1.73f,6.4,1.47f)),.95f*tail(t-REST,1,1.82f,.34f)};
 }
 if(t<HIT+.2f)return peg+rz(arm(t))*(V(282.6,bed(282.6),0)-peg);
 if(t<CABLE)return fly(k(HIT+.2f,CABLE),path(HIT+.19999f),{246,cableY(246),cableZ(246)},18.5f);
 if(t<REPRISE){float u=k(CABLE,REPRISE),x=246-207*(u+.045f*arc(u));return {x,cableY(x),cableZ(x)};}
 if(t<LAND)return fly(k(REPRISE,LAND),{39,cableY(39),cableZ(39)},{20,1,0},2.75);
 if(t<AGAIN)return fly(k(LAND,AGAIN),{20,1,0},{11.5,1,.65},5.45);
 if(t<QUIET){
  float u=k(AGAIN,QUIET),a=134.097f,h=0;
  for(auto d: {V(136.55,2.35),V(138.31,1.06),V(139.55,.43),V(140.31,.154),V(QUIET,.044)}){
   if(t<d.x){h=d.y*arc(k(a,d.x));break;}a=d.x;
  }
  return {11.5f-9.3f*(u+.11f*arc(u)),1+h,.65f*(1-u)};
 }
 float u=k(QUIET,END);return {2.2f*square(1-u)-.08f*arc(k(KICK,END)),1,.15f*arc(u)*sin(2*PI*u)};
}
V scaleBall(float t){
 float s=1,h=1;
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
   if(a>PAW&&a<END){
    if(a>LOOP&&a<=OUT)w={0,0,-len(d)};
    else if(a>=HIT+.24f&&a<CABLE)w={.01,0,.41};
    else if(a>=REPRISE&&a<LAND)w={0,0,.52};
    else if(a>LEVER+.18f&&a<PLATE)w={.014f,0,-.224f};
    else w={d.z,0,-d.x};
    q=unit(rz(w.z)*rx(w.x)*q);
   }axes[i]=q;
  }once=true;
 }
 return axes[std::clamp(int(roundf(t*24)),0,3580)];
}

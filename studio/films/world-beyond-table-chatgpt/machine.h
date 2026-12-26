#pragma once
namespace Machine{
#include "piano.h"
void bell(float t){
 // Flared brass mouth and rolled rim of the phonograph.
 push({171,0,0});
 auto point=[](float r,float a){return circ(a)*r+V(0,hornY(r),0);};
 auto norm=[](float r,float a){return unit(V(0,1,0)-circ(a)*(.26367f*(r-1.35f)));};
 for(int i=0;i<25;i++){
  float r=1.37f+.294f*i,b=r+.294f;
  for(int j=0;j<88;j++){
   float a=PI*j/44,k=PI*(j+1)/44;
   sqn(point(r,a),point(r,k),point(b,k),point(b,a),norm(r,a),norm(r,k),norm(b,k),norm(b,a),j%11?Mat(0xc58b4e,BRASS):gold);
  }
 }
 ring({0,hornY(8.72),0},8.72,.23,sunny,R(),88);
 ring({0,-9.18f,0},1.5,.119,gold);
 for(int i=0;i<3;i++)ring({0,-9.56f-i*.57f,0},1.38,.077,ice);
 for(int j=0;j<8;j++) {
  float a=PI*j/4;
  for(int i=0;i<6;i++){
   float r=1.42f+i*1.19f;rod(point(r,a),point(r+1.19f,a),.066,sunny,6);
  }
 }
 pop();
 // Cabinet and moving 78 below the bell
 box({164,-23,-4.71},{13.67,6.15,10},nut);
 box({164,-20,-4.71},{14,.61,10.5},warm);
 for(float x:{158.4f,169.6f})post(x,-24,-4.7,1.57);
 rod({164,-19.66,-4.35},{164,-19.24,-4.35},4.59,dark,48);
 ring({164,-19.24,-4.35},1.38,.14,gold);
 rod({164,-19.29,-4.35},{164,-19,-4.35},.84,jade,20);
 V q=V(164,-19.19,-4.35)+circ(t*3)*3.25f;
 oval(q,{.9,.041,.11},steel,ry(-t*3),12,6);
 rod({171,-9.17,-1.51},{171,-15,-4},.54,gold);
 rod({171,-15,-4},{171,-22,-4},.74,gold);
 for(int j=0;j<50;j++){
  float u=j/50.f,u2=(j+1)/50.f;
  V a=chute(u),b=chute(u2);
  if(t>BRIDGE){float w=22*smooth(BRIDGE,BRIDGE+1.5,t);a.y-=w;b.y-=w;}
  for(int d:{-1,1})rod(a+V(.655f*d,-.856f,0),b+V(.655f*d,-.856f,0),.116,gold);
  if(j%5==0&&j>=15){rod(a+V(0,-1,0),{a.x,-35,a.z},.365f,nut,12);ring(a+V(0,-1.9,0),.434,.11,gold);}
 }
}
void fallBridge(float t){
 box({202,-34,0},{46,2,20},dark);
 for(int i=0;i<23;i++){
  box({180+2.f*i,-32.74f,0},{.6,.45,21.6},black);
  box({180+2.f*i,-32.45f,0},{.235,.13,20.3},steel);
 }
 for(int s:{-1,1})box({202,-32.74f,10.7f*s},{47,.75,1.51},gold);
 for(int i=0;i<208;i++){
  float u=i/208.f,k=(i+1)/208.f;
  V a=runway(u),b=runway(k);
  float end=BRIDGE+(LOOP-BRIDGE)*k;
  float v=lerpTime(end+.025f,end+.72f,t);
  if(v>=1)continue;
  V shift={0,-1.22f-13*v*v,0};
  push((a+b)*.5f+shift,rz(1.37f*v)*rx(v*sin(i*4.f)));
  R r=ry(-atan2f(b.z-a.z,b.x-a.x));
  box({},{len(b-a)+.08f,.44f,3.88f},i%2?nut:warm,r);
  for(int d:{-1,1}){
    V c=r*V(0,.17,1.63f*d);
    box(c,{1.65,.18,.41},i%4?gold:jade,r);
    if(i%3==0)oval(c+V(0,.115,0),{.107,.07,.107},sunny,R(),7,4);
  }
  pop();
 }
 for(int i=0;i<208;i+=8){
   V a=runway(i/208.f);
   rod({a.x,-35,a.z},a+V(0,-2,0),.67f,nut,12);
   ring(a+V(0,-2.22,0),.69,.18,gold);
 }
}
void clockwork(float t){
 for(int i=0;i<262;i++){
  float u=i/262.f,v=(i+1)/262.f;
  auto n=[](float a){float k=a*6*PI+.13f*sin(a*6*PI);return V(sin(k),-cos(k),0);};
  auto bedPt=[&](float a){return wheel(a)+n(a)*1.25f;};
  V a=bedPt(u),b=bedPt(v);
  V c=unit(b-a),axis=unit(cross(c,n(u)));
  if(i<88){
   a.z=-.58;b.z=-.58;
   box((a+b)*.5,{len(b-a)+.052f,.44,1.05},i%4?nut:warm,R{c,cross(axis,c),axis});
   rod(a,b,.268f,sunny,8);
  }
  rod(a+V(0,0,.2),b+V(0,0,.2),.083,i%6?gold:jade,8);
  if(i%7==0)rod({a.x,a.y,-1},{a.x,a.y,5.28},.061,warm,7);
 }
 gear({228,-11,-4},7.8,(t-LOOP)*.36f,Mat(0x9b6337,BRASS),32);
 gear({240,-6,-4},3.77,-(t-LOOP)*.75f,gold);
 gear({247,-11,-4},4.09,(t-LOOP)*.69f,gold);
 box({236,-15,-7.12},{42,38,2},Mat(0x213f47,WOOD));
 rail({231,-22.45,5},{256,-22.45,5},4,.91f,warm);
 rail({231,-22.33,6.9},{256,-22.33,6.9},.22,.53,gold);
 post(250,-22.83,5,1.4);
 for(int i=0;i<3;i++){
  float x=237+i*3.87f,h=12.5f+6.47f*sin((t-OUT)*1.28f+.82f*i);
  rod({x,5,-.32f},{x,5-h,-.32f},.067f,sunny);
  rod({x,5-h,-.32f},{x,1-h,-.32f},.928f,gold,24);
  ring({x,1-h,-.32f},.91,.12,black);
 }
 // The striker accelerates through the lowest point as the ball leaves the rail.
 for(int j=0;j<3;j++){
  float x=j==0?256.27f:j==1?228.73f:239.73f;
  float f=t*24;
  float trigger=j==0?max(1-smooth(2328,2335,f),0.f):j==1?smooth(2274,2284,f):smooth(2329,2336,f)*(1-smooth(2337,2344,f));
  float v=-21-5*(1-trigger);
  rod({x,v,3.47},{x,v,6.53},1.265,jade,32);
  ring({x,v,6.51},1.18,.126,gold,rx(PI/2));
  rod({x,v,6.5},{x,v,6.64},.63,gold);
  rod({x,-32,5},{x,v-1,5},.43,nut);
 }
 for(int j:{6,7,8,9,10,11}){
  Node n=drums[j];
  V a=n.p; float d=t-n.f/24.f;
  if(j==9){a.z-=8.f*(1-smooth(2377,2385,t*24));}
  // A sprung pad faces into the angle of the incoming and departing chords.
  V normal=unit(unit(drums[j-1].p-a)+unit(drums[j+1].p-a)+V(0,.15,-.08));
  if(j==8)normal=unit(V(-1,.05,.22));
  V c=a-normal*(1.03f+tail(d,.39,21,5));
  V side=unit(cross(normal,{0,0,1}));
  R rot{side,normal,cross(side,normal)};
  rod(c-normal*.8,c,1.57,jade,26);
  ring(c,1.51,.09,gold,rot,30);
  rod(c,c+normal*.035f,1.42,cream,26);
  rod(c-normal*.9,c-normal*.9+V(0,0,-9),.17,gold);
  for(int h=0;h<4;h++)ring(c-normal*(1.03f+h*.21f),.68,.079,steel,rot,20,6);
 }
 float angle=swing(t);
 push({249.98f,-1.f,3.26f-4.7f*(1-smooth(2345.7f,2347,t*24))},rz(angle));
 rod({},{0,-19,0},.28,gold);
 rod({0,-19,-1},{0,-19,2.66},1.95,gold,44);
 ring({0,-19,2.69},1.69,.12,sunny,rx(PI/2),44);
 oval({0,-19,2.7},{1.44,1.44,.34},jade,R(),22,12);
 pop();
}
#include "toys.h"
void overhead(float t,V p){
 int from=max(0,int((p.x-39)/2)-34),to=min(103,int((p.x-39)/2)+34);
 for(int i=from;i<=to;i++){
  float x=39+2*i,y=min(x+2,246.f);
  auto c=[](float q){return V(q,cableY(q)-1.05,cableZ(q));};
  V a=c(x),b=c(y);
  for(int j:{-1,1})rod(a+V(0,0,.662f*j),b+V(0,0,.662f*j),.28f,gold,10);
  if(i%5==0){
   rod(a+V(0,-.18,-.89),a+V(0,-.18,.92),.172f,black);
   rod(a+V(0,-.19,0),a+V(0,-.64,-13),.26,black);
   rod(a+V(0,-.64,-13),a+V(0,22,-13),.144f,gold);
   ring(a+V(0,-1.4,-.29),1.04,.15,gold,rx(PI/2),18,6);
  }
 }
}
void machine(float t,V p){
 if(p.x>78&&p.x<209)piano(t,p);
 if(p.x>120&&p.x<226)bell(t);
 if(p.x>141&&p.x<252)fallBridge(t);
 if(p.x>170&&p.x<327)clockwork(t);
 if(p.x>215)cushion(t);
 if(p.x>19&&p.x<309)overhead(t,p);
}
}

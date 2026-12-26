#pragma once
namespace Ascent{
using namespace Machine;
Mat night(0x102c42,WOOD),bone(0xfce2ad,CERAMIC),plum(0x73334d,FABRIC),copper(0xb86935,BRASS),bulb(0xffc16c,GLOW),silk(0x3e8493,FABRIC),aqua(0x55b5ac,CERAMIC);
void conduit(V a,V b,float r,Mat m){
 auto d=unit(b-a);
 rod(a,b,r,m,24);
 for(float u:{.16f,.84f}){V v=mix(a,b,u);rod(v-d*.33f,v+d*.33f,r+.15f,gold,20);}
}
void lamp(V a,float r){
 rod(a+V(0,r,0),{a.x,64,a.z},.08,black);
 cone(a+V(0,r,0),a+V(0,r*1.65f,0),.45*r,.3*r,gold,24);
 oval(a,{r,r*1.2f,r},bulb,R(),16,12);
 ring(a,r,.066,gold);
}
void clock(float f,V p){
 // Pipes lead into the open back of a clock. Raised pallets pinch off each exit.
 box({165,-36,0},{552,1,112},nut);
 box({165,7,-30},{558,127,2},night);
 for(int i=-2;i<=12;i++){
  float x=31*i;
  if(abs(x-p.x)>69)continue;
  box({x,1,-27},{2,116,2},nut);
  for(int j:{-1,1})box({x+j*.87f,1,-25.9},{.15,116,.1},gold);
  if(i%3==0){push({0,0,12});StudioSet::windowSet(x+15,11,21,58,f/24,0);pop();}
  gear({x+12,1+10*sin(x),-15},8.2f,.021f*f+i,i%2?copper:gold);
  gear({x+4,-16+10*sin(x),-16},7.1,-.023*f+i,steel,16);
  if(!(i%2))lamp({x+8,14+12*sin(x),-9},1.26);
 }
 if(f<2644){
  for(int j=-3;j<9;j++){
   float x=11*j;
   conduit({x,-35,-6},{x,-4+4*sin(x),-6},1.58,j%2?steel:copper);
   ring({x,-4+4*sin(x),-6},1.58,.17,gold);
  }
  for(int i=0;i<4;i++){
   V a=marks[i].p-V(0,2.41,0),b=marks[i+1].p-V(0,2.41,0);
   conduit(a,b,1.39,copper);
   oval(a,{1.54,1.54,1.54},gold);
   if(i>=1){
    V c=a-V(0,-.5,3.5);
    push(c,rz(f*.13f));ring({},2.29,.32,plum,rx(PI/2));
    for(int q=0;q<3;q++)box({},{4,.23,.5},copper,rz(q*PI/3));
    pop();
   }
  }
  push({75,-15,0},rz(tail((f-2584)/24,.38,13,4)));
  box({0,-.75,0},{11,1.5,6},jade);
  rod({0,-8,0},{0,-.65,0},.75,gold);
  for(int j=0;j<7;j++)ring({0,-2.f-j,0},2.56,.21,copper);
  pop();
  for(int j=0;j<14;j++){
   float u=sat((f-2584-j*.7f)/22);
   if(u>0&&u<1)ring({74+3.6f*cos(6.f*j),-15+18*u,-3.f-.14f*j},1.4f*u,.063,cream);
  }
 }
 if(f>=2550&&f<2730)for(int j=0;j<2;j++){
  float x=109+j*36,y=-10+4*j;
  float k=(f-(j?2644:2604))/(j?29:30);
  push({x,y,-1.5},rz(-PI*k));
  gear({},9.31,0,j?gold:copper,24);
  ring({},10.84,.23,gold,rx(PI/2),76);
  for(int i=0;i<12;i++){
   push({},rz(i*PI/6));
   box({-10.08,0,.21},{1.6,1.26,2.87},nut);
   oval({-9.22,0,1.74},{.38,.38,.28},gold,R(),12,6);
   pop();
  }
  push({-11,0,1.5});
  box({.37,0,0},{.72,4,2.76},jade);
  for(int k:{-1,1})box({-.005,1.91f*k,0},{.06,.21,2.79},gold);
  pop();pop();
 }
 if(f>2624&&f<2840){
  for(int j=0;j<3;j++){
   V a=marks[9+j].p-V(0,1.47,0);
   if(j==2)a.x-=2;
   box(a,{j==0?10.f:15.f,.9,5.2},warm);
   for(int k:{-1,1})box(a+V(0,0,k*2.52f),{12,.96,.16},gold);
   float q=2.2f*smooth(2691+j*12,2703+j*12,f);
   push(a+V(7,18,-3),rz(-.85f+.74f*q));
   rod({},{0,-17,0},.33,gold);
   oval({0,-16.5,0},{2.82,3.18,1.01},gold);
   oval({0,-16.5,1},{1.86,2.17,.45},jade);
   pop();
  }
  // The face appears beyond the last brass chime.
  push({228,2,-9},rz(-.056));
  rod({0,0,-2},{},22,night,80);
  for(float r:{21.3f,20.8f,14.f})ring({},r,.32,gold,rx(PI/2),82);
  for(int i=0;i<60;i++){
   push({},rz(i*PI/30));
   box({0,18.8f,.32},{i%5?.26f:.78f,i%5?1.2f:3.24f,.32},i%5?cream:sunny);
   pop();
  }
  for(int j=0;j<2;j++){
   push({0,0,.61f+j*.43f},rz(-.04f*(j+1)*f));box({0,5,0},{.56,15,.35},gold);pop();
  }
  pop();
  for(int i=12;i<17;i++){
   V a=marks[i].p;
   push(a-V(0,2.42,0),rz(tail((f-marks[i].f)/24,.37f,19,4)));
   rod({0,0,-7},{0,0,3},1.46,i%2?jade:copper,32);
   ring({0,0,2.9},1.42,.13,sunny,rx(PI/2));
   rod({0,0,3},{0,0,3.19},.67,gold,14);
   pop();
  }
 }
 if(f>2756){
  for(int i=0;i<3;i++){
   V a=marks[i+16].p-V(0,1.64f,0);
   box(a,{10,1.2,6.72},nut);
   box(a+V(0,.61,0),{10,.18,6.73},gold);
   rod(a-V(0,10,0),a,.73,steel);
  }
  // Rising piston and a cork. The gauge climbs before the release.
  float k=smooth(2820,2826,f);
  push({321,-7,0},rz(-k*.59));
  cone({0,-22,0},{0,-.5,0},3.81,4.6,copper,40);
  for(int j=0;j<5;j++)ring({0,-4.f*j-1,0},4.61f-j*.16f,.21,gold,R(),42);
  pop();
  V plunger=mix(marks[19].p,marks[20].p,lerpTime(2820,2826,f));
  rod(plunger-V(0,15,0),plunger-V(0,1.54,0),2.76,steel,32);
  rod(plunger-V(0,1.54,0),plunger-V(0,1,0),3.7,aqua,32);
  push({326,3,-7});
  rod({0,0,-1},{},5,cream,44);ring({},5,.36,gold,rx(PI/2),40);
  for(int j=-8;j<9;j++){R a=rz(j*.24);box(a*V(0,4,.14),{.19,1.12,.13},nut,a);}
  push({0,0,.41},rz(1.7-3.41*smooth(2786,2820,f)+.12*sin(f*1.11)));box({0,1.8,0},{.28,4.34,.13},plum);pop();pop();
  for(int i=0;i<25;i++){
   float u=lerpTime(2820+i*.22f,2849+i*.22f,f);
   if(u>0&&u<1){
    V pt(322+u*(11+9*cos(i*3.5f)),24*u-5,5*sin(i*4.f)-3);
    box(pt,{.34,.92,.067},i%2?sunny:aqua,rz(i+9*u)*rx(4*i));
   }
  }
  for(int i=0;i<3;i++){
   V a=marks[21+i].p;
   push(a-V(0,1.54,0),rz(tail((f-marks[21+i].f)/24,.32,12,4)));
   box({},{10,1,6},nut);box({0,.56,0},{10,.12,6},gold);
   for(int j:{-1,1})rod({0,0,2.73f*j},{.56,26,2.73f*j},.12,gold);
   pop();
  }
 }
}
}
#include "loft.h"

#pragma once
namespace Entry{
using namespace Machine;
void draw(float f,V p){
 float t=f/24;
 if(f<54){
  house(0,t,p.x);table(t);
 }else{
  push({0,-14,0});StudioSet::shell();pop();
  for(int j=0;j<8;j++){
   float x=22+j*35;
   if(abs(x-p.x)>75)continue;
   if(j%2==0)StudioSet::bookcase(x,-32,j%3);
   else{StudioSet::windowSet(x,9,24,46,t,0x70516b);StudioSet::plant(x,-35,-24,5.6,0x396c63);}
  }
  if(f<72)table(t);
 }
 if(f<95){
  // A sagging, tasseled cushion. Its corners spring up after the landing.
  float dip=tail(t-70/24.f,1.4,17,4);
  for(int j:{-1,1})for(int k:{-1,1})post(41+j*6,-11,2+k*4,.65);
  box({41,-11,2},{15,1.5,10},nut);
  oval({41,-8.43f-.5f*dip,2},{9,1.43f-.5f*dip,6},Mat(0x296879,FABRIC),rz(-.068f*dip),46,20);
  for(int i=0;i<48;i++){
   auto pt=[&](int i){V v=circ(PI*i/24);return V(41,-8.41f,2)+v*V(9,1,6)+V(0,dip*.3f*v.x,0);};
   rod(pt(i),pt(i+1),.113,gold,7);
   if(i%6==0)cone(pt(i),pt(i)-V(.38*dip,1.76,.12),.18,.52,Mat(0xc89a44,FABRIC));
  }
 }
 if(f>46&&f<158){
  for(int i=0;i<5;i++){
   float dt=(f-84-i*10)*.1;
   float a=-1.37f*smooth(0,1.67,dt)+tail(dt-1.67f,-.105,13,3);
   float x=57+i*11,h=19-i;
   push({x,-22,-.28},rz(a));
   Mat spine(i%2?0x205858:0x8c3840,FABRIC);
   box({0,h*.5f,0},{4.41,h-.18f,9.8},0xe8d1a0);
   for(float j:{-2.21f,2.21f})box({j,h*.5f,0},{.29,h,10.4},spine);
   box({0,h*.5f,5},{4.58,h,.64},spine);
   for(float z:{.07f,.11f,.84f,.92f})box({0,h*z,5.34},{4.54,.27,.13},gold);
   StudioSet::sun(0,h*.59f,5.37f,1.92,gold);
   pop();
   for(int j=0;j<3;j++){
    float u=sat((f-85-i*10-j*1.5f)/17.f);
    if(u>0&&u<1)box({x+u*7,-3.f-i+arc(u)*3-9*u,-4.f-j*.2f},{2.83,.07,3.48},0xffdfa5,rz(u*5)*rx(3*u));
   }
  }
  box({81,-23,-1},{58,2,15},nut);
  box({81,-22.33,6.54},{58,.31,.2},gold);
 }
 if(f>=84&&f<190){
  // The swinging brass trapeze has a wind-up bird at the far end.
  float a=tail(t-6,.55f,9,2.14);
  push({124,6,1},rz(a));
  for(int j:{-1,1}){
   rod({0,0,j*5.f},{0,-23,j*5.f},.156,gold);
   for(int k=0;k<6;k++)oval({0,-2.f-3*k,5.f*j},{.28,.51,.28},sunny,R(),10,6);
  }
  rod({0,-24,-5.6},{0,-24,5.6},1,warm,32);
  for(int j:{-1,1})ring({0,-24,4.9f*j},1,.18,gold,rx(PI/2));
  push({0,-21.52f,-3.6f},rz(-a));
  oval({},{2.3,1.6,1.19},Mat(0x2e9896,CERAMIC));
  oval({1.6,1.62,0},{1.2,1.2,1.2},Mat(0x3f9fb0,CERAMIC));
  cone({2.28,1.51,.2},{4.17,1.37,.3},.56,.03,sunny);
  for(int k:{-1,1}){
   oval({2.06,1.83,1.04f*k},{.29,.29,.21},black);
   push({-.2,.4,1.1f*k},rz(-.45f+sin(t*22)*a*2));
   for(int j=0;j<4;j++)oval({-1.1f,-.66f+j*.39f,0},{1.33f+.28f*j,.36,.28},j%2?gold:jade,rz(j*.12));
   pop();
  }
  pop();pop();
  rod({124,6,-9},{124,6,9},.55,gold);
 }
 if(f>=135){


  box({211,-47,1},{183,1,79},Mat(0x755637,WOOD));
  for(int i=10;i<20;i++)box({199.f+(i-10)*10,-30,-24},{10.03,81,2},Mat(0x286367,WALL));
  for(int j=10;j<20;j++)box({199.f+(j-10)*10,-21,-22},{.6,46,1},nut);
  for(int i=11;i<19;i++)box({198.f+(i-10)*10,-20,-21},{8,2,.3},gold);
  for(int i=10;i<18;i++){
   float x=199+(i-10)*10;
   if(i%2)StudioSet::plant(x,-47,-12,6.4);
  }
  for(int j=0;j<13;j++){
   float x=143+9.7f*j,y=-13.6f-2.79f*j;
   box({x,y-7,-2},{9.68,14,15},nut);
   box({x,y,-2},{10,.58,15.2},warm);
   box({x,y+.31f,-2},{9.8,.18,8.3},Mat(0x843746,FABRIC));
   for(int k:{-1,1})box({x,y+.405f,-2+k*3.94f},{9.8,.051,.22},sunny);
  }
  // The bannister divides into two strands before the missing step.
  for(int i=11;i<int(std::size(turns));i++){
   Mark a=turns[i-1],b=turns[i];
   for(float k:{-.58f,.58f})rod(a.p+V(0,-.975,k),b.p+V(0,-.975,k),.174,gold);
   rod(a.p-V(0,1,0),a.p-V(0,7.36f,0),.37,nut);
  }
 }
}
}

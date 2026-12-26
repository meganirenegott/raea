#include "film.h"
#include <cassert>
int main(){
 float deck=100,key=100,zClear=100,errors=0;
 for(int i=0;i<=3580;i++){
   float t=i/24.f;V p=path(t);
   if(i>=335&&i<345)deck=min(deck,len(V(max(0.f,p.x-23),max(0.f,p.y))));
   if(t>=KEYS&&t<=TRIP)zClear=min(zClear,p.z+1.9f);
   if(t>=TRIP&&t<EJECT)key=min(key,len(V(max(0.f,p.x-149.975f),max(0.f,p.y+8))));
   if(i>=3139&&i<=3448){assert(p.y>=.9999f&&abs(p.z)<10.18f&&abs(p.x)<21.8f);}
   assert(abs(len(axis(t))-1)<.0001f);
 }
 V bob=V(249.98,-1,5)+rz(swing(CHIME))*V(0,-19);
 float hit=len(path(CHIME)-bob)-1.95f;
 printf("Center clearances in ball radii. Table %.4f, ivory %.4f, accidental %.4f, striker %.4f\n",deck,key,zClear,hit);
 assert(deck>=.9999 && key>=.999f && zClear>=1 && abs(hit-1)<.05f);
 for(auto a:treble::score){assert(len(path(a.frame/24.f)-V(a.x,-7,a.z))<.01f);}
 for(auto a:kitchenRun){assert(len(path(a.f/24.f)-a.p)<.003f);}
 for(auto a:chinaRun)if(a.f>808){assert(len(path(a.f/24.f)-a.p)<.003f);}
 for(auto a:drums){assert(len(path(a.f/24.f)-a.p)<.003f);}
 for(int i=1;i<3574;i++){
  float t=i/24.f;float gap=len(path(t-.00001f)-path(t));
  if(gap>.01f)printf("Check boundary at %d %.6f\n",i,gap);
  errors=max(errors,gap);
 }
 printf("Max differential %.6f\n",errors);
 assert(errors<.01f);
}

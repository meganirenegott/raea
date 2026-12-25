#include "film.h"
#include <cassert>
int main(){
 float deck=100,key=100,swingClear=100,hit=100,zClear=100;
 for(int i=0;i<=3580;i++){
   float t=i/24.f;V p=path(t);
   if(t>TEA+.6f && t<PIN){
    deck=min(deck,len(V(max(0.f,p.x-23),max(0.f,p.y))));
   }
   if(t>=KEYS&&t<=TRIP)zClear=min(zClear,p.z+1.9f);
   if(t>=TRIP&&t<EJECT){
    key=min(key,len(V(max(0.f,p.x-149.975f),max(0.f,p.y+8))));
   }
   if(t>=OUT&&t<REST){
    V bob=V(249.98,-1,5)+rz(swing(t))*V(0,-19);
    float gap=len(V(p.x-bob.x,p.y-bob.y))-1.95f;
    if(i==2347)hit=gap;
    else swingClear=min(swingClear,gap);
   }
   assert(abs(len(axis(t))-1)<.0001f);
 }
 printf("Center clearances in ball radii. Table %.4f, ivory %.4f, accidental %.4f, bob %.4f, hit %.4f\n",deck,key,zClear,swingClear,hit);
 assert(deck>=1 && key>=.999f && zClear>=1 && swingClear>=1 && abs(hit-1)<.05f);
 assert(abs(horn(DRAIN).x-171.f)<.001f && abs(horn(DRAIN).z)<.001f);
 for(float t:{SPOON,LEVER+.157f,CABLE,LOOP,OUT,HIT+.2f})assert(len(path(t-.0001f)-path(t))<.012f);
}

#include "film.h"
#include <cassert>
int main(){
 vector<float> speeds;
 float dist=0;
 for(int f=0;f<=3580;f++){
  float t=f/24.f; V p=path(t); assert(isfinite(p.x+p.y+p.z));
  if(f<=4)assert(len(p-V{0,1,0})<.0001);
  if(f>=3573)assert(len(Ascent::home(frameOf(t))-V{0,1,0})<.0001);
  if(f>4 && f<=3573){
    float d=len(p-path((f-1)/24.f));
    if(d<1.e-5||d>=3.6f)printf("Path %.4f at %d\n",d,f);assert(d>1.e-5&&d<3.6f);
    dist+=d;speeds.push_back(d*24);
  }
  V deform=scaleBall(t);assert(fabs(deform.x*deform.y*deform.z-1)<.0001);
  assert(abs(len(axis(t))-1)<.0001f);
 }
 sort(speeds.begin(),speeds.end());
 printf("distance %.1f mean %.2f median %.2f peak %.2f\n",dist,dist*24/speeds.size(),speeds[speeds.size()/2],speeds.back());
 assert(speeds[speeds.size()/2]>=26 && dist>=3800);
}

#include "film.h"
#include <cassert>
int main(){
 float maxstep=0;
 for(int f=0;f<=3580;f++){
  float t=f/24.f; V p=path(t); assert(isfinite(p.x+p.y+p.z));
  if(f<=325 || f>=3573)assert(len(p-V{0,1,0})<.0001);
  if(f>325 && f<3573)assert(len(p-V{0,1,0})>.000001);
  if(f)maxstep=std::max(maxstep,len(p-path((f-1)/24.f)));
  V deform=scaleBall(t);assert(fabs(deform.x*deform.y*deform.z-1)<.0001);
 }
 printf("3581 samples, max step %.3f\n",maxstep);assert(maxstep<3.0);
}

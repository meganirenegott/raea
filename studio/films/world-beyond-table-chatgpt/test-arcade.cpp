#include "film.h"
#include <cassert>
int main(){
 using namespace ClockRace;
 float sum=0,lo=1e6f,hi=0,clear=100,err=0;
 int contacts=0;
 assert(len(arcade(REST)-V(276,bed(276),0))<.001f);
 assert(len(arcade(HIT)-V(282.6,bed(282.6),0))<.001f);
 for(auto k:score)if(k.hour>=0){
  float t=k.frame/24.f;
  float d=len(arcade(t)-(center+spoke(k.hour)*14.75f));
  err=max(err,abs(d-2.1f));
  assert(slide(t,k.hour)>.999f && since(t,k.hour)<.001f);
  contacts++;
 }
 assert(contacts==39 && err<.001f);
 for(float f=2426;f<2820;f+=.125f){
  float t=f/24;V p=arcade(t);
  if(f==floorf(f)){
   float speed=len(arcade((f+1)/24)-p)*24;
   lo=min(lo,speed);hi=max(hi,speed);sum+=speed;
  }
  for(int h=0;h<12;h++){
   float k=since(t,h),kick=k>=9?0:sin(k*1.15f)*expf(-k*.365f);
   float face=-3.46f+slide(t,h)*4.47f-kick*.61f;
   V q=center+spoke(h)*(14.75f+.36f*kick);
   float clearance=len(p-q)-1.10f;
   float z=min(face+.195f,0.f);
   float dist=sqrt(z*z+square(max(0.f,clearance)));
   clear=min(clear,dist);
  }
 }
 printf("Clock contacts %d, max error %.6f, clear %.6f, speeds %.3f %.3f %.3f\n",contacts,err,clear,lo,sum/394,hi);
 assert(clear>.999f && lo>22 && sum/394>30 && hi<45);
}

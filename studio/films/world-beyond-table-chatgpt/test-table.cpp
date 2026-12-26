#include "sets.h"
#include <cassert>
int main(){
 Machine::desk(0); auto v=mesh; assert(chain.empty());
 float diff=0;
 for(int f: {3459,3479,3490,3504,3514,3524,3534,3550,3560,3573,3580}){
  mesh.clear();Machine::desk(f/24.f);assert(chain.empty()&&v.size()==mesh.size());
  for(size_t i=0;i<v.size();i++){
   auto &a=mesh[i],&b=v[i];assert(a.m.k==b.m.k&&a.m.rgb==b.m.rgb);
   diff=max(diff,max(len(a.a-b.a),max(len(a.b-b.b),len(a.c-b.c))));
  }
 }
 assert(diff<.00001f);
 printf("11 return samples match all %zu tabletop triangles. Maximum vertex drift %.8f.\n",v.size(),diff);
 for(int i=3486;i<=3573;i++){
  V p=Ascent::home(i);
  assert(p.y>=1-.0001);
  for(auto b:Rally::bells)assert(len(b-p)>Rally::lip+.999);
 }
}

#include "film.h"
#include "cat.h"
float edge(V a,V b){V e=b-a;return len(a+e*sat(-dot(a,e)/max(1e-12f,dot(e,e))));}
float closest(V a,V b,V c){
 V ab=b-a,bc=c-b,ca=a-c;
 V n=cross(ab,bc);
 if(dot(n,n)>1e-16f&&dot(cross(ab,-a),n)>=0&&dot(cross(bc,-b),n)>=0&&dot(cross(ca,-c),n)>=0)
  return abs(dot(unit(n),a));
 return min({edge(a,b),edge(b,c),edge(c,a)});
}
int main(){
 float low=1e6f,D=1e6f,mx=0;int lowframe=0,F=-1;
 for(int i=0;i<3581;i++){
  if(i>=72&&i<3439)continue;
  float t=i/24.f;
  V ball=i>=3378?Ascent::home(frameOf(t)):path(t),def=scaleBall(t),inv(1.f/def.x,1.f/def.y,1.f/def.z);
  mesh.clear();cat(t);
  float mind=1e6;
  for(auto&f:mesh){
   auto chk=[](V v){assert(isfinite(v.x+v.y+v.z));};chk(f.n);chk(f.d);chk(f.e);chk(f.a);chk(f.b);chk(f.c);
   for(V a:{f.a,f.b,f.c})if(a.y<low){low=a.y;lowframe=i;}
   if(true){
    V a=(f.a-ball)*inv,b=(f.b-ball)*inv,c=(f.c-ball)*inv;
    if(dot(a,a)>25&&dot(b,b)>25&&dot(c,c)>25)continue;
    float d=closest(a,b,c);mind=min(mind,d);
   }
  }
  assert(mesh.size()<55000);mx=max(mx,float(mesh.size()));
  assert(chain.empty());
  if(mind<D){D=mind;F=i;}
  if(mind<1.10f||i<=6)printf("f %d d %.6f\n",i,mind);
  if(i==4||i==34)assert(fabs(mind-1)<.008f);else assert(mind>1);
 }
 printf("samples 214; min table y %.6f frame %d; min normalized distance %.6f frame %d; peak %.0f tris\n",low,lowframe,D,F,mx);
 assert(low>=-.001f);
}

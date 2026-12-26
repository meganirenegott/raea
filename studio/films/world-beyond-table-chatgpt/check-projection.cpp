#include "render.h"
#include "camera.h"
int main(){using namespace camera; W=2560;H=1440;
 for(int i=0;i<3581;i++){
  float t=i/24.f;V p=localPath(frameOf(t));
 if(i>=3378)p=Ascent::home(frameOf(t));
 Shot s=localShot(frameOf(t),p);
  eye=s.eye;view=basis(unit(eye-s.aim))*rz(s.roll);
  focal=.5f*H/tanf(s.fov*PI/360);
  p.y+=min(0.f,scaleBall(t).y-1);V v=project(p);p=path(t);float r=focal*v.z;
  printf("%d %.4f %.4f %.4f %.4f %.4f %.4f %.4f %.4f\n",i,p.x,p.y,p.z,v.x,v.y,r,min({v.x,W-v.x,v.y,H-v.y})/r,len(p-path((i-1)/24.f))*24);
 }
}

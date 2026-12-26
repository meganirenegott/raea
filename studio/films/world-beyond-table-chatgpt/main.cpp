#include "render.h"
#include "sets.h"
#include "camera.h"
#if __has_include("machine.h")
#include "machine.h"
#endif
void frame(int f,int w){
 using namespace Machine;
 float t=filmTime=min(f/24.f,END);
 mesh.clear();
 V p=path(t);orb=p;rubberSize=scaleBall(t);orb.y+=min(0.f,rubberSize.y-1);stripe=axis(t);
 house(p.x<32?0:p.x<113?1:p.x<225?2:3,t,p.x);
 if(p.x<87)table(t);
 if(p.x<132&&p.x>5)kitchen(t);
 if(p.x>4&&p.x<134)drawer(t);
 if(p.x>35&&p.x<157)plates(t);
 #if __has_include("machine.h")
 machine(t,p);
 #endif
 assert(chain.empty());
 oval(orb,rubberSize,Mat(0xf6220d,RUBBER),R(),112,64);
 Shot lens=shot(t,p);camera::haze=smooth(35,74,t)*(1-smooth(107,124,t));
 float prev=t-1/24.f;
 V delta=lens.eye-shot(prev,path(prev)).eye;
 camera::track=len(delta)>3?V():camera::basis(unit(lens.eye-lens.aim)).inv(delta);
 camera::draw(lens,w);
 auto pos=camera::project(orb);
 int count=0;
 for(auto &v:camera::pix)count+=v.iz>0&&mesh[v.id].m.k==RUBBER;
 fprintf(stderr,"%d %.3f %.3f %.3f %.3f %.3f %.3f %d %zu\n",f,p.x,p.y,p.z,pos.x,pos.y,camera::focal*pos.z,count,mesh.size());
 fwrite(camera::output.data(),1,camera::output.size(),stdout);
}
int main(int argc,char** argv){
 if(argc<4)return 1;
 int w=atoi(argv[1]);
 if(!strcmp(argv[2],"list")){
  for(int i=3;i<argc;i++)frame(atoi(argv[i]),w);
 }else for(int i=atoi(argv[2]);i<atoi(argv[3]);i++)frame(i,w);
}

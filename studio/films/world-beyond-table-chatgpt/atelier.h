#pragma once
#include "scene.h"
// A long workbench in a loft overlooks an open laundry and a hand-built stage.
namespace Atelier {
inline Mat gilt(0xe8ae63,BRASS), shine(0xffde91,BRASS), wood(0xad693e,WOOD), mahogany(0x6a3728,WOOD), paper(0xffe3ac,FABRIC), dark(0x1b3642,STEEL), pine(0x20636b,CERAMIC), shell(0xf3d9a3,CERAMIC), silver(0xbad1d2,STEEL),bulb(0xffcf73,GLOW);
constexpr int dye[]={0x387b86,0xe4aa42,0xb75368,0x8db392,0x575386,0xefa973,0x297473};
constexpr int clicks[]={1448,1453,1457,1462,1467};
inline float X(float f){return (f-1200)*1.12f;}
inline float u01(float f,float a,float b){return sat((f-a)/(b-a));}
inline float arch(float u){return 4*u*(1-u);}
inline float recoil(float f,float hit){float t=max(0.f,f-hit);return sin(.54f*t)*expf(-.117f*t);}
struct Land {int f;float y,z,h,q;};
constexpr Land marks[]={
 {1200,1,0,1.26,.2},{1211,1,2.15,.95,.18},{1221,1,-.83,.59,.15},{1231,1,-1.41,.43,.13},{1241,1,0,0,.11},
 {1281,-2,0,3.95,.25},{1291,-1,3,3.16,.24},{1301,-2,2,5.83,.22},{1320,1,-2,3.45,.27},{1330,-2,-3.36,2.35,.23},{1340,-4,1.61,5.6,.28},
 {1359,1,0,8.2,.3},{1379,3,1,7.43,.36},{1399,1,0,0,.31},{1438,1,0,1.5,.13},
 {1448,1,1.69,.7,.25},{1453,1,-.34,.55,.26},{1457,1,-1.4,.69,.26},{1462,1,.15,.65,.27},{1467,1,1.3,1.2,.25},
 {1477,1,0,14.2,.36},{1507,9,0,0,.29},
 {1556,5,0,1.5,.05},{1576,-8,1,3.38,.34},{1586,-6.35,-2,3.3,.25},{1595,-5,0,0,.26},
 {1635,6,0,3.8,.11},{1655,2,-1,5.4,.27},{1675,.75,1.75,6.6,.31},{1695,3.4,0,9.74,.31},
 {1714,11,0,7.2,.31},{1734,16,-3.4,4.2,.25},{1753,18,1,3.74,.24},{1763,15,2.5,3.2,.22},{1773,14,1.5,3.42,.22},{1793,8,0,1.18,.27},{1800,4,0,0,0}};
inline V tape(float f){
 float u=u01(f,1241,1281);
 return {X(f),1-3*u-7.91f*sin(PI*u)+1.42f*sin(2*PI*u)+4.9f*arch(u01(f,1269,1281)),6.3f*sin(2*PI*u)*sin(PI*u)};
}
inline V line(float f){
 float u=u01(f,1507,1556);
 return {X(f),9-4*u-9.75f*arch(u),-6.9f*sin(PI*u)};
}
inline V board(float f){
 float u=u01(f,1595,1635);
 return {X(f),-5+11*u+.36f*abs(sin(8*PI*u)),2.3f*sin(2*PI*u)*sin(PI*u)};
}
inline V path(float f){
 if(f>=1241&&f<=1281)return tape(f);
 if(f>=1399&&f<=1438){float u=u01(f,1399,1438);return {X(f),1.f+.17f*abs(sin(4*PI*u)),3.8f*sin(PI*u)*sin(2*PI*u)};}
 if(f>=1507&&f<=1556)return line(f);
 if(f>=1595&&f<=1635)return board(f);
 for(unsigned i=1;i<std::size(marks);i++) if(f<=marks[i].f){
  auto a=marks[i-1],b=marks[i];float u=u01(f,a.f,b.f);
  return {X(f),mix(a.y,b.y,u)+a.h*arch(u),mix(a.z,b.z,u)};
 }
 return {X(f),4,0};
}
inline V size(float f){
 float s=1,dx=1;
 for(auto k:marks){
   float d=f-k.f;
   if(d>=0&&d<5.55f)s+=k.q*(-(1-smooth(0,1.74f,d))+.58f*arch(u01(d,1.5f,5.5f)));
 }
 dx+=.085f*arch(u01(f,1477,1486))+.063f*arch(u01(f,1695,1706));
 return {dx/sqrt(s),s,1.f/(dx*sqrt(s))};
}
inline Shot shot(float f,V p){
 auto shotAt=[&](V boom,float offset,float y,float tilt,float fov=42.f,float q=.75f){
   float dy=(path(min(f+4,1800.f)).y+path(max(f-4,1200.f)).y-2*p.y)*.24f;
   V target(p.x+offset,p.y+dy+y,p.z*q);
   return Shot{target+boom,target,fov,tilt};
 };
 if(f<1241)return shotAt({-6.2,5,13},1.6,.27,.062f);
 if(f<1281)return shotAt({5-10*u01(f,1241,1281),12,16},1,-.6,.18f*sin((f-1241)*.151f),43,.44);
 if(f<1320)return shotAt({-4,18,7},.5,-.5,-.11f,40,.35);
 if(f<1359)return shotAt({7,4.8,13},.85,-.36,.074f);
 if(f<1399)return shotAt({-5,6.6,17},1,-1.35,-.071f,43);
 if(f<1438)return shotAt({-3.2,13,7.6},.94,.24,.105f,45,.36);
 if(f<1477)return shotAt({-6.4,4.3,15.6},1.5,2.15,-.067f,46);
 if(f<1507)return shotAt({5,1.9,23},1,-1.85,-.16f+u01(f,1477,1507)*.3f,47);
 if(f<1556)return shotAt({-3.6,9.6,16},1.13,-.81,.14f*sin((f-1507)*.108f),42,.86);
 if(f<1595)return shotAt({4.2,13,13},.86,-.9,-.078f,43,.54);
 if(f<1635)return shotAt({-6.4,4.8,12.7},1.56,.1,.092f,42,.66);
 if(f<1675)return shotAt({6,3.2,20},1,-1.53,-.077f,42);
 if(f<1714){float u=smooth(1675,1695,f)*(1-smooth(1695,1714,f)); return shotAt({-5,4,21+10*u},2.5,-2.13f-4.47f*u,.071f,44);}
 if(f<1753)return shotAt({4,6.7,17},1,-1.04,.083*sin(.14f*f),46,.55);
 return shotAt({-3,5,22},1.45,1.74f,.1f*cos(.12f*f),43);
}
inline void span(V a,V b,float thick,float wide,Mat mat,float bank=0){
 V d=unit(b-a),side=unit(cross(d,V(0,1,0))),up=cross(side,d);
 box((a+b)*.5f,{len(b-a)+.046f,thick,wide},mat,R{d,up,side}*rx(bank));
}
inline void bobbin(float x,float y,float z,float r,Mat hue,float tilt){
 push({x,y,z},rz(tilt));
 rod({0,0,0},{0,4*r,0},1.11f*r,wood,24);
 rod({0,.39f*r,0},{0,3.65f*r,0},1.28f*r,hue,24);
 for(int i=0;i<12;i++){float h=(.52f+.27f*i)*r;ring({0,h,0},1.273f*r,.037f*r,hue,rx(.057f*sin(i*1.91f)),16,4);}
 for(float j:{.18f,3.82f})rod({0,(j-.18f)*r,0},{0,(j+.18f)*r,0},1.47f*r,wood,24);
 rod({0,4*r,0},{0,4.06f*r,0},.57f*r,mahogany,16);pop();
}
inline void spark(V p,float r,Mat hue,int n=5){
 for(int j=0;j<n;j++){
   auto dir=[&](float t){return rz(PI*2*t/n)*V(0,r,0);};
   V a=p+dir(j),b=p+dir(j-.5f)*.49f,c=p+dir(j+.5f)*.49f;
   for(float z:{-.16f,.16f}){V k=p+V(0,0,z*r);tri(k,a,b,hue);tri(k,c,a,hue);}
 }
}
inline void sparks(V p,float d){
 if(d<0||d>9)return;
 float u=d/9;
 for(int i=0;i<5;i++){
  V dir=rz(-1.3f+i*.65f)*V(0,1,0);
  spark(p+dir*(1.56f+u*(1.9f+sin(i)))+V(0,-1.5f*u*u,-1.78f),.32f*(1-u)+.025f,i%2?bulb:shine,4);
 }
}
inline void walls(float f,V p){
 for(int i=-2;i<25;i++){
   float x=30.f*i;
   if(abs(x-p.x)>112)continue;
   bool linen=i>=11&&i<16, show=i>=16;
   Mat wall(show?0x162141:linen?0x539499:0x793e4b,WALL);
   box({x,10,-24},{30,92,1},wall);
   box({x,-21,0},{30,.83,122},show?mahogany:wood);
   for(int s:{-1,1})box({x+14.5f*s,6,-23},{1.02,62,2},show?mahogany:wood);
   if(show){
     for(int j=0;j<14;j++)spark({x+12.77f*cos(j*16.64f+i),11+19*sin(j*9.03f),-22},.54f+.37f*sin(2.73f*j),j%3?shine:bulb,4);
     if(i%2==0){for(int j=0;j<5;j++){oval({x+1.6f*j-2,7,-20},{1.52,34,1.69},Mat(j%2?0x83334e:0x9c3a4b,FABRIC),{},12,8);}ring({x+1,5,-20},4.3,.61,gilt);}
   }else if((i%3!=1)||linen){
     box({x,7,-22.8f},{19,27,1.5},mahogany);
     box({x,7,-21.9f},{17.5f,25,.35},Mat(linen?0x9ccbd4:0xffbf76,GLOW));
     for(int j=-1;j<=1;j++)box({x+5.2f*j,7,-21.5f},{.44,26,.46},wood);
     for(int j=-2;j<=2;j++)box({x,7+5.f*j,-21.5f},{18,.36,.48},wood);
     box({x,-6.8f,-21},{22,.74,4},wood);
     for(float a:{-1.f,1.f})for(int j=0;j<3;j++)
      oval({x+a*(9.61f+.93f*j),8,-20},{1.24,16,1},Mat(linen?0x98cdbc:0xcc824c,FABRIC),rz(.054f*a),10,6);
   }else{
     for(int j=0;j<5;j++){
      float y=-12+j*6.6f;box({x,y,-20},{28,1,6},mahogany);
      for(int k=-2;k<=2;k++){
        box({x+5.4f*k,y+3,-20},{5.09,4.76f,5.44},Mat(dye[(j+k+9)%7],FABRIC));
        box({x+5.4f*k,y+3,-17.16},{2.5,1.33,.15},gilt);
        box({x+5.4f*k,y+3,-17},{2.22,1.02,.19},paper);
        rod({x+5.4f*k,y+3,-16.88},{x+5.4f*k,y+3,-16.63},.26f,mahogany,8);
      }
     }
   }
   for(int j=0;j<7;j++){
    int k=i*7+j;
    V a(x-14+4.29f*j,(show?15:12)+3.9f*cos(.52f*k),-15),b(x-14+4.29f*(j+1),(show?15:12)+3.9f*cos(.52f*(k+1)),-15);
    rod(a,b,.06,mahogany,6);rod(a,a-V(0,.69),.22,dark,8);
    oval(a-V(0,.97),{.48,.66,.48},bulb,{},8,5);
   }
 }
}
inline void bench(float a,float b,float y,float x){
 float w=X(b)-X(a),c=(X(a)+X(b))*.5f;
 box({c,y-1,-2},{w,2,20},wood);
 box({c,y-2,-2},{w,.31,20.25},gilt);
 for(float i=X(a)+2;i<X(b)-.5;i+=14){
  if(abs(x-i)>60)continue;
  box({i,(y-22)*.5f,-2},{8,y+18,16},mahogany);
  for(int j=0;j<3;j++){
    box({i,y-4.5f-5*j,6.4},{7.7,4.62,.72},wood);
    rod({i,y-4.5f-5*j,6.7},{i,y-4.5f-5*j,7.2},.59,gilt,14);
  }
 }
}
inline void cutting(float f,V p){
 bench(1182,1241,0,p.x);
 for(int i=-1;i<8;i++){
  float a=1201+5.3f*i;
  float fall=.96f*smooth(a,a+7,f)+.26f*recoil(f,a+7);
  bobbin(X(a),.06,-5.8f,1.54f,Mat(dye[(i+7)%7],FABRIC),-fall);
 }
 for(int i=0;i<80;i++){
  float a=1241+i*.5f,b=a+.5f;auto rim=[](float a){return tape(a)-V(0,1.17f+4.93f*arch(u01(a,1269,1281)),0);};V u=rim(a),v=rim(b);
  float bank=.24f*cos(.086f*i);
  span(u,v,.27,4.5,Mat(0xe8b950,FABRIC),bank);
  V h=unit(cross(v-u,V(0,1,0))),n=unit(cross(h,v-u));
  for(float d:{-1.f,1.f}){
    float l=i%5==0?1.36f:.69f; V m=(u+v)*.5f+(h*cos(bank)-n*sin(bank))*d*(2.21f-l*.5f)+(n*cos(bank)+h*sin(bank))*.156f;
    box(m,{.11,.05,l},dark,R{unit(v-u),n,h}*rx(bank));
  }
 }
}
inline void buttons(float f,V p){
 bench(1277,1351,-10,p.x);
 for(int i=5;i<=10;i++){
  auto a=marks[i];float x=X(a.f),r=i%2?4.51f:4.02f,y=a.y-1.36f;
  if(abs(p.x-x)>62)continue;
  for(int j=0;j<5;j++)box({x,-9.81f+(j+.5f)*(y+9.35f)/5,a.z},{8.2,(y+9.35f)/5,7.25},Mat(dye[(i+j)%7],FABRIC),ry(.12f*sin(j+float(i))));
  float k=recoil(f,a.f+1);push({x,y-.68f*k,a.z},rz(-.41f*k)*ry(.76f*i+.41f*k));
  Mat m(dye[i%7],CERAMIC);rod({0,-.42f},{0,.36f},r,m,40);
  ring({0,.41f},r-.32f,.25,m,{},36,8);ring({0,.42f},r-.7f,.058f,shine,{},40,6);
  for(float a:{-.99f,.99f})for(float b:{-.99f,.99f})rod({a,.35f,b},{a,.369f,b},.39f,dark,16);
  pop();sparks({x,y+1,a.z},f-a.f);
 }
}
inline void tailoring(float f,V p){
 bench(1351,1398,-6,p.x);
 for(int i=0;i<2;i++){
  float a=1359+20*i,k=recoil(f,a);
  float y=i*2-5.f-.55f*k;
  push({X(a),y,float(i)},ry(.39f*k));
  rod({0,-.9f},{0,1.66},6.4f,mahogany,32);
  ring({0,1.55},6.51,.18,gilt);
  oval({0,2.17f},{6.2,2.83,5.98},Mat(0xaf3c47,FABRIC),{},28,16);
  for(int j=0;j<10;j++){
   float phi=j*PI*.2f;push({},ry(phi));
   V q(0,2.2f,6.15);
   for(int n=1;n<=10;n++){
    V r(0,2.2f+2.77f*sin(n*.132f),6.15f*cos(n*.132f));rod(q,r,.044f,Mat(0xe88b6c,FABRIC),6);q=r;
   }
   if(j!=0&&j!=5){
    V head(0,7.42f+sin(j*2.631f)+k*cos(j),6.1f+.96f*cos(j+.27f*f));
    rod({0,3.8f,3.1f},head,.078,silver,8);oval(head,{.43,.47,.43},Mat(dye[j%7],CERAMIC),{},12,8);
   }
   pop();
  }
  pop();sparks({X(a),y+5.6f,float(i)},f-a);
 }
 bench(1394,1481,0,p.x);
 box({X(1436),.014,0},{94,.03,10},Mat(0x53978b,FABRIC));
 for(int j=0;j<55;j++){
  float x=X(1395)+j*1.81;
  for(float s:{-1.f,1.f})box({x,.04f,4.48f*s},{1.1,.028,.09},paper);
 }
 for(int i=0;i<2;i++){
  float a=1405+18*i;V q=path(a);
  float k=smooth(a-3.45f,a+1.2f,f)*(1-smooth(a+5,a+12,f));
  float rush=smooth(a-3.1f,a+.44f,f);
  float side=i?-1.f:1.f;
  push({q.x-3.85f,.23f,side*(14.81f-8.97f*rush)},ry(side*PI*.5f));
  for(int j:{-1,1}){
   push({0,.19f*j,0},ry((.51f-.495f*k)*j));
   box({-.91,.22,0},{5,.16,.95},shine);
   ring({-4.64,.22f,0},1.49f,.38f,gilt,{},26,6);
   V a(0,.24f,-.62f),b(0,.24f,.69f),c(10,.24f,.11f),d(2,.45,0),e(2,.16,0);
   for(V h:{d,e}){tri(a,b,h,silver);tri(b,c,h,silver);tri(c,a,h,silver);}
   pop();
  }
  rod({0,-.03},{0,.94},.58f,gilt,22);box({0,.956,0},{.7,.03,.13},dark);
  pop();
 }
 if(p.x<X(1390))return;
 // Five sprung plungers share a single lacquered frame and a brass flywheel.
 float cx=X(1457);
 box({cx,11,-1.2f},{34,5.8,7},dark);
 box({cx,9,-1.2f},{34.2,.41,7.23},gilt);
 box({cx,13,-1.2f},{34.2,.22,7.23},shine);
 for(float d:{-1.f,1.f}){
  cone({cx+d*15,0,-7},{cx+d*15,11,-5.7f},2.24,1.64,dark,22);
  ring({cx+d*15,.31f,-7},2.21f,.27f,gilt);
 }
 for(int i=0;i<5;i++){
   float a=clicks[i],x=X(a)-2.24f,z=path(a).z;
   float k=smooth(a-1.55f,a,f)*(1-smooth(a,a+2.3f,f));
   float y=.032f+3.22f*(1-k);
   rod({x,8,z},{x,9.83f,z},1.23f,gilt,24);
   rod({x,8.21,z},{x,y+2.43f,z},.68f,silver,18);
   rod({x,y+2.43f,z},{x,y+2.99f,z},.83f,gilt,20);
   cone({x,y,z},{x,y+2.46f,z},.019,.24,silver,18);
   rod({x-.46f,y+2.52f,z},{x-.12f,y+.31f,z},.035f,Mat(dye[i+1],FABRIC),5);
   ring({x,11,2.53f},1.09f,.099f,shine,rx(PI/2),18,6);
   spark({x,11,2.56f},.72f,shine);
   if(f>a)sparks({x,.24f,z},f-a);
 }
 push({X(1473),7.2,-7.21f},rz(-f*.23f));
 ring({},5.93,.52,dark,rx(PI/2),48,8);ring({0,0,.47},5.94,.075,shine,rx(PI/2));
 for(int i=0;i<9;i++)rod({},rz(2*PI*i/9)*V(0,5.84f),.22f,gilt,12);
 rod({0,0,-1},{0,0,1.42},1.31f,gilt,24);pop();
 float y=1.77f*smooth(1477,1480,f)*(1-smooth(1480,1486,f))+.35f*recoil(f,1486);
 push({X(1477),y,0});
 cone({0,-3.7f},{0,.01f},2.98f,2.26f,gilt,28);
 ring({0,.03f},2.19f,.13f,shine);
 for(int j=0;j<14;j++)for(int i=0;i<3;i++)oval(circ((j+i*.5f)*PI/7)* (1.22f+i*.41f),{.099,.022,.099},mahogany,{},6,4);
 pop();sparks({X(1477),1.4,0},f-1477);
}
inline void laundry(float f,V p){
 for(int k=0;k<2;k++){
  float start=1507,end=1556;
  for(int j=0;j<98;j++){
   float a=start+j*.5f;V u=line(a),v=line(a+.5f);
   if(k){u={u.x,7+1.2f*sin(j*.064f),-13};v={v.x,7+1.2f*sin((j+1)*.064f),-13};}
   V offset(0,-1.27f,0);
   if(!k){auto down=[](float a){return .41f*powf(2*(a-1507)/49.f-1,2.f);};u.y-=down(a);v.y-=down(a+.5f);}
   rod(u+offset,v+offset,k?.127f:.26f,paper,10);
   if((j+5)%17||(!k&&j>90))continue;
   float wag=.28f*sin(j+f*.112f)+.63f*recoil(f,a);
   V root=u+V(0,-1.62,0);
   push(root,rx(wag));Mat linen(k?0xf6f0cd:dye[(j/17+3)%7],FABRIC);
   float h=9+2*cos(5*j);
   auto sheet=[&](int i,int t){float b=(i-5)*.82f;V sag=k?V():line(a+b/1.12f)-line(a)-V(b);return sag+V(b,-t*h*.125f,.31*sin(i*1.6f)+.23f*t*cos(j+t*.3f+f*.123f));};
   for(int i=0;i<10;i++)for(int t=0;t<8;t++)quad(sheet(i,t),sheet(i,t+1),sheet(i+1,t+1),sheet(i+1,t),t==6?(k?pine:paper):linen);
   pop();
   for(int l:{-1,1}){
    V clip=line(a+2.5f*l)-V(0,1.93f+.41f*powf(2*(a-1507)/49.f-1,2.f),0);
    if(k)clip=root+V(2.87f*l,.5,0);
    box(clip,{.46,1.23,.39},wood,rz(-.21f*l));rod(clip-V(0,0,.25),clip+V(0,0,.25),.173,gilt);
   }
  }
 }
 for(float a:{1507.f,1556.f}){
  V v=line(a);rod({v.x,-21,-1.72},{v.x,v.y-1.56f,-1.72},.54,wood,18);
  rod({v.x,v.y-1.6f,-1.72},{v.x,v.y-1.7f,0},.23,gilt);oval({v.x,v.y-1.31f,-1.76},{.73,.73,.73},gilt);
 }
}
inline void wash(float f,V p){
 float x=X(1581);
 box({x,-14,0},{41,9.72f,18},Mat(0x438b9e,CERAMIC));
 for(float s:{-1.f,1.f}){
  box({x,-12.95f,9*s},{41,8.71,.75},pine);
  rod({x-20.7f,-8.55f,9*s},{x+20.7f,-8.55f,9*s},.46,shell,18);
 }
 for(int i=0;i<56;i++){
  float a=X(1563)+i*.721f,z=6.6f*cos(1.54f*i),d=max(0.f,f-(a/1.12f+1200));
  if(abs(z)<2.91f)z+=z>0?3.2f:-3.2f;
  float h=1.4f+.87f*cos(i*2.34f);
  V v(a,-8.11f+.34f*sin(.082f*f+i),z);
  oval(v,{h,h*.84f,h},i%3?Mat(0xc1ecdd,CERAMIC):shell,{},10,6);
  if(i%3==0&&z<0){
    float r=.63f+.37f*cos(i*5.71f);
    V c(a+.62f*sin(i+.15f*f),-5.f+4.f*sin(i*3+.035f*f)+.49f*d,-4+z);
    oval(c,{r,r,r},Mat(0x92c5c4,GLASS),{},16,10);
    oval(c+V(-.44,.6,.62)*r,V(.21,.14,.14)*r,bulb,{},9,5);
  }
 }
 for(int i:{1576,1586}){
  float t=max(0.f,f-i);
  V v=path(i);
  box(v-V(0,1.79+.51f*recoil(f,i),0),{6.45,1.56,3.9},i==1576?shell:Mat(0xf6b596,CERAMIC),ry(.32f)*rz(.33f*recoil(f,i)));
  if(t&&t<19)for(int k=0;k<12;k++){
   float a=k*PI/6,d=t/19;
   V w=v+circ(a)*(1.93f+5*d)+V(0,(5.3f+sin(k))*arch(d)-1.1f,0);
   oval(w,{.21,.62,.21},shell,ry(-a)*rz(-1.f*d),9,5);
  }
 }
 V a=board(1595),b=board(1635);a.z=b.z=0;
 span(a-V(0,1.8),b-V(0,1.8),.86,10,wood);
 for(int j=0;j<40;j++){
   V o=mix(a,b,j/40.f)-V(0,1.49);
   rod(o-V(0,0,4.5),o+V(0,0,4.5),.48,silver,12);
 }
 for(int s:{-1,1})span(a+V(0,-1,4.75f*s),b+V(0,-1,4.75f*s),1.3,.5,wood);
}
inline void proscenium(float f,V p){
 const int sea[]={0x142d4f,0x164463,0x226476,0x388293,0x557894};
 for(int j=0;j<5;j++){
  float z=-15+j*5.36f,y=-1.98f-1.84f*j;
  for(int i=0;i<28;i++){
   float x=X(1635)+i*6.7f+3.f*sin(.096f*f+1.2f*j);
   if(abs(x-p.x)>80)continue;
   push({x,y+1.5f*sin(.083f*f+i*.42f+.77f*j),z});
   Mat paint(sea[j],WOOD);
   box({0,-11,0},{6.83,22,.46},paint);
   rod({0,0,-.21},{0,0,.23},3.41,paint,18);
   V old;
   for(int k=0;k<=9;k++){
    float a=4.65f*k/9,r=3.03f-1.82f*k/9;
    V b=rz(a)*V(r,0,.251f);
    if(k)rod(old,b,.139f,paper,5);old=b;
   }
   pop();
  }
 }
 for(int i:{1655,1675}){
  V c=path(i)-V(0,1.21f+.37f*recoil(f,i),0);
  push(c,rz(-.21f*recoil(f,i)));
  box({0,-.42,0},{8.53,1.23,6.28},gilt);
  box({0,.18,0},{8.69,.13,6.5},paper);
  cone({0,-3,0},{0,-.48f,0},2.25f,4.21f,Mat(0x79374a,WOOD),22);
  rod({0,-9,0},{0,-2,0},.51f,mahogany);
  rod({2.1,-.54,-2.96},{2.1,6,-2.96},.095f,gilt);
  tri({2.1,6,-2.96},{2.1,2,-2.96},{-2.52f,2,-2.6},paper);
  quad({2.1,6,-2.96},{2.1,6.82,-2.96},{.83,6.47,-2.96},{.64,6,-2.96},Mat(0xb5553a,FABRIC));
  for(int k=-2;k<=2;k++)rod({k*1.51f,-.26,3.11},{k*1.51f,-.26,3.19},.28,dark,12);
  pop();
 }
}
inline void whale(float f){
 float d=f-1695;
 V v=path(1695)-V(0,7.73f+8*(1.f-smooth(1674,1695,f))+11*smooth(1698,1723,f),0);
 push(v,rz(.22f*sin(.135f*d)));
 Mat blue(0x326888,WOOD),belly(0xf3d4a1,WOOD);
 oval({}, {12,6.71,5.74},blue,{},42,20);
 oval({.1,-2.6,0},{10.75,4.62,5.77},belly,{},38,20);
 cone({-8,0,0},{-18,3.6,0},4.62f,1.37f,blue,24);
 for(int s:{-1,1}){
  oval({-18,4,3.f*s},{4.55,1.17,4.1},blue,rx(.59*s)*rz(-.52),18,10);
  oval({-2.85,-2.81,6.3f*s},{6.45,1.05,2.45},blue,rx(s*.53*sin(.22f*d))*rz(.33),18,10);
  V eye(6.63,.37,4.65*s);
  oval(eye,{1.57,1.57,.35},shell,{},20,12);
  oval(eye+V(-.3,.3,.24*s),{.88,.9,.41},dark);
  oval(eye+V(-.54,.63,.63*s),{.247,.26,.16},bulb,{},10,6);
  V old;
  for(int i=0;i<=12;i++){
   float a=i*.071f;V p(11.57f*sin(a+.57f),-1.7f-.81f*sin(PI*i/12),5.84f*s*cos(a+.57f));
   if(i)rod(old,p,.144f,dark,8);old=p;
  }
 }
 for(int j=0;j<3;j++)ring({0,6.27f+j*.14f,0},2.1f-j*.44f,.19f,gilt,{},24,6);
 for(int j=0;j<8;j++){
   float h=1.22f+sin(.183f*f+j)*.24f;
   oval({-5.24f+1.83f*j,2.97f+.91f*sin(float(j)),-4.53},{h,.61,h},Mat(0x7ab8a5,WOOD),{},9,5);
 }
 pop();
 if(d>0&&d<25){
  float u=d/25;
  for(int i=0;i<13;i++){
   float a=2*PI*i/13;V offset=circ(a);
   V source=path(1695)+V(0,-1,-1.5);
   V old=source;
   for(int k=1;k<=7;k++){
    float z=u*k/7;
    V end=source+offset*(12*z*z)+V(0,arch(z)*(8+sin(3*a)),0);
    if(u<.8)cone(old,end,.52f*(1-z),.39f*(1-z),i%3?Mat(0xbfe3e5,CERAMIC):shell,7);
    old=end;
   }
   oval(old,{.42,.79,.42},shell,ry(-a)*rz(u*2.5f),9,6);
  }
 }
}
inline void moon(float f,V p){
 for(int i=0;i<4;i++){
   int a[]={1714,1734,1753,1763};int act=a[i];
   V c=path(act);float d=recoil(f,act);
   push(c-V(0,1+.51f*d,0),rz(-.36f*d));
   for(int k=-2;k<=2;k++){
    float r=2.22f-.22f*abs(k);
    oval({k*2.48f,-2.23f,-.4f*cos(float(k))},{2.83,r,3.61},k%2?Mat(0xceddca,FABRIC):paper,{},22,12);
   }
   for(int s:{-1,1}){rod({s*3.67f,-1.8,-2.1},{s*3.67f,39,-2.1},.051f,gilt,7);spark({s*3.67f,-2.1,3.16},.61f,gilt);}
   pop();sparks(c,f-act);
 }
 for(int i=0;i<14;i++){
  float x=X(1700)+i*7.72f,y=15+9.11f*sin(1.27f*i),z=-11+3*sin(i*4.67f);
  V c(x+2.4f*sin(.075f*f+i),y,z);
  rod(c,{x,46,z},.06,gilt,7);
  push(c,rz(.49f*sin(.094f*f+i))*ry(.46f*cos(.14f*f-i)));spark({},2.1f+sin(i*.75f),i%3?gilt:bulb);pop();
 }
 // Crescent made from two non-concentric circular profiles. One horn catches the ball.
 float d=recoil(f,1773);
 V c=path(1773)-V(0,1.58f+.65f*d,0);
 push(c,rz(-.23f*d));
 box({0,0,0},{5.64,.97,4.89},gilt);
 V old,other;
 for(int j=0;j<=46;j++){
   float a=j/46.f,t=3.9f*a+1.18f;
   V l(6.f+10*cos(t),4.3f+10*sin(t),-4.2f),r=l+V(6.12f*sin(a*PI),-.8f*sin(a*PI),0);
   if(j){
    V t(0,0,-2);
    quad(old,l,r,other,Mat(0xffcb65,CERAMIC));quad(old+t,l+t,r+t,other+t,wood);
    quad(old,l,l+t,old+t,gilt);quad(other,r,r+t,other+t,shine);
    rod(old,l,.12f,bulb,6);rod(other,r,.12f,shine,6);
   }
   if(j%8==0&&j>4&&j<42)spark((l+r)*.5f+V(0,0,.17),.59,mahogany,4);
   old=l;other=r;
 }
 for(int i=0;i<2;i++)rod({float(i)*4,8,-4.76},{float(i)*4,43,-4.76},.06f,gilt,7);
 pop();
 V q=path(1793)-V(0,1.78f+.71f*recoil(f,1793)+4.8f*smooth(1793,1799,f),0);
 rod(q-V(0,2),q+V(0,.72f),4.83f,Mat(0x963e56,WOOD),30);
 for(int j=0;j<12;j++){
  V a=circ(j*PI/6)*4.89f,b=circ((j+1)*PI/6)*4.89f;
  rod(q+a+V(0,.61f),q+b-V(0,1.88),.086,gilt,8);
 }
 rod(q+V(0,.65f),q+V(0,.78f),4.88f,paper,30);ring(q+V(0,.66),4.89,.18,gilt,{},28,6);
}
inline void draw(float f,V p){
 walls(f,p);
 if(f<1334)cutting(f,p);
 if(f>=1230&&f<1395)buttons(f,p);
 if(f>=1310&&f<1535)tailoring(f,p);
 if(f>=1454&&f<1593)laundry(f,p);
 if(f>=1512&&f<1684)wash(f,p);
 if(f>=1590&&f<1742)proscenium(f,p);
 if(f>=1634&&f<1751)whale(f);
 if(f>=1660)moon(f,p);
}
}

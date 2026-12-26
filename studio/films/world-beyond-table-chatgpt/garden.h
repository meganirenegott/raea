#pragma once
#include "scene.h"
namespace Garden {
const Mat brass(0xf7bf5c,BRASS),bird(0x2c6870,CERAMIC),ivory(0xffedb7,CERAMIC),oak(0xb97840,WOOD),wood(0x764328,WOOD),blue(0x127c7c,WOOD),dark(0x204445,WOOD),water(0x66ccdd,CERAMIC),light(0xcdeeea,GLOW),stem(0x3c7848),vein(0xc4cb62),lime(0x87bf55),pine(0x197561),leaf(0x399958),honey(0xffa61c,CERAMIC),mauve(0xd56089),pink(0xfc96b3),rose(0x7c2d51),rope(0xf4cd82,FABRIC);
float between(float f,float lo,float hi){return sat((f-lo)/(hi-lo));}
float bump(float t){return t*(1-t)*4;}
float recoil(float t,float speed=.47f){return t<0?0:sin(speed*t)*expf(-t*.095f);}
const V up(0,1,0),front(0,0,1);
struct Point {int f;V pos;float hop;float squash;};
constexpr Point beats[]={
 {240,{0,1,0},.12f,.14f},{244,{4.2,1,0},2,.09},
 {255,{16,0,-2},3.5,.24},{269,{31,-2,2},3.1,.22},{282,{45,-4,0},6.3,.28},
 {299,{64,0,-2},5.2,.18},{313,{80,-1,1},1.8,.19},{325,{94,-7,0},0,.27},
 {355,{118,-7,0},5.1,.03},{365,{130,-9,0},3.3,.29},
 {376,{142,-9,2},1.6,.15},{388,{155,-9,4},2.5,.13},{404,{172,-9,0},.75,.2},
 {414,{183,-9,-4},1.2,.16},{425,{194,-9,-4},2.8,.2},{435,{206,-9,-1},2.3,.21},
 {447,{219,-8,1},3.5,.22},{461,{235,-4,3},4,.2},{472,{248,0,2},4.2,.2},
 {484,{261,4,0},0,.25},{544,{331,6,0},5,.18},{559,{347,12,-2},3,.18},{570,{359,11,-1},1.3,.2},
 {581,{370,8,2},2.1,.22},{594,{383,4,1},2,.16},{604,{391,4,0},0,.16},
 {644,{431,1,0},3.7,.23},{654,{442,1,1},1.3,.19},{664,{454,1,-1},.12,.18},
 {674,{465.25,1,0},1.8,.23},{680,{472,4,0},0,0}};
V ropePoint(float u){return {261+70*u,4+2*u-9*bump(u),5*sin(PI*2*u)};}
V peel(float u){return {391+40*u,4-3*u+1.4f*sin(4*PI*u),5*sin(2*PI*u)};}
V wheel(float u){return {106-12*cos(u*PI),-7+12*sin(u*PI),0};}
V path(float f){
 if(f>=325&&f<355)return wheel((f-325)/30);
 if(f>=484&&f<544)return ropePoint((f-484)/60);
 if(f>=604&&f<644)return peel((f-604)/40);
 for(unsigned i=1;i<std::size(beats);i++){auto a=beats[i-1],b=beats[i];if(f<=b.f){float u=between(f,a.f,b.f);return mix(a.pos,b.pos,u)+up*(bump(u)*a.hop);}}
 return beats[std::size(beats)-1].pos;
}
V size(float f){
 float y=1,x=1;
 for(auto a:beats){
  float d=f-a.f;
  if(d<0||d>8)continue;
  y+=a.squash*(-1+smooth(0,1.8,d)+.51f*bump(between(d,1,5)));
  x+=a.squash*.55f*bump(between(d,3,8));
 }
 return {x/sqrt(y),y,1/(x*sqrt(y))};
}
Shot shot(float f,V p){
 auto cameraAt=[&](V off,float lead,float bank,float drift=.22f,float bias=0.f){
   V q=p+V(lead+2.1f*sin(.103f*f),bias,0);q.y=mix(q.y,path(f-3).y,drift+.15f);
   return Shot{q+off,q,42,bank};
 };
 if(f<269)return cameraAt({-6,4,13},2,-.09f);
 if(f<299)return cameraAt({6,10,13},.8,.06f);
 if(f<325)return cameraAt({-8,3,13},1,.09);
 if(f<355){V v=mix(V(106,-1,0),p,.46f);return {v+V(-10+20*between(f,325,355),4,24),v,44,-.16f*cos((f-325)*.105f)};}
 if(f<376)return cameraAt({7,5,15},1.9,-.15);
 if(f<414)return cameraAt({-7,2,14},2,.025);
 if(f<447)return cameraAt({3,17,7},1,.07);
 if(f<484)return cameraAt({-10,4,14},1.8,.11,.17,.5);
 if(f<516)return cameraAt({-12,6,10},2.2,-.12);
 if(f<544)return cameraAt({4,5,17},2,.09);
 if(f<570)return cameraAt({2,10,17},2,.04);
 if(f<604)return cameraAt({-6,3,13},1,-.16);
 if(f<644)return cameraAt({-8+15*between(f,604,644),13,10},1.3,.22f*sin((f-604)*.16f));
 if(f<664)return cameraAt({4,5,14},1.2,.08);
 return cameraAt({-5,2.8,12},2,-.035);
}
// Folded blade with split veins and a bowed spine.
void blade(V c,float a,float b,Mat m,R r=R(),bool veins=true){
 push(c,r);
 auto q=[&](float t,float w){float h=sin(PI*t);return V((t-.5f)*2*a,.12f*a*(1-h)+b*(.34f*abs(w)*h+.072f*sin(5*t*PI)*w),b*w*powf(max(0.f,h),.68f));};
 for(int i=0;i<12;i++){
  float t=i/12.f,n=t+1/12.f;
  for(float s:{-1.f,1.f}){
   quad(q(t,0),q(n,0),q(n,s),q(t,s),m);
   if(veins&&i>1&&i<10&&i%2)rod(q(t,0),q(n,.87f*s),.035,vein,5);
  }
  if(veins)rod(q(t,0),q(n,0),.065,vein,6);
 } pop();
}
void flower(V c,float r,R rot=R()){
 push(c,rot);
 for(int i=0;i<10;i++){float a=i*.6283185f;oval(circ(a)*(.65f*r),V(.53,.103,.205)*r,i%2?pink:mauve,ry(-a)*rz(.23),9,4);}
 oval({0,.18f*r,0},V(.39,.26,.39)*r,honey,R(),12,6); pop();
}
void citrus(V c,float r,float a=0){
 push(c,rz(a));
 oval({},V(1,1.025,1)*r,honey,R(),22,12);
 cone({0,r*.94f,0},{0,r*1.21f,0},r*.078f,r*.048f,wood);
 blade({r*.4f,r*1.16f,0},r*.54f,r*.23f,leaf,rx(.72f)*rz(-.12),false);pop();
}
void spray(V c,float elapsed,float scale){
 if(elapsed<0||elapsed>20)return;
 for(int i=0;i<19;i++){
  float u=between(elapsed,0,12+(i%8)),l=.04f+(.1f+.09f*sin(i*3.7f))*(1-u);
  V v=c+circ(4.91f*i)*((3+i%5)*u)+up*((2+i%4)*bump(u)*scale);
  oval(v,V(l,l*(1.5f+abs(2*u-1)),l),i%4?water:light,rz(.04f*i*(u-.5f)),9,5);
 }
}
void room(float f,float x){
 box({239,-25.8,0},{740,1,130},dark);
 box({236,4,-34},{740,104,1},Mat(0x44776e,WALL));
 box({444,5,-32},{85,98,1},Mat(0xf1c98a,WALL));
 for(int j=-5;j<28;j++){
  float c=j*18;if(abs(c-x)>90)continue;
  for(int k=-4;k<5;k++)box({c,-25.16f,k*12.f},{17.94,.22,11.94},Mat((j+k)%2?0x578d79:0x90ba97,CERAMIC));
  if(j<23){
   box({c,12,-32.8f},{17.5,53,.5},Mat(j%3?0xc7e3b8:0xe6d493,GLOW));
   for(int k=-1;k<=2;k++)box({c,1+12.f*k,-31.9},{18,.6,.9},blue);
   for(int k:{-1,1})rod({c,-11,-31},{c+k*9,1,-31},.17f,brass);
   box({c,11,-32},{.6,54,1},blue);
   ring({c,17,-31.5},5,.3f,dark,rx(PI*.5),22,5);
  }else{
   for(int k:{-1,1}){box({c+k*4.5f,12,-29},{8.8,23,4},bird);box({c+k*4.5f,12,-26.9},{7.6,21,.4},blue);oval({c+k,5,-26.25},{.61,.61,.66},brass);}
   box({c,-7,-30},{18,14,.7},ivory);
  }
  box({c-9.f,4,-30},{1.3,69,1.6},dark);
  for(float k:{-13.f,-10.f,23.f})box({c,k,-30},{18,1,2},blue);
  if(abs(x-c)>62)continue;
  if(j<23){
   for(int z=0;z<2;z++){
    V pot(c+z*8.f,-16.f+sin(j*4.91f+7*z)*6,-20-5.f*z);
    cone(pot-up*10,pot,2.5,4,j%2?oak:bird);ring(pot,4,.35,brass,R(),18,5);
    for(int k=0;k<8;k++){
     float az=k*2.4f+j*1.27f;R rot=ry(az)*rz(.4f+.173f*k);float a=5+2*sin(az*9);
     blade(pot+rot.x*a,a,2.7f,k%3==0?pine:k%2?leaf:lime,rot,false);
    }
    if(j%2==0&&z==0)flower(pot+up*10,2.6,rx(.74));
   }
  }
 }
}
void nursery(float f,float x){
 box({-5,-.72,0},{21,1.44,14},oak);
 for(int i=-2;i<1;i++){
  cone({float(i*6),0,-5},{float(i*6),4,-5},1.65,2.6,Mat(0xd87845,CERAMIC));
  ring({float(i*6),4,-5},2.6,.26,ivory);
  for(int j=0;j<7;j++){R r=ry(j*2.4)*rz(.4+j*.14);blade(V(i*6,4,-5)+r.x*2.5f,2.5,1,j%2?pine:leaf,r,false);}
 }
 for(int i=2;i<=6;i++){
  auto b=beats[i];float d=f-b.f;
  V o=b.pos-up,root(o.x+sin(i)*3.f,-25,o.z-6.f);
  cone(root,o,.71,.33,stem);
  for(int j=0;j<5;j++){R r=ry(i*1.5f+j*1.4f)*rz(.78);blade(mix(root,o,.28+.09*j)+r.x*6,6,2.65,j%2?pine:leaf,r,false);}
  if(i!=5){
   push(o-up*(1.25*recoil(d)),rz(.04*sin(f*.04f+i)-.38f*recoil(d)));
   blade({},7.8,4.8,i%2?leaf:lime,ry(.24f*sin(i)));
   for(int j=0;j<5;j++){
    float a=1.43f*j+.55f;float k=.19f+.106f*sin(j*3.5f);
    if(d<3+2*j)oval(circ(a)*2.76f+up*.98f,V(1,.89,1)*k,Mat(0x99ddce,GLASS),R(),10,5);
   }pop();spray(o,d,.5);
  }
  else {
   // The jaws clap shut just as the ball takes off.
   float snap=smooth(299,305,f)-smooth(311,331,f);
   for(int j:{-1,1}){
    push(o+V(.0,-.14,0),rx(-j*(.09f+snap*1.32f+.09f*recoil(d-6))));
    V c(0,-.41,j*2.95);
    oval(c,{5.5,.57,3.1},lime,R(),26,9);
    oval(c+up*.25,{4.95,.38,2.64},rose,R(),26,8);
    for(int k=0;k<14;k++){
     float a=k*PI/13;V v=c+V(5.15f*cos(a),.2,j*2.75f*sin(a));
     cone(v,v+V(0,1.84,-j*.4),.19,.02,ivory,8);
    }pop();
   }
  }
 }
}
void basin(float f,float x){
 box({161,-15.1,0},{163,9,31},Mat(0x0a7179,CERAMIC));
 for(int k=-2;k<=2;k++){
  box({161,-10.7f,k*6.f},{160,.28,1.6},Mat(0x33989a,CERAMIC));
 }
 for(int j:{-1,1}){
  box({161,-14,j*17.f},{163,11,3},bird);
  box({161,-8.65,j*17.f},{163,.72,3.3},ivory);
 }
 for(int j=0;j<27;j++){
  V c(92+j*5.3f,-10.21,-10+2.8f*sin(j*7.5f));
  if(abs(c.x-x)>39)continue;
  rod(c-up*.32,c,2.9,pine,22);
  if(j%3==1)flower(c+up*.4,2.13,rx(.35f));
  if(j%4==0)for(int i=0;i<6;i++){
   V s=c+circ(i*2.4)*2,e=s+V(sin(i*5.f),5+3*sin(i*7.f),.3);
   rod(s,e,.1,lime,7);oval(e,{.34,1.6,.34},wood,R(),10,6);
  }
 }
 if(x<164){
  V c(106,-7,0);
  rod(c-V(0,0,9),c+front*4,.78,brass);
  box(c-V(0,8,7),{4,21,2},wood);
  push(c,rz(-(f-325)*PI/30));
  for(int j:{-1,1}){
   V a=front*(j*2.84f);
   ring(a,10.3,.52,wood,rx(PI*.5),48,8);ring(a,10.53,.18,brass,rx(PI*.5),48,7);
   for(int i=0;i<12;i++){
    R r=rz(i*PI/6);
    box(a+r.x*5.3,{10,1.15,.55},oak,r);
    oval(a+r.x*10.3,{.31,.31,.49},brass,R(),9,6);
   }
   rod(a-front*.55,a+front*.55,2.3,blue);
  }
  for(int i=0;i<12;i++){R r=rz(i*PI/6);box(r.x*10.6,{.8,3.5,5.9},i%2?bird:blue,r);}
  pop();spray({94,-9,0},f-325,1.5);spray({118,-9,0},f-355,1.5);
  for(int i=0;i<27;i++){
   float u=fmodf(f+i*.82f,19)/19;
   V c(116+sin(i)*2+7*u,-10+bump(u)*(i%9)-1.2,cos(i*2.6f)*4);
   oval(c,{.17,.32,.17},i%5?water:light,rz(-.56f),9,5);
  }
 }
 for(int i=9;i<=18;i++){
  auto a=beats[i];float d=f-a.f;V c=a.pos-up;
  if(abs(c.x-x)>40)continue;
  if(i<=15){
   float radius=i%3==0?5.1f:3.9f;
   push(c-up*(.4f+.7f*recoil(d)),rz(-.15f*recoil(d)));
   oval({},V(radius,.4,radius),i%2?leaf:lime,R(),26,7);
   for(int j=0;j<15;j++){
    V v=circ(j*.419f)*radius;
    rod(up*.38,v*.96f+up*.15,.047,vein,5);
   }
   if(i%2==1)flower(V(1,.49,-2.52),1.3,rx(.3));pop();
   for(int j=0;j<3;j++){
    float u=between(d-3*j,0,27);
    if(u>0&&u<1)ring(c-up*.48,radius*.66f+u*5,.07*(1-u),water,R(),38,5);
   }
   spray(c,d,(i==9?2.5:.8));
  }else{
   cone(V(c.x,-22,c.z),c-up*2.1f,2.5,3.4,bird);
   ring(c-up*2.11f,3.4,.14,brass);
   flower(c-up*(1.72f+.89f*recoil(d)),4.28f,rz(-.24*recoil(d)));
  }
 }
}
void line(float f){
 for(int k=0;k<=1;k++){
  V p=ropePoint(k)-up*1.15f;
  rod({p.x,-25,-6},p-front*6,1.1,wood);rod(p-front*6,p+front*1,.52,brass);
  oval(p-front*6,{1.5,1.5,1.5},brass);
 }
 auto q=[&](float u){
  float cut=1-smooth(491+(u*60),514+(u*60),f);
  return ropePoint(u)-up*(1.26f+bump(u)*(1-cut)*20);
 };
 for(int i=0;i<84;i++){
  float u=i/84.f,v=(i+1)/84.f;
  V a=q(u),b=q(v);
  rod(a,b,.26,rope,13);
  for(float t:{0.f,PI})rod(a+circ(t+i*1.41f)*.19f,b+circ(t+(i+1)*1.41f)*.19f,.125,oak,6);
  if(i%7==2){
   push(a-up*.25,rz(.15f*sin(f*.15f+i)+.5f*recoil(f-(484+60*u))));
   quad({-2.8,0,0},{2.8,0,0},{.28,-5,0},{0,-5,0},i%3==0?bird:i%3==1?honey:mauve);
   oval({0,-1.57,.1},{.83,.83,.11},ivory,R(),10,5);pop();
  }
 }
 for(int k:{1,2}){
  float f0=k==1?504:529;
  float snap=smooth(f0+1,f0+6,f)-smooth(f0+11,f0+23,f);
  V c=ropePoint((f0-484)/60)-V(0,1.16f,6);
  rod(c-V(0,0,5),c,1.1f,brass);rod(c-V(0,24,5),c-V(0,0,5),.74,wood);
  for(int j:{-1,1}){
   push(c+V(.25*j,0,0),rx(j*(.78f-.76f*snap)));
   cone({},front*10,.53,.06,Mat(0xcfe7eb,STEEL),5);
   rod({},-front*4,.48,brass);
   ring(-front*6,2.22,.52,oak,rz(PI*.5));
   pop();
  }
 }
}
void harvest(float f,float x){
 for(int i=0;i<7;i++){
  V root(329+i*13.6f,-25,-14-(i>=5?8:0));
  float height=30+5*sin(i*7.f);
  cone(root,root+up*height,1.95,.6,wood,12);
  for(int j=0;j<6;j++){
   V a=root+up*(height-j*1.47f),c=a+circ(j*4.71f)*7+up*6;
   cone(a,c,.7,.35,wood);
   for(int k=0;k<4;k++){
    R r=ry(j+k*2.4f)*rz(.1+k*.31);blade(c+r.x*3.5,4.3,2.6,j%2?leaf:pine,r,false);
   }
   if(j%2&&c.z< -7)citrus(c-up*2,2.32,j*.31);
  }
 }
 for(int i=20;i<=23;i++){
  auto b=beats[i];float d=f-b.f;
  V c=b.pos-up*(4.23f+1.1f*recoil(d)+24*smooth(2,23,d));
  citrus(c,3.19,d<0?0:-.18*d);
  V twig=b.pos-V(2,3,5);
  cone(twig-V(3,7,11),twig,.84,.36,wood);
  rod(twig,b.pos-V(0,1,2+4*smooth(0,12,d)),.26,stem);
  blade(twig+up*1.4f,4,2,leaf,rx(.5)*rz(.37f-.5f*recoil(d)));
 }
 for(int i=0;i<68;i++){
  float a=i/68.f,b=(i+1)/68.f;
  auto edge=[&](float u,float z){
   float d=f-(604+40*u);
   float y=18*smooth(4,22,d);
   return peel(u)+V(0,-1.22f-y+.16f*z*z,1.63f*z);
  };
  for(int n:{-1,1}){
   V u=edge(a,n),v=edge(b,n);
   quad(edge(a,0),edge(b,0),v,u,Mat(0xffdc78));
   quad(u,v,v-up*.44,u-up*.44,honey);
   quad(edge(a,0)-up*.44,edge(b,0)-up*.44,v-up*.44,u-up*.44,honey);
   rod(u,v,.119,honey,6);
  }
 }
}
void prep(float f){
 box({471,-1.16,0},{84,1.55,20},ivory);
 for(int i=0;i<6;i++){
  box({435+i*13.f,-13,0},{12.84,23,19},blue);
  box({435+i*13.f,-5,9.65},{11.5,6,.6},bird);oval({435+i*13.f,-5,10.25},{1,.81,.7},brass);
 }
 box({461,-.21,0},{26,.42,11},oak);
 for(int i=0;i<9;i++)box({461,-.2f,-4.91f+i*1.2f},{26.04,.42,.12},wood);
 for(int i=0;i<6;i++)citrus({434+5.f*i,2.3,-7.75},2.43f,.1f*i);
 float t=smooth(653,660,f)-smooth(663,678,f);
 V c(442,0,1);
 rod({431,-.41,0},{431,0,0},3.37,blue,28);ring({431,0,0},3.25,.12,brass);
 rod(c-up*.44,c,5.7,bird,44);
 ring(c,5.37,.18,brass);
 rod(c-front*6.2,c-front*6.2+up*15,.73,brass);
 rod(c-front*6.2+up*15,c+up*15,.51,brass);
 V top=c+up*(8.6f-8.35f*t);
 rod(c+up*15,top,.66,Mat(0x91abb6,STEEL));
 cone(top,top+up*2.3,4.28,1.1,bird,36);
 ring(top,4.2,.22,brass);
 spray(c,f-659,2.2);
 V spatula(465.25,0,0);
 push(spatula,rz(.49f*smooth(674,679,f)));
 box({0,.04,0},{6,.18,5},bird);
 box({-7,.03,0},{9,.16,1.14},wood);
 for(int i=0;i<4;i++)box({.5,.14,-1.5f+i},{2.9,.025,.35},dark);
 pop();
}
void draw(float f,V p){
 room(f,p.x);
 if(p.x<133)nursery(f,p.x);
 if(p.x>34&&p.x<306)basin(f,p.x);
 if(p.x>195&&p.x<390)line(f);
 if(p.x>285&&p.x<496)harvest(f,p.x);
 if(p.x>374)prep(f);
}
}

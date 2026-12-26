#pragma once
#include "film.h"
#include "house.h"
#include "cat.h"
namespace Machine {
Mat gold(0xd9a44c,BRASS),sunny(0xfad780,BRASS),black(0x20333b,STEEL),steel(0x88a9aa,STEEL),warm(0xbc7341,WOOD),nut(0x643824,WOOD),cream(0xffdfac,CERAMIC),jade(0x207275,CERAMIC),dark(0x172739),ice(0x80caca,GLASS),felt(0x3e8485,FABRIC);
void post(float x,float y,float z,float r){
 rod({x,-35,z},{x,y,z},r,nut,18);
 for(float j:{-32.f,y-2,y-4})rod({x,j,z},{x,j+.32f,z},1.18f*r,gold,18);
}
void rail(V a,V b,float w,float h,Mat m){
 V axis=unit(b-a),v=unit(cross(axis,{0,1,0}));if(len(v)<.001)v={0,0,1};
 box((a+b)*.5,{len(b-a)+.05f,h,w},m,R{axis,cross(v,axis),v});
}
void gear(V p,float r,float a,Mat m,int teeth=20){
 push(p,rz(a));
 ring({},r,.115f*r,m,rx(PI/2),44,8);
 rod({0,0,-.52},{0,0,.54},r*.24f,m,20);
 rod({0,0,.54},{0,0,.71},r*.135f,black,16);
 for(int j=0;j<teeth;j++){
  R d=rz(2*PI*j/teeth);
  box(d*V(1.136f*r,0,0),V(.18,.137,.15)*r,m,d);
  if(j%4==0)box(d*V(.55f*r,0,0),V(.84,.105,.13)*r,m,d);
 }
 pop();
}
void china(float r,Mat m){
 cone({0,-.64,0},{0,-.19,0},r*.72f,r,m,48);
 rod({0,-.19,0},{0,0,0},r,m,48);
 ring({0,.03,0},r*.94,.085,gold,R(),56);
 ring({0,.02,0},r*.76,.048,jade,R(),56);
}
void cup(float x,float y,float z,float ang,Mat m){
 push({x,y,z},ry(ang));china(3.6,cream);
 cone({0,.03,0},{0,3.1,0},1.32,2.17,m,48);
 ring({0,3.1,0},2.16,.09,gold,R(),48);
 rod({0,3.11,0},{0,3.145,0},1.9,Mat(0x623527,CERAMIC),48);
 ring({2.12,1.97,0},.94,.247,m,rx(PI/2));
 for(int i=0;i<12;i++){
  R r=ry(i*PI/6);
  oval(r*V(0,1.86,1.84),{.18,.36,.061},gold,r*rx(.25f),10,6);
 }pop();
}
void table(float t){
 for(int j=0;j<9;j++)box({-7,-.96f,-10+2.5f*j},{60,1.92,2.49},Mat(0xb5723d+(j%3)*0x040203,WOOD));
 box({-7,-2.1,0},{59.9,.42,22.31},gold);
 box({-7,-3.4,0},{58,2.2,21.7},nut);
 for(int i:{-1,1})for(int j:{-1,1})post(-7+26*i,-4,j*8,1.8);
 cup(13,-.04f+abs(tail(t-335/24.f,.36,21,3)), -5.8,-.32,jade);
 cup(19,.01,-7.24,1.56,cream);
 for(int i=0;i<5;i++){
  push({6+i*1.69f,0,-8.15f},rz(tail(t-335/24.f-i*.07f,.055f,15,2)));
  float y=6.31f+1.15f*cos(i*2.f);
  box({0,.5f*y,0},{1.58f,y,4},Mat(i%2?0x236069:0x6d452c,FABRIC));
  for(float f:{.5f,.85f,y-.77f})box({0,f,2},{1.55f,.121f,.041f},gold);
  box({0,y,0},{1.17,.032,3.6},0xecd19b);pop();
 }
 if(t>=CABLE){
  // A hinged outer guard forms a racetrack around the sleeping cat.
  auto curb=[](float d){
   V a=homeLane(d),b=homeLane(fmodf(d+.02f,trackLength()));
   return a+unit(cross(V(0,1,0),b-a))*1.11f;
  };
  for(int j=0;j<160;j++){
   float a=j/160.f,b=(j+1)/160.f;
   V r=curb(a*trackLength()),q=curb(b*trackLength());
   // The home straight is open. The rim catches the two banked turns.
   if((r.x>14.35f||r.x< -14.5f)&&t*24<3459){
    float drop=(r.x>0?smooth(3439,3449,t*24):smooth(3418,3439,t*24));
    V down(0,-1.42f*drop,0);
    rail(r+down+V(0,-.64,0),q+down+V(0,-.64,0),.24,.91,jade);
    rod(r+down+V(0,-.15,0),q+down+V(0,-.15,0),.111,gold,8);
   }
  }
  // Flush inlaid bearing race lifts on the last lap and guides the spin-out.
  if(t*24>3420){
   float f=t*24,k=smooth(3420,3448,f)*(1-smooth(3524,3534,f));
   V o(5,-.28f+.278f*k,-.30f);
   rod(o-V(0,.23f,0),o+V(0,.006,0),4.97,nut,72);
   for(int j=0;j<3;j++)ring(o+V(0,.012,0),2.09f+j*1.389f,.034f,sunny,R(),74,6);
   for(int j=0;j<16;j++){
    R a=ry(2*PI*j/16+.115f*(f-3459));
    box(o+a*V(4.194,.023,0),{.69,.055,.117},j%4?gold:jade,a);
   }
   float r=4.85f-2.15f*lerpTime(3459,3524,f);
   ring(o+V(0,.089,0),r,.105,gold,R(),72,7);
  }
  for(int j=0;j<96;j++){
    if(j+1 < (t*24-3059)*1.6f-2.f)continue;
    V a=curl(j/96.f),b=curl((j+1)/96.f);
    auto offset=[](float u){float w=u*4.5f*PI;return V(cos(w),0,sin(w));};
    for(auto k:{-.63f,.63f})rod(a+V(0,-.92,0)+offset(j/96.f)*k,b+V(0,-.92,0)+offset((j+1)/96.f)*k,.145,gold,9);
    if(j%12==0)rod(a+V(0,-1,0),{32.6f,a.y-1,1.8f},.126,nut);
  }
  rod({32.6,-5,1.8},{32.6,16-12*smooth(3059,3106,t*24),1.8},.58,nut,32);
  oval({32.6,16-12*smooth(3059,3106,t*24),1.8},{.73,.38,.73},sunny);
 }
 if(t<18||t>=REPRISE)cat(t);
 openingProps(t);
}
void kitchen(float t){
 // A pastry roller bridges the sideboard gap.
 push({27,-4,0},rz(-t*1.25f));
 rod({0,0,-5},{0,0,5},2,warm,48);
 rod({0,0,-8},{0,0,8},.57,gold,24);
 for(int s:{-1,1}){
  ring({0,0,s*4.65f},2,.12,gold,rx(PI/2));
  oval({0,0,s*6.65f},{.85,.85,1.73},nut,R(),18,9);
 }
 box({1.998,0,0},{.028,.25,9},nut);
 pop();
 for(int j:{-1,1}){
  post(27,-4,5.56f*j,.53);
  ring({27,-4,5.56f*j},.77,.21,black,rx(PI/2),28);
 }
 box({44.9,-1.3,0},{25.2,2.59,17},Mat(0x428181,CERAMIC));
 for(int i=0;i<5;i++)for(int j=0;j<4;j++)
 box({34.83f+5.04f*i,-.034f,-6.375f+4.25f*j},{5,.068,4.19},Mat((j+i)%2?0xf0dcaf:0xb7d1bd,CERAMIC));
 box({44.6,-18.5,-.1},{24.41,32,15.2},Mat(0x175054,WOOD));
 for(int i=0;i<2;i++){
  box({38.6f+i*12,-17,7.65},{11.76,27,.38},Mat(0x377471,WOOD));
  oval({43.f+i*3.4f,-8,8.18},{.6,.6,.63},gold);
 }
 for(int i=0;i<3;i++){
  push({36.f+i*6,0,-5.6},R());float h=4.25f+(i%2)*1.21f;
  cone({},{0,h,0},2.15,1.89,i==1?jade:cream,32);
  ring({0,h-.34f,0},1.906,.1,gold);
  oval({0,h,0},{2.12,.72,2.12},i==1?cream:jade);
  oval({0,h+.72f,0},{.48,.36,.48},gold);
  pop();
 }
}
// The maker also built a sprung marble tray into the worktop.
void guards(float t){
 float f=t*24;
 for(int i=0;i<3;i++){
  float q=0;
  for(auto a:kitchenRun){
   int j=a.p.x==34?0:(a.p.z==6.48f?1:2);
   if(j==i&&a.f>355)q+=tail(t-a.f/24.f,.39,24,7);
  }
  if(i==0){
   float y=smooth(361,374,f);
   box({32.75f-q,-.86f+1.86f*y,2.8},{.5,1.97,10.94},nut);
   box({32.75f-q,.11f+1.86f*y,2.8},{.54,.097,10.98},gold);
  }else if(i==1){
   for(int j=0;j<2;j++){
    float z=7.72f+q;
    box({45,.56f-j*.35f,z},{24.67,.30,.48},j?gold:jade);
    rod({32.7f,0.73f,z},{57.33f,0.73f,z},.058,gold);
   }
   for(int j=0;j<6;j++)rod({33.f+4.75f*j,0,7.93},{33.f+4.75f*j,0.73,7.93},.16,nut);
  }else{
   for(float x:{34.f,53.f}){
    rod({x,0,-3.48f-q},{x,1.93f,-3.48f-q},1.24,cream,30);
    ring({x,1,-3.48f-q},1.20,.12,gold);
    oval({x,2,-3.48f-q},{1.25,.29,1.25},jade);
   }
  }
 }
}
void tumbler(float t){
 if(t>=PAW&&t<KEYS)guards(t);
 float s=lerpTime(GLANCE,TIP,t),u=lerpTime(TIP,LEVER,t);
 float a=tail(t-484/24.f,-.29,9,.84)+(.09f+.29f*s)*sin(5*PI*s)*smooth(0,.04f,s)-.356f*s-.536f*smooth(.84,1,s);
 a=mix(a,-PI/2,smooth(0,.62,u))+tail(t-LEVER,-.28f,12,3);
 float foot=1.33;
 V base={56.12f+.64f*s+1.29f*u,abs(sin(a))*foot-4.19f*square(u)+tail(t-LEVER,1,10,4),-2.621f+.56f*u};
 if(t>=LEVER-.44f){
   base.x-=1.36f*smooth(LEVER-.44f,LEVER+.076f,t);
   base.y-=2.2f*smooth(LEVER,LEVER+.3,t);
 }
 push(base,rz(a));
 cone({0,0,0},{0,5,0},1.33,1.62,ice,48);
 rod({0,0,0},{0,.29,0},1.35,Mat(0x759c9b,CERAMIC),48);
 for(float y:{.36f,4.57f,4.93f})ring({0,y,0},1.33f+.058f*y,.066, y>4?sunny:steel,R(),48);
 for(int j=0;j<12;j++){
  V v=circ(PI*j/6);
  rod(v*1.36f+V(0,.4,0),v*1.52f+V(0,3.12,0),.034,Mat(0x9cdadb,CERAMIC),6);
 }
 for(float a:{.46f,2.4f}){V v=circ(a);
  cone(v*1.39f+V(0,.72,0),v*1.62f+V(0,4.68,0),.026,.085,Mat(0xf6f3d0,GLOW),7);}
 pop();
}
void drawer(float t){
 V slip={.58f*smooth(LEVER,LEVER+.46,t)+tail(t-LEVER-.46f,.125,22,4),0,0};
 push(slip);
 box({64.7,-9.55,0},{16,1,11},warm);
 for(int j:{-1,1})box({64.67,-8,5.36f*j},{16,2.93,.38},nut);
 box({72.54,-7.81,0},{.89,4,11.6},nut);
 oval({73.48,-7.91,0},{.68,.78,.78},gold);
 for(int i=0;i<6;i++){float x=58+i*2.5f;
  rod({x,-8.71f,-4},{x+.44f,-8.71f,3},.16,steel);
  oval({x+.44f,-8.71f,3.44},{.77,.16,1.17},steel);
 }
 rod({62,-6.14,-5.3},{62,-6.14,5.3},.54,gold,28);
 for(float z:{-4.8f,4.8f})rod({62,-9,z},{62,-6.14f,z},.52,nut);
 push(pivot,rz(lever(t)));
 rod(V(58.2,-4.4,-2.6)-pivot,V(65,-6.1,-.42)-pivot,.37,warm,24);
 oval(V(59.31,-4.68,-2.21)-pivot,{1.52,.32,.76},warm,ry(-.26)*rz(-.22),28,14);
 push(bowl-pivot);
 for(int i=0;i<10;i++){
  float r=i*.29f,r2=r+.29f;
  auto edge=[](float r,float a){return V(r*cos(a),.117f*r*r,.94f*r*sin(a));};
  for(int j=0;j<48;j++){float a=j*PI/24,b=a+PI/24;
   quad(edge(r,a),edge(r,b),edge(r2,b),edge(r2,a),Mat(0xcc8345,WOOD));}
 }
 ring({0,.951,0},2.829,.175,warm,R(),60,9);
 oval({0,-.145,0},{2.03,.17,1.98},warm);
 pop();pop();pop();
 tumbler(t);
}
void plates(float t){
 int i=0;
 for(auto a:{V(78,.7,PLATE),V(90,-1.3,PLATE2),V(102,-3.3,PLATE3)}){
  float y=a.y-1;
  post(a.x,y-4.23,-.75f,1.54);
  for(int j=0;j<6;j++){push({a.x+.1f*cos(j*3.f),y-3.69f+j*.61f,0});
   china(4.64,j%2?jade:cream);pop();}
  float wobble=0;
  for(auto b:chinaRun)if(b.p.x==a.x)wobble+=tail(t-b.f/24.f,-.165f,12,5);
  push({a.x,y,0},rz(wobble));
  china(4.87,cream);pop();
  if(i!=1&&t>LEVER-.4f&&t<KEYS+1){
    float f=t*24,j=i==0?-1:1;
    float press=smooth(822,830,f)*(1-smooth(1024,1032,f));
    float x=a.x+j*2.4f;
    for(auto b:chinaRun)if(b.p.x==a.x)x+=j*tail(t-b.f/24.f,.47,18,6);
    // Side-mounted pastry stamps spring back on each landing.
    push({x,y+1.1f-5.4f*(1-press),-.12f});
    rod({0,0,-2.85},{0,0,2.85},1.40,jade,36);
    for(float k:{-2.85f,2.85f}){
     ring({0,0,k},1.31,.142,gold,rx(PI/2),32);
     rod({0,0,k},{0,0,1.033f*k},.82,nut,28);
     rod({0,0,k},{0,0,1.057f*k},.35,gold,24);
    }
    pop();
  }
  i++;
 }
}
}

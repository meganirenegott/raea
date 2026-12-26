#pragma once
#include "scene.h"
namespace Voyage {
constexpr float dx=1.09f;
float X(float f){return dx*(f-1800);}
float U(float a,float b,float f){return sat((f-a)/(b-a));}
float sqr(float a){return a*a;}
float pulse(float a,float f,float l){return sin(PI*U(a,a+l,f));}
float thump(float f,float a,float scale){float u=max(f-a,0.f);return scale*sin(u*.51f)*expf(-u*.155f);}
struct Key{int f;float y,z,h,s=.23f;};
const Key keys[]={
{1800,1,0,.32},{1811,1,0,.83},{1821,1,3,1.2},{1831,-1,3,1.21},{1841,-4,-2,3.3},
{1861,-8,-2,0},{1880,-8,1,4.5},{1901,-6,1,3.2},{1919,-8,1,3},
{1931,-9.8,0,1.13},{1941,-9,0,1.34},{1951,-7.95,0,1.35},{1961,-7,0,1.25},
{1971,0,0,6.2,.31},{1991,7,-5,3.2,.31},{2011,12,1,1.2,.28},
{2046,12,1,4.7},{2066,3,0,3.8,.31},{2086,0,-2,2},{2096,0,0,2},
{2110,-4,0,16,.36},{2140,17,3,1.5,.31},{2160,18,2,3.4},{2180,13,-2,5.4},
{2200,0,-3,4.2},{2219,-16.43,1,3.5,.38},{2239,-14,-2,2.3,.32},{2258,-14,2,2.2},
{2268,-11,0,2.2,.29},{2288,-11,1,.65},{2308,-11,-2,2.75},{2328,-9,0,.45},{2347,-4,0,10,.29},
{2367,5,3.46f,3.2},{2387,-3,-1,2.7},{2407,-10,0,2.8},{2426,-16,0,5.5,.33},
{2446,-10,2,.42},{2456,-10,2,1.56},{2466,-8,-1,1.35},{2476,-6,-2,2.8,.33},
{2496,-5,1,2.41},{2506,-4,0,4.5,.35},{2520,4,0,0}
};
int key(float f){int i=0;while(i+2<int(std::size(keys))&&f>=keys[i+1].f)i++;return i;}
float train(float f){return X(1861)-3+.60f*(f-1861);}
float dino(float f){return smooth(1960,1971,f)*(1-smooth(1975,1996,f));}
float saturn(float f){return X(2140)+5+.41f*(f-2140);}
float ship(float f){return X(2268)+21.5f+.53f*(f-2268);}

V path(float f){
 int i=key(f);Key a=keys[i],b=keys[i+1];float u=U(a.f,b.f,f);
 V p={X(f),mix(a.y,b.y,u)+4*u*(1-u)*a.h,mix(a.z,b.z,u)};
 if(f>=1861&&f<1880)p.y+=.16f*sin((f-1861)*PI/10);
 if(f>=2011&&f<2046){float k=(2*u-1);p.y=12+sqrt(24*24-sqr(k*dx*17.5f))-sqrt(24*24-sqr(dx*17.5f));}
 if(f>=2288&&f<2308)p.y=-11+.2f*sin((f-2288)*PI/10);
 if(f>=2328&&f<2347)p.y=-9+5*u;
 return p;
}
V size(float f){
 Key a=keys[key(f)];float d=f-a.f;
 float s=1-a.s*(1-smooth(0,2.2f,d))+.62f*a.s*pulse(a.f+1.9f,f,3.8);
 if((a.f==1861||a.f==2288||a.f==2011)&&d>5.7)s=1;
 float x=1/sqrt(s);return {x,s,x};
}
struct Take{int f;V eye,finalEye;float roll,zoom;};
const Take takes[]={
 {1800,{-5,4,13},{-3,7,16},-.052,41},
 {1826,{4,10,12},{-2,12,15},.08,44},
 {1851,{-8,3,14},{-3,4,21},.047,43},
 {1881,{1,3,15},{6,6,18},-.074,42},
 {1911,{-7,8,24},{-2,4,29},-.092,46},
 {1941,{2,5,28},{7,3,23},.083,42},
 {1971,{-5,1,23},{-2,2,28},-.072,44},
 {2011,{-8,6,23},{6,4,26},.08,47},
 {2046,{4,4,15},{8,6,19},.115,44},
 {2076,{-7,5,16},{-4,4,11},-.062,43},
 {2110,{-9,1,20},{-2,-1,28},-.155,45},
 {2140,{3,9,20},{-7,5,24},.054,46},
 {2170,{2,4,18},{8,9,15},.122,43},
 {2200,{-6,7,17},{-7,9,21},.055,43},
 {2219,{2,4,15},{6,1,14},-.06,44},
 {2249,{-4,8,18},{-9,7,15},-.094,45},
 {2268,{-7,5,26},{4,4,33},-.06,44},
 {2308,{6,6,16},{5,3,15},.078,40},
 {2347,{-5,3,23},{1,3,26},-.085,44},
 {2387,{4,11,19},{9,4,17},.113,42},
 {2426,{-6,2,17},{-3,5,14},-.068,42},
 {2456,{3,7,16},{-4,9,13},.046,40},
 {2486,{-8,4,14},{-2,3,16},-.076,43},
 {2520,{}, {},0,42}
};
Shot shot(float f,V p){
 int j=0;while(j+2<int(std::size(takes))&&f>=takes[j+1].f)j++;
 Take a=takes[j],b=takes[j+1];float u=U(a.f,b.f,f);
 V lead={2.45f-4.44f*u,0,0};
 if(f>=1941&&f<1971)lead.y=3.15f-1.3f*u;
 if(f>=2268&&f<2308)lead.y=2.2f+2.45f*sin(PI*u);
 V aim=p+lead;aim.y=mix(aim.y,(path(f-4).y+path(f+4).y)*.5f,.45f)-.47f;
 return {aim+mix(a.eye,a.finalEye,smooth(0,1,u)),aim,a.zoom,a.roll*(.9f+.46f*sin(u*PI))};
}
const Mat gold(0xf0b451,BRASS),bronze(0x9e6038,BRASS),pine(0xc48653,WOOD),ink(0x1b3445,WOOD),wine(0x99413e,WOOD),teal(0x247b81,WOOD),leaf(0x6d9e59,WOOD),paper(0xffebbd,FABRIC),navy(0x172747,WOOD),ivory(0xffdfac,CERAMIC),yellow(0xffbb39,CERAMIC),dark(0x152435),bulb(0xf6bb68,GLOW);
const Mat palette[]={teal,pine,leaf,wine,ink,ivory};
float rnd(int k){return ((unsigned(k)*2654435761u)>>12)/1048576.f;}
void egg(V p,V r,Mat m,R a=R(),int sides=16){oval(p,r,m,a,sides,sides/2);}
void disc(V p,float r,float d,Mat m,int n=20){rod(p,p+V(0,0,d),r,m,n);}
void star(V p,float r,Mat m,float a=0,int n=5){
 for(int j=0;j<n;j++){
  auto pt=[&](float q){float w=a+(j+q)*PI*2/n;return p+V(sin(w),cos(w),0)*r;};
  quad(p,mix(p,pt(-.5f),.42f),pt(0),mix(p,pt(.5f),.42f),m);
 }
}
void beam(V a,V b,float h,float w,Mat m){
 V v=b-a;box((a+b)*.5f,{len(v),h,w},m,rz(atan2f(v.y,v.x)));
}
void wall(float f,V p){
 // Stencil stars give way to an indigo paper planetarium and then glazed tiles.
 box({400,-38,-2},{1100,3,180},pine);
 for(int j=-4;j<37;j++){
  float x=24*j;if(abs(x-p.x)>109)continue;
  int room=x<X(1991)?0:x<X(2190)?1:2;
  box({x,12,-40},{24,102,2},Mat(room==0?0x508989:room==1?0x17233e:0x5ac1bd,WALL));
  if(room==0){
   for(int k=-3;k<4;k++){
    star({x+6,k*11.f,-38.94},2.34,Mat(0x8ab7ab),.3);
    star({x-6,k*11.f+5,-38.94},1.71,Mat(0x96b9a0),-.3);
   }
   box({x,-25,-38},{24,24,2},teal);
   box({x,-13,-37},{24,1.3,2},gold);
   for(int k=0;k<4;k++)box({x-10+k*6.f,-25,-36.8},{.43,24,.42},ink);
   if(j%3==0){
    box({x,14,-37},{26,37,2},ink);box({x,14,-35.7},{24,35,1},Mat(0xe7b88e,GLOW));
    for(int k:{-1,1})box({x+3*k,14,-35},{.72,36,1},pine);
    for(int k=-1;k<=1;k++)box({x,13+k*10.f,-35},{24,.57,1},pine);
   }
  }else if(room==1){
   for(int k=0;k<55;k++){
    int l=j*111+k;
    star({x+23*(rnd(49*l)-.5f),-33+92*rnd(27*l),-38.86f},.21f+.84f*rnd(71*l),k%6?bulb:paper,.3f*k,4);
   }
   if(j%2==0){
    float y=19+20*sin(5.f*j);rod({x,y,-27},{x,69,-27},.08,gold,6);
    egg({x,y,-27},{5,5,5},palette[j%6]);
    ring({x,y,-27},7,.62,gold,rz(.35f*sin(j))*rx(.12f),32,5);
   }
  }else{
   for(int k=-4;k<=5;k++)for(int l=0;l<2;l++)box({x-6+l*12.f,k*10.f,-38.95f},{11.84,9.83,.22},Mat(k%3==0?0x8dcdca:0xa8ddcf,CERAMIC));
   if(j%3==0){
    disc({x,15,-38},14,1,ink);disc({x,15,-37},13,1,Mat(0xf4ca8d,GLOW));
    ring({x,15,-36},13,.67,gold,rx(PI/2),42);
    box({x,15,-35},{.7,26,.7},ink);box({x,15,-35},{26,.7,.7},ink);
   }
   box({x,2,-38},{24,1.6,1},ink);box({x,3,-38},{24,.52,1},gold);
   for(int k=0;k<8;k++)star({x-10+3.f*k,2,-37.39f},.58,ivory,.78,4);
  }
 }
}
void block(float x,float y,float z,float s,int j,float anim=0){
 push({x,y,z},rz(anim));Mat paint=palette[(j+12)%5];
 box({0,-s*.5f,0},{s-.03f,s,s-.03f},paint);
 box({0,-s*.5f,s*.5f},{s*.85f,s*.85f,.12},pine);
 box({0,-s*.5f,s*.5f+.09f},{s*.73f,s*.73f,.1f},paper);
 if(j%3)star({0,-s*.5f,s*.5f+.16f},s*.31f,paint,0,j%2?5:4);
 else {disc({0,-s*.5f,s*.5f+.15f},s*.265f,.06f,paint);disc({0,-s*.5f,s*.5f+.22f},s*.145f,.06f,paper);}
 pop();
}
void tower(float x,float y,float z,float f){
 push({x,y,z},rz(thump(f,1800+x/dx,.13)));
 rod({0,-37,0},{0,0,0},4.4,ivory,16);
 for(int i:{-1,-7,-15})ring({0,float(i),0},4.42,.24,pine,R(),16,6);
 box({0,-4,4.39},{1.22,2.35,.2},ink);disc({0,-3,4.38},.62,.14,ink);
 cone({0,0,0},{0,10,0},5.24,.16,teal,16);
 rod({0,9.7,0},{0,14,0},.13,gold);
 tri({0,14,0},{0,11,0},{4,13.5f+sin(.3f*f),0},wine);
 pop();
}
void wheel(float x,float y,float radius,float z,float phase){
 push({x,y,z},rz(phase));
 disc({},radius,.44,wine);
 ring({0,0,.45},radius-.2,.24,gold,rx(PI/2),22,6);
 disc({0,0,.45},radius*.77,.13,ink);
 for(int j=0;j<4;j++)box({0,0,.61},{radius*1.60f,.2,.14},pine,rz(j*PI/4));
 disc({0,0,.71},radius*.32f,.31,gold);
 disc({0,0,1.02},radius*.13f,.06,bronze);
 pop();
}
void nursery(float f,V p){
 if(p.x<108){
  box({20,-24,0},{112,3,38},pine);
  for(int j=-2;j<=6;j++){
   int h=(j%3+4);
   for(int k=0;k<h;k++)block(j*9.f,-15.8+k*7,-10,7,j+k);
   if(j%2==0)tower(j*9.f,-13+h*7,-10,f);
  }
  for(int j=-1;j<=4;j++){
   float x=X(1801+10*j),y=j<3?0:j==3?-2:-5;
   float t=max(0.f,f-(1806+j*10));
   float k=smooth(0,18,t);
   for(int l=0;l<2;l++)block(x,y-10.9*l-7*k,-.14,10.9,j+3*l,-k*.73);
   for(int l=0;l<4;l++){
    float q=max(0.f,t-l*2);q=sat(q/12);
    box({x-4+2.56f*l+1.6f*q,y-1+2*q-11*q*q,-6.1f},{1.7,4,1.7},palette[(j+1)%5],rz(-q*2));
   }
  }
 }
 if(p.x>4&&p.x<214){
  for(int j=0;j<27;j++){
   float x=4+j*6.f;
   box({x,-23.1,0},{2.1,1.13,11.4},pine);
   if(j%4==0){
    box({x,-30.2,0},{1.64,13.4,9.4},ink);
    beam({x,-34,4.7},{x+24,-23.5,4.7},.84,.8,teal);
   }
  }
  for(int k:{-1,1})box({82,-22.1,3.45f*k},{166,.82,.74},gold);
  float engine=train(f)+26;
  push({engine,0,0});
  for(int j=0;j<3;j++){
   float x=-26.f*j;
   if(abs(engine+x-p.x)>70)continue;
   push({x,0,0});box({0,-18.8,0},{25.3,1.1,8},wine);
   box({0,-18.22,0},{23,.47,8},gold);
   rod({-14,-18.8,0},{14,-18.8,0},.49,ink);
   for(int k:{-1,1}){
    wheel(k*7.9,-19,2.65,3.73,-engine/2.65f);
    if(j)wheel(k*7.9,-19,2.65,-4.1,-engine/2.65f);
   }
   if(j){
    box({0,-14,0},{23.5,8,7.9},j==1?teal:leaf);
    for(int k=-2;k<=2;k++){
     box({4.61f*k,-13.7f,4.04f},{4.09,6.5,.21},pine);
     box({4.61f*k,-13.5f,4.19f},{3.52,5.3,.15},ink);
     box({4.61f*k,-13.5f,4.29f},{2.86,4.61,.11},Mat(0xffd17b,GLOW));
     box({4.61f*k,-12.5f,4.42f},{3.3,.22,.08},teal);
    }
    box({0,-9.5f+.14f*sin((f-1861)*PI/10),0},{24,1,8.6},wine);
    box({0,-9.88f,0},{24.2,.18,8.7},gold);
   }else{
    box({-7,-12.88,0},{8.67,10.5,8},teal);
    box({-7,-7.56,0},{10.6,1.24,9},wine);
    box({-7,-8.3,0},{10.7,.24,9.1},gold);
    box({-7,-11.6,4.06},{6,5,.24},pine);
    box({-7,-11.6,4.21},{5,4,.2},ink);
    star({-7,-11.6,4.32},1.88,yellow,.1);
    rod({-3,-14,0},{11,-14,0},3.85,teal,28);
    for(int k=0;k<4;k++)ring({1.8f+k*3,-14,0},3.88,.25,gold,rz(PI/2),24,6);
    // Flared chimney catches the next downbeat and puffs the ball away.
    cone({6,-12,0},{6,-9,0},1.54,3,ink,24);
    ring({6,-9.3,0},2.83,.29,gold,R(),24);
    for(int j=0;j<10;j++){
     float d=fmodf(f+j*3.7f,37);
     float h=1.6f+d*.09f;
     egg({6-d*.51f,-7+.43f*d,-2.7f-d*.09f},{h*1.24f,h,h},Mat(0xe2d3ba,FUR),R(),12);
    }
    disc({10.1,-14,1},1.92,1,gold);
    wheel(-1,-18,3.43,4.25,-engine/3.43f);
    float phase=-engine/3.43f;
    box({3+2*cos(phase),-18+2*sin(phase),5.39},{9.8,.51,.29},gold);
   }
   pop();
  }
  pop();
 }
 if(p.x>81&&p.x<251){
  // Wooden tyrannosaur. Armoured tail and neck carry a counterweighted jaw.
  float h=dino(f);
  push({X(1951),-19,-6});
  for(int j=0;j<5;j++){
   float u=j/4.f;
   V q={8-23*u,4-6*u,2};
   if(j<4)beam(q,q+V(-5.75,-1,0),4-2*u,7-3*u,leaf);
   cone(q+V(0,1.5,0),q+V(0,5-u,0),1.34,.11,teal,7);
  }
  for(int k:{-1,1}){
   box({k*6.f,-8,1},{4,22,6},teal,rz(k*.22f));
   egg({k*7.f,-17,1},{5,2,4},leaf);
   wheel(k*6,-12,3,4,-f*.05);
  }
  egg({-2,2,1},{13,8,6},leaf);
  egg({0,2,6},{8.1,5.6,1.9},Mat(0xe6cb84,WOOD));
  for(int j=0;j<7;j++)star({-5+1.5f*j,2+2*sin(float(j)),8.05},.67,bronze,.8);
  disc({7,5,5},2.3,1,teal);disc({7,5,6},1.16,1,gold);
  pop();
  float pivot=X(1941);
  beam({X(1931),-11.8,0},{X(1941),-11,0},2.0,8,leaf);
  V a={pivot,-10,0},b={X(1961),-8,0},c={X(1971),-8+7*h,0};
  beam(a-V(0,1,0),b-V(0,1,0),2,8,leaf);
  beam(b-V(0,1,0),c-V(0,1,0),2,8,leaf);
  beam(a-V(0,.06,0),b-V(0,.06,0),.26,7.8,Mat(0xbe6452,WOOD));
  beam(b-V(0,.06,0),c-V(0,.06,0),.26,7.8,Mat(0xbe6452,WOOD));
  for(int j=0;j<10;j++){
   V t=j<7?mix(a,b,j/7.f):mix(b,c,(j-7)/3.f);
   t.z=-3.51;cone(t,t+V(.61,1.8,0),.81,0,ivory,10);
  }
  float jaw=.05+.31*smooth(1938,1969,f)-.31*smooth(1975,1984,f);
  push({pivot,-3,-6.4},rz(jaw));
  egg({2,3,0},{6,7,4.9},teal);
  egg({17,0,0},{17,4.2,5.1},leaf);
  for(int j=0;j<9;j++){
   V t={4+j*3.f,-3,1.7};cone(t,t+V(-.55,-3.04,0),1.15,0,ivory,12);
  }
  disc({3,4,4.6},2.96,.42,ivory);
  disc({4,3.68,5.06},1.59,.39,dark);
  disc({4.6,4.39,5.46},.43,.12,ivory);
  box({2.89,6.87,5.12},{7.09,.86,.5},teal,rz(-.25));
  disc({29,1.39,3.12},.77,.42,dark);
  for(int j=0;j<5;j++){V a={3+5.f*j,3,0};cone(a,a+V(-.96,3,0),1.21,0,teal,8);}
  pop();
 }
}
void comet(float x,float y,float z,float r,float f,Mat m){
 push({x,y,z},rz(.28f)*ry(-f*.054f));
 egg({},{r,r,r},m,R(),30);
 for(int j:{-2,-1,1,2}){
  float h=j*.28f*r;
  ring({0,h,0},sqrt(r*r-h*h),.038f*r,j%2?gold:paper,R(),35,5);
 }
 ring({},r*1.28,r*.089f,gold,R(),44,6);
 pop();
}
void planetarium(float f,V p){
 if(p.x<X(1940)||p.x>X(2250))return;
 if(p.x<X(2110)){
  V pole={X(1991),-1.5f+thump(f,1991,-.6),-5};
  rod({pole.x,-36,-5},pole,1.75,ink);
  comet(pole.x,pole.y,-5,7.5,f,Mat(0xb15439,WOOD));
  float r=22.5f;
  V q={X(2028.5),12-sqrt(24*24-sqr(dx*17.5f))-.25f,1};
  rod(q-V(0,31,0),q,2.93,bronze);
  push(q,rz(-.21f));
  ring({},r+2.4,.57,gold,ry(PI/2),64);
  pop();
  push(q,rz(-.03f*(f-2011))*ry(-.054f*(f-2011)));
  egg({},{r,r,r},Mat(0x29769a,CERAMIC),R(),54);
  auto patch=[&](float a,float b){return V(cos(a)*cos(b),sin(b),sin(a)*cos(b))*(r+.13f);};
  for(int i=-2;i<3;i++){
   float a=i*1.24f,b=.63f*sin(a*13);
   V o=patch(a,b);
   // Surface appliqué, hand-cut coastlines.
   for(int j=0;j<17;j++){
    auto point=[&](float k,float v){
     float w=2*PI*k/17;
     float h=v*(.31f+.079f*sin(7*w)+.077f*sin(3*w+4*i));
     return patch(a+cos(w)*h,b+sin(w)*h*1.61f);
    };
    for(int k=0;k<7;k++)quad(point(j,k/7.f),point(j+1,k/7.f),point(j+1,(k+1)/7.f),point(j,(k+1)/7.f),Mat(0xb1bf65,WOOD));
   }
   star(o,.57,gold);
  }
  for(int k=0;k<6;k++)ring({},r+.19f,.073f,gold,ry(k*PI/6)*rx(PI/2),57,5);
  for(int k=-4;k<=4;k++){
    float a=k*.26f;ring({0,r*sin(a),0},r*cos(a)+.13f,.07f,gold,R(),48,5);
  }
  pop();
 }
 if(p.x>X(2020)){
  // A ribbed orange moon, then hurrying upturned cymbals.
  comet(X(2066),-4+thump(f,2066,-.6),0,6,f,Mat(0xe79a34,WOOD));
  for(int j=0;j<2;j++){
   V a={X(2086+10*j),-1+thump(f,2086+10*j,-1.45),j?0.f:-2.f};
   cone(a-V(0,3,0),a,1,4.71,gold,30);rod(a-V(0,35,0),a,.64,bronze);
   ring(a,4.68,.18,gold,R(),32);star(a+V(0,-2,2.5),1.45,ivory);
  }
  // Spring on an old music-box drum.
  float jolt=thump(f,2110,1.6);
  push({X(2110),-5+jolt,0});
  rod({0,-28,0},{0,-1,0},2.2,ink);
  rod({0,-9,0},{0,-.52,0},9.1,wine,36);rod({0,-.55,0},{},9.29,paper,36);
  for(int i:{-9,0})ring({0,float(i),0},9.3,.38,gold,R(),38);
  for(int i=0;i<18;i++){
   V a=circ(i*PI/9)*9.44f,b=circ((i+1)*PI/9)*9.44f;
   rod(a+V(0,i%2?-.32:-8.7,0),b+V(0,i%2?-8.7:-.32,0),.18,gold,7);
  }
  pop();
 }
 if(p.x>X(2074)){
  // Flying wind-up rocket hanging from two fine cords. Its dorsal ridge becomes a bridge.
  float x=saturn(f),y=9.82+.05f*(f-2140)-6*smooth(2160,2180,f)+thump(f,2140,-.84);
  push({x,y,-1.45f});
  for(int s:{-1,1}){
   rod({.01f+9*s,0,-3},{.01f+9*s,74,-3},.085,bronze,7);
   cone({-14,0,0},{-17,0,0},2.8,3.6,ink,24);
   for(int k=0;k<4;k++){
    float t=.56f*f+2*k;
    cone({-17,0,0},{-27-4*sin(t),1.6f*cos(t),.41f*k-1},2.74f-.48f*k,.08f,k%2?yellow:bulb,13);
   }
  }
  rod({-10,0,0},{9,0,0},6.3,ivory,36);
  cone({-15,0,0},{-10,0,0},3.1,6.3,teal,36);
  cone({9,0,0},{22,0,0},6.29,.17,wine,36);
  egg({22,0,0},{.7,.7,.7},gold);
  for(int j:{-10,9})ring({float(j),0,0},6.28,.26,gold,rz(PI/2),36);
  for(int j=-1;j<=1;j++){
   disc({j*6.25f,0,5.74},2.48,1,ink);
   ring({j*6.25f,0,6.74},2.14,.32,gold,rx(PI/2),22,6);
   disc({j*6.25f,0,6.76},1.81,.04,teal);
   disc({j*6.25f+.69f,.62,6.82},.47,.07,ivory,12);
  }
  for(int k=0;k<3;k++){
   push({},rx(2*PI*k/3));
   tri({-19,-10,0},{-12,-2,0},{-5,-5,0},wine);
   rod({-19,-10,0},{-5,-5,0},.23,gold,9);
   pop();
  }
  pop();
  // Paper clouds concealed by the window scrim.
  for(int k=0;k<3;k++){
   float j[]={2180,2200,2219};
   V at=path(j[k]);float u=thump(f,j[k],1.13f);
   if(k==2)break;
   push(at-V(0,4+u,0));
   for(int n=-2;n<=2;n++){
    float q=3-abs(n)*.64f;
    egg({n*3.42f,-abs(n)*.41f,-.09},{q*1.46f,q,q},Mat(0xf3e5d2,FUR));
   }
   for(int n:{-1,1})rod({n*3.4f,0,-1.53},{n*3.4f,74,-1.53},.094,bronze,6);
   for(int n=-1;n<=1;n++){rod({n*3.21f,0,0},{n*3.21f,-5,0},.056,gold,7);star({n*3.21f,-5.8f,.04},1.22,yellow,.37f*sin(f*.089f+n));}
   pop();
  }
 }
}
void splash(float f,V a,float r){
 float d=f-a.y; if(d<0||d>31)return;
 float u=d/31;
 V center={a.x,-17,a.z};
 for(int k=0;k<3;k++)ring(center+V(0,.17f+.09f*k,0),1.91f+u*13+k,.17f*(1-u),Mat(0x85e1da,CERAMIC),R(),28,5);
 for(int i=0;i<28;i++){
  float v=2*PI*i/28,s=.13f+.30f*rnd(43*i);V g=circ(v);
  V b=center+g*(1.f+(5+11*rnd(i))*u)+V(0,(9+17*rnd(i*17))*4*u*(1-u)-6*u,0);
  if(g.z<-.04||abs(g.x)>.51f)egg(b,V(s,s*1.43f,s)*(1-u*.68f),i%2?Mat(0x86d9df,GLASS):Mat(0xbbf0dc,CERAMIC),rz(-g.x*.68f),8);
 }
}
void duck(float f,float hit,float scale){
 V a=path(hit);
 float j=thump(f,hit,-.83)-2.5f*smooth(hit+6,hit+14,f);
 push({a.x,a.y-1-scale*5.7f+j,a.z},rz(-.063f*sin(f*.12f)+.55f*j));
 float s=scale;
 auto e=[&](V p,V sz,Mat m){egg(p*s,sz*s,m,R(),20);};
 e({-1,-.06,0},{5.15f,3,3.3},yellow);
 e({-4.2,1.08,0},{3.18f,1.75,2.54},yellow);
 e({0,2.4,0},{3.31f,3.3,3.31f},yellow);
 e({-2,.08,2.49},{3.06f,1.73,1.2},Mat(0xf5a232,CERAMIC));
 e({3.09,1.9,0},{2.38f,.62f,2.26f},Mat(0xf38022,CERAMIC));
 for(int k:{-1,1}){
  e({1.31,3.25,2.86f*k},{.64,.72,.48},dark);
  e({1.55,3.55,3.31f*k},{.16,.21,.14},ivory);
 }
 pop();
}
void shipModel(float f,V p){
 float x=ship(f),j=thump(f,2268,-.59);
 push({x,-12+j,-1.2f},rz(.016f*sin(f*.11f)+.12f*j));
 // Clinker planking. The cabin catches the first landing.
 for(int k=0;k<6;k++){
  float y=-k-1.11f;
  box({0,y,0},{48-k*2.f,.98,14-k*1.3f},k%2?pine:Mat(0xab6540,WOOD));
  box({0,y-.4f,0},{48-k*2.f,.13,14.16f-k*1.3f},k%2?gold:ink);
 }
 box({0,-.29,0},{48,.58,14},pine);
 for(int j=-5;j<=5;j++)box({0,.008f,j*1.25f},{47.6,.019,.039},bronze);
 box({-14,-.54,0},{15,1,13},wine);
 for(int k=-3;k<=3;k++){
  disc({k*5.3f,-2.21,5.98},.85,.64,dark);
  ring({k*5.3f,-2.21,6.6},.81,.19,gold,rx(PI/2),14,5);
 }
 for(int k=0;k<2;k++){
  float x=k?13.f:-7.f,h=k?18:27;
  float dz=-4.2f;
  rod({x,0,dz},{x,h+3,dz},.43,ink,12);
  rod({x-9,h,dz},{x+9,h,dz},.31,gold,10);
  tri({x,h+3,dz},{x,h+1,dz},{x+5,h+2+sin(f*.3f),dz+.23f},wine);
  for(int n=0;n<20;n++){
   float u=n/20.f,v=(n+1)/20.f;
   V a={x,h-(h-3)*u,dz-.8f-2.41f*sin(PI*u)};
   V b={x,h-(h-3)*v,dz-.8f-2.41f*sin(PI*v)};
   for(int i=-3;i<3;i++){
    V q={(3.f*i),0,.15f*sin(f*.13f+i)};
    quad(a+q,b+q,b+q+V(3,0,0),a+q+V(3,0,0),i%2?paper:Mat(0x2e8892,FABRIC));
   }
  }
  disc({x,h*.58f+1,dz-1},4.3,.15,navy,30);
  star({x,h*.58f+1,dz-.79f},3.34,yellow,.36f,8);
  for(int s:{-1,1})rod({x,h+1,dz},{x+10*s,.3,dz+.07f},.119,bronze,7);
 }
 // An overbalanced bowsprit kicks the sphere clear of the bow.
 float kick=thump(f,2347,-.8f);
 beam({12.1,1.15,1.2f},{22.75,6.15f+kick,1.2f},1.4,5.1,ink);
 beam({12.1,1.74,1.2f},{22.75,6.74f+kick,1.2f},.27,5.24,gold);
 wheel(12,-.4,1.69,3.63,-f*.21);
 pop();
}
void bath(float f,V p){
 if(p.x<X(2130))return;
 float x0=X(2210),x1=X(2450);
 box({(x0+x1)/2,-32,-1},{x1-x0,15,52},ivory);
 box({(x0+x1)/2,-20,-21},{x1-x0,15,3},ivory);
 for(int k:{-1,1}){
  float y=k==-1?-13:-17.4;
  rod({x0,y,20.f*k},{x1,y,20.f*k},1.18,ivory,18);
  rod({x0,y-1.34f,20.f*k},{x1,y-1.34f,20.f*k},.35,gold,12);
 }
 // Flowing low relief with floating islands of soap suds.
 for(int i=-5;i<80;i++){
  float xx=x0+i*3.46f;if(abs(xx-p.x)>64)continue;
  auto wave=[&](float x,float z){
   return V(x,-17.62+.21*sin(x*.53f+f*.16f)+.22f*sin(x*.36f+z*.47f-f*.09f),z);
  };
  for(int j=-5;j<6;j++){
   float zz=j*4.18f;
   V a=wave(xx,zz),b=wave(xx+3.46f,zz),c=wave(xx+3.46f,zz+4.18f),d=wave(xx,zz+4.18f);
   quad(a,b,c,d,Mat(0x289cac,CERAMIC));
   if((i*27+j*13)%4==0)rod(a+V(0,.12,0),mix(a,b,.42)+V(0,.12,0),.047,Mat(0xbbebd6,CERAMIC),5);
  }
  if(i%2==0)for(int k=0;k<7;k++){
   float r=.35f+1.6f*rnd(i*41+k*39),z=-8-7*rnd(i*71+k);
   egg({xx+4*sin(float(k)),-17.45f+.35f*sin(f*.1f+k)+rnd(i*81+k),z},{r,r,r},k==3?Mat(0x82c8da,GLASS):ivory,R(),10);
  }
 }
 for(int t:{2219,2239,2258,2426})splash(f,{X(t),float(t),path(t).z},1.f);
 if(abs(p.x-X(2249))<86){
  duck(f,2239,.65f);duck(f,2258,.74f);
 }
 if(abs(p.x-ship(f))<62)shipModel(f,p);
 if(p.x>X(2290)){
  // Victorian swan-neck spout and two cross handles, stepping down to a high splash.
  float sp=X(2367);
  rod({sp,-26,-17},{sp,2,-17},2.44,gold,24);
  for(int k=0;k<20;k++){
   auto tap=[](float a){return V(X(2367),2+8.5f*sin(a),-7.7f-9.3*cos(a));};
   rod(tap(k*PI/20),tap((k+1)*PI/20),2.31,gold,20);
  }
  cone({sp,4,1.6},{sp,0,1.6},2.15,3.55,gold,28);
  ring({sp,.14,1.6},3.56,.35,ivory);
  for(int k=0;k<9;k++){
   V a=circ(k*.698f)*2.6f+V(sp,0,1.6);
   V b=a+V(.71*sin(f*.21+k),-17,.43*cos(f*.12+k));
   rod(a,b,.37,Mat(0xb6dee3,GLASS),6);
  }
  for(int m:{2387,2407}){
    V a=path(m);a.y+=thump(f,m,-1.31);
    rod(a-V(0,18,0),a-V(0,1.74,0),1.36,gold,18);
    cone(a-V(0,10,0),a-V(0,4,0),3.71,1.4,gold,18);
    rod(a-V(0,2.13,0),a-V(0,1,0),2.38,ivory,24);
    ring(a-V(0,1.34,0),2.37,.18,gold);
    for(int k=0;k<4;k++){
     V b=a-V(0,2.21,0),c=b+circ(k*PI/2+.25f*max(0.f,f-m))*6.67f;
     rod(b,c,.69,gold,12);egg(c,{1.13,1.13,1.13},m==2387?wine:teal);
    }
  }
 }
 if(p.x>X(2360)){
  // Whipping pearls of foam under the bath bridge.
  for(int j=0;j<24;j++){
   float x=X(2434)+3.f*j;
   for(int l=0;l<4;l++){
    int n=j*17+l*6;float r=.43f+1.29f*rnd(n);
    float y=fmodf(70+.26f*f+62*rnd(n*7),32.f)-19;
    V a={x+2*sin(f*.1f+j),y,-7-.57f*l};
    egg(a,{r,r,r},Mat(0x9ce4f5,GLASS),R(),10);
    egg(a+V(-.48,.52,.67)*r,V(.16,.16,.16)*r,ivory,R(),8);
   }
  }
  V v=path(2426);
  float j=thump(f,2426,1);
  rod(v+V(0,-2.43f+j,0),v+V(0,-1.2f+j,0),4.5,paper,36);
  ring(v+V(0,-2+j,0),4.9,1.34,wine,R(),42,12);
  for(int i=0;i<4;i++){V a=circ(i*PI/2)*4.9;egg(v+V(0,-2+j,0)+a,{1.42,1.4,1.43},paper);}
  for(int m:{2446,2456,2466,2476,2496,2506}){
   V p=path(m);float q=thump(f,m,-1.8);
   p.y+=q-1.1;
   const Mat c[]={leaf,teal,wine};
   // Bath cupboard and a climactic skip up its collection of ceramic bottles.
   float rr=(m%3==0)?5.17f:4.31f;
   push(p,rz(-q*.18));
   rod({0,-22,0},{0,-6,0},rr,c[m%3],24);
   cone({0,-6,0},{0,-3,0},rr,2.14,c[m%3],24);
   rod({0,-3,0},{0,0,0},2.23,ivory,24);
   for(int k:{0,-2})ring({0,k-.09f,0},2.21,.19,gold);
   disc({0,-11,rr-.49f},3.54,.74,ivory);
   star({0,-11,rr+.28f},2.69,c[(m+1)%3],.41,7);
   pop();
  }
 }
}
void draw(float f,V p){wall(f,p);nursery(f,p);planetarium(f,p);bath(f,p);}
}

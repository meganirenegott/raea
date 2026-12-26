#pragma once
namespace Ascent{
Mat parchment(0xffefc0,FABRIC),moss(0x296961,FABRIC),dawn(0xe1984f,FABRIC),russet(0x9e3e38,FABRIC);
void atlasHouse(float f,V p){
 box({714,-37,0},{780,2,164},Mat(0x733929,WOOD));
 box({714,25,-48},{780,152,2},Mat(0x234d60,WALL));
 for(int j=0;j<23;j++){
  float x=391+27*j;
  if(abs(p.x-x)>73)continue;
  box({x,22,-41},{2,130,4},nut);
  for(float y:{-27.f,19.f,43.f,53.f})box({x,y,-39},{2.6,1.3,5},gold);
  box({x+13,53,-26},{27,2,6},warm);
  if(j%3==0){
   push({0,9,0});StudioSet::windowSet(x+13,12,22,60,f/24,0x683851);pop();
   StudioSet::plant(x+13,-36,-24,7.2,0x358e81,15);
  }else if(j%3==1){
   StudioSet::bookcase(x+13,-31,j%4);
   StudioSet::books(x+2,24,-28,10,2,j);
   lamp({x+13,34,-16},2);
  }else{
   StudioSet::orrery(x+13,-14,-25,f/24);
   for(int n=0;n<4;n++){
    float y=21+9*cos(j+n*2),z=-23-2*sin(j+n*2);
    V b={x+5+5.f*n,y,z};
    rod(b,{b.x,55,z},.06,sunny);
    StudioSet::sun(b.x,b.y,b.z,2.84,sunny);
   }
  }
 }
 for(int j=0;j<12;j++){
  float x=401+54*j;if(abs(x-p.x)>78)continue;
  box({x,55,0},{1.8,2.2,110},nut);
  for(float z:{-12.f,-21.f}){
   lamp({x+2,3+12*sin(.3f*x+z),z},2.26);
  }
 }
}
void airpost(float f,V p){
 if(f<2896)clock(f,p);
 if(f>=2896)atlasHouse(f,p);
 if(f<2896){
  // Finish the cut on the last swinging weight.
  box({419,12,-42},{104,82,2},night);
 }
 for(int i=0;i<132;i++){
  float a=i/132.f,b=(i+1)/132.f;
  V c=coaster(a),d=coaster(b);
  if(abs(p.x-c.x)>68)continue;
  V up(0,1,0),n=unit(cross(d-c,up));
  for(int j:{-1,1})rod(c-up*.934f+n*(j*.58f),d-up*.934f+n*(j*.58f),.159f,gold,12);
  if(i%3==0)rod(c-up*1.24f-n*1.11f,c-up*1.24f+n*1.11f,.185f,warm);
  if(i%12==0){
    V pt=c-up*1.5f;
    rod(pt,pt-up*7,.47,jade,16);
    rod(pt-up*7,pt+V(0,-14,-14),.44,nut);rod(pt,pt+V(0,-14,-14),.44,nut);
    box(pt+V(0,-14,-23),{3,2,21},warm);
    for(float s:{0.f,7.f})ring(pt-up*s,.64,.22,gold);
  }
 }
}
// Eight gores alternate on the mobile's silk envelopes.
void balloon(V anchor,float r,float f,int id){
 float dt=f-marks[id].f;
 float hit=tail(dt/24,1.f,11,2.6);
 push(anchor+V(.5f*hit,-r-.89f*hit,0),rz(.025f*sin(f*.076f+id)+hit*.08f));
 Mat col=id%3==0?russet:(id%3==1?moss:dawn);
 for(int k=0;k<12;k++){
  float a=k*PI/6;
  V n=circ(a);
  oval(n*(.38f*r),{.74f*r,r,.81f*r},k%2?col:parchment,ry(-a),18,12);
  if(k%3==0)rod(n*(r*.91)-V(0,r*.29,0),n*(r*.23)-V(0,r*1.52,0),.09,nut,6);
 }
 ring({},1.115f*r,.14,gold,R(),44);
 cone({0,-1.9f*r,0},{0,-1.47f*r,0},r*.25,r*.324,warm,18);
 for(float j:{1.47f,1.75f,1.89f})ring({0,-j*r,0},(.57f-.167f*j)*r,.13,gold);
 pop();
}
void aeroplane(float f,V p){
 V a{685+(f-3139)*.81f,7+2.2f*sin(PI*sat((f-3139)/20)),.1f*(f-3139)-18*(1-smooth(3125,3138,f))};
 a.x+=3.84f;a.y-=.09;
 if(f>3159)a.y-=.058f*square(f-3159);
 push(a,rz(.11f*sin((f-3139)*PI/20))*rx(.13f*sin((f-3139)*.22f)));
 for(int j:{-1,1}){
   V nose(14,0,0),rear(-9,0,.64f*j),tip(-9,1.02f,10.f*j),keel(-9,-4,0);
   tri(nose,rear,tip,parchment);tri(nose,rear,keel,j>0?gold:dawn);
   rod(nose,tip,.12,dawn);rod(keel,nose,.13,warm);
   for(float u:{.17f,.25f,.33f}){
     V q=mix(rear,nose,u),r=mix(tip,nose,u);
     rod(q+V(0,.04,0),r+V(0,.04,0),.049,russet,6);
   }
 }
 pop();
}
void paper(float f,V p){
 for(int j=32;j<35;j++){
  V a=marks[j].p;
  float dt=f-marks[j].f,k=tail(dt/24,1,14,4);
  push(a-V(0,1,0),rz(k*.22f));
  for(int s:{-1,1}){
   box({s*4.f,-1,0},{8,1.82,11},parchment,rz(s*.084f));
   box({s*4.f,-2,0},{8.3,.28,11.5},j%2?plum:moss,rz(s*.084f));
   for(float r:{.17f,.89f})box({s*4.f,-1,r*5.7f},{8.06,.055,.12},gold,rz(s*.084f));
  }
  rod({0,-1.1,-5.91},{0,-1.1,5.9},1.03,nut,24);
  for(int s=0;s<4;s++){
   float u=smooth(8+s*2,26+s,dt);if(u<=0||u>=1)continue;
   push({0,.15,-.66},rz(PI*u));
   box({3.63,0,0},{7.2,.08,9.26},parchment);
   for(int j=0;j<7;j++)box({3.65,.07,-3.3f+j*.77f},{4.7f+.6f*sin(1.f*j),.055,.15},warm);
   pop();
  }
  pop();
 }
 // Barrel fans set a sequence of balancing feathers into motion.
 for(int j=0;j<3;j++){
  int n=35+j;V b=marks[n].p;V o=b-V(0,8,0);
  push(o,rz(.11f*(f-marks[n].f)+PI/2));
  for(int k=0;k<4;k++){
   push({},rz(k*PI/2));oval({3.63,0,0},{3.42,1.36,.32},j==1?jade:copper,rx(.21),18,10);
   rod({},{6.56,0,0},.094,gold,7);pop();
  }
  oval({},{1.48,1.48,1.2},sunny);
  ring({},7,.23,gold,rx(PI/2),50);
  pop();
  V tailpt=o-V(0,1,5.4);
  rod(o,tailpt,.58,copper);
  rod(tailpt,tailpt-V(0,28,0),.31,gold);
  for(int k=0;k<7;k++){
    float u=f-marks[n].f-k; if(u<0||u>25)continue;
    V pt=b+V(u*.14f+3.8f*cos(k),u*.53f,-3+1.3f*sin(k*5));
    push(pt,rz(u*.27+k));oval({},{1.52,.413,.12},k%2?parchment:dawn,R(),12,7);
    rod({-1.8,0,.14},{1.35,0,.14},.04,gold,6);
    pop();
  }
 }
}
void chandelier(V a,float f,float at){
 float d=f-at;
 push(a-V(0,1.3,0),rz(.146f*tail(d/24,1,11,1.84)));
 oval({},{5.5,.33,5.5},gold,R(),34,12);
 ring({},5.3,.38,copper,R(),44);
 for(int k=0;k<8;k++){
  V v=circ(k*PI/4);
  rod({},v*7.4f-V(0,1.64,0),.16,copper);
  oval(v*7.4f-V(0,2.64f,0),{.78,1.28,.78},bulb);
  cone(v*7.4f-V(0,3.77,0),v*7.4f-V(0,5.7,0),.55,.017,ice,8);
 }
 for(int s:{-1,1})rod({s*4.2f,0,-3.5},{s*3.f,39,-5.4},.108,gold,9);
 pop();
}
void hall(float f,V p){
 if(f<3099)airpost(f,p);else atlasHouse(f,p);
 if(f>=3010&&f<3174)for(int i=27;i<=29;i++)balloon(marks[i].p-V(0,1,0),7.6,f,i);
 if(f>=3090&&f<3185)aeroplane(f,p);
 if(f>=3139&&f<3352)paper(f,p);
 if(f>=3259){
  for(int i=38;i<=39;i++)chandelier(marks[i].p,f,marks[i].f);
  // A swinging picture frame is the last bridge into the parlour.
  V q{932,7.76,-1.7};
  push(q,rz(tail((f-3338)/24,.07,12,1.7)));
  box({0,-10,-1.1},{35,20,1.1},Mat(0x317273,WALL));
  box({0,-.51,0},{36,1.42,5.6},nut);
  box({0,-.23,2.73},{36,.37,.26},gold);
  StudioSet::trim(0,-10,.06,36,21,1.25,gold);
  StudioSet::sun(9,-6,.11,4,bulb);
  for(int i=0;i<5;i++)oval({-12.f+i*6,-18,1},{8,2.8f+2*sin(i*2.f),.16f},i%2?jade:moss);
  for(int k:{-1,1})rod({15.f*k,0,-.2},{0,20,-4},.14,gold);
  pop();
 }
}
void familiar(float f,V p){
 float t=f/24;
 house(0,t,p.x);
 if(f<3461){
  for(int i=0;i<5;i++){
   V a=arrival[i].p;
   push(a-V(0,1.92,0),rz(tail((f-arrival[i].f)/24,.31,15,3)));
   oval({},{6.7,1,4.3},i%2?moss:dawn,R(),26,10);
   for(int j:{-1,1}){
    rod({0,0,j*3.8f},{0,0,j*6.3f},.49,gold);
    rod({0,0,j*6.3f},{0,-29,j*6.3f},.25,nut,12);
   }
   for(int j=0;j<4;j++)rod({0,-7,0},{0,-13,j-1.6f},.16,gold);
   pop();
  }
 }
 if(f<3498){
   // A broad leaf outside the end of the table gives one last kick.
   push({25.3,2.4,1},rz(.14f-.43f*tail((f-3479)/24,1,14,3)));
   V prev(0,0,0);
   for(int i=0;i<12;i++){
    float u=i/11.f,w=2.58f*sin(PI*u);V b=V(6.4f-10*u,2*u*u,0);
    if(i>0){float w0=2.58f*sin(PI*(i-1)/11.f);
     for(int j:{-1,1})quad(prev,b,b+V(0,-.5,j*w),prev+V(0,-.5,j*w0),Mat(j<0?0x5f9355:0x84a64e));}
    if(i)rod(prev,b,.1,moss,7);prev=b;
   }
   rod({6.4,0,0},{7.7,-11,-1},.19,moss,8);
   pop();
 }
 if(p.x<83)table(t);
}
void draw(float f,V p){if(f<2880)clock(f,p);else if(f<3378)hall(f,p);else familiar(f,p);}
}

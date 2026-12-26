#pragma once
namespace Supper{
using namespace Machine;
Mat peach(0xed9d75,CERAMIC),cake(0xd28332),jam(0x903354),frost(0xffebc0,CERAMIC),mint(0x75a585,CERAMIC);
void syrup(float x,float y,float z,float r){
 for(int i=0;i<24;i++){
  V a=circ(i*PI/12);float h=.68f+.41f*sin(15*i);
  oval(V(x,y,z)+a*(r-.14f),{.59,h,.59},frost,R(),9,6);
 }
}
void flute(float f,Mark a,int j){
 V p=a.p-V(0,1,0);float h=2.46;
 Mat pipe=j%2?gold:steel;
 cone({p.x,-34.f,p.z},p-V(0,4,0),1.6,1.68,pipe,28);
 cone(p-V(0,4,0),p,1.68,h,pipe,32);
 ring(p,h,.204,gold,R(),32);
 rod(p-V(0,.32,0),p-V(0,.22,0),2.39,dark,32);
 for(int k=0;k<4;k++)ring(p-V(0,5.f+5*k,0),1.68,.12,gold);
 for(int k=0;k<12;k++){
  float u=lerpTime(a.f+k*.83f,a.f+19+k*.83f,f);
  if(u<=0||u>=1)continue;
  V v=p+V((1.92f+u*3)*cos(k*2.4f+u*2),u*13-3*u*u,-2+1.7f*sin(4*k));
  box(v,{.51,.97,.07},k%3?sunny:frost,rz(k+u*10)*ry(7*u+k));
 }
}
void draw(float f,V p){
 float t=f/24;
 if(f<845){house(1,t,p.x);kitchen(t);drawer(t);plates(t);}
 else{
  push({140,0,0});StudioSet::shell();pop();
  for(int i=0;i<14;i++){
   float x=118+32*i;
   if(abs(x-p.x)>74)continue;
   if(i%2)StudioSet::windowSet(x,13,23,50,t,i<4?0x274749:0x8c3d48);
   else if(i<5){StudioSet::drawers(x,2,-29,32,37,18,3,3,jade,warm);
    StudioSet::crocks(x-6,2,-29,7,3,0x4da4a1);StudioSet::crocks(x+3,2,-29,10,4,0xe5b981);
   }else for(int j=0;j<9;j++){
     float y=9+13*cos(i*1.6f+j*.45f);
     rod({x-14+j*3.4f,-34,-25},{x-14+j*3.4f,y,-25},1.54,j%3?steel:gold,18);
     for(float k:{-8.f,-5.f,-1.f})ring({x-14+j*3.4f,y+k,-25},1.56,.14,nut);
   }
  }
  if(f<867)plates(t);
 }
 if(f>=680&&f<843){
  push({60.94f,-5.21f,2.76f},rz(tail(t-714/24.f,-.32f,20,5)));
  rod({-2.51,-.42,0},{4,-.42,0},.21,steel);
  oval({0,-.32,0},{1.72,.28,.77},steel);
  rod({0,-3.6,0},{0,-.55,0},.23,gold);
  pop();
 }
 if(f>815&&f<951){
  // A cake stand collapses in sequence. Icing and airborne cherries lag the plates.
  for(int i=0;i<4;i++){
   Mark a=food[10+i];V v=a.p;v.z=0;
   if(abs(v.x-p.x)>56)continue;
   float dt=(f-a.f)/24.f,k=tail(dt,1,16,3),r=i==3?9.6:5.2;
   float x=v.x+(i==3?5:0),top=v.y-1;
   post(x,top-6,0,.84);
   push({x,top,0},rz((i==3?.043f:-.14f)*k));
   push({0,-6,0});china(r+1.2,mint);pop();
   for(int j=0;j<4;j++){
    rod({0,-5.62f+1.35f*j,0},{0,-4.48f+1.35f*j,0},r,cake,36);
    rod({0,-4.48f+1.35f*j,0},{0,-4.21f+1.35f*j,0},r+.09,j%2?frost:jam,36);
   }
   rod({0,-.26,0},{0,0,0},r+.19,frost,38);
   syrup(0,-.44,0,r+.14);
   for(int j=0;j<5;j++){
    float u=lerpTime(.025f*j,.025f*j+.82f,dt);
    V b((j-2)*1.45f-u*(1+j),.74f+arc(u)*(2.f+j*.43f),-3.6+.24*cos(3*j)-u);
    oval(b,{.73,.81,.72},jam,R(),14,8);
    rod(b+V(0,.54,0),b+V(.38,1.82,0),.051,0x49632f,6);
   }
   pop();
  }
  push({184,-3.16,0},rz(tail(t-908/24.f,.18,16,5)));
  oval({0,-4,0},{6.9,4.8,6.9},jade,R(),42,23);
  rod({0,.11,0},{0,.48,0},4,mint,44);ring({0,.5,0},4,.16,gold);
  oval({0,.62,0},{1.15,.54,1.15},gold);
  cone({3,-4,-2},{7.8,2.2,-2.7},2,1.21,jade,27);
  ring({-5.32,-3,-2},4,.57,gold,rx(PI/2));
  for(int k=0;k<6;k++){float u=sat((f-908-k)/13);if(u>0&&u<1)ring({7.8f-u,2.4f+9*u,-2.7},u*1.77f+.15,.065f,frost);}
  pop();
  box({195,-12,-1},{44,1,22},nut);
  push({206,-5,0});
  for(int k=0;k<5;k++){float y=-5+1.02*k;oval({0,y,0},{10-k*.21f,.83,5.5},cake);ring({0,y-.22f,0},5.28f,.13,peach);}
  box({0,-.15f,0},{17,.42,9},Mat(0xe5a952));
  for(int i=0;i<3;i++)box({-2.f+4*i,.25,-3},{2.49,.69,1.58},0xffef7a,ry(.2*i));
  pop();
 }
 if(f>902&&f<998){
  float u=tail(t-944/24.f,.36,12,3);
  push({225,-10,0},rz(u));box({0,.55,0},{10,.96,8},jade);
  for(int j:{-1,1})rod({j*4.4f,.5,-4},{j*4.4f,.5,4},.6,gold);pop();
  for(int j=0;j<7;j++)ring({225,-16.f+j+u*j*.43f,0},3,.29,steel);
  gear({225,-15,-6},6,-t,gold);
 }
 if(f>=915&&f<1160)for(int i=19;i<=26;i++){
  Mark a=food[i]; if(abs(p.x-a.p.x)<52)flute(f,a,i);
 }
 if(f>=1006&&f<1151){
  // The loose key fronts curl away into space.
  for(int i=0;i<33;i++){
   float x=339+1.95f*i;if(abs(p.x-x)>45)continue;
   float y= i<8?-4-.25*i:i<14?-6-.13*(i-8):i<21?-6.78+.23*(i-14):-5.17-.36*(i-21);
   for(int k=27;k<32;k++)if(abs(food[k].p.x-x)<4)y=food[k].p.y-1;
   float dt=(f-1043-(x-344)/1.15f)/24;
   push({x,y,-7},rx(.1f*tail(dt,1,25,4)));
   box({0,-.71,5.6},{1.88,1.36,13.3},frost);
   if(i%7!=2&&i%7!=6)box({.91,.44,2},{.87,1.16,5.44},black);
   pop();
   if(i%4==0){
    float a=.9f*smooth(-.18,.075,dt)*(1-smooth(.135,.55,dt));
    push({x,4,-11},rx(a));
    rod({0,0,0},{0,3,9},.21,gold);
    rod({-1.3,3,9},{1.3,3,9},1.06,felt);
    for(float j:{-1.16f,1.16f})ring({j,3,9},1.06,.115,sunny,rz(PI/2));pop();
   }
  }
 }
 if(f>=1070){
  for(int i=0;i<6;i++){
   float z=-5+i*1.6f;
   rod({410,-7.34,z},{470,-.24,z},.111,gold,8);
  }
  for(int i=0;i<2;i++){
   Mark a=food[32+i];push(a.p-V(0,1,0));
   rod({0,-8,0},{},4,nut,36);ring({},4,.27,gold);rod({0,-.2,0},{},3.96,cream,36);pop();
  }
  for(int j=0;j<16;j++){
   float x=438+j*2.12;
   box({x,-.56f+tail((f-1132-j*2)/24.f,-.53,24,5),0},{1.93,1,10-j*.23f},j%2?jade:gold);
  }
  for(int j=0;j<3;j++){
   Mark a=food[37+j];
   push(a.p-V(0,1,0),rz(tail((f-a.f)/24.f,-.21f,15,4)));
   box({0,-1,0},{8,1.95,7},nut);box({0,-.94,0},{8.2,1.43,7.2},cream);
   for(int i:{-1,1})box({0,-1.f+i*.79f,0},{8.47,.23,7.46},j==1?jam:jade);
   for(int k=0;k<6;k++){
    float u=sat((f-a.f-k)/18);if(u>0&&u<1)box({-u*5,1+arc(u)*6,-2.25f-k*.27f},{6,.06,4},cream,rz(-u*5-k*.1));
   }
   pop();
  }
 }
}
}

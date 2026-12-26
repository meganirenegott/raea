#pragma once
// At the plucked break the striking clock becomes a twelve-stop pin table.
// Gate 5 withdraws for the entry. Gate 4 retracts on the last offbeat.
namespace ClockRace {
constexpr V center(268.55f,2.65f,0);
struct Knock{int frame,hour;};
constexpr Knock score[]={
 {2426,-1},{2446,11},{2456,1},{2476,8},{2485,10},{2505,4},
 {2515,2},{2525,0},{2535,10},{2545,8},{2550,9},{2554,10},
 {2559,11},{2564,0},{2569,1},{2574,2},{2584,4},{2604,10},
 {2614,8},{2634,1},{2644,3},{2663,9},{2673,11},{2693,5},
 {2703,3},{2723,9},{2742,3},{2752,5},{2757,6},{2762,7},
 {2766,8},{2771,9},{2776,10},{2781,11},{2786,0},{2791,1},
 {2795,2},{2800,3},{2805,4},{2810,3},{2820,-2}};
inline V spoke(int h){float a=h*PI/6;return {sin(a),cos(a),0};}
inline V contact(int h){
 if(h==-1)return {276,bed(276),0};
 if(h==-2)return {282.6,bed(282.6),0};
 return center+spoke(h)*12.65f;
}
inline float slide(float t,int h){
 float f=t*24;
 return smooth(h==5?2433:2425,h==5?2439:2430,f)*(1-smooth(h==4?2805:2810,h==4?2809:2815,f));
}
inline float since(float t,int h){
 float f=t*24,age=1000;
 for(auto k:score)if(k.hour==h&&f>=k.frame-.001f)age=max(0.f,f-k.frame);
 return age;
}
}
inline V arcade(float t){
 using namespace ClockRace;
 float f=t*24;
 Knock a=score[0];
 for(auto b:score){
  if(b.frame==a.frame)continue;
  if(b.frame>=f){
   float s=lerpTime(a.frame,b.frame,f),dt=(b.frame-a.frame)/24.f;
   return fly(s,contact(a.hour),contact(b.hour),2.75f*dt*dt);
  }
  a=b;
 }
 return contact(-2);
}
inline float arcadeSquash(float t){
 float s=1;
 for(auto k:ClockRace::score){
  float f=t*24-k.frame;
  if(f<-.99f||f>3.6f||k.hour==-2)continue;
  float u= k.hour==-1?.23f:.106f*cos(k.hour*PI/3);
  s-=u*(smooth(-1,0,f)*(1-smooth(0,1.62f,f))-.33f*arc(lerpTime(1.55f,3.6f,f)));
 }
 return s;
}
inline Shot arcadeShot(float t,V p){
 using namespace ClockRace;
 float f=t*24;
 auto r=[&](float a,float b){return smooth(a,b,f);};
 V drift=p-center;
 if(f<2456){
  float u=r(2426,2456);
  return {center+V(11-15*u,-6+10*u,21+6*u)+drift*.39f,center+drift*.66f+V(0,1.8f-3.1f*u,0),44,-.086f+.134f*u};
 }
 if(f<2505){
  float u=r(2456,2505);
  return {center+V(-10+19*u,8-7*u,39),center+drift*.32f,42,.116f-.21f*u};
 }
 if(f<2584){
  float u=r(2505,2574);
  return {center+V(5-11*u,-4+11*u,24-5*u)+drift*.41f,center+drift*.725f,40,.078f*sin(2*PI*u)};
 }
 if(f<2644){
  float u=r(2584,2644);
  return {center+V(10-17*u,1+8*u,39-6*u),center+drift*.28f,44,-.084f*u};
 }
 if(f<2703){
  float u=r(2644,2703);
  return {center+V(-8+15*u,5-14*u,23)+drift*.325f,center+drift*.72f,40,-.071f+.164f*u};
 }
 // Let the ball start one final lap, then reveal the tall descending press.
 float u=r(2703,2763),v=r(2771,2825);
 return {center+V(6+8*u+4*v,3-6*u,35+10*u-11*v),
         center+drift*(.38f-.25f*u+.32f*v)+V(9*u+2*v,-2*u-1*v,0),44+.04f*u,.06f*(1-u)};
}

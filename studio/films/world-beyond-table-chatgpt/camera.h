#pragma once
#include "film.h"
Shot shot(float t,V p){
 auto u=[&](float a,float b){return smooth(a,b,t);};
 auto move=[](Shot a, Shot b, float s){return Shot{mix(a.eye,b.eye,s),mix(a.aim,b.aim,s),mix(a.fov,b.fov,s),mix(a.roll,b.roll,s)};};
 auto follow=[&](V eye,V aim,float fov,float roll=0.f){return Shot{p+eye,p+aim,fov,roll};};
 if(t<NOTICE)return move({{4.15f,1.57f,4.23f},{-.44f,1.44f,-.31f},33},{{9,1.7,9.3},{-4,3.2,-1.8},33},u(.06,NOTICE));
 if(t<FEINT)return move({{9,1.7,9.3},{-4,3.2,-1.8},33},{{6.85,1.94,9.3},{-3.72,3.08,-1.7},34},u(NOTICE,FEINT+.35));
 if(t<LOAD)return move({{2,2.67,13.5},{-4,2.92,-1.9},34},{{3.8,2.75,14.4},{-4.4,3.1,-1.8},34},u(FEINT,LOAD+.1));
 if(t<PAW+.18f)return move({{.4,5.51,19.27},{-7.47,3,-2.25},35},{{2,2.2,11},{-2,2.5,-.9},38},u(12.88,PAW+.25f));
 if(t<TEA)return follow({2.6,1.13,10.4},{-1,.1,-.4},39,-.074*arc(lerpTime(PAW,TEA,t)));
 if(t<PIN)return follow({-4,4.6,11},{2,-.65,0},41,.04);
 if(t<CHINA)return {{27+9*u(PIN,CHINA),4+4*u(PIN,CHINA),19.6},{p.x+.68f,2.65f,.1},40,.08f-.15f*u(PIN,CHINA)};
 if(t<22.5f)return follow({6,1.65,9.3},{1,.1,0},34);
 if(t<LEVER+.26f){
  float a=u(22.5,GLANCE),b=u(GLANCE,SPOON+.48f),c=u(SPOON+.32f,TIP),d=u(TIP,LEVER+.18f);
  Shot s=follow({-6.5,3.52,9.12},{1.4,.68,0},37);
  s=move(s,{{61,6,14},{57,.5,-.8},39},a);
  s=move(s,{{73.6,5.5,17},{61.7,-1.66,-1},39},b);
  s=move(s,{{69.3,3.1,16.8},{62.47,-1.66,-1},41},c);
  return move(s,{{62.5,1.92,14.76},{62.41,-3.04,-1.1},40},d);
 }
 if(t<PLATE)return follow({4,4+4*u(LEVER,PLATE),15},{1,-.9,0},43,.126*arc(lerpTime(LEVER,PLATE,t)));
 if(t<PLATE3)return follow({-3+7*u(PLATE,PLATE3),6,13},{1.95,-1,0},41,-.06);
 if(t<KEYS)return follow({4.85,2.8,14},{2.37,-1,0},43);
 if(t<HAMMER)return follow({-5,3.1,10.7},{1.7,1,0},43);
 if(t<CHORD)return follow({5-9*u(HAMMER,CHORD),2.41,12.2},{1.2,2.33,-1},43);
 if(t<TRIP)return follow({-6,10-5*u(CHORD,TRIP),11},{1.1,.13,0},39);
 if(t<EJECT)return {{153,-5,12},{150.62,-8.6,0},40};
 if(t<BELL)return {{158+3*u(EJECT,BELL),2.7,23},{p.x+1.3f,-1,0},47,-.05f};
 if(t<DRAIN+.49f){
  float a=u(BELL,DRAIN),b=u(VORTEX,DRAIN);
  return {{171-6+7*a,7+11*a,13-12*a},{p.x*.47f+171*.53f,p.y,p.z*.47f},41-15*b,.21f*sin(a*PI*2)};
 }
 if(t<BRIDGE)return follow({1,-5+8*u(DRAIN,BRIDGE),11},{.49,-.57f,0},41);
 if(t<RUN)return follow({5.9,3.3,9.8},{-.77,.08,0},39,.06);
 if(t>=86&&t<LOOP)return {{226.65,-16,.16},p,46,.077};
 if(t<86)return follow({-6.5f+12.5f*u(RUN,LOOP),10.2f-3.2f*u(RUN,LOOP),13},{1.91,-1.3,0},43,-.085);
 if(t<OUT){
  float a=lerpTime(LOOP,OUT,t),s=arc(a);
  return {{223+14*a,-9+7*s,23+10*s},{mix(p.x,228,.53),mix(p.y,-11,.46),p.z},45,.21f*sin(a*PI*2)};
 }
 if(t<CHIME)return follow({-4,4.54,14.75},{2.16,2.16,-1},43);
 if(t<REST)return follow({-3,7,17},{1.16,-1.35,0},43,-.11);
 if(t<FALSE)return move(follow({4,3,10},{.3,0,0},37),follow({3,1.3,7.1},{.1,.1,0},33),u(REST,FALSE));
 if(t<HIT+.19f)return move(follow({3,1.3,7.1},{.1,.1,0},33),{{290,-.9,32},{289,-6.91,0},48},u(FALSE,FALL+.11));
 if(t<CABLE)return follow({7.2,1.71,21},{-2,-2,0},44,-.18f*arc(lerpTime(HIT,CABLE,t)));
 if(t<123.95f)return follow({-10,3.4,12},{.64,.4,0},45,.09*sin(t*2.f));
 if(t<REPRISE)return follow({8.21,12,13.11},{-2,-1,0},46,.103*sin(t*1.7f));
 if(t<LAND)return {{30-6*u(REPRISE,LAND),11,24},{p.x-1.2f,p.y*.65f+3,0},46,.061};
 if(t<AGAIN)return follow({2,3,14},{-1.62,-.79f,0},40,-.052);
 if(t<QUIET)return follow({4.8,1.9,11},{-1.84,.73,-1},37);
 return move({{4.3,2.1,12},{-2.1,2.4,-1.59},29},{{3,2,12},{-3,2.65,-2},26},u(QUIET,BASS+.8));
}

#pragma once
#include "film.h"
Shot shot(float t,V p){
 auto u=[&](float a,float b){return smooth(a,b,t);};
 auto move=[](Shot a, Shot b, float s){return Shot{mix(a.eye,b.eye,s),mix(a.aim,b.aim,s),mix(a.fov,b.fov,s),mix(a.roll,b.roll,s)};};
 auto follow=[&](V eye,V aim,float fov,float roll=0.f){return Shot{p+eye,p+aim,fov,roll};};
 if(t<328/24.f)return openingShot(t,p);
 float f=t*24;
 auto fixed=[&](V c,V v,float q,float deg,float roll=0.f){V a=mix(c,p,q);return Shot{a+v,a,deg,roll};};
 if(f<345)return fixed({15,1,0},{-3,3,12},.71,42,-.055f);
 if(f<375)return fixed({40,1,.8},{4,6,15},.73,39,.054);
 if(f<444)return fixed({44,1,2},{6-10*u(375/24.f,444/24.f),14,11},.48,40,-.06f);
 if(f<484)return fixed({44,1,1},{-4,6,14},.72,42,.041);
 if(f<544)return fixed({45,1,2},{-3,14,8},.48,46,.03);
 if(f<604)return fixed({45,1,2},{7,6.8,11},.68,42,.066);
 if(f<644)return fixed({45,1,2},{-4,11,10},.57,45,-.06);
 if(f<684)return fixed({45,1,2},{2,6,11},.73,43,.04);
 if(f<694)return fixed({61,-2,1},{5,7,14},.54,42);
 if(f<754)return {{66+3*sin((f-694)*.04f),4,4.5},{66,-5.2,0},43,-.16f+.32f*u(694/24.f,754/24.f)};
 if(f<808)return move({{71.4,4.4,16.8},{62.5,-1.78,-.84},43},{{64,1.36,16},{62,-2.26,-1},43},u(754/24.f,808/24.f));
 if(f<848)return fixed({88,0,0},{-5,7,16},.70,44,.072);
 if(f<904)return fixed({90,-1,0},{6,13,10},.49,41,-.087);
 if(f<954)return fixed({90,0,0},{-3,4,13},.71,41,.03);
 if(f<1004)return fixed({90,-1,0},{-9,10.5,12.7},.59,43,-.081);
 if(f<1043)return fixed({95,-3,0},{5,4,13},.69,43,.073);
 if(t<EJECT)return keysShot(t,p);
 if(f<1497)return fixed({157,-1,0},{5,4.7,20},.58,43,-.10);
 if(f<1787){
  float a=smooth(1497,1784,f),b=smooth(1600,1784,f);
  V c=V(171,p.y,0);
  if(f<1556)return {{166,16,10},mix(c,p,.42),43,-.1f+.20f*a};
  if(f<1635)return {V(173,10,6)+V(0,0,0),mix(c,p,.58),43,.17f*sin(2*PI*a)};
  if(f<1705)return {V(172,15,1.86),mix(c,p,.19),39,-.08f};
  return {V(168+2*b,11-6*b,2.4),mix(c,p,.53),38,.24f*sin(2*PI*a)};
 }
 if(f<1797)return follow({1,-2,11},{.06,-.13,0},39);
 if(f<1833)return fixed({175,-14,12},{15,3.8,5},.82,41,.105);
 if(f<1871)return fixed({174,-13,40},{-12,6,4},.87,42,-.08);
 if(f<1951)return fixed({206,-12.5,44},{-5,9,12},.87,43,.082);
 if(f<2011)return fixed({206,-16,26},{4,16,7},.83,45,-.096);
 if(f<2052)return fixed({206,-17,14},{1,12.6,14},.77,42,.073);
 if(f<2096)return fixed({199,-19,1},{8,7.6,6.6},.83,47,-.033);
 if(f<2110)return {p+V(-6.4,5.9,9.7),p+V(1.5f,0,0),43,.074};
 if(t<OUT){
  float a=lerpTime(LOOP,OUT,t),s=arc(a);
  V c=V(228,-11,2.5f);
  if(f<2160)return {V(224+12*a,-9,25),mix(c,p,.54),41,.061f};
  if(f<2219)return fixed(c,{5,3,18},.68,39,-.19f*sin(6*PI*a));
  return {V(235-8*a,-5,27),mix(c,p,.56),42,.085f*sin(6*PI*a)};
 }
 if(f<2308)return fixed({243,-20,5},{-3,4.1,13.3},.69,44,.044);
 if(f<2347)return fixed({247,-19,5},{4,5,14.4},.65,44,-.035);
 if(f<2377)return fixed({262,-14,7},{2,1.3,16},.66,44,.074);
 if(f<2426)return fixed({265,-11,6},{2,1,20},.65,41,-.054);
 if(t<HIT+.19f)return arcadeShot(t,p);
 if(f<2850)return fixed({280,7,9},{9,4,20},.78,44,-.15);
 if(t<CABLE)return fixed({257,22,13},{-8,10,19},.78,43,.165f*arc(lerpTime(2850,2900,f)));
 if(t<123.95f)return follow({-10,3.4,12},{.64,.4,0},45,.09*sin(t*2.f));
 if(t<REPRISE)return follow({8.21,12,13.11},{-2,-1,0},46,.103*sin(t*1.7f));
 if(f<3119)return fixed({32,11,2},{-6.8,10.5,3.75},.86,46,-.11f);
 if(f<3139)return fixed({24,4,5},{3,7,15},.64,40,.057);
 if(f<3179)return fixed({0,1,5},{4,6,14},.74,43,.031);
 if(f<3219)return fixed({0,1,5},{-3,7,16},.67,43,-.048);
 if(f<3299)return fixed({0,1,4},{4,21,12},.33,44,.052f*sin((f-3219)*.053f));
 if(f<3338)return fixed({0,1,5},{4,5.2,11},.79,43,.061);
 if(f<3378)return fixed({0,1,5},{-4,6,14},.70,43,-.042);
 if(f<3419)return fixed({0,1,5},{1,8,13},.77,40,.037);
 if(f<3459)return fixed({0,1,4},{-3,6,12},.76,43,-.033f);
 if(f<3524)return fixed({5,1,0},{4,8,11},.4,41,.035);
 return move({{7,3.3,14},{1.5,2,-1},34},{{3,2,12},{-3,2.65,-2},26},u(KICK,148.55));
}

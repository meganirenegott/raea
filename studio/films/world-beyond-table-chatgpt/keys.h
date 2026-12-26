#pragma once
// Positions lie on the score in source frame units. Heights above the
// keybed vary with the square of time of flight, with a few stronger kicks.
namespace treble {
struct Beat { int frame; float x,z,lift; };
constexpr Beat score[]={
 {1043,113,0,2.6},{1053,125,1.5,1.15},{1063,137,2.5,.95},{1073,147,.6,.89},
 {1083,131,.9,1.5},{1093,115,.6,1.38},{1103,125,.85,1.05},{1112,135,1,.77},{1122,147,.6,1.65},
 {1132,137,1.5,4.4},{1152,115,.6,1.3},{1162,131,2.5,1.1},{1172,147,.6,.73},
 {1182,137,.2,1.7},{1192,127,.3,.94},{1202,115,.6,4.85},{1221,137,3,1.1},
 {1231,147,.6,1.72},{1241,131,.22,1.28},{1251,115,.6,1.12},{1261,125,1.34,.96},
 {1271,137,2.01,.76},{1281,147,.6,2.97},{1296,131,1.95,2.33},{1310,115,.6,.9},
 {1320,127,1.6,2.39},{1335,147,.6,.44},{1340,141,1.4,.36},{1345,135,2,.4},
 {1350,129,2.16,.35},{1355,121,1.6,.39},{1360,115,.6,1.61},{1369,125,.87,1.51},
 {1379,137,1.42,1.3},{1389,147,.6,1.02},{1399,137,2.56,.93},{1409,125,2.8,.8},
 {1418,115,.6,.7},{1428,125,.35,.56},{1438,135,.73,1.3},{1448,145,.82,.47},
 {1453,148,1.1,.32},{1457,151,.6,.34},{1462,145,1.5,.33},
 {1467,139,.6,1.57},{1477,151.16,0,0}};
float drop(float f) {
 return -.48f*smooth(1457,1459,f)*(1-smooth(1460,1464,f))-.38f*smooth(1465,1472,f)*(1-smooth(1474,1477,f));
}
float floor(float f) {
 return f<1447 ? 0.f : f<1477 ? drop(f) : tail((f-1477)/24,.52,20,3.1);
}
}
V keyboard(float t){
 float f=t*24;
 const auto *a=treble::score;
 while((a+1)->frame<f && (a+1)->frame<1477)++a;
 auto b=a+1;
 float u=lerpTime(a->frame,b->frame,f);
 return {mix(a->x,b->x,u),-7+arc(u)*a->lift,mix(a->z,b->z,u)};
}
float keySquash(float t){
 float f=t*24;
 for(auto k:treble::score){
  float d=f-k.frame;
  if(d>=-.01f&&d<3.f)return 1-(k.lift<.5f?.085f:.17f)*(1-smooth(0,1,d))+.072f*arc(lerpTime(.55f,3,d));
 }
 return 1;
}
Shot keysShot(float t,V p){
 float f=t*24; auto u=[&](int a,int b){return smooth(a,b,f);};
 auto side=[&](float x,float lead,float z,float y,float roll,float alt=0.f){
   return Shot{{x+lead,y,z},{x,-5.5f+alt,1.4f},41,roll};
 };
 auto chase=[&](float lead,float z,float y,float roll,float offset=0.f,float scale=.79f){
   // Round the camera reversal across three frames while the ball snaps back.
   float cx=.36f*p.x;
   for(int i:{-1,1})cx+=.23f*keyboard(t+i/24.f).x+.09f*keyboard(t+i/8.f).x;
   return side(mix(131,cx,scale),lead,z,y,roll,offset);
 };
 if(f<1083)return chase(-6,14,-1.72,.063,.34);
 if(f<1132)return chase(6,14,2,-.043,.37,.73);
 if(f<1182)return chase(3,15,7.5,.051,.92,.69);
 if(f<1211)return chase(-4,13.5,-3,.065,.4);
 if(f<1251)return chase(-3,12,9,.03,1.06,.7);
 if(f<1296)return chase(-5,14,-2,-.068,.3);
 if(f<1340)return chase(4,11,12,.04,.52,.64);
 if(f<1379)return chase(1,13,-1.7,-.026,.01);
 if(f<1428)return chase(-6,13.8,-2,-.045,.19);
 if(f<1448)return chase(6,15,5,.07,.2);
 float a=u(1448,1477);
 return {{151-5*a,-1-2*a,15.9f},{145.5,-6.1,.86},40,.047f-.09f*a};
}

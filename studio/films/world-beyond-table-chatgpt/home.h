#pragma once
// Descending brass coil, two turns in eight beats.
V curl(float u){
 float a=u*(4.5f*PI);
 return {32.6f+6.4f*cos(a),16.3f-10*u,1.8f+6.4f*sin(a)};
}
// A low brass hoop runs along the apron. The latch opens on the reprise.
constexpr float railR=4.25f, railZ=5.06f,leftX=-15,rightX=15;
float trackLength(){return 60+2*PI*railR;}
V homeLane(float s){
 float half=PI*railR;
 if(s<half){float a=s/railR;return {rightX+railR*sin(a),1,railZ-railR*cos(a)};}
 s-=half;
 if(s<30)return {rightX-s,1,railZ+railR};
 s-=30;
 if(s<half){float a=s/railR;return {leftX-railR*sin(a),1,railZ+railR*cos(a)};}
 s-=half;
 return {leftX+s,1,railZ-railR};
}
V home(float f){
 if(f<3119)return curl(lerpTime(3059,3119,f));
 if(f<3139)return fly(lerpTime(3119,3139,f),curl(1),homeLane(0),2.58f);
 if(f<3378){
  float u=lerpTime(3139,3378,f);
  // Stay in phase with the returning bass. The length of one lap is eight beats.
  float d=trackLength()*(3*u+.175f*u);
  return homeLane(fmodf(d,trackLength()));
 }
 float off=.175f*trackLength();
 V exit=homeLane(off);
 // One final lap is progressively shorter as a stop-pin rises under the rail.
 if(f<3449)return homeLane(off+lerpTime(3378,3449,f)*(trackLength()-off));
 if(f<3459)return fly(lerpTime(3449,3459,f),homeLane(0),V(5,1,3.55),.92f);
 if(f<3524){
  float u=lerpTime(3459,3524,f),r=3.85f-2.15f*u;
  float a=PI*.5f+PI*2*2.75f*u;
  return {5+r*cos(a),1+.57f*abs(sin(PI*5*u))*(1-u),-.3f+r*sin(a)};
 }
 if(f<3534)return fly(lerpTime(3524,3534,f),V(6.7,1,-.3),V(2.35,1,.18),.52f);
 float u=lerpTime(3534,3573,f);
 return {2.35f*square(1-u),1+.16f*abs(sin(PI*2*u))*square(1-u),.18f*(1-u)+.118f*sin(PI*2*u)};
}

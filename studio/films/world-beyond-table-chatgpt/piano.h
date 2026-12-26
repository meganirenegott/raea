#pragma once
void piano(float t,V p){
 float f=t*24;
 box({131,-16,-.4},{43,8,11.8},nut);
 box({131,-12.5,-.4},{43,2,11.96},black);
 box({131,-8,-5.72},{43,19,1.5},nut);
 box({131,1.53,-5.34},{43,.38,2.4},warm);
 box({131,-13.1,5.68},{42.98,.27,.31},gold);
 for(float x:{112.f,148.f})for(float z:{-4.f,4.f})post(x,-16,z,1.23);
 for(int i=0;i<19;i++){
  float x=113+2*i,off=0;
  for(auto hit:treble::score)if(hit.x==x&&f>=hit.frame&&f<hit.frame+14)
      off+=tail((f-hit.frame)/24,-.48f,18,6);
  box({x,-8.61f+off,.3},{1.95,1.22,10.5},cream);
  box({x,-8.9f+off,5.56f},{1.935,.085,.05},gold);
  if(i%7!=2&&i%7!=6&&i!=18)box({x+1,-7.59,-3.4},{1,1.21,3.0},dark);
  rod({x,-6.84f,-4.62f},{x,.35,-4.62},.068,sunny,7);
  oval({x,-2.18f+off*7,-4.62f},{.38,.72,.35},gold,R(),12,7);
  ring({x,-2.18f+off*7,-4.62f},.37,.054,sunny,R(),14,6);
 }
 // Narrow drum faces on the two outer hammers push the ball back into play.
 for(int dir:{-1,1,-2,2}){
  float x=dir==-2?137.1f:dir==2?152.91f:131+dir*17.901f;
  float a=1.24;
  for(auto b:treble::score)if((dir==1&&b.x==147)||(dir==-1&&b.x==115)||(dir==2&&b.frame==1457)||(dir==-2&&b.frame==1467)){
   float d=f-b.frame;
   a-=1.24f*smooth(-8,0,d)*(1-smooth(1,10,d));
  }
  push({x,-6.79f,-4.6f},rx(-a));
  rod({0,0,-.9},{0,0,5.2},.199f,gold);
  rod({-.65,0,5.2},{.65,0,5.2},.69,nut,24);
  rod({-.81,0,5.2},{.81,0,5.2},1.03,Mat(0x80a193,FABRIC),24);
  rod({-.82,0,5.2},{.82,0,5.2},.4,sunny,18);
  ring({0,0,5.2},1.04,.115,sunny,rz(PI/2),24);
  pop();
 }
 // The other beaters stay mounted throughout, chasing the ball by four frames.
 for(int i:{125,127,131,135}){
  float x=i;
  float a=1.22f;
  for(int strike:{1053,1103,1162,1192,1241,1261,1296,1320,1345,1428}){
   if(abs(keyboard(strike/24.f).x-x)>.01f)continue;
   float delta=f-strike;
   a-=1.16f*smooth(0,4,delta)*(1-smooth(5,10,delta));
  }
  float m=1.f;
  push({x,-6.56f,-4.6f},rx(-a));
  rod({0,0,0},{0,0,5.5f*m},.14,gold);
  rod({-.61,0,5.5f*m},{.61,0,5.5f*m},.88,Mat(0x80a193,FABRIC),24);
  rod({-.63,0,5.5f*m},{.63,0,5.5f*m},.39,sunny,14);
  pop();
 }
 float dip=treble::floor(f);
 box({151,-8.55f+dip,.35},{3.58,1.1,10.65},jade);
 for(int j=0;j<9;j++)ring({151,-9+dip-j*(.34f+.125f*dip),.1f},1,.128,sunny,R(),18,6);
 float ratchet=0;
 for(int i:{1448,1453,1457,1462,1467})ratchet+=smooth(i-2,i,f);
 gear({151,-5.15f,-4.16},2.1f,-.306f*ratchet-(t-EJECT)*smooth(EJECT,EJECT+1,t),gold);
}

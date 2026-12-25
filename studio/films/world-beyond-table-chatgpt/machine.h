#pragma once
namespace Machine{
void piano(float t,V p){
 box({131,-16,-.4},{43,8,11.8},nut);
 box({131,-12.5,-.4},{43,2,11.96},black);
 box({131,-8,-5.72},{43,19,1.5},nut);
 box({131,1.53,-5.34},{43,.38,2.4},warm);
 box({131,-13.1,5.68},{42.98,.27,.31},gold);
 for(float x:{112.f,148.f})for(float z:{-4.f,4.f})post(x,-16,z,1.23);
 for(int i=0;i<19;i++){
  float x=113+2*i;
  float off=-.17f*sat(1-abs(p.x-x));
  if(t>KEYS&&t<TRIP)off+=tail(.25f*(p.x-x)-.26f,.11f,15,3.1f);
  box({x,-8.62f+off,.3},{1.95,1.22,10.5},cream);
  if(i%7!=2&&i%7!=6&&i!=18)box({x+1,-7.59,-3.4},{1,1.21,3.0},dark);
  rod({x,-6.84f,-4.62f},{x,.35,-4.62},.068,sunny,7);
  oval({x,-2.18f+off*2,-4.62f},{.38,.72,.35},gold,R(),12,7);
 }
 int j=0;
 for(float beat:{HAMMER,HAMMER2,CHORD,WIND}){
  float x=path(beat).x-2.22f;
  float a=.04f+1.08f*(1-smooth(beat-.78f,beat,t))+smooth(beat+.27f,beat+2,t)*.88f+tail(t-beat,.18f,16,2);
  push({x,-6.39f,-4.6f},rx(-a));
  rod({0,0,-.9},{0,0,5},.199f,gold);
  rod({-.65,0,4.67},{.65,0,4.67},.69,nut,24);
  rod({-.81,0,4.67},{.81,0,4.67},.93,Mat(0x80a193,FABRIC),24);
  rod({-.83,0,4.67},{.83,0,4.67},.4,sunny,18);
  pop();j++;
 }
 float dip= t<TRIP?0:t<EJECT?p.y+7:tail(t-EJECT,.52,20,3.1);
 box({151,-8.55f+dip,.35},{3.58,1.1,10.65},jade);
 for(int j=0;j<9;j++)ring({151,-9+dip-j*(.34f+.125f*dip),.1f},1,.128,sunny,R(),18,6);
 gear({151,-5.15f,-4.16},2.1f,-.306f*floorf(5*lerpTime(TRIP+.19,EJECT-.35,t))-(t-EJECT)*smooth(EJECT,EJECT+1,t),gold);
}
void bell(float t){
 // Flared brass mouth and rolled rim of the phonograph.
 push({171,0,0});
 auto point=[](float r,float a){return circ(a)*r+V(0,hornY(r),0);};
 auto norm=[](float r,float a){return unit(V(0,1,0)-circ(a)*(.26367f*(r-1.35f)));};
 for(int i=0;i<25;i++){
  float r=1.37f+.294f*i,b=r+.294f;
  for(int j=0;j<88;j++){
   float a=PI*j/44,k=PI*(j+1)/44;
   sqn(point(r,a),point(r,k),point(b,k),point(b,a),norm(r,a),norm(r,k),norm(b,k),norm(b,a),j%11?Mat(0xc58b4e,BRASS):gold);
  }
 }
 ring({0,hornY(8.72),0},8.72,.23,sunny,R(),88);
 ring({0,-9.18f,0},1.5,.19,gold);
 for(int i=0;i<3;i++)ring({0,-9.56f-i*.57f,0},1.38,.077,ice);
 for(int j=0;j<8;j++) {
  float a=PI*j/4;
  for(int i=0;i<6;i++){
   float r=1.42f+i*1.19f;rod(point(r,a),point(r+1.19f,a),.066,sunny,6);
  }
 }
 pop();
 // Cabinet and moving 78 below the bell
 box({164,-23,-4.71},{13.67,6.15,10},nut);
 box({164,-20,-4.71},{14,.61,10.5},warm);
 for(float x:{158.4f,169.6f})post(x,-24,-4.7,1.57);
 rod({164,-19.66,-4.35},{164,-19.24,-4.35},4.59,dark,48);
 ring({164,-19.24,-4.35},1.38,.14,gold);
 rod({164,-19.29,-4.35},{164,-19,-4.35},.84,jade,20);
 V q=V(164,-19.19,-4.35)+circ(t*3)*3.25f;
 oval(q,{.9,.041,.11},steel,ry(-t*3),12,6);
 rod({171,-9.17,-1.51},{171,-15,-4},.54,gold);
 rod({171,-15,-4},{171,-22,-4},.74,gold);
 for(int j=3;j<7;j++){
  float u=j/7.f,u2=(j+1)/7.f;
  V a=path(DRAIN+(BRIDGE-DRAIN)*u),b=path(DRAIN+(BRIDGE-DRAIN)*u2);
  for(int s:{-1,1})rod(a+V(0,-.94,.75f*s),b+V(0,-.94,.75f*s),.133,gold);
 }
}
void fallBridge(float t){
 box({202,-34,0},{46,2,20},dark);
 for(int i=0;i<23;i++){
  box({180+2.f*i,-32.74f,0},{.6,.45,21.6},black);
  box({180+2.f*i,-32.45f,0},{.235,.13,20.3},steel);
 }
 for(int s:{-1,1})box({202,-32.74f,10.7f*s},{47,.75,1.51},gold);
 for(int i=0;i<33;i++){
  float u=i/33.f,k=(i+1)/33.f;
  V a=runway(u),b=runway(k);
  float end=BRIDGE+(LOOP-BRIDGE)*((sqrtf(.58f*.58f+1.68f*k)-.58f)/.84f);
  float v=lerpTime(end+.1f,end+1.36f,t);
  V shift={0,-1.22f-10*v*v,0};
  push((a+b)*.5f+shift,rz(1.37f*v)*rx(v*sin(i*4.f)));
  R r=ry(-atan2f(b.z-a.z,b.x-a.x));
  box({},{len(b-a)+.13f,.44f,3.67f},i%2?nut:warm,r);
  for(int s:{-1,1}){V c=r*V(0,.17,1.52f*s);
   box(c,{.36,.21,.48},gold,r);}
  pop();
 }
 for(float x:{178.f,225.f})post(x,x<200?-20.3f:-22.46f,0,1.32);
}
void clockwork(float t){
 for(int i=0;i<106;i++){
  float u=i/106.f,v=(i+1)/106.f;
  auto n=[](float a){float k=a*2*PI+.32f*sin(a*2*PI);return V(sin(k),-cos(k),0);};
  auto bedPt=[&](float a){return wheel(a)+n(a)*1.25f;};
  V a=bedPt(u),b=bedPt(v);
  V c=unit(b-a),axis=unit(cross(c,n(u)));
  box((a+b)*.5,{len(b-a)+.025f,.41,3.62},i%4?nut:warm,R{c,cross(axis,c),axis});
  for(int s:{-1,1})rod(a+axis*1.57f,b+axis*1.57f,.174f,sunny,8);
 }
 gear({228,-11,-4},7.8,(t-LOOP)*.36f,Mat(0x9b6337,BRASS),32);
 gear({240,-6,-4},3.77,-(t-LOOP)*.75f,gold);
 gear({247,-11,-4},4.09,(t-LOOP)*.69f,gold);
 box({236,-15,-7.12},{42,38,2},Mat(0x213f47,WOOD));
 rail({231,-22.45,5},{256,-22.45,5},4,.91f,warm);
 rail({231,-22.33,6.9},{256,-22.33,6.9},.22,.53,gold);
 post(250,-22.83,5,1.4);
 for(int i=0;i<3;i++){
  float x=237+i*3.87f,h=12.5f+6.47f*sin((t-OUT)*1.28f+.82f*i);
  rod({x,5,-.32f},{x,5-h,-.32f},.067f,sunny);
  rod({x,5-h,-.32f},{x,1-h,-.32f},.928f,gold,24);
  ring({x,1-h,-.32f},.91,.12,black);
 }
 // The striker accelerates through the lowest point as the ball leaves the rail.
 float angle=swing(t);
 push({249.98f,-1.f,3.26f},rz(angle));
 rod({},{0,-19,0},.28,gold);
 rod({0,-19,-1},{0,-19,2.66},1.95,gold,44);
 ring({0,-19,2.69},1.69,.12,sunny,rx(PI/2),44);
 oval({0,-19,2.7},{1.44,1.44,.34},jade,R(),22,12);
 pop();
}
void cushion(float t){
 push(peg,rz(arm(t)));
 box({0,-.82f,0},{25.5,1.68,7.4},nut);
 box({0,-.44f,3.721},{25.4,.16,.12},gold);
 for(int i=0;i<38;i++){
  float x=276-1.85f+.258f*i;
  float d=bed(x)-1-peg.y;
  box({x-peg.x,d*.5f,0},{.28f,d,6.45},felt);
  if(i%3==0)oval({x-peg.x,d-.17f,3.22f},{.117,.107,.064},sunny,R(),9,6);
 }
 for(int i=0;i<8;i++)box({8.f,-.08f+i*.052f,0},{6.6f,.09f,6.72f},black);
 pop();
 rod(peg+V(0,0,-4.78),peg+V(0,0,4.78),.87,gold,24);
 rod(peg+V(0,0,4.78),peg+V(0,0,5.02),.51,black,20);
 for(int j:{-1,1})post(289,-16.35,4.14f*j,1.04);
 float v=lerpTime(FALL,HIT,t);
 float k=smooth(REST,FALL,t);
 float y=-1+1.52f*k-16.18f*square(v)+10.21f*sin(arm(t))-3.4f*arm(t)*(1-smooth(HIT+.16,HIT+.3,t))+4*smooth(HIT+.33f,HIT+.9f,t);
 float x=297;
 // The unwind is visible through the long pullback before the hammer drops.
 for(int i=0;i<4;i++){
   float r= i%2 ? 1.11f : 2.75f;
   float b= -4.8f*i+2.5f;
   gear({287.92f,b,-4.2},r,(i%2?-2.5f:1.f)*(.45f*t+v*v*2),i==2?warm:gold,20);
   rod({287.92f,b,-4.3},{287.92f,b,-7.3},.34,black);
 }
 for(int j:{-1,1})for(int i=0;i<14;i++){
   float len=13.95f+10.1f*sin(arm(t));
   ring({299.25,-32.f+i*len/13.f,2.34f*j},1.075,.152,sunny,R(),18,6);
 }
 box({294,-8,-8},{21,52,2},Mat(0x17313a,WOOD));
 for(float j:{291.92f,302.12f}){
  rod({j,-31,-2},{j,14,-2},.36,gold);
  ring({j,-21,-2},.64,.17,steel);
 }
 box({297,13,0},{14,1.1,7},warm);
 for(int j:{-1,1})rod({x+j*2.8f,13,0},{x+j*2.8f,y+5,0},.135,gold);
 push({x,y,0});
 box({0,2.52,0},{8.1,5.06,6.37},black);
 for(float j:{.26f,.75f,4.6f})box({0,j,0},{8.31,.27,6.61},gold);
 for(int j=0;j<5;j++)box({-3.12f+j*1.56f,2.58,3.2},{.65,2.8,.16},steel);
 pop();
 gear({288,10,-4.4},3.6,-t*.32,gold,24);
 gear({296,5,-4.4},2.47,-t*1.16,gold);
}
void overhead(float t,V p){
 int from=max(0,int((p.x-39)/2)-34),to=min(103,int((p.x-39)/2)+34);
 for(int i=from;i<=to;i++){
  float x=39+2*i,y=min(x+2,246.f);
  auto c=[](float q){return V(q,cableY(q)-1.05,cableZ(q));};
  V a=c(x),b=c(y);
  for(int j:{-1,1})rod(a+V(0,0,.662f*j),b+V(0,0,.662f*j),.28f,gold,10);
  if(i%5==0){
   rod(a+V(0,-.18,-.89),a+V(0,-.18,.92),.172f,black);
   rod(a+V(0,-.19,0),a+V(0,-.64,-13),.26,black);
   rod(a+V(0,-.64,-13),a+V(0,22,-13),.144f,gold);
   ring(a+V(0,-1.4,-.29),1.04,.15,gold,rx(PI/2),18,6);
  }
 }
}
void machine(float t,V p){
 if(p.x>78&&p.x<209)piano(t,p);
 if(p.x>120&&p.x<226)bell(t);
 if(p.x>141&&p.x<252)fallBridge(t);
 if(p.x>170&&p.x<327)clockwork(t);
 if(p.x>215)cushion(t);
 if(p.x>19&&p.x<309)overhead(t,p);
}
}

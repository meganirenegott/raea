#pragma once
// Inlaid grand striking clock. The enamel buttons spring out of the hours.
// Each contact winds a hand and pushes its own button back into its socket.
inline void strikingClock(float t){
 using namespace ClockRace;
 float f=t*24;
 Mat face(0x143946,WOOD), edge(0x4b231b,WOOD), petrol(0x286a7b,CERAMIC),ivory(0xffdd93,CERAMIC);
 R upright=rx(PI/2);
 auto plate=[](V p,float r,float h,Mat m,int n=36){rod(p-V(0,0,h),p,r,m,n);};
 push(center);
 box({0,-7,-6.05},{20,42,2.5},edge);
 for(int side:{-1,1}){
   box({side*11.8f,-8,-6.65},{3,40,3},nut);
   box({side*11.8f,-9,-5.1},{.37,35,.42},gold);
   oval({side*11.8f,12.6,-6.7},{1.72,1.72,1.72},gold,R(),16,11);
 }
 plate({0,0,-4.55},17.8,2.21,edge,112);
 plate({0,0,-4.43},16.85,.15,gold,112);
 plate({0,0,-4.29},16.59,.17,face,112);
 ring({0,0,-4.55},17.51,.21,gold,upright,112,7);
 ring({0,0,-4.2},13.04,.107,gold,upright,100,6);
 ring({0,0,-4.2},11.53,.056,Mat(0x6ca299,CERAMIC),upright,100,6);
 for(int h=0;h<60;h++){
   R ro=rz(-h*PI/30);
   if(h%5)box(ro*V(0,15.72,-4.18),{.133,.793,.107},ivory,ro);
   box(ro*V(0,12.55,-4.18),{.09,h%5?.39f:.73f,.121},gold,ro);
   if(h%5==0){
    push(ro*V(0,8.91,-4.17),ro);
    quad({-.614,0,0},{0,-2.25,0},{.614,0,0},{0,1.95,0},Mat(0x346268,WOOD));
    quad({-.219,0,.051},{0,-.96,.051},{.219,0,.051},{0,.99,.051},gold);
    pop();
   }
 }
 for(int side:{-1,1}){
  float x=side*4.73f;
  gear({x,.06,-3.59},2.93f,side*(f-2426)*.017f,Mat(0x7f6236,BRASS),24);
 }
 float step=0;
 for(auto k:score)step+=smooth(k.frame,k.frame+3.33f,f);
 for(int hand=0;hand<2;hand++){
  float a=hand?step*.302f+1.44f:step*.071f-1.09f;
  float r=hand?10.63f:6.4f,w=hand?.21f:.38f;
  push({0,0,-2.68f+.35f*hand},rz(-a));
  box({0,r*.405f,0},{w,r*1.09f,.19f},hand?ivory:gold);
  V b(0,r,0);
  ring({0,-1.84,0},.49,.166,gold,upright,18,5);
  quad(b+V(-2*w,-1.14,0),b+V(0,-1.93,0),b+V(2*w,-1.14,0),b+V(0,.65,0),hand?ivory:gold);
  pop();
 }
 plate({0,0,-2},1.12,1.96,gold);
 plate({0,0,-1.86},.67,.22,petrol);
 plate({0,0,-1.69},.275,.19,sunny);
 for(int h=0;h<12;h++){
   V d=spoke(h),base=d*14.75f;
   float age=since(t,h),kick=age>=9?0:sin(age*1.15f)*expf(-age*.365f);
   float flash=1-smooth(.51f,6.45f,age),stretch=slide(t,h);
   float front=-3.46f+stretch*4.47f-kick*.61f;
   V cap=base+d*(.36f*kick)+V(0,0,front);
   Mat enamel=flash>.26?Mat(0xebb650,GLOW):petrol;
   plate(base+V(0,0,-4.02),1.625,.31,black,24);
   ring(base+V(0,0,-3.95),1.608,.102f,flash>.12?ivory:gold,upright,28,6);
   plate(cap,1.096,front+4.08f,enamel,30);
   plate(cap+V(0,0,.117),1.074,.235,gold,30);
   plate(cap+V(0,0,.195),.856,.197,flash>.13?Mat(0xffbd54,GLOW):dark,28);
   ring(cap+V(0,0,.19),.789,.051,sunny,upright,26,6);
   push(cap+V(0,0,.202),rz(-h*PI/6+kick*.51f));
   for(int q=0;q<4;q++){
     R ro=rz(q*PI*.5f);
     quad(ro*V(-.14,.14,0),{},ro*V(.14,.14,0),ro*V(0,.637,0),flash>.14?dark:ivory);
   }pop();
 }
 pop();
}
void cushion(float t){
 strikingClock(t);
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

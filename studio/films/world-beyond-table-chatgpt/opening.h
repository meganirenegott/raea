#pragma once
// Three antique tap bells for the maker's desk. An off-centre strike
// makes the return unpredictable. Contact times are in the film's 24 fps clock.
namespace Rally {
constexpr int serves[]={4,34,84,164,244,325};
constexpr V bells[]={{15.62f,1,3.66f},{2.48f,1,-8.28f},{3.82f,1,8.62f}};
constexpr float lip=1.39f;
struct Tap {int f; int target; float height;};
// A -1 is a paw. The other strikes are the three bells.
constexpr Tap taps[]={{4,-1,.29},{14,0,.77},{24,2,.92},{34,-1,1.13},
 {44,2,.79},{54,1,.69},{64,2,1.12},{74,0,.86},{84,-1,1.25},
 {99,0,1.43},{114,1,.73},{124,2,.68},{134,0,.95},{144,1,.66},{154,2,.92},
 {164,-1,.77},{174,1,.81},{185,0,.45},{192,2,.99},{205,1,1.15},{218,0,.54},{225,2,.79},{234,0,.8},
 {244,-1,.91},{254,0,.69},{264,1,.78},{274,2,1.23},{284,1,.63},{294,2,.83},{304,0,1.27},
 {316,1,.68},{325,-1,0}};
V contact(int i){
 auto n=taps[i].target;
 if(n<0)return {0,1,0};
 V b=bells[n];
 auto source=[](int i){int j=taps[i].target;return j<0?V(0,1,0):bells[j];};
 V normal=unit(unit(source(i-1)-b)+unit(source(i+1)-b));
 return b+normal*(lip+1);
}
float fh(float t){return t*24;}
}
inline V opening(float t){
 using namespace Rally;
 float f=fh(t);
 if(f<=4||f>=325)return {0,1,0};
 for(int i=0;i<int(std::size(taps))-1;i++){
    if(f>taps[i+1].f)continue;
    V a=contact(i),b=contact(i+1);
    float u=lerpTime(taps[i].f,taps[i+1].f,f);
    float arch=arc(u)*taps[i].height;
    // Two early half-beats and a final skip before the main strike.
    if(i==0||i==1||i==30){
        float k=i==30?3.f/9:.5f;
        arch=(u<k?arc(u/k)*k*k:arc((u-k)/(1-k))*(1-k)*(1-k))*taps[i].height*1.9f;
    }
    return mix(a,b,u)+V(0,arch,0);
 }
 return {0,1,0};
}
inline float openingSquash(float t){
 float f=t*24,s=1;
 for(auto hit:Rally::taps){
  float dt=f-hit.f;
  if(hit.target>=0&&dt>=0&&dt<4) s+=.106f*arc(dt/4);
 }
 for(int hit:{9,19,319}){
  float dt=f-hit;
  if(dt>=0&&dt<3.1f)s-=.11f*(1-smooth(0,2.3f,dt));
 }
 return s;
}
inline void openingProps(float t){
 using namespace Rally;
 float f=fh(t);
 Mat metal(0xeabd66,BRASS), darkBlue(0x163545,CERAMIC), leather(0x57322a,FABRIC);
 for(int n=0;n<3;n++){
    float press=0,rattle=0;
    for(auto k:taps)if(k.target==n&&f>k.f){
        float dt=(f-k.f)/24;
        rattle+=tail(dt,.131f,26.f,8.f);
        press+=tail(dt,.33f,26.f,10.f);
    }
    // The last hit sends the loose bell spinning safely into the foreground.
    float s=lerpTime(304,325,f);
    V pos=bells[n]+V(0,-1,0);
    if(n==0)pos+=V(2,0,3.5f)*((2-s)*s);
    float tip=0;
    if(n!=1){
        float q=std::max(0.f,f-(n==2?294:325));
        pos.z+=.37f*q;
        float edge=std::max(0.f,pos.z-11.07f);
        pos.y-=.57f*edge*edge;tip=edge*.67f;
        if(edge>6.f)continue;
    }
    push(pos,rx(tip)*ry(n==0?s*10:0));
    rod({0,.035,0},{0,.264,0},1.485f,leather,42);
    cone({0,.23,0},{0,.397,0},1.459f,1.20f,darkBlue,42);
    ring({0,.208,0},1.487,.051,metal,R(),42);
    rod({0,.341,0},{0,.862,0},.528f,darkBlue,22);
    push({0,.976,0},rz(rattle));
    Mat bronze(n==1?0xe29b60:0xe8b554,BRASS);
    oval({0,-.011,0},{lip,.93f,lip},bronze,R(),44,20);
    ring({0,-.08,0},lip-.062f,.074f,metal,R(),44);
    ring({0,.43,0},1.22,.041,darkBlue,R(),44);
    for(int j=0;j<8;j++) {
        V q=circ(j*PI/4);
        oval(q*1.222f+V(0,.41,0),{.066,.080,.066},metal,R(),10,6);
    }
    rod({0,.82,0},{0,1.19f-press,0},.12f,metal,16);
    oval({0,1.16f-press,0},{.321,.119,.321},darkBlue,R(),22,9);
    pop();pop();
 }
}
// Frame to the bell about to ring. Leave some travel inside each composition.
inline Shot openingShot(float t,V p){
 float f=t*24;
 auto ease=[&](float a,float b){return smooth(a,b,f);};
 auto view=[&](V eye,V target,float fov,float roll=0.f){return Shot{eye,target,fov,roll};};
 if(f<34){
    float k=ease(0,18),b=ease(17,34);
    V eye=mix(V(3.15f,1.94f,5.51f),V(13.f,7.62f,17.7f),k)+V(-8,3,3)*b;
    V aim=mix(V(-.75,1.41,-.35),V(6.67,1.26,1),k)+V(-6.45,.52,-.6)*b;
    aim.x+=.58f*(p.x-(k*13.5f)*(1-b));
    return view(eye,aim,36+4*k,.041f*sin(PI*f/34));
 }
 if(f<84){
    float k=ease(34,84);
    return view({9.6f-7*k,20,14.1f+3.9f*k},mix({5.62,1,0},p,.47f),40,-.075f+.15f*k);
 }
 if(f<164){
    float k=ease(84,164);
    return view(V(-.88+7*k,12.5+3.39*k,11.47)+V(p.x*.49f,p.y*.27f,p.z*.56f),
     mix({5.3,1.39,0},p,.48f),44,.08f*sin(k*PI*2));
 }
 if(f<244){
    float k=ease(164,244);
    return view({0+5*k,21.f+2*sin(k*PI),7.66f},mix({6.7,1,0},p,.23f),47,.21f-.31f*k);
 }
 if(f<304){
    float k=ease(244,304);
    return view(V(-6.74f+9.1f*k,15.95f-1.4f*k,13.5f)+V(p.x*.48f,p.y*.25f,p.z*.56f),
       mix({6,1.6f,0},p,.51f),41,.064f-.095f*k);
 }
 float k=ease(304,324);
 return view(mix(V(15.f,13.1f,17.8f),V(1.8f,2.2f,10.6f),k),
    mix(V(6.1,1.9,-.33),V(-1.72,2.33,-.91),k)+V((p.x-13.65f*(1-k))*.59f,.18f*p.y,.63f*p.z),40);
}

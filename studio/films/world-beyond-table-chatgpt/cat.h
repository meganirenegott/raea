// Tuxedo. Local +Z points through the nose, +X along the chase.
// The eyes, ears and marking boundaries share the deforming head surface.
// Distances are in ball radii. All pose channels sample absolute film time.
#pragma once
#include <algorithm>
#include <cmath>
#include <vector>
namespace tux {
const Mat ink(0x202433,FUR), white(0xffefd6,FUR), lip(0x221927), hair(0xfff4df);
const Mat soot(0x0d1220), jade(0x157377,FABRIC), bell(0xfbb54e,BRASS);
inline float pulse(float t,float a,float b,float c,float d){
    return smooth(a,b,t)*(1.f-smooth(c,d,t));
}
inline V bez(V a,V b,V c,V d,float t){
    float s=1-t;
    return a*(s*s*s)+b*(3*s*s*t)+c*(3*t*t*s)+d*(t*t*t);
}
inline void strand(V a,V b,V c,V d,float r,float tip,Mat m,int n=8,int sides=5){
    V p=a;
    for(int i=1;i<=n;i++){
        float s=float(i)/n;
        V q=bez(a,b,c,d,s);
        cone(p,q,mix(r,tip,s-1.f/n),mix(r,tip,s),m,sides);
        p=q;
    }
}
// Skin parametric grids with shared tangent normals, including the seam.
template<class Shape,class Dye>
inline void skin(int u,int v,Shape vertex,Dye tint,bool loop=true){
    int pitch=u+1;
    std::vector<V> p(pitch*(v+1)),norm(p.size());
    for(int j=0;j<=v;j++)
        for(int i=0;i<=u;i++) p[j*pitch+i]=vertex(i/(float)u,j/(float)v);
    for(int j=0;j<=v;j++)for(int i=0;i<=u;i++){
        int k=j*pitch+i;
        V du=p[k+(i<u?1:loop?1-u:0)]-p[k+(i>0?-1:loop?u-1:0)];
        V dv=p[k+(j<v?pitch:0)]-p[k-(j>0?pitch:0)];
        V n=cross(du,dv);
        norm[k]=len(n)>1.e-8f?unit(n):V(0,1,0);
    }
    for(int j=0;j<v;j++)for(int i=0;i<u;i++){
        int a=j*pitch+i,b=a+1,c=b+pitch,d=c-1;
        Mat m=tint((i+.5f)/u,(j+.5f)/v);
        tri(p[a],p[b],p[c],norm[a],norm[b],norm[c],m);
        tri(p[c],p[d],p[a],norm[c],norm[d],norm[a],m);
    }
}
// Loft through a set of skeletal landmarks. Tangents follow the flexion of
// the limb instead of rotating cylinders independently about each joint.
struct Bone {V p;float h,w;};
inline Bone operator+(Bone a,Bone b){return {a.p+b.p,a.h+b.h,a.w+b.w};}
inline Bone operator*(Bone a,float k){return {a.p*k,a.h*k,a.w*k};}
template<int N> inline Bone spline(const Bone (&p)[N],float s){
    float f=sat(s)*(N-1);
    int j=std::min((int)f,N-2);
    float t=f-j,t2=t*t,t3=t*t2;
    return p[std::max(0,j-1)]*(-.5f*t+t2-.5f*t3)
        +p[j]*(1.f-2.5f*t2+1.5f*t3)+p[j+1]*(.5f*t+2*t2-1.5f*t3)
        +p[std::min(N-1,j+2)]*(.5f*t3-.5f*t2);
}
template<int N> inline void limb(const Bone (&b)[N],float sock,int around=16){
    skin(around,4*(N-1),[&](float u,float s){
        Bone a=spline(b,s);
        V d=unit(spline(b,s+.003f).p-spline(b,s-.003f).p);
        V e=unit(cross(V(0,0,1),d)),g=cross(d,e);
        return a.p+e*(std::max(.012f,a.h)*cosf(2*PI*u))
                  +g*(std::max(.012f,a.w)*sinf(2*PI*u));
    },[&](float u,float s){return s>sock?white:ink;});
}
// Flat grounded toes, knitted white socks and three tiny retractable hooks.
inline void paw(V p,float yaw,float pitch,float load,float claws){
    push(p,ry(yaw)*rz(pitch));
    float v=1-.13f*load,r=1+.035f*load;
    oval(V(-.10f,.028f,0),V(.735f*r,.463f*v,.64f*r),white,R(),22,13);
    for(int i=0;i<4;i++){
        float z=(i-1.5f)*.327f*r;
        bool side=i==0||i==3;
        V toe(side?.374f:.544f,-.086f-.0454f*load,z);
        oval(toe,V(side?.39f:.438f,.349f*v,.235f*r),white,ry(-.32f*z),14,9);
        if(claws>.01f && side){
            V base=toe+V(.30f,.04f,0),tip=base+V(.23f*claws,-.15f*claws,0);
            strand(base,base+V(.11f*claws,.028f,0),tip+V(0,.095f,0),tip,.054f,.003f,0xfdf0be,4,7);
        }
    }
    pop();
}
inline void ear(float side,float bank,float swivel,float tilt){
    push(V(side*1.218f,.87f,-.12f),rz(-side*bank)*ry(side*swivel)*rx(tilt));
    // Folded pinna: a continuous velvet cuff around a recessed shell.
    auto shell=[&](float u,float v){
        float a=2*PI*u,x=sinf(a),z=cosf(a);
        float w=1.017f*powf(1-v*.999f,.73f)*(.485f+.515f*smooth(0,.18f,v)),fold=.43f*(1-.61f*v);
        float dip=fold*.991f*smooth(.24f,.82f,z)*smooth(.01f,.31f,v)*(1-smooth(.75f,.99f,v));
        return V(x*w+.10f*side*v*v,2.54f*v+.09f*side*x*w,(z*fold-dip)*powf(1-.999f*v,.39f)+.16f*v);
    };
    skin(32,19,shell,[&](float u,float v){
        float z=cosf(u*2*PI);
        if(z<.69f+.215f*v*v||v<.13f||v>.916f)return ink;
        if(z<.827f+.08f*v*v||v>.84f)return Mat(0xc67f74,FUR);
        if(v<.32f)return Mat(0x904e58,FUR);
        return Mat(0xf3a899,FUR);
    });
    for(int i=0;i<5;i++){
        float a=i*.037f;
        V base=V(side*(-.34f+a*3),.63f,.16f);
        cone(base,base+V(side*(.22f-a),.37f+.20f*sinf(i*4.f),.15f),.094f,.004f,Mat(0xfadda9,FUR),6);
    }
    pop();
}
// Slightly wider at the cheek ruff. Leave a long broken white blaze down
// the middle, continuous into the chin, instead of a separate face patch.
inline float faceX(float y){
    float q=y/1.97f;
    return 2.285f*sqrtf(std::max(.00001f,1-q*q))*(1-.072f*q+.056f*pulse(q,-.84f,-.39f,-.27f,.25f));
}
inline float faceZ(float y){
    float q=y/1.97f;
    return 1.88f*sqrtf(std::max(.00001f,1-q*q))*(1-.063f*q);
}
inline float front(float x,float y){
    float q=x/faceX(y);
    return faceZ(y)*sqrtf(std::max(.0001f,1-q*q))-.075f*y;
}
inline void skull(){
    skin(76,44,[](float u,float v){
        float y=1.9699f*sinf(PI*(v-.5f));
        float width=.020f+.124f*smooth(-1.37f,-.43f,-y)
            +.25f*smooth(.16f,.77f,-y)+1.17f*smooth(.59f,1.895f,-y);
        float a=(u-.5f)*2,dist=fabsf(a),k=10.f/38;
        float az=dist<k?width*dist/k:width+(PI-width)*(dist-k)/(1-k);
        az=copysignf(az,a)+.030f*sinf(4*y)*(1-dist);
        return V(faceX(y)*sinf(az),y,faceZ(y)*cosf(az)-.075f*y);
    },[](float u,float v){return fabsf(2*u-1)<10.f/38&&v<.773f?white:ink;});
}
inline void eye(float side,float open,float dilation,float gx,float gy){
    push(V(),R());
    // A domed almond-shaped cornea. The limbus and pupils use the same
    // curved surface. They stay inside the black lid even during blinks.
    float ox=side*1.025f,oy=.225f;
    auto lens=[&](float x,float y,float lift=0.f){
        float px=ox+.68f*x;
        float py=oy+.122f*side*x+.604f*y*open+.09f*(1-open)*x*x;
        float z=front(px,py)+.036f+open*.225f*std::max(0.f,1-x*x-y*y)+lift;
        return V(px,py,z);
    };
    float dx=gx-.071f*side,dy=gy;
    auto iris=[&](float u,float v){
        float a=2*PI*u,s=sinf(a),c=cosf(a);
        float x=dx+c*(.15f+.56f*dilation),y=dy+.777f*s;
        float X=c,Y=s*(1-.21f*c*c);
        float h=std::min(1.f,v/.52f),k=std::max(0.f,(v-.52f)/.48f);
        return lens(mix(mix(dx,x,h),X,k),mix(mix(dy,y,h),Y,k));
    };
    skin(48,25,iris,[](float u,float v){
        if(v<.52f||v>.96f)return soot;
        float s=sinf(2*PI*u),streak=sinf(2*PI*u*17)+.51f*cosf(2*PI*u*9);
        if(v<.60f)return Mat(s>.25f?0x698743:0xcfad55);
        if(s>.45f)return Mat(streak>0?0x729e66:0x5b8d5f);
        if(s>-.15f)return Mat(streak>0?0xbdd969:0xabc96b);
        return Mat(streak>0?0xd4e180:0xcee66e);
    });
    // Broken reflection of a sunny sash window.
    if(open>.14f){
        for(int i=0;i<3;i++){
            float x=i==0?-.29f:i==1?-.055f:.36f,y=i==2?-.49f:.38f;
            V p=lens(x,y,.006f);
            float size=i==0?.090f:i==1?.042f:.032f;
            oval(p,V(size,size*open*1.34f,.027f),Mat(i==2?0xcffff2:0xfffee0,GLOW),ry(.29f*side),12,7);
        }
    }
    // Silhouette of the upper eyelid and a fine sweep at the outer corner.
    for(int i=0;i<14;i++){
        auto line=[&](float t){
            float a=PI*t,x=side*cosf(a);
            return lens(x,sinf(a)*(1-.21f*x*x),.008f);
        };
        float s=i/14.f;
        cone(line(s),line(s+1/14.f),.044f-.027f*s,.042f-.027f*s,soot,6);
    }
    pop();
}
inline void muzzle(float reach,float flick,float curl=0){
    oval(V(0,-1.132f,1.481f),V(.75f,.433f,.493f),white,R(),24,13);
    for(int i:{-1,1}){
        float s=i;
        oval(V(.444f*s,-.775f,1.713f),V(.685f,.523f,.515f),white,rz(.105f*s),26,15);
        // Follicles and five separately swept, tapered whiskers.
        for(int k=0;k<5;k++){
            V a((.689f+.103f*(k%2))*s,-.616f-.091f*k,2.169f-.025f*(k%2));
            oval(a,V(.035f,.034f,.024f),0x8c705f,R(),8,5);
            V b=a+V(1.09f*s,.263f-.078f*k,.465f);
            V c=a+V(2.16f*s,.29f-.133f*k,.33f+.71f*reach);
            V d=a+V((3.29f-.18f*k+.22f*sinf(k*4.f)-.36f*reach)*s,
                     .23f-.275f*k+.065f*flick*(k+1)+curl*(.59f+.085f*k),-.33f-.16f*k+1.70f*reach);
            strand(a,b,c,d,.027f,.0085f,hair,11);
        }
        for(int k=0;k<3;k++){
            V a(s*(.828f+k*.125f),.93f+.04f*k,1.36f-.108f*k);
            strand(a,a+V(.17f*s,.39f,.18f),a+V(.402f*s,.79f,.103f),
                      a+V((.426f+.21f*k)*s,1.20f-.15f*k,.075f),.016f,.003f,hair,7);
        }
        strand(V(0,-.77f,2.103f),V(.06f*s,-1.127f,2.156f),
               V(.48f*s,-1.35f,2.036f),V(.744f*s,-1.115f,1.973f),.032f,.008f,lip,10);
    }
    rod(V(0,-.571f,2.153f),V(0,-.883f,2.143f),.035f,lip,8);
    skin(22,10,[](float u,float v){
        float a=2*PI*u,sz=powf(std::max(.0001f,sinf(v*PI)),.52f);
        return V((.138f+v*.308f)*cosf(a)*sz,-.718f+.383f*v,2.163f+.177f*sz*sinf(a));
    },[](float u,float v){return Mat(v>.64f?0xf19a90:0xe18a81);});
    for(int s:{-1,1})
        oval(V(s*.161f,-.527f,2.307f),V(.079f,.039f,.021f),0x723a43,rz(.364f*s),12,6);
}
// Poses are keyed to the brass feint, plucked-string build and low-weight hit.
// The strike paw is an end effector: ground pin, hover, withdraw, hit, land.
constexpr float hit=325.f/24;
struct Pose {
    V hip,chest,head,hand,other;
    float yaw,pitch,roll,open,dilate,gx,gy,load,air,swat,reach,breath;
    float swivel[2],bank[2],fold[2];
    bool sleep;
};
inline Pose pose(float t){
    Pose p{};
    float d=t-hit;
    auto S=[&](float a,float b){return smooth(a,b,t);};
    auto A=[&](float a,float b,float c,float e){return pulse(t,a,b,c,e);};
    p.sleep=t>120.f;
    // The returned ball gets one ear first; *then* the eyes.
    if(p.sleep){
        float stir=A(147.96f,148.12f,148.16f,148.40f);
        float wake=S(148.39f,148.72f),listen=S(148.11f,148.52f);
        float b=.083f*sinf(t*2.15f)*(1-wake);
        p.hip=V(-12.41f,2.04f+b,-6.6f);
        p.chest=V(-7.65f,1.83f+b,-5.53f);
        p.head=V(-5.28f+.18f*wake,2.36f+b*.43f+.51f*wake,-4.52f);
        p.yaw=.748f+.10f*wake;
        p.pitch=.08f+.094f*listen;
        p.roll=-.168f+.165f*wake;
        p.open=.016f+.96f*wake;
        p.dilate=.27f+.62f*S(148.62f,148.88f);
        p.gx=.02f;
        p.gy=-.121f;
        p.breath=b;
        p.hand=V(-4.14f,.435f,-3.18f);
        p.other=V(-3.47f,.435f,-5.21f);
        p.reach=.2f*listen;
        for(int i=0;i<2;i++){
            p.swivel[i]=.75f-(i?.69f:.36f)*listen-.19f*stir;
            p.bank[i]=.57f-(i?.49f:.36f)*listen;
            p.fold[i]=-.23f+(i?.49f:.37f)*listen+stir*(i?.48f:0.f);
        }
        return p;
    }
    float listen=S(.55f,1.27f),notice=S(1.37f,1.85f);
    float cant=A(2.31f,2.97f,3.57f,4.16f),stalk=S(3.5f,5.54f);
    float fake=A(5.45f,6.81f,7.24f,8.32f),reach=A(6.17f,6.84f,7.23f,8.15f);
    float back=A(7.66f,8.49f,8.93f,10.21f),lean=A(9.03f,9.76f,10.22f,11.1f);
    float coil=A(10.18f,13.07f,hit-.335f,hit+.04f);
    float jump=S(hit-.30f,hit+.333f),hind=S(hit-.215f,hit+.52f);
    float stretch=A(hit-.255f,hit+.038f,hit+.075f,hit+.371f);
    float land=A(hit+.12f,hit+.38f,hit+.416f,hit+.76f);
    float breathe=.109f*sinf(3.38f*t+.51f+stalk*2.4f)*(1-.64f*stalk)*(1-coil);
    float wiggle=A(10.05f,10.48f,11.77f,12.7f)*sinf((t-10.176f)*15.05f);
    float shift=.56f*fake-.52f*coil+.25f*lean;
    p.breath=breathe;p.load=coil;p.air=stretch;p.swat=reach;
    p.hip=V(-12.76f-.81f*coil+.23f*fake+7.35f*hind,
            2.71f+breathe*.4f+.39f*stalk+.22f*wiggle-.51f*coil+.61f*stretch-.495f*land,
            -4.59f+.84f*wiggle+1.6f*hind);
    p.chest=V(-8.69f+shift+.32f*stalk+5.19f*jump,
            3.11f+breathe-.48f*stalk-.83f*coil+.21f*fake+.48f*stretch-.77f*land,
            -3.58f-.32f*fake+.104f*wiggle+1.64f*jump);
    p.head=V(-6.51f+.46f*notice+shift+.51f*fake+.21f*stalk-.32f*back+4.66f*jump,
            4.13f+breathe*.69f+.42f*notice-.96f*stalk+.05f*fake+.78f*back
            -.81f*coil-.22f*lean+.37f*stretch-.871f*land+.078f*cant,
            -2.66f+.21f*notice-.41f*fake+.17f*lean+.065f*wiggle+1.11f*jump);
    p.yaw=.515f+.595f*notice-.118f*cant-.16f*back+.222f*jump;
    p.pitch=.136f+.268f*notice-.143f*stalk-.086f*coil+.12f*back-.036f*stretch+.021f*land;
    p.roll=.071f*listen-.076f*notice-.302f*cant+.13f*fake+.239f*back-.042f*lean-.092f*stretch;
    p.open=(.25f+.728f*listen-.129f*stalk-.24f*fake+.108f*reach-.204f*coil+.155f*stretch)
      *(1-.98f*A(1.02f,1.131f,1.145f,1.317f))*(1-.98f*A(7.93f,8.089f,8.164f,8.4f))
      *(1-.88f*A(hit+.18f,hit+.24f,hit+.29f,hit+.435f));
    p.dilate=.167f+.43f*notice-.31f*cant+.21f*stalk-.375f*back
               -.36f*fake+.211f*S(10.86f,12.63f)-.492f*S(hit+.13f,hit+.335f);
    p.gx=-.105f+.195f*listen-.054f*notice+.116f*cant+.136f*back;
    p.gy=.073f-.211f*listen-.018f*stalk-.018f*stretch;
    p.reach=.241f*notice+.50f*fake+.287f*stalk+.49f*coil-.45f*stretch;
    for(int i=0;i<2;i++){
        float delay=i*.206f;
        float tick=A(.25f+delay,.52f+delay,.58f+delay,.85f+delay)
          +A(8.4f+delay,8.52f+delay,8.55f+delay,8.89f+delay);
        p.swivel[i]=.87f-.595f*S(.49f+delay,1.12f+delay)+.381f*tick+.47f*back+.69f*coil;
        p.bank[i]=.45f-.26f*listen+.21f*tick+.116f*fake+.272f*coil+.205f*stretch;
        p.fold[i]=-.136f+.252f*listen-.267f*tick-.17f*back-.43f*coil
            -.87f*pulse(d,-.26f+delay*.12f,.026f+delay*.12f,.12f,.36f)
            +.225f*land;
    }
    p.hand=V(-6.56f+3.92f*reach,
             .435f+1.27f*A(5.42f,6.27f,6.39f,8.20f)-.30f*reach,
             -1.78f+1.72f*reach+.45f*fake);
    // A second warp lets the muzzle commit before the shoulder catches up.
    float swing=sat((d+.304f)/.304f);
    p.hand=mix(p.hand,V(-1.959f,1.07f,-.014f),swing*swing);
    p.hand.y+=.84f*sinf(PI*swing);
    float follow=sat(d/.335f);
    p.hand+=V(2.107f*follow*(2-follow)+.078f*pulse(d,0,.035f,.047f,.099f),-.635f*smooth(.0f,.312f,d)+.168f*sinf(PI*follow),.683f*follow);
    float step=smooth(-.172f,.357f,d);
    p.other=V(-6.09f+6.31f*step,.435f+1.025f*sinf(PI*step),-4.39f+1.69f*step);
    // Repeated low returns. The chest goes first, the wrist snaps past it,
    // and the bell on the collar lags behind. Rear pads remain planted.
    if(t<12.98f){
        float response=1-smooth(12.53f,12.98f,t);
        V target=opening(std::max(0.f,t-.055f));
        p.open=mix(p.open,.887f+.09f*p.open,response);
        p.gx=mix(p.gx,.055f+.116f*target.z/6.f,response);
        p.gy=mix(p.gy,-.105f+.046f*(target.y-1.f),response);
        p.yaw=mix(p.yaw,1.08f-.053f*target.z+.06f*target.x/7.f,response);
        p.roll+=.124f*response*target.z/6.f;
        for(int frame:{4,34,84,164,244}){
            float dt=t-frame/24.f;
            float prep=pulse(dt,-.509f,-.29f,-.25f,-.156f);
            float strike=pulse(dt,-.26f,.041f,.106f,.44f);
            float throwBody=pulse(dt,-.39f,.034f,.18f,.54f);
            float pivot=pulse(dt,-.3f,.058f,.08f,.445f);
            p.chest+=V(1.77f*throwBody-.43f*prep, -.289f*throwBody,.63f*pivot);
            p.hip+=V(.55f*throwBody-.16f*prep,-.21f*prep,.208f*pivot);
            p.head+=V(1.374f*throwBody-.34f*prep,-.411f*throwBody+.244f*prep,.315f*pivot);
            p.roll+=.138f*prep-.064f*strike;
            p.open-=.16f*throwBody;
            p.dilate+=.134f*prep;
            p.swat*=1-pulse(dt,-.27f,-.145f,.134f,.36f);
            p.air+=.354f*pivot;
            p.reach+=.24f*throwBody;
            V distal=V(-1.959f,1.07f,-.014f);
            distal.x+=4.08f*std::min(dt,0.f)+(frame==34?.255f:frame==244?.433f:.642f)*smooth(0,.113f,dt);
            distal.z+=.22f*smooth(.01f,.17f,dt);
            distal.y+=.56f*pulse(dt,-.403f,-.219f,-.156f,-.01f);
            p.hand=mix(p.hand,distal,pulse(dt,-.377f,0,.126f,.46f));
            p.hand.y+=.63f*prep+.32f*pulse(dt,.032f,.18f,.22f,.38f);
            p.hand.y=std::max(p.hand.y,.435f);
        }
    }
    return p;
}
inline void tail(float t,Pose p){
    // Travelling wave down the line of action. The white tip overshoots last.
    auto pt=[&](float u){
        float d=t-hit-.235f*u;
        float hook=sin(2.95f*u), lobe=powf(u,3);
        float wag=sinf(t*3.94f-3.f*u)*pulse(t,2.86f,4.09f,10.94f,12.64f);
        float twitch=(sinf((t-10.2f)*15.f-4.f*u)*pulse(t,10.10f,10.63f,11.75f,12.62f))
          +pulse(t,2.48f,2.67f,2.76f,3.12f);
        if(p.sleep)return p.hip+V(-1.2f-3.91f*sinf(4.21f*u),-.23f-(p.hip.y-.773f)*smooth(0,.51f,u),2.71f*(1-cosf(3.08f*u)));
        float spring=smooth(-.23f,.2f,d)*(1-.285f*smooth(.19f,.73f,d));
        return p.hip+V(-1.25f-4.76f*hook-1.72f*u-1.93f*spring*u-5.43f*lobe*spring,
               .43f-.87f*hook+u*u*(4.645f-1.96f*p.load-4.f*spring)+lobe*(.45f*wag+.47f*twitch),
               -.13f+1.26f*u+1.426f*u*wag+1.412f*lobe*twitch);
    };
    skin(15,44,[&](float u,float v){
        V d=unit(pt(v+.001f)-pt(v-.001f)),a=unit(cross(d,V(0,0,1))),b=cross(d,a);
        float r=(.438f-.099f*v+.13f*sin(PI*v))*sqrtf(1-.999f*smooth(.945f,1,v));
        return pt(v)+(a*cosf(2*PI*u)+b*sinf(2*PI*u))*r;
    },[](float u,float v){return v>.84f?white:ink;});
}
inline void torso(float t,Pose p){
    V h=p.hip,c=p.chest,f=p.head;
    float b=p.breath,part=p.air;
    Bone back[]={
      {h+V(-1.975f,0,0),.08f,.08f},
      {h+V(-1.62f,0,0),1.035f,1.13f},
      {h+V(-.742f,.06f,0),1.592f,1.72f},
      {h,1.67f,1.83f},
      {mix(h,c,.27f)+V(0,.16f-.28f*part,0),1.56f+b,1.67f+b},
      {mix(h,c,.58f)+V(0,.164f-.34f*part,0),1.51f-.16f*part+b,1.66f-.21f*part+b},
      {mix(h,c,.87f),1.679f+b-.13f*part,1.66f+b},
      {c+V(.22f,0,0),1.66f+b,1.655f+b},
      {mix(c,f,.47f),1.53f,1.52f},
      {mix(c,f,.71f),1.37f,1.36f},
      {f,1.02f,.965f}};
    skin(34,40,[&](float u,float v){
        Bone a=spline(back,v);
        float k=6.f/17,a0=(u-.5f)*2,span=fabsf(a0);
        float width=.03f+.749f*smooth(.538f,.676f,v)+.49f*smooth(.66f,.98f,v);
        float w=PI+copysignf(span<k?width*span/k:width+(PI-width)*(span-k)/(1-k),a0);
        float blade=.163f*pulse(v,.55f,.685f,.728f,.82f)*sinf(w)*sin(2*w);
        return a.p+V(-.382f*std::max(0.f,v-.68f)*cosf(w),(a.h+blade)*cosf(w),a.w*sinf(w));
    },[](float u,float v){return v>.547f&&fabsf(2*u-1)<6.f/17?white:ink;});
    // Embroidered collar, inlaid brass trim and lagged little jingle bell.
    V collar=mix(c,f,.53f);
    push(collar,ry(1.22f)*rx(.675f+.23f*p.load));
    cone(V(0,-.188f,0),V(0,.188f,0),1.611f,1.571f,jade,36);
    ring(V(0,-.136f,0),1.61f,.034f,bell,R(),36,5);
    ring(V(0,.135f,0),1.598f,.034f,bell,R(),36,5);
    float drift=.24f*p.swat-.51f*p.air+.37f*pulse(t,hit+.01f,hit+.289f,hit+.35f,hit+.60f);
    push(V(-.48f,-.12f,1.537f),rz(drift)*rx(-.65f));
    ring(V(0,-.103f,.048f),.156f,.046f,bell,rx(PI/2),16,6);
    oval(V(0,-.476f,.111f),V(.335f,.335f,.335f),bell,R(),18,12);
    ring(V(0,-.476f,.111f),.335f,.023f,bell,R(),20,6);
    oval(V(-.123f,-.62f,.385f),V(.062f,.062f,.042f),soot,R(),10,6);
    pop();pop();
}
inline void stride(float t,Pose p){
    for(int s:{-1,1}){
        float side=s,d=t-hit;
        // Front leg: scapula tracks hand, elbow folds toward ribcage.
        V hand=s>0?p.hand:p.other;
        float step=s>0?pulse(d,-.304f,-.14f,.111f,.312f):pulse(d,-.17f,.01f,.172f,.36f);
        if(s>0)for(int frame:{4,34,84,164,244})step=std::max(step,pulse(t-frame/24.f,-.34f,-.08f,.09f,.43f));
        float raise=std::max(step,s>0?p.swat:0.f);
        float yaw=s>0?-.19f*(1-step):-.29f;
        float pitch=s>0?-.243f*p.swat+.28f*pulse(d,-.286f,-.126f,-.111f,-.021f):-.272f*step;
        V shoulder=p.chest+V(.194f+.529f*raise,.53f+raise*.097f,side*1.006f);
        V wrist=hand+ry(yaw)*rz(pitch)*V(-.443f,.181f,0);
        float fold=1-smooth(2.81f,4.96f,len(wrist-shoulder));
        V elbow=mix(shoulder,wrist,.569f)+V(-1.079f*fold,-.453f-.18f*fold,.224f*side);
        Bone fore[]={
          {shoulder+V(-.40f,.593f,-.20f*side),.32f,.33f},
          {shoulder,.889f,.738f},
          {mix(shoulder,elbow,.54f),.799f,.719f},
          {elbow,.645f,.564f},
          {mix(elbow,wrist,.45f),.518f,.514f},
          {wrist,.429f,.497f},
          {hand,.346f,.445f}};
        limb(fore,.79f);
        paw(hand,yaw,pitch,sat(1-2*(hand.y-.435f)),raise);
        // Hindleg: knee forward, hock behind, rolling off the toes.
        float hitch=.059f*(s>0);
        float kick=p.sleep?0.f:smooth(.034f+hitch,.68f+hitch,d);
        V pad=p.sleep?p.hip+V(1.67f,-p.hip.y+.435f,side*1.725f)
                      :V(-11.99f+7.21f*kick,.435f+1.029f*sinf(PI*kick),-4.54f+side*1.642f+1.88f*kick);
        float stride=p.sleep?0.f:pulse(d,-.17f,.152f,.242f,.51f);
        V pelvis=p.hip+V(-.12f,.36f,side*1.018f),ankle=pad+V(-.555f,.195f,0);
        V knee=mix(pelvis,ankle,.386f)+V(1.203f*(1-stride),-.025f,.290f*side);
        V hock=mix(knee,ankle,.731f)+V(-1.55f*(1-stride),.066f,.092f*side);
        Bone hind[]={
          {pelvis+V(-.07f,.235f,-.26f*side),.23f,.18f},
          {pelvis,.819f,.73f},
          {mix(pelvis,knee,.536f),.952f,.81f},
          {knee,.856f,.773f},
          {mix(knee,hock,.576f),.68f,.611f},
          {hock,.407f,.438f},{ankle,.426f,.461f},{pad,.3f,.38f}};
        // Haunch rolls over the hip joint as the leg extends. Cap the hock
        // separately so an acutely bent joint keeps a soft silhouette.
        V axis=knee-pelvis;
        float L=len(axis);
        oval(mix(pelvis,knee,.39f)+V(-.08f,.039f,-.11f*side),
             V(1.228f+.21f*L,1.167f-.24f*stride,1.016f),ink,
             ry(-atan2f(axis.z,axis.x))*rz(asinf(axis.y/L)),22,14);
        oval(hock,V(.532f,.486f,.489f),ink,R(),16,10);
        limb(hind,.84f);
        paw(pad,-.18f,0,1-kick*(1-kick)*4,0);
    }
}
} // namespace tux
inline void cat(float t){
    tux::Pose p=tux::pose(t);
    tux::tail(t,p);
    tux::torso(t,p);
    tux::stride(t,p);
    push(p.head,ry(p.yaw)*rx(p.pitch)*rz(p.roll));
    tux::skull();
    for(int i=0;i<2;i++){
        float s=i?1.f:-1.f;
        tux::ear(s,p.bank[i],p.swivel[i],p.fold[i]);
        tux::eye(s,p.open,p.dilate,p.gx,p.gy);
    }
    tux::muzzle(p.reach,p.air+.29f*p.swat+.054f*sinf(t*5.f),p.sleep?.34f:.0f);
    pop();
}

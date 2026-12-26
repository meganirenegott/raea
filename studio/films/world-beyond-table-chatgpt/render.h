#pragma once
#include "scene.h"
namespace camera {
int W,H,S;
struct Pixel{float iz;int id;float u,v;};
vector<Pixel> pix,gls;
vector<float> shadow;
vector<V> color;
vector<unsigned char> output;
R view,lamp;V eye,source;
float focal,ss,focus;
V sun=unit(V(-.74,1,.37));
float haze=0; V track;
float sq(float x){return x*x;}
float quart(float x){x*=x;return x*x;}
float pow16(float x){return quart(quart(x));}
uint32_t hash(uint32_t x){x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return x;}
float noise(int x,int y){return (hash(x*31u+y*339119u)&65535)/65535.f;}
float quicksin(float v){float x=v*(1/(2*PI));x-=floorf(x+.5f);return x*(8-16*abs(x));}
R basis(V z){V x=unit(cross({0,1,0},z));return {x,cross(z,x),z};}
V project(V p){V q=view.inv(p-eye);float d=-1/q.z;return {W*.5f+q.x*d*focal,H*.5f-q.y*d*focal,d};}
V light(V p){V q=lamp.inv(p-source);return {S*.5f+ss*q.x,S*.5f+ss*q.y,q.z};}
template<bool sunpass>
void fill(V a,V b,V c,int id,vector<Pixel>&target,V ta={0,0,0},V tb={1,0,0},V tc={0,1,0}){
 int w=sunpass?S:W,h=sunpass?S:H;
 int x0=max(0,(int)ceilf(min({a.x,b.x,c.x}))),x1=min(w-1,(int)floorf(max({a.x,b.x,c.x})));
 int y0=max(0,(int)ceilf(min({a.y,b.y,c.y}))),y1=min(h-1,(int)floorf(max({a.y,b.y,c.y})));
 if(x0>x1||y0>y1)return;
 V e=b-a,f=c-a;
 float denom=e.x*f.y-f.x*e.y;if(abs(denom)<1e-8f)return;
 float sx=f.y/denom,sy=-f.x/denom,tx=-e.y/denom,ty=e.x/denom;
 for(int y=y0;y<=y1;y++){
  float u0=sy*(y-a.y),v0=ty*(y-a.y);
  int left=x0,right=x1;
  if(x1-x0>=12){
   float xmin=1e12f,xmax=-xmin;
   auto cut=[&](V a,V b){
    if((a.y<=y&&y<=b.y)||(b.y<=y&&y<=a.y)){
     if(a.y==b.y){xmin=x0;xmax=x1;return;}
     float xx=a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y);
     xmin=min(xmin,xx);xmax=max(xmax,xx);
    }
   };
   cut(a,b);cut(b,c);cut(c,a);
   if(xmin>xmax)continue;
   left=max(left,int(xmin)-1);right=min(right,int(xmax)+1);
  }
  for(int x=left;x<=right;x++){
   float u=u0+sx*(x-a.x),v=v0+tx*(x-a.x);
   if(x1-x0<12||x<=left+2||x>=right-2)if(u<-.000001f||v<-.000001f||u+v>1.000001f)continue;
   float z=a.z+e.z*u+f.z*v;int i=y*w+x;
   if constexpr(sunpass){shadow[i]=max(shadow[i],z);}
   else if(z>target[i].iz){
    V k=(tb.x==1&&tc.y==1)?V(u*b.z,v*c.z):ta*((1-u-v)*a.z)+tb*(u*b.z)+tc*(v*c.z);
    target[i]={z,id,k.x/z,k.y/z};
   }
  }
 }
}
void raster(int id){
 auto &t=mesh[id];bool glass=t.m.k==GLASS;auto &target=glass?gls:pix;
 if(!glass&&t.m.k!=GLOW)fill<true>(light(t.a),light(t.b),light(t.c),id,pix);
 V p[]={t.a,t.b,t.c},v[]={{0,0,0},{1,0,0},{0,1,0}};
 float a[3];int n=0;
 for(int k=0;k<3;k++){a[k]=dot(eye-p[k],view.z)-.15f;n+=a[k]>=0;}
 if(!n)return;
 if(n==3){fill<false>(project(p[0]),project(p[1]),project(p[2]),id,target);return;}
 V q[5],s[5];int j=0;
 for(int k=0;k<3;k++){
  int l=(k+1)%3;
  if(a[k]>=0){q[j]=project(p[k]);s[j++]=v[k];}
  if((a[k]>=0)!=(a[l]>=0)){
   float u=a[k]/(a[k]-a[l]); q[j]=project(mix(p[k],p[l],u));s[j++]=mix(v[k],v[l],u);
  }
 }
 for(int i=2;i<j;i++)fill<false>(q[0],q[i-1],q[i],id,target,s[0],s[i-1],s[i]);
}
float shade(V p,V n){
 V v=light(p+n*(.97f/ss));int x=floorf(v.x),y=floorf(v.y);
 if(x<2||y<2||x>S-4||y>S-4)return 1;
 float z=v.z+1.25f/ss;
 float a=v.x-x,b=v.y-y;
 float sum=0;
 for(int j=-1;j<=2;j++){
  float *s=&shadow[(y+j)*S+x];
  float w=(j==-1?1-b:j==2?b:1);
  sum+=w*((s[-1]>z)*(1-a)+(s[0]>z)+(s[1]>z)+(s[2]>z)*a);
 }
 return 1-sum*(1.f/9);
}
float occlusion(int x,int y,float depth,V n){
 V nv=view.inv(n);
 float s=focal/depth,sum=0;
 for(auto v: {V(.065,.071,0),V(-.086,.026,0),V(.012,-.09,0),V(.26,-.046,0),V(-.12,.25,0),V(-.2,-.19,0),V(.32,.48,0),V(-.67,.13,0),V(.04,-.59,0),V(.98,-.57,0),V(-.46,-1,0),V(-.36,1,0)}){
  int dx=roundf(v.x*s),dy=roundf(v.y*s);
  if((unsigned)(x+dx)>=W||(unsigned)(y+dy)>=H)continue;
  float d=pix[(y+dy)*W+x+dx].iz;
  if(d<.001f)continue;
  float z=1/d;V dv={((x-W*.5f)*(z-depth)+dx*z)/focal,((H*.5f-y)*(z-depth)-dy*z)/focal,depth-z};
  float l=dot(dv,dv);
  sum+=sat(dot(nv,dv)/sqrt(.001f+l)-.07f)/(1+.6f*l);
 }
 return max(.39f,1-.142f*sum);
}
V normal(Pixel k,V ray){
 auto &t=mesh[k.id];V n=unit(t.n+(t.d-t.n)*k.u+(t.e-t.n)*k.v);return dot(n,ray)>0?n:-n;
}
V texture(V p,V n,Mat mat,float depth){
 float X=p.x,Y=p.y,Z=p.z;int m=mat.k;V c=rgb(mat.rgb);
 if(m==WOOD){
  float y=Y*1.13f+Z;
  float a=y*7+.84f*quicksin(X*.49f+y*.61f)+.84f*quicksin(y*3+X*.16f)+quicksin(X*.21f+y*2);
  float b=quicksin(a*2.4f+1.8f*quicksin(a*.23f)+quicksin(.85f*X));
  float u=1+.055f*quicksin(a)+(.043f*b-.085f*quart(sat(-b)))*smooth(12,45,focal/depth)+.024f*quicksin(a*7.4f)*smooth(56,120,focal/depth);
  c=c*u;
 }else if(m==RUBBER){
  V q=p-orb;float d=abs(dot(stripe,V(q.x/rubberSize.x,q.y/rubberSize.y,q.z/rubberSize.z)));
  float w=.0009f+.7f*depth/focal;
  float cream=1-smooth(.115f-w,.115f+w,d)+.87f*smooth(.149f-w,.149f+w,d)*(1-smooth(.169f-w,.169f+w,d));
  c=mix(c,{255,226,167},sat(cream));
 }else if(m==FABRIC||m==FUR){
  float u=quicksin((X+Z)*110+quicksin(30*Y+Z)*2)*quicksin((Y+Z)*130+X*18);
  c=c*(1+u*.062f*smooth(53,102,focal/depth));
 }else if(m==WALL){
  float u=quicksin(X*1.6f+Y*1.1f)*quicksin(X*1.6f-Y*1.1f);
  c=c*(.96f+.08f*u+.16f*quart(u));
 }
 return c;
}
V lit(int x,int y){
 int i=y*W+x;auto k=pix[i];if(k.iz<1e-6f)return {52,74,81};
 float depth=1/k.iz;
 V ray=view*V((W*.5f-x)/focal,(y-H*.5f)/focal,1),p=eye-ray*depth;ray=unit(ray);
 V n=normal(k,ray);Mat mat=mesh[k.id].m;int m=mat.k;
 V c=texture(p,n,mat,depth);
 float rnd=noise(x,y)-.5f;
 float nd=max(dot(n,sun),0.f);
 float vis=nd>0?shade(p,n):0,ao=depth-focus>12?1:occlusion(x,y,depth,n);
 if(m==RUBBER)vis*=1-.72f*smooth(32.44,33.44,filmTime)*(1-smooth(33.5,33.73,filmTime))*smooth(64.1,66.3,p.x);
 if(m!=RUBBER&&abs(p.x-orb.x)<1.6f&&abs(p.y-orb.y)<1.42f&&abs(p.z-orb.z)<1.6f)ao*=.5f+.5f*smooth(.85,1.43,len(p-orb));
 float t=smooth(-.38f,.12f,quicksin(.33f*(p.x+.74f*p.y)+.22f*p.z));
 float beam=(.64f+.36f*t);
 float diff=vis*sqrt(nd)*beam;
 float rim=quart(1-sat(dot(ray,n)));
 V fill=mix({.5,.36,.32},{.49,.62,.71},sat(n.y*.65f+.46f));
 fill=fill*V(1-.24f*haze,1,1+.13f*haze);
 V illum=fill*ao+V(.84,.692,.48)*(diff*(.67f+.33f*ao));
 V result=c*illum;
 float a=sat(dot(n,unit(sun+ray))),h=pow16(a);
 V refl=n*(2*dot(n,ray))-ray;
 float back=sat(dot(n,V(.64f,.66f,-.72f))),spec=0;
 float glint=pow16(sat(.966f*refl.y+.2f*refl.x));
 if(m==BRASS||m==STEEL){
  float e=quicksin(7*refl.y+.3f*refl.x);
  result=result*(.6f+.44f*sat(refl.y+.12f)+.16f*e+.17f*quicksin(refl.y*16))+c*((.35f+.54f*e)*quart(sat(e))+.18f*back)*ao;
  spec=vis*quart(h)*270+glint*110+rim*51;
 }else if(m==CERAMIC||m==RUBBER){
  spec=vis*(h*22+quart(h)*(m==CERAMIC?123:58))+glint*32+rim*33;
  if(m==RUBBER){result+=V(32,3,1)*ao+V(39,7,2)*(1-vis);result+=V(42,16,5)*(back*back);}
 }else if(m==WOOD)spec=vis*(h*20+quart(h)*18)+rim*16;
 else if(m==FUR)spec=back*back*22+rim*37;
 else spec=vis*h*14+rim*10;
 result+=V(1,.89f,.65f)*(spec+back*back*(11+rim*65)*ao);
 result+=V(1,.78,.48)*(rim*back*32);
 result=result*(1+rnd*(m==FUR?.059f:m==RUBBER?.011f:m==FABRIC?.05f:m==WOOD?.016f:.006f));
 if(m==GLOW)result=c*1.4f;
 float fog=sat((depth-focus-2)*.0105f);
 result=mix(result,V(41,66,80)+V(34,19,6)*t,fog*.78f);
 return result;
}
void glass(int i){
 auto k=gls[i];if(k.iz<=pix[i].iz)return;
 int x=i%W,y=i/W;V ray=unit(view*V((W*.5f-x)/focal,(y-H*.5f)/focal,1)),n=normal(k,ray);
 float rim=1-sat(dot(n,ray)); V r=n*(2*dot(n,ray))-ray;
 float shine=pow16(sat(dot(r,sun)))+pow16(sat(quicksin(9*r.x)))*sat(.6f+r.y);
 V tint=rgb(mesh[k.id].m.rgb);
 color[i]=mix(color[i]*V(.58,.79,.88),tint,.24f+.6f*rim)+V(182,211,207)*(shine+.54f*sq(rim));
}
unsigned char tone(float c){
 if(c>202)c=202+53*(c-202)/(c-149);
 return (unsigned char)max(0.f,c);
}
void finish(int x,int y){
 int i=y*W+x;
 V col=color[i];float d=pix[i].iz;
 float def=sat((focus*d<1?1-focus*d:focus*d-1)-.17f);
 int b=roundf(def*W*.00088f);
 if(b>0&&x>b&&x<W-b-1&&y>b&&y<H-b-1&&gls[i].iz<=d){
  V tmp=col;float count=1;
  for(auto v:{V(.28,.42),V(-.64,-.12),V(.65,-.53),V(-.36,.76),V(-.23,-.9),V(.92,.19),V(-.82,.46),V(.18,-.41)}){
   int k=i+(int)roundf(b*v.x)+W*(int)roundf(b*v.y);
   if(pix[k].iz<=d+.13f/focus){tmp+=color[k];count++;}
  }col=tmp/count;
 }else if(x&&y&&x<W-1&&y<H-1){
  V a=color[i-1]+color[i+1],b=color[i-W]+color[i+W];V dif=col*4-a-b;
  float u=sat(dot(dif,dif)/18000)*.104f;
  col+=dif*(-u);
 }
 // A short panning shutter. Keep the tracked subject sharp.
 if(d>0 && (abs(track.x)+abs(track.y))>.012 && mesh[pix[i].id].m.k!=RUBBER){
  int u=roundf(std::clamp(track.x*d*focal*.006f,-1.f,1.f)),v=roundf(std::clamp(-track.y*d*focal*.006f,-1.f,1.f));
  if((u||v)&&x>8&&x<W-9&&y>8&&y<H-9){
   int k=u+v*W;
   col=col*.82f+(color[i-k]+color[i+k])*.09f;
  }
 }
 float r=sq(x/float(W)-.5f)+.78f*sq(y/float(H)-.5f);
 float v=1.045f-.69f*r-.51f*r*r;
 col=col*v+V(3,4,8);
 output[i*3]=tone(col.x);output[i*3+1]=tone(col.y);output[i*3+2]=tone(col.z);
}
void draw(Shot sh,int width){
 W=width;H=W*9/16;S=W<700?416:1664;
 eye=sh.eye;view=basis(unit(eye-sh.aim))*rz(sh.roll);
 focus=len(eye-orb);focal=.5f*H/tanf(sh.fov*PI/360);
 lamp=basis(sun);ss=S/max(34.f,focus*2.25f);
 source=lamp.inv(orb)*ss+V(.5,.5,.5);
 source=lamp*(V(floorf(source.x),floorf(source.y),floorf(source.z))/ss);
 pix.assign(W*H,{});gls.assign(W*H,{});color.resize(W*H);output.resize(W*H*3);
 shadow.assign(S*S,-1e8);
 for(int j=0;j<(int)mesh.size();j++)raster(j);
 #pragma omp parallel for schedule(static)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++)color[y*W+x]=lit(x,y);
 #pragma omp parallel for schedule(static)
 for(int i=0;i<W*H;i++)glass(i);
 #pragma omp parallel for schedule(static)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++)finish(x,y);
}
}

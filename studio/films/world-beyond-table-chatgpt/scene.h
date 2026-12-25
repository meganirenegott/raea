#pragma once
#include <bits/stdc++.h>
using std::sin; using std::cos; using std::sqrt; using std::abs;using std::min;using std::max;using std::vector;using std::isfinite;
constexpr float PI=3.14159265358979323846f;
struct V{
 float x,y,z;
 constexpr V(float a=0,float b=0,float c=0):x(a),y(b),z(c){}
 V operator+(V v)const{return {x+v.x,y+v.y,z+v.z};}
 V operator-(V v)const{return {x-v.x,y-v.y,z-v.z};}
 V operator-()const{return {-x,-y,-z};}
 V operator*(float v)const{return {x*v,y*v,z*v};}
 V operator/(float v)const{return *this*(1.f/v);}
 V operator*(V v)const{return {x*v.x,y*v.y,z*v.z};}
 V& operator+=(V v){return *this=*this+v;}
 V& operator-=(V v){return *this=*this-v;}
};
V operator*(float s,V v){return v*s;}
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
float len(V a){return sqrt(dot(a,a));}
V unit(V a){return a/sqrt(max(1e-22f,dot(a,a)));}
float sat(float x){return min(1.f,max(0.f,x));}
float smooth(float a,float b,float x){float u=sat((x-a)/(b-a));return u*u*(3-2*u);}
float mix(float a,float b,float t){return a+(b-a)*t;}
V mix(V a,V b,float t){return a+(b-a)*t;}
struct R{
 V x={1,0,0},y={0,1,0},z={0,0,1};
 V operator*(V v)const{return x*v.x+y*v.y+z*v.z;}
 R operator*(R r)const{return {*this*r.x,*this*r.y,*this*r.z};}
 V inv(V v)const{return {dot(x,v),dot(y,v),dot(z,v)};}
};
R rx(float a){float c=cos(a),s=sin(a);return {{1,0,0},{0,c,s},{0,-s,c}};}
R ry(float a){float c=cos(a),s=sin(a);return {{c,0,-s},{0,1,0},{s,0,c}};}
R rz(float a){float c=cos(a),s=sin(a);return {{c,s,0},{-s,c,0},{0,0,1}};}
enum Kind{PLAIN,WOOD,BRASS,FABRIC,CERAMIC,GLOW,GLASS,FUR,WALL,STEEL,RUBBER};
struct Mat {int rgb,k; Mat(int c=0,int j=0):rgb(c),k(j){}};
V rgb(int c){return V((c>>16)&255,(c>>8)&255,c&255);}
struct Face{V a,b,c,n,d,e; Mat m;};
struct Frame{V p;R r;};
static Frame coord;
static vector<Frame> chain;
static vector<Face> mesh;
void push(V p,R r=R()){chain.push_back(coord);coord={coord.p+coord.r*p,coord.r*r};}
void pop(){coord=chain.back();chain.pop_back();}
void tri(V a,V b,V c,V n,V d,V e,Mat m){
 auto &r=coord.r;auto &p=coord.p;
 mesh.push_back({p+r*a,p+r*b,p+r*c,r*n,r*d,r*e,m});
}
void tri(V a,V b,V c,Mat m){V n=unit(cross(b-a,c-a));tri(a,b,c,n,n,n,m);}
void quad(V a,V b,V c,V d,Mat m){tri(a,b,c,m);tri(c,d,a,m);}
void sqn(V a,V b,V c,V d,V j,V k,V l,V h,Mat m){
 tri(a,b,c,j,k,l,m);tri(c,d,a,l,h,j,m);
}
void box(V p,V s,Mat m,R r=R()){
 V b[]={r.x*s.x*.5f,r.y*s.y*.5f,r.z*s.z*.5f};
 for(int i=0;i<3;i++)for(int j:{-1,1}){V a=p+b[i]*j,u=b[(i+1)%3],v=b[(i+2)%3];quad(a-u-v,a+u-v,a+u+v,a-u+v,m);}
}
V circ(float a){return {cos(a),0,sin(a)};}
void oval(V p,V s,Mat m,R r=R(),int sides=20,int stacks=12){
 V ir=V(1/s.x,1/s.y,1/s.z);
 V a[512],n[512];
 for(int j=0;j<=stacks;j++){
  float th=PI*(j/float(stacks)-.5f),sn=sin(th),cs=cos(th);V u,v,b,d;
  for(int i=0;i<=sides;i++){
   V g=circ(i*(2*PI/sides))*cs+V(0,sn,0),o=p+r*(g*s),q=r*unit(g*ir);
   if(i&&j)sqn(b,a[i],o,u,d,n[i],q,v,m);
   if(j){b=a[i];d=n[i];}u=a[i]=o;v=n[i]=q;
  }
 }
}
void cone(V a,V b,float l,float h,Mat m,int sides=16){
 V n=unit(b-a),u=unit(cross(n,abs(n.y)>.9?V(1,0,0):V(0,1,0))),v=cross(n,u),w=u,d=unit(w+n*((l-h)/max(.0001f,len(b-a))));
 for(int i=1;i<=sides;i++){
  float t=i*(2*PI/sides);V z=u*cos(t)+v*sin(t),k=unit(z+n*((l-h)/max(.0001f,len(b-a))));
  sqn(a+w*l,a+z*l,b+z*h,b+w*h,d,k,k,d,m);
  if(l>0)tri(a,a+w*l,a+z*l,-n,-n,-n,m);
  if(h>0)tri(b,b+w*h,b+z*h,n,n,n,m);
  w=z;d=k;
 }
}
void rod(V a,V b,float s,Mat m,int n=12){cone(a,b,s,s,m,n);}
void ring(V p,float s,float w,Mat m,R r=R(),int sides=32,int minor=8){
 V y=r.y,prev=r.x;
 for(int i=1;i<=sides;i++){
  V h=r*circ(i*(2*PI/sides)),u=prev,v=h;
  for(int j=1;j<=minor;j++){
   float t=j*(2*PI/minor);V a=prev*cos(t)+y*sin(t),b=h*cos(t)+y*sin(t);
   sqn(p+prev*s+u*w,p+h*s+v*w,p+h*s+b*w,p+prev*s+a*w,u,v,b,a,m);
   u=a;v=b;
  }prev=h;
 }
}
struct Shot{V eye,aim;float fov=40,roll=0;};
V orb, stripe, rubberSize(1,1,1);
float filmTime;

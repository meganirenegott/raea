#pragma once
// Rear set in inches. Common floor and wall coordinates continue through the cuts.
// Set dressing never follows the lens. The hero unit owns the apron z > -11.
namespace StudioSet {
inline Mat oak(){return Mat(0x895231,WOOD);}
inline Mat nut(){return Mat(0x5a3425,WOOD);}
inline Mat gold(){return Mat(0xdba959,BRASS);}
inline Mat blue(){return Mat(0x173640,WOOD);}
inline float seed(unsigned n){
    n=(n ^ 76u)*0x9e3779b9u; n=(n^(n>>16))*0x7feb352du;
    return float(n&0xffff)/65536.f;
}
// Fine applied ornaments. Face is in the XY plane.
inline void panel(float x,float y,float z,float w,float h,Mat m){
    quad(V(x-w*.5f,y-h*.5f,z),V(x+w*.5f,y-h*.5f,z),
         V(x+w*.5f,y+h*.5f,z),V(x-w*.5f,y+h*.5f,z),m);
}
inline void cutout(V a,V b,V c,V d,Mat m){ quad(a,b,c,d,m); }
inline void diamond(float x,float y,float z,float w,float h,Mat m){
    cutout(V(x-w,y,z),V(x,y-h,z),V(x+w,y,z),V(x,y+h,z),m);
}
inline void profile(float x,float y,float z,float r0,float r1,float height,Mat m,int sides=14){
    cone(V(x,y,z),V(x,y+height,z),r0,r1,m,sides);
}
inline void trim(float x,float y,float z,float w,float h,float thick,Mat m){
    for(int s:{-1,1}){
        box(V(x,y+s*(h-thick)*.5f,z),V(w,thick,thick),m);
        box(V(x+s*(w-thick)*.5f,y,z),V(thick,h-2*thick,thick),m);
    }
}
inline void disc(float x,float y,float z,float radius,Mat m,int n=24){
    V p(x+radius,y,z);
    for(int i=1;i<=n;i++){
        float a=i*2*PI/n; V q(x+radius*cosf(a),y+radius*sinf(a),z);
        tri(V(x,y,z),p,q,m);p=q;
    }
}
inline void sun(float x,float y,float z,float r,Mat m){
    for(int i=0;i<16;i++){
        float a=i*PI/8;
        V u(cosf(a),sinf(a),0),v(-u.y,u.x,0),p(x,y,z);
        quad(p+u*(r*.47f),p+(u*.61f-v*.065f)*r,p+u*(i%2?.81f:1.f)*r,p+(u*.61f+v*.065f)*r,m);
    }
    disc(x,y,z,r*.39f,m,20);
}
// The same brass path of the sun recurs as textile, inlay, painting, and dial.
inline void rug(float x,float w,int ground,int accent){
    push(V(x,-34.86f,2),rx(-PI*.5f));
    box(V(0,0,-.07f),V(w,56,.14f),Mat(ground,FABRIC));
    for(int i=0;i<3;i++){
        float inset=i==0?1:i==1?2.25f:6.1f,d=i==1?.7f:.22f;
        for(int s:{-1,1}){
            panel(0,s*(28-inset),.025f,w-2*inset+d,d,Mat(accent,FABRIC));
            panel(s*(w*.5f-inset),0,.025f,d,56-2*inset-d,Mat(accent,FABRIC));
        }
    }
    for(int s:{-1,1}){
        for(float i=-w*.5f+4.1f;i<w*.5f-3;i+=4.75f)
            diamond(i,23.8f*s,.025f,1.75f,1.18f,Mat(accent,FABRIC));
        for(int j=-4;j<=4;j++)
            diamond(s*(w*.5f-4.1f),j*4.75f,.025f,1.18f,1.75f,Mat(accent,FABRIC));
        for(int i=-37;i<=37;i++){
            float l=1.45f+seed(i)*.8f;
            panel(s*(w+l)*.5f,i*.74f,-.036f,l,.37f,Mat(0xbda675,FABRIC));
        }
    }
    for(int j=-2;j<=2;j++)for(int i=-3;i<=3;i++){
        float u=w*.115f*i, v=j*8;
        if(i*i+j*j>2) {
            diamond(u,v,.03f,2.15f,3.25f,Mat(accent,FABRIC));
            diamond(u,v,.05f,1.10f,2.44f,Mat(ground,FABRIC));
        }
    }
    sun(0,0,.08f,12,Mat(accent,FABRIC));
    pop();
}
inline void shell(){
    box(V(120,-36,20),V(768,1,176),nut());
    const int boards[]={0x9d653c,0x97623d,0x915e39,0x925739,0xa36e44};
    for(int k=0;k<24;k++){
        float ph=27*(k%3);
        for(int i=-2;i<=4;i++)
            box(V(i*82+ph,-35.25f,7*k-39),V(81.91f,.5f,6.92f),Mat(boards[(i*3+k*7+50)%5],WOOD));
    }
    rug(-7,73,0x244b52,0x997654); rug(168,90,0x503b45,0xa67a4d);
    const float edges[]={-165,32,113,225,460};
    const int hue[]={0x29575a,0x527878,0x2a4259,0x356061};
    const int mark[]={0x376664,0x60817c,0x3b5264,0x3e6969};
    for(int k=0;k<4;k++){
        float x=(edges[k]+edges[k+1])*.5f,w=edges[k+1]-edges[k];
        box(V(x,19,-43),V(w,108,2),Mat(hue[k],WALL));
        box(V(x,-20,-41.7f),V(w,30,.6f),k==2?nut():blue());
        box(V(x,-32.9f,-41.23f),V(w,4.2f,.8f),nut());
        box(V(x,-5.25f,-41.1f),V(w,1.25f,2.4f),nut());
        box(V(x,-5.9f,-40.25f),V(w,.23f,.25f),gold());
        for(float q=edges[k]+8;q<edges[k+1]-6;q+=15)
            trim(q,-18.5f,-41.13f,13,21,.64f,k==2?oak():Mat(0x345355,WOOD));
        // Soft, tonal palmettes. Use simple flat stamping for the wallpaper.
        for(int j=0;j<8;j++)for(float q=edges[k]+3+j%2*4;q<edges[k+1]-3;q+=8){
            if(q < -65 || q>352)continue;
            float y=j*8.25f-.5f;
            diamond(q,y,-41.95f,.55f,2.05f,mark[k]);
            for(int s:{-1,1})
                quad(V(q+s*.24f,y-.8f,-41.95f),V(q+s*1.5f,y+.14f,-41.95f),
                     V(q+s*1.82f,y+1.33f,-41.95f),V(q+s*.82f,y+.69f,-41.95f),mark[k]);
            diamond(q,y-2.2f,-41.95f,.68f,.39f,mark[k]);
        }
        if(k>0){
            float q=edges[k];
            box(V(q,18,-38.5f),V(4,106,7),nut());
            box(V(q,18,-34.8f),V(2,106,.55f),oak());
            for(float y:{-33.f,-5.f,39.f,43.f}){
                box(V(q,y,-38),V(5.6f,1.85f,8),oak());
                box(V(q,y+.87f,-37.8f),V(5.75f,.24f,8.24f),gold());
            }
        }
    }
}
// Stationary paintings assembled from original cut matte shapes.
inline void picture(float x,float y,float w,float h,float tilt,int theme=0){
    push(V(x,y,-41.45f),rz(tilt));
    Mat sky(theme?0x517474:0xd3aa76);
    box(V(),V(w,h,.72f),nut());
    trim(0,0,.53f,w,h,.69f,oak());
    trim(0,0,.63f,w-1.31f,h-1.31f,.23f,gold());
    panel(0,0,.4f,w-1.68f,h-1.68f,Mat(0xd4bf94,WALL));
    w=w*.5f-1.65f; h=h*.5f-1.65f;
    panel(0,0,.44f,2*w,2*h,sky);
    disc(w*.37f,h*.43f,.465f,h*.31f,theme?0xf2cca0:0xfce2a9);
    for(int j=0;j<3;j++){
        float z=.497f+j*.038f;
        Mat layer(j==2?0x1a333b:j==1?0x3e6567:0x858877);
        float prev=-.05f*h;
        for(int n=0;n<9;n++){
            float v=(seed(j*92+n)*.6f+.06f-j*.34f-.17f)*h;
            float u0=w*(-1+n*2.f/9), u1=w*(-1+(n+1)*2.f/9);
            quad(V(u0,-h,z),V(u1,-h,z),V(u1,v,z),V(u0,prev,z),layer); prev=v;
        }
    }
    for(int j=0;j<5;j++){
        float xx=w*(-.85f+.235f*j), h0=h*(.32f+seed(j+18)*.43f);
        tri(V(xx-.15f*w,-h,.62f),V(xx+.14f*w,-h,.62f),V(xx,-h0+h*.94f,.62f),0x152d33);
    }
    pop();
}
// Drawn-aside velvet folds with stitched selvedges. Wind displaces the hem
// and cannot move the rail or the stationary tiebacks.
inline void velvet(float x,float y,float w,float h,float t,int col){
    push(V(x,y,-37.8f));
    rod(V(-w*.72f,h*.5f+.45f,0),V(w*.72f,h*.5f+.45f,0),.36f,gold(),8);
    for(int s:{-1,1}){
        oval(V(s*w*.72f,h*.5f+.45f,0),V(.9f,.84f,.84f),gold(),R(),8,4);
        auto fold=[&](float u,float v){
            float drape=1-smooth(.02f,.705f,v)+smooth(.72f,1,v)*.3f;
            float ripple=.94f*cosf(8*PI*u)*(.45f+.55f*drape);
            float wave=sinf(t*.93f+3*u+s)*.45f*smooth(.74f,1,v);
            return V(s*w*(.59f-(.105f+.25f*drape)*u+wave*.025f),
                     h*(.5f-v)-ripple*v*v*.44f,1.95f+ripple+wave);
        };
        for(int i=0;i<19;i++){
            float u=i/19.f,r=(i+1)/19.f;
            for(int j=0;j<8;j++){
                float v=j/8.f,b=(j+1)/8.f;
                quad(fold(u,v),fold(u,b),fold(r,b),fold(r,v),Mat(i==18?0xb68d4f:col,FABRIC));
            }
        }
        box(V(s*w*.54f,-h*.207f,2.77f),V(w*.134f,1.1f,1.2f),gold(),rz(.18f*s));
        V knot(s*w*.485f,-h*.23f,3.15f);
        rod(knot,knot+V(.51f*s,-4,0),.092f,gold(),6);
        profile(knot.x+.51f*s,knot.y-6,knot.z,.62f,.21f,2,Mat(0xbd873f,FABRIC),8);
    }
    pop();
}
inline void windowSet(float x,float y,float w,float h,float t,int curtain){
    push(V(x,y,-39.94f));
    Mat frame(0x583324,WOOD);
    for(int j=0;j<36;j++){
        int cr=222+j*27/35,cg=153+j*81/35,cb=89+j*105/35;
        panel(0,h*((j+.5f)/36-.5f),.025f,w,h/36+.011f,Mat(cr*65536+cg*256+cb,GLOW));
    }
    trim(0,0,0,w+3,h+3,1.55f,frame);
    for(int j=-1;j<=1;j++)
        box(V(j*w*.25f,0,.56f),V(j?.6f:1.15f,h,.94f),frame);
    for(int s:{-1,1})
        box(V(0,s*h/6,.6f),V(w,.69f,1.15f),frame);
    box(V(0,-h*.5f-1.7f,1),V(w+5,1.25f,5),oak());
    pop();
    if(curtain)velvet(x,y-2,w+1,h+6,t,curtain);
}
// Turned vessels and individual, folded leaves.
inline void plant(float x,float y,float z,float r,int glaze=0xc18653,int count=11){
    push(V(x,y,z));
    Mat pot(glaze,CERAMIC);
    profile(0,0,0,r*.71f,r,r*1.3f,pot);
    profile(0,r*1.25f,0,r*1.05f,r*1.05f,r*.22f,pot);
    profile(0,r*1.465f,0,r*.91f,r*.91f,r*.04f,nut());
    for(int i=0;i<count;i++){
        float v=(i+.5f)/count;
        V vec=circ(i*2.4f+x*.114f), side=V(-vec.z,0,vec.x), up(0,1,0);
        V stem=up*(r*1.45f);
        V a=stem+(vec*(.47f+.37f*v)+up*(2.3f-1.77f*v))*r;
        V tip=a+(vec*(.78f+v)+up*(1.76f-2.54f*v))*r;
        Mat leaf(i%3==0?0x476945:i%3==1?0x527e51:0x73884b);
        rod(stem,a,r*.024f,leaf,5);
        V left=a,right=a,mid=a;
        for(int k=1;k<=5;k++){
            float f=k*.2f;
            V p=mix(a,tip,f)+up*(.58f*r*sinf(f*PI));
            V width=side*(r*.49f*sinf(f*PI));
            V l=p-width-up*(.13f*r*sinf(f*PI)),b=l+width*2;
            quad(left,mid,p,l,leaf);quad(mid,right,b,p,leaf);
            left=l;mid=p;right=b;
        }
    }
    pop();
}
inline void lamp(float x,float y,float z,float h,float rad){
    push(V(x,y,z));
    profile(0,0,0,rad*.68f,rad*.53f,h*.045f,gold());
    profile(0,h*.045f,0,rad*.49f,rad*.23f,h*.06f,nut());
    profile(0,h*.10f,0,.51f,.37f,h*.71f,gold(),10);
    oval(V(0,h*.62f,0),V(1.42f,2.53f,1.42f),Mat(0x28505a,CERAMIC),R(),10,6);
    profile(0,h*.76f,0,rad*.5f,rad*.43f,h*.17f,Mat(0xffcf87,GLOW));
    for(int j=0;j<32;j++){
        float a=j*PI/16,b=(j+1)*PI/16;
        V q=circ(a)*(j%2?1:.91f),u=circ(b)*(j%2?.91f:1);
        V p(0,h*.7f,0),w(0,h*.984f,0);
        quad(p+q*rad,p+u*rad,w+u*rad*.56f,w+q*rad*.56f,
             Mat(j%2?0xe3984e:0xf5ba68,GLOW));
    }
    for(float f:{.7f,.984f})
        profile(0,h*f-.17f,0,rad*(f<.8f?1.005f:.57f),rad*(f<.8f?1.005f:.57f),.37f,gold(),24);
    profile(0,.98f*h,0,.46f,.46f,h*.07f,gold(),8);
    rod(V(rad*.38f,h*.8f,0),V(rad*.38f,h*.51f,0),.075f,gold(),5);
    oval(V(rad*.38f,h*.51f,0),V(.36f,.68f,.36f),nut(),R(),7,4);
    pop();
}
inline void drawers(float x,float y,float z,float w,float h,float d,int n,int rows,Mat finish,Mat face){
    push(V(x,y,z));
    box(V(0,-h*.5f-.57f,0),V(w-.96f,h-1.14f,d-.5f),finish);
    box(V(0,-.65f,0),V(w+1,1.3f,d+1.8f),oak());
    box(V(0,-h+1,0),V(w,1.8f,d),finish);
    float ww=(w-1.75f)/n, hh=(h-3.35f)/rows;
    for(int i=0;i<n;i++)for(int j=0;j<rows;j++){
        float cx=(i-(n-1)*.5f)*ww,cy=-1.64f-(j+.5f)*hh;
        // One tray left ajar in the old parts chest.
        bool ajar=rows==6&&i==4&&j==2;
        float depth=d*.5f+(ajar?3.65f:0.f);
        float front=depth+.43f;
        if(ajar) {
            box(V(cx,cy,depth-2),V(ww-.74f,hh-.73f,4),nut());
            panel(cx,cy,front,ww-.31f,hh-.26f,face);
        }
        box(V(cx,cy,depth),V(ww-.31f,hh-.26f,.8f),face);
        if(hh>6)trim(cx,cy,front,ww-1.6f,hh-1.65f,.46f,finish);
        if(rows==6&&((i*j+i+j*2)%4!=1)) {
            panel(cx,cy+.93f,front+.09f,2.38f,.66f,Mat(0xcab085));
            panel(cx,cy+.93f,front+.10f,1.57f-.32f*(i%3),.13f,nut());
        }
        box(V(cx,cy,front+.14f),V(2.4f,1,.34f),gold());
        box(V(cx,cy-.09f,front+.52f),V(1.05f,.58f,.57f),gold());
    }
    pop();
}
inline void clock(float x,float y,float t){
    push(V(x,y,-38.28f));
    box(V(0,-7,0),V(11.8f,17,5.1f),oak());
    panel(0,-8,2.61f,9,13.5f,0x122831);
    trim(0,-8,2.76f,9.56f,14,.58f,nut());
    box(V(0,-15.7f,0),V(12.5f,1.05f,5.6f),nut());
    push(V(0,1.7f,2.97f),rz(.193f*sinf(PI*t)));
    rod(V(),V(0,-13.1f,0),.18f,gold(),7);
    oval(V(0,-13.1f,0),V(1.84f,1.84f,.5f),gold(),R(),14,6);
    pop();
    rod(V(0,0,-2.45f),V(0,0,3.49f),7.4f,nut(),24);
    ring(V(0,0,3.64f),6.04f,.45f,gold(),rx(PI*.5f),24,6);
    disc(0,0,3.54f,5.91f,Mat(0xe4c185,WALL),28);
    sun(0,0,3.57f,3.93f,Mat(0xb38849));
    for(int i=0;i<12;i++){
        float a=i*PI/6;
        box(V(-sinf(a)*4.84f,cosf(a)*4.84f,3.65f),V(.35f,1.12f,.16f),nut(),rz(a));
    }
    for(int i=0;i<3;i++){
        float a=i==2?-floorf(t)*PI/30:i==1?-PI*.30f-t*PI/1800:PI*.38f-t*PI/21600;
        box(rz(a)*V(0,i==0?1.01f:1.51f,3.87f+i*.21f),V(i==2?.14f:.4f,i==0?3.85f:5.47f,.18f),i==2?gold():blue(),rz(a));
    }
    pop();
}
inline void sofa(float x,float z){
    push(V(x,-35,z));
    Mat plush(0x2e5858,FABRIC),edge(0x193742,FABRIC);
    for(int s:{-1,1})for(int j:{-1,1})
        profile(s*17,0,j*10,.74f,1.26f,6,nut(),7);
    box(V(0,7,0),V(40,4,24),edge);
    box(V(0,5,0),V(41,1.3f,24.7f),nut());
    box(V(0,15,-9),V(39,19,6),plush,rx(-.11f));
    for(int k=-1;k<=1;k++){
        // Pillows have recessed brass tufting.
        oval(V(k*12,19,-5.6f),V(7.72f,9.8f,3.59f),plush,rx(-.16f),14,9);
        oval(V(k*12,20,-2.13f),V(.48f,.44f,.22f),gold(),R(),8,4);
        oval(V(k*12,10,2),V(7.66f,3.31f,10.52f),Mat(0x3d6660,FABRIC),R(),14,8);
    }
    for(int s:{-1,1}){
        box(V(s*19,11,0),V(5,9,22),edge);
        rod(V(s*19,15,-11),V(s*19,15,11),3.39f,plush,14);
        ring(V(s*19,15,11.05f),2.54f,.15f,Mat(0x927557,FABRIC),rx(PI*.5f),14,4);
        oval(V(s*19,15,11.08f),V(.62f,.62f,.34f),gold(),R(),8,4);
    }
    push(V(-11.4f,18,2),ry(.46f)*rz(-.23f));
    oval(V(),V(7,6.9f,3.23f),Mat(0xb17a44,FABRIC),R(),14,9);
    sun(0,0,3.24f,2.5f,Mat(0xe0b973,FABRIC));
    pop();
    pop();
}
inline void parlour(float t){
    windowSet(-27,16.8f,29,41,t,0x47364a);
    picture(0,14.3f,18,15,-.037f);
    picture(-2,29,11,9,.127f,1);
    clock(20.2f,22.5f,t);
    sofa(-18.5f,-25.8f);
    drawers(16.8f,-4.5f,-29,24,30.5f,15,2,3,nut(),oak());
    lamp(21.43f,-4.5f,-29,19.4f,5.74f);
    plant(9.83f,-4.5f,-27,3.23f,0xb8a16e);
    lamp(-51,-35,-25,54,9);
    plant(-61,-35,-30,6.1f,0xb88d5a,14);
}
inline void crocks(float x,float y,float z,float h,float r,int tint){
    Mat glaze(tint,CERAMIC);
    profile(x,y,z,r*.7f,r,h*.19f,glaze);
    profile(x,y+h*.19f,z,r,r,h*.48f,glaze);
    profile(x,y+h*.67f,z,r,r*.7f,h*.10f,glaze);
    profile(x,y+h*.77f,z,r*.7f,r*.76f,h*.055f,gold());
    profile(x,y+h*.825f,z,r*.8f,r*.44f,h*.085f,nut());
    profile(x,y+h*.91f,z,r*.24f,r*.21f,h*.09f,gold(),9);
    panel(x,y+h*.46f,z+r+.02f,1.16f*r,h*.24f,Mat(0xe0c893,WALL));
    diamond(x,y+h*.46f,z+r+.05f,r*.21f,h*.077f,blue());
}
inline void kitchen(float t){
    Mat paint(0x235462,WOOD), doors(0x41727a,WOOD),china(0xdfc995,CERAMIC);
    drawers(72.5f,-.8f,-29.8f,73.5f,34.2f,19,6,2,paint,doors);
    // Crackled splashback and a single quiet value behind the spoon.
    panel(55,12,-39,42,27,0x484f4d);
    panel(92,1,-39,33,4.3f,0x484f4d);
    int blueTile[]={0x65928e,0x6b938e,0x70948d,0x618886,0x739388};
    for(int j=0;j<7;j++)for(int i=0;i<11;i++)
        if(i<6||j==0)panel(37+6.63f*i,1+j*3.48f,-38.85f,6.47f,3.29f,Mat(blueTile[(i*3+7*j+i*j)%5],CERAMIC));
    for(float x:{43.f,65.f}){
        drawers(x+2,43,-33.2f,20.6f,25,10.2f,2,1,paint,doors);
        box(V(x+2,17.6f,-33.2f),V(21,1,11),nut());
        box(V(x+2,17,-32.5f),V(19,.37f,6),Mat(0xf2bb73,GLOW));
    }
    windowSet(92,20.98f,27,35,t,0);
    // The enamel rack, with hooks bent out of one piece of wire.
    rod(V(36,14,-31.4f),V(58,14,-31.4f),.26f,gold(),9);
    for(float x:{36.6f,57.4f})rod(V(x,14,-39),V(x,14,-31.4f),.34f,gold(),7);
    for(int j=0;j<3;j++){
        float x=39.2f+j*6.5f,r=j==1?3.1f:2.59f;
        push(V(x,13.4f,-31.4f),ry(-.42f+j*.48f));
        ring(V(0,.64f,0),.69f,.159f,gold(),rx(PI*.5f),10,4);
        rod(V(),V(0,-7,0),.34f,nut(),7);
        cone(V(0,-7,0),V(0,-7,1.97f),r,r*.86f,Mat(j==1?0x325664:0xcd8c50,j==1?CERAMIC:BRASS),20);
        disc(0,-7,1.98f,r*.68f,Mat(0xa87848,BRASS),18);
        pop();
    }
    crocks(57,-.8f,-27,5.84f,2.24f,0x94b2a1);
    crocks(61.7f,-.8f,-27,7.54f,2.24f,0xe5c99b);
    crocks(66.2f,-.8f,-27,5.84f,2.24f,0x94b2a1);
    plant(78,-.8f,-27,2.88f,0xc18c5b);
    plant(103.4f,-.8f,-30,3.21f,0xa9bca7,8);
    for(int j=0;j<7;j++){
        float x=91+.27f*sinf(3.84f*j),y=-.78f+j*.79f;
        profile(x,y,-27,2.96f,4.86f,.68f,china,20);
        profile(x,y+.68f,-27,4.86f,4.86f,.14f,Mat(0x417e90,CERAMIC),20);
    }
    profile(91,4.75f,-27,1.53f,2.61f,3.5f,china,18);
    ring(V(93.23f,6.6f,-27),1.24f,.27f,china,rx(PI*.5f),12,5);
    profile(91,8.25f,-27,2.18f,2.18f,.024f,nut());
    // A hand towel draped over the worktop. Gold selvedges soften the
    // long background grid without drawing focus from the glass.
    push(V(44.5f,-.704f,-19.03f));
    for(int i=0;i<22;i++) {
        auto edge=[](int i,int j){
            float u=i/22.f;
            float wave=.5f+.5f*cosf(5*PI*u+.14f);
            if(!j)return V((u-.5f)*11.6f,.33f*wave,-8.78f);
            if(j==1)return V((u-.5f)*11.6f,.31f*wave,-.38f);
            if(j==2)return V((u-.5f)*11.32f,-.47f+.16f*wave,.43f+.22f*wave);
            return V((u-.5f)*10.97f,-12.45f+.82f*sinf(7*u)+.42f*wave,.48f+.74f*wave);
        };
        Mat linen(i==2||i==19?0xb18442:i==4||i==17?0x3b666b:0xbfb393,FABRIC);
        for(int j=0;j<3;j++)quad(edge(i,j),edge(i+1,j),edge(i+1,j+1),edge(i,j+1),linen);
        V a=edge(i,2),b=edge(i+1,2),c=edge(i+1,3),d=edge(i,3),p(0,0,.026f);
        quad(mix(a,d,.81f)+p,mix(a,d,.86f)+p,mix(b,c,.86f)+p,mix(b,c,.81f)+p,Mat(0x3b666b,FABRIC));
    }
    pop();
}
inline void books(float x,float y,float z,int n,float stride,int variant){
    const int covers[]={0x37526a,0x82613b,0x6d4b43,0x2c464b,0x405b58,0x97825a,0x385464,0x5c4533,0x5b664c};
    for(int i=0;i<n;i++){
        float q=seed(i*7+variant*39+20);
        float h=7.4f+q*2.74f, d=5.91f+seed(i*39+variant+29);
        float u=x+stride*(i+.5f);
        Mat cover(covers[(i*13+variant*3+i*i)%9],FABRIC);
        box(V(u,y+h*.5f,z),V(stride-.064f,h,d),cover);
        panel(u,y+h*.72f,z+d*.5f+.05f,stride*.64f,h*.14f,i%2?nut():Mat(0xb79c63));
        for(float j:{.12f,.89f})
            panel(u,y+h*j,z+d*.5f+.05f,stride*.92f,.136f,Mat(0xcf9b55));
    }
}
inline void bookcase(float x,float z,int variant){
    push(V(x,-35,z));
    box(V(0,30,-6),V(25,60,2),Mat(0x372327,WOOD));
    for(int k:{-1,1})box(V(k*12,30,0),V(1.4f,60,13),nut());
    for(int j=0;j<6;j++){
        float y=j*11.4f+2;
        box(V(0,y-.55f,0),V(25,1.1f,13),oak());
        if(j==5)break;
        int n=10+(j+variant)%3;
        if(j==variant%4){
            books(-11.25f,y,1.5f,n/2,22.5f/n,variant+j);
            crocks(5.54f,y,.5f,8,3,0x3a6c68);
        }else if(j==(variant+1)%4){
            books(-11.25f,y,1.5f,n-4,22.5f/n,variant+j);
            for(int k=0;k<4;k++)box(V(7.1f,y+.79f+1.58f*k,1.3f),V(7,1.55f,6.2f),k%2?nut():blue(),ry(.13f*sinf(k)));
        }else books(-11.25f,y,1.5f,n,22.5f/n,variant+j);
    }
    box(V(0,60,0),V(27,1.57f,14.5f),nut());
    box(V(0,61,0),V(28,.5f,15),gold());
    pop();
}
inline void music(float t){
    bookcase(130,-32,2);
    bookcase(207,-32,7);
    windowSet(183.8f,15.1f,16.8f,52,t,0x472f46);
    push(V(159,-35,-32));
    box(V(0,31,-5),V(28,62,3),nut());
    for(int s:{-1,1}){
        box(V(s*13.62f,32,0),V(2.6f,64,12),oak());
        box(V(s*13.62f,31,5.9f),V(1.14f,61,1.67f),nut());
    }
    for(int k=-5;k<=5;k++){
        float u=k*2.2f,h=31+3.67f*abs(k)-.57f*(k+5);
        profile(u,13,1,.38f,.97f,6,gold(),10);
        profile(u,19,1,.97f,.97f,h-6,Mat(0xbe934e,BRASS),10);
        profile(u,12.87f+h,1,1.05f,1.05f,.45f,gold(),10);
        panel(u,20.46f,1.99f,1.39f,.96f,Mat(0x352934,STEEL));
        tri(V(u-.7f,20.95f,1.99f),V(u+.7f,20.95f,1.99f),V(u,22.36f,1.99f),gold());
    }
    box(V(0,9,0),V(28,18,9),nut());
    box(V(0,16,5),V(27,1.7f,3),oak());
    trim(0,7.7f,4.73f,23,12,.54f,oak());
    sun(0,7.7f,4.77f,5,gold());
    box(V(0,64,0),V(31,2,14),nut());
    pop();
    plant(183.2f,-35,-25.5f,5.1f,0x986640,14);
    lamp(123,-35,-20,44,6);
}
// The clockmaker's brass teaching model continues to turn while the
// foreground action is in trouble. Its drive is hidden inside the plinth.
inline void orrery(float x,float y,float z,float t){
    push(V(x,y,z));
    profile(0,0,0,6.17f,5.63f,1.23f,nut(),20);
    profile(0,1.23f,0,5.79f,5.79f,.39f,gold(),20);
    profile(0,1.62f,0,5.53f,2.27f,1.69f,oak(),20);
    profile(0,3.31f,0,1.78f,.8f,3.26f,gold());
    profile(0,6.57f,0,.39f,.39f,8.42f,gold(),9);
    oval(V(0,15,0),V(2.5f,2.5f,2.5f),Mat(0xd7a454,GLOW),R(),16,9);
    for(int i=0;i<4;i++){
        push(V(0,11-i*1.1f,0),ry(1.68f*i+.49f*t/(i+1)));
        float d=4.13f+i*2.27f,s=i==0?.62f:i==1?1.2f:i==2?.87f:1.58f;
        profile(0,-.35f,0,.89f,.89f,.7f,gold(),10);
        rod(V(),V(d,0,0),.16f,gold(),6);
        rod(V(d,0,0),V(d,i+4,0),.16f,gold(),6);
        oval(V(d,i+4,0),V(s,s,s),Mat(i%2?0x477977:0xcaa368,CERAMIC),R(),12,7);
        if(i==3)ring(V(d,i+4,0),2.21f,.16f,gold(),rz(.36f),16,4);
        pop();
    }
    pop();
}
inline void endWindow(float x,float y,float r,float h){
    push(V(x,y,-39.6f));
    // Tall arched transom with segmented fanlight.
    for(int j=0;j<20;j++){
        float a=j*PI/20,b=(j+1)*PI/20;
        V u(r*cosf(a),r*sinf(a),0),v(r*cosf(b),r*sinf(b),0);
        tri(V(),u,v,Mat(0xd2d5b9,GLOW));
        quad(u,v,v*1.115f,u*1.115f,nut());
        if(j%4==0)rod(V(0,0,.46f),u+V(0,0,.46f),.41f,nut(),6);
    }
    panel(0,-h*.5f,0,2*r,h,Mat(0xe3ba7b,GLOW));
    for(int k=-3;k<=3;k++)
        box(V(k*r/3,-h*.5f,.46f),V(abs(k)==3?1.9f:.83f,h,1.17f),nut());
    for(int j=0;j<=3;j++)
        box(V(0,-h*j/3,.6f),V(2*r+2,j==0||j==3?1.86f:.88f,1.34f),nut());
    disc(0,0,1.39f,3.1f,nut());
    sun(0,0,1.45f,2.71f,gold());
    pop();
}
inline void workshop(float t){
    drawers(257,-4,-30,54,31,15.5f,7,6,nut(),oak());
    endWindow(259,26,20,26);
    orrery(259,-4,-26,t);
    crocks(278,-4,-26,6.4f,2.94f,0x5e8580);
    lamp(237.8f,-4,-29,20.7f,6.53f);
    drawers(306,-4,-30,38,31,16,3,4,blue(),Mat(0x33575b,WOOD));
    box(V(305.5f,19,-40),V(39,33,1.54f),nut());
    trim(305.5f,19,-38.93f,39,33,1.1f,oak());
    // Chisels, patternmaker's hammers and an engraved carpenter's square.
    for(int k=0;k<7;k++){
        push(V(290+4.65f*k,26+2*sinf(5*k),-38),rz(.21f*sinf(k*4)));
        profile(0,-12,0,.51f,.36f,12,oak(),8);
        profile(0,-12,0,.67f,.67f,.74f,gold(),8);
        rod(V(0,.5f,-1.4f),V(0,.5f,.5f),.31f,gold(),6);
        if(k<3){
            box(V(0,-.51f,0),V(4,1.48f,1.64f),Mat(0x5b6668,STEEL));
            profile(0,-.58f,0,.53f,.58f,.84f,gold(),8);
        }else {
            box(V(0,-13.3f,0),V(.95f,2.4f,.49f),Mat(0xabb2a3,STEEL));
            box(V(0,-14.7f,0),V(1.8f,1.08f,.45f),Mat(0xabb2a3,STEEL));
        }
        pop();
    }
    box(V(305,6.86f,-38.1f),V(29,2,.56f),gold());
    box(V(318.5f,10.9f,-38.1f),V(2,10,.69f),gold());
    for(int n=0;n<24;n++)panel(291.7f+n,7.28f,-37.78f,.12f,n%4?.55f:.92f,nut());
    for(int j=0;j<3;j++){
        float u=292+6*j;
        profile(u,-4,-26,2.36f,2.36f,.68f,oak());
        profile(u,-3.32f,-26,1.81f,1.81f,4.75f,Mat(j==0?0x305765:j==1?0xc18a39:0x49918b,FABRIC));
        profile(u,1.43f,-26,2.36f,2.36f,.68f,oak());
        profile(u,2.11f,-26,.51f,.51f,.6f,gold(),8);
    }
    plant(318.54f,-4,-26,3.37f,0xc6a367,12);
    bookcase(340,-32,3);
    picture(361,14,14,21,-.036f,1);
}
} // namespace StudioSet
inline void house(int scene,float t,float focusX){
    // Keep adjoining rooms resident near their thresholds. The long shell
    // remains visible through all camera angles and all frame ranges.
    StudioSet::shell();
    if(scene==0||focusX<164)StudioSet::parlour(t);
    if(scene==1||focusX<245)StudioSet::kitchen(t);
    if(scene==2||(focusX>-19&&focusX<357))StudioSet::music(t);
    if(scene==3||focusX>93)StudioSet::workshop(t);
}

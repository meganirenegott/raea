#pragma once
#include "film.h"
#include "sets.h"
#include "stair.h"
#ifdef KITCH
#include "banquet.h"
#endif
#ifdef RETURN
#include "attic.h"
#endif
Shot localShot(int f,V p){
 if(f<240)return Entry::shot(f,p);
#ifdef GARDEN
 if(f<680)return Garden::shot(f,p);
#endif
#ifdef KITCH
 if(f<1200)return Supper::shot(f,p);
#endif
#ifdef ATELIER
 if(f<1800)return Atelier::shot(f,p);
#endif
#ifdef VOYAGE
 if(f<2520)return Voyage::shot(f,p);
#endif
#ifdef RETURN
 if(f>=2520)return Ascent::shot(f,p);
#endif
 return chase(p,{-4,4,14},.6);
}
void build(int f,V p){
 if(f<240)return Entry::draw(f,p);
#ifdef GARDEN
 if(f<680)return Garden::draw(f,p);
#endif
#ifdef KITCH
 if(f<1200)return Supper::draw(f,p);
#endif
#ifdef ATELIER
 if(f<1800)return Atelier::draw(f,p);
#endif
#ifdef VOYAGE
 if(f<2520)return Voyage::draw(f,p);
#endif
#ifdef RETURN
 if(f>=2520)return Ascent::draw(f,p);
#endif
}
Shot shot(float t,V p){
 int f=frameOf(t);V a=stage(f).off;Shot s=localShot(f,p-a);return {s.eye+a,s.aim+a,s.fov,s.roll};
}

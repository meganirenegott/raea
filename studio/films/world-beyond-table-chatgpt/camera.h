#pragma once
#include "film.h"
#include "sets.h"
#include "stair.h"
#include "banquet.h"
#include "attic.h"
Shot localShot(int f,V p){
 if(f<240)return Entry::shot(f,p);
 if(f<680)return Garden::shot(f,p);
 if(f<1200)return Supper::shot(f,p);
 if(f<1800)return Atelier::shot(f,p);
 if(f<2520)return Voyage::shot(f,p);
 if(f>=2520)return Ascent::shot(f,p);
 return chase(p,{-4,4,14},.6);
}
void build(int f,V p){
 if(f<240)return Entry::draw(f,p);
 if(f<680)return Garden::draw(f,p);
 if(f<1200)return Supper::draw(f,p);
 if(f<1800)return Atelier::draw(f,p);
 if(f<2520)return Voyage::draw(f,p);
 if(f>=2520)return Ascent::draw(f,p);
}

const VS = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = p*0.5+0.5; gl_Position = vec4(p,0.,1.); }`;

const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime;
uniform vec3 uTop, uMid, uDeep;
uniform float uShaft, uCosmos, uEnergy, uFade, uTextWarp, uWash, uLines;
uniform vec4 uDoor; uniform vec3 uDoorCol;
uniform vec4 uHome; uniform float uWarm, uSurf, uFar, uNear;
uniform float uCrisp; // 0 = the moving video; 1 = a still (thumbnail): no ripple, tighter edges, sharper text
uniform sampler2D uL, uE, uT, uFL, uFE, uNL, uNE;
in vec2 vUv; out vec4 o;

float h21(vec2 p){ p = fract(p*vec2(233.34, 851.73)); p += dot(p, p+23.45); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p + 3.1; a*=.5; } return s; }
float fbm3(vec2 p){ float s=0., a=.5; for(int i=0;i<3;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p + 3.1; a*=.5; } return s/.875; }

void main(){
  vec2 uv = vUv;
  float asp = uRes.x/uRes.y;
  vec2 p = (uv-.5)*vec2(asp,1.);
  float t = uTime;

  // --- domain-warped watercolor wash ---
  vec2 q = vec2(fbm3(p*1.2+vec2(0.,t*.018)), fbm3(p*1.2+vec2(5.2,1.3)-t*.014));
  vec2 r = vec2(fbm3(p*1.5+2.8*q+vec2(1.7,9.2)+t*.025), fbm3(p*1.5+2.8*q+vec2(8.3,2.8)-t*.021));
  float f = fbm(p*1.1+2.4*r + vec2(t*.01, 0.));

  float y = uv.y + (f-.5)*.32;
  vec3 col = mix(uDeep, uMid, smoothstep(-.05,.62,y));
  col = mix(col, uTop, smoothstep(.5,1.15,y));

  // secondary pigment: a cool/warm second wash drifting through
  float hue2 = smoothstep(.35,.75, fbm3(p*.8 + r*1.3 + vec2(-t*.01, 20.)));
  col = mix(col, col*vec3(.75,1.08,1.05) + vec3(.0,.03,.03), hue2*.5*uWash);
  float hue3 = smoothstep(.55,.85, fbm3(p*1.1 - q*1.6 + 31.));
  col = mix(col, col*vec3(1.12,.92,1.15), hue3*.35*uWash);
  // pigment pooling and blooms
  float pool = smoothstep(.42,.78,f);
  col *= mix(1., .80, pool*uWash);
  float bloom = smoothstep(.55,.25, fbm3(p*2.3 - r*1.4 + 11.));
  col = mix(col, col*1.18 + uTop*.06, bloom*.35*uWash);

  // wet edges (contours of the wash)
  float lv = f*6.5;
  float we = smoothstep(.07,0., abs(fract(lv)-.5)-.43);
  col *= 1. - .10*we*uWash;

  // flowing ornamental water lines (stylized currents)
  float g = fbm3(vec2(p.x*.75, p.y*1.9) + r*1.2 + vec2(t*.012, 0.));
  float ln = sin(g*46. - t*.12);
  float lm = smoothstep(.55,.85, fbm3(p*1.3 + vec2(-t*.02, t*.01) + 40.));
  float line = smoothstep(.93,.995, ln) * lm;
  col += mix(uTop, vec3(.8,.95,1.), .5) * .26 * line * uLines;
  // curls
  float g2 = fbm3(p*3.2 + r*2. + 7.);
  float curl = smoothstep(.96,1., sin(g2*70.)) * smoothstep(.55,.8, g);
  col += mix(uTop, vec3(.85,.95,1.), .4) * .16 * curl * uLines;
  // ornamental spiral motifs scattered in the wash
  vec2 sg = p*vec2(2.2,2.2) + vec2(t*.01, 0.);
  vec2 si = floor(sg); vec2 sf = fract(sg)-.5;
  float sh0 = h21(si+51.);
  if (sh0 > .72) {
    float rr = length(sf); float an = atan(sf.y, sf.x);
    float spi = sin(an*1. + rr*48. - t*.3*(sh0-.5)*4.);
    float ring = smoothstep(.93,1.,spi) * smoothstep(.42,.25,rr) * smoothstep(.0,.05,rr);
    col += mix(uTop, vec3(.85,.95,1.), .5) * .13 * ring * uLines;
  }

  // light shafts from above
  float s = p.x + p.y*.42;
  float sh = pow(vn(vec2(s*5.5 + t*.03, t*.04)), 3.) * .8 + pow(vn(vec2(s*13. - t*.02, 3.+t*.03)), 4.)*.6;
  sh *= smoothstep(-.55, .55, p.y) * (.6 + .4*fbm3(p*2. + t*.05));
  vec3 shc = mix(vec3(.55,.80,.85), vec3(1.0,.72,.42), uWarm);
  col += shc * sh * uShaft * .32;
  // caustic shimmer near the top
  float c = pow(abs(sin(fbm3(p*3.5 + vec2(t*.07,-t*.05))*13.)), 9.) * smoothstep(.05,.5,p.y);
  col += vec3(.6,.85,.9) * c * uShaft * .10;

  // cosmos
  if (uCosmos > 0.001) {
    vec3 neb = mix(vec3(.10,.05,.25), vec3(.05,.20,.35), fbm3(p*1.4 + r));
    neb += vec3(.35,.15,.35) * pow(fbm(p*2.1 - q*1.5 + 4.), 3.) * .9;
    vec3 cc = mix(col, neb + col*.4, uCosmos*.85);
    vec2 gp = p*95.; vec2 gi = floor(gp); vec2 gf = fract(gp)-.5;
    float hs = h21(gi);
    vec2 off = (vec2(h21(gi+7.), h21(gi+13.))-.5)*.6;
    float star = step(.985, hs) * smoothstep(.16, .0, length(gf-off));
    star *= .6 + .4*sin(t*(.6+hs*1.3) + hs*60.);
    vec2 gp2 = p*40.; vec2 gi2 = floor(gp2); float hs2 = h21(gi2+3.);
    vec2 off2 = (vec2(h21(gi2+1.), h21(gi2+5.))-.5)*.6;
    float big = step(.992, hs2) * smoothstep(.22, 0., length(fract(gp2)-.5-off2));
    cc += vec3(1.,.95,.85) * (star*.8 + big) * uCosmos;
    col = cc;
  }

  // door light
  if (uDoor.w > 0.001) {
    vec2 dp = (uv - uDoor.xy)*vec2(asp,1.);
    float d = length(dp*vec2(1.,.75));
    col += uDoorCol * uDoor.w * (exp(-d/uDoor.z)*.55 + exp(-d/(uDoor.z*4.))*.25);
  }

  // home light: a warm source that calls (window, porch light, the house above)
  if (uHome.w > 0.001) {
    vec2 hp = (uv - uHome.xy)*vec2(asp,1.);
    float d = length(hp);
    float flick = .94 + .06*vn(vec2(t*1.3, 4.));
    col += vec3(1.0,.70,.38) * uHome.w * flick * (exp(-d/uHome.z)*.5 + exp(-d/(uHome.z*5.))*.22);
    float an = atan(hp.x, -hp.y);
    float ray = pow(vn(vec2(an*9. + t*.05, t*.07)), 3.) * smoothstep(0., .1, -hp.y) * exp(-d*1.2);
    col += vec3(1.,.75,.45) * ray * uHome.w * .35;
  }
  // gentle breathing with the music
  col *= .96 + uEnergy*.06;

  // --- far layer: soft, fogged toward the water colour (aerial perspective) ---
  vec3 fog = mix(uMid, uTop, .55) * 1.05;
  vec2 fuv = uv + (vec2(fbm3(uv*vec2(4.,3.)+t*.05), fbm3(uv*vec2(4.,3.)+5.-t*.04))-.5)*.008*(1.-uCrisp);
  vec4 F0 = textureLod(uFL, fuv, 1.2 - .8*uCrisp);
  vec3 frgb = mix(F0.rgb, fog*F0.a, .55);
  col = col*(1. - F0.a*.78*uFar) + frgb*.78*uFar;
  vec3 FE0 = textureLod(uFE, fuv, .8).rgb, FE1 = textureLod(uFE, fuv, 2.5).rgb, FE2 = textureLod(uFE, fuv, 4.).rgb;
  col += (FE0*.55 + FE1*.6 + FE2*.6) * mix(vec3(1.), fog*2.2, .25) * uFar;
  vec3 colBehind = col;

  // --- creature layer (watercolor bodies) ---
  vec2 wob = (vec2(vn(uv*vec2(70.,40.)+t*.25), vn(uv*vec2(70.,40.)+17.-t*.22))-.5)*.0022;
  vec2 ref = (vec2(fbm3(uv*vec2(6.,4.)+t*.08), fbm3(uv*vec2(6.,4.)+9.+t*.07))-.5)*.006;
  vec2 cuv = uv + (wob + ref)*(1.-uCrisp);
  vec4 Lc = texture(uL, cuv);
  float aBl = textureLod(uL, cuv, 2.5).a;
  float edge = clamp((Lc.a - aBl)*2.2, 0., 1.);
  vec4 Lb = textureLod(uL, cuv, 3.5);
  // bleed halo: soft pigment spread outside shapes
  col = mix(col, col*(1.-Lb.a*.18) + Lb.rgb*.10, 1.-.6*uCrisp);
  vec3 lrgb = Lc.rgb * (1. - edge*.45);
  // granulation inside pigment
  float gran = vn(uv*uRes*.35) * .5 + vn(uv*uRes*.11)*.5;
  lrgb *= .9 + .2*gran;
  col = col*(1.-Lc.a) + lrgb;

  // --- emissive layer ---
  vec3 E0 = texture(uE, cuv).rgb;
  vec3 E1 = textureLod(uE, cuv, 3. - 1.5*uCrisp).rgb;
  vec3 E2 = textureLod(uE, cuv, 5.).rgb;
  vec3 E3 = textureLod(uE, cuv, 6.5).rgb;
  vec3 em = E0*.95 + E1*.55 + E2*.65 + E3*.6;
  col += em;

  // --- the surface (end): night sky above a wavy waterline ---
  if (uSurf < 1.1) {
    float wl = uSurf + .006*sin(uv.x*28. + t*1.3) + .004*sin(uv.x*61. - t*2.1) + .003*fbm3(vec2(uv.x*9., t*.4));
    float above = smoothstep(wl-.002, wl+.002, uv.y);
    vec3 sky = mix(vec3(.06,.08,.18), vec3(.015,.02,.06), smoothstep(wl, 1., uv.y));
    vec2 gp = p*90.; vec2 gi = floor(gp); float hs = h21(gi+17.);
    float st = step(.987, hs) * smoothstep(.2, 0., length(fract(gp)-.5)) * (.6+.4*sin(t*(.7+hs)+hs*50.));
    sky += vec3(1.,.95,.85)*st*.8;
    sky += vec3(.9,.92,1.)*(exp(-length((uv-vec2(.2,.93))*vec2(asp,1.))/.025)*.6 + exp(-length((uv-vec2(.2,.93))*vec2(asp,1.))/.15)*.12);
    col = mix(col, sky*(1.-Lc.a) + lrgb + em, above);
    float under = smoothstep(wl-.09, wl, uv.y) * (1.-above);
    float rip = pow(abs(sin(fbm3(vec2(uv.x*14., uv.y*40.) + vec2(t*.3, 0.))*12.)), 8.);
    col += (vec3(.30,.48,.55) + vec3(.5,.32,.12)*uWarm) * under * (.15 + .45*rip);
    col += vec3(.85,.95,1.) * smoothstep(.004, 0., abs(uv.y - wl)) * .35;
  }

  // --- near layer: out of focus, in front of everything ---
  vec4 N0 = textureLod(uNL, uv, 2.6 - 1.2*uCrisp);
  col = col*(1. - N0.a*.9*uNear) + N0.rgb*.9*uNear;
  vec3 NE0 = textureLod(uNE, uv, 1.8).rgb, NE1 = textureLod(uNE, uv, 3.5).rgb;
  col += (NE0*.7 + NE1*.8) * uNear;

  // --- liquid text ---
  vec2 tw = (vec2(fbm3(uv*vec2(9.,5.)+vec2(t*.22,0.)), fbm3(uv*vec2(9.,5.)+vec2(3.,t*.19)))-.5);
  vec2 tw2 = vec2(sin(uv.y*38. + t*1.1), cos(uv.x*21. + t*.8))*.0012;
  vec2 tuv = uv + (tw*(.006 + uTextWarp*.03) + tw2)*(1.-uCrisp);
  vec4 Tc = texture(uT, tuv);
  vec3 Tg = textureLod(uT, tuv, 4.).rgb*.55 + textureLod(uT, tuv, 6.).rgb*.45;
  float tc = pow(abs(sin(fbm3(uv*vec2(14.,8.) + vec2(t*.15,-t*.1))*10.)), 6.);
  vec3 trgb = Tc.rgb * (1. + tc*.35);
  col = col*(1. - Tc.a*.85) + trgb;
  col += Tg * .55 * (1.-.55*uCrisp);

  // --- paper ---
  float fib = fbm3(uv*vec2(260.,190.));
  float fib2 = vn(uv*vec2(900.,40.)+fib*3.);
  float paper = .93 + .07*fib + .03*fib2;
  col *= paper;
  // soft deckle vignette
  vec2 vv = uv-.5;
  float vig = smoothstep(.98, .3, length(vv*vec2(1.25,.95)) + (fbm3(uv*5.)-.5)*.18);
  col *= mix(.55, 1., vig);
  // grain
  col += (h21(uv*uRes + fract(t)*91.)-.5)*.018*(1.-.6*uCrisp);

  col *= uFade;
  o = vec4(clamp(col,0.,1.), 1.);
}`;

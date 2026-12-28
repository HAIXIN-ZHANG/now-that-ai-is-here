#version 300 es
// The six models of the home page section 动手做, drawn by a small path tracer. render.ts puts SCENE, CY (the height that
// the camera looks at) and ZOOM above this file.
precision highp float;
precision highp int;
uniform float T, SEED, SHADOW; uniform vec2 RES; out vec4 OUT;
const float PI=3.14159265;
struct H{float d;int m;};
struct M{vec3 c;float metal,rough,spec;}; // spec: strength of the clear coat on a non-metal
H u(H a,H b){if(a.d<b.d)return a;return b;}
H o(float d,int m){return H(d,m);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ease(float a,float b){float x=clamp((T-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
// Two half-widths and a chamfer between them
float cut(vec2 w,float c){return max(max(w.x,w.y),(w.x+w.y+c)*.70711);}
float rect(vec2 p,vec2 b,float R){vec2 q=abs(p)-b+R;return length(max(q,0.))+min(max(q.x,q.y),0.)-R;}
float cylC(vec3 p,float R,float h,float c){return cut(vec2(length(p.xz)-R,abs(p.y)-h),c);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}

uint st;float rnd(){st=st*747796405u+2891336453u;uint w=((st>>((st>>28u)+4u))^st)*277803737u;w=(w>>22u)^w;return float(w)/4294967296.;}
vec3 GRAIN;float ACROSS; // set by mat() for a brushed face
vec3 SIDE,FRONT,KEY; // screen right, towards the viewer along the floor, main light
// The six models of the home page section, in satin ceramic, light blue and deep blue enamel, with thin edges, flush
// details and one small orange spot each. T runs from the still (0) to open (1).
const float AZ=.785398,EL=.5768,DIST=34.,KEYSIZE=.50,KEYPOWER=.66,SHKEY=.45;const vec3 KEYDIR=vec3(-.62,1.25,.30);const int BOUNCES=12;
const int POR=1,SOFT=2,BLU=3,ORG=4,ALU=5,FACE=6,MID=7,CORE=8,PALE=9;
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float cup(float a,float b){return max(a,-b);}
const float E1=.028,E2=.016;
float bev(vec2 w,float c,float k){return smax(max(w.x,w.y),(w.x+w.y+c)*.70711,k);}
float plate(float d,float y,float h){return bev(vec2(d,abs(y)-h),E1*min(1.,h/.05),E2*min(1.,h/.05));}
// A two-step edge: a narrow lower step carries the plate
float step2(float d,float y,float h){return min(plate(d,y-h*.25,h*.75),plate(d+.035,y+h*.5,h*.5));}
// Sets a flat piece of outline d flush into a face at height y=0, with a hairline gap
// The same piece, risen l out of its pocket
H rise(H h,float d,float y,float l,int m){h.d=cup(h.d,max(d-.010,abs(y)-.040));return u(h,o(bev(vec2(d,abs(y+.018-l)-.016),.008,.006),m));}
H inlay(H h,float d,float y,int m){h.d=cup(h.d,max(d-.010,abs(y)-.022));return u(h,o(bev(vec2(d,abs(y+.014)-.012),.008,.006),m));}
float arrow(vec2 p){vec2 v[7]=vec2[7](vec2(0,0),vec2(0,1.),vec2(.23,.78),vec2(.40,1.15),vec2(.57,1.07),vec2(.40,.71),vec2(.72,.70));
  float d=dot(p-v[0],p-v[0]),s=1.;for(int i=0,j=6;i<7;j=i,i++){vec2 e=v[j]-v[i],w=p-v[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}
  return s*sqrt(d);}
float tri(vec2 q,float a,float b,float w){float k=b-a;return max((abs(q.x)*k-(q.y-a)*w)/sqrt(k*k+w*w),q.y-b);}
float ln(vec2 p,vec2 c,vec2 b){return rect(p-c,b,min(b.x,b.y));}
#if SCENE==0
const float TOP=.340;
#elif SCENE==1
const float TOP=.160;
#elif SCENE==3
#define G (.50+.11*ease(0.,1.))
#elif SCENE==5
vec3 L5(vec3 p){p-=vec3(0,.12,-.78);p.yz=rot(.24+.10*ease(0.,1.))*p.yz;return vec3(p.x,p.z,p.y-.90);}
#endif
H solid(vec3 p){H h=o(9.,POR);
#if SCENE==0
  float r=length(p.xz);h=o(step2(r-1.42,p.y-.18,.16),POR);h.d=cup(h.d,max(r-1.235,.245-p.y));
  h=u(h,o(cylC(p-vec3(0,.245,0),1.23,.012,.0),FACE));
  h=u(h,o(bev(vec2(abs(r-1.262)-.030,abs(p.y-.360)-.060),.018,.014),ALU));
  vec3 w=p-vec3(0,.335,0);w.xz=rot(-.95-1.4*ease(0.,1.))*w.xz;float W=.125,L=1.02,d=(abs(w.x)*W+abs(w.z)*L-L*W)/sqrt(L*L+W*W);
  d=max(d,(abs(w.y)-.062*(1.-abs(w.z)/W)*(1.-.8*abs(w.x)/L)-.006)*.8)*.85;
  h=u(h,o(max(d,max(-w.x+.004,w.x-.72)),ALU));h=u(h,o(max(d,-w.x+.728),ORG));
  h=u(h,o(max(d,w.x+.004),BLU));h=u(h,o(cylC(p-vec3(0,.36,0),.085,.050,.020),ALU));
  vec3 k=p-vec3(-1.13,.19,-1.13);k.xz=rot(.785398)*k.xz;h=u(h,o(length(vec2(length(k.xz)-.235,k.y))-.026,ALU));
  vec3 c=p-vec3(-1.03,.19,-1.03);c.xz=rot(.785398)*c.xz;h=u(h,o(box(c,vec3(.10,.055,.13),.03),ALU));
#elif SCENE==1
  float R=rect(p.xz,vec2(1.40,1.10),.13);h=o(step2(R,p.y-.095,.065),POR);float y=p.y-TOP;
  float l=ease(0.,1.),l1=.10*l,l2=.22*l,l3=.07*ease(.25,1.);
  h=rise(h,rect(p.xz-vec2(0,-.90),vec2(1.30,.105),.06),y,l1,SOFT);
  h=rise(h,rect(p.xz-vec2(-.62,-.03),vec2(.62,.56),.07),y,l2,SOFT);
  h=rise(h,rect(p.xz-vec2(.48,.40),vec2(.32,.120),.115),y,l3,BLU);
  vec2 q=p.xz-vec2(-.62,-.03);float w=rect(q,vec2(.60,.54),.06);
  h=u(h,o(bev(vec2(max(tri(q-vec2(.16,0),-.20,.54,.52),w),abs(y-l2-.004)-.016),.012,.008)*.9,MID));
  h=u(h,o(bev(vec2(max(tri(q-vec2(-.30,0),.04,.54,.34),w),abs(y-l2-.012)-.018),.012,.008)*.9,PALE));
  h=u(h,o(cylC(p-vec3(-.92,TOP+l2+.004,-.28),.095,.016,.010),POR));
  // the pointer: a slim white arrow on a thin blue edge, with an orange tail. It leans towards the reader, its tip at the corner of the button
  vec3 c=p-vec3(1.20,TOP+.33+.03*l,.72)+vec3(.05,0,.05)*l;c=vec3(c.x-c.z,c.y*1.41421,c.x+c.z)*.70711;c.yz=rot(.55)*c.yz;c/=.37;
  float a=arrow(c.xz),tail=max(.80-dot(c.xz,vec2(.406,.914)),abs(dot(c.xz,vec2(.914,-.406)))-.13),top=bev(vec2(a,abs(c.y-.020)-.045),.03,.02);
  h=u(h,o(bev(vec2(a-.055,abs(c.y+.050)-.028),.02,.015)*.33,MID));
  h=u(h,o(max(top,-tail)*.33,POR));h=u(h,o(max(top,tail+.02)*.33,ORG));
#elif SCENE==2
  float h0=.165,g=.135+.13*ease(0.,1.),s=2.*h0+g;float i=clamp(floor((p.y-h0-.02)/s+.5),0.,2.);vec3 q=p-vec3(0,h0+.02+i*s,0);float r=length(p.xz);
  h=o(cylC(p-vec3(0,.02+h0+s,0),1.05,s,.0),MID);
  float d=plate(r-1.22,q.y,h0);vec3 c=q;c.xz=rot(-.785398)*c.xz;float arc=atan(c.x,c.z)*1.22,cut_=1.185-r;
  d=cup(d,max(rect(vec2(arc-.26,c.y),vec2(.20,.017),.017),cut_));
  vec2 v=vec2(arc+.34,c.y);v.x=v.x-clamp(floor(v.x/.105+.5),-1.,1.)*.105;d=cup(d,max(length(v)-.024,cut_));
  h=u(h,o(d,i==1.?SOFT:POR));h=u(h,o(cylC(q,1.19,h0-.03,.0),MID));
  if(i==1.)h=u(h,o(bev(vec2(length(vec2(arc+.466,c.y))-.054,abs(r-1.218)-.014),.010,.006),ORG));
  if(i>1.5){float y=q.y-h0;h=inlay(h,r-.90,y,BLU);h=u(h,o(bev(vec2(abs(r-.925)-.018,abs(y)-.010),.008,.006),ALU));
    h=u(h,o(cylC(vec3(p.x,y-.012,p.z),.20,.034,.016),POR));h=u(h,o(bev(vec2(abs(r-.215)-.014,abs(y)-.012),.008,.006),ALU));}
  float j=i+sign(q.y);if(j>=0.&&j<=2.)h.d=min(h.d,max(h0+g-abs(q.y),max(r-1.22,.004))); // no step past the next drive
#elif SCENE==3
  float B=1.14,R=rect(p.xz,vec2(B),.14);h=o(step2(R,p.y-.075,.055),POR);
  vec2 c1=p.xz-vec2(.46,.40),c2=p.xz-vec2(-.42,.42),c3=p.xz-vec2(.42,-.44);float r=min(length(c1),min(length(c2),length(c3)));
  h=u(h,o(bev(vec2(r-.27,abs(p.y-.21)-.085),.022,.016),SOFT));
  vec3 t=p-vec3(0,.075+2.*G,0);h=u(h,o(step2(R,t.y,.048),POR));float y=t.y-.048;
  h=inlay(h,rect(t.xz-vec2(0,-.92),vec2(1.02,.095),.055),y,BLU);
  h=inlay(h,rect(t.xz-vec2(-.48,.02),vec2(.50,.56),.07),y,SOFT);
  h=inlay(h,rect(t.xz-vec2(.50,.36),vec2(.135,.052),.050),y,ORG);
  vec2 a=abs(p.xz)-B+.15;h=u(h,o(max(length(a)-.030,abs(p.y-.075-G)-G),ALU));
  h=u(h,o(plate(rect(p.xz,vec2(.34),.06),p.y-.15-G,.034),POR));
#elif SCENE==4
  float l=ease(0.,1.);p.y+=.045;
  float R=rect(p.xz,vec2(1.10),.13);h=o(step2(R,p.y-.175,.105),POR);h.d=cup(h.d,length(p-vec3(0,.70,0))-.58);
  h=inlay(h,abs(length(p.xz)-.72)-.055,p.y-.280,SOFT);
  h=u(h,o(bev(vec2(abs(length(p.xz)-.405)-.022,abs(p.y-.285)-.020),.012,.010),ALU));
  vec3 a=abs(p);if(a.z>a.x)a.xz=a.zx;float s=p.x*p.x>p.z*p.z?p.z:p.x,k=clamp(floor(s/.145+.5),-6.,6.)*.145,w=s-k;
  h=u(h,o(min(box(vec3(a.x-1.10,p.y-.115,w),vec3(.062,.010,.024),.007),min(box(vec3(a.x-1.152,p.y-.088,w),vec3(.010,.037,.024),.007),box(vec3(a.x-1.180,p.y-.061,w),vec3(.038,.010,.024),.007)))*.9,ALU));
  vec3 q=p-vec3(0,.76+.15*l,0),n=normalize(vec3(-.10,1.,-.30));float y=dot(q,n);h=u(h,o(length(vec2(length(q-n*y)-.80,y))-.009,ALU));
  vec3 e=normalize(cross(n,normalize(vec3(-.35,0,1.)))),f=cross(n,e);float t=1.1*l;h=u(h,o(length(q-(e*cos(t)+f*sin(t))*.80)-.061,ORG));
  h=u(h,o(length(q-vec3(0,-.02,0))-.30,CORE));
#else
  vec3 b=p-vec3(0,.085,.14);float R=rect(b.xz,vec2(1.36,.90),.14);float d=step2(R,b.y,.060);
  vec3 q=p-vec3(0,.145,-.08);d=cup(d,max(rect(q.xz,vec2(1.17,.415),.05),.0-.035-q.y));h=o(d,POR);h=u(h,o(max(rect(q.xz,vec2(1.18,.425),.05),abs(q.y+.040)-.006),PALE));
  float kx=.212;vec2 id=vec2(clamp(floor(q.x/kx+.5),-5.,5.),clamp(floor(q.z/.205+.5),-1.,2.));if(id.y>1.5)id.y=1.;
  vec3 k=vec3(q.x-id.x*kx,q.y+.014,q.z-id.y*.262);id.y=clamp(floor(q.z/.262+.5),-1.,1.);k.z=q.z-id.y*.262;bool sp=id.y>.5&&abs(id.x)<2.5;
  float e=sp?rect(k.xz*vec2(0,1)+vec2(q.x,0),vec2(.512,.113),.03):rect(k.xz,vec2(.088,.113),.03);h=u(h,o(bev(vec2(e,abs(k.y)-.014),.006,.005)*.9,SOFT));
  h=inlay(h,rect(p.xz-vec2(0,.72),vec2(.40,.20),.05),p.y-.145,PALE);
  vec3 c=p-vec3(0,.125,-.80);h=u(h,o(max(length(c.yz)-.040,abs(c.x)-1.05),ALU));
  vec3 f=L5(p);float S=rect(f.xz,vec2(1.36,.90),.13);h=u(h,o(cup(plate(S,f.y,.042),max(S+.055,.018-f.y)),POR));h=u(h,o(max(S+.063,abs(f.y-.018)-.012),FACE));
#endif
  return h;}
H glass(vec3 p){H h=o(9.,0);
#if SCENE==0
  h.d=max(length(p.xz)-1.250,abs(p.y-.408)-.010); // its rim sits inside the metal ring
#elif SCENE==3
  h=o(plate(rect(p.xz,vec2(1.14),.14),p.y-.075-G,.040),1);h.d=cup(h.d,length(abs(p.xz)-.99)-.036);
#elif SCENE==4
  h=o(length(p-vec3(0,.715+.15*ease(0.,1.),0))-.55,2);
#endif
  return h;}
const float COAT=.55;
vec3 deep(vec3 c,vec3 k,float t){return c+(1.-c)*exp(-k*t);}
vec3 tint(vec3 l){return exp(-vec3(.22,.12,.07)*l.x)*deep(vec3(.24,.46,.90),vec3(8.,6.5,4.),l.y)*deep(vec3(.05,.20,.80),vec3(2.0,1.55,.8),l.z);}
float glassRough(int m,vec3 p,vec3 n){
#if SCENE==0
  if(abs(n.y)<.9)return .5;
#endif
  return m==1?.30:.012;}
const vec3 C_POR=vec3(.80,.825,.875),C_SOFT=vec3(.40,.555,.93),C_BLU=vec3(.004,.066,.47),C_ORG=vec3(.82,.120,.036);
M mat(int m,vec3 p,vec3 n){
  // the narrow lower step is a thin aluminium trim
#if SCENE==0
  const float EDGE=.100;
#elif SCENE==1
  const float EDGE=.0625;
#elif SCENE==3
  const float EDGE=.0475;
#elif SCENE==4
  const float EDGE=.0775;
#elif SCENE==5
  const float EDGE=.055;
#else
  const float EDGE=0.;
#endif
  if(m==POR&&p.y<EDGE&&length(p.xz)>.9)m=ALU;
  if(m==POR||m==PALE){vec3 c=C_POR;if(m==PALE)c=vec3(.66,.77,.95);
#if SCENE==1
    if(m==POR&&n.y>.9&&p.y<TOP+.01){float d=min(ln(p.xz,vec2(.60,-.44),vec2(.44,.044)),1e9),e=min(ln(p.xz,vec2(.54,-.22),vec2(.38,.026)),min(ln(p.xz,vec2(.46,-.08),vec2(.30,.026)),ln(p.xz,vec2(-.02,.82),vec2(1.20,.024))));if(d<0.)c=vec3(.16,.30,.74);if(e<0.)c=C_SOFT;}
#elif SCENE==3
    if(m==POR&&n.y>.9&&p.y>2.*G){float d=ln(p.xz,vec2(.58,-.40),vec2(.34,.036)),e=min(ln(p.xz,vec2(.52,-.18),vec2(.28,.022)),min(ln(p.xz,vec2(.48,-.04),vec2(.24,.022)),ln(p.xz,vec2(0.,.86),vec2(.98,.022))));if(d<0.)c=vec3(.16,.30,.74);if(e<0.)c=C_SOFT;}
    if(m==POR&&n.y>.9&&p.y>G&&p.y<1.9*G&&max(abs(p.x),abs(p.z))<.2)c=C_SOFT;
#elif SCENE==4
    if(n.y>.9&&length(p.xz-vec2(-.90,.90))<.045)c=vec3(.16,.30,.74);
#endif
    return M(c,0.,.24,1.);}
  if(m==SOFT){vec3 c=C_SOFT;
#if SCENE==1
    for(int i=0;i<3;i++)if(length(p.xz-vec2(-1.16+float(i)*.12,-.90))<.034)c=C_POR;
#endif
    return M(c,0.,.26,1.);}
  if(m==MID)return M(vec3(.12,.27,.78),0.,.22,1.);
  if(m==CORE)return M(vec3(.018,.115,.66),0.,.05,1.6);
  if(m==ORG)return M(C_ORG,0.,.20,1.);
  if(m==ALU)return M(vec3(.80,.82,.86),1.,.14,1.);
  if(m==BLU){
#if SCENE==0 // under glass, enamel keeps its depth better than metal
    return M(vec3(.006,.120,.56),0.,.30,.35);
#else
    if(n.y>.9){GRAIN=vec3(1,0,0);
#if SCENE==2
      GRAIN=vec3(-p.z,0,p.x);
#endif
      ACROSS=.42;return M(vec3(.010,.105,.68),1.,.14,1.);}
    return M(vec3(.010,.105,.68),1.,.14,1.);
#endif
  }
#if SCENE==0
  float r=length(p.xz),a=atan(p.z,p.x)/(2.*PI)*60.,k=floor(a+.5),w=abs(a-k)/60.*2.*PI*r;bool f=mod(k,15.)<.5,g=mod(k,5.)<.5;vec3 c=vec3(.50,.67,.95);
  if(r<1.15&&r>(f?.93:g?1.02:1.08)&&w<(f?.024:g?.013:.007))c=f?vec3(.03,.13,.58):vec3(.22,.36,.76);return M(c,0.,.30,.8);
#elif SCENE==5
  vec2 q=L5(p).xz;vec3 c=mix(vec3(.010,.050,.27),vec3(.018,.100,.52),smoothstep(-.9,.9,q.y+q.x*.3));float t=.034;
  for(int i=0;i<5;i++){float y=.56-float(i)*.27,x=-1.08+(i==1||i==3?.22:i==2?.44:0.),L=i==0?.52:i==1?.80:i==2?.60:i==3?.44:.30,g=ease(.10*float(i),.45+.12*float(i));L+=g*(i==0?.16:i==1?.18:i==2?.20:i==3?.40:.36);
    if(rect(q-vec2(x+L*.5,y),vec2(L*.5,t),t)<0.)c=i==0||i==3?vec3(.16,.42,1.):i==1?C_POR:vec3(.45,.66,1.);
    if(i<3&&rect(q-vec2(x+L+.27,y),vec2(.15,t),t)<0.)c=i==1?vec3(.16,.42,1.):C_POR;
    if(i==4&&rect(q-vec2(x+L+.10,y),vec2(.046,.112),.016)<0.)c=C_ORG;}
  return M(c,0.,.26,.55);
#endif
  return M(C_POR,0.,.3,1.);}
float band(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)*smoothstep(b+s,b-s,x);}
// A bright room rather than a dark studio: large soft panels, pale walls, and light flags that only shape the edges.
vec3 env(vec3 p,vec3 d){
  float x=dot(d,SIDE),z=dot(d,FRONT),az=atan(x,z),e=max(d.y,0.);float F=.70;
  vec3 c=mix(vec3(.62,.68,.80),vec3(.20,.24,.33),F)+vec3(.22,.24,.28)*smoothstep(.25,.9,e);
  c+=vec3(1.35)*smoothstep(-1.55+e*.5,-.75+e*.5,az)*smoothstep(.15,-.25,az)*smoothstep(.75,.35,e);
  c+=vec3(1.6)*band(az,1.95,2.12,.05)*smoothstep(.6,.4,e);
  if(d.y<0.){vec3 q=p-d*(p.y/d.y);float r=length(q.xz);vec3 g=mix(vec3(.84,.87,.92),vec3(.40,.45,.55)*(1.3-F),smoothstep(1.7,4.8,r));
    g*=1.-F*band(az,.75,1.75,.25)-F*.8*band(az,-2.5,-1.55,.25);return mix(g,c,smoothstep(-.2,-.1,d.y));}
  float h=(6.5-p.y)/max(d.y,.02);vec2 q=vec2(dot(p+d*h,SIDE),dot(p+d*h,FRONT));float s=q.x+(q.y+10.)*.22,in_=smoothstep(-24.,-17.,q.y)*smoothstep(3.,-2.,q.y);
  c+=vec3(1.25)*smoothstep(2.6,-2.0,s)*smoothstep(-13.,-9.,s)*in_;
  // a square window high on the left, for the orb and the enamel
  vec2 k=vec2(q.x+4.2,q.y-1.0);c+=vec3(3.2)*smoothstep(.10,-.10,max(abs(k.x)-1.5,abs(k.y)-1.7));
  return c;}
vec3 fill(vec3 p,vec3 d){return d.y<0.?vec3(.68,.71,.76):mix(vec3(.50,.54,.61),vec3(.80,.84,.90),d.y)*.82;}


vec3 cosdir(vec3 n){float a=2.*PI*rnd(),z=2.*rnd()-1.;return normalize(n+vec3(sqrt(max(0.,1.-z*z))*vec2(cos(a),sin(a)),z)*.999);}
vec3 key(){vec3 r=normalize(cross(KEY,vec3(0,1,0))),q=cross(r,KEY);float a=2.*PI*rnd(),s=sqrt(rnd())*KEYSIZE;return normalize(KEY+(r*cos(a)+q*sin(a))*s);}
vec3 facet(vec3 n,float rough){float a=rough*rough,x=rnd(),f=2.*PI*rnd(),c=sqrt((1.-x)/(1.+(a*a-1.)*x)),s=sqrt(max(0.,1.-c*c));
  vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),b=cross(n,t);return normalize(t*s*cos(f)+b*s*sin(f)+n*c);}
// Hairline brushing: smooth along GRAIN, rough across it, so a highlight stretches at right angles to the grain.
vec3 brushed(vec3 n,float along){vec3 t=normalize(GRAIN-n*dot(GRAIN,n)),b=cross(n,t);float x=rnd(),f=2.*PI*rnd(),s=sqrt(x/(1.-x+1e-4));
  return normalize(n+t*s*cos(f)*along*along+b*s*sin(f)*ACROSS*ACROSS);}
H every(vec3 p,bool in_){H a=solid(p);
  H g=glass(p);if(in_)g.d=-g.d;g.m+=100;a=u(a,g);
  return a;}
vec3 nor(vec3 p,bool glassy){vec2 e=vec2(1,-1)*.0012;
  if(glassy)return normalize(e.xyy*glass(p+e.xyy).d+e.yyx*glass(p+e.yyx).d+e.yxy*glass(p+e.yxy).d+e.xxx*glass(p+e.xxx).d);
  return normalize(e.xyy*solid(p+e.xyy).d+e.yyx*solid(p+e.yyx).d+e.yxy*solid(p+e.yxy).d+e.xxx*solid(p+e.xxx).d);}
float hit(vec3 ro,vec3 rd,float mx,bool in_,out int m){float t=0.;for(int i=0;i<220;i++){vec3 p=ro+rd*t;H h=every(p,in_);if(h.d<.0006){m=h.m;return t;}t+=h.d*.95;if(t>mx||p.y>4.4&&rd.y>0.||p.y<-.05&&rd.y<0.)break;}return -1.;}
// How much of the light on a straight line gets past the model; glass lets tinted light through.
vec3 past(vec3 p,vec3 d){vec3 th=vec3(1),len=vec3(0);bool in_=false;for(int i=0;i<10;i++){int m;float t=hit(p,d,9.,in_,m);if(t<0.)
    return th*tint(len);
  if(m>=100){if(in_)len+=vec3(equal(ivec3(m-100),ivec3(0,1,2)))*t;else th*=.95;in_=!in_;p+=d*(t+.004);continue;}
  return vec3(0);}return th;}

void main(){
  st=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u*4096u+uint(SEED)*26699u*7u+uint(SCENE)*911u;rnd();rnd();rnd();
  vec2 j=vec2(rnd()+rnd(),rnd()+rnd())*.75; // tent filter
  vec2 uv=(gl_FragCoord.xy+j-.75+.5-RES*.5)/RES.x*4.5/ZOOM;
  vec3 back=vec3(sin(AZ)*cos(EL),sin(EL),cos(AZ)*cos(EL)),right=vec3(cos(AZ),0,-sin(AZ)),up=cross(back,right);
  SIDE=right;FRONT=vec3(sin(AZ),0,cos(AZ));KEY=normalize(SIDE*KEYDIR.x+vec3(0,KEYDIR.y,0)+FRONT*KEYDIR.z);
  vec3 eye=vec3(0,CY,0)+back*DIST,rd=normalize(right*uv.x+up*uv.y-back*DIST),ro=eye+rd*(DIST-7.);
  vec3 rd0=rd;int m;float t;
  if(SHADOW>.5){ // light that reaches the floor, as a tint
    vec3 g=ro-rd*(ro.y/rd.y)+vec3(0,.003,0);int k;vec3 a=cosdir(vec3(0,1,0));
    OUT=vec4(past(g,key())*SHKEY+past(g,a)*(1.-SHKEY),1);return;}
  t=hit(ro,rd,20.,false,m);
  if(t<0.){OUT=vec4(0);return;}
  vec3 col=vec3(0),th=vec3(1);vec3 p=ro+rd*t;bool in_=false,only=true,soft=false;float alpha=1.;vec3 len=vec3(0); // len: distance travelled in each kind of glass
  for(int b=0;b<BOUNCES;b++){
    vec3 tn=vec3(1);
    tn=tint(len);
    bool glassy=m>=100;vec3 n=nor(p,glassy);
    if(glassy){
      vec3 N=in_?-n:n;float ro_=glassRough(m-100,p,n);vec3 h=facet(N,ro_);float c=dot(-rd,h);if(c<=0.){h=N;c=max(dot(-rd,N),.001);}
      float eta=in_?1.5:1./1.5,k=1.-eta*eta*(1.-c*c),F=1.;
      if(k>0.){float ct=sqrt(k),rs=(eta*c-ct)/(eta*c+ct),rp=(eta*ct-c)/(eta*ct+c);F=.5*(rs*rs+rp*rp);}
      if(k>0.)F*=COAT;
      if(rnd()<F){rd=reflect(rd,h);if(dot(rd,N)<0.)rd=reflect(rd,N);p+=N*.004;if(!in_)only=false;}
      else{rd=normalize(eta*rd+(eta*c-sqrt(k))*h);if(dot(rd,N)>0.)rd=reflect(rd,N);p-=N*.004;in_=!in_;}
      t=hit(p,rd,9.,in_,m);
      if(t<0.){ if(only&&dot(rd,rd0)>.965){vec3 k=th*tint(len);alpha=1.-min(k.x,min(k.y,k.z));
        col+=k-min(k.x,min(k.y,k.z)); // what tinted glass takes from the page
        }else col+=th*tint(len)*(soft?fill(p,rd):env(p,rd));break;}
      if(in_)len+=vec3(equal(ivec3(glass(p).m),ivec3(0,1,2)))*t;
      p+=rd*t;continue;}
    only=false;ACROSS=-1.;M a=mat(m,p,n);p+=n*.003;float nv=max(dot(n,-rd),0.);
    vec3 h=ACROSS<0.?facet(n,a.rough):brushed(n,a.rough);float hv=max(dot(h,-rd),0.);float f5=pow(1.-hv,5.);
    if(a.metal>.5||rnd()<(.04+.96*f5*(1.-a.rough*.8))*a.spec){
      if(a.metal>.5)th*=a.c+(1.-a.c)*f5;
      rd=reflect(rd,h);if(dot(rd,n)<0.)rd=reflect(rd,n);
      t=hit(p,rd,9.,in_,m);float g=rd.y<0.?-p.y/rd.y:1e9;
      if(t<0.||g<t){col+=th*tn*(soft?fill(p,rd):env(p,rd));break;}
      p+=rd*t;continue;}
    soft=true;th*=a.c;vec3 l=key();float c=dot(n,l);if(c>0.)col+=th*tn*c*KEYPOWER*past(p,l);
    rd=cosdir(n);t=hit(p,rd,9.,in_,m);float g=rd.y<0.?-p.y/rd.y:1e9;
    if(t<0.||g<t){col+=th*tn*fill(p,rd);break;}p+=rd*t;}
  OUT=vec4(min(col,vec3(3.2)),alpha);
}

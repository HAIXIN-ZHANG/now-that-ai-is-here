#version 300 es
precision highp float;
// Six small models as distance fields, lit by one soft key light and a pale sky. render.ts sets SCENE (which model) and CY (camera height).
uniform float T, SEED, SHADOW; uniform vec2 RES; out vec4 OUT;
const vec3 PORCELAIN=vec3(.80,.835,.90), BLUE=vec3(.012,.100,.60), SOFT=vec3(.47,.64,.95), ORANGE=vec3(.74,.095,.032), DEEP=vec3(.010,.045,.24);
struct H{float d;int m;};
H u(H a,H b){if(a.d<b.d)return a;return b;}
H o(float d,int m){return H(d,m);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
// A slab with rounded plan corners R and a small edge radius r
float slab(vec3 p,vec3 b,float R,float r){vec2 q=abs(p.xz)-b.xz+R;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-R;vec2 w=vec2(d+r,abs(p.y)-b.y+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float cyl(vec3 p,float R,float h,float r){vec2 w=vec2(length(p.xz)-R+r,abs(p.y)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float ring(vec3 p,float R,float w,float h,float r){vec2 q=vec2(abs(length(p.xz)-R)-w+r,abs(p.y)-h+r);return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float arrow(vec2 p){ // pointer outline, tip at the origin
  vec2 v[7]=vec2[7](vec2(0,0),vec2(0,1.),vec2(.23,.78),vec2(.40,1.15),vec2(.57,1.07),vec2(.40,.71),vec2(.72,.70));
  float d=dot(p-v[0],p-v[0]),s=1.;for(int i=0,j=6;i<7;j=i,i++){vec2 e=v[j]-v[i],w=p-v[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}
  return s*sqrt(d);}
float ext(float d,float y,float h,float r){vec2 w=vec2(d+r,abs(y)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float ease(float a,float b){float x=clamp((T-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}

float tri(vec3 q,float a,float b,float w){float k=b-a,d=max((abs(q.x)*k-(q.z-a)*w)/sqrt(k*k+w*w),q.z-b);return ext(d,q.y,.03,.012);}
H page(vec3 p,float s,float lift){ // a web page lying on its back
  H h=o(slab(p,vec3(1.42,.075,1.12),.16,.035),1);
  h=u(h,o(slab(p-vec3(0,.10+lift*.22,-.89),vec3(1.30,.055,.13),.09,.03),2));
  return h;}

H map(vec3 p){
#if SCENE==0
  H h=o(max(cyl(p-vec3(0,.24,0),1.34,.24,.09),-cyl(p-vec3(0,.50,0),1.10,.15,.03)),1);
  h=u(h,o(cyl(p-vec3(0,.33,0),1.10,.03,.01),3));
  vec3 q=p-vec3(0,.38,0);float a=atan(q.z,q.x),n=6.28318/24.;float k=mod(floor(a/n+.5),6.);a=mod(a+n*.5,n)-n*.5;vec3 c=vec3(length(q.xz)*cos(a),q.y,length(q.xz)*sin(a));
  h=u(h,o(box(c-vec3(k<.5?.90:.96,0,0),vec3(k<.5?.12:.055,.028,k<.5?.032:.016),.012),k<.5?2:1));
  vec3 w=p-vec3(0,.53,0);w.xz=rot(-.95+2.1*ease(0.,1.))*w.xz;
  float L=.86,W=.21,d=(abs(w.x)*W+abs(w.z)*L-L*W)/sqrt(L*L+W*W);float e=ext(d,w.y+.0-.05*(1.-abs(w.z)/W),.05,.012)*.8;
  h=u(h,o(max(e,-w.x),4));h=u(h,o(max(e,w.x),2));
  h=u(h,o(cyl(p-vec3(0,.58,0),.115,.09,.03),1));
  vec3 r=p-vec3(-1.13,.26,-1.13);r.xz=rot(.785398)*r.xz;h=u(h,o(length(vec2(length(r.xz)-.24,r.y))-.065,2));
  h=u(h,o(cyl((p-vec3(-1.0,.25,-1.0)),.15,.13,.04),1));
#elif SCENE==1
  float l=ease(0.,1.);p.y-=.10;H h=page(p,1.,l);
  for(int i=0;i<3;i++)h=u(h,o(cyl(p-vec3(-1.12+float(i)*.17,.165+l*.22,-.89),.048,.02,.01),i==0?4:1));
  float a=ease(.05,1.);
  h=u(h,o(slab(p-vec3(-.64,.115+a*.42,-.02),vec3(.58,.05,.52),.10,.03),3));
  vec3 q=p-vec3(-.64,.18+a*.42,-.02);h=u(h,o(max(cyl(q-vec3(-.25,0,-.2),.12,.03,.012),q.y-.1),1));
  h=u(h,o(tri(q-vec3(.14,0,0),-.26,.36,.40),2));h=u(h,o(tri(q-vec3(-.27,-.012,0),.02,.36,.24),6));
  h=u(h,o(slab(p-vec3(.66,.105+l*.12,-.40),vec3(.50,.035,.062),.06,.02),2));
  h=u(h,o(slab(p-vec3(.60,.100+l*.12,-.16),vec3(.44,.028,.042),.04,.016),3));
  h=u(h,o(slab(p-vec3(.52,.100+l*.12,.01),vec3(.36,.028,.042),.04,.016),3));
  float pr=ease(.55,1.);h=u(h,o(slab(p-vec3(.53,.12+l*.34-pr*.10,.34),vec3(.37,.06,.145),.14,.035),2));
  h=u(h,o(slab(p-vec3(-.05,.095,.80),vec3(1.15,.022,.035),.035,.012),3));
  vec3 c=p-vec3(.80,.36+l*.50-pr*.22,.44);c.xz=rot(-.30)*c.xz;h=u(h,o(ext(arrow(c.xz/.54)*.54-.02,c.y,.06,.03)*.9,4));
#elif SCENE==2
  float g=ease(0.,1.)*.30;H h=o(cyl(p-vec3(0,.85+g,0),.98,.72+g,.02),5);
  for(int i=0;i<3;i++){float y=.27+float(i)*(.58+g);vec3 q=p-vec3(0,y,0);
    float d=cyl(q,1.24,.235,.075);if(i==2)d=max(d,-cyl(q-vec3(0,.24,0),.98,.05,.02));
    h=u(h,o(d,i==1?3:1));
    float a=.785398;for(int j=0;j<3;j++){vec3 e=q;e.xz=rot(a+.30-float(j)*.17+.28)*e.xz;h=u(h,o(length((e-vec3(1.235,0,0))*vec3(1.8,1,1))/1.8-.026,j==0?(i==1?4:2):(i==1?1:3)));}
    vec3 s=q;s.xz=rot(a-.36)*s.xz;h=u(h,o(box(s-vec3(1.225,0,0),vec3(.03,.032,.24),.028),i==1?1:3));}
  vec3 q=p-vec3(0,1.43+2.*g+.20,0);h=u(h,o(cyl(q,.98,.02,.008),2));h=u(h,o(cyl(q-vec3(0,.05,0),.30,.06,.03),1));
#elif SCENE==3
  p/=.92;float g=ease(0.,1.)*.30,G=.74+g*.8;p.y-=.09;
  H h=o(slab(p,vec3(1.18,.08,1.18),.20,.035),1);
  for(int i=0;i<3;i++){vec2 c=i==0?vec2(-.52,-.40):i==1?vec2(.48,-.46):vec2(.06,.50);float k=i==2?.24:.17;h=u(h,o(cyl(p-vec3(c.x,.07+k,c.y),.33,k,.05),i==2?2:3));h=u(h,o(ring(p-vec3(c.x,.10+k,c.y),.33,.012,.018,.006),1));}
  vec3 q=p-vec3(0,G,0);h=u(h,o(slab(q,vec3(1.18,.065,1.18),.20,.03),3));
  h=u(h,o(slab(q-vec3(.0,.12,.0),vec3(.36,.08,.36),.08,.03),5));
  vec3 a=abs(q);h=u(h,o(slab(vec3(a.x-.80,q.y-.085,a.z-.80),vec3(.17,.045,.17),.05,.02),1));
  h=u(h,o(slab(vec3(q.x,q.y-.07,a.z-.80),vec3(.40,.02,.03),.03,.01),1));h=u(h,o(slab(vec3(a.x-.80,q.y-.07,q.z),vec3(.03,.02,.40),.03,.01),1));
  vec3 t=p-vec3(0,2.*G,0);h=u(h,o(slab(t,vec3(1.18,.065,1.18),.20,.03),1));
  h=u(h,o(slab(t-vec3(0,.085,-.90),vec3(1.04,.045,.13),.09,.025),2));
  h=u(h,o(slab(t-vec3(-.50,.085,.02),vec3(.50,.04,.52),.09,.025),3));
  h=u(h,o(slab(t-vec3(.60,.085,-.36),vec3(.40,.03,.06),.06,.018),2));h=u(h,o(slab(t-vec3(.54,.085,-.14),vec3(.34,.025,.04),.04,.015),3));
  h=u(h,o(slab(t-vec3(.52,.10,.36),vec3(.32,.055,.14),.13,.03),4));h=u(h,o(slab(t-vec3(0,.08,.84),vec3(.98,.02,.035),.03,.01),3));
  h.d*=.92;
#elif SCENE==4
  float l=ease(0.,1.);H h=o(max(slab(p-vec3(0,.22,0),vec3(1.12,.17,1.12),.24,.06),-(length(p-vec3(0,.86,0))-.70)),1);
  vec3 a=abs(p);if(a.z>a.x)a.xz=a.zx;float z=clamp(floor(p.x*p.x>p.z*p.z?p.z/.30+.5:p.x/.30+.5),-2.,2.)*.30;float w=(p.x*p.x>p.z*p.z?p.z:p.x)-z;
  h=u(h,o(min(box(vec3(a.x-1.20,p.y-.20,w),vec3(.17,.045,.068),.025),box(vec3(a.x-1.36,p.y-.12,w),vec3(.035,.12,.068),.025))*.8,2));
  h=u(h,o(ring(p-vec3(0,.39,0),.76,.045,.03,.02),3));
  h=u(h,o(cyl(p-vec3(-.88,.395,.88),.055,.014,.006),2));
  h=u(h,o(length(p-vec3(0,.86+l*.46,0))-.62,6));
  float b=2.5+l*2.2;vec3 s=p-vec3(cos(b)*1.0,.86+l*.46+.20*sin(b),sin(b)*1.0);h=u(h,o(length(s)-.135,4));
  vec3 q=p-vec3(0,.86+l*.46,0);vec3 n=normalize(vec3(0.,1.,-.20));float y=dot(q,n);h=u(h,o(length(vec2(length(q-n*y)-1.0,y))-.012,3));
#else
  float l=ease(0.,1.);p.z-=.22;p.y-=.0;H h=o(slab(p-vec3(0,.085,0),vec3(1.42,.075,.94),.16,.04),1);
  vec3 q=p-vec3(0,.165,-.20);vec2 id=clamp(floor(vec2(q.x/.215,q.z/.205)+.5),vec2(-5.,-2.),vec2(5.,2.));
  vec3 k=vec3(q.x-id.x*.215,q.y,q.z-id.y*.205);bool sp=id.y>1.5&&abs(id.x)<2.5;
  float kd=sp?slab(vec3(q.x,q.y,q.z-.41),vec3(.51,.03,.08),.035,.018):slab(k,vec3(.085,.03,.08),.035,.018);
  h=u(h,o(kd*.75,(id.x==5.&&id.y==0.)?4:(sp?2:3)));
  h=u(h,o(slab(p-vec3(0,.158,.62),vec3(.40,.012,.20),.05,.006),3));
  vec3 s=p-vec3(0,.14,-.90);s.yz=rot(.20+.12*l)*s.yz;vec3 f=vec3(s.x,s.z,s.y-.98);
  h=u(h,o(slab(f,vec3(1.42,.055,.95),.15,.03),1));h=u(h,o(slab(f-vec3(0,.045,0),vec3(1.31,.022,.84),.09,.01),5));
  vec3 c=f-vec3(0,.085,0);
  for(int i=0;i<5;i++){float y=.56-float(i)*.27;float x0=-1.08+(i==1||i==3?.24:i==2?.48:0.);float A=i==0?.62:i==1?.95:i==2?.72:i==3?.50:.28,B=i==0?.62:i==1?.95:i==2?1.05:i==3?.86:.74;float L=mix(A,B,ease(.12*float(i),.4+.12*float(i)));
    h=u(h,o(slab(c-vec3(x0+L*.5,0,y),vec3(L*.5,.028,.055),.05,.016),i==0||i==3?6:(i==1?1:3)));
    if(i<3)h=u(h,o(slab(c-vec3(x0+L+.12+.17,0,y),vec3(.17,.028,.055),.05,.016),i==1?6:1));
    if(i==4)h=u(h,o(slab(c-vec3(x0+L+.13,.0,y),vec3(.045,.032,.095),.02,.012),4));}
#endif
  return h;}

vec3 alb(int m){return m==1?PORCELAIN:m==2?BLUE:m==3?SOFT:m==4?ORANGE:m==5?DEEP:vec3(.03,.20,.86);}
uint st;float rnd(){st=st*747796405u+2891336453u;uint w=((st>>((st>>28u)+4u))^st)*277803737u;w=(w>>22u)^w;return float(w)/4294967295.;}
const vec3 KEY=normalize(vec3(-.42,1.25,.80));
vec3 sky(vec3 d){float t=d.y*.5+.5;vec3 c=mix(vec3(.50,.56,.68),vec3(.80,.86,.96),smoothstep(0.,1.,t));return c;}
vec3 seen(vec3 d){ // what a glossy surface reflects: sky plus one big soft window
  vec3 r=normalize(cross(KEY,vec3(0,1,0))),q=cross(r,KEY);float z=dot(d,KEY);vec2 w=vec2(dot(d,r),dot(d,q))/max(z,.001);float s=z>0.?smoothstep(.46,.38,abs(w.x))*smoothstep(.36,.28,abs(w.y)):0.;return sky(d)+s*vec3(5.);}
vec3 nor(vec3 p){vec2 e=vec2(.0009,0);float d=map(p).d;return normalize(vec3(map(p+e.xyy).d-d,map(p+e.yxy).d-d,map(p+e.yyx).d-d));}
float hit(vec3 ro,vec3 rd,float mx,out int m){float t=0.;for(int i=0;i<150;i++){vec3 p=ro+rd*t;H h=map(p);if(h.d<.0007){m=h.m;return t;}t+=h.d*.92;if(t>mx||p.y>4.2&&rd.y>0.)break;}return -1.;}
vec3 cosdir(vec3 n){float a=6.28318*rnd(),z=2.*rnd()-1.;return normalize(n+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)*.999);}
vec3 key(){vec3 r=normalize(cross(KEY,vec3(0,1,0))),q=cross(r,KEY);return normalize(KEY+r*(rnd()-.5)*.62+q*(rnd()-.5)*.62);}
const float KI=.80;
void main(){
  st=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(SEED)*26699u;rnd();rnd();
  vec2 uv=(gl_FragCoord.xy+vec2(rnd(),rnd())-RES*.5)/RES.x*4.5;
  vec3 back=normalize(vec3(1.,.92,1.)),right=normalize(vec3(1,0,-1)),up=cross(back,right);
  vec3 ro=vec3(0,CY,0)+right*uv.x+up*uv.y+back*8.,rd=-back;
  int m;float t=SHADOW>.5?-1.:hit(ro,rd,20.,m);
  if(t<0.){ // shadow catcher, drawn in its own pass so it can be smoothed
    if(SHADOW<.5){OUT=vec4(0);return;}
    vec3 g=ro+rd*(ro.y/back.y)+vec3(0,.002,0);int k;vec3 l=key();float kv=hit(g,l,7.,k)<0.?1.:0.;float av=hit(g,cosdir(vec3(0,1,0)),5.,k)<0.?1.:0.;
    float a=1.-(kv*1.05+av*.75)/1.8;OUT=vec4(vec3(.012,.035,.13)*a,a)*vec4(vec3(1),1.);return;}
  vec3 col=vec3(0),th=vec3(1);vec3 p=ro+rd*t;
  for(int b=0;b<4;b++){
    vec3 n=nor(p),a=alb(m);float F=.04+.96*pow(1.-max(dot(n,-rd),0.),5.);F*=m==6?1.:.62;p+=n*.003;
    if(rnd()<F){vec3 r=reflect(rd,n);r=normalize(r+(cosdir(n)-n)*(m==6?.015:.10));if(dot(r,n)<0.)r=reflect(r,n);rd=r;int k;t=hit(p,rd,9.,k);float g=rd.y<0.?-p.y/rd.y:1e9;if(t<0.||g<t){col+=th*(rd.y<0.?vec3(.62,.67,.76):seen(rd));break;}m=k;p+=rd*t;continue;}
    th*=a;vec3 l=key();float c=dot(n,l);int k;if(c>0.&&hit(p,l,8.,k)<0.)col+=th*c*KI;
    rd=cosdir(n);t=hit(p,rd,9.,k);float g=rd.y<0.?-p.y/rd.y:1e9;
    if(t<0.||g<t){col+=th*(rd.y<0.?vec3(.60,.65,.75):sky(rd))*.62;break;}m=k;p+=rd*t;}
  OUT=vec4(min(col,vec3(6.)),1.);
}

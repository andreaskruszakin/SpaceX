/**
 * What the graphics card runs. `scripts/tight.mjs` takes the notes in these texts out of a bundle.
 *
 * Every program that draws a craft reads a corner the same way: where it is, which way it faces, its material and its part,
 * and where it is on the skin, in meters round and up.
 */
const CORNER = `layout(location=0) in vec3 at;layout(location=1) in vec3 face;layout(location=2) in vec2 kind;layout(location=3) in vec2 skin;
uniform highp mat4 parts[13];
// Half as wide as the craft is, its lowest and its highest point.
uniform highp vec3 box;
// Where a point is on a picture taken from the light's side. The craft fills that picture whichever way the light comes.
vec3 seen(vec3 a,vec3 d){
  float w=length(d.xz)+1e-4,h=(box.z-box.y)*.5;a.y-=box.y+h;
  return vec3(dot(a.xz,vec2(d.z,-d.x))/(w*box.x),(a.y*w-dot(a.xz,d.xz)*d.y/w)/(h*w+box.x*abs(d.y)),-dot(a,d)/(h*abs(d.y)+box.x*w));}
// Ways that lie evenly round a ball.
vec3 way(int i){float y=1.-(float(i)+.5)/16.,a=float(i)*2.3999632;return vec3(cos(a)*sqrt(1.-y*y),y,sin(a)*sqrt(1.-y*y));}
`;
/** The craft from one side, as nothing but how far away it is. */
export const DEPTH = [`${CORNER}uniform vec3 key;uniform int side;
void main(){gl_Position=vec4(seen((parts[int(kind.y)]*vec4(at,1)).xyz,side<0?key:way(side)),1);}`, 'void main(){}'] as const;

/** How open every corner is: the share of 32 ways out that nothing stands in. Each corner becomes one dot of a small picture. */
export const OPEN = [`${CORNER}uniform highp sampler2DShadow dark;out float open;
void main(){
  mat4 q=parts[int(kind.y)];vec3 n=normalize(mat3(q)*face),a=(q*vec4(at,1)).xyz+n*box.x*.012;
  float all=0.,free=0.;
  for(int i=0;i<32;i++){
    vec3 d=way(i);float k=dot(n,d);
    if(k>0.){all+=k;free+=k*texture(dark,vec3((seen(a,d).xy*.5+.5+vec2(i&7,i>>3))/vec2(8,4),seen(a,d).z*.5+.498));}
  }
  // A corner inside another part sees nothing. The skin next to it is only in a corner, so it is not black.
  open=free<.03*all?.5:free/all;
  gl_Position=vec4((float(gl_VertexID&511)+.5)/256.-1.,(float(gl_VertexID>>9)+.5)/128.-1.,0,1);gl_PointSize=1.;
}`, `precision highp float;in float open;out vec4 color;void main(){color=vec4(open);}`] as const;

const HASH = `float hash(vec2 v){v=fract(v*vec2(.1031,.1030));v+=dot(v,v.yx+33.33);return fract((v.x+v.y)*v.x*7.13+v.y);}`;

/**
 * The wear on every surface, painted once into a square that repeats without an edge: clouds, runs that go down, and in the
 * last two which way a fine grain with hairline scratches leans. Read from far away it blurs into an even gray by itself.
 */
export const GRAIN = [`void main(){gl_Position=vec4(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1,0,1);}`, `precision highp float;out vec4 color;
${HASH}
// Smooth noise with so many bumps across and up the square.
float noise(vec2 v,vec2 w){v*=w;vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
  return mix(mix(hash(mod(i,w)+w),hash(mod(i+vec2(1,0),w)+w),f.x),mix(hash(mod(i+vec2(0,1),w)+w),hash(mod(i+1.,w)+w),f.x),f.y);}
float cloud(vec2 v,vec2 w){float e=0.,k=.5;for(int i=0;i<5;i++){e+=k*noise(v,w);w*=2.;k*=.55;}return e/.955;}
float scratch(vec2 v,vec2 w){return smoothstep(.012,0.,abs(noise(v,w)-.5))*smoothstep(.5,.7,noise(v.yx,vec2(7,5)));}
float rise(vec2 v){float e=0.,w=4.;for(int i=0;i<6;i++){e+=noise(v,vec2(w))/w;w*=2.;}
  return e-.004*(scratch(v,vec2(3,11))+scratch(v,vec2(13,2))+scratch(v,vec2(5,6)));}
void main(){
  vec2 v=gl_FragCoord.xy/512.;float h=rise(v);
  color=vec4(smoothstep(.2,.8,cloud(v,vec2(4))),smoothstep(.2,.8,cloud(v,vec2(24,2))),vec2(dFdx(h),dFdy(h))*512.*.3+.5);
}`] as const;

/**
 * Every surface is lit by a small studio worked out here and nowhere stored: a few soft boxes round the craft, a ground and
 * a ceiling. A smooth surface sees them sharp, a rough one sees them blurred.
 *
 * A card needs a tenth of a second to read all of it the first time somebody visits. So there are two of it: a short one with
 * the shapes, the colors and the light, which is there at once, and with `FINE` the one with everything on the skin.
 */
export const CRAFT = [`${CORNER}uniform highp mat4 view;uniform highp vec4 lens;uniform highp vec3 key;uniform highp sampler2D open;
out vec3 n,p,s,o;out vec2 v;out float light;flat out int is;
void main(){
  mat4 q=parts[int(kind.y)];vec4 a=q*vec4(at,1);o=a.xyz;vec3 b=normalize(mat3(q)*face);
  v=skin;is=int(kind.x);light=1.;
#ifdef FINE
  light=texelFetch(open,ivec2(gl_VertexID&511,gl_VertexID>>9),0).r;
#endif
  s=seen(a.xyz+b*box.x*.008,key)*.5+.5;
  p=(view*a).xyz;n=mat3(view)*b;
  gl_Position=vec4(p.xy*lens.xy,-p.z*lens.z,1.-p.z*lens.w);
}`, `precision highp float;precision highp sampler2DShadow;
in vec3 n,p,s,o;in vec2 v;in float light;flat in int is;
uniform vec4 lens,lamps[5],cards[5],stuff[30],wear[30];uniform vec3 low,high;
// How much of the way to a surface shows in what it mirrors, from how far it fades, and how fast.
uniform vec3 air;
// Where the middle of each display is that shines on what is round it, and how bright it is.
uniform vec4 glow[3];
out vec4 color;
// How deep in a groove this dot of the screen is, how much of the main light arrives, and how large the dot is on the skin.
float pit,lit;vec2 f;
${HASH}
#ifdef FINE
uniform sampler2D grain;uniform sampler2DShadow dark;
// The dot on the skin, and how the surface leans there.
vec2 right,up,lean;
vec4 worn(vec2 k){return textureGrad(grain,v*k,right*k,up*k);}
float line(float x,float every){return (fract(x/every+.5)-.5)*every;}
// A groove d meters off, and the way across it. Thinner than a dot of the screen it gets fainter and not thinner.
void cut(float d,vec2 across,float wide,float deep){
  float e=max(wide,dot(f,abs(across))),m=exp2(-4.*d*d/(e*e))*deep*wide/e;
  pit=max(pit,m);lean+=across*d/e*m*2.;}
void plate(vec2 q,vec2 size,float r,float wide){vec2 e=max(abs(q)-size+r,0.);float d=length(e)+1e-5;cut(d-r,sign(q)*e/d,wide,1.);}
void stud(vec2 q,float r){float d=length(q)+1e-5;cut(d-r,q/d,r*.5,.7);}
#endif
vec3 studio(vec3 d,float r){
  vec3 e=mix(low,high,smoothstep(-.35-r,.35+r,d.y));
  float s=.05+r*1.3;
  for(int i=0;i<5;i++){
    vec4 a=lamps[i];vec2 h=cards[i].xy;float z=dot(d,a.xyz);
    if(z>.01){
      vec3 u=normalize(vec3(a.z,0,-a.x)),w=cross(a.xyz,u);
      vec2 g=1.-smoothstep(-s,s,abs(vec2(dot(d,u),dot(d,w)))/z-h);
      vec2 k=h/(h+s*.45);
      e+=(i>0?1.:.25+.75*lit)*a.w*g.x*g.y*k.x*k.y;
    }
  }
  return max(e,0.);}
vec3 soft(vec3 d){
  vec3 e=mix(low,high,d.y*.5+.5);
  for(int i=0;i<5;i++){vec4 a=lamps[i];float k=max(0.,dot(d,a.xyz)*.88+.12);e+=(i>0?1.:lit)*a.w*k*k*cards[i].z;}
  return max(e,0.);}
// Black hexagon tiles: how far this dot is from the edge of its tile, and the middle of that tile.
vec3 hexes(float wide){
  vec2 s=vec2(1,1.7320508)*wide,a=mod(v,s)-s*.5,b=mod(v-s*.5,s)-s*.5,g=dot(a,a)<dot(b,b)?a:b,q=abs(g);
  return vec3(wide*.5-max(q.x,dot(q,vec2(.5,.8660254))),v-g);}
// How far round from the side that meets the air the tiles go, in radians, at a height on the ship.
float tiled(float y){
  float d=mix(132.,100.,smoothstep(8.,12.6,y));
  d=mix(d,127.,smoothstep(38.6,40.6,y));d=mix(d,106.,smoothstep(43.2,43.6,y));
  return radians(mix(d,200.,step(49.,y)));}
bool black(vec2 c){return is==3||abs(c.x/4.5-3.14159)<tiled(c.y)+.03*(hash(c)-.5);}
void main(){
  vec3 N=normalize(n),V=normalize(vec3(-p.xy*lens.w,1.-p.z*lens.w));
  int k=is;vec3 h=vec3(0);pit=0.;lit=1.;f=fwidth(v)+1e-5;float other=0.;
  if(k==4||k==3){
    h=hexes(.27);vec2 g=v-h.yz,q=abs(g),e=q.x>dot(q,vec2(.5,.8660254))?vec2(1,0):vec2(.5,.8660254);
    k=black(h.yz)?3:2;
    // Where the tiles end, a dot of the screen is part tile and part steel.
    if(black(h.yz+sign(g)*e*.27)!=(k==3))other=max(0.,.5-h.x/dot(f,e));
  }
  vec4 t=stuff[k];vec3 base=t.rgb;float rough=abs(t.w),metal=t.w<0.?1.:0.,coat=k==5?1.:k==0||k==13||k==15||k==16?.35:0.;
#ifdef FINE
  right=dFdx(v);up=dFdy(v);
  // Where the light only grazes a surface, the surface's own triangles would shade each other.
  float faces=smoothstep(0.,.35,dot(N,lamps[0].xyz));
  if(faces>0.)for(int i=0;i<9;i++)lit-=faces/9.*(1.-texture(dark,s+vec3(vec2(i%3-1,i/3-1)*vec2(.0045,.0022),-.004)));
  vec4 w=wear[k],m=worn(w.xx*.15),g=worn(w.xx);
  float dirt=m.r+m.g-1.;
  lean=(g.ba-.5)*w.w;
  if(k==2||k==12){
    // Rolled steel in rings 1.83 m tall. No ring sits quite like the next one, and none is quite round.
    float ring=floor(v.y/1.83),y=line(v.y,1.83),a=hash(vec2(ring,3));
    // Long soft waves, the same from near and from far.
    vec2 q=v*vec2(.0707,.016);float far=max(4.2,log2(f.y*18.));
    lean+=(textureLod(grain,q,far).ba-.5)*vec2(.3,.06)+(textureLod(grain,q*vec2(2,5)+a,far).ba-.5)*vec2(.1,.06)+vec2((a-.5)*.05,(hash(vec2(ring,8))-.5)*.05-.06*sign(y)*exp2(-abs(y)*9.));
    // The heat of welding leaves straw and blue beside the seam.
    float hot=exp2(-abs(y)*14.);
    base*=(.93+.1*a+.07*dirt)*mix(vec3(1),vec3(.88,.83,.78),hot*.6);
    rough*=.85+.3*a+.5*hot;
    cut(y,vec2(0,1),.022,.7);cut(line(v.x+ring*4.1,9.425),vec2(1,0),.016,.5);
    stud(vec2(line(v.x,.3),abs(y)-.14),.012);
    if(is==12||is==4&&(abs(v.y-6.05)<.65||abs(v.y-33.95)<.55)){float x=line(v.x,.3);cut(x,vec2(1,0),.12,1.);}
  }else if(k==3){
    // No two tiles are quite alike, which evens out from far away.
    float near=smoothstep(.5,.08,f.y*2.),a=hash(floor(h.yz*37.)+.5)-.5,e=max(f.x+f.y,.006);
    float gap=mix(smoothstep(e,0.,h.x-.004),.1,smoothstep(.3,.8,e/.27));
    base*=1.+near*(a*1.1+(a>.485?1.8:0.))+dirt*.8;base*=1.-.9*gap;pit=gap*.8;
    rough+=.2*near*a;
    lean+=(vec2(hash(h.yz*91.),hash(h.zy*57.))-.5)*.09*near-normalize(v-h.yz)*smoothstep(.03,0.,h.x)*.35*near;
  }else if(k==5){
    // Solar cells under glass. Each one leans its own way a little, so the light breaks from cell to cell.
    vec2 c=vec2(.493,.585),i=floor(v/c),q=vec2(line(v.x,c.x),line(v.y,c.y));float a=hash(i+7.);
    lean+=(vec2(a,hash(i.yx+3.))-.5)*.07;base*=.82+.36*a;
    float fine=max(smoothstep(f.x+.004,.002,abs(line(v.x,.0822)))*.004/(f.x+.004),smoothstep(f.y+.003,.002,abs(line(v.y,.0244)))*.003/(f.y+.003));
    base+=.05*fine;
    cut(q.x,vec2(1,0),.012,1.);cut(q.y,vec2(0,1),.012,1.);
  }else if(k==9){
    // A first stage that has flown: gray with soot, cleaner where the tanks were cold, white where the welds are taped.
    vec2 q=vec2(v.x-.9,v.y-3.9),c=vec2(2.8746,5.95),d=abs(vec2(line(q.x,c.x),line(q.y,c.y)))-vec2(.075,.11);
    float a=hash(floor(q/c)+5.),run=worn(vec2(.26,.021)).r,fine=worn(vec2(.52,.05)).g;
    float tape=max(smoothstep(f.x,-f.x,d.x),smoothstep(f.y,-f.y,d.y));
    float soot=.25+.25*a+.2*smoothstep(26.,4.,v.y)+.25*smoothstep(18.+f.y,18.-f.y,v.y)+.25*smoothstep(31.,38.,v.y)+.9*(run-.5)+.5*(fine-.5);
    base*=1.-.8*smoothstep(.0,1.1,soot)*(1.-.65*tape);
    base*=1.+.1*(worn(vec2(.09,2.)).g-.5);
    rough+=.12*soot-.1*tape;
  }else if(k==6){
    // A bell is blue and straw from its own heat, and its wall is a row of thin pipes.
    float a=smoothstep(.15,1.1,v.y);
    base*=mix(vec3(.62,.66,.78),vec3(1.05,.86,.66),a)*(1.+.8*dirt);
    lean.x+=line(v.x,.05)*8.*smoothstep(.03,.01,f.x);cut(line(v.y,.31),vec2(0,1),.02,.6);
  }else if(k==15){
    // The capsule's own skin: the hatch, the cover of the parachutes behind it, the lids over the engines, and the joints.
    float x=line(v.x,11.844),a=abs(x),b=2.961-abs(a-2.961);
    plate(vec2(x,v.y-5.42),vec2(.72,.53),.17,.02);
    plate(vec2(5.922-a,v.y-5.55),vec2(1.15,.85),.3,.016);
    vec2 c=vec2(abs(b-1.908)-.13,v.y-4.42);float e=length(c)+1e-5;cut(e-.125,c/e,.01,.8);
    cut(v.y-6.74,vec2(0,1),.014,.9);cut(v.y-3.98,vec2(0,1),.012,.6);
    stud(vec2(line(v.x,.2961),v.y-6.86),.013);stud(vec2(line(v.x,.1974),v.y-3.88),.013);
  }else if(k==16){
    // The trunk is a ring of narrow panels between two frames.
    cut(line(v.x,.3701),vec2(1,0),.009,.7);cut(v.y-3.34,vec2(0,1),.012,.9);cut(v.y-.16,vec2(0,1),.012,.9);
    stud(vec2(line(v.x,.18505),v.y-3.42),.011);stud(vec2(line(v.x,.18505),v.y-.08),.011);
  }else if(k==8){
    // A window is domed a little and sits in a rubber ring.
    float e=length(v/vec2(.15,.27)),r=smoothstep(-.5,.5,(e-.8)/max(f.x/.15,f.y/.27));lean+=v*vec2(1.6,.9);
    base=mix(base,vec3(.012),r);rough=mix(rough,.55,r);cut((e-.8)*.15,vec2(1,0),.008,.6);
  }else if(k==17){
    // Belts are woven, with a stitched edge.
    float near=smoothstep(.003,.001,f.y);
    lean.y+=near*.5*sin(v.y*1400.+abs(line(v.x,.012))*700.);base*=1.+.5*near*sin(v.y*1400.);
  }
  base*=1.+w.y*dirt;rough=clamp(rough*(1.+w.z*(g.r+m.r-1.)),.06,1.);
  base*=1.-.5*pit;rough=mix(rough,.8,pit*.6);coat*=1.-pit;
  // Which way round and up run on this dot of the screen, so what leans on the skin leans here.
  vec3 P=cross(dFdy(p),N),Q=cross(N,dFdx(p)),X=P*right.x+Q*up.x,Y=P*right.y+Q*up.y;
  N=normalize(N-(X*lean.x+Y*lean.y)*inversesqrt(max(max(dot(X,X),dot(Y,Y)),1e-24)));
#endif
  if(other>0.){t=stuff[5-k];base=mix(base,t.rgb,other);rough=mix(rough,abs(t.w),other);metal=mix(metal,float(k==3),other);}
  float nv=clamp(dot(N,V),.03,1.);
  vec3 f0=mix(vec3(.04),base,metal),R=reflect(-V,N);
  // The boxes stand a few meters away, not at infinity, so a long tank sees them move as you look up it.
  R=normalize(R+p*air.x);
  vec4 r=rough*vec4(-1,-.0275,-.572,.022)+vec4(1,.0425,1.04,-.04);
  vec2 ab=vec2(-1.04,1.04)*(min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y)+r.zw;
  // In a corner a pale surface gets some light back from its neighbor. A reflection has a way out only where the corner is open.
  float shade=light/(1.-.6*base.g*(1.-light))*(1.-.4*pit),clear=clamp(pow(nv+light,exp2(-12.*rough-1.))-1.+light,0.,1.)*(1.-.6*pit);
  vec3 c=base*(1.-metal)*soft(N)*shade+studio(R,rough)*(f0*ab.x+ab.y)*clear;
  if(coat>0.)c+=coat*studio(R,.12)*(.04+.6*pow(1.-nv,5.))*clear;
  // The guides of a docking port are marked on the picture, so they shine where no light reaches.
  if(k==20||k==21)c+=base*(k==21?.5:.22);
  // The walls of the cabin throw light at each other, less of it behind the console. A display lights what it faces.
  if(k==28)c=(c+base*.09*light)*(1.-.62*smoothstep(-.95,-.3,o.y)*(1.-smoothstep(.45,1.1,abs(o.x))));
  for(int i=0;i<3;i++)if(glow[i].w>0.){vec3 d=glow[i].xyz-p;float a=dot(d,d);c+=glow[i].w*(base+.02)*vec3(.72,.84,1)*max(0.,dot(N,d)*inversesqrt(a))/(.02+a);}
  c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
  color=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))+(hash(gl_FragCoord.xy)-.5)/255.,1)*exp(-max(0.,length(vec3(p.xy,p.z-1./max(lens.w,1e-3)))-air.y)*air.z);
}`] as const;

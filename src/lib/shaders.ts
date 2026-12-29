export const common = /* glsl */`
  float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
  float noise(vec2 p) {
    vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);
  }
  float fbm(vec2 p) {
    float f=0.0; float a=0.5;
    mat2 rot=mat2(.8,-.6,.6,.8);
    for(int i=0;i<5;i++){ f+=a*noise(p); p=rot*p*2.03+vec2(7.1,2.4);a*=.5; }
    return f;
  }
  float stars(vec2 p,float density,float seed) {
    p*=density; vec2 cell=floor(p); vec2 off=vec2(hash(cell+seed),hash(cell+seed+2.2))*.8+.1;
    float d=length(fract(p)-off); float v=hash(cell+13.2+seed);
    return pow(max(0.,1.-d*15.),4.)*smoothstep(.76,1.,v);
  }
`;
export const planeVertex = /* glsl */`
varying vec2 vUv;
void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }
`;
export const skyFragment = /* glsl */`
varying vec2 vUv;
uniform float uTime;
${common}
void main(){
 vec2 uv=vUv; vec2 p=uv*vec2(2.3,1.0);
 float n=fbm(p*3.1+vec2(uTime*.004,0.));
 float n2=fbm(p*6.0+vec2(n*.7,0.));
 float band=exp(-pow((uv.y-.5-.12*sin(uv.x*7.0)) * 4.6,2.));
 vec3 sky=mix(vec3(.025,.015,.063),vec3(.095,.044,.19),uv.y);
 sky+=vec3(.27,.10,.43)*pow(n,2.)*band*1.65;
 sky+=vec3(.18,.055,.21)*pow(n2,4.)*band*1.7;
 float aur=exp(-abs(uv.y-.57-.13*sin(p.x*3.4+n*.8))*16.0)*smoothstep(.2,.5,n)*.55;
 sky+=aur*vec3(.19,.13,.35);
 float haze=pow(1.0-uv.y,6.0);
 sky+=haze*vec3(.14,.065,.22);
 float st=stars(p,70.,3.)*.7+stars(p,132.,7.)*.36+stars(p,29.,1.)*.7;
 sky+=st*vec3(.88,.71,1.);
 gl_FragColor=vec4(sky,1.);
}
`;
export const starGlowFragment = /* glsl */`
varying vec2 vUv;
void main(){
 vec2 p=(vUv-.5)*2.; float r=length(p);
 float core=exp(-r*r*25.);
 float haze=exp(-r*r*5.)*.24;
 float rays=exp(-abs(p.x)*60.)*exp(-abs(p.y)*6.)+exp(-abs(p.y)*60.)*exp(-abs(p.x)*6.);
 gl_FragColor=vec4(mix(vec3(.66,.36,1.),vec3(1.,.84,.67),core), (core*.65+haze+rays*.17)*(1.-smoothstep(.8,1.,r)));
}
`;

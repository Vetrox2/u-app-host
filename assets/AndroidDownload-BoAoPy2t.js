import{L as e,t,z as n}from"./jsx-runtime-61MjKQHI.js";import{u as r}from"./auth-BTDpNhC-.js";import{F as i,P as a}from"./i18n-kf1x7x1N.js";import{a as o}from"./ThemeSwitcher-WbDIpE_9.js";import{i as s,n as c}from"./button-CyooCqru.js";import{a as l,i as u,n as d,r as f,t as p}from"./useThemeColors-8eS8yG2W.js";var m={name:`lock`,size:24,node:[[`rect`,{width:`18`,height:`11`,x:`3`,y:`11`,rx:`2`,ry:`2`,key:`1w4ew1`}],[`path`,{d:`M7 11V7a5 5 0 0 1 10 0v4`,key:`fwvmzm`}]]};m.node;var h=a(m),g=n(e(),1),_=t(),v=9e6,y=12e4,b={grid:0,hex:1,spiral:2,scatter:3},x=Math.PI*(3-Math.sqrt(5)),S=`#version 300 es
precision highp float;
layout(location = 0) in vec4 aDot;
uniform vec2 uSize;
uniform float uPixel;
uniform float uRadius;
uniform float uCell;
uniform vec4 uLens;
uniform vec2 uWarp;
uniform vec3 uGlow;
uniform vec3 uFrom;
uniform vec3 uTo;
uniform vec4 uGlowColor;
uniform vec3 uGradient;
uniform float uTime;
uniform float uWave;
uniform float uSparkle;
uniform float uFocus;
uniform float uBase;
uniform float uLight;
out vec2 vLocal;
out float vRadius;
out float vBlur;
out float vHalo;
out float vHaloWidth;
out vec3 vColor;
out float vAlpha;

vec3 toRgb(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.291485548 * lab.z;
  vec3 lms = vec3(l * l * l, m * m * m, s * s * s);
  vec3 lin = clamp(vec3(
    4.0767416621 * lms.x - 3.3077115913 * lms.y + 0.2309699292 * lms.z,
    -1.2684380046 * lms.x + 2.6097574011 * lms.y - 0.3413193965 * lms.z,
    -0.0041960863 * lms.x - 0.7034186147 * lms.y + 1.707614701 * lms.z
  ), 0.0, 1.0);
  return mix(lin * 12.92, 1.055 * pow(lin, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, lin));
}

vec3 blend(vec3 a, vec3 b, float t) {
  vec2 ab = mix(a.yz, b.yz, t);
  float chroma = mix(length(a.yz), length(b.yz), t);
  float len = length(ab);
  return vec3(mix(a.x, b.x, t), len > 1e-5 ? ab * (chroma / len) : ab);
}

vec3 wave(vec2 p, float t) {
  float ay = p.x * 0.018 + t + 1.1 * sin(p.y * 0.016 - t * 0.4);
  float ax = p.y * 0.021 + t * 0.7 + 1.3 * sin(p.x * 0.013 + t * 0.3);
  float spread = cos(ay) * 0.0176 * cos(p.y * 0.016 - t * 0.4) + 0.5 * cos(ax) * 0.0169 * cos(p.x * 0.013 + t * 0.3);
  return uWave * vec3(0.5 * sin(ax), sin(ay), spread);
}

void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  vec2 center = uSize * 0.5;
  vec3 swell = wave(aDot.xy, uTime);
  vec2 source = center + (aDot.xy - center) * mix(1.12, 1.0, uFocus) + swell.xy;

  vec2 rel = source - uLens.xy;
  float x = length(rel) / uLens.z;
  float y = clamp(1.0 - x * x, 0.0, 1.0);
  float w = y * y * y;
  float k = uWarp.x * uLens.w;
  float grow = 1.0 + k * w;
  float spread = 1.0 + k * (w - 6.0 * x * x * y * y);
  float theta = uWarp.y * uLens.w * w;
  vec2 turn = vec2(cos(theta), sin(theta));
  vec2 display = uLens.xy + vec2(turn.x * rel.x - turn.y * rel.y, turn.y * rel.x + turn.x * rel.y) * grow;
  float scale = sqrt(max(grow * spread, 0.02));

  float spark = 0.0;
  if (uSparkle > 0.0) {
    float phase = 0.5 + 0.5 * sin(uTime * (0.55 + aDot.w * 0.9) + aDot.z * 6.2831853);
    spark = pow(phase, 48.0) * step(0.72, fract(aDot.z * 7.31 + aDot.w * 3.17)) * uSparkle;
  }

  float pool = 0.0;
  if (uGlow.x > 0.0) {
    float g = length(display - uLens.xy) / uGlow.x;
    float q = clamp(1.0 - g * g, 0.0, 1.0);
    pool = q * q * uGlow.y * uLens.w;
  }

  float radius = uRadius * (1.0 + 0.7 * spark);
  float device = radius * scale * uPixel;
  float fade = 1.0;
  if (device < 0.75) {
    fade = device * device / 0.5625;
    radius = 0.75 / (scale * uPixel);
  }
  float blur = (1.0 - uFocus) * uCell * 0.42;
  float energy = pow(radius / (radius + blur), 1.15);
  float halo = pool * uGlow.z;
  float haloWidth = 2.0 + radius * 1.5;
  float pad = radius + blur * 1.2 + 1.5 / (scale * uPixel) + (halo > 0.0 ? haloWidth * 2.5 : 0.0);

  float t = clamp(dot(aDot.xy - center, uGradient.xy) / uGradient.z + 0.5, 0.0, 1.0);
  vec3 tone = blend(uFrom, uTo, t);
  vec3 deep = vec3(tone.x * 0.72, tone.yz * 1.3);
  vec3 base = toRgb(tone);
  vec3 lit = toRgb(mix(deep, uGlowColor.xyz, uGlowColor.w));
  vec3 color = mix(base, lit, clamp(pool, 0.0, 1.0) * 0.8);
  color = mix(color, uLight > 0.5 ? color * 0.6 : vec3(1.0), spark * 0.55);

  vLocal = corner * pad;
  vRadius = radius + blur;
  vBlur = blur * 0.7;
  vHalo = halo;
  vHaloWidth = haloWidth;
  vColor = color;
  float shade = clamp(1.0 - swell.z * 2.5, 0.4, 1.6);
  vAlpha = mix(min(uBase * shade, 1.0), 1.0, clamp(max(pool, spark), 0.0, 1.0)) * fade * energy * smoothstep(0.0, 0.25, uFocus + 0.08);
  vec2 point = display + corner * pad * scale;
  gl_Position = vec4(point.x / uSize.x * 2.0 - 1.0, 1.0 - point.y / uSize.y * 2.0, 0.0, 1.0);
}`,C=`#version 300 es
precision highp float;
uniform float uOpacity;
in vec2 vLocal;
in float vRadius;
in float vBlur;
in float vHalo;
in float vHaloWidth;
in vec3 vColor;
in float vAlpha;
out vec4 fragColor;

void main() {
  float dist = length(vLocal);
  float d = dist - vRadius;
  float edge = max(fwidth(dist), 1e-4) + vBlur;
  float cover = 1.0 - smoothstep(-0.5 * edge, 0.5 * edge, d);
  float glow = vHalo * exp(-max(d, 0.0) / vHaloWidth) * 0.5;
  float alpha = min(cover + glow, 1.0) * vAlpha * uOpacity;
  if (alpha < 0.002) discard;
  fragColor = vec4(vColor * alpha, alpha);
}`,w=(e,t,n)=>Math.min(n,Math.max(t,e)),T=e=>{let t=String(e||``).trim(),n=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);if(n){let e=n[1].length===3?n[1].replace(/./g,e=>e+e):n[1];return[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)}let r=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(t);return r?[r[1],r[2],r[3]].map(e=>w(parseFloat(e)/255,0,1)):null},E=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,D=e=>{let[t,n,r]=e.map(E),i=Math.cbrt(.4122214708*t+.5363325363*n+.0514459929*r),a=Math.cbrt(.2119034982*t+.6806995451*n+.1073969566*r),o=Math.cbrt(.0883024619*t+.2817188376*n+.6299787005*r);return[.2104542553*i+.793617785*a-.0040720468*o,1.9779984951*i-2.428592205*a+.4505937099*o,.0259040371*i+.7827717662*a-.808675766*o]},O=(e,t,n)=>{let r=D(T(e)||t);if(!n)return r;let i=Math.atan2(r[2],r[1])*180/Math.PI,a=w(1-Math.abs(i-85)/40,0,1),o=.6+.16*a*a*(3-2*a);if(r[0]<=o)return r;let s=1+(r[0]-o)*1.6;return[o,r[1]*s,r[2]*s]},k=e=>{let t=D(T(e)||[1,1,1]);return Math.hypot(t[1],t[2])},A=(e,t,n)=>{let r=Math.imul(e,374761393)+Math.imul(t,668265263)+Math.imul(n,1274126177)|0;return r=Math.imul(r^r>>>13,1274126177),r^=r>>>16,(r>>>0)/4294967296},j=(e,t,n)=>{let r=0;for(let i=1;i<48;i++){let a=i/48,o=(1-a*a)**3,s=a*e,c=1+t*o,l=n*o;r=Math.max(r,Math.hypot(s*(c*Math.cos(l)-1),s*c*Math.sin(l)))}return r},M=(e,t,n,r,i)=>{let a=e/2,o=t/2,s=-i,c=e+i,l=-i,u=t+i,d=[],f=(e,t,n,r)=>{e>=s&&e<=c&&t>=l&&t<=u&&d.push(e,t,n,r)};if(r===b.spiral){let r=n/Math.sqrt(Math.PI),s=Math.hypot(e/2+i,t/2+i),c=Math.ceil((s/r)**2);for(let e=0;e<c;e++){let t=r*Math.sqrt(e+.5),n=e*x;f(a+t*Math.cos(n),o+t*Math.sin(n),A(e,0,3),A(e,0,4))}}else{let s=r===b.hex?n*Math.sqrt(3)/2:n,c=Math.ceil((e/2+i)/n)+1,l=Math.ceil((t/2+i)/s)+1;for(let e=-l;e<=l;e++)for(let t=-c;t<=c;t++){let i=a+t*n+(r===b.hex&&e&1?n/2:0),c=o+e*s;r===b.scatter&&(i+=(A(t,e,1)-.5)*n*.8,c+=(A(t,e,2)-.5)*n*.8),f(i,c,A(t,e,3),A(t,e,4))}}return new Float32Array(d)},N=(e,t,n)=>{let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(console.error(e.getShaderInfoLog(r)),e.deleteShader(r),null)):null},P=e=>{let t=N(e,e.VERTEX_SHADER,S),n=N(e,e.FRAGMENT_SHADER,C),r=t&&n?e.createProgram():null;if(!t||!n||!r)return t&&e.deleteShader(t),n&&e.deleteShader(n),null;if(e.attachShader(r,t),e.attachShader(r,n),e.linkProgram(r),e.deleteShader(t),e.deleteShader(n),!e.getProgramParameter(r,e.LINK_STATUS))return console.error(e.getProgramInfoLog(r)),e.deleteProgram(r),null;let i={},a=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let t=0;t<a;t++){let n=e.getActiveUniform(r,t);n&&(i[n.name]=e.getUniformLocation(r,n.name))}return{program:r,uniforms:i}},F=({dotRadius:e=1.5,dotSpacing:t=14,pattern:n=`grid`,gradientFrom:r=`#5227FF`,gradientTo:i=`#FF9FFC`,gradientAngle:a=135,cursorRadius:o=240,bulgeStrength:s=.6,twist:c=0,glowColor:l=`#ffffff`,glowRadius:u=160,glowIntensity:d=.8,baseOpacity:f=.55,waveAmplitude:p=0,sparkle:m=!1,speed:h=1,interactive:x=!0,holdToZoom:S=!0,intro:C=!0,lightMode:T=!1,opacity:E=1,maxDevicePixelRatio:D=2,className:A=``,style:N})=>{let F=(0,g.useRef)(null),I=(0,g.useRef)(null),L=(0,g.useRef)(null),[R,z]=(0,g.useState)(0),B=w(e,.25,12),V=B*2+w(t,1,200),H=a*Math.PI/180,U={radius:B,step:V,pattern:b[n]??b.grid,from:O(r,[.32,.15,1],T),to:O(i,[1,.62,.99],T),glowColor:O(l,[1,1,1],T),glowWeight:T?w((k(l)-.02)/.06,0,1):1,direction:[Math.sin(H),-Math.cos(H)],lensRadius:w(o,20,2e3),strength:w(s,-1,1),twist:w(c,-360,360)*Math.PI/180,glowRadius:Math.max(0,u),glowIntensity:w(d,0,2),base:w(f,0,1),wave:w(p,0,60),sparkle:+!!m,speed:Math.max(0,h),interactive:x,holdToZoom:S,intro:C,light:T,opacity:w(E,0,1),maxRatio:w(D,.5,3)},W=(0,g.useRef)(U);return W.current=U,(0,g.useEffect)(()=>{L.current?.()}),(0,g.useEffect)(()=>{let e=F.current,t=I.current;if(!e||!t)return;let n=t.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:`high-performance`}),r=n?P(n):null;if(!n||!r)return;let i=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,a=n.createVertexArray(),o=n.createBuffer();n.bindVertexArray(a),n.bindBuffer(n.ARRAY_BUFFER,o),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,4,n.FLOAT,!1,16,0),n.vertexAttribDivisor(0,1),n.bindVertexArray(null);let s={width:1,height:1,ratio:1},c={x:0,y:0,inside:!1,down:!1},l={x:0,y:0,vx:0,vy:0,presence:0,zoom:0,ready:!1},u=``,d=0,f=Math.random()*100,p=W.current.intro&&!i&&R===0?0:1,m=0,h=0,g=!0,_=document.visibilityState!==`hidden`,b=!1,x=(e,t)=>w((e.strength>=0?e.strength*1.2:e.strength*.7)*(1+t*.6),-.85,1.45),S=()=>{let e=W.current,t=j(e.lensRadius,x(e,+!!e.holdToZoom),e.twist*(e.holdToZoom?1.6:1)),r=Math.ceil(t+e.wave+e.step*2),i=(s.width+r*2)*(s.height+r*2),a=Math.max(e.step,Math.sqrt(i/y)),c=`${s.width}|${s.height}|${a}|${e.pattern}|${r}`;if(c===u)return;u=c;let l=M(s.width,s.height,a,e.pattern,r);d=l.length/4,n.bindBuffer(n.ARRAY_BUFFER,o),n.bufferData(n.ARRAY_BUFFER,l,n.STATIC_DRAW)},C=()=>{let n=W.current,r=e.getBoundingClientRect(),i=Math.max(1,r.width),a=Math.max(1,r.height),o=Math.min(window.devicePixelRatio||1,n.maxRatio,Math.sqrt(v/(i*a))),c=Math.max(1,Math.round(i*o)),l=Math.max(1,Math.round(a*o));(t.width!==c||t.height!==l)&&(t.width=c,t.height=l),s.width=i,s.height=a,s.ratio=c/i,S()},T=e=>{if(m=0,b)return;let o=W.current,u=w((e-h)/1e3||0,0,.05);h=Math.max(h,e),i||(f+=u*o.speed),p<1&&(p=Math.min(1,p+u/1.8));let v=o.interactive&&c.inside;if(v&&(!l.ready||l.presence<.01)&&(l.x=c.x,l.y=c.y,l.vx=0,l.vy=0,l.ready=!0),l.ready){let e=1+2*u*18,t=u*324,n=u*t,r=1/(e+n),i=(e*l.x+u*l.vx+n*c.x)*r,a=(e*l.y+u*l.vy+n*c.y)*r;l.vx=(l.vx+t*(c.x-l.x))*r,l.vy=(l.vy+t*(c.y-l.y))*r,l.x=i,l.y=a}let y=+!!v;l.presence+=(y-l.presence)*(1-Math.exp(-u/(v?.18:.4)));let S=v&&c.down&&o.holdToZoom?1:0;l.zoom+=(S-l.zoom)*(1-Math.exp(-u/.14));let C=p<.5?4*p*p*p:1-(-2*p+2)**3/2,E=l.presence*l.presence*(3-2*l.presence),D=Math.abs(s.width*o.direction[0])+Math.abs(s.height*o.direction[1]);n.viewport(0,0,t.width,t.height),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE_MINUS_SRC_ALPHA),n.useProgram(r.program),n.bindVertexArray(a);let O=r.uniforms;n.uniform2f(O.uSize,s.width,s.height),n.uniform1f(O.uPixel,s.ratio),n.uniform1f(O.uRadius,o.radius),n.uniform1f(O.uCell,o.step),n.uniform4f(O.uLens,l.x,l.y,o.lensRadius*(1+l.zoom*.12),E),n.uniform2f(O.uWarp,x(o,l.zoom),o.twist*(1+l.zoom*.6)),n.uniform3f(O.uGlow,o.glowRadius*(1+l.zoom*.1),o.glowIntensity*(1+l.zoom*.25),+!o.light),n.uniform3f(O.uFrom,o.from[0],o.from[1],o.from[2]),n.uniform3f(O.uTo,o.to[0],o.to[1],o.to[2]),n.uniform4f(O.uGlowColor,o.glowColor[0],o.glowColor[1],o.glowColor[2],o.glowWeight),n.uniform3f(O.uGradient,o.direction[0],o.direction[1],Math.max(D,1)),n.uniform1f(O.uTime,f),n.uniform1f(O.uWave,o.wave),n.uniform1f(O.uSparkle,o.sparkle),n.uniform1f(O.uFocus,C),n.uniform1f(O.uBase,o.light?Math.min(1,o.base*1.3):o.base),n.uniform1f(O.uLight,+!!o.light),n.uniform1f(O.uOpacity,o.opacity),d&&n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,d);let k=Math.abs(c.x-l.x)+Math.abs(c.y-l.y)>.05||Math.hypot(l.vx,l.vy)>.5,A=Math.abs(y-l.presence)>.002||Math.abs(S-l.zoom)>.002||l.presence>.002&&k,j=!i&&o.speed>0&&(o.wave>0||o.sparkle>0);(p<1||A||j)&&g&&_&&(m=requestAnimationFrame(T))},E=()=>{!m&&!b&&g&&_&&(h=performance.now(),m=requestAnimationFrame(T))};L.current=()=>{C(),E()};let D=t=>{let n=e.getBoundingClientRect();return{x:t.clientX-n.left,y:t.clientY-n.top,inside:t.clientX>=n.left&&t.clientX<=n.right&&t.clientY>=n.top&&t.clientY<=n.bottom}},O=e=>{let t=D(e);c.x=t.x,c.y=t.y,c.inside=t.inside,E()},k=e=>{let t=D(e);c.x=t.x,c.y=t.y,c.inside=t.inside,c.down=t.inside,E()},A=()=>{c.inside=!1,c.down=!1,E()},N=e=>{c.down=!1,e.pointerType!==`mouse`&&(c.inside=!1),E()};window.addEventListener(`pointermove`,O,{passive:!0}),window.addEventListener(`pointerdown`,k,{passive:!0}),window.addEventListener(`pointerup`,N,{passive:!0}),window.addEventListener(`pointercancel`,N,{passive:!0}),document.documentElement.addEventListener(`pointerleave`,A);let B=e=>{e.preventDefault(),b=!0,cancelAnimationFrame(m),m=0},V=()=>z(e=>e+1);t.addEventListener(`webglcontextlost`,B),t.addEventListener(`webglcontextrestored`,V);let H=new ResizeObserver(()=>{C(),E()});H.observe(e);let U=new IntersectionObserver(e=>{g=e.some(e=>e.isIntersecting),E()});U.observe(e);let G=()=>{_=document.visibilityState!==`hidden`,E()};return document.addEventListener(`visibilitychange`,G),C(),E(),()=>{cancelAnimationFrame(m),L.current=null,H.disconnect(),U.disconnect(),window.removeEventListener(`pointermove`,O),window.removeEventListener(`pointerdown`,k),window.removeEventListener(`pointerup`,N),window.removeEventListener(`pointercancel`,N),document.documentElement.removeEventListener(`pointerleave`,A),document.removeEventListener(`visibilitychange`,G),t.removeEventListener(`webglcontextlost`,B),t.removeEventListener(`webglcontextrestored`,V),n.isContextLost()||(n.deleteBuffer(o),n.deleteVertexArray(a),n.deleteProgram(r.program))}},[R]),(0,_.jsx)(`div`,{ref:F,className:`relative h-full w-full overflow-hidden ${A}`.trim(),style:N,children:(0,_.jsx)(`canvas`,{ref:I,className:`absolute inset-0 block h-full w-full`,"aria-hidden":`true`})})},I=24e5,L=4,R={"top-left":{anchor:[0,-.2],dir:[0,1]},"top-center":{anchor:[.5,-.2],dir:[0,1]},"top-right":{anchor:[1,-.2],dir:[0,1]},left:{anchor:[-.2,.5],dir:[1,0]},right:{anchor:[1.2,.5],dir:[-1,0]},"bottom-left":{anchor:[0,1.2],dir:[0,-1]},"bottom-center":{anchor:[.5,1.2],dir:[0,-1]},"bottom-right":{anchor:[1,1.2],dir:[0,-1]}},z=`#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`,B=`#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uScale;
uniform float uTime;
uniform vec2 uSource;
uniform vec2 uAim;
uniform float uReach;
uniform vec3 uColor;
uniform float uSpread;
uniform float uLength;
uniform float uFade;
uniform float uSaturation;
uniform float uPulsating;
uniform float uNoise;
uniform float uDistortion;
uniform float uDensity;
uniform float uSharpness;
uniform float uGlow;
uniform float uHaze;
uniform float uAtmosphere;
uniform float uIntensity;
uniform vec4 uShadow;
uniform vec4 uPulses[${L}];
uniform vec2 uIntro;
uniform float uLight;
uniform float uOpacity;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x), w.y);
}

float shape(float strength, float width) {
  float edge = max(mix(0.5, 0.08, uSharpness), width);
  return mix(strength, smoothstep(0.62 - edge, 0.62 + edge, strength), uSharpness);
}

void main() {
  vec2 coord = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uScale;
  vec2 delta = coord - uSource;
  float distance = length(delta);
  vec2 dir = delta / max(distance, 1e-4);
  float cosAngle = dot(dir, uAim);
  float angle = cosAngle + uDistortion * sin(uTime * 2.0 + distance * 0.02) * 0.2;
  float slope = fwidth(angle);
  float depth = distance / uReach;

  float source = exp(-depth * depth * 9.0) * 0.9 + exp(-depth * 3.2) * 0.25;
  float glowLight = uGlow * source * smoothstep(-0.2, 0.6, cosAngle);
  float spread = pow(max(angle, 0.0), 1.0 / uSpread);
  float lengthFalloff = clamp(1.0 - distance / (uReach * uLength), 0.0, 1.0);
  float fadeFalloff = clamp(1.0 - distance / (uReach * uFade), 0.5, 1.0);
  float envelope = spread * lengthFalloff * fadeFalloff;
  float reveal = uIntensity * uIntro.y * (1.0 - smoothstep(uIntro.x - 0.35, uIntro.x, depth));
  if ((envelope * 1.6 + glowLight) * reveal < 0.0015) {
    fragColor = vec4(0.0);
    return;
  }

  float phaseA = angle * 36.2214 * uDensity + uTime * 1.5;
  float phaseB = -angle * 21.11349 * uDensity + uTime * 1.5;
  float phaseC = angle * 22.3991 * uDensity + uTime * 1.1;
  float phaseD = -angle * 18.0234 * uDensity + uTime * 1.1;
  float strengthA = clamp(0.75 + 0.15 * sin(phaseA) + 0.2 * cos(phaseB), 0.0, 1.0);
  float strengthB = clamp(0.75 + 0.15 * sin(phaseC) + 0.2 * cos(phaseD), 0.0, 1.0);
  float widthA = abs(0.15 * 36.2214 * cos(phaseA) + 0.2 * 21.11349 * sin(phaseB)) * uDensity * slope;
  float widthB = abs(0.15 * 22.3991 * cos(phaseC) + 0.2 * 18.0234 * sin(phaseD)) * uDensity * slope;
  float pulseA = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 4.5) : 1.0;
  float pulseB = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 3.3) : 1.0;
  float rayLight = envelope * (0.5 * shape(strengthA, widthA) * pulseA + 0.4 * shape(strengthB, widthB) * pulseB);

  if (uHaze > 0.0) {
    float around = atan(uAim.x * dir.y - uAim.y * dir.x, cosAngle);
    vec2 drift = vec2(around * 2.2 + uTime * 0.035, depth * 2.6 - uTime * 0.11);
    float fog = 0.65 * valueNoise(drift * vec2(3.0, 1.0)) + 0.35 * valueNoise(drift * vec2(7.0, 2.3) + 4.1);
    rayLight *= mix(1.0, 0.25 + 1.2 * fog, uHaze);
  }

  if (uShadow.z > 0.0) {
    vec2 toCursor = uShadow.xy - uSource;
    float cursorDistance = length(toCursor);
    float along = dot(delta, toCursor) / max(cursorDistance * cursorDistance, 1e-4);
    float side = abs(delta.x * toCursor.y - delta.y * toCursor.x) / max(cursorDistance, 1e-4);
    float trail = max(along - 1.0, 0.0);
    float width = uShadow.w * along + 0.22 * trail * cursorDistance;
    float behind = smoothstep(0.97, 1.25, along) * exp(-trail * 1.1);
    float shade = (1.0 - smoothstep(width * 0.3, width * 1.6, side)) * behind;
    rayLight *= 1.0 - uShadow.z * 0.62 * shade;
  }

  float boost = 0.0;
  for (int i = 0; i < ${L}; i++) {
    vec4 wave = uPulses[i];
    if (wave.z <= 0.0) continue;
    float x = (depth - wave.x) / wave.y;
    boost += wave.z * exp(-x * x);
  }
  float light = (rayLight * (1.0 + boost) + glowLight) * reveal;

  if (uNoise > 0.0) {
    float n = fract(sin(dot(coord * 0.02 + uTime * 0.1, vec2(12.9898, 78.233))) * 43758.5453123);
    light *= 1.0 - uNoise + uNoise * n;
  }

  float near = clamp(1.2 - distance / (uResolution.y / uScale), 0.0, 1.0);
  vec3 tint = mix(vec3(0.9), vec3(0.1, 0.3, 0.5) + near * vec3(0.8, 0.6, 0.5), uAtmosphere);
  float gray = dot(tint, vec3(0.299, 0.587, 0.114));
  vec3 hue = max(mix(vec3(gray), tint, uSaturation), 0.0) * uColor;

  float grain = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  if (uLight > 0.5) {
    vec3 color = hue * light;
    float energy = max(color.r, max(color.g, color.b));
    vec3 tone = clamp(1.0 - (1.0 - hue / max(max(hue.r, max(hue.g, hue.b)), 1e-4)) * 1.8, 0.0, 1.0);
    float warm = clamp((min(tone.r, tone.g) - tone.b) * 2.0, 0.0, 1.0);
    vec3 ink = tone * (mix(0.66, 0.94, warm) - 0.1 * smoothstep(0.4, 1.2, energy));
    float density = clamp(0.82 * (1.0 - exp(-1.5 * energy * energy)) * uOpacity + grain, 0.0, 1.0);
    fragColor = vec4(ink * density, density);
    return;
  }
  float level = light < 0.75 ? light : 0.75 + 0.25 * (1.0 - exp(-(light - 0.75) / 0.25));
  float top = max(hue.r, max(hue.g, hue.b));
  hue = mix(hue, vec3(top), smoothstep(0.8, 1.0, level) * 0.45);
  vec3 shown = clamp(hue * level, 0.0, 1.0) * level;
  fragColor = vec4(clamp(shown + grain, 0.0, level) * uOpacity, level * uOpacity);
}`,V=(e,t,n)=>Math.min(n,Math.max(t,e)),H=e=>{let t=String(e||``).trim(),n=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);if(n){let e=n[1].length===3?n[1].replace(/./g,e=>e+e):n[1];return[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)}let r=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(t);return r?[r[1],r[2],r[3]].map(e=>V(parseFloat(e)/255,0,1)):null},U=(e,t,n)=>{let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(console.error(e.getShaderInfoLog(r)),e.deleteShader(r),null)):null},W=e=>{let t=U(e,e.VERTEX_SHADER,z),n=U(e,e.FRAGMENT_SHADER,B),r=t&&n?e.createProgram():null;if(!t||!n||!r)return t&&e.deleteShader(t),n&&e.deleteShader(n),null;if(e.attachShader(r,t),e.attachShader(r,n),e.linkProgram(r),e.deleteShader(t),e.deleteShader(n),!e.getProgramParameter(r,e.LINK_STATUS))return console.error(e.getProgramInfoLog(r)),e.deleteProgram(r),null;let i={},a=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let t=0;t<a;t++){let n=e.getActiveUniform(r,t);n&&(i[n.name.replace(/\[0\]$/,``)]=e.getUniformLocation(r,n.name))}return{program:r,uniforms:i}},G=e=>{let t=V(e,0,1);return t*t*t*(t*(t*6-15)+10)},K=({raysOrigin:e=`top-center`,raysColor:t=`#ffffff`,raysSpeed:n=1,lightSpread:r=.5,rayLength:i=3,rayDensity:a=1,tilt:o=0,raySharpness:s=.35,glow:c=.6,haze:l=.25,atmosphere:u=1,intensity:d=1,pulsating:f=!1,fadeDistance:p=1,saturation:m=1,followMouse:h=!0,mouseInfluence:v=.1,cursorShadow:y=!0,clickPulse:b=!0,noiseAmount:x=0,distortion:S=0,intro:C=!0,lightMode:w=!1,opacity:T=1,maxDevicePixelRatio:E=2,className:D=``,style:O})=>{let k=(0,g.useRef)(null),A=(0,g.useRef)(null),j=(0,g.useRef)(null),[M,N]=(0,g.useState)(0),P={origin:R[e]||R[`top-center`],color:H(t)||[1,1,1],speed:Math.max(0,n),spread:Math.max(.001,r),length:Math.max(.01,i),density:V(a,.1,6),tilt:V(o,-90,90)*Math.PI/180,sharpness:V(s,0,1),glow:Math.max(0,c),haze:V(l,0,1),atmosphere:V(u,0,1),intensity:Math.max(0,d),pulsating:f,fade:Math.max(.01,p),saturation:Math.max(0,m),follow:h,influence:V(v,0,1),cursorShadow:y,clickPulse:b,noise:V(x,0,1),distortion:S,intro:C,light:w,opacity:V(T,0,1),maxRatio:V(E,.5,3)},F=(0,g.useRef)(P);return F.current=P,(0,g.useEffect)(()=>{j.current?.()}),(0,g.useEffect)(()=>{let e=k.current,t=A.current;if(!e||!t)return;let n=t.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:`high-performance`}),r=n?W(n):null;if(!n||!r)return;let i=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,a=n.createVertexArray(),o={width:1,height:1,ratio:1},s={x:.5,y:.5,inside:!1,seen:!1},c={x:.5,y:.5},l={x:.5,y:.5,presence:0},u=[],d=new Float32Array(16),f=0,p=F.current.intro&&!i&&M===0?0:1,m=0,h=0,g=!0,_=document.visibilityState!==`hidden`,v=!1,y=()=>{let n=F.current,r=e.getBoundingClientRect(),i=Math.max(1,r.width),a=Math.max(1,r.height),s=n.density*(.35+.65*n.sharpness),c=Math.max(V(.35+.3*s,.5,2),+(n.noise>0)),l=Math.min(window.devicePixelRatio||1,n.maxRatio,c,Math.sqrt(I/(i*a))),u=Math.max(1,Math.round(i*l)),d=Math.max(1,Math.round(a*l));(t.width!==u||t.height!==d)&&(t.width=u,t.height=d),o.width=i,o.height=a,o.ratio=u/i},b=e=>{if(m=0,v)return;let y=F.current,x=V((e-h)/1e3||0,0,.05);h=Math.max(h,e),f+=x*y.speed*(i?.35:1),p<1&&(p=Math.min(1,p+x/1.8));let S=1-Math.exp(-x/.2),C=y.follow&&s.seen?s.x:.5,w=y.follow&&s.seen?s.y:.5;c.x+=(C-c.x)*S,c.y+=(w-c.y)*S;let T=1-Math.exp(-x/.08);l.x+=(s.x-l.x)*T,l.y+=(s.y-l.y)*T;let E=s.inside&&y.cursorShadow&&!i;l.presence+=(+!!E-l.presence)*(1-Math.exp(-x/(E?.25:.5)));for(let e=u.length-1;e>=0;e--)u[e].age+=x,u[e].age>=2&&u.splice(e,1);d.fill(0),u.forEach((e,t)=>{let n=e.age;d[t*4]=.05+n*1.05,d[t*4+1]=.14+n*.14,d[t*4+2]=.9*G(n/.15)*(1-G(n/2))});let D=o.width,O=o.height,k=y.origin.anchor[0]*D,A=y.origin.anchor[1]*O,j=Math.cos(y.tilt),M=Math.sin(y.tilt),N=y.origin.dir[0]*j-y.origin.dir[1]*M,P=y.origin.dir[0]*M+y.origin.dir[1]*j;if(y.follow&&y.influence>0){let e=c.x*D-k,t=c.y*O-A,n=Math.hypot(e,t)||1,r=N+(e/n-N)*y.influence,i=P+(t/n-P)*y.influence,a=Math.hypot(r,i)||1;N=r/a,P=i/a}let I=1-(1-p)**3;n.viewport(0,0,t.width,t.height),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),n.useProgram(r.program),n.bindVertexArray(a);let L=r.uniforms;n.uniform2f(L.uResolution,t.width,t.height),n.uniform1f(L.uScale,o.ratio),n.uniform1f(L.uTime,f),n.uniform2f(L.uSource,k,A),n.uniform2f(L.uAim,N,P),n.uniform1f(L.uReach,Math.max(D,O)),n.uniform3f(L.uColor,y.color[0],y.color[1],y.color[2]),n.uniform1f(L.uSpread,y.spread),n.uniform1f(L.uLength,y.length),n.uniform1f(L.uFade,y.fade),n.uniform1f(L.uSaturation,y.saturation),n.uniform1f(L.uPulsating,+!!y.pulsating),n.uniform1f(L.uNoise,y.noise),n.uniform1f(L.uDistortion,y.distortion),n.uniform1f(L.uDensity,y.density),n.uniform1f(L.uSharpness,y.sharpness),n.uniform1f(L.uGlow,y.glow),n.uniform1f(L.uHaze,y.haze),n.uniform1f(L.uAtmosphere,y.atmosphere),n.uniform1f(L.uIntensity,y.intensity),n.uniform4f(L.uShadow,l.x*D,l.y*O,l.presence,16),n.uniform4fv(L.uPulses,d),n.uniform2f(L.uIntro,I*2.6,G(p/.5)),n.uniform1f(L.uLight,+!!y.light),n.uniform1f(L.uOpacity,y.opacity),n.drawArrays(n.TRIANGLES,0,3);let R=Math.abs(c.x-C)>1e-4||Math.abs(c.y-w)>1e-4||l.presence>.001&&Math.abs(l.x-s.x)+Math.abs(l.y-s.y)>1e-4||Math.abs(+!!E-l.presence)>.001||u.length>0;(y.speed>0||p<1||R)&&g&&_&&(m=requestAnimationFrame(b))},x=()=>{!m&&!v&&g&&_&&(h=performance.now(),m=requestAnimationFrame(b))};j.current=()=>{y(),x()};let S=t=>{let n=e.getBoundingClientRect();return{x:(t.clientX-n.left)/Math.max(1,n.width),y:(t.clientY-n.top)/Math.max(1,n.height),inside:t.clientX>=n.left&&t.clientX<=n.right&&t.clientY>=n.top&&t.clientY<=n.bottom}},C=e=>{let t=S(e);!s.inside&&t.inside&&(l.x=t.x,l.y=t.y),s.x=t.x,s.y=t.y,s.inside=t.inside,s.seen=!0,x()},w=e=>{let t=F.current;S(e).inside&&t.clickPulse&&!i&&(u.push({age:0}),u.length>L&&u.shift(),x())},T=()=>{s.inside=!1,x()},E=e=>{e.pointerType!==`mouse`&&T()};window.addEventListener(`pointermove`,C,{passive:!0}),window.addEventListener(`pointerdown`,w,{passive:!0}),window.addEventListener(`pointerup`,E,{passive:!0}),window.addEventListener(`pointercancel`,E,{passive:!0}),document.documentElement.addEventListener(`pointerleave`,T);let D=e=>{e.preventDefault(),v=!0,cancelAnimationFrame(m),m=0},O=()=>N(e=>e+1);t.addEventListener(`webglcontextlost`,D),t.addEventListener(`webglcontextrestored`,O);let P=new ResizeObserver(()=>{y(),x()});P.observe(e);let R=new IntersectionObserver(e=>{g=e.some(e=>e.isIntersecting),x()});R.observe(e);let z=()=>{_=document.visibilityState!==`hidden`,x()};return document.addEventListener(`visibilitychange`,z),y(),x(),()=>{cancelAnimationFrame(m),j.current=null,P.disconnect(),R.disconnect(),window.removeEventListener(`pointermove`,C),window.removeEventListener(`pointerdown`,w),window.removeEventListener(`pointerup`,E),window.removeEventListener(`pointercancel`,E),document.documentElement.removeEventListener(`pointerleave`,T),document.removeEventListener(`visibilitychange`,z),t.removeEventListener(`webglcontextlost`,D),t.removeEventListener(`webglcontextrestored`,O),n.isContextLost()||(n.deleteVertexArray(a),n.deleteProgram(r.program))}},[M]),(0,_.jsx)(`div`,{ref:k,className:`pointer-events-none relative h-full w-full overflow-hidden ${D}`.trim(),style:O,children:(0,_.jsx)(`canvas`,{ref:A,className:`absolute inset-0 block h-full w-full`,"aria-hidden":`true`})})},ee=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,q=`
uniform vec2 uResolution;
uniform vec2 uCenter;
uniform float uViewHeight;
uniform float uFocal;
uniform float uDistance;
uniform float uTilt;
`,te=`#version 300 es
precision highp float;
${q}
uniform float uMode;
uniform float uSweep;
uniform float uSwept;
uniform float uDirection;
uniform float uCycle;
uniform float uTrail;
uniform float uRings;
uniform float uSpokes;
uniform float uTicks;
uniform float uGrid;
uniform float uLine;
uniform float uClutter;
uniform float uTime;
uniform vec3 uAccent;
uniform vec3 uHeat;
uniform float uIntro;
uniform float uRange;
uniform float uPixel;
out vec4 outColor;

const float TAU = 6.28318531;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float stroke(float distance, float width) {
  float w = max(width, 1.0) * 0.5;
  return clamp(w + 0.5 - distance, 0.0, 1.0) * min(width, 1.0);
}

void main() {
  vec2 s = (gl_FragCoord.xy - uCenter) / uViewHeight;
  float ct = cos(uTilt);
  float st = sin(uTilt);
  vec3 forward = vec3(0.0, st, -ct);
  vec3 up = vec3(0.0, ct, st);
  vec3 dir = forward * uFocal + vec3(s.x, 0.0, 0.0) + up * s.y;
  vec3 eye = vec3(0.0, -uDistance * st, uDistance * ct);
  float hit = -eye.z / min(dir.z, -0.00001);
  vec2 p = eye.xy + dir.xy * hit;
  float r = length(p);
  vec2 dpdx = dFdx(p);
  vec2 dpdy = dFdy(p);
  if (dir.z > -0.0001 || r > 1.3) {
    outColor = vec4(0.0);
    return;
  }
  vec2 radial = p / max(r, 0.00001);
  vec2 tangent = vec2(radial.y, -radial.x);
  float pxR = max(length(vec2(dot(radial, dpdx), dot(radial, dpdy))), 0.000001);
  float pxT = max(length(vec2(dot(tangent, dpdx), dot(tangent, dpdy))), 0.000001);
  float bearing = atan(p.x, p.y);
  float turn = fract(bearing / TAU + 1.0);
  float inside = 1.0 - smoothstep(1.0 - pxR, 1.0 + pxR, r);

  float ringCoord = r * uRings;
  float ringIndex = clamp(floor(ringCoord + 0.5), 1.0, max(uRings - 1.0, 1.0));
  float rings = stroke(abs(ringCoord - ringIndex) / uRings / pxR, uLine) * step(ringIndex, uRings - 0.5);
  float arc = clamp(uIntro * (uRings + 3.0) - ringIndex, 0.0, 1.0) * 1.02;
  rings *= 1.0 - smoothstep(arc - 0.01, arc, turn);
  float outerArc = clamp(uIntro * (uRings + 3.0) - uRings, 0.0, 1.0) * 1.02;
  float outer = stroke(abs(r - 1.0) / pxR, uLine * 1.15) * (1.0 - smoothstep(outerArc - 0.01, outerArc, turn));

  float tickCoord = turn * 180.0;
  float tickIndex = floor(tickCoord + 0.5);
  float major = 1.0 - step(0.5, mod(tickIndex, 15.0));
  float middle = 1.0 - step(0.5, mod(tickIndex, 5.0));
  float tickLength = mix(mix(0.016, 0.03, middle), 0.05, major);
  float tickRadial = clamp((r - 1.0) / pxR + 0.5, 0.0, 1.0) * clamp((1.0 + tickLength - r) / pxR + 0.5, 0.0, 1.0);
  float spacing = TAU / 180.0 * r / pxT;
  float ticks = stroke(abs(tickCoord - tickIndex) / 180.0 * TAU * r / pxT, uLine) * tickRadial;
  ticks *= mix(mix(0.42 * smoothstep(2.5, 5.0, spacing), 0.7, middle), 1.0, major) * uTicks;
  ticks *= smoothstep(0.55, 0.9, uIntro);

  float spokeTotal = max(uSpokes, 1.0);
  float spokeCoord = turn * spokeTotal;
  float spokeIndex = floor(spokeCoord + 0.5);
  float spokes = stroke(abs(spokeCoord - spokeIndex) / spokeTotal * TAU * r / pxT, uLine) * smoothstep(0.05, 0.16, r);
  spokes *= inside * step(0.5, uSpokes);
  float cardinalCoord = turn * 4.0;
  float cardinal = stroke(abs(cardinalCoord - floor(cardinalCoord + 0.5)) / 4.0 * TAU * r / pxT, uLine) * smoothstep(0.02, 0.08, r) * inside;
  float hub = stroke(abs(r - 0.022) / pxR, uLine);
  float spokesIn = smoothstep(0.35, 0.8, uIntro);
  float axisDistance = abs(cardinalCoord - floor(cardinalCoord + 0.5)) / 4.0 * TAU * r / pxT;
  float rangeCoord = r * uRings * 5.0;
  float rangeMark = stroke(abs(rangeCoord - floor(rangeCoord + 0.5)) / (uRings * 5.0) / pxR, uLine);
  rangeMark *= 1.0 - smoothstep(3.0 * uPixel - 0.5, 3.0 * uPixel + 0.5, axisDistance);
  rangeMark *= smoothstep(0.06, 0.12, r) * inside;
  float bezel = stroke(abs(r - 1.065) / pxR, uLine) * uTicks * smoothstep(0.6, 0.95, uIntro);

  float grid = rings * 0.12 + outer * 0.24 + ticks * 0.22 + bezel * 0.08;
  grid += (spokes * 0.05 + cardinal * 0.08 + hub * 0.22 + rangeMark * 0.16) * spokesIn;
  grid *= uGrid;

  float behind;
  float edge;
  float trail;
  float lastPass;
  if (uMode < 0.5) {
    float ahead = fract((bearing - uSweep) / TAU + 0.5) - 0.5;
    behind = fract(uDirection * (uSweep - bearing) / TAU) * TAU;
    edge = stroke(abs(ahead) * TAU * r / pxT, uLine * 1.4) * smoothstep(0.0, 0.04, r) * inside;
    trail = exp(-behind / uTrail) * (1.0 - smoothstep(uSwept - 0.15, uSwept, behind));
    lastPass = floor(uCycle - behind / TAU);
  } else {
    behind = uSweep - r;
    edge = stroke(abs(behind) / pxR, uLine * 1.4) * inside;
    trail = behind >= 0.0 ? exp(-behind / uTrail) : 0.0;
    lastPass = behind >= 0.0 ? uCycle : uCycle - 1.0;
  }
  float sweepIn = smoothstep(0.45, 1.0, uIntro);
  trail *= inside * sweepIn;
  edge *= sweepIn;
  float glowTrail = pow(trail, 0.45);

  float returns = 0.0;
  if (uClutter > 0.0 && trail > 0.004) {
    float radialBin = floor(r * 120.0);
    float count = max(8.0, floor(radialBin * 5.0));
    float angularBin = floor(turn * count);
    vec2 drift = vec2(lastPass * 0.173, lastPass * 0.291);
    float weather = noise(p * 3.2 + drift) * 0.65 + noise(p * 7.1 - drift) * 0.35;
    float cluster = smoothstep(0.5, 0.78, weather);
    float density = uClutter * (0.02 + 0.35 * cluster) * (1.0 - smoothstep(0.55, 1.0, r));
    vec2 binSeed = vec2(radialBin, angularBin) + lastPass * 17.13;
    float speck = step(1.0 - density, hash(binSeed));
    vec2 inBin = vec2(fract(r * 120.0), fract(turn * count)) - 0.5;
    float shape = 1.0 - smoothstep(0.18, 0.5, length(inBin));
    speck *= shape * (0.45 + 0.55 * hash(binSeed + 7.7));
    returns = (speck * 1.1 + cluster * 0.16 * uClutter) * trail;
  }

  // Stronger and wider than upstream, so the pointer visibly lights the scope.
  float heat = uHeat.z * exp(-dot(p - uHeat.xy, p - uHeat.xy) / 0.06);
  float lit = clamp(glowTrail * 0.9 + heat * 0.9, 0.0, 1.0);
  vec3 lineColor = mix(vec3(1.0), uAccent, lit);
  vec3 light = lineColor * grid * (1.0 + glowTrail * 3.0 + heat * 2.4);
  float fill = trail * 0.11 * (0.35 + 0.65 * smoothstep(0.0, 0.6, r));
  light += uAccent * (fill + returns * 0.55 + heat * 0.14);
  light += mix(uAccent, vec3(1.0), 0.3) * edge * 1.3;
  outColor = vec4(light * uRange, 1.0);
}`,ne=`#version 300 es
in vec2 aCorner;
in vec4 aSprite;
in vec4 aStyle;
${q}
out vec2 vLocal;
out vec4 vStyle;
out float vKind;
void main() {
  float ct = cos(uTilt);
  float st = sin(uTilt);
  // Contacts are hearts and stay upright; only echo rings would turn with the heading.
  float c = aSprite.w < 0.5 ? 1.0 : cos(aStyle.w);
  float s = aSprite.w < 0.5 ? 0.0 : sin(aStyle.w);
  vec2 local = aCorner * 1.25;
  vec2 offset = vec2(c * local.x - s * local.y, s * local.x + c * local.y) * aSprite.z;
  vec3 world = vec3(aSprite.xy + offset, 0.0);
  vec3 eye = vec3(0.0, -uDistance * st, uDistance * ct);
  vec3 rel = world - eye;
  float xc = rel.x;
  float yc = dot(rel, vec3(0.0, ct, st));
  float zc = max(dot(rel, vec3(0.0, st, -ct)), 0.0001);
  vec2 center = uCenter / uResolution * 2.0 - 1.0;
  gl_Position = vec4(center * zc + 2.0 * uFocal * uViewHeight * vec2(xc, yc) / uResolution, 0.0, zc);
  vLocal = local;
  vStyle = aStyle;
  vKind = aSprite.w;
}`,re=`#version 300 es
precision highp float;
in vec2 vLocal;
in vec4 vStyle;
in float vKind;
uniform vec3 uAccent;
uniform float uRange;
out vec4 outColor;
// Signed distance to a heart (Inigo Quilez), point down, about 1.2 tall from y = 0.
float heart(vec2 p) {
  p.x = abs(p.x);
  if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.35355339;
  vec2 a = p - vec2(0.0, 1.0);
  vec2 b = p - 0.5 * max(p.x + p.y, 0.0);
  return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y);
}
void main() {
  float shape;
  vec3 tint;
  if (vKind < 0.5) {
    float d = length(vLocal);
    float sd = heart(vLocal * 0.9 + vec2(0.0, 0.55));
    float aa = max(fwidth(sd), 0.0001);
    shape = clamp(-sd / aa + 0.5, 0.0, 1.0);
    shape *= 0.6 + 0.4 * exp(-d * d * 1.5);
    tint = mix(uAccent, vec3(1.0), vStyle.y * 0.45 * exp(-d * d * 5.0));
  } else {
    float d = length(vLocal);
    float aa = max(fwidth(d), 0.0001);
    shape = clamp(1.0 - abs(d - 1.0) / (aa * 0.75), 0.0, 1.0);
    tint = mix(uAccent, vec3(1.0), 0.2);
  }
  outColor = vec4(tint * shape * vStyle.x * uRange, 1.0);
}`,ie=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform vec2 uTarget;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy / uTarget;
  vec4 sum = texture(uSource, uv) * 4.0;
  sum += texture(uSource, uv - uTexel);
  sum += texture(uSource, uv + uTexel);
  sum += texture(uSource, uv + vec2(uTexel.x, -uTexel.y));
  sum += texture(uSource, uv - vec2(uTexel.x, -uTexel.y));
  outColor = sum / 8.0;
}`,ae=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform sampler2D uBase;
uniform vec2 uTexel;
uniform vec2 uTarget;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy / uTarget;
  vec2 h = uTexel * 0.5;
  vec4 sum = texture(uSource, uv + vec2(-h.x * 2.0, 0.0));
  sum += texture(uSource, uv + vec2(h.x * 2.0, 0.0));
  sum += texture(uSource, uv + vec2(0.0, -h.y * 2.0));
  sum += texture(uSource, uv + vec2(0.0, h.y * 2.0));
  sum += texture(uSource, uv + vec2(-h.x, h.y)) * 2.0;
  sum += texture(uSource, uv + h) * 2.0;
  sum += texture(uSource, uv + vec2(h.x, -h.y)) * 2.0;
  sum += texture(uSource, uv - h) * 2.0;
  outColor = sum / 12.0 + texture(uBase, uv);
}`,oe=`#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform vec2 uResolution;
uniform float uExposure;
uniform float uGlow;
uniform float uGrain;
uniform float uFade;
uniform float uOpacity;
uniform float uTime;
uniform float uLightMode;
uniform vec4 uBackground;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float smootherstep(float edge, float x) {
  float t = clamp(x / max(edge, 0.0001), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 hdr = texelFetch(uScene, ivec2(gl_FragCoord.xy), 0).rgb * uExposure;
  vec3 bloom = texture(uBloom, uv).rgb * uExposure * uGlow * 0.5;
  float edge = uFade * 0.5;
  float mask = smootherstep(edge, uv.x) * smootherstep(edge, 1.0 - uv.x) * smootherstep(edge, uv.y) * smootherstep(edge, 1.0 - uv.y);
  mask *= uOpacity;
  float grain = (hash(gl_FragCoord.xy + fract(uTime * 7.31) * 113.0) - 0.5) * uGrain;
  vec4 color;
  if (uLightMode > 0.5) {
    float bloomPeak = max(bloom.r, max(bloom.g, bloom.b));
    float bloomLow = min(bloom.r, min(bloom.g, bloom.b));
    vec3 total = hdr + bloom * 0.3 * (bloomPeak - bloomLow) / max(bloomPeak, 0.0001);
    float peak = max(total.r, max(total.g, total.b));
    vec3 hue = total / max(peak, 0.0001);
    float tone = dot(hue, vec3(0.2126, 0.7152, 0.0722));
    float depth = mix(0.36, 0.09, smoothstep(0.06, 0.7, peak));
    vec3 ink = pow(clamp(hue * min(1.0, depth / max(tone, 0.001)), 0.0, 1.0), vec3(1.0 / 2.2));
    float alpha = clamp((1.0 - exp(-peak * 2.6)) * (1.0 + grain), 0.0, 1.0) * mask;
    color = vec4(ink * alpha, alpha);
  } else {
    vec3 mapped = 1.0 - exp(-(hdr + bloom));
    float level = max(mapped.r, max(mapped.g, mapped.b));
    mapped = clamp(mapped + grain * level, 0.0, 1.0) * mask;
    color = vec4(mapped, max(mapped.r, max(mapped.g, mapped.b)));
  }
  vec4 back = vec4(uBackground.rgb * uBackground.a, uBackground.a);
  outColor = color + back * (1.0 - color.a);
}`,J=Math.PI*2,se=16,ce=4,le=2,ue=2.2,de=2560,fe=5,Y=(e,t,n)=>Math.min(n,Math.max(t,e)),pe=e=>{let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}},X=(e,t,n)=>{let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(e.deleteShader(r),null)):null},Z=(e,t,n,r)=>{let i=X(e,e.VERTEX_SHADER,t),a=X(e,e.FRAGMENT_SHADER,n),o=e.createProgram();if(!i||!a||!o)return null;if(e.attachShader(o,i),e.attachShader(o,a),r.forEach((t,n)=>e.bindAttribLocation(o,n,t)),e.linkProgram(o),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS))return e.deleteProgram(o),null;let s={},c=e.getProgramParameter(o,e.ACTIVE_UNIFORMS);for(let t=0;t<c;t++){let n=e.getActiveUniform(o,t);n&&(s[n.name]=e.getUniformLocation(o,n.name))}return{program:o,uniforms:s}},me=(e,t)=>{let n=e()*J,r=t?.94:.2+e()*.68,i=t?n+Math.PI+(e()-.5)*1.6:e()*J;return{x:Math.sin(n)*r,y:Math.cos(n)*r,heading:i,velocity:.012+e()*.03,turn:(e()-.5)*.18}};function he({color:e=`#3ef09a`,backgroundColor:t=`transparent`,mode:n=`sweep`,speed:r=1,trail:i=.35,scale:a=.9,ringCount:o=6,spokeCount:s=12,ticks:c=!0,targets:l=6,clutter:u=.35,glow:d=1,brightness:f=1,gridOpacity:p=1,lineWidth:m=1,tilt:h=0,centerX:v=.5,centerY:y=.5,mouseInteraction:b=!0,intro:x=!0,grain:S=.03,fade:C=0,opacity:w=1,lightMode:T=!1,paused:E=!1,dpr:D,className:O=``,...k}){let A=(0,g.useRef)(null),j=(0,g.useRef)(null),M=(0,g.useRef)(null),N={color:String(e),backgroundColor:String(t),mode:n===`pulse`?`pulse`:`sweep`,speed:r,trail:Y(i,.02,1),scale:Math.max(.05,a),ringCount:Math.round(Y(o,1,24)),spokeCount:Math.round(Y(s,0,72)),ticks:c,targets:Math.round(Y(l,0,se)),clutter:Y(u,0,1),glow:Math.max(0,d),brightness:Math.max(0,f),gridOpacity:Y(p,0,2),lineWidth:Y(m,.25,4),tilt:Y(h,0,80)*Math.PI/180,centerX:v,centerY:y,mouseInteraction:b,intro:x,grain:Math.max(0,S),fade:Y(C,0,1),opacity:Y(w,0,1),lightMode:T,paused:E,dpr:D},P=(0,g.useRef)(N);return P.current=N,(0,g.useEffect)(()=>{let e=A.current,t=j.current,n=t?.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!e||!t||!n)return;let r=!!n.getExtension(`EXT_color_buffer_float`),i=r?1:.25,a={scene:Z(n,ee,te,[`aPosition`]),sprite:Z(n,ne,re,[`aCorner`,`aSprite`,`aStyle`]),down:Z(n,ee,ie,[`aPosition`]),up:Z(n,ee,ae,[`aPosition`]),composite:Z(n,ee,oe,[`aPosition`])};if(Object.values(a).some(e=>!e))return;let o=n.createBuffer(),s=n.createVertexArray();n.bindVertexArray(s),n.bindBuffer(n.ARRAY_BUFFER,o),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),n.STATIC_DRAW),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,0,0);let c=n.createBuffer(),l=n.createBuffer(),u=n.createVertexArray();n.bindVertexArray(u),n.bindBuffer(n.ARRAY_BUFFER,c),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),n.STATIC_DRAW),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,0,0),n.bindBuffer(n.ARRAY_BUFFER,l);for(let e=1;e<=2;e++)n.enableVertexAttribArray(e),n.vertexAttribPointer(e,4,n.FLOAT,!1,32,(e-1)*16),n.vertexAttribDivisor(e,1);n.bindVertexArray(null);let d=()=>({texture:n.createTexture(),framebuffer:n.createFramebuffer(),width:0,height:0}),f=(e,t,i)=>{(e.width!==t||e.height!==i)&&(e.width=t,e.height=i,n.bindTexture(n.TEXTURE_2D,e.texture),r?n.texImage2D(n.TEXTURE_2D,0,n.RGBA16F,t,i,0,n.RGBA,n.HALF_FLOAT,null):n.texImage2D(n.TEXTURE_2D,0,n.RGBA,t,i,0,n.RGBA,n.UNSIGNED_BYTE,null),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),n.bindFramebuffer(n.FRAMEBUFFER,e.framebuffer),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,e.texture,0))},p=d(),m=Array.from({length:6},d),h=Array.from({length:fe},d),g=document.createElement(`canvas`).getContext(`2d`,{willReadFrequently:!0}),_=window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1,v=new Map,y=e=>{let t=v.get(e);if(t)return t;let n=[1,1,1,1];if(g){g.clearRect(0,0,1,1),g.fillStyle=`rgba(0, 0, 0, 0)`,g.fillStyle=e,g.fillRect(0,0,1,1);let[t,r,i,a]=g.getImageData(0,0,1,1).data;n=a?[t/a,r/a,i/a,a/255]:[0,0,0,0]}return v.set(e,n),n},b=e=>y(e).slice(0,3).map(e=>e**2.2),x=pe(7919),S=Array.from({length:se},()=>({...me(x,!1),echoes:[]})),C={x:0,y:0,inside:!1,echoes:[]},w={x:0,y:0,inside:!1},T={width:1,height:1,ratio:1},E={time:0,sweep:0,swept:0,cycle:0,intro:P.current.intro&&!_?0:1,heat:0,heatVelocity:0,heatX:0,heatY:0},D=new Float32Array(1280),O=0,k=0,N=!0,F=e=>e.scale*Math.min(T.width,T.height)/T.height,I=e=>({distance:4/F(e),focal:le,tilt:e.tilt}),L=(e,t,n)=>{let{distance:r,focal:i,tilt:a}=I(e),o=(t-e.centerX*T.width)/T.height,s=(e.centerY*T.height-n)/T.height,c=Math.cos(a),l=Math.sin(a),u=o,d=i*l+s*c,f=-i*c+s*l;if(f>-1e-4)return null;let p=-r*l,m=-(r*c)/f;return[u*m,p+d*m]},R=e=>e.mode===`pulse`?3.2:6,z=(e,t)=>{let n=t*Math.abs(e.speed),r=e.mode===`pulse`,i=r?1.15:J,a=n/R(e)*i,o=e.speed<0&&!r?-1:1,s=E.sweep;E.swept+=a;let c=e=>{e.echoes.unshift({x:e.x,y:e.y,time:E.time}),e.echoes.length>ce&&(e.echoes.length=ce)},l=(e,t)=>{if(r){let n=Math.hypot(e,t),r=s,o=s+a;return n>r&&n<=o||o>i&&n<=o-i}let n=(o*(Math.atan2(e,t)-s)%J+J)%J;return n>0&&n<=a};for(let t=0;t<e.targets;t++){let e=S[t];e.heading+=e.turn*n,e.x+=Math.sin(e.heading)*e.velocity*n,e.y+=Math.cos(e.heading)*e.velocity*n,Math.hypot(e.x,e.y)>.96&&Object.assign(e,me(x,!0)),l(e.x,e.y)&&c(e)}for(C.inside&&l(C.x,C.y)&&c(C),E.sweep+=o*a;E.sweep>=i;)E.sweep-=i,E.cycle+=1;for(;E.sweep<0;)E.sweep+=i,E.cycle+=1},B=e=>{let t=2/(F(e)*T.height),n=R(e)/Math.max(Math.abs(e.speed),.05)*1.1,r=0,i=(e,t,n,i,a,o,s)=>{r*8+8>D.length||(D.set([e,t,n,i,a,o,0,s],r*8),r++)},a=(e,r)=>{e.echoes.forEach((e,a)=>{let o=E.time-e.time,s=Math.exp(-o/n)*(a===0?1:.8);if(s<.01)return;let c=-Math.atan2(e.x,e.y);if(i(e.x,e.y,t*(a===0?7:5),0,s*r*2.2,a===0?1:.3,c),a===0&&o<1.4){let n=o/1.4,a=1-(1-n)**3;i(e.x,e.y,t*(4+26*a),1,(1-n)*(1-n)*r*1.4,0,0)}})};for(let t=0;t<e.targets;t++)a(S[t],1);return a(C,1.3),r},V=(e,t,r,i)=>{n.bindFramebuffer(n.FRAMEBUFFER,t?t.framebuffer:null),n.viewport(0,0,r,i),n.useProgram(e.program),n.drawArrays(n.TRIANGLES,0,3)},H=(e,t,r,i)=>{n.activeTexture(n.TEXTURE0+r),n.bindTexture(n.TEXTURE_2D,i),n.uniform1i(e.uniforms[t],r)},U=(e,r)=>{let i=e.uniforms,{distance:a,focal:o,tilt:s}=I(r);n.uniform2f(i.uResolution,t.width,t.height),n.uniform2f(i.uCenter,r.centerX*t.width,(1-r.centerY)*t.height),n.uniform1f(i.uViewHeight,t.height),n.uniform1f(i.uFocal,o),n.uniform1f(i.uDistance,a),n.uniform1f(i.uTilt,s)},W=()=>{let e=P.current,o=b(e.color),c=E.intro;f(p,t.width,t.height);let d=a.scene,g=d.uniforms;n.useProgram(d.program),U(d,e),n.uniform1f(g.uMode,+(e.mode===`pulse`)),n.uniform1f(g.uSweep,E.sweep),n.uniform1f(g.uSwept,Math.min(E.swept,J+1)),n.uniform1f(g.uDirection,e.speed<0&&e.mode!==`pulse`?-1:1),n.uniform1f(g.uCycle,E.cycle),n.uniform1f(g.uTrail,e.mode===`pulse`?e.trail*.22:e.trail*J*.5),n.uniform1f(g.uRings,e.ringCount),n.uniform1f(g.uSpokes,e.spokeCount),n.uniform1f(g.uTicks,+!!e.ticks),n.uniform1f(g.uGrid,e.gridOpacity),n.uniform1f(g.uLine,e.lineWidth*T.ratio),n.uniform1f(g.uClutter,e.clutter*(e.lightMode?.6:1)),n.uniform1f(g.uTime,E.time),n.uniform3fv(g.uAccent,o),n.uniform3f(g.uHeat,E.heatX,E.heatY,E.heat),n.uniform1f(g.uIntro,c),n.uniform1f(g.uRange,i),n.uniform1f(g.uPixel,T.ratio),n.bindVertexArray(s),V(d,p,t.width,t.height);let _=B(e);if(_>0){let t=a.sprite;n.useProgram(t.program),U(t,e),n.uniform3fv(t.uniforms.uAccent,o),n.uniform1f(t.uniforms.uRange,i*Math.min(1,c*2)),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE),n.bindVertexArray(u),n.bindBuffer(n.ARRAY_BUFFER,l),n.bufferData(n.ARRAY_BUFFER,D.subarray(0,_*8),n.DYNAMIC_DRAW),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,_),n.disable(n.BLEND)}n.bindVertexArray(s);let v=p;for(let e=0;r&&e<=fe;e++){let t=m[e],r=e===0?Math.round(T.width/2):v.width>>1,i=e===0?Math.round(T.height/2):v.height>>1;f(t,Math.max(1,r),Math.max(1,i)),n.useProgram(a.down.program),n.uniform2f(a.down.uniforms.uTexel,1/v.width,1/v.height),n.uniform2f(a.down.uniforms.uTarget,t.width,t.height),H(a.down,`uSource`,0,v.texture),V(a.down,t,t.width,t.height),v=t}for(let e=4;r&&e>=0;e--){let t=e===4?m[fe]:h[e+1],r=h[e];f(r,m[e].width,m[e].height),n.useProgram(a.up.program),n.uniform2f(a.up.uniforms.uTexel,1/t.width,1/t.height),n.uniform2f(a.up.uniforms.uTarget,r.width,r.height),H(a.up,`uSource`,0,t.texture),H(a.up,`uBase`,1,m[e].texture),V(a.up,r,r.width,r.height)}let x=a.composite,S=x.uniforms;n.useProgram(x.program),n.uniform2f(S.uResolution,t.width,t.height),n.uniform1f(S.uExposure,1.5*e.brightness/i),n.uniform1f(S.uGlow,r?e.glow:0),n.uniform1f(S.uGrain,e.grain),n.uniform1f(S.uFade,e.fade),n.uniform1f(S.uOpacity,e.opacity),n.uniform1f(S.uTime,E.time%1e3),n.uniform1f(S.uLightMode,+!!e.lightMode);let C=y(e.backgroundColor);n.uniform4f(S.uBackground,C[0],C[1],C[2],C[3]),H(x,`uScene`,0,p.texture),H(x,`uBloom`,1,h[0].texture),V(x,null,t.width,t.height)},G=e=>{if(O=0,!N||document.hidden)return;let t=P.current,n=k?Math.min(.05,(e-k)/1e3):1/60;k=e;let r=!t.paused&&!_;!t.intro||_?E.intro=1:E.intro<1&&(E.intro=Math.min(1,E.intro+n/ue));let i=t.mouseInteraction&&w.inside&&!_?L(t,w.x,w.y):null;C.inside=!!i&&Math.hypot(i[0],i[1])<.98,i&&(C.x=i[0],C.y=i[1],E.heatX+=(i[0]-E.heatX)*(1-Math.exp(-n*10)),E.heatY+=(i[1]-E.heatY)*(1-Math.exp(-n*10)));let a=+!!C.inside;if(E.heatVelocity+=(120*(a-E.heat)-19*E.heatVelocity)*n,E.heat=Y(E.heat+E.heatVelocity*n,0,1.2),r){E.time+=n;let e=.25+.75*Y((E.intro-.35)/.65,0,1);z(t,n*e)}W();let o=E.intro<1||E.heat>.001||Math.abs(E.heatVelocity)>.001;r||o?O=requestAnimationFrame(G):k=0},K=()=>{!O&&N&&!document.hidden&&(O=requestAnimationFrame(G))},q=()=>{let n=P.current,r=Math.max(1,e.clientWidth),i=Math.max(1,e.clientHeight),a=Math.min(n.dpr||window.devicePixelRatio||1,2),o=Math.max(r,i)*a,s=o>de?a*de/o:a;T.width=r,T.height=i,T.ratio=s,t.width=Math.max(1,Math.round(r*s)),t.height=Math.max(1,Math.round(i*s)),O||W(),K()},X=t=>{let n=e.getBoundingClientRect();w.x=t.clientX-n.left,w.y=t.clientY-n.top,w.inside=w.x>=0&&w.y>=0&&w.x<=n.width&&w.y<=n.height,K()},he=()=>{w.inside=!1,K()},Q=()=>{k=0,K()},ge=new ResizeObserver(q);ge.observe(e);let _e=new IntersectionObserver(e=>{N=e.some(e=>e.isIntersecting),N&&(k=0,K())});_e.observe(e),window.addEventListener(`pointermove`,X,{passive:!0}),document.documentElement.addEventListener(`pointerleave`,he),document.addEventListener(`visibilitychange`,Q),q();let $=P.current.dpr;return M.current=()=>{if(P.current.dpr!==$){$=P.current.dpr,q();return}O||W(),K()},()=>{cancelAnimationFrame(O),M.current=null,ge.disconnect(),_e.disconnect(),window.removeEventListener(`pointermove`,X),document.documentElement.removeEventListener(`pointerleave`,he),document.removeEventListener(`visibilitychange`,Q);for(let e of[p,...m,...h])n.deleteTexture(e.texture),n.deleteFramebuffer(e.framebuffer);for(let e of Object.values(a))n.deleteProgram(e.program);n.deleteBuffer(o),n.deleteBuffer(c),n.deleteBuffer(l),n.deleteVertexArray(s),n.deleteVertexArray(u)}},[]),(0,g.useEffect)(()=>{M.current?.()}),(0,_.jsx)(`div`,{ref:A,className:[`relative h-full w-full overflow-hidden`,O].filter(Boolean).join(` `),...k,children:(0,_.jsx)(`canvas`,{ref:j,className:`absolute inset-0 block h-full w-full`,"aria-hidden":`true`})})}var Q={dark:{surface:`#111111`,border:`rgba(255, 255, 255, 0.08)`,shadow:`0 24px 48px -24px rgba(0, 0, 0, 0.6)`,light:`#ffffff`,fill:1,edge:1},light:{surface:`#ffffff`,border:`rgba(24, 24, 27, 0.1)`,shadow:`0 1px 2px rgba(24, 24, 27, 0.04), 0 18px 40px -20px rgba(24, 24, 27, 0.16)`,light:`#18181b`,fill:.28,edge:.7}},ge=[`circle`,`beam`],_e=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,$=(e,t,n)=>Math.min(n,Math.max(t,e)),ve=(e,t)=>{let n=$(t,0,1),r=(1-n)**1.5*.85,i=(t,n)=>`color-mix(in srgb, ${e} ${(t*100).toFixed(2)}%, transparent) ${(n*100).toFixed(2)}%`,a=[i(1,0)];for(let e=0;e<=14;e++){let t=r+(1-r)*e/14,o=(t-r)/(1-r),s=1-o*o*(3-2*o),c=Math.exp(-4.6*o*o)*(1-o**6);a.push(i(s+(c-s)*n,t))}return a.join(`, `)},ye=`relative isolate overflow-hidden rounded-3xl p-8 [background-color:var(--spotlight-card-surface)] [box-shadow:var(--spotlight-card-shadow)]`,be=({children:e,className:t=``,style:n,spotlightColor:r,intensity:i=.15,spotlightSize:a=240,softness:o=.7,shape:s=`circle`,borderGlow:c=.6,proximity:l=80,smoothing:u=.3,ambient:d=!1,flare:f=!0,grain:p=0,theme:m=`dark`,...h})=>{let v=(0,g.useRef)(null),y=(0,g.useRef)(null),b=(0,g.useRef)(null),x=(0,g.useRef)(null),S=(0,g.useRef)(null),C=Q[m]??Q.dark,w=r??C.light,T={shape:ge.includes(s)?s:`circle`,fill:ve(w,o),edge:ve(w,1),size:Math.max(20,a),intensity:$(i,0,1)*C.fill,borderGlow:$(c,0,1)*C.edge,proximity:Math.max(0,l),smoothing:$(u,0,1),ambient:d,flare:f,grain:$(p,0,1)},E=(0,g.useRef)(T);return E.current=T,(0,g.useEffect)(()=>{S.current?.()}),(0,g.useEffect)(()=>{let e=v.current,t=y.current,n=b.current,r=x.current;if(!e||!t||!n||!r)return;let i=window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1,a={x:0,y:0,presence:0,flare:0,time:Math.random()*60,pressed:!1,visible:!0},o={x:0,y:0,active:!1},s={light:``,edge:``,noise:``},c=null,l=0,u=0,d=!0,f=(e,t,n,r,i)=>{if(e.shape===`beam`){let e=Math.max(t*.6,r+t*.55);return`radial-gradient(${(t*.55).toFixed(1)}px ${e.toFixed(1)}px at ${n.toFixed(1)}px 0px, ${i})`}return`radial-gradient(circle ${t.toFixed(1)}px at ${n.toFixed(1)}px ${r.toFixed(1)}px, ${i})`},p=e=>{let i=e.size*(1+.2*a.flare),o=1+.7*a.flare,c=f(e,i,a.x,a.y,e.fill),l=f(e,i*.6,a.x,e.shape===`beam`?0:a.y,e.edge);c!==s.light&&(s.light=c,t.style.background=c),l!==s.edge&&(s.edge=l,r.style.background=l),t.style.opacity=String(Math.min(1,a.presence*e.intensity*o)),r.style.opacity=String(Math.min(1,a.presence*e.borderGlow*o));let u=e.grain>0?f(e,i,a.x,a.y,`#000 0%, transparent 100%`):`none`;u!==s.noise&&(s.noise=u,n.style.webkitMaskImage=u,n.style.maskImage=u),n.style.opacity=String(a.presence*e.grain)},m=t=>{if(l=0,!d)return;let n=E.current,r=Math.min(.05,Math.max(.001,(t-u)/1e3));u=t;let s=e.getBoundingClientRect(),f=a.x,h=a.y,g=0;if(c&&e.contains(c)){let e=c.getBoundingClientRect();f=e.left+e.width/2-s.left,h=e.top+e.height/2-s.top,g=1}else if(o.active){f=o.x-s.left,h=o.y-s.top;let e=Math.hypot(Math.max(0,-f,f-s.width),Math.max(0,-h,h-s.height));e===0?g=1:n.proximity>0&&(g=Math.max(0,1-e/n.proximity)**2)}if(g<.6&&n.ambient&&a.visible){i||(a.time+=r);let e=.6-g;f+=(s.width*(.5+.34*Math.sin(a.time*.43))-f)*(e/.6),h+=(s.height*(.5+.3*Math.sin(a.time*.61+1.3))-h)*(e/.6),g=.6}a.presence<.02&&g>0&&!n.ambient&&(a.x=f,a.y=h);let _=i||n.smoothing===0?1:1-Math.exp(-r/(.015+n.smoothing*.22));a.x+=(f-a.x)*_,a.y+=(h-a.y)*_;let v=i?1:1-Math.exp(-r/(g>a.presence?.1:.32));a.presence+=(g-a.presence)*v,Math.abs(g-a.presence)<.002&&(a.presence=g);let y=a.pressed&&n.flare&&!i?1:0;a.flare+=(y-a.flare)*(1-Math.exp(-r/(y?.05:.28))),Math.abs(y-a.flare)<.002&&(a.flare=y),p(n),(Math.abs(f-a.x)>.1||Math.abs(h-a.y)>.1||a.presence!==g||a.flare!==y||n.ambient&&a.visible&&!i)&&(l=requestAnimationFrame(m))},h=()=>{!l&&d&&(u=performance.now(),l=requestAnimationFrame(m))};S.current=h;let g=t=>{o.x=t.clientX,o.y=t.clientY,o.active=!0,(a.presence>0||E.current.proximity>0||e.contains(t.target))&&h()},_=e=>{e.relatedTarget||(o.active=!1,h())},C=e=>{o.x=e.clientX,o.y=e.clientY,o.active=!0,a.pressed=!0,h()},w=e=>{e.pointerType!==`mouse`&&(o.active=!1),(a.pressed||e.pointerType!==`mouse`)&&(a.pressed=!1,h())},T=e=>{e.target instanceof Element&&e.target.matches(`:focus-visible`)&&(c=e.target,h())},D=t=>{e.contains(t.relatedTarget)||(c=null,h())},O=()=>{(o.active||a.presence>0)&&h()},k=new IntersectionObserver(e=>{a.visible=e.some(e=>e.isIntersecting),a.visible&&h()});return k.observe(e),window.addEventListener(`pointermove`,g),window.addEventListener(`pointerup`,w),window.addEventListener(`pointercancel`,w),window.addEventListener(`scroll`,O,{capture:!0,passive:!0}),document.addEventListener(`pointerout`,_),e.addEventListener(`pointerdown`,C),e.addEventListener(`focusin`,T),e.addEventListener(`focusout`,D),h(),()=>{d=!1,cancelAnimationFrame(l),k.disconnect(),window.removeEventListener(`pointermove`,g),window.removeEventListener(`pointerup`,w),window.removeEventListener(`pointercancel`,w),window.removeEventListener(`scroll`,O,{capture:!0}),document.removeEventListener(`pointerout`,_),e.removeEventListener(`pointerdown`,C),e.removeEventListener(`focusin`,T),e.removeEventListener(`focusout`,D),S.current=null}},[]),(0,_.jsxs)(`div`,{ref:v,className:`${ye}${t?` ${t}`:``}`,style:{"--spotlight-card-surface":C.surface,"--spotlight-card-border":C.border,"--spotlight-card-shadow":C.shadow,...n},...h,children:[(0,_.jsx)(`span`,{ref:y,className:`pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0`,"aria-hidden":`true`}),(0,_.jsx)(`span`,{ref:b,className:`pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-[length:160px_160px] opacity-0 mix-blend-overlay`,style:{backgroundImage:_e},"aria-hidden":`true`}),e,(0,_.jsx)(`span`,{className:`pointer-events-none absolute inset-0 z-[1] rounded-[inherit] p-px [-webkit-mask-composite:xor] [-webkit-mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)] [background:var(--spotlight-card-border)] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]`,"aria-hidden":`true`}),(0,_.jsx)(`span`,{ref:x,className:`pointer-events-none absolute inset-0 z-[1] rounded-[inherit] p-px opacity-0 [-webkit-mask-composite:xor] [-webkit-mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]`,"aria-hidden":`true`})]})};function xe(){return f(`--primary`)}function Se(){let e=d(),t=u(`heroRadar`);return(0,_.jsxs)(`div`,{"aria-hidden":`true`,className:`pointer-events-none absolute inset-x-0 top-[12%] -z-10 h-[50%] [mask-image:radial-gradient(closest-side,black_65%,transparent)] opacity-60 blur-[2px] md:top-0 md:h-full md:[mask-image:radial-gradient(closest-side,black_65%,transparent),linear-gradient(to_right,transparent_20%,black_62%)] md:[mask-composite:intersect] md:opacity-100 md:blur-none`,children:[t===`animated`&&(0,_.jsx)(he,{color:e?p.dark:p.light,lightMode:!e,scale:1.05,speed:.6,targets:9,clutter:.15,gridOpacity:.7,opacity:e?.8:.55}),t===`static`&&(0,_.jsx)(we,{color:e?p.dark:p.light,strength:e?16:10})]})}function Ce(){let e=xe(),t=d(),n=u(`ctaHearts`);if(!e||n!==`animated`)return null;let r=t?p.dark:p.light;return(0,_.jsx)(`div`,{"aria-hidden":`true`,className:`absolute inset-0 -z-10`,children:(0,_.jsx)(l,{shape:`heart`,particleColors:[r,e,r],particleCount:40,particleSpread:12,particleBaseSize:1300,sizeRandomness:.6,speed:.08,drift:`up`,driftSpeed:.5,alphaParticles:!0,glow:t?.6:.2,twinkle:.2,disableRotation:!0,hoverEffect:`repel`,hoverRadius:140,clickBurst:!0,opacity:t?.7:.55,lightMode:!t})})}function we({color:e,strength:t}){return(0,_.jsx)(`div`,{className:`absolute inset-0 animate-in duration-1000 fade-in`,style:{background:`radial-gradient(closest-side, color-mix(in oklab, ${e} ${t}%, transparent), transparent)`}})}function Te(){let e=xe(),t=d(),n=u(`exampleRays`);return(0,_.jsxs)(`div`,{"aria-hidden":`true`,className:`absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_60%,transparent)]`,children:[n===`animated`&&e&&(0,_.jsx)(K,{raysOrigin:`top-center`,raysColor:e,raysSpeed:.6,lightSpread:.9,rayLength:1.6,intensity:t?.9:.6,glow:.5,haze:.2,mouseInfluence:.08,cursorShadow:!1,clickPulse:!1,lightMode:!t,opacity:t?.8:.6}),n===`static`&&e&&(0,_.jsx)(we,{color:e,strength:t?12:8})]})}function Ee(){let e=xe(),t=d(),n=u(`faqDots`),r=t?p.dark:p.light;return(0,_.jsxs)(`div`,{"aria-hidden":`true`,className:`absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_85%,transparent)]`,children:[n===`animated`&&e&&(0,_.jsx)(F,{gradientFrom:r,gradientTo:e,glowColor:e,dotRadius:1.4,dotSpacing:18,baseOpacity:t?.35:.3,glowIntensity:t?.5:.3,holdToZoom:!1,lightMode:!t}),n===`static`&&e&&(0,_.jsx)(we,{color:e,strength:t?8:5})]})}function De({className:e,style:t,ambient:n=!1,...r}){let i=d();return(0,_.jsx)(be,{theme:i?`dark`:`light`,spotlightColor:`var(--primary)`,intensity:i?.22:.5,spotlightSize:280,borderGlow:.9,ambient:n,className:s(`text-card-foreground`,e),style:{"--spotlight-card-surface":`var(--card)`,"--spotlight-card-border":`var(--border)`,"--spotlight-card-shadow":`0 1px 2px rgb(0 0 0 / 0.05)`,padding:0,borderRadius:`var(--radius-xl)`,...t},...r})}var Oe=`https://github.com/Vetrox2/u-app-host/releases/latest/download/BetterHey.apk`;function ke({className:e}){let{t}=i();return r?null:(0,_.jsxs)(`div`,{className:s(`flex flex-col items-start gap-1.5`,e),children:[(0,_.jsxs)(`a`,{href:Oe,className:s(c({variant:`outline`,size:`lg`,className:`h-10 gap-2 px-5 text-sm`})),children:[(0,_.jsx)(o,{className:`size-4`}),t(`android.download`)]}),(0,_.jsx)(`p`,{className:`max-w-xs text-xs text-muted-foreground`,children:t(`android.installHint`)})]})}export{Se as a,h as c,Ee as i,Ce as n,De as o,Te as r,we as s,ke as t};
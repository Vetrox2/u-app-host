import{L as e,t,z as n}from"./jsx-runtime-61MjKQHI.js";import{i as r,r as i}from"./themeStore-DOWkckmd.js";import{i as a}from"./ThemeSwitcher-WbDIpE_9.js";var o=n(e(),1),s=t(),c={circle:0,square:1,ring:2,sparkle:3,heart:4,flame:5,heartFlame:6},l={parallax:0,repel:1,attract:2},u={none:0,up:1,down:2,forward:3},d=2e4,f=900,p=9e3,m=4,h=10,g=1/Math.tan(7.5*Math.PI/180),ee=.1,_=100,v=1.8,y=1.5,te=520,b=46,x=`#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec3 aPosition;
layout(location = 2) in vec4 aRandom;
layout(location = 3) in vec3 aColor;
uniform mat3 uRotation;
uniform vec3 uOffset;
uniform float uSpread;
uniform float uTime;
uniform float uCamera;
uniform float uAspect;
uniform vec2 uView;
uniform float uRatio;
uniform float uSize;
uniform float uRandomness;
uniform float uBlur;
uniform float uFocus;
uniform float uGlow;
uniform float uTwinkle;
uniform int uShape;
uniform int uDrift;
uniform float uTravel;
uniform vec4 uPointer;
uniform int uEffect;
uniform float uStrength;
uniform vec4 uBursts[${m}];
uniform int uBurstCount;
uniform float uReveal;
out vec2 vLocal;
out float vRadius;
out float vBlur;
out float vAlpha;
out float vHalo;
out float vSeed;
out vec3 vColor;

vec3 bob(vec4 r, float t) {
  return vec3(
    sin(t * r.z + 6.28 * r.w) * mix(0.1, 1.5, r.x),
    sin(t * r.y + 6.28 * r.x) * mix(0.1, 1.5, r.w),
    sin(t * r.w + 6.28 * r.y) * mix(0.1, 1.5, r.z)
  );
}

void main() {
  vec3 pos = aPosition * uSpread;
  pos.z *= ${h.toFixed(1)};
  vec3 wobble = bob(aRandom, uTime);
  vec3 world = uRotation * pos + uOffset + wobble;
  float edge = 1.0;
  if (uDrift == 1 || uDrift == 2) {
    float span = uSpread * 2.0 + 3.0;
    float k = mod(aRandom.w * span + uOffset.y + wobble.y + (uDrift == 1 ? uTravel : -uTravel), span);
    world.y = k - span * 0.5;
    edge = smoothstep(0.0, span * 0.12, k) * smoothstep(span, span * 0.88, k);
  } else if (uDrift == 3) {
    float span = uSpread * ${h.toFixed(1)} * 2.0 + 3.0;
    float k = mod(aRandom.y * span + uOffset.z + wobble.z + uTravel, span);
    world.z = k - span * 0.5;
    edge = smoothstep(0.0, span * 0.1, k);
  }
  vec3 view = world - vec3(0.0, 0.0, uCamera);
  float dist = length(view);
  float ahead = -view.z;
  if (ahead < ${ee.toFixed(2)} || ahead > ${_.toFixed(1)}) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  edge *= smoothstep(1.0, 4.0, ahead);
  vec2 ndc = vec2(view.x * ${g.toFixed(6)} / uAspect, view.y * ${g.toFixed(6)}) / ahead;
  vec2 screen = (ndc * 0.5 + 0.5) * uView;

  vec2 shift = vec2(0.0);
  float flash = 0.0;
  if (uEffect != 0 && uPointer.z > 0.001) {
    vec2 delta = screen - uPointer.xy;
    float reach = length(delta);
    float falloff = exp(-dot(delta, delta) / (uPointer.w * uPointer.w));
    vec2 away = reach > 0.001 ? delta / reach : vec2(0.0);
    shift += (uEffect == 1 ? away * uPointer.w * 0.5 : -delta * 0.6) * falloff * uStrength * uPointer.z;
  }
  for (int i = 0; i < ${m}; i++) {
    if (i >= uBurstCount) break;
    vec4 burst = uBursts[i];
    vec2 delta = screen - burst.xy;
    float reach = length(delta);
    float wave = exp(-pow((reach - burst.z * ${te.toFixed(1)}) / ${b.toFixed(1)}, 2.0));
    vec2 away = reach > 0.001 ? delta / reach : vec2(0.0);
    float fade = (1.0 - burst.z) * (1.0 - burst.z) * burst.w;
    shift += away * wave * fade * 56.0 * smoothstep(0.0, 30.0, reach);
    flash += wave * fade;
  }
  screen += shift;

  float diameter = (uRandomness <= 0.0 ? uSize : uSize * (1.0 + uRandomness * (aRandom.x - 0.5)) / dist) * (1.0 + min(flash, 1.0) * 0.6);
  float device = diameter * uRatio;
  float radius = max(diameter, 1.0 / uRatio) * 0.5;
  float coverage = min(1.0, device * device);
  float blur = uBlur * max(uFocus - dist, 0.0) / max(dist, 1.0);
  float halo = uGlow > 0.0 ? radius * 2.5 + 2.0 : 0.0;
  float extent = radius * (uShape == 3 ? 1.6 : 1.0) + blur + halo + 1.5;

  float twinkle = 1.0 - uTwinkle * 0.6 * (0.5 + 0.5 * sin(uTime * (6.0 + aRandom.y * 14.0) + aRandom.w * 40.0));
  float far = smoothstep(${_.toFixed(1)}, ${(_*.9).toFixed(1)}, ahead);
  float focus = radius / (radius + blur);
  float reveal = clamp(uReveal * 1.6 - aRandom.z * 0.6, 0.0, 1.0);

  vLocal = aCorner * extent;
  vRadius = radius;
  vBlur = blur;
  vHalo = halo;
  vSeed = aRandom.y;
  vAlpha = min(1.0, coverage * twinkle * (1.0 + flash * 1.4)) * far * edge * max(focus, 0.35) * reveal * reveal;
  vColor = aColor;
  gl_Position = vec4((screen + aCorner * extent) / uView * 2.0 - 1.0, 0.0, 1.0);
}`,S=`#version 300 es
precision highp float;
precision highp int;
uniform int uShape;
uniform float uGlow;
uniform float uRatio;
uniform float uTime;
uniform float uSoft;
uniform float uShimmer;
uniform float uOpacity;
in vec2 vLocal;
in float vRadius;
in float vBlur;
in float vAlpha;
in float vHalo;
in float vSeed;
in vec3 vColor;
out vec4 outColor;

// Signed distance to a heart (Inigo Quilez), point down, about 1.2 tall from y = 0.
float heart(vec2 p) {
  p.x = abs(p.x);
  if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.35355339;
  vec2 a = p - vec2(0.0, 1.0);
  vec2 b = p - 0.5 * max(p.x + p.y, 0.0);
  return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y);
}

// Approximate distance to a flame: round bottom (radius 0.5 at the origin), a tip at y = 1 that
// sways with time. Good enough for an antialiased edge.
float flame(vec2 q, float t) {
  q.x += 0.09 * sin(q.y * 4.0 + t) * max(q.y, 0.0);
  float w = q.y < 0.0
    ? 0.5 * sqrt(max(0.0, 1.0 - q.y * q.y * 4.0))
    : 0.5 * pow(max(0.0, 1.0 - q.y), 1.3);
  return max(abs(q.x) - w, max(-0.5 - q.y, q.y - 1.0));
}

float ray(vec2 q, float aa) {
  float width = 0.14 * max(0.0, 1.0 - q.x);
  return (1.0 - smoothstep(width - aa, width + aa, q.y)) * step(q.x, 1.0);
}

void main() {
  float soft = vBlur + 0.7 / uRatio + vRadius * uSoft;
  float d = length(vLocal);
  float shape;
  if (uShape == 1) {
    float box = max(abs(vLocal.x), abs(vLocal.y));
    shape = 1.0 - smoothstep(vRadius * 0.86 - soft, vRadius * 0.86 + soft, box);
  } else if (uShape == 2) {
    float edge = max(vRadius * 0.22, 0.6 / uRatio);
    shape = 1.0 - smoothstep(edge - soft, edge + soft, abs(d - vRadius * 0.8));
  } else if (uShape == 3) {
    float reach = vRadius * 1.6;
    vec2 q = abs(vLocal) / max(reach, 0.0001);
    float aa = soft / max(reach, 0.0001);
    shape = max(max(ray(q, aa), ray(q.yx, aa)), 1.0 - smoothstep(vRadius * 0.32 - soft, vRadius * 0.32 + soft, d));
  } else if (uShape == 5 || (uShape == 6 && vSeed >= 0.5)) {
    float scale = vRadius * 1.3;
    float sd = flame(vLocal / max(scale, 0.0001) + vec2(0.0, 0.25), uTime * 3.0 + vSeed * 6.28) * scale;
    shape = 1.0 - smoothstep(-soft, soft, sd);
  } else if (uShape == 4 || uShape == 6) {
    float scale = vRadius * 1.15;
    float sd = heart(vLocal / max(scale, 0.0001) + vec2(0.0, 0.55)) * scale;
    shape = 1.0 - smoothstep(-soft, soft, sd);
  } else {
    shape = 1.0 - smoothstep(vRadius - soft, vRadius + soft, d);
  }
  float halo = vHalo > 0.0 ? exp(-d / (vHalo * 0.35)) * uGlow * 0.4 : 0.0;
  float alpha = clamp(shape + halo * (1.0 - shape), 0.0, 1.0) * vAlpha * uOpacity * (1.0 - uSoft);
  if (alpha < 0.002) discard;
  vec2 uv = vLocal / max(vRadius * 2.0, 0.0001) + 0.5;
  vec3 color = clamp(vColor + uShimmer * 0.2 * sin(uv.yxx + uTime + vSeed * 6.28), 0.0, 1.0);
  outColor = vec4(color * alpha, alpha);
}`,C=`#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aEnds;
layout(location = 2) in vec4 aTint;
uniform vec2 uView;
uniform float uRatio;
uniform float uWidth;
out float vAcross;
out float vHalf;
out vec4 vTint;

void main() {
  vec2 a = aEnds.xy;
  vec2 b = aEnds.zw;
  vec2 along = b - a;
  float span = max(length(along), 0.0001);
  vec2 normal = vec2(-along.y, along.x) / span;
  float reach = uWidth * 0.5 + 1.0 / uRatio;
  vec2 point = mix(a, b, aCorner.x * 0.5 + 0.5) + normal * aCorner.y * reach;
  vAcross = aCorner.y * reach;
  vHalf = uWidth * 0.5;
  vTint = aTint;
  gl_Position = vec4(point / uView * 2.0 - 1.0, 0.0, 1.0);
}`,ne=`#version 300 es
precision highp float;
uniform float uRatio;
uniform float uOpacity;
in float vAcross;
in float vHalf;
in vec4 vTint;
out vec4 outColor;

void main() {
  float edge = 0.6 / uRatio;
  float cover = 1.0 - smoothstep(vHalf - edge, vHalf + edge, abs(vAcross));
  float alpha = cover * vTint.a * uOpacity;
  outColor = vec4(vTint.rgb * alpha, alpha);
}`,w=(e,t,n)=>Math.min(n,Math.max(t,e)),T=(e,t,n)=>{let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(e.deleteShader(r),null)):null},E=(e,t,n)=>{let r=T(e,e.VERTEX_SHADER,t),i=T(e,e.FRAGMENT_SHADER,n),a=e.createProgram();if(!r||!i||!a)return null;if(e.attachShader(a,r),e.attachShader(a,i),e.linkProgram(a),e.deleteShader(r),e.deleteShader(i),!e.getProgramParameter(a,e.LINK_STATUS))return e.deleteProgram(a),null;let o={},s=e.getProgramParameter(a,e.ACTIVE_UNIFORMS);for(let t=0;t<s;t++){let n=e.getActiveUniform(a,t);n&&(o[n.name.replace(`[0]`,``)]=e.getUniformLocation(a,n.name))}return{program:a,uniforms:o}},re=e=>{let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}},D=e=>1-(1-w(e,0,1))**3,O=(e,t)=>(e%t+t)%t,k=({particleCount:e=200,particleSpread:t=10,speed:n=.1,particleColors:r=[`#ffffff`],moveParticlesOnHover:i=!0,particleHoverFactor:a=1,alphaParticles:T=!1,particleBaseSize:k=100,sizeRandomness:A=1,cameraDistance:j=20,disableRotation:M=!1,pixelRatio:N,shape:P=`circle`,glow:F=.5,twinkle:I=.3,depthOfField:L=0,connections:R=!1,connectionDistance:z=110,hoverEffect:B=`parallax`,hoverRadius:V=140,clickBurst:H=!0,drift:U=`none`,driftSpeed:W=1,variation:G=0,intro:ie=!0,opacity:K=1,lightMode:ae=!1,paused:oe=!1,className:q=``,style:J})=>{let se=(0,o.useRef)(null),ce=(0,o.useRef)(null),Y=(0,o.useRef)(null),X=(Array.isArray(r)?r:[r]).filter(Boolean).map(String),Z={count:w(Math.round(e),1,d),spread:Math.max(.1,t),speed:n,colors:X.length?X:[`#ffffff`],mouse:i,hoverFactor:Math.max(0,a),soft:T,size:Math.max(0,k),randomness:Math.max(0,A),camera:Math.max(1,j),rotate:!M,dpr:N,shape:c[P]??0,glow:Math.max(0,F),twinkle:w(I,0,1),depthOfField:Math.max(0,L),connections:R,connectionDistance:Math.max(10,z),hoverEffect:l[B]??0,hoverRadius:Math.max(20,V),clickBurst:H,drift:u[U]??0,driftSpeed:W,variation:Math.max(0,Math.round(G)),intro:ie,opacity:w(K,0,1),lightMode:ae,paused:oe},Q=(0,o.useRef)(Z);return Q.current=Z,(0,o.useEffect)(()=>{let e=se.current,t=ce.current,n=t?.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!e||!t||!n)return;let r=E(n,x,S),i=E(n,C,ne);if(!r||!i)return;let a=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,a),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),n.STATIC_DRAW);let o=n.createBuffer(),s=n.createBuffer(),c=n.createBuffer(),l=n.createVertexArray();n.bindVertexArray(l),n.bindBuffer(n.ARRAY_BUFFER,a),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,0,0);let u=(e,t,r)=>{n.bindBuffer(n.ARRAY_BUFFER,e),n.enableVertexAttribArray(t),n.vertexAttribPointer(t,r,n.FLOAT,!1,0,0),n.vertexAttribDivisor(t,1)};u(o,1,3),u(s,2,4),u(c,3,3);let d=n.createBuffer(),T=new Float32Array(p*8),k=n.createVertexArray();n.bindVertexArray(k),n.bindBuffer(n.ARRAY_BUFFER,a),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,0,0),n.bindBuffer(n.ARRAY_BUFFER,d),n.bufferData(n.ARRAY_BUFFER,T.byteLength,n.DYNAMIC_DRAW),n.enableVertexAttribArray(1),n.vertexAttribPointer(1,4,n.FLOAT,!1,32,0),n.vertexAttribDivisor(1,1),n.enableVertexAttribArray(2),n.vertexAttribPointer(2,4,n.FLOAT,!1,32,16),n.vertexAttribDivisor(2,1),n.bindVertexArray(null);let A=document.createElement(`canvas`).getContext(`2d`,{willReadFrequently:!0}),j=window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1,M=new Map,N=e=>{let t=M.get(e);if(t)return t;let n=[1,1,1];if(A){A.clearRect(0,0,1,1),A.fillStyle=`#ffffff`,A.fillStyle=e,A.fillRect(0,0,1,1);let[t,r,i]=A.getImageData(0,0,1,1).data;n=[t/255,r/255,i/255]}return M.set(e,n),n},P=e=>{let t=e.map(e=>e**2.2),n=.2126*t[0]+.7152*t[1]+.0722*t[2],r=Math.min(1,.06/Math.max(n,1e-4));return t.map(e=>(e*r)**(1/2.2))},F={width:1,height:1,ratio:1},I={x:0,y:0,sx:0,sy:0,nx:0,ny:0,inside:!1,active:0},L={clock:0,spin:0,travel:0,offsetX:0,offsetY:0,reveal:Q.current.intro&&!j?0:1},R=[],z=new Float32Array(16),B={key:``,count:0,positions:new Float32Array,randoms:new Float32Array,colors:new Float32Array},V={x:new Float32Array,y:new Float32Array,ahead:new Float32Array,alpha:new Float32Array},H=0,U=0,W=!0,G=e=>{let t=`${e.count}|${e.variation}|${e.colors.join(`,`)}|${+!!e.lightMode}`;if(t===B.key)return;B.key=t;let r=re(e.variation*7919+1),i=e.count,a=new Float32Array(i*3),l=new Float32Array(i*4),u=new Float32Array(i*3),d=e.colors.map(t=>e.lightMode?P(N(t)):N(t));for(let e=0;e<i;e++){let t,n,i,o;do t=r()*2-1,n=r()*2-1,i=r()*2-1,o=t*t+n*n+i*i;while(o>1||o===0);let s=Math.cbrt(r());a.set([t*s,n*s,i*s],e*3),l.set([r(),r(),r(),r()],e*4),u.set(d[Math.floor(r()*d.length)],e*3)}B.count=i,B.positions=a,B.randoms=l,B.colors=u;let p=Math.min(i,f);V.x=new Float32Array(p),V.y=new Float32Array(p),V.ahead=new Float32Array(p),V.alpha=new Float32Array(p),n.bindBuffer(n.ARRAY_BUFFER,o),n.bufferData(n.ARRAY_BUFFER,a,n.STATIC_DRAW),n.bindBuffer(n.ARRAY_BUFFER,s),n.bufferData(n.ARRAY_BUFFER,l,n.STATIC_DRAW),n.bindBuffer(n.ARRAY_BUFFER,c),n.bufferData(n.ARRAY_BUFFER,u,n.STATIC_DRAW)},ie=e=>{let t=L.clock*1e3,n=e.rotate?Math.sin(t*2e-4)*.1:0,r=e.rotate?Math.cos(t*5e-4)*.15:0,i=e.rotate?L.spin:0,[a,o,s,c,l,u]=[Math.sin(n),Math.cos(n),Math.sin(r),Math.cos(r),Math.sin(i),Math.cos(i)];return[c*u+s*a*l,o*l,-s*u+c*a*l,-c*l+s*a*u,o*u,s*l+c*a*u,s*o,-a,c*o]},K=()=>[L.offsetX,L.offsetY,-(1-D(L.reveal))*70],ae=(e,t)=>{let n=Math.min(B.count,f),[r,i,a]=K(),o=F.width/F.height,s=L.clock,c=e.hoverRadius,l=e.hoverEffect===0?0:I.active,u=e.spread*2+3,d=e.spread*h*2+3;for(let f=0;f<n;f++){let n=B.positions[f*3]*e.spread,p=B.positions[f*3+1]*e.spread,m=B.positions[f*3+2]*e.spread*h,v=B.randoms[f*4],x=B.randoms[f*4+1],S=B.randoms[f*4+2],C=B.randoms[f*4+3],ne=Math.sin(s*S+6.28*C)*(.1+1.4*v),T=Math.sin(s*x+6.28*v)*(.1+1.4*C),E=Math.sin(s*C+6.28*x)*(.1+1.4*S),re=t[0]*n+t[3]*p+t[6]*m+r+ne,D=t[1]*n+t[4]*p+t[7]*m+i+T,k=t[2]*n+t[5]*p+t[8]*m+a+E,A=1;if(e.drift===1||e.drift===2){let t=O(C*u+i+T+(e.drift===1?L.travel:-L.travel),u);D=t-u/2;let n=w(t/(u*.12),0,1),r=w((u-t)/(u*.12),0,1);A=n*n*(3-2*n)*r*r*(3-2*r)}else if(e.drift===3){let e=O(x*d+a+E+L.travel,d);k=e-d/2;let t=w(e/(d*.1),0,1);A=t*t*(3-2*t)}let j=e.camera-k;if(j<ee||j>_){V.alpha[f]=0;continue}let M=w((j-1)/3,0,1);A*=M*M*(3-2*M);let N=re*g/o/j*.5*F.width+F.width/2,P=D*g/j*.5*F.height+F.height/2,z=0,H=0;if(l>.001){let t=N-I.sx,n=P-I.sy,r=Math.hypot(t,n),i=Math.exp(-(t*t+n*n)/(c*c))*e.hoverFactor*l;e.hoverEffect===1&&r>.001?(z+=t/r*c*.5*i,H+=n/r*c*.5*i):e.hoverEffect===2&&(z-=t*.6*i,H-=n*.6*i)}for(let e of R){let t=e.age/y,n=N-e.x,r=P-e.y,i=Math.hypot(n,r);if(i<.001)continue;let a=Math.exp(-(((i-t*te)/b)**2)),o=w(i/30,0,1),s=a*(1-t)*(1-t)*56*o*o*(3-2*o);z+=n/i*s,H+=r/i*s}N+=z,P+=H;let U=w((_-j)/(_-_*.9),0,1),W=w(L.reveal*1.6-S*.6,0,1);V.x[f]=N,V.y[f]=P,V.ahead[f]=j,V.alpha[f]=U*U*(3-2*U)*A*W*W}return n},oe=(e,t)=>{let n=ae(e,t),r=e.connectionDistance,i=Math.max(1,Math.ceil(F.width/r)+2),a=new Map;for(let e=0;e<n;e++){if(V.alpha[e]<.02)continue;let t=(Math.floor(V.y[e]/r)+1)*i+Math.floor(V.x[e]/r)+1,n=a.get(t);n?n.push(e):a.set(t,[e])}let o=0,s=r*r;for(let[e,t]of a)for(let n of[0,1,i-1,i,i+1]){let i=n===0?t:a.get(e+n);if(i)for(let e=0;e<t.length;e++){let a=t[e];for(let t=n===0?e+1:0;t<i.length;t++){let e=i[t],n=V.x[a]-V.x[e],c=V.y[a]-V.y[e],l=n*n+c*c;if(l>s)continue;let u=w(1-Math.abs(V.ahead[a]-V.ahead[e])/18,0,1);if(u<=0)continue;if(o>=p)return o;let d=1-Math.sqrt(l)/r,f=o*8;T[f]=V.x[a],T[f+1]=V.y[a],T[f+2]=V.x[e],T[f+3]=V.y[e],T[f+4]=(B.colors[a*3]+B.colors[e*3])/2,T[f+5]=(B.colors[a*3+1]+B.colors[e*3+1])/2,T[f+6]=(B.colors[a*3+2]+B.colors[e*3+2])/2,T[f+7]=d*d*u*.7*Math.min(V.alpha[a],V.alpha[e]),o++}}}return o},q=()=>{let e=Q.current;G(e);let a=ie(e),[o,s,c]=K();if(n.viewport(0,0,t.width,t.height),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE_MINUS_SRC_ALPHA),e.connections){let t=oe(e,a);t&&(n.useProgram(i.program),n.bindVertexArray(k),n.bindBuffer(n.ARRAY_BUFFER,d),n.bufferSubData(n.ARRAY_BUFFER,0,T.subarray(0,t*8)),n.uniform2f(i.uniforms.uView,F.width,F.height),n.uniform1f(i.uniforms.uRatio,F.ratio),n.uniform1f(i.uniforms.uWidth,1),n.uniform1f(i.uniforms.uOpacity,e.opacity),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,t))}let u=r.uniforms,f=0;for(let e=R.length-1;e>=0&&f<m;e--)z.set([R[e].x,R[e].y,R[e].age/y,1],f*4),f++;n.useProgram(r.program),n.bindVertexArray(l),n.uniformMatrix3fv(u.uRotation,!1,a),n.uniform3f(u.uOffset,o,s,c),n.uniform1f(u.uSpread,e.spread),n.uniform1f(u.uTime,L.clock),n.uniform1f(u.uCamera,e.camera),n.uniform1f(u.uAspect,F.width/F.height),n.uniform2f(u.uView,F.width,F.height),n.uniform1f(u.uRatio,F.ratio),n.uniform1f(u.uSize,e.size),n.uniform1f(u.uRandomness,e.randomness),n.uniform1f(u.uBlur,e.depthOfField*14),n.uniform1f(u.uFocus,e.camera+14),n.uniform1f(u.uGlow,e.lightMode?e.glow*.3:e.glow),n.uniform1f(u.uTwinkle,e.twinkle),n.uniform1i(u.uShape,e.shape),n.uniform1i(u.uDrift,e.drift),n.uniform1f(u.uTravel,L.travel),n.uniform4f(u.uPointer,I.sx,I.sy,I.active,e.hoverRadius),n.uniform1i(u.uEffect,e.hoverEffect),n.uniform1f(u.uStrength,e.hoverFactor),n.uniform4fv(u.uBursts,z),n.uniform1i(u.uBurstCount,f),n.uniform1f(u.uReveal,L.reveal),n.uniform1f(u.uSoft,e.soft?.2:0),n.uniform1f(u.uShimmer,+!e.lightMode),n.uniform1f(u.uOpacity,e.opacity),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,B.count),n.bindVertexArray(null)},J=e=>{if(H=0,!W||document.hidden)return;let t=Q.current,n=U?w((e-U)/1e3,5e-4,.05):1/60;if(U=e,t.paused){L.reveal=1,q(),U=0;return}let r=+!j,i=n*t.speed*r;L.clock+=i,t.rotate&&(L.spin+=i*.6),L.travel+=n*t.driftSpeed*r*(t.drift===3?6:.9);let a=t.mouse&&I.inside&&!j,o=1-Math.exp(-n/.35),s=a&&t.hoverEffect===0?t.hoverFactor:0;L.offsetX+=(-I.nx*s-L.offsetX)*o,L.offsetY+=(-I.ny*s-L.offsetY)*o,I.sx+=(I.x-I.sx)*(1-Math.exp(-n/.06)),I.sy+=(I.y-I.sy)*(1-Math.exp(-n/.06)),I.active+=(+!!a-I.active)*(1-Math.exp(-n/.2));for(let e=R.length-1;e>=0;e--)R[e].age+=n,R[e].age>=y&&R.splice(e,1);!t.intro||j?L.reveal=1:L.reveal<1&&(L.reveal=Math.min(1,L.reveal+n/v)),q(),H=requestAnimationFrame(J)},X=()=>{!H&&W&&!document.hidden&&(H=requestAnimationFrame(J))},Z=()=>{let n=Q.current,r=Math.max(1,e.clientWidth),i=Math.max(1,e.clientHeight),a=Math.min(n.dpr||window.devicePixelRatio||1,2);F.width=r,F.height=i,t.width=Math.max(1,Math.round(r*a)),t.height=Math.max(1,Math.round(i*a)),F.ratio=t.width/r,q(),X()},le=t=>{let n=e.getBoundingClientRect(),r=t.clientX-n.left,i=t.clientY-n.top,a=I.inside;I.inside=r>=0&&i>=0&&r<=n.width&&i<=n.height,I.x=r,I.y=n.height-i,I.nx=r/Math.max(1,n.width)*2-1,I.ny=-(i/Math.max(1,n.height)*2-1),I.inside&&!a&&(I.sx=I.x,I.sy=I.y)},ue=e=>{le(e),Q.current.paused||X()},de=e=>{let t=Q.current;le(e),I.inside&&t.clickBurst&&!t.paused&&!j&&(R.push({x:I.x,y:I.y,age:0}),R.length>m&&R.shift(),X())},$=e=>{e.pointerType!==`mouse`&&(I.inside=!1)},fe=()=>{I.inside=!1},pe=()=>{U=0,X()},me=new ResizeObserver(Z);me.observe(e);let he=new IntersectionObserver(e=>{W=e.some(e=>e.isIntersecting),W&&(U=0,X())});he.observe(e),window.addEventListener(`pointermove`,ue,{passive:!0}),window.addEventListener(`pointerdown`,de,{passive:!0}),window.addEventListener(`pointerup`,$,{passive:!0}),window.addEventListener(`pointercancel`,$,{passive:!0}),document.documentElement.addEventListener(`pointerleave`,fe),document.addEventListener(`visibilitychange`,pe),Z();let ge=Q.current.dpr;return Y.current=()=>{let e=Q.current;if(e.dpr!==ge){ge=e.dpr,Z();return}H||q(),X()},()=>{cancelAnimationFrame(H),Y.current=null,me.disconnect(),he.disconnect(),window.removeEventListener(`pointermove`,ue),window.removeEventListener(`pointerdown`,de),window.removeEventListener(`pointerup`,$),window.removeEventListener(`pointercancel`,$),document.documentElement.removeEventListener(`pointerleave`,fe),document.removeEventListener(`visibilitychange`,pe),n.deleteProgram(r.program),n.deleteProgram(i.program),[a,o,s,c,d].forEach(e=>n.deleteBuffer(e)),n.deleteVertexArray(l),n.deleteVertexArray(k)}},[]),(0,o.useEffect)(()=>{Y.current?.()}),(0,s.jsx)(`div`,{ref:se,className:[`relative h-full w-full overflow-hidden`,q].filter(Boolean).join(` `),style:J,children:(0,s.jsx)(`canvas`,{ref:ce,className:`absolute inset-0 block h-full w-full`,"aria-hidden":`true`})})},A={heroRadar:!0,ctaHearts:!0,exampleRays:!0,faqDots:!0,loginDots:!0,appEmpty:!0},j=!0;function M(e,{enabled:t,backgrounds:n,webgl2:r}){return t&&n[e]&&r}var N;function P(){if(N===void 0)try{N=!!document.createElement(`canvas`).getContext(`webgl2`)}catch{N=!1}return N}function F(e){return a()?M(e,{enabled:j,backgrounds:A,webgl2:P()})?`animated`:`static`:null}function I(e){let t=getComputedStyle(document.documentElement).getPropertyValue(e).trim(),n=document.createElement(`canvas`).getContext(`2d`,{willReadFrequently:!0});if(!t||!n)return null;n.fillStyle=t,n.fillRect(0,0,1,1);let[r=0,i=0,a=0]=n.getImageData(0,0,1,1).data;return`#${[r,i,a].map(e=>e.toString(16).padStart(2,`0`)).join(``)}`}function L(){let e=r(e=>e.theme);return!a()||i(e).isDark}function R(e){let t=r(e=>e.theme),[n,i]=o.useState(null);return o.useEffect(()=>i(I(e)),[t,e]),n}var z={dark:`#f472b6`,light:`#db2777`};export{k as a,F as i,L as n,R as r,z as t};
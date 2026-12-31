/* WebGL2 renderer: soya xaritasi, atmosfera, tuman, tungi chiroqlar, osmon, yomg'ir. */
'use strict';
(function () {
const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec2 aUv;
layout(location=3) in vec3 aCol; layout(location=4) in float aLayer; layout(location=5) in float aEm;
uniform mat4 uModel,uVP,uLightVP;
out vec3 vW,vN,vC; out vec2 vUv; out vec4 vL; flat out float vLayer,vEm;
void main(){ vec4 w=uModel*vec4(aPos,1.); vW=w.xyz; vN=mat3(uModel)*aNor; vUv=aUv; vC=aCol; vLayer=aLayer; vEm=aEm; vL=uLightVP*w; gl_Position=uVP*w; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
in vec3 vW,vN,vC; in vec2 vUv; in vec4 vL; flat in float vLayer,vEm;
uniform sampler2DArray uTex; uniform sampler2DShadow uShadow;
uniform vec3 uSunDir,uSunCol,uSky,uGround,uFog,uCam,uTint,uHeadPos,uHeadDir;
uniform float uFogD,uNight,uWet,uGlow,uAlpha,uTime,uHead,uShadowOn;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){
  vec2 uv=vUv; if(vLayer==8.) uv+=vec2(sin(uTime*.4+vUv.y*3.)*.04,uTime*.03);
  vec4 t=texture(uTex,vec3(uv,vLayer));
  vec3 albedo=pow(t.rgb*vC*uTint,vec3(2.2));
  vec3 N=normalize(vN), V=normalize(uCam-vW);
  float ndl=max(dot(N,uSunDir),0.), sh=1.;
  vec3 p=vL.xyz/vL.w*.5+.5;
  if(uShadowOn>.5&&p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.&&p.z<1.){
    float s=0.; float px=1./2048.; float bias=.0006+.0016*(1.-ndl);
    for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) s+=texture(uShadow,vec3(p.xy+vec2(i,j)*px,p.z-bias));
    float edge=smoothstep(.4,.5,max(abs(p.x-.5),abs(p.y-.5))); sh=mix(s/9.,1.,edge);
  }
  vec3 amb=mix(uGround,uSky,N.y*.5+.5);
  float paint=step(2.5,vEm)*step(vEm,3.5), glass=step(3.5,vEm)*step(vEm,4.5), inter=step(4.5,vEm), gl=paint+glass;
  vec3 col=mix(albedo*(amb+uSunCol*ndl*sh),albedo*(vec3(1.,.95,.84)*(.6+.32*(N.y*.5+.5))+amb*.3),inter);
  vec3 H=normalize(uSunDir+V); float win=1.-t.a;
  float gloss=win*.9+(vLayer==0.?.18:0.)+uWet*max(N.y,0.)*(vLayer<2.5?.8:.2)+paint*1.1+glass*1.8;
  col+=uSunCol*pow(max(dot(N,H),0.),mix(60.,150.,min(gl,1.)))*gloss*sh*(1.-inter);
  float fres=pow(1.-max(dot(N,V),0.),4.);
  col=mix(col,uFog*1.15,clamp(fres*(win*.7+uWet*max(N.y,0.)*.55+(vLayer==8.?.6:0.)),0.,.8));
  if(gl>.5){ vec3 Rf=reflect(-V,N); float up=smoothstep(.3,.75,Rf.y*.5+.5);
    vec3 env=mix(uGround*1.4+uFog*.25,uSky*1.25+uFog*.35,up)+uSunCol*pow(max(dot(Rf,uSunDir),0.),30.)*.35; float f3=pow(1.-max(dot(N,V),0.),3.);
    col=mix(col,env,clamp(paint*(.16+f3*.6)+glass*(.3+f3*.55),0.,.92)); }
  if(win>.3&&uNight>.01){ vec2 id=floor(vUv*4.)+floor(vW.xz*.02); float lit=step(.58,hash(id)); col+=lit*uNight*win*mix(vec3(1.,.66,.28),vec3(.55,.75,1.),step(.8,hash(id+3.)))*.95; }
  if(uHead>0.){ vec3 d=vW-uHeadPos; float len=length(d); vec3 l=d/max(len,.01);
    float cone=smoothstep(.82,.96,dot(l,uHeadDir)); col+=albedo*vec3(1.,.93,.75)*cone*uHead*max(dot(N,-l),0.15)*14./(1.+len*len*.025)*smoothstep(60.,30.,len); }
  if(abs(vEm-2.)<.5){ col+=albedo*uNight*3.2; } else if(abs(vEm-1.)<.5) col=albedo*(1.3+uNight*.8);
  col+=albedo*uGlow;
  float dist=length(uCam-vW); float f=1.-exp(-pow(dist*uFogD,1.7));
  col=mix(col,uFog,f);
  col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
  float lum=dot(col,vec3(.3,.59,.11)); col=mix(vec3(lum),col,1.22); col=mix(col,col*col*(3.-2.*col),.35); col*=mix(vec3(1.),vec3(1.05,1.0,.95),1.-uNight);
  o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),uAlpha);
}`;
const SVS = `#version 300 es
layout(location=0) in vec3 aPos; uniform mat4 uModel,uLightVP; void main(){ gl_Position=uLightVP*uModel*vec4(aPos,1.); }`;
const SFS = `#version 300 es
precision mediump float; void main(){}`;
const KVS = `#version 300 es
out vec2 vP; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vP=p; gl_Position=vec4(p,.9999,1.); }`;
const KFS = `#version 300 es
precision highp float; in vec2 vP; uniform mat4 uInv; uniform vec3 uCam,uSunDir,uZenith,uFog; uniform float uNight,uCloud,uTime; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){ vec4 w=uInv*vec4(vP,1.,1.); vec3 d=normalize(w.xyz/w.w-uCam);
 vec3 col=mix(uFog,uZenith,pow(clamp(d.y*1.6,0.,1.),.7));
 vec3 sd=uSunDir; float s=max(dot(d,sd),0.);
 col+=mix(vec3(1.,.75,.45),vec3(.6,.7,1.),uNight)*(pow(s,1400.)*mix(12.,2.,uNight)+pow(s,12.)*.22*(1.-uNight))*(1.-uCloud*.85);
 if(d.y>0.){ vec2 q=d.xz/(d.y+.12)*1.6+uTime*.008; float c=n(q)*.55+n(q*2.3)*.3+n(q*5.1)*.15; float k=smoothstep(.75-uCloud*.5,1.-uCloud*.3,c)*smoothstep(0.,.18,d.y);
   vec2 g=floor(d.xz/(d.y+.3)*220.); col+=step(.9975,h(g))*uNight*(1.-uCloud)*smoothstep(.05,.3,d.y);
   col=mix(col,mix(vec3(.85,.86,.9),vec3(.045,.05,.08),uNight)*(1.-uCloud*.35),k*.85); }
 col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14); float lm=dot(col,vec3(.3,.59,.11)); col=mix(vec3(lm),col,1.25); o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.); }`;
const RVS = `#version 300 es
uniform mat4 uVP; uniform vec3 uCam; uniform float uTime;
float h(float n){return fract(sin(n)*43758.5453);}
void main(){ int i=gl_VertexID/2; float fi=float(i); float end=float(gl_VertexID%2);
 vec3 p=vec3(h(fi)*60.-30.,mod(h(fi+.3)*30.-uTime*(24.+h(fi+.7)*8.),30.)-6.,h(fi+.9)*60.-30.);
 p.xz=mod(p.xz-uCam.xz+30.,60.)-30.; vec3 w=p+uCam+vec3(end*.08,end*.9,0.); gl_Position=uVP*vec4(w,1.); }`;
const RFS = `#version 300 es
precision mediump float; uniform float uA; out vec4 o; void main(){o=vec4(.7,.8,.95,uA);}`;

CC.Renderer = class {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 qo‘llab-quvvatlanmaydi. Chrome yoki Edge’ning yangi versiyasidan foydalaning va apparat tezlashtirishni yoqing.');
    this.gl = gl; this.canvas = canvas; this.list = []; this.statics = []; this.glassStatics = []; this.quality = 1; this.autoScale = 1; this.maxDpr = 1.5; this.drawDist = 1e9; this.shadows = true; this.drawn = 0;
    const prog = (v, f) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Shader: ' + gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Link: ' + gl.getProgramInfoLog(p));
      const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
      return { p, u };
    };
    this.main = prog(VS, FS); this.depth = prog(SVS, SFS); this.sky = prog(KVS, KFS); this.rain = prog(RVS, RFS);
    this.emptyVao = gl.createVertexArray();
    const tex = CC.buildTextures();
    this.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex);
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, tex.size, tex.size, tex.layers, 0, gl.RGBA, gl.UNSIGNED_BYTE, tex.data);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    this.SM = 2048;
    this.shadowTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.SM, this.SM);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  mesh(builder) {
    const gl = this.gl, data = new Float32Array(builder.v), vao = gl.createVertexArray(), buf = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 3], [2, 2, 6], [3, 3, 8], [4, 1, 11], [5, 1, 12]].forEach(([loc, n, off]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 52, off * 4); });
    gl.bindVertexArray(null);
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9, y1 = 0;
    for (let i = 0; i < data.length; i += 13) { x0 = Math.min(x0, data[i]); x1 = Math.max(x1, data[i]); y1 = Math.max(y1, data[i + 1]); z0 = Math.min(z0, data[i + 2]); z1 = Math.max(z1, data[i + 2]); }
    return { vao, buf, count: data.length / 13, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, cy: y1 / 2, r: Math.hypot(x1 - x0, z1 - z0, y1) / 2 };
  }
  addGlass(builder) { if (builder.v.length) this.glassStatics.push(this.mesh(builder)); }
  dm(m) { const gl = this.gl; if (m.ibo) gl.drawElements(gl.TRIANGLES, m.ni, gl.UNSIGNED_SHORT, 0); else gl.drawArrays(gl.TRIANGLES, 0, m.count); }
  /* indekslangan mesh: ibo umumiy bo'lishi mumkin (animatsiya kadrlari) */
  meshIdx(data, ibo, ni, bounds) {
    const gl = this.gl, vao = gl.createVertexArray(), buf = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 3], [2, 2, 6], [3, 3, 8], [4, 1, 11], [5, 1, 12]].forEach(([loc, n, off]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 52, off * 4); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bindVertexArray(null);
    return Object.assign({ vao, buf, ibo, ni, count: ni }, bounds);
  }
  free(m) { if (!m) return; this.gl.deleteVertexArray(m.vao); this.gl.deleteBuffer(m.buf); }
  addStatic(builder) { if (builder.v.length) this.statics.push(this.mesh(builder)); }
  begin() { this.list.length = 0; }
  draw(mesh, m, tint, glow = 0, alpha = 1, shadow = true) { this.list.push({ mesh, m, tint: tint || [1, 1, 1], glow, alpha, shadow }); }
  resize() {
    const s = Math.min(devicePixelRatio || 1, this.maxDpr) * this.quality * this.autoScale, w = Math.max(1, (this.canvas.clientWidth * s) | 0), h = Math.max(1, (this.canvas.clientHeight * s) | 0);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
  }
  render(cam, env, time) {
    this.resize();
    const gl = this.gl, W = this.canvas.width, H = this.canvas.height, I = M4.ident();
    const far = 900, proj = M4.perspective(cam.fov, W / H, .3, far), view = M4.lookAt(cam.pos, cam.target), vp = M4.mul(proj, view);
    this.vp = vp;
    /* ko'rinish konusi */
    const planes = [];
    for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
      const p = [vp[3] + s * vp[i], vp[7] + s * vp[4 + i], vp[11] + s * vp[8 + i], vp[15] + s * vp[12 + i]]; const l = Math.hypot(p[0], p[1], p[2]) || 1; planes.push(p.map(v => v / l));
    }
    const visible = m => Math.hypot(m.cx - cam.pos[0], m.cz - cam.pos[2]) - m.r < this.drawDist && planes.every(p => p[0] * m.cx + p[1] * m.cy + p[2] * m.cz + p[3] > -m.r);
    const R = 95, texel = 2 * R / this.SM;
    const fx = Math.round((cam.focus[0]) / texel) * texel, fz = Math.round((cam.focus[2]) / texel) * texel;
    const sd = env.sunDir, lightVP = M4.mul(M4.ortho(-R, R, -R, R, 1, 500), M4.lookAt([fx + sd[0] * 250, sd[1] * 250, fz + sd[2] * 250], [fx, 0, fz]));
    const shadowOn = this.shadows && sd[1] > .08;
    if (shadowOn) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, this.SM, this.SM); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.depth.p); gl.uniformMatrix4fv(this.depth.u.uLightVP, false, lightVP); gl.uniformMatrix4fv(this.depth.u.uModel, false, I);
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
      for (const m of this.statics) if (Math.hypot(m.cx - fx, m.cz - fz) < R + m.r) { gl.bindVertexArray(m.vao); this.dm(m); }
      for (const d of this.list) if (d.shadow && d.alpha >= 1 && Math.abs(d.m[12] - fx) < R && Math.abs(d.m[14] - fz) < R) { gl.uniformMatrix4fv(this.depth.u.uModel, false, d.m); gl.bindVertexArray(d.mesh.vao); this.dm(d.mesh); }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const M = this.main, u = M.u; gl.useProgram(M.p);
    gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uLightVP, false, lightVP);
    gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uShadow, 1);
    gl.uniform3fv(u.uSunDir, sd); gl.uniform3fv(u.uSunCol, env.sunCol); gl.uniform3fv(u.uSky, env.sky); gl.uniform3fv(u.uGround, env.ground); gl.uniform3fv(u.uFog, env.fog); gl.uniform3fv(u.uCam, cam.pos);
    gl.uniform1f(u.uFogD, env.fogD); gl.uniform1f(u.uNight, env.night); gl.uniform1f(u.uWet, env.wet); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uShadowOn, shadowOn ? 1 : 0);
    gl.uniform1f(u.uHead, env.head || 0); gl.uniform3fv(u.uHeadPos, env.headPos || [0, 0, 0]); gl.uniform3fv(u.uHeadDir, env.headDir || [0, 0, 1]);
    gl.uniformMatrix4fv(u.uModel, false, I); gl.uniform3f(u.uTint, 1, 1, 1); gl.uniform1f(u.uGlow, 0); gl.uniform1f(u.uAlpha, 1);
    gl.enable(gl.CULL_FACE); this.drawn = 0;
    for (const m of this.statics) if (visible(m)) { gl.bindVertexArray(m.vao); this.dm(m); this.drawn++; }
    const one = d => { gl.uniformMatrix4fv(u.uModel, false, d.m); gl.uniform3fv(u.uTint, d.tint); gl.uniform1f(u.uGlow, d.glow); gl.uniform1f(u.uAlpha, d.alpha); gl.bindVertexArray(d.mesh.vao); this.dm(d.mesh); this.drawn++; };
    for (const d of this.list) if (d.alpha >= 1) one(d);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(this.sky.p); gl.depthFunc(gl.LEQUAL); const k = this.sky.u;
    gl.uniformMatrix4fv(k.uInv, false, M4.invert(vp)); gl.uniform3fv(k.uCam, cam.pos); gl.uniform3fv(k.uSunDir, sd); gl.uniform3fv(k.uZenith, env.zenith); gl.uniform3fv(k.uFog, env.fog);
    gl.uniform1f(k.uNight, env.night); gl.uniform1f(k.uCloud, env.cloud); gl.uniform1f(k.uTime, time);
    gl.bindVertexArray(this.emptyVao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthFunc(gl.LESS);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.useProgram(M.p); for (const d of this.list) if (d.alpha < 1) one(d);
    gl.uniformMatrix4fv(u.uModel, false, I); gl.uniform3f(u.uTint, 1, 1, 1); gl.uniform1f(u.uGlow, 0); gl.uniform1f(u.uAlpha, .3);
    for (const m of this.glassStatics) if (visible(m)) { gl.bindVertexArray(m.vao); this.dm(m); }
    if (env.rain > .02) { gl.useProgram(this.rain.p); gl.uniformMatrix4fv(this.rain.u.uVP, false, vp); gl.uniform3fv(this.rain.u.uCam, cam.pos); gl.uniform1f(this.rain.u.uTime, time); gl.uniform1f(this.rain.u.uA, .38 * env.rain); gl.bindVertexArray(this.emptyVao); gl.drawArrays(gl.LINES, 0, 5000); }
    gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
  }
  /* dunyo nuqtasi -> ekran (CSS px) */
  project(x, y, z) {
    const m = this.vp; if (!m) return null;
    const w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w <= .1) return null;
    return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5) * this.canvas.clientWidth, (.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5) * this.canvas.clientHeight];
  }
};
})();

// Motor de cinema: desfoque de movimento e de lente, brilho, cor e legendas.
// Um filme é uma lista de planos { a, b, faz(t, u, k) }; faz() monta o instante t e devolve { cena, cam, ... }.
import * as T from 'three';
import { legendas } from '../regras.mjs';
export const PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
export const sm = x => { x = cl(x); return x * x * (3 - 2 * x) }, entra = x => cl(x) ** 3, sai = x => 1 - (1 - cl(x)) ** 3, vai = (t, a, b) => cl((t - a) / (b - a));
export const elastico = u => u <= 0 ? 0 : 1 - Math.exp(-u * 7) * Math.cos(u * 17);
export const sorteio = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const treme = (t, s = 0) => (Math.sin(t * 23.1 + s * 7) + Math.sin(t * 37.7 + s * 3.1) * .7 + Math.sin(t * 61.3 + s) * .4) / 2.1;
export const lento = (t, s = 0) => (Math.sin(t * 1.1 + s * 5) + Math.sin(t * 1.9 + s * 2.3) * .6) / 1.6;
export const RUIDO = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
// câmera: posição, alvo (também é o ponto de foco), lente e inclinação
export function mira(cam, p, a, fov = 40, rol = 0) { cam.up.set(0, 1, 0); cam.fov = fov; cam.position.set(...p); cam.alvo = new T.Vector3(...a); cam.rol = rol; cam.lookAt(cam.alvo); cam.rotateZ(rol) }
export function balanca(cam, t, f) { cam.position.x += treme(t, 1) * f; cam.position.y += treme(t, 2) * f; cam.rol += treme(t, 3) * f * .12 }

// fumaça, poeira e espuma: quadradinhos macios sempre virados para a câmera
export function fumaca(n, cena, op = {}) {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv; g.instanceCount = n;
  const A = (k, s) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * s), s); g.setAttribute(k, a); return a }, po = A('po', 4), co = A('co', 4), ex = A('ex', 2);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: op.soma ? T.AdditiveBlending : T.NormalBlending, uniforms: { luzc: { value: new T.Color(op.luz || '#ffffff') } },
    vertexShader: `attribute vec4 po,co;attribute vec2 ex;varying vec4 vc;varying vec2 vu,vr;varying float vs;void main(){vu=uv;vc=co;vs=ex.y;float c=cos(ex.x),s=sin(ex.x);vr=mat2(c,s,-s,c)*(uv-.5);vec4 m=modelViewMatrix*vec4(po.xyz,1.);m.xy+=mat2(c,-s,s,c)*position.xy*po.w;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `${RUIDO}uniform vec3 luzc;varying vec4 vc;varying vec2 vu,vr;varying float vs;void main(){vec2 p=vu-.5;float r=length(p)*2.;${op.gota ? 'float a=smoothstep(1.,.55,r);' : 'float n=fbm(vu*3.2+vs*17.);float a=smoothstep(1.,.15,r+(n-.5)*1.15);'}if(a<.01)discard;float l=smoothstep(-.4,.5,${op.gota ? 'vr.y' : 'vr.y+(n-.5)*.9'});gl_FragColor=vec4(mix(vc.rgb*.62,vc.rgb*luzc*1.15,l),a*vc.a);}` });
  const k = new T.Mesh(g, m); k.frustumCulled = false; k.renderOrder = op.ordem || 5; cena.add(k); const c = new T.Color();
  k.poe = (i, x, y, z, tam, alfa, cor = '#fff', gira = 0) => { po.setXYZW(i, x, y, z, tam); c.set(cor); co.setXYZW(i, c.r, c.g, c.b, alfa); ex.setXY(i, gira, i * .618 % 1) };
  k.pronto = () => { po.needsUpdate = co.needsUpdate = ex.needsUpdate = true }; k.some = () => { co.array.fill(0); po.array.fill(0); k.pronto() }; k.n = n; return k;
}
// céu com degradê, sol e nuvens
export function ceu(cena) {
  const u = { a: { value: new T.Color() }, b: { value: new T.Color() }, s: { value: new T.Vector3(0, 1, 0) }, sc: { value: new T.Color() }, nu: { value: .5 }, nc: { value: new T.Color('#fff') }, ns: { value: new T.Color('#889') }, t: { value: 0 } };
  const m = new T.Mesh(new T.SphereGeometry(900, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `${RUIDO}uniform vec3 a,b,s,sc,nc,ns;uniform float nu,t;varying vec3 p;void main(){vec3 d=normalize(p);float h=max(d.y,0.);vec3 c=mix(b,a,pow(smoothstep(0.,.75,h),.6));float g=max(dot(d,normalize(s)),0.);c+=sc*(pow(g,6.)*.22+pow(g,60.)*.55+smoothstep(.9985,.9992,g)*9.);
    if(d.y>.01){vec2 q=d.xz/(d.y+.12)*1.5+vec2(t*.02,0.);float n=fbm(q),n2=fbm(q+normalize(s.xz+.001)*.22);float k=smoothstep(1.-nu,1.-nu+.28,n)*smoothstep(.01,.16,d.y);vec3 cc=mix(nc,ns,smoothstep(-.12,.2,n2-n+.12*k));cc+=sc*pow(g,10.)*.5;c=mix(c,cc,k*.92);}gl_FragColor=vec4(c,1.);}` })); m.renderOrder = -10; m.frustumCulled = false; cena.add(m); m.u = u; return m;
}

export function projetar(tela, W, r, filme) {
  const H = Math.round(W * 16 / 18) * 2, c = tela.getContext('2d'); tela.width = W; tela.height = H; const q = new URLSearchParams(location.search), SUB = +(q.get('sub') || 8);
  const R = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.NoToneMapping; R.autoClear = true;
  const alvo = (w, h, d) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: !!d }), A = alvo(W, H, 1), S = alvo(W, H), B = [4, 8, 16, 32].map(n => [alvo(W / n | 0, H / n | 0), alvo(W / n | 0, H / n | 0)]);
  const oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new T.PlaneGeometry(2, 2), V = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const passo = (fs, u, o = {}) => { const m = new T.ShaderMaterial({ vertexShader: V, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, ...o }), s = new T.Scene(); s.add(new T.Mesh(tri, m)); return (alv, set) => { for (const k in set) u[k].value = set[k]; R.setRenderTarget(alv); R.render(s, oc) } }, U = v => ({ value: v });
  const soma = passo('uniform sampler2D a;uniform float k;varying vec2 v;void main(){gl_FragColor=vec4(min(texture2D(a,v).rgb,vec3(12.))*k,1.);}', { a: U(null), k: U(1) }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true });
  const claro = passo('uniform sampler2D a;uniform float l;varying vec2 v;void main(){vec3 c=texture2D(a,v).rgb;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(l,l+.7,m),1.);}', { a: U(null), l: U(.9) });
  const borra = passo('uniform sampler2D a;uniform vec2 d;varying vec2 v;void main(){vec3 s=texture2D(a,v).rgb*.227;s+=(texture2D(a,v+d*1.385).rgb+texture2D(a,v-d*1.385).rgb)*.316;s+=(texture2D(a,v+d*3.23).rgb+texture2D(a,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(s,1.);}', { a: U(null), d: U(new T.Vector2()) });
  const final = passo(`uniform sampler2D a,b0,b1,b2,b3;uniform float br,ex,ab,vi,sat,con,fl,t,nit;uniform vec2 px;uniform vec3 fr,qu,flc;varying vec2 v;
    vec3 neutro(vec3 c){float s=.76,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float e=1.-s;float n=1.-e*e/(p+e-s);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}
    void main(){vec2 p=v-.5;vec2 o=p*dot(p,p)*ab;vec3 c=vec3(texture2D(a,v+o).r,texture2D(a,v).g,texture2D(a,v-o).b);if(nit>0.){vec3 m=(min(texture2D(a,v+vec2(px.x,0.)).rgb,vec3(2.))+min(texture2D(a,v-vec2(px.x,0.)).rgb,vec3(2.))+min(texture2D(a,v+vec2(0.,px.y)).rgb,vec3(2.))+min(texture2D(a,v-vec2(0.,px.y)).rgb,vec3(2.)))*.25;c=max(c+(min(c,vec3(2.))-m)*nit,c*.6);}c+=(texture2D(b0,v).rgb*.35+texture2D(b1,v).rgb*.3+texture2D(b2,v).rgb*.25+texture2D(b3,v).rgb*.25)*br;c*=ex;c=neutro(max(c,0.));
    float y=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(y),c,sat);c*=mix(fr,qu,smoothstep(.05,.75,y));c=mix(c,c*c*(3.-2.*c),con);c*=1.-vi*smoothstep(.25,.95,length(p*vec2(.95,1.05))*1.25);c=mix(c,flc,fl);
    c=mix(c*12.92,1.055*pow(max(c,vec3(.0031)),vec3(.41666))-.055,step(.0031,c));float n=fract(sin(dot(v*vec2(1080.,1920.)+t*61.,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(c+n*.022,1.);}`,
    { a: U(null), b0: U(null), b1: U(null), b2: U(null), b3: U(null), br: U(.5), ex: U(1), ab: U(0), vi: U(.35), sat: U(1.08), con: U(.35), fl: U(0), nit: U(0), px: U(new T.Vector2(1.3 / W, 1.3 / H)), flc: U(new T.Color('#fff')), t: U(0), fr: U(new T.Color(1, 1, 1)), qu: U(new T.Color(1, 1, 1)) });
  const F = filme({ R, W, H, cenas: r.cenas, legendas: r.legendas }), CAP = r.legendas || legendas(r.cenas), fim = r.cenas.at(-1).fim, lado = new T.Vector3(), cima = new T.Vector3();
  const escreve = (s, x, y, tam, cor, k = 1) => { c.save(); c.font = `900 ${tam}px Legenda`; const w = c.measureText(s).width; if (w > W * .86) k *= W * .86 / w; c.translate(x, y); c.scale(k, k); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = tam * .28; c.shadowOffsetY = tam * .06; c.lineWidth = tam * .13; c.strokeStyle = 'rgba(8,10,22,.92)'; c.strokeText(s, 0, 0); c.shadowColor = 'transparent'; c.fillStyle = cor; c.fillText(s, 0, 0); c.restore() };
  return t => {
    t = Math.min(t, fim - .001); const real = t; t = F.tempo?.(t) ?? t; const p = F.planos.find(p => t < p.b) || F.planos.at(-1); let e; R.setRenderTarget(S); R.setClearColor(0, 1); R.clear();
    for (let i = 0; i < SUB; i++) {
      const ts = Math.min(p.b - .0005, t + (i + .5) / SUB * (p.obt ?? .5) / 30); e = p.faz(ts, ts - p.a, (ts - p.a) / (p.b - p.a)); const cam = e.cam; cam.aspect = W / H; cam.near = e.perto || .1; cam.far = 2000; cam.lookAt(cam.alvo);
      const a = i * 2.39996, d = Math.sqrt((i + .5) / SUB) * (e.lente || 0); lado.setFromMatrixColumn(cam.matrixWorld, 0); cam.updateMatrixWorld(); lado.setFromMatrixColumn(cam.matrixWorld, 0); cima.setFromMatrixColumn(cam.matrixWorld, 1); cam.position.addScaledVector(lado, Math.cos(a) * d).addScaledVector(cima, Math.sin(a) * d); cam.lookAt(cam.alvo); cam.rotateZ(cam.rol || 0); e.rosto && (e.rosto.position.copy(cam.position), e.rosto.target.position.copy(cam.alvo), e.rosto.target.updateMatrixWorld());
      cam.setViewOffset(W, H, ((i * .7549) % 1) - .5, ((i * .5698) % 1) - .5, W, H); R.autoClear = true; R.setRenderTarget(A); R.setClearColor(e.fundo ?? 0, 1); R.render(e.cena, cam); R.autoClear = false; soma(S, { a: A.texture, k: 1 / SUB });
    }
    let de = S.texture; B.forEach(([x, y], i) => { if (i) borra(x, { a: de, d: new T.Vector2(.5 / x.width, 0) }); else claro(x, { a: de, l: e.limiar ?? .9 }); for (let j = 0; j < 2; j++) { borra(y, { a: x.texture, d: new T.Vector2(1 / x.width, 0) }); borra(x, { a: y.texture, d: new T.Vector2(0, 1 / x.height) }) } de = x.texture });
    final(null, { a: S.texture, b0: B[0][0].texture, b1: B[1][0].texture, b2: B[2][0].texture, b3: B[3][0].texture, br: e.brilho ?? .5, ex: e.exp ?? 1, ab: e.aberra ?? .008, vi: e.vinheta ?? .4, sat: e.sat ?? 1.1, con: e.contraste ?? .2, fl: e.flash || 0, t, nit: F.nitidez || 0, fr: e.sombras || new T.Color(.94, .97, 1.08), qu: e.luzes || new T.Color(1.04, 1.01, .95) });
    c.drawImage(R.domElement, 0, 0, W, H); F.tela?.(c, t, escreve, W, H);
    for (const q of CAP) if (real >= q.a && real < q.b) escreve(q.s, W / 2, H * .715, W * .092, q.d ? '#ffd60a' : '#fff', 1 - .16 * Math.exp(-(real - q.a) * 26) + (q.d ? .1 : 0));
    return tela.toDataURL('image/jpeg', .95);
  };
}

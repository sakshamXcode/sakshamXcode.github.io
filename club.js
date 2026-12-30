/* The club: a mirror ball comes down from the top of the window and throws red, green and blue light over the whole page.
   It sweeps and breathes with the beat but never flashes, so it is safe for people who react badly to strobes. */
window.CLUB = (() => {
  const c = document.getElementById('club'), gl = c.getContext('webgl', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: /manual/.test(location.search) }); if (!gl) return { draw() {}, fit() {} };
  const FS = `precision highp float;uniform vec2 R;uniform float T,B,A,D,X;uniform vec2 C;uniform vec3 C1,C2,C3;const float PI=3.14159265;
float hs(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}
vec3 rgb(float i){i=mod(floor(i+.5),3.);return i<.5?C1:i<1.5?C2:C3;}
vec3 lamp(float i){float s=smoothstep(.0,.45,fract(B*.5));return mix(rgb(i+floor(B*.5)),rgb(i+floor(B*.5)+1.),s);}
void main(){vec2 p=gl_FragCoord.xy/R.y;float asp=R.x/R.y,r=C.y;vec2 c=vec2(asp*.5,1.-mix(-r*1.3,C.x,D)),d=p-c;float l=length(d),an=atan(d.x,-d.y),pulse=.84+.16*exp(-3.5*fract(B));vec3 L=vec3(0.);
 for(int i=0;i<13;i++){float f=float(i),a=(f-6.)*.232+.20*sin(T*.8+f*1.7)+.11*sin(T*.47+f*2.9),w=.034+.012*sin(f*5.+T*.3),x=(an-a)/w,b=exp(-x*x)+.22*exp(-x*x*.09);L+=lamp(f)*b*(1.02/(1.+1.15*l));}
 L*=smoothstep(r*.8,r*1.9,l);
 vec2 q=vec2(an*6.2+T*.42,log(max(l,.03))*6.2-T*.16),id=floor(q),f=fract(q)-.5;float h=hs(id);vec3 dc=h>.8?vec3(1.,.95,.8):rgb(h*17.);
 L+=dc*smoothstep(.27,.10,length(f))*step(.42,h)*(.45+.55*sin(T*1.8+h*21.))*.75*smoothstep(r*1.2,r*3.2,l);
 vec2 g=vec2(p.x-X,p.y*2.6);L+=mix(lamp(1.),lamp(2.),.5+.5*sin(p.x*7.+T))*exp(-dot(g,g)*9.)*.75;
 L*=pulse;float al=clamp(.60+.16*length(p-vec2(asp*.5,.45))+.30*max(L.r,max(L.g,L.b)),0.,.92);vec3 col=min(L*.92,vec3(1.));
 float hal=exp(-max(l-r,0.)*15.);col+=vec3(.75,.80,1.)*hal*.34*pulse;
 if(abs(d.x)<.0024&&d.y>0.){col=vec3(.75);al=1.;}
 if(l<r){vec2 u=d/r;vec3 n=vec3(u,sqrt(max(0.,1.-dot(u,u))));float la=asin(clamp(n.y,-1.,1.)),bd=13.,li=floor((la/PI+.5)*bd),tl=((li+.5)/bd-.5)*PI,cn=floor(26.*cos(tl))+4.,lo=(atan(n.x,n.z)+T*.55)/(2.*PI)*cn,k=floor(lo);
  float t0=(k+.5)/cn*2.*PI-T*.55;vec3 tn=vec3(sin(t0)*cos(tl),sin(tl),cos(t0)*cos(tl)),rv=reflect(vec3(0.,0.,-1.),tn);float e=pow(.5+.5*sin(rv.x*8.+rv.y*5.+T*.6)*cos(rv.y*9.-T*.4),2.5);
  vec3 bc=mix(vec3(.42,.46,.56),rgb(hs(vec2(k,li))*9.),.45)*(.30+1.0*e)+vec3(1.)*pow(max(dot(tn,normalize(vec3(-.45,.55,.7))),0.),14.)*1.1+step(.93,hs(vec2(k,li+floor(T*1.5))))*.55;
  vec2 fr=vec2(fract(lo),fract((la/PI+.5)*bd));float gr=smoothstep(0.,.10,min(min(fr.x,1.-fr.x),min(fr.y,1.-fr.y)));bc*=mix(.18,1.,gr)*(.45+.55*n.z);float ed=smoothstep(r,r*.975,l);col=mix(col,bc,ed);al=mix(al,1.,ed);}
 float vis=max(A,step(l,r)*step(.01,D));if(l<r||(abs(d.x)<.0024&&d.y>0.))vis=smoothstep(0.,.05,D);
 al*=vis;gl_FragColor=vec4(min(col*vis,vec3(al)),al);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o };
  const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['R', 'T', 'B', 'A', 'D', 'X', 'C', 'C1', 'C2', 'C3']) U[n] = gl.getUniformLocation(P, n);
  const o = {
    a: 0, d: 0, t: 0, r: .066, y: .09, fit() {
      const slim = innerWidth < 1040, nav = document.querySelector('nav').getBoundingClientRect().bottom / innerHeight; o.r = slim ? .042 : .066; o.y = slim ? nav + .008 + o.r : .018 + o.r;   // on phones the ball hangs under the menu
      const k = Math.min(1, 1150 / Math.max(innerWidth, innerHeight)); c.width = Math.round(innerWidth * k); c.height = Math.round(innerHeight * k); gl.viewport(0, 0, c.width, c.height) },
    draw(dt, light, ball, beat, x, look) {                 // light and ball: where they should be, 0 to 1
      o.a += (light - o.a) * (1 - Math.exp(-dt * (light > o.a ? 9 : 1.6))); o.d += (ball - o.d) * (1 - Math.exp(-dt * 2.6)); o.t += dt * look.v; const on = o.a > .012 || o.d > .012; c.hidden = !on; if (!on) return;
      gl.uniform2f(U.R, c.width, c.height); gl.uniform1f(U.T, o.t); gl.uniform1f(U.B, beat); gl.uniform1f(U.A, o.a); gl.uniform1f(U.D, o.d); gl.uniform1f(U.X, x / innerHeight); gl.uniform2f(U.C, o.y, o.r); look.c.forEach((k, i) => { const f = o.k ??= look.c.map(c => c.slice()); for (let j = 0; j < 3; j++) f[i][j] += (k[j] - f[i][j]) * (1 - Math.exp(-dt * 4)); gl.uniform3f(U['C' + (i + 1)], ...f[i].map(v => Math.pow(v / 255, 1.35))) }); gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
  }; return o
})();

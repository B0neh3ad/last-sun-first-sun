/* 명소의 조형물과 건축물. 위치는 OpenStreetMap의 실제 좌표와 외곽선, 크기는 공개된 수치를 따른다. */
{
const T=THREE,h=v=>[0,2,4].map(i=>parseInt(v.slice(i,i+2),16)/255),V3=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
const box=(x,y,z)=>new T.BoxGeometry(x,y,z),cyl=(a,b,H,n=16)=>new T.CylinderGeometry(a,b,H,n),ball=(r,a=16,b=12)=>new T.SphereGeometry(r,a,b);
// 물체 하나: 지도 좌표에 놓고 방위각만큼 돌린다(0도면 +x가 동쪽, -z가 북쪽)
const put=(k,b,lat,lon,y,az=0,s=1)=>{const m=b.mesh(),[x,z]=k.at(lat,lon);m.position.set(x,y===null?k.ground(x,z):y,z);m.rotation.y=-az*PI/180;m.scale.setScalar(s);k.g.add(m);return m};
// 굵기가 변하는 관
const limb=(pts,rad,n=22,m=12,flat=1)=>{const c=new T.CatmullRomCurve3(pts.map(p=>V3(...p))),F=c.computeFrenetFrames(n,false),p=[],R=t=>{const u=t*(rad.length-1),i=Math.min(rad.length-2,u|0);return rad[i]+(rad[i+1]-rad[i])*(u-i)};
  const ring=i=>{const t=i/n,o=c.getPointAt(t),r=R(t)*(i===n?.35:i===n-1?.8:1),q=[];for(let j=0;j<=m;j++){const a=j/m*2*PI,x=Math.cos(a)*r,z=Math.sin(a)*r*flat;q.push([o.x+x,o.y+(F.tangents[i].y>.8?0:0)+0,o.z+z].map((v,k)=>k===1?o.y-(F.tangents[i].x*x+F.tangents[i].z*z)/Math.max(.35,Math.abs(F.tangents[i].y)):v))}return q};
  let A=ring(0);for(let i=1;i<=n;i++){const B=ring(i);for(let j=0;j<m;j++)p.push(...A[j],...A[j+1],...B[j+1],...A[j],...B[j+1],...B[j]);A=B}
  const e=c.getPointAt(1);for(let j=0;j<m;j++)p.push(...A[j],...A[j+1],e.x,e.y+R(1)*.3,e.z);
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));return g};
// 처마가 들린 기와지붕. 변 수 n, 반지름 r(처마 끝), 높이 H, 납작한 비율 sx, 용마루 길이 비율 ridge
const roof=(b,n,r,y,H,sx=1,ridge=0,M=null,tile='4a4c50')=>{const K=9,J=12,P=[],off=n===4?PI/4:0,pt=(s,u,v)=>{const a=s/n*2*PI+off,c=(s+1)/n*2*PI+off,e=[Math.cos(a)*(1-u)+Math.cos(c)*u,Math.sin(a)*(1-u)+Math.sin(c)*u],k=1-v,lift=Math.pow(Math.abs(u-.5)*2,2.6)*.11*H*Math.pow(k,3)*2.2,rr=r*(k+.03*v);
    let x=e[0]*rr*sx,z=e[1]*rr;if(ridge)x=x*(1-v)+Math.sign(e[0])*Math.min(Math.abs(e[0])*1.42,1)*ridge*r*sx*v;return[x,y+H*(1-Math.pow(k,.62))*1+lift,z]};
  for(let s=0;s<n;s++)for(let i=0;i<J;i++)for(let j=0;j<K;j++){const a=pt(s,i/J,j/K),c=pt(s,(i+1)/J,j/K),d=pt(s,(i+1)/J,(j+1)/K),e=pt(s,i/J,(j+1)/K);P.push(...a,...c,...d,...a,...d,...e)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));let q=0;const t=h(tile);b.add(g,(Y,X,Z)=>{const w=.82+.3*((q++>>1)%2);return t.map(v=>v*w)},M);
  // 처마 밑 단청
  const u=new T.CylinderGeometry(r*.74,r*.93,H*.1,n);if(n===4)u.rotateY(PI/4);else u.rotateY(PI/2);const mm=new T.Matrix4().makeScale(sx,1,1);u.applyMatrix4(mm).translate(0,y-H*.02,0);b.add(u,h('3f7a68'),M);
  if(ridge){b.add(box(r*sx*ridge*2.1,H*.13,.32).translate(0,y+H*1.02,0),h('5b5d60'),M)}else b.add(new T.ConeGeometry(.28,1,8).translate(0,y+H+.35,0),h('6b6d70'),M)};
// 한옥 한 채: 길이 L(x), 폭 W(z), 벽 높이 w
const hall=(b,L,W,w,H,open=0)=>{b.add(box(L+2,.7,W+2).translate(0,.35,0),h('a9a298'));const n=Math.max(3,Math.round(L/2.8));
  for(let i=0;i<=n;i++)for(const z of[-W/2,W/2])b.add(cyl(.2,.22,w,10).translate(-L/2+i*L/n,.7+w/2,z),h('8c3a2c'));for(const x of[-L/2,L/2])b.add(cyl(.2,.22,w,10).translate(x,.7+w/2,0),h('8c3a2c'));
  if(!open){b.add(box(L-.3,w,W-.3).translate(0,.7+w/2,0),h('cdbf9d'));for(let i=0;i<n;i++)for(const z of[-W/2,W/2]){b.add(box(L/n*.72,w*.74,.12).translate(-L/2+(i+.5)*L/n,.7+w*.4,z),h('3f6d5a'));b.add(box(L/n*.6,w*.42,.16).translate(-L/2+(i+.5)*L/n,.7+w*.5,z),h('e8dcc0'))}}
  b.add(box(L+.5,.45,W+.5).translate(0,.7+w,0),h('2f6b5e'));b.add(box(L+.9,.22,W+.9).translate(0,.7+w+.33,0),h('a8452f'));
  roof(b,4,(W/2+1.5)*1.414,.7+w+.5,H,(L/2+1.6)/(W/2+1.5),.62)};
const lights=(k,list)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(list.flatMap(l=>l.slice(0,3)),3));g.setAttribute('s',new T.Float32BufferAttribute(list.map(l=>l[3]),1));
  const m=new T.Points(g,k.mat(`attribute float s;uniform float px;void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(150.,s*px*900./-q.z);}`,`void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,.82,.55,(pow(max(1.-r,0.),3.)*.7+smoothstep(.16,.1,r))*night);}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.frustumCulled=false;k.g.add(m)};
const post=(k,b,x,z,H=5)=>{const y=k.ground(x,z);b.add(cyl(.06,.1,H,7),h('54585c'),k.M(x,y+H/2,z));b.add(ball(.26,8,6),h('f3ead4'),k.M(x,y+H,z));return[x,y+H,z,1.5]};
const light=(b,H,r,n,trim='d9d4ca')=>{const w=h('f6f3ec');b.add(cyl(r*1.5,r*1.6,1.1,n).translate(0,.55,0),h('b9b2a6'));b.add(cyl(r*.68,r,H*.78,n).translate(0,H*.39+.6,0),w);b.add(cyl(r*1.02,r*.8,.6,n).translate(0,H*.78+.7,0),h(trim));
  for(let i=0;i<n;i++){const a=i/n*2*PI;b.add(cyl(.04,.04,1,5).translate(Math.cos(a)*r*.98,H*.78+1.4,Math.sin(a)*r*.98),w)}b.add(new T.TorusGeometry(r*.98,.05,5,n*3).rotateX(PI/2).translate(0,H*.78+1.9,0),w);
  b.add(cyl(r*.55,r*.55,H*.12,12).translate(0,H*.84+1,0),h('bcd3d8'));for(let i=0;i<8;i++){const a=i/8*2*PI;b.add(box(.09,H*.12,.09).translate(Math.cos(a)*r*.56,H*.84+1,Math.sin(a)*r*.56),w)}
  for(const q of[.25,.5])b.add(box(.7,1.1,r*2.02*(1-q*.25)).translate(0,H*q,0),h('77848a'))};
// 촛대처럼 선 바위: 층리가 보이는 거친 기둥
const stack=(k,H,r0,r1,seed,bend=0)=>{const n=26,m=18,p=[],f=(i,j)=>{const t=i/n,a=j/m*2*PI,r=(r0+(r1-r0)*Math.pow(t,.8))*(.74+.55*k.n2(Math.cos(a)*1.4+seed,Math.sin(a)*1.4+t*4+seed))*(1+.16*Math.sin(Math.floor(t*11+k.n2(seed,j*.3)*2)*2.4))*(t>.93?(1-t)/.07*.75+.25:1);return[Math.cos(a)*r+bend*t*t,t*H,Math.sin(a)*r*.85]};
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=f(i,j),b=f(i,(j+1)%m),c=f(i+1,(j+1)%m),d=f(i+1,j);p.push(...a,...c,...b,...a,...d,...c)}const top=[bend,H,0];for(let j=0;j<m;j++)p.push(...f(n,j),...top,...f(n,(j+1)%m));
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));return g};
const stone=(k,c)=>(y,x,z)=>h(c).map(v=>v*(.62+.62*k.n2(x*1.9+7,y*2.6+z)));

const hand=(k,H,flip,patina=1)=>{const b=k.batch(),s=H/8.5,f=flip?-1:1,tint=(y,x,z)=>{const t=Math.min(1,Math.max(0,(y/s-6.6)/1.7)),n=.78+.4*k.n2(x*2.2+3,y*1.3+z*2),a=h('4f7a6c'),c=h('b9a765');return a.map((v,i)=>(v+(c[i]-v)*t*.85)*n)};
  const A=(p,r,fl=1)=>b.add(limb(p.map(q=>[q[0]*f*s,q[1]*s,q[2]*s]),r.map(q=>q*s),24,16,fl),tint);
  A([[0,-1.5,0],[0,1.2,0],[.02,3,0],[.05,4.3,0]],[1.02,.98,.88,.92,1.0],.8);                    // 팔뚝
  A([[.02,3.5,0],[.05,4.6,.05],[.05,5.5,.08],[0,6.25,.05]],[.9,1.28,1.42,1.38,1.2],.5);        // 손바닥
  for(const[x,y,H2,l,r]of[[-1.08,5.7,2.05,-.62,.27],[-.38,6.0,2.5,-.22,.3],[.36,6.0,2.45,.2,.3],[1.02,5.75,2.1,.58,.28]]) // 네 손가락: 조금 안으로 굽는다
    A([[x*.92,y-.7,.05],[x+l*.3,y+H2*.35,-.06],[x+l*.62,y+H2*.68,.12],[x+l*.7,y+H2,.42]],[r*1.08,r,r*1.02,r*.88,r*.66]);
  A([[1.0,4.2,.05],[1.85,4.85,.12],[2.4,5.6,.22],[2.45,6.6,.42]],[.6,.55,.42,.36,.25]);       // 엄지
  return b};

const build={
 homi(k){const {at,ground,g,M}=k;
  put(k,hand(k,8.5,false),36.07675,129.57006,-.2,118+180);                                   // 바다의 오른손
  put(k,hand(k,5.5,true),36.07677,129.56872,null,118);                                       // 광장의 왼손
  {const b=k.batch();light(b,26.4,3.4,8);put(k,b,36.077334,129.569173,null)}                    // 호미곶등대(1908)
  // 바다 위 전망대: 두 개의 둥근 데크를 다리로 잇는다
  {const b=k.batch(),w=h('8a5f45'),P=[[36.07742,129.56985],[36.07744,129.5703],[36.07734,129.57057]].map(q=>at(...q)),y=4.6;
   for(let i=0;i<2;i++){const[a,c]=P[i],[d,e]=P[i+1],L=Math.hypot(d-a,e-c),r=-Math.atan2(e-c,d-a);b.add(box(L,.35,3),w,M((a+d)/2,y,(c+e)/2,1,1,1,r));for(const o of[-1.45,1.45])b.add(box(L,.08,.08).translate(0,1.1,o),w,M((a+d)/2,y,(c+e)/2,1,1,1,r));
     for(let t=.1;t<1;t+=.2)b.add(cyl(.28,.32,8),h('8f8a82'),M(a+(d-a)*t,y-4,c+(e-c)*t))}
   for(const[i,R]of[[1,4.6],[2,7.2]]){b.add(cyl(R,R,.4,28),w,M(P[i][0],y,P[i][1]));b.add(new T.TorusGeometry(R,.06,5,40).rotateX(PI/2),w,M(P[i][0],y+1.2,P[i][1]));for(let q=0;q<24;q++){const a=q/24*2*PI;b.add(cyl(.05,.05,1.2,5),w,M(P[i][0]+Math.cos(a)*R,y+.6,P[i][1]+Math.sin(a)*R))}for(let q=0;q<6;q++){const a=q/6*2*PI;b.add(cyl(.3,.34,9),h('8f8a82'),M(P[i][0]+Math.cos(a)*R*.75,y-4.4,P[i][1]+Math.sin(a)*R*.75))}}
   // 물가 난간과 가로등
   const L=[];for(let i=-6;i<=7;i++)L.push(post(k,b,14,i*16,5.5));g.add(b.mesh());lights(k,L)}
  gullsOn(k,36.07675,129.57006,8.2)},
 ganjeol(k){const {at,ground,g,M}=k;
  {const b=k.batch();light(b,17,2.5,8);roof(b,10,2.6,15.6,1.7,1,0,null,'7d8f86');put(k,b,35.3593,129.36076,null)}
  {const b=k.batch(),c=h('2f5a4c'),d=h('24463c'); // 소망우체통: 높이 5m, 폭 2.4m
   b.add(box(3,.35,2.8).translate(0,.17,0),h('a49c90'));b.add(box(2.2,.5,2).translate(0,.6,0),d);b.add(box(2,3.1,1.8).translate(0,2.3,0),c);b.add(box(2.4,.28,2.2).translate(0,3.95,0),d);b.add(cyl(1,1,2,24,1).rotateX(PI/2).scale(1,.75,1).translate(0,4.1,0),c);
   for(const q of[-1,1]){b.add(box(1.1,.2,.1).translate(0,3.3,q*.92),h('10201b'));b.add(box(1.3,.9,.08).translate(0,2.3,q*.92),h('d8c58a'));b.add(box(.9,1.1,.06).translate(0,1.2,q*.92),d)}
   put(k,b,...k.mail,null,-28)}
  {const b=k.batch();stoneTower(b);put(k,b,35.35905,129.36135,null)}
  {const b=k.batch(),L=[];for(let i=-5;i<=6;i++){const[x,z]=at(35.3590+i*.00019,129.36135+Math.abs(i)*-.00002);L.push(post(k,b,x,z,4.5))}g.add(b.mesh());lights(k,L)}},
 haeundae(k){const L=[],b=k.batch();for(let i=-14;i<=14;i++){const a=k.at(35.15895+(i>0?i*.00006:i*.00004*Math.abs(i)*.35),129.1612+i*.00042);if(Math.hypot(...a)>6)L.push(post(k,b,a[0],a[1],7))}k.g.add(b.mesh());lights(k,L);
  for(const[x,z,s,r]of[[420,300,2.2,.4],[900,620,2.6,2.2],[260,900,2.4,1]]){const m=k.boat(x,z,s,r);m.position.y=.3;k.g.add(m)}},
 hyangil(k){const {at,ground,g,M}=k,y=k.D.g;
  {const b=k.batch();hall(b,14,8,3.6,3.2);put(k,b,34.591597,127.803809,null,158-90)}
  {const b=k.batch();hall(b,11.5,7,3.2,2.8);put(k,b,34.591343,127.804003,null,14-90)}
  {const b=k.batch();b.add(box(6.4,.6,6).translate(0,.3,0),h('a49c90'));for(const x of[-2.3,2.3])for(const z of[-2.1,2.1])b.add(cyl(.2,.22,3.3,10).translate(x,2.2,z),h('8c3a2c'));b.add(cyl(.95,1.1,1.9,20).translate(0,2.3,0),h('5d6a55'));b.add(box(5.4,.4,5).translate(0,3.9,0),h('2f6b5e'));roof(b,4,4.9,4.1,2.4,1.06,.45);put(k,b,34.591556,127.803967,null,106)}
  // 바다 쪽 돌난간과 작은 돌거북
  {const b=k.batch(),s=h('b5aea2');for(let i=-9;i<=9;i++){const a=(100+i*8)*PI/180,r=6.4,x=Math.sin(a)*r,z=-Math.cos(a)*r,q=(104+i*8)*PI/180;b.add(box(.26,1.15,.26),s,M(x,y+.5,z));if(i<9)b.add(box(.92,.16,.2),s,M(Math.sin(q)*r,y+.95,-Math.cos(q)*r,1,1,1,-(q)));if(i<9)b.add(box(.92,.5,.1),s,M(Math.sin(q)*r,y+.35,-Math.cos(q)*r,1,1,1,-q));
     if(i%2===0){b.add(ball(.2,10,7),h('8f897e'),M(x,y+1.17,z,1,.6,1.25,-a));b.add(ball(.08,7,5),h('8f897e'),M(x*1.045,y+1.2,z*1.045))}}
   b.add(cyl(7,7.5,1.6,40),h('9d968b'),M(0,y-.85,0));g.add(b.mesh())}},
 seongsan(k){const {g,M,n2}=k,b=k.batch(); // 광치기해변의 검은 용암 너럭바위와 초록 이끼
  for(let i=0;i<120;i++){const u=k.rnd(),v=k.rnd(),a=(48+u*88)*PI/180,r=16+v*v*150,x=Math.sin(a)*r,z=-Math.cos(a)*r,y=k.ground(x,z);if(y>.7||y<-3)continue;const s=1+k.rnd()*2.6,G=new T.IcosahedronGeometry(1,2),p=G.attributes.position;for(let j=0;j<p.count;j++){const q=.7+.6*n2(p.getX(j)*2+i,p.getZ(j)*2);p.setXYZ(j,p.getX(j)*q,Math.min(.42,p.getY(j)*q),p.getZ(j)*q)}
    b.add(G,(Y,X,Z)=>Y>.2&&n2(X*1.1+i,Z*1.1)>.5?h('4d6233').map(t=>t*(.9+.15*k.rnd())):h('423d39').map(t=>t*(.92+.14*k.rnd())),M(x,-.02,z,s,.75,s*(.6+.5*k.rnd()),k.rnd()*6))}
  g.add(b.mesh())},
 chuam(k){const {g,at,M,ground}=k,c='9a8f80',[X,Z]=at(37.47941,129.16052),b=k.batch(),C=stone(k,c);
  // 촛대바위와 둘레의 돌기둥
  b.add(stack(k,11,1.2,.5,3,.3),C,M(X,.6,Z));
  for(const[x,z,H,r,q,s]of[[-3.4,1.2,4.6,1.5,.5,8],[3.1,-1.6,5.2,1.6,.5,12],[-1.6,-3.6,3.4,1.7,.6,17],[5.6,2.2,3,1.9,.7,21],[-6.4,-1.4,3.8,1.8,.6,25],[1.8,3.6,2.6,1.6,.7,31],[-9.5,2.6,5.4,2.2,.9,35],[9.2,-1,2.2,2.2,1,39]])b.add(stack(k,H+1.5,r,q,s,.2),C,M(X+x,-.6,Z+z));
  for(let i=0;i<16;i++){const a=k.rnd()*6.28,r=3+k.rnd()*13;b.add(stack(k,1.5+k.rnd()*2.4,1.4+k.rnd()*1.6,.7,50+i,0),C,M(X+Math.cos(a)*r,-.8,Z+Math.sin(a)*r*.7))}
  // 형제바위
  const[A,B]=at(37.47875,129.16118);for(const[x,z,H,r,q,s]of[[-6,5,8.5,4.4,1.7,61],[5,-4,10.5,4.8,1.9,66],[13,-12,5,3.6,1.6,71],[-14,11,4,3.6,1.8,76],[0,1,3.4,5,3,81]])b.add(stack(k,H,r,q,s,.4),C,M(A+x,-.6,B+z));
  g.add(b.mesh());
  {const q=k.batch();hall(q,8.6,6,2.9,2.6);put(k,q,37.479,129.159,null,10)}                       // 해암정
  // 출렁다리(72m)
  {const q=k.batch(),[a,z]=at(37.48022,129.15858),[c,d]=at(37.47976,129.15905),L=Math.hypot(c-a,d-z),r=-Math.atan2(d-z,c-a);for(let i=0;i<=36;i++){const t=i/36,y=13-Math.sin(t*PI)*2.2,x=a+(c-a)*t,w=z+(d-z)*t;q.add(box(L/36,.18,2.5),h('8b8f92'),M(x,y,w,1,1,1,r));q.add(box(L/36,.1,.1).translate(0,1.3,1.2),h('c9ced0'),M(x,y,w,1,1,1,r));q.add(box(L/36,.1,.1).translate(0,1.3,-1.2),h('c9ced0'),M(x,y,w,1,1,1,r));}g.add(q.mesh())}},
 jeongdong(k){const {g,M,at,ground}=k;
  {const b=k.batch(),w=h('f3f1ec'),u=h('2e5f9a'),sh=new T.Shape,W=27; // 썬크루즈: 언덕 위의 배
   sh.moveTo(-74,16);sh.lineTo(-71,3);sh.quadraticCurveTo(-68,0,-60,0);sh.lineTo(52,0);sh.quadraticCurveTo(70,4,86,19);sh.lineTo(40,16);sh.lineTo(-74,16);
   const H=new T.ExtrudeGeometry(sh,{depth:W,bevelEnabled:false,curveSegments:10}).translate(0,0,-W/2),p=H.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);if(x>30)p.setZ(i,p.getZ(i)*Math.max(.04,1-Math.pow((x-30)/58,1.8)))}
   b.add(H,y=>y<3.2?h('b23a2e'):y>13?u:w);
   for(let i=0;i<8;i++){const L=112-i*5.2-(i>5?16:0),x=-14-i*.9;b.add(box(L,2.5,W-1.5-i*.9).translate(x,17.4+i*3,0),w);b.add(box(L+1.5,.5,W-.4-i*.9).translate(x,18.9+i*3,0),h('dcd9d2'));b.add(box(L-3,1.3,W-1.3-i*.9).translate(x,17.5+i*3,0),h('5b7284'))}
   b.add(cyl(3.6,4.4,9,16).scale(1.35,1,1).translate(-34,44,0),h('d9553a'));b.add(cyl(3.7,3.7,1.6,16).scale(1.35,1,1).translate(-34,47,0),w);b.add(cyl(.3,.5,13,8).translate(24,47,0),w);b.add(box(9,3,20).translate(28,40,0),w);b.add(box(9.2,1.4,20.2).translate(28,40.4,0),h('3f5566'));
   const m=put(k,b,37.683438,129.043893,null,52-90);m.position.y=Math.max(ground(m.position.x,m.position.z),50)-3}
  {const b=k.batch(),w=h('f3f1ec');for(let i=0;i<7;i++)b.add(box(150-i*7,2.8,30-i*2).translate(0,2+i*3.1,0),i%2?h('e4e0d6'):w);const m=put(k,b,37.684264,129.04245,null,130-90);m.position.y-=1}
  // 바닷가 철길: 선로와 침목, 난간
  {const b=k.batch(),P=[[37.6934,129.0312],[37.6918,129.0327],[37.6905,129.03415],[37.6893,129.0353],[37.6882,129.03622],[37.6872,129.0371]].map(q=>at(...q)),c=new T.CatmullRomCurve3(P.map(q=>V3(q[0],0,q[1]))),n=300;for(let i=0;i<n;i++){const a=c.getPointAt(i/n),d=c.getPointAt((i+1)/n),L=a.distanceTo(d),r=-Math.atan2(d.z-a.z,d.x-a.x),y=Math.max(ground(a.x,a.z),1.2)+.25;
    b.add(box(.3,.16,2.5),h('8f8a82'),M(a.x,y,a.z,1,1,1,r));if(i%1===0)for(const o of[-.72,.72])b.add(box(L+.05,.16,.08).translate(0,.16,o),h('6d5a4c'),M((a.x+d.x)/2,y,(a.z+d.z)/2,1,1,1,r));if(i%3===0)b.add(cyl(.06,.06,1.1,5).translate(0,.5,2.8),h('d6cfc2'),M(a.x,y,a.z,1,1,1,r))}g.add(b.mesh())}},
 naksan(k){const {g,M,at,ground}=k;
  const[x,z]=at(38.12538,128.630786),y=ground(x,z);
  {const b=k.batch(),R=3.6,w=h('8c3a2c'); // 의상대: 여섯 기둥 정자
   b.add(cyl(R+1.1,R+1.4,1.5,6).rotateY(PI/2).translate(0,.1,0),h('a49c90'));for(let i=0;i<6;i++){const a=i/6*2*PI,X=Math.cos(a)*R,Z=Math.sin(a)*R,A=(i+.5)/6*2*PI,q=R*.866;b.add(cyl(.2,.23,3.5,10).translate(X,2.5,Z),w);b.add(new T.Mesh().geometry.copy(box(R*.95,.12,.1)).rotateY(-A+PI/2).translate(Math.cos(A)*q,1.75,Math.sin(A)*q),h('9c4634'));b.add(box(R*.95,.4,.2).rotateY(-A+PI/2).translate(Math.cos(A)*q,4.05,Math.sin(A)*q),h('2f6b5e'))}
   roof(b,6,R+1.75,4.3,2.7);put(k,b,38.12538,128.630786,y,149)}
  {const b=k.batch();hall(b,8.2,6.2,3,2.6);put(k,b,38.126023,128.630032,null,61)}
  // 의상대를 둘러싼 노송
  for(const[a,b,s,l]of[[-7,-2.5,2.0,-.7],[7.5,-1,1.75,.8],[-10,5,1.6,-.4],[9.5,5.5,1.9,.6],[3,8,1.5,.4]])pine(k,x+a,Math.max(ground(x+a,z+b),y-3),z+b,s,l);
  // 해수관음상(16m)
  {const b=k.batch(),w=h('dcd8ce');b.add(cyl(4.6,5.2,2.6,8).translate(0,1.3,0),h('b9b3a7'));b.add(cyl(3.6,2.7,1.6,18).translate(0,3.4,0),w);b.add(limb([[0,4,0],[.1,8,0],[0,12,0],[0,15.2,0]],[2.1,1.75,1.7,1.65,.7],24,18,.72),w);b.add(ball(1.15,16,12).translate(0,16.6,0),w);b.add(cyl(.75,1.05,1.3,12).translate(0,18,0),w);b.add(limb([[1.4,13.2,.2],[1.9,11.6,.9],[.7,11.9,1.6],[.2,12.9,1.6]],[.6,.55,.45,.3],14,10),w);put(k,b,38.12669,128.62846,null,90)}},
 waemok(k){const {g,M,at}=k;
  {const b=k.batch(),c=(y,x,z)=>h('b9c3ca').map(v=>v*(.75+.45*k.n2(y*.9,x+z))); // 새빛왜목: 왜가리의 날갯짓, 30m
   const blade=(P,R,f)=>b.add(limb(P,R,34,10,f),c);b.add(cyl(5,6,1.6,28).translate(0,.2,0),h('9ba1a4'));
   blade([[-3,.5,0],[-1.6,8,0],[2.2,16,0],[1,23,0],[4.4,30,0]],[1.5,1.7,1.2,.6,.12],.35);blade([[2.6,.5,.6],[4.8,7,.6],[1.8,14,.3],[-3.6,19.5,0],[-8.4,24.5,0]],[1.3,1.6,1.3,.7,.1],.35);blade([[0,.5,-.8],[-3.6,6,-.8],[-5.6,11.5,-.6],[-10.5,15.5,-.4]],[1.1,1.3,.8,.1],.35);
   put(k,b,...k.heron,-.3,28)}
  for(const[a,b,s,r]of[[37.0469,126.5296,1.5,.7],[37.0472,126.5301,1.7,2.1],[37.0455,126.5305,1.4,1.3],[37.0448,126.5318,1.6,.2],[37.0463,126.5325,1.8,2.7],[37.0440,126.5302,1.3,1.9]]){const[x,z]=at(a,b),m=k.boat(x,z,s,r);m.position.y=.25;g.add(m)}},
 dokdo(k){const {g,M,at,ground}=k,b=k.batch(),C=stone(k,'94826c');
  const rock=(la,lo,H,r,q,s,bd=0)=>{const[x,z]=at(la,lo);b.add(stack(k,H+2,r,q,s,bd),C,M(x,-2,z))};
  // 삼형제굴바위(약 44m), 촛대바위, 닭바위, 미역바위, 숫돌바위, 부채바위, 보찰바위
  rock(37.24249,131.86738,44,17,7,3,2);rock(37.24236,131.86722,24,9,5,7,-2);rock(37.2426,131.86757,28,10,5,11,2);
  rock(37.24112,131.86729,19,5,2,15,1);rock(37.24121,131.86693,13,9,5,19);rock(37.24135,131.86867,17,11,6,23);rock(37.23925,131.86788,12,5,3,27);rock(37.23873,131.86792,22,8,4,31,2);rock(37.23893,131.8625,14,12,6,36);
  g.add(b.mesh());
  {const q=k.batch();light(q,15,2.2,10);const m=put(k,q,37.239305,131.869792,null);k.lampAt=[m.position.x,m.position.y+14,m.position.z,8]}
  {const q=k.batch(),[x,z]=at(37.23921,131.86747);q.add(box(80,2.4,17),h('a8a49b'),M(x,.9,z,1,1,1,-.35*PI));g.add(q.mesh())} // 동도 접안장
  // 여객선 갑판 난간: 배에서 바라본다
  {const q=k.batch(),w=h('eceae4');q.add(box(9,.25,9),h('7f8a86'),M(0,3.2,0));for(let i=0;i<4;i++)for(const y of[3.8,4.25,4.62])q.add(box(9,.05,.05).translate(0,0,-4.4),w,M(0,y,0,1,1,1,i*PI/2));for(let i=0;i<=8;i++)for(let j=0;j<4;j++)q.add(box(.06,1.3,.06).translate(-4.4+i*1.1,0,-4.4),w,M(0,3.95,0,1,1,1,j*PI/2));g.add(q.mesh())}
  lights(k,[k.lampAt])}
};
function gullsOn(k,lat,lon,y){const b=k.batch(),w=h('f4f2ee');for(const[x,z,q]of[[-.95,.2,-.3],[.42,.35,.35],[1.3,.3,-.15]]){b.add(ball(.17,9,7).scale(1.6,1,1).translate(x,y+q+.2,z),w);b.add(ball(.09,7,5).translate(x+.25,y+q+.42,z),w)}put(k,b,lat,lon,0,118+180)}
function stoneTower(b){const s=h('c9b48c');for(let i=0;i<6;i++)b.add(box(2.6-i*.16,1.1,2.6-i*.16).translate(0,.55+i*1.1,0),s.map(v=>v*(.9+.12*(i%2))));b.add(box(1.9,2.4,.12).translate(0,3,1.2),h('e6dcc4'));b.add(box(.36,2.4,.36).translate(0,7.8,0),s);b.add(box(1.5,.34,.34).translate(0,8.2,0),s)}
function pine(k,x,y,z,s,l){const b=k.batch(),c=new T.CatmullRomCurve3([[0,-.6,0],[l*.9,1.5,.1],[l*.3,3,0],[l*1.4,4.8,.1]].map(q=>V3(...q)));b.add(new T.TubeGeometry(c,14,.17,8),h('7a4f3c'));
  for(const[X,Y,Z,R]of[[1.5,3.2,.3,1.1],[-1.3,3.7,-.4,1.0],[.5,4.3,1.1,1.0],[.2,4.5,-1.2,1.0],[l*1.4,5.2,0,1.3],[l*2.2,4.5,.4,.9]]){for(let q=0;q<7;q++){const G=new T.IcosahedronGeometry(R*(.34+.25*k.rnd()),1);b.add(G,Y2=>h('35523a').map(v=>v*(.7+.6*k.rnd())),k.M(X+(k.rnd()-.5)*R*1.7,Y+(k.rnd()-.5)*.35,Z+(k.rnd()-.5)*R*1.7,1,.5,1))}
    const L=Math.hypot(X-l*.5,Z,.9);b.add(cyl(.04,.08,L,5),h('7a4f3c'),new T.Matrix4().lookAt(V3(X,Y,Z),V3(l*.5,Y-.9,0),V3(0,1,0)).multiply(new T.Matrix4().makeRotationX(PI/2)).setPosition((X+l*.5)/2,Y-.45,Z/2))}
  const m=b.mesh();m.position.set(x,y,z);m.scale.setScalar(s);k.g.add(m)}
self.LANDMARKS={build,pave:['homi'],mail:[35.35895,129.36105],heron:[37.0454,126.5287],
 rock:{seongsan:'4a4541',homi:'6e665c',chuam:'9a8f80',naksan:'94877a',dokdo:'8c7a66',ganjeol:'7d7166'},
 tall:{hyangil:.8,naksan:.9},
 skip:{homi:[[36.077334,129.569173,4]],naksan:[[38.12538,128.630786,5],[38.126023,128.630032,6]],hyangil:[[34.591597,127.803809,8],[34.591343,127.804003,7],[34.591556,127.803967,5]],jeongdong:[[37.683438,129.043893,45],[37.684264,129.04245,45]],ganjeol:[[35.3593,129.36076,5]],dokdo:[[37.239305,131.869792,9]],chuam:[]},
 clear:{naksan:[[38.12565,128.63045,34],[38.12538,128.630786,16],[38.1259,128.6302,12]],hyangil:[[34.59152,127.80425,24],[34.5914,127.8046,34],[34.59155,127.80385,14]],chuam:[[37.47953,129.16009,22],[37.47943,129.1604,30],[37.4792,129.1606,30]],ganjeol:[[35.3591,129.361,45]],homi:[[36.07677,129.5697,26],[36.0769,129.5695,14]],jeongdong:[]}};
}

/* 해돋이 명소: 실제 표고(Copernicus DEM), 해안선과 건물(Overture Maps, OpenStreetMap), 땅 색(Sentinel-2)으로 만든 지형 위에 조형물을 실제 좌표에 세운다.
   좌표는 보는 사람이 원점, 동쪽 +x, 북쪽 -z, 높이는 해발(m). */
const PLACE_DATA={};
function PLACE(key,d){PLACE_DATA[key]=d}
function loadPlace(key){return PLACE_DATA[key]?Promise.resolve(PLACE_DATA[key]):new Promise((ok,no)=>{const s=document.createElement('script');s.src='places/'+key+'.js';s.onload=()=>PLACE_DATA[key]?ok(PLACE_DATA[key]):no();s.onerror=()=>{s.remove();no()};document.head.append(s)})}
function makePlace(T,key,D,kit){
  const {mat,batch,M,rnd,n2,hex,solid}=kit,g=new T.Group,small=matchMedia('(pointer:coarse)').matches,RAD=Math.PI/180;
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),i16=s=>new Int16Array(bytes(s).buffer);
  const at=(lat,lon)=>[(lon-D.lon)*111320*Math.cos(D.lat*RAD),-(lat-D.lat)*110950];
  const fogs=`vec3 air(vec3 c,vec3 v,float D){return mix(c,skyAt(normalize(vec3(v.x,.02,v.z))),(1.-exp(-D*.000075))*.93);}`;
  const lamp=`vec3 light(vec3 n){float e=east(n);vec3 a=mix(mix(W1,E1,e),mix(W0,E0,e),.35);a=mix(a,vec3(dot(a,vec3(.33))),.6)*vec3(1.03,1.,1.02);return a*(.46+.34*max(n.y,0.))+cW*max(dot(n,normalize(sW+vec3(0.,.1,0.))),0.)*lit.x*.95+cE*max(dot(n,normalize(sE+vec3(0.,.1,0.))),0.)*lit.y*.95+.03+fl*.15;}`;
  // 땅
  const na=D.na,nr=D.r.length,hb=bytes(D.h),cb=bytes(D.c),N=na*nr,H=new Float32Array(N);
  for(let i=0,p=0;i<nr;i++){let v=0;for(let j=0;j<na;j++,p++){let q=hb[p]|hb[p+N]<<8;if(q>32767)q-=65536;v+=q;H[p]=v/(D.r[i]<500?100:20)}}
  const ground=(x,z)=>{const r=Math.hypot(x,z);if(r<D.r[0])return H[0];let i=1;while(i<nr-1&&D.r[i]<r)i++;const f=(r-D.r[i-1])/(D.r[i]-D.r[i-1]),a=((Math.atan2(x,-z)/6.283185*na)%na+na)%na,j=a|0,k=(j+1)%na,u=a-j,q=(I)=>H[I*na+j]*(1-u)+H[I*na+k]*u;return q(i-1)*(1-f)+q(i)*f};
  {const p=new Float32Array((N+1)*3),c=new Float32Array((N+1)*3),ix=[];
   for(let i=0,q=0;i<nr;i++)for(let j=0;j<na;j++,q++){const a=j/na*6.283185;p[q*3]=Math.sin(a)*D.r[i];p[q*3+1]=H[q];p[q*3+2]=-Math.cos(a)*D.r[i];for(let k=0;k<3;k++)c[q*3+k]=cb[q+k*N]/255}
   p[N*3+1]=H[0];for(let k=0;k<3;k++)c[N*3+k]=c[k];
   const dry=(...v)=>v.some(q=>H[q]>-1.2);
   for(let j=0;j<na;j++)if(H[0]>-1.2)ix.push(N,(j+1)%na,j);
   for(let i=0;i<nr-1;i++)for(let j=0;j<na;j++){const a=i*na+j,b=i*na+(j+1)%na,e=a+na,f=b+na;if(dry(a,b,e,f))ix.push(a,b,e,b,f,e)}
   const G=new T.BufferGeometry;G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('col',new T.BufferAttribute(c,3));G.setIndex(ix);G.computeVertexNormals();
   const m=new T.Mesh(G,mat(`attribute vec3 col;varying vec3 w,k,m;void main(){k=col;m=normal;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   `varying vec3 w,k,m;const float pave=${kit.pave.includes(key)?'1.':'0.'};${fogs}${lamp}
   void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;vec3 n=normalize(m);if(n.y<0.)n=-n;
     float steep=smoothstep(.93,.7,n.y),nr=1.-smoothstep(30.,160.,D),md=1.-smoothstep(200.,2600.,D);
     vec2 q=w.xz+w.y*vec2(.6,.35);
     float hi=1.-smoothstep(5.,26.,D),a=noise(q*7.)*.5+noise(q*17.+3.)*.3+noise(q*41.+7.)*.2*hi+.1*(1.-hi),b=noise(q*1.3)*.6+noise(q*3.1)*.4,c=noise(q*.21),e=noise(vec2(dot(q,vec2(.05,.03)),w.y*.35)*vec2(1.,2.));
     n=normalize(n+vec3(noise(q*9.)-.5,0.,noise(q*9.+9.)-.5)*(.16*nr)+vec3(noise(q*.35)-.5,0.,noise(q*.35+9.)-.5)*(.35+1.1*steep)*md);
     vec3 g=k*k*.25+k*.86;float lum=dot(g,vec3(.33));
     g=mix(g,vec3(.44,.40,.35)*(.55+.8*e),steep*.6);
     g*=1.+((a-.5)*.34*nr+(b-.5)*.2*md+(c-.5)*.3*md)*(1.-smoothstep(.55,.95,lum)*.65);
     if(pave>.5){vec2 s=vec2(dot(w.xz,vec2(.955,.296)),dot(w.xz,vec2(-.296,.955)))/vec2(1.2,.8);s.x+=.5*mod(floor(s.y),2.);vec2 f=abs(fract(s)-.5),fw=fwidth(s)*1.2;float j=max(smoothstep(.485-fw.x,.495,f.x),smoothstep(.48-fw.y,.492,f.y))*(1.-smoothstep(14.,45.,D));float flat_=smoothstep(.97,.99,m.y)*smoothstep(1.,2.,w.y)*(1.-smoothstep(60.,75.,length(w.xz)));g=mix(g,mix(vec3(.5,.47,.43)*(.85+.3*hash(floor(s)))*(.85+.3*a),vec3(.27,.25,.23),j),flat_*.85);}
     float tide=.1+.14*sin(time*.55+noise(w.xz*.05)*9.)+.1*noise(w.xz*.4+time*.2);
     g*=mix(.5,1.,smoothstep(tide,tide+.55,w.y));
     vec3 o=g*light(n)*1.35;
     float foam=smoothstep(.13,.0,abs(w.y-tide+.02))*smoothstep(.35,.7,noise(w.xz*1.4+time*.15))*(1.-smoothstep(150.,700.,D));o=mix(o,light(vec3(0.,1.,0.))*1.15,foam*.75);
     gl_FragColor=vec4(air(o,v,D),1.);}`,{side:T.DoubleSide}));m.frustumCulled=false;g.add(m)}
  // 건물
  {const p=[],c=[],u=[],n=[],q=D.b,tone=['d9d4ca','c9c2b6','e6e2da','b9b4ac','d3c4ae','c7cbd0','e9e4d6','b5a796'].map(hex),roofs=['7f7a74','8d5b48','5f6d78','6b665f','9a948a'].map(hex);
   const skip=kit.skip[key]||[];
   for(let i=0,id=0;i<q.length;id++){const y0=q[i]/10-1,ht=q[i+1]/10,m=q[i+2],e=[];for(let j=0;j<m;j++)e.push([q[i+3+j*2]/10,-q[i+4+j*2]/10]);i+=3+m*2;
     let cx=0,cz=0;for(const v of e){cx+=v[0]/m;cz+=v[1]/m}if(skip.some(([a,b,r])=>{const[x,z]=at(a,b);return Math.hypot(cx-x,cz-z)<r}))continue;
     const s=(id*7919%97)/97,glass=ht>300,col=glass?hex('8fa3b4'):tone[id*31%8],y1=y0+1+ht;
     for(let j=0;j<m;j++){const a=e[j],b=e[(j+1)%m],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L,V=[[a,y0,0],[b,y0,L],[b,y1,L],[a,y0,0],[b,y1,L],[a,y1,0]];
       for(const[t,y,l]of V){p.push(t[0],y,t[1]);c.push(...col);u.push(l+s*50,y-y0,s+(glass?2:ht>14?1:0));n.push(nx,0,nz)}}
     const F=T.ShapeUtils.triangulateShape(e.map(v=>new T.Vector2(...v)),[]),rc=ht>14?hex('8a8883'):roofs[id*17%5];for(const f of F)for(const j of f){p.push(e[j][0],y1,e[j][1]);c.push(...rc);u.push(0,0,-1);n.push(0,1,0)}}
   if(p.length){const G=new T.BufferGeometry;for(const[k,v]of[['position',p],['col',c],['t',u],['m',n]])G.setAttribute(k,new T.Float32BufferAttribute(v,3));
   g.add(new T.Mesh(G,mat(`attribute vec3 col,t,m;varying vec3 w,k,u,q;void main(){k=col;u=t;q=m;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   `varying vec3 w,k,u,q;${fogs}${lamp}void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;vec3 n=normalize(q);if(dot(n,v)>0.)n=-n;vec3 c=k*(.9+.2*noise(w.xz*.3+w.y*.2)),glow=vec3(0.);
     if(u.z>=0.){float hi=step(1.,u.z),gl=step(2.,u.z);vec2 s=mix(vec2(3.4,3.),vec2(3.2,3.1),hi),i=floor(u.xy/s),f=fract(u.xy/s);float fw=max(fwidth(u.x/s.x),fwidth(u.y/s.y)),aa=1.-smoothstep(.35,1.1,fw);
       float o=smoothstep(.16-fw,.16+fw,f.x)*smoothstep(.84+fw,.84-fw,f.x)*smoothstep(.28-fw,.28+fw,f.y)*smoothstep(.82+fw,.82-fw,f.y);o=mix(.36,o,aa);o=max(o,gl*.8);
       vec3 r=reflect(v,n);r.y=abs(r.y);c=mix(c*light(n)*1.15,skyAt(normalize(r))*.62+c*.05,o*(.75+.15*gl));
       float on=step(.76,hash(i+floor(u.z*97.)))*step(u.x,1e5);glow=vec3(1.,.74,.42)*mix(.14,on,aa)*o*(.12+.88*night)*smoothstep(.55,.2,dot(E2,vec3(.33))+.0)*.8;}
     else c=c*light(vec3(0.,1.,0.));
     gl_FragColor=vec4(air(c+glow,v,D),1.);}`,{side:T.DoubleSide})))}}
  // 나무
  {const t=i16(D.t),near=[],far=[],n=t.length/3,q=[];for(let i=0;i<n;i++){const v=[t[i*3]/10,t[i*3+2]/10,-t[i*3+1]/10];if((kit.clear[key]||[]).some(([a,b,r])=>{const[x,z]=at(a,b);return Math.hypot(v[0]-x,v[2]-z)<r}))continue;const R=Math.hypot(v[0],v[2]);if(small&&R>200&&i%2)continue;(R<(small?55:130)?near:far).push(v)}
   const blob=(G,cl,x,y,z,sx,sy,d)=>{const s=new T.IcosahedronGeometry(1,d),a=s.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),k=.72+.55*n2(X*2.3+x*3+5,Z*2.3+Y*2+z);G.p.push(x+X*sx*k,y+Y*sy*k,z+Z*sx*k);const f=.62+.45*(Y*.5+.5);G.c.push(...cl.map(v=>v*f));G.n.push(X,Y+.35,Z)}};
   const stem=(G,h,r)=>{const s=new T.CylinderGeometry(r*.55,r,h,5).toNonIndexed(),a=s.attributes.position,b=s.attributes.normal;for(let i=0;i<a.count;i++){G.p.push(a.getX(i),a.getY(i)+h/2,a.getZ(i));G.c.push(.42,.3,.23);G.n.push(b.getX(i),b.getY(i),b.getZ(i))}};
   const wood=mat(`uniform float time;attribute vec3 col,m;varying vec3 w,k,q;void main(){k=col;vec4 a=instanceMatrix*vec4(position,1.);k*=.75+.5*fract(sin(instanceMatrix[3].x*12.7+instanceMatrix[3].z*7.3)*431.);q=mat3(instanceMatrix)*m;w=a.xyz;w.x+=sin(time*.9+w.x*.3)*.02*position.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
     `varying vec3 w,k,q;${fogs}${lamp}void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;float leaf=step(k.x,k.y),ln=noise(w.xz*13.+w.y*vec2(9.,13.))*.55+noise(w.xz*29.-w.y*vec2(23.,17.))*.45;if(leaf>.5&&D<90.&&ln<.35)discard;vec3 c=k*(.45+1.*noise(w.xz*5.+w.y*6.))*light(normalize(q))*1.3;c+=k*cE*lit.y*.5*pow(max(dot(v,sE),0.),6.);gl_FragColor=vec4(air(c,v,D),1.);}`);
   const plant=(list,G,s0)=>{if(!list.length)return;const b=new T.BufferGeometry;for(const[k,v]of[['position',G.p],['col',G.c],['m',G.n]])b.setAttribute(k,new T.Float32BufferAttribute(v,3));const I=new T.InstancedMesh(b,wood,list.length);list.forEach(([x,y,z],i)=>{const s=s0*(.7+.6*rnd());I.setMatrixAt(i,M(x,y-.4,z,s,s*(.85+.35*rnd()),s,rnd()*6.28,(rnd()-.5)*.12,(rnd()-.5)*.12))});I.frustumCulled=false;g.add(I)};
   const A={p:[],c:[],n:[]},B={p:[],c:[],n:[]},pine=hex('3d5a37'),pin2=hex('4b6840');
   stem(A,5.2,.2);for(const[x,y,z,r]of[[0,6.1,0,1.7],[1.4,4.9,.4,1.5],[-1.3,5.2,-.5,1.45],[.2,4.4,-1.5,1.3],[-.4,4,1.4,1.25]])blob(A,rnd()<.5?pine:pin2,x,y,z,r,r*.55,2);
   stem(B,2.6,.2);blob(B,pine,0,4.2,0,2.1,1.9,1);blob(B,pin2,.9,3,.6,1.7,1.2,1);
   plant(near,A,(kit.tall[key]||1)*.95);plant(far,B,(kit.tall[key]||1)*1.05)}
  // 갯바위
  {const k=i16(D.k),b=batch(),shapes=[0,1,2,3,4,5,6,7,8,9].map(s=>{const G=new T.IcosahedronGeometry(1,s<5?(small?2:3):1),a=G.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),q=.5+.62*n2(X*1.5+s*9+4,Z*1.5+Y*1.4+s)+.3*n2(X*4+s*5+9,Z*4+Y*3.4);a.setXYZ(i,X*q,Math.round(Y*q*4)/4*.8+Y*q*.2,Z*q)}return G});
   const tint=hex(kit.rock[key]||'7d736a'),clear=kit.clear[key]||[];
   for(let i=0;i<k.length;i+=3){const x=k[i]/10,z=-k[i+1]/10,s=k[i+2]/10;if(!s||clear.some(([a,b,r])=>{const[X,Z]=at(a,b);return Math.hypot(x-X,z-Z)<r}))continue;const y=Math.max(ground(x,z),-.5),f=.75+.4*rnd();b.add(shapes[i%5+(Math.hypot(x,z)>(small?25:60)?5:0)],(Y)=>tint.map(v=>v*f*(Y<.45?.6:1)*(.95+.1*rnd())),M(x,y+s*.05,z,s,s*(.5+.5*rnd()),s*(.7+.5*rnd()),rnd()*6.3))}
   if(k[2])g.add(b.mesh())}
  // 조형물은 이 풍경의 빛과 공기로 그린다
  const craft=mat(`attribute vec3 col;varying vec3 w,k;void main(){k=col;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w,k;${fogs}${lamp}void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w))),v=w-cameraPosition;float D=length(v);v/=D;if(dot(n,v)>0.)n=-n;float s=noise(w.xz*3.+w.y*2.7)*.6+noise(w.xz*9.+w.y*8.)*.4;vec3 c=k*(.84+.32*s)*light(n)*1.3;c+=cE*lit.y*.25*pow(1.-abs(dot(n,v)),3.)*max(dot(v,sE),0.);gl_FragColor=vec4(air(c,v,D),1.);}`,{side:T.DoubleSide});
  const extra=kit.build[key]?.({...kit,T,g,at,ground,D});
  g.traverse(o=>{if(o.material===solid)o.material=craft});
  return{g,D,ground,tick:extra||null}}

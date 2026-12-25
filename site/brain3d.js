// The 3D stage: cortex, deep nuclei, arteries, pathways and the infarct, all in MNI millimetres.
const COL={motor:'#6db3ff',pain:'#ff9a52',touch:'#4fd6c4',cerebellar:'#c9a2ff',cranial:'#ff8fb8',visual:'#9be07a',cognitive:'#f3efe6'};
const SHORT={ica:'Internal carotid',m1:'MCA (M1)',m2s:'MCA superior division',m2i:'MCA inferior division',lsa:'Lenticulostriate',a1:'ACA (A1)',a2:'ACA (A2 on)',acha:'Anterior choroidal',va:'Vertebral',pica:'PICA',latmed:'Lateral medullary branches',asa:'Anterior spinal',asam:'Medial medullary branches',ba:'Basilar',aica:'AICA',pp1:'Upper pontine perforators',pp2:'Lower pontine perforators',scp:'Short circumferential branches',sca:'SCA',p1:'PCA (P1)',p2:'PCA (P2)',perch:'Thalamoperforators',aop:'Artery of Percheron',ipb:'Midbrain perforators',tg:'Thalamogeniculate',tect:'Tectal branches',p3:'PCA cortical branches',spl:'Splenial branch',pcom:'PCom',acom:'ACom'};
// arteries that carry blood to each vessel, nearest the heart first
const FEED={ica:[],m1:['ica'],lsa:['ica','m1'],m2s:['ica','m1'],m2i:['ica','m1'],a1:['ica'],a2:['ica','a1'],acha:['ica'],va:[],pica:['va'],latmed:['va'],asa:['va'],asam:['va','asa'],ba:['va'],aica:['va','ba'],pp1:['va','ba'],pp2:['va','ba'],scp:['va','ba'],sca:['va','ba'],p1:['va','ba'],perch:['va','ba','p1'],aop:['va','ba','p1'],ipb:['va','ba','p1'],p2:['va','ba','p1'],tg:['va','ba','p1','p2'],tect:['va','ba','p1','p2'],p3:['va','ba','p1','p2'],spl:['va','ba','p1','p2']};
function dec(s,T){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return T===Uint8Array?u:new T(u.buffer)}
function Stage(box,canvas,D){
  const G=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});G.setPixelRatio(Math.min(devicePixelRatio||1,2));
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,10,1500);
  const P=(x,y,z)=>new THREE.Vector3(x,z,-y);
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const time={value:0},sev={value:1};
  const VS=`varying vec3 n,v;varying float u;attribute float les;varying float l;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);u=uv.x;l=les;gl_Position=projectionMatrix*p;}`;
  const LIT=`float d=abs(dot(n,normalize(vec3(.35,.6,.8))));float f=1.-abs(dot(n,v));`;
  const mat=(fs,un,o={})=>new THREE.ShaderMaterial(Object.assign({vertexShader:VS,fragmentShader:`varying vec3 n,v;varying float u,l;uniform vec3 c;uniform float o,t,k,a,b,lo;void main(){${LIT}${fs}}`,uniforms:Object.assign({c:{value:new THREE.Color('#fff')},o:{value:1},t:time,k:sev,a:{value:0},b:{value:0},lo:{value:0}},un),transparent:true},o));
  const geo=(m,mirror)=>{const q=dec(m.v,Int16Array),idx=dec(m.i,Uint16Array),p=new Float32Array(q.length),s=mirror?-1:1;for(let i=0;i<q.length;i+=3){p[i]=s*q[i]/50;p[i+1]=q[i+2]/50;p[i+2]=-q[i+1]/50}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const ii=mirror?idx.map((_,i)=>idx[i-i%3+[0,2,1][i%3]]):idx;g.setIndex(new THREE.BufferAttribute(ii,1));g.computeVertexNormals();return g};
  const pial={};
  for(const h of 'LR'){const g=geo(D.mesh['pial'+h]);g.setAttribute('les',new THREE.BufferAttribute(new Float32Array(D.mesh['pial'+h].n),1));
    const m=mat(`float e=l*k*(1.-a);vec3 q=mix(vec3(.97,.89,.84)*(.42+.62*d),vec3(1.,.8,.22)*(.5+.6*d),e);float A=o>.97?1.:mix(o*(.22+1.15*pow(f,1.4)),max(.74*step(.04,o),0.),e*.85);gl_FragColor=vec4(q,A);`,{o:{value:.3}});
    pial[h]=new THREE.Mesh(g,m);pial[h].renderOrder=6;sc.add(pial[h])}
  const deep=[];const dc={thalamus:'#e6b8a2',caudate:'#c9a9c9',putamen:'#b99bc4',pallidum:'#d9c3dd',hippocampus:'#d8b48e',amygdala:'#caa58a',brainstem:'#f0d9c8',cerebellum:'#e8c9b8'};
  for(const k in D.mesh){if(k.startsWith('pial'))continue;const nm=k.replace(/[LR]$/,''),base=nm==='brainstem'||nm==='cerebellum'?.24:.3;
    const m=new THREE.Mesh(geo(D.mesh[k]),mat(`gl_FragColor=vec4(c*(.4+.65*d),o*(.35+1.2*f));`,{c:{value:new THREE.Color(dc[nm])},o:{value:base}},{depthWrite:false}));m.renderOrder=4;m.userData={nm,base};deep.push(m);sc.add(m)}
  const tube=(pts,r,m,rad=7)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.min(110,pts.length*2),r,rad);const x=new THREE.Mesh(g,m);sc.add(x);return x};
  {const m=mat(`gl_FragColor=vec4(c*(.4+.65*d),o*(.35+1.2*f));`,{c:{value:new THREE.Color(dc.brainstem)},o:{value:.24}},{depthWrite:false});const q=tube([[0,-44,-69],[0,-46.5,-80],[0,-48,-100],[0,-48.5,-134]].map(a=>P(...a)),6.6,m,20);q.renderOrder=4;q.userData={nm:'brainstem',base:.24};deep.push(q)}
  const cl=p=>{const o=[];for(let i=0;i<p.length;i+=3)o.push(P(p[i],p[i+1],p[i+2]));return o};
  // arteries
  const cnt={};const art=D.art.map(a=>{const key=a.id+a.s;cnt[key]=(cnt[key]??-1)+1;const pts=cl(a.p);
    const m=mat(`float g=a*k*smoothstep(b-.01,b+.01,u);float w=smoothstep(.75,1.,fract(u*lo-t*.55));vec3 q=mix(c,vec3(1.,.8,.74),w*.6*(1.-g)*step(.5,o));q=mix(q,vec3(lo<3.5?.62:.4,lo<3.5?.7:.46,lo<3.5?.74:.5),g);gl_FragColor=vec4(q*(.45+.65*d),o);`,{c:{value:new THREE.Color('#e8323f')},lo:{value:Math.max(1,Math.round(pts.length/14))}});
    const x=tube(pts,Math.max(a.r,.5),m,a.r<.6?5:8);x.renderOrder=2;x.userData={...a,n:cnt[key],pts};return x});
  const clot=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),mat(`gl_FragColor=vec4(mix(vec3(.2,.03,.1),vec3(1.),pow(f,2.5)*.9)*(.6+.5*d),k);`,{},{depthTest:false}));clot.renderOrder=9;const clot2=clot.clone();sc.add(clot,clot2);
  // eyes
  const eyes=[-1,1].map(s=>{const m=new THREE.Mesh(new THREE.SphereGeometry(11,24,16),mat(`float ir=smoothstep(.86,.88,l);gl_FragColor=vec4(vec3(.97)*(.5+.5*d),.03+.34*f);`,{},{depthWrite:false}));m.position.copy(P(s*32,58,-38));m.renderOrder=3;sc.add(m);return m});
  let dyn=[],cur=null,labels=[],les=null;
  const lab=(t,p,cls)=>{const e=document.createElement('span');e.className='tag '+cls;e.textContent=t;box.append(e);labels.push([e,p]);return e};
  const frac=(pts,i)=>{let s=0,c=0;for(let j=1;j<pts.length;j++){const d=pts[j].distanceTo(pts[j-1]);s+=d;if(j<=i)c+=d}return c/s};
  const opt={cortex:.3,art:1,tr:1,deep:1,solo:null,focus:1,tree:0};
  function set(S){cur=S;for(const m of dyn){sc.remove(m);m.geometry.dispose()}dyn=[];for(const[e]of labels)e.remove();labels=[];les=null;
    const R=S.side==='R',big=S.big;
    for(const h of 'LR'){const a=pial[h].geometry.attributes.les;a.array.fill(0);const src=R?(h==='L'?'R':'L'):h;
      // the two hemispheres have different vertices, so a mirrored lesion is found by nearest side test
      const L=S.les&&S.les.p&&S.les.p[src];if(L){if(!R){const b=dec(L,Uint8Array);for(let i=0;i<a.array.length;i++)a.array[i]=b[i>>3]>>(7-i%8)&1}
        else{const pos=pial[h].geometry.attributes.position.array;for(let i=0;i<a.array.length;i++)a.array[i]=S.near(pos[3*i],-pos[3*i+2],pos[3*i+1])?1:0}}a.needsUpdate=true}
    if(S.les){les=new THREE.Mesh(geo(S.les.m,R),mat(`gl_FragColor=vec4(c*(.55+.6*d),o*k);`,{c:{value:new THREE.Color('#ffd23d')},o:{value:big?(S.zoom?.55:.1):.85}},{depthWrite:!big,side:THREE.DoubleSide}));les.renderOrder=3;sc.add(les);dyn.push(les)}
    if(S.id==='asa'){les=tube([[0,-45.6,-79],[0,-46,-88],[0,-46.4,-99]].map(a=>P(...a)),4.6,mat(`gl_FragColor=vec4(c*(.55+.6*d),.8*k);`,{c:{value:new THREE.Color('#ffd23d')}}),18);les.renderOrder=3;dyn.push(les)}
    // arteries
    const kill=(S.kill||[]).map(k=>k.split('#')),ks=S.B?'LR':S.side;const dead=(a)=>{if(a.s!=='M'&&!ks.includes(a.s)&&!(S.B))return false;if(kill.some(([i,n])=>i===a.id&&(n===undefined||+n===a.n)))return true;let p=a.par;while(p){if(kill.some(([i,n])=>i===p&&n===undefined)&&!['ba','va','asa'].includes(p))return true;p=(D.art.find(q=>q.id===p)||{}).par}return false};
    const cid=S.clot&&S.clot[0].split('#'),want=new Set(S.low||[]);if(cid)for(const q of FEED[cid[0]]||[])want.add(q);S.feed=want;const mids=S.clot&&!['pica','latmed','va','ica','m1','m2s','m2i','lsa','a1','a2','acha'].includes(cid[0]);
    for(const x of art){const a=x.userData,D_=dead(a),own=cid&&a.id===cid[0]&&a.n===+(cid[1]||0),sd=a.s==='M'||(S.src&&a.id==='p1'?a.s===S.src:S.B)||a.s===S.side&&!S.src||(mids&&a.id==='va');a.role=D_?2:(want.has(a.id)&&sd)||own&&sd?1:0;x.material.uniforms.a.value=D_?1:0;x.material.uniforms.b.value=D_&&own?S.clot[1]:-1;a.low=(S.low||[]).includes(a.id)}
    clot.visible=clot2.visible=false;
    if(S.clot){const[id,n]=S.clot[0].split('#');const put=(m,s)=>{const x=art.find(x=>x.userData.id===id&&x.userData.n===+(n||0)&&(x.userData.s===s||x.userData.s==='M'));if(!x)return;const pt=x.userData.pts,q=pt[Math.round(S.clot[1]*(pt.length-1))];m.visible=true;m.position.copy(q);m.scale.setScalar(Math.max(1.5,x.userData.r*1.75));return q};
      const q=put(clot,S.B?'L':S.side);if(S.B&&!['ba','asa','aop'].includes(id))put(clot2,'R');if(q)lab('Blocked: '+((S.nm||{})[id]||SHORT[id]),q,'clot')}
    if(les){les.geometry.computeBoundingSphere();const c=les.geometry.boundingSphere.center.clone();if(big&&!S.B)c.x+=(R?1:-1)*12;if(S.B&&S.les){c.x=0}lab('Infarct',c.add(new THREE.Vector3(0,S.les?Math.min(26,les.geometry.boundingSphere.radius*.7):5,0)),'inf')}
    const seen={};for(const x of art){const a=x.userData;if(!a.role||seen[a.id]||(cid&&a.id===cid[0])||(a.s==='R'&&S.side!=='R'))continue;seen[a.id]=1;const q=a.pts[Math.round((a.id==='va'?.25:a.id==='ica'?.2:a.id==='ba'?.55:.6)*(a.pts.length-1))];lab(SHORT[a.id],q.clone(),a.role===2?'art dead':'art');labels[labels.length-1][2]=1}
    lab('R',P(82,-10,-30),'rl');lab('L',P(-82,-10,-30),'rl');
    // pathways
    S.tracts.forEach(t=>{const T=D.tract[t.k],mk=(s)=>cl(T.p).map(p=>{if(s==='R')p.x=-p.x;return p});
      const col=new THREE.Color(COL[T.c]);const pts=mk(t.s),r=S.zoom?.85:1.05;const cut=t.at?frac(pts,(t.at[0]+t.at[1])/2):2;
      const m=mat(`float hit=smoothstep(a-.006,a+.006,u)*k;float w=smoothstep(.72,1.,fract(u*lo-t*.7))*(1.-hit);vec3 q=mix(c*(.62+.25*d),vec3(1.),w*.85);q=mix(q,vec3(.42,.47,.5)*(.6+.5*d),hit);gl_FragColor=vec4(q,o*mix(1.,.6,hit));`,{c:{value:col},a:{value:cut},lo:{value:7}});
      const x=tube(pts,r,m);x.renderOrder=5;x.userData={tr:t.k,on:1};dyn.push(x);
      if(!S.B||!S.tracts.some(q=>q.k===t.k&&q.s!==t.s)){const o=t.s==='L'?'R':'L';const y=tube(mk(o),r*.7,mat(`float w=smoothstep(.72,1.,fract(u*lo-t*.7));gl_FragColor=vec4(mix(c*(.6+.3*d),vec3(1.),w*.8),.32*o);`,{c:{value:col},lo:{value:7}},{depthWrite:false}));y.renderOrder=5;y.userData={tr:t.k,on:0};dyn.push(y)}});
    const ey=S.tracts.some(t=>t.k==='n3'||t.k==='n6');eyes.forEach(e=>e.visible=ey);
    apply();view(S.view,true)}
  function apply(){const S=cur,z=S.zoom?.35:1;for(const h of 'LR'){const hid=S.view0==='med'&&h!==S.side&&S.vis!=='all';pial[h].material.uniforms.o.value=opt.tree?.07:opt.cortex*(opt.cortex>.97?1:z);pial[h].material.uniforms.a.value=opt.tree;pial[h].visible=!hid&&opt.cortex>.02;pial[h].material.depthWrite=opt.cortex>.97;pial[h].renderOrder=opt.cortex>.97?1:6}
    const far=['ica','m1','m2s','m2i','lsa','a1','a2','acom'],stem=S.zoom&&S.view0!=='deep';for(const x of art){const a=x.userData,U=x.material.uniforms,dim=opt.focus&&!a.role;x.visible=!!opt.art&&a.id!==(S.src?'perch':'aop')&&(opt.tree||a.role||!(stem&&far.includes(a.id))&&!(S.zoom&&['m2s','m2i','a2'].includes(a.id)));U.c.value.set(a.low&&a.role?'#ff9d8f':dim?'#f2a9a6':a.role?'#ff1f33':'#e8323f');U.o.value=dim?(opt.tree?.5:S.zoom?.24:.3):1;x.material.depthWrite=!dim;x.renderOrder=dim?3:2}
    for(const[e,,k]of labels)if(k)e.dataset.off=opt.tree&&opt.art?'':'1';clot.material.uniforms.o.value=1;for(const d of deep){const n=d.userData.nm,big=n==='cerebellum'||n==='brainstem';d.visible=big||opt.deep&&!opt.tree;d.material.uniforms.o.value=n==='brainstem'&&stem?.36:d.userData.base*(n==='cerebellum'&&S.zoom?.45:1)}
    if(les)les.visible=!opt.tree;for(const m of dyn)if(m.userData.tr)m.visible=opt.tr&&!opt.tree&&(!opt.solo||opt.solo===m.userData.tr)}
  // camera
  let c={t:P(0,-18,5),th:0,ph:0,r:400},to=null;
  const V={lat:[95,8,350],med:[-90,6,340],top:[25,62,350],back:[155,14,350],deep:[38,16,215],stem:[34,4,185],stemback:[150,12,200],cord:[30,4,190],front:[0,4,370],left:[-90,4,370],right:[90,4,370],behind:[180,4,370],below:[0,-80,370],tree:[20,4,300],above:[0,86,370]};
  function view(v,first){const S=cur;opt.tree=v==='tree'?1:first||v==='best'?0:opt.tree;let[a,e,r]=V[v];const s=S.side==='R'?1:-1;if(first||!['front','left','right','behind','below','above'].includes(v))a*=s;
    let t=P(0,-18,5);if(['deep','stem','stemback'].includes(v)&&les){t=les.geometry.boundingSphere.center.clone();if(S.big||S.B)t.x=0}if(v==='tree'){const po=S.post,low=S.clot&&['va','asa','asam','pica'].includes(S.clot[0].split('#')[0]);t=low?P(0,-34,S.id==='asa'?-72:-52):po?P(0,-34,-26):P(0,2,4);r=low?210:po?250:350;a=(po?22:24)*s;e=po?2:6}if(v==='deep'){t.y+=6}if(v==='cord')t=P(0,-44,-84);if(first)S.vis=v==='med'?'one':'all';else if(!['med'].includes(v))S.vis='all';
    to={t,th:a*Math.PI/180,ph:e*Math.PI/180,r,s:performance.now(),f:{t:c.t.clone(),th:c.th,ph:c.ph,r:c.r}};while(to.th-c.th>Math.PI)to.th-=2*Math.PI;while(to.th-c.th<-Math.PI)to.th+=2*Math.PI;if(still||!drawn){Object.assign(c,{t:to.t,th:to.th,ph:to.ph,r:to.r});to=null}if(!first)apply()}
  let drawn=false;const ptr=new Map();let pd=0;
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);to=null});
  canvas.addEventListener('pointermove',e=>{const q=ptr.get(e.pointerId);if(!q)return;const dx=e.clientX-q[0],dy=e.clientY-q[1];if(ptr.size===1){c.th-=dx*.008;c.ph=Math.max(-1.5,Math.min(1.5,c.ph+dy*.008))}ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)c.r=Math.max(60,Math.min(600,c.r*pd/d));pd=d}});
  for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,e=>{ptr.delete(e.pointerId);pd=0});
  canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&!canvas.matches(':focus'))return;e.preventDefault();zoom(e.deltaY>0?1.1:.9)},{passive:false});
  canvas.addEventListener('keydown',e=>{const k={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(k){e.preventDefault();to=null;c.th+=k[0];c.ph=Math.max(-1.5,Math.min(1.5,c.ph+k[1]))}else if(e.key==='+'||e.key==='=')zoom(.88);else if(e.key==='-')zoom(1.14)});
  const zoom=f=>{to=null;c.r=Math.max(60,Math.min(600,c.r*f))};
  const lines=document.createElementNS('http://www.w3.org/2000/svg','svg');lines.setAttribute('class','lead2');canvas.after(lines);
  // vessel view: names stacked at the side of the lesion, each joined to its artery
  function tree(w,h){const right=!cur.B?cur.side==='L':true,L=[];for(const[e,p,k]of labels){const show=opt.art&&(k||e.className.includes('clot'));if(e.className.includes('inf')||!show&&!e.className.includes('rl')){e.style.display='none';continue}const q=p.clone().project(cam),x=(q.x+1)*w/2,y=(1-q.y)*h/2;e.style.display='';if(e.className.includes('rl')){e.style.display='none';continue}L.push({e,x,y})}
    L.sort((a,b)=>a.y-b.y);const gap=30,H=h-74;let y0=Math.max(18,Math.min(H-L.length*gap,L.reduce((s,l)=>s+l.y,0)/Math.max(1,L.length)-L.length*gap/2));let s='';L.forEach((l,i)=>{const y=y0+i*gap,bw=l.e.offsetWidth,cx=right?w-12-bw/2:12+bw/2,ex=right?w-14-bw:14+bw;l.e.style.transform=`translate(${cx}px,${y}px) translate(-50%,-50%)`;s+=`<path d="M${ex} ${y}L${l.x} ${l.y}"/><circle cx="${l.x}" cy="${l.y}" r="3"/>`});lines.innerHTML=s}
  function draw(now){const w=box.clientWidth,h=box.clientHeight;if(!w||!cur)return;const pr=G.getPixelRatio();if(canvas.width!==Math.floor(w*pr)||canvas.height!==Math.floor(h*pr)){G.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
    if(!still)time.value=now/1000%1000;
    if(to){const k=Math.min(1,(now-to.s)/900),q=k*k*(3-2*k);c.t.lerpVectors(to.f.t,to.t,q);for(const p of['th','ph','r'])c[p]=to.f[p]+(to[p]-to.f[p])*q;if(k===1)to=null}
    const R=c.r*Math.max(1,.95/cam.aspect);cam.position.set(c.t.x+R*Math.cos(c.ph)*Math.sin(c.th),c.t.y+R*Math.sin(c.ph),c.t.z-R*Math.cos(c.ph)*Math.cos(c.th));cam.lookAt(c.t);G.render(sc,cam);drawn=true;
    if(opt.tree){tree(w,h);return}lines.innerHTML='';const pl=[];for(const[e,p]of labels){const q=p.clone().project(cam);let x=(q.x+1)*w/2,y=(1-q.y)*h/2;const cls=e.className;const hide=e.dataset.off==='1'||x<4||x>w-4||y<4||y>h-8||(cls.includes('clot')&&!opt.art)||(!cls.includes('rl')&&sev.value<.3);if(cls.includes('clot'))y+=30;if(!cls.includes('rl')&&!hide){for(let i=0;i<4;i++)for(const o of pl)if(Math.abs(o[0]-x)<120&&Math.abs(o[1]-y)<26)y=o[1]+(cls.includes('inf')?-28:28)}x=Math.max(56,Math.min(w-56,x));if(!cls.includes('rl')){if(!hide)pl.push([x,y])}else x=(q.x+1)*w/2;e.style.display=hide?'none':'';e.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`}}
  return{set,draw,view,apply,opt,zoom,sev}}

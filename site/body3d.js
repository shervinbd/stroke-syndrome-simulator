// The patient's body, gown and bed in 3D. Shapes and joints come from body.json (made by patient/build_body.py).
// Lengths are decimetres. The head end of the bed is -z, the foot end +z, up is +y and the patient's left is +x.
function BodyModel(D,face){
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z),V=a=>V3(a[0],a[1],a[2]),M={L:1,R:-1},ix={};
  D.bones.forEach((b,i)=>ix[b[0]]=i);const at=n=>V(D.bones[ix[n]][2]);
  /* skeleton */
  const bone={},list=D.bones.map(([n,p,j])=>{const b=new THREE.Bone();b.name=n;bone[n]=b;if(p>=0){bone[D.bones[p][0]].add(b);b.position.copy(V(j)).sub(V(D.bones[p][2]))}else b.position.copy(V(j));return b});
  const G=new THREE.Group();G.add(list[0]);G.updateMatrixWorld(true);const skel=new THREE.Skeleton(list);
  /* maps of weakness and numbness, drawn over skin and gown */
  const Z=()=>({value:new THREE.Vector4(0,0,0,0)}),Z2=()=>({value:new THREE.Vector2()}),ov={oW:Z(),oP:Z(),oV:Z(),tP:Z2(),tV:Z2(),dpr:{value:1}};
  const region=(cloth)=>({key:cloth?'gown':'body',ownColour:!cloth,uniforms:ov,vhead:'attribute vec2 r;varying vec2 vR;',vert:'vR=r;',
    fhead:OVERLAY+`varying vec2 vR;uniform vec4 oW,oP,oV;uniform vec2 tP,tV;
     float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0,1,57,58)+dot(i,vec3(1,57,113));vec4 b=fract(sin(a)*43758.5),c=fract(sin(a+113.)*43758.5);b=mix(b,c,f.z);b.xy=mix(b.xz,b.yw,f.x);return mix(b.x,b.y,f.y);}`,
    color:(cloth?`float wv=vn(vP*vec3(9.,2.2,9.))*.6+vn(vP*vec3(22.,6.,22.))*.4;diffuseColor.rgb*=.93+.12*wv;vec2 gp=vec2(atan(vP.x,vP.z+.4)*2.2,vP.y)*2.3;vec2 gc=fract(gp+vec2(.5*step(1.,mod(gp.y,2.)),0.))-.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.24,.33),.55*smoothstep(.085,.05,length(gc)));`
      :`float mt=vn(vP*7.)*.5+vn(vP*19.)*.3+vn(vP*47.)*.2;diffuseColor.rgb*=vColor*(.92+.16*mt);`)
     +`float left=smoothstep(-.02,.02,vP.x),ar=smoothstep(.42,.58,vR.x),lg=smoothstep(.42,.58,vR.y),tr=(1.-ar)*(1.-lg);
     float w=mix(oW.y,oW.x,left)*ar+mix(oW.w,oW.z,left)*lg,pn=mix(oP.y,oP.x,left)*ar+mix(oP.w,oP.z,left)*lg+mix(tP.y,tP.x,left)*tr,vb=mix(oV.y,oV.x,left)*ar+mix(oV.w,oV.z,left)*lg+mix(tV.y,tV.x,left)*tr;
     diffuseColor.rgb=overlay(diffuseColor.rgb,w,pn,vb);`});
  const mesh=(d,mat,colour)=>{const g=new THREE.BufferGeometry(),p=unb64(d.p,Int16Array),P=new Float32Array(p.length);for(let i=0;i<p.length;i++)P[i]=p[i]*D.q;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(new THREE.BufferAttribute(unb64(d.i,Uint16Array),1));g.computeVertexNormals();
    g.setAttribute('skinIndex',new THREE.BufferAttribute(unb64(d.k,Uint8Array),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(unb64(d.w,Uint8Array),4,true));g.setAttribute('ao',new THREE.BufferAttribute(unb64(d.ao,Uint8Array),1,true));g.setAttribute('r',new THREE.BufferAttribute(unb64(d.r,Uint8Array),2,true));
    if(colour){const c=unb64(d.c,Uint8Array),C=new Float32Array(c.length);for(let i=0;i<c.length;i++)C[i]=Math.pow(c[i]/255,2.2);g.setAttribute('color',new THREE.BufferAttribute(C,3))}
    const m=new THREE.SkinnedMesh(g,mat);m.bind(skel,new THREE.Matrix4());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;G.add(m);return m};
  const skin=skinLight(new THREE.MeshPhysicalMaterial({vertexColors:true,skinning:true,roughness:.58,clearcoat:.05,clearcoatRoughness:.4,envMapIntensity:.55}),region(false));
  const cloth=skinLight(new THREE.MeshStandardMaterial({color:new THREE.Color(.36,.53,.60),skinning:true,roughness:.92,envMapIntensity:.6,side:THREE.DoubleSide}),region(true));
  mesh(D.body,skin,true);const gown=mesh(D.gown,cloth);
  // a dark core inside the shorts, so that no gap in the mesh lets light through
  {const c=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshStandardMaterial({color:0x0b0e12,roughness:1,envMapIntensity:.2}));c.scale.set(1.35,.95,.72);c.position.set(0,-.25,.05);bone.root.add(c)}
  /* head */
  const hd=face.make(true,true);hd.G.scale.setScalar(.1);hd.G.position.copy(V(D.head)).sub(at('head'));bone.head.add(hd.G);
  /* bed */
  const bed=new THREE.Group();const REC=.62,HIP=.55;{
    const sheet=new THREE.MeshStandardMaterial({color:new THREE.Color(.80,.83,.84),roughness:.95,envMapIntensity:.5}),frame=new THREE.MeshStandardMaterial({color:new THREE.Color(.62,.66,.68),roughness:.35,metalness:.2,envMapIntensity:.7}),pil=new THREE.MeshStandardMaterial({color:new THREE.Color(.90,.91,.92),roughness:.95,envMapIntensity:.55});
    // mattress: one smooth sheet that bends up at the hips
    const NX=60,NZ=120,g=new THREE.PlaneGeometry(1,1,NX,NZ),p=g.attributes.position,W=4.35,R=rnd(5),ph=[...Array(8)].map(()=>[R()*6,R()*6,R()*2+.6,R()*2+.6]);
    const prof=s=>{const a=REC*THREE.MathUtils.smoothstep(-s,-1.2,.6);return a};const path=[[0,0]];{let z=9.6,y=0;const st=17.4/NZ;for(let j=0;j<=NZ;j++){path[j]=[z,y,prof(z-HIP)];z-=Math.cos(prof(z-HIP))*st;y+=Math.sin(prof(z-HIP))*st}}
    for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const u=i/NX*2-1,a=path[j],e=Math.max(0,Math.abs(u)-.90)/.10,dr=-Math.pow(e,1.6)*1.5,x=Math.sign(u)*Math.min(Math.abs(u),.90)/.90*W+Math.sign(u)*Math.sqrt(e)*.35;let w=0;ph.forEach(([q,r,f,h])=>w+=Math.sin(x*f+q+Math.sin(a[0]*h*.7+r))*Math.sin(a[0]*h+r));w*=.022*(1-e);const nz=Math.sin(a[2]),ny=Math.cos(a[2]);p.setXYZ(j*(NX+1)+i,x,a[1]+(dr+w)*ny,a[0]+(dr+w)*nz)}
    g.computeVertexNormals();const m=new THREE.Mesh(g,sheet);sheet.side=THREE.DoubleSide;m.receiveShadow=true;bed.add(m);
    const hx=path[NZ],box=(x,y,z,w,h,d,mt,r)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);b.position.set(x,y,z);if(r)b.rotation.x=r;b.castShadow=b.receiveShadow=true;bed.add(b);return b};
    box(0,-1.35,4.6,9.5,.5,10.6,frame);
    // side rails
    const tube=(pts,r)=>{const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',.15),60,r,10),frame);t.castShadow=t.receiveShadow=true;bed.add(t)};
    for(const s of[1,-1]){const x=s*4.95;tube([V3(x,-1.2,7.2),V3(x,.55,7.1),V3(x,.8,6.8),V3(x,.8,2.6),V3(x,.55,2.3),V3(x,-1.2,2.2)],.13);tube([V3(x,-.25,7.1),V3(x,-.25,2.3)],.08)}
    // pillow
    const pg=new THREE.SphereGeometry(1,48,32),q=pg.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),e=(v,n)=>Math.sign(v)*Math.pow(Math.abs(v),n);q.setXYZ(i,e(x,.62)*2.5,e(y,.8)*.55*(1+.10*Math.sin(x*5)*Math.cos(z*4))-.28*Math.exp(-(x*x)/.10)*(y>0?1:0),e(z,.62)*1.35)}pg.computeVertexNormals();
    const pm=new THREE.Mesh(pg,pil),k=path[Math.round(NZ*.925)];pm.position.set(0,k[1]+.42*Math.cos(k[2]),k[0]+.42*Math.sin(k[2]));pm.rotation.x=k[2]+.1;pm.castShadow=pm.receiveShadow=true;bed.add(pm);
    // head board
    const hb=box(0,hx[1]-1.2,hx[0]-.5,9.6,4.6,.35,new THREE.MeshStandardMaterial({color:new THREE.Color(.50,.57,.60),roughness:.6,envMapIntensity:.6}));hb.visible=true}
  /* posing: every bone is given an orientation in the room */
  const Q=()=>new THREE.Quaternion(),mb=(a,b,o)=>{const x=a.clone().normalize(),z=V3().crossVectors(x,b).normalize(),y=V3().crossVectors(z,x);return new THREE.Matrix4().makeBasis(x,y,z)};
  const turn=(a0,b0,a1,b1)=>Q().setFromRotationMatrix(mb(a1,b1).multiply(mb(a0,b0).transpose()));
  const world={};const put=(n,q)=>{const p=bone[n].parent;const pq=world[p&&p.name]||Q();bone[n].quaternion.copy(pq.clone().invert().multiply(q));world[n]=q};
  const keep=n=>{world[n]=(world[bone[n].parent.name]||Q()).clone().multiply(bone[n].quaternion)};
  const X=V3(1,0,0),rx=a=>Q().setFromAxisAngle(X,a);
  const rest={};for(const s of'LR'){const sh=at('arm'+s),el=at('fore'+s),wr=at('hand'+s),kn=at('fin1'+s),hi=at('leg'+s),kj=at('shin'+s),an=at('foot'+s),i1=at('ind1'+s),tip=V(D.tip[s]);
    const u=el.clone().sub(sh),f=wr.clone().sub(el),h=kn.clone().sub(wr),palm=V3().crossVectors(i1.clone().sub(wr),kn.clone().sub(wr)).normalize().multiplyScalar(-M[s]);palm.multiplyScalar(palm.y>0?-1:1);
    rest[s]={u,f,h,palm,hinge:V3().crossVectors(u,f).normalize(),a:u.length(),b:f.length(),c:h.length(),t:tip.clone().sub(wr).length(),thigh:kj.clone().sub(hi),shin:an.clone().sub(kj),tipd:tip.clone().sub(wr)}}
  const wp=n=>bone[n].getWorldPosition(V3()),tmp=V3();
  // a hand is placed by its target, the side the elbow points to, the direction of the palm and the curl of the fingers
  function arm(s,o){const r=rest[s];put('clav'+s,Q().setFromAxisAngle(V3(0,0,1),0).premultiply(world.chest));bone['clav'+s].updateWorldMatrix(true,true);const S=wp('arm'+s),pt=o.point||0,b=r.b+r.t*.97*pt,d=o.to.clone().sub(S);const L=Math.min(Math.max(d.length(),Math.abs(r.a-b)+.25),r.a+b-.02);d.normalize();
    const al=Math.acos(THREE.MathUtils.clamp((r.a*r.a+L*L-b*b)/(2*r.a*L),-1,1)),pole=o.pole.clone().addScaledVector(d,-o.pole.dot(d)).normalize();const u=d.clone().multiplyScalar(Math.cos(al)).addScaledVector(pole,Math.sin(al)),f=d.clone().multiplyScalar(L).addScaledVector(u,-r.a).normalize(),h=V3().crossVectors(pole,d).negate();
    // the elbow bends towards the side opposite the pole
    const hinge=V3().crossVectors(u,f);if(hinge.length()<.04)hinge.copy(V3().crossVectors(pole,d).negate());hinge.normalize();
    put('arm'+s,turn(r.u,r.hinge,u,hinge));const qf=turn(r.f,r.hinge,f,hinge);const palm=o.palm.clone().addScaledVector(f,-o.palm.dot(f)).normalize(),fl=o.wrist||0,hd=f.clone().multiplyScalar(Math.cos(fl)).addScaledVector(palm,Math.sin(fl)),pl=palm.clone().multiplyScalar(Math.cos(fl)).addScaledVector(f,-Math.sin(fl));
    const qh=turn(r.h.clone().normalize().lerp(tmp.copy(r.tipd).normalize(),pt),r.palm,hd,pl);put('fore'+s,qf);const qs=turn(r.f,r.palm,f,palm);put('twist'+s,qf.clone().slerp(qs,.62));put('hand'+s,qh);
    const c=o.curl,ax=V3().crossVectors(r.h,r.palm).normalize(),cr=(n,a)=>bone[n+s].quaternion.setFromAxisAngle(ax,a);mx=(a,b)=>a+(b-a)*pt;cr('ind1',mx(c*.8,-.05));cr('ind2',mx(c*1.1,.02));cr('fin1',mx(c,1.25));cr('fin2',mx(c*1.25,1.6));cr('thumb1',mx(c*.3,.5));cr('thumb2',mx(c*.4,.6))}
  function leg(s,o){const r=rest[s],k=M[s],up=o.up,out=.07+(o.out||0),d=V3(k*Math.sin(out)*Math.cos(up),Math.sin(up),Math.cos(out)*Math.cos(up)).normalize(),kn=o.knee||0,e=up-kn,d2=V3(k*Math.sin(out)*Math.cos(e),Math.sin(e),Math.cos(out)*Math.cos(e)).normalize();const ro=.12+(o.roll||0),f=V3(k*Math.sin(ro),Math.cos(ro),0);
    put('leg'+s,turn(r.thigh,V3(0,0,1),d,f));put('shin'+s,turn(r.shin,V3(0,0,1),d2,f));bone['foot'+s].quaternion.setFromAxisAngle(X,o.drop||0);keep('foot'+s)}
  function trunk(o){const l=o.lean||0,z=a=>Q().setFromAxisAngle(V3(0,.8,.6),a),br=.008*Math.sin((o.t||0)*1.5);G.position.set(0,0,0);
    put('root',z(-l*.35).multiply(rx(-Math.PI/2+.10)));put('spine1',z(-l*.6).multiply(rx(-Math.PI/2+.30)));put('spine2',z(-l*.85).multiply(rx(-Math.PI/2+.48+br)));put('chest',z(-l).multiply(rx(-Math.PI/2+.60+br)));put('neck',z(-l*1.1).multiply(rx(-Math.PI/2+.72)));
    put('head',z(-l*1.2).multiply(Q().setFromAxisAngle(V3(0,1,0),o.turn||0)).multiply(rx(-Math.PI/2+.92+(o.nod||0))));
    bone.root.position.set(0,1.18,HIP);G.updateMatrixWorld(true)}
  return{G,bed,ov,head:hd,bone,rest,at:wp,trunk,arm,leg,gown,skin,cloth}}

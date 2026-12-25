// Draws the 3D patient: the whole body in one canvas and the face in another, both from a single WebGL renderer.
// The version in this script's address is passed on to the data, so a browser never mixes old and new files.
const P3V=(document.currentScript.src.match(/\?.*$/)||[''])[0];
function Patient3D(bodyBox,faceBox,ready){
  const canvas=box=>{const c=document.createElement('canvas');c.className='p3';c.setAttribute('aria-hidden','true');box.prepend(c);return{c,x:c.getContext('2d'),box,w:0,h:0}};
  let R;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return null}
  R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.8;R.setClearColor(0,0);R.setPixelRatio(1);
  const small=Math.min(innerWidth,innerHeight)<700,ms=small?1024:2048;
  const env=(()=>{const s=new THREE.Scene();s.background=new THREE.Color(.42,.44,.46);for(const[x,y,z,w,h,b]of[[-7,6,7,5,5,9],[8,3,5,3,6,2.5],[0,9,-2,8,4,2],[0,-8,0,14,14,.25]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(b,b,b*.98),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}const g=new THREE.PMREMGenerator(R),t=g.fromScene(s,.03).texture;g.dispose();return t})();
  const sun=(s,c,i,p,box)=>{const l=new THREE.DirectionalLight(c,i);l.position.set(...p);if(box){l.castShadow=true;l.shadow.mapSize.set(ms,ms);Object.assign(l.shadow.camera,box.cam);l.shadow.bias=box.bias;l.shadow.normalBias=box.nb;l.shadow.radius=box.r}s.add(l)};
  const fs=new THREE.Scene(),bs=new THREE.Scene();fs.environment=bs.environment=env;
  sun(fs,0xfff3e6,1.7,[-22,26,42],{cam:{left:-15,right:15,top:17,bottom:-20,near:10,far:90},bias:-.0006,nb:.06,r:5});sun(fs,0xdfeaff,.5,[30,6,30]);sun(fs,0xffffff,.8,[12,20,-30]);
  sun(bs,0xfff3e6,1.7,[-9,22,10],{cam:{left:-9,right:9,top:11,bottom:-11,near:5,far:50},bias:-.0008,nb:.03,r:4});sun(bs,0xdfeaff,.5,[10,6,14]);
  const fc=new THREE.PerspectiveCamera(20,.8,10,300),bc=new THREE.PerspectiveCamera(14,.8,10,200);
  let F,B,head,cb,cf;const api={ok:false};
  const get=u=>fetch(u+P3V).then(r=>{if(!r.ok)throw Error(u);return r.json()}),tex=u=>new Promise((r,j)=>new THREE.TextureLoader().load(u+P3V,r,undefined,j));
  Promise.all([get('face.json'),get('body.json'),tex('skin.jpg'),tex('skinbump.jpg')]).then(([fd,bd,skin,bump])=>{skin.encoding=THREE.sRGBEncoding;skin.anisotropy=bump.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
    F=FaceModel(fd,{skin,bump});head=F.make(true);fs.add(head.G);B=BodyModel(bd,F);bs.add(B.G,B.bed);cb=canvas(bodyBox);cf=canvas(faceBox);api.body=B;api.ok=true;api.nose=new THREE.Vector3(...fd.lm.nose).multiplyScalar(.1).add(B.head.G.position);ready(true)}).catch(e=>{console.warn('3D patient not available:',e.message);ready(false)});
  R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();api.ok=false;ready(false)});
  R.domElement.addEventListener('webglcontextrestored',()=>{if(B){api.ok=true;ready(true)}});
  const view=o=>{const r=o.box.getBoundingClientRect();return r.width&&r.bottom>-40&&r.top<innerHeight+40?r:null};
  function paint(o,scene,cam,ratio){const d=Math.min(devicePixelRatio||1,2),w=Math.round(o.box.clientWidth*d),h=Math.round(w*ratio);if(o.w!==w||o.h!==h){o.c.width=o.w=w;o.c.height=o.h=h;const W=Math.max(cb.w,cf.w,1),H=Math.max(cb.h,cf.h,1);R.setSize(W,H,false)}
    const H=R.domElement.height;F.uni.dpr.value=B.ov.dpr.value=d;cam.aspect=w/h;cam.updateProjectionMatrix();R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.setScissorTest(true);R.clear();R.render(scene,cam);o.x.clearRect(0,0,w,h);o.x.drawImage(R.domElement,0,H-h,w,h,0,0,w,h)}
  const zero=new THREE.Vector2(),keep={W:new THREE.Vector2(),P:new THREE.Vector2(),V:new THREE.Vector2()};
  api.inView=()=>({face:!!view(cf),body:!!view(cb)});
  api.set=f=>F.set(f);
  // zoom: 0 shows the whole face, 1 looks into the open mouth
  api.face=(zoom,tilt)=>{head.G.rotation.x=-.16*tilt;for(const s of'LR'){const[l,h]=F.lids(head,s);F.eyeM[s].u.shade.value.set(l,h,0,0)}for(const k of'WPV')F.uni['f'+k].value.copy(zero);
    const w=22+(12.5-22)*zoom,h=w*330/272,y=(3.74-.078*h)*(1-zoom)+(-5.2)*zoom,d=80;fc.fov=2*Math.atan(h/2/(d-8))*180/Math.PI;fc.position.set(0,y,d);fc.lookAt(0,y,0);paint(cf,fs,fc,330/272)};
  // az, el turn the view round the bed; wide steps back when limbs are raised
  api.drawBody=(az,el,wide,over)=>{for(const k of'WPV')F.uni['f'+k].value.set(...over[k]);for(const s of'LR')F.eyeM[s].u.shade.value.set(-99,99,0,0);
    const h=16.1+wide*1.6,d=70,t=new THREE.Vector3(0,1.8+wide*.85,.9-wide*.35);bc.fov=2*Math.atan(h/2/d)*180/Math.PI;bc.position.set(t.x+d*Math.cos(el)*Math.sin(az),t.y+d*Math.sin(el),t.z+d*Math.cos(el)*Math.cos(az));bc.lookAt(t);paint(cb,bs,bc,1.3)};
  return api}

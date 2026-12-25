// The simulated patient: whole body, face and eyes, and what the patient sees.
// It is drawn in 3D (patient3d.js); the flat drawing stands in where 3D cannot run.
// Screen left is the patient's right. Every deficit scales with K (0 = healthy, 1 = stroke).
function Patient(E){
  let S=null,p={},K=1,H=false,test='rest',t0=0,look={x:0,y:0,auto:true},LX=0,LY=0,fast=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const m={L:1,R:-1},W={L:[0,0,0],R:[0,0,0]},sd=s=>s==='i'?S.side:s==='c'?(S.side==='L'?'R':'L'):s;
  const A=(e,o)=>{for(const k in o)e.setAttribute(k,o[k])},$=(r,s)=>r.querySelector(s),f1=v=>v.toFixed(1),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
  /* body */
  const limb=(s,n)=>`<g class="lb" data-l="${n}${s}"><path class="sk"/><path class="wk"/><path class="pn"/><path class="tc"/></g>`;
  E.body.innerHTML=`<svg viewBox="0 0 400 520" role="img" aria-label="Whole body view of the patient lying in bed">
  <defs><pattern id="hp" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="7" fill="#e2701c"/></pattern><pattern id="ht" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2.1" fill="#0b8f86"/><circle cx="7.5" cy="7.5" r="1.6" fill="#0b8f86"/></pattern></defs>
  <rect class="bed" x="62" y="6" width="276" height="510" rx="16"/><rect class="pil" x="122" y="14" width="156" height="78" rx="22"/><path class="fold" d="M66 480C140 470 250 492 334 474"/>
  <text class="ori" x="4" y="24" text-anchor="start">Right</text><text class="ori" x="396" y="24" text-anchor="end">Left</text>
  <g id="bodyg">${limb('R','l')}${limb('L','l')}<path class="neck" d="M187 92V124H213V92Z"/><path class="gown" d="M152 122C176 112 224 112 248 122C258 128 260 150 256 176L254 262C258 300 262 330 262 352C226 362 174 362 138 352C138 330 142 300 146 262L144 176C140 150 142 128 152 122Z"/><path class="hem" d="M183 116C190 130 210 130 217 116"/>
  <g data-l="tR"><path class="pn" d="M200 122L152 126C142 132 142 150 145 176L147 262C143 300 139 330 139 350C160 357 180 359 200 359Z"/><path class="tc" d="M200 122L152 126C142 132 142 150 145 176L147 262C143 300 139 330 139 350C160 357 180 359 200 359Z"/></g><g data-l="tL"><path class="pn" d="M200 122L248 126C258 132 258 150 255 176L253 262C257 300 261 330 261 350C240 357 220 359 200 359Z"/><path class="tc" d="M200 122L248 126C258 132 258 150 255 176L253 262C257 300 261 330 261 350C240 357 220 359 200 359Z"/></g>
  ${limb('R','a')}${limb('L','a')}
  <g id="bh"><path class="hair" d="M165 62C160 20 240 20 235 62C240 74 236 84 232 84H168C164 84 160 74 165 62Z"/><ellipse class="skf" cx="200" cy="66" rx="29" ry="36"/><g data-l="fR"><path class="pn" d="M200 30C178 30 171 48 171 66C171 88 186 102 200 102Z"/><path class="tc" d="M200 30C178 30 171 48 171 66C171 88 186 102 200 102Z"/></g><g data-l="fL"><path class="pn" d="M200 30C222 30 229 48 229 66C229 88 214 102 200 102Z"/><path class="tc" d="M200 30C222 30 229 48 229 66C229 88 214 102 200 102Z"/></g><path class="fl" id="be" d=""/><path class="fl" id="bm" d=""/></g></g>
  <g id="bl"></g></svg>`;
  const B=E.body,L={};E.body.classList.add('wait');E.face.classList.add('wait');B.querySelectorAll('[data-l]').forEach(g=>L[g.dataset.l]=g);
  function labels(){if(H){$(B,'#bl').innerHTML='';E.key.innerHTML='<span>No weakness or numbness on the body</span>';return}let h='';const word=(s)=>{const o=[[],[],[]];const w=W[s],[f,a,l]=w,ax=axis(s);const ww=v=>v>=.9?'Paralysed':v>=.5?'Weak':v>=.15?'Slightly weak':'';
      if(l7()===s)o[0].push('Face palsy');else if(ww(f))o[0].push(f>=.9?'Paralysed':'Weak face');if(p.deaf&&sd(p.deaf)===s)o[0].push('Deaf');
      if(ww(a))o[1].push(ww(a));if(ww(l))o[2].push(ww(l));if(ax){o[1].push('Clumsy');o[2].push('Clumsy')}if(p.hand&&sd(p.hand)===s)o[1].push('Clumsy hand');if(p.mv&&s===sd('c')){o[1].push(p.mv==='ballism'?'Flinging':'Tremor');if(p.mv==='ballism')o[2].push('Flinging')}if(p.reach)o[1].push('Misses');if(p.burn&&s===sd('c'))o[1].push('Burning later');return o};
    for(const s of'RL'){const x=s==='R'?4:396,an=s==='R'?'start':'end',w=word(s);[[70],[236],[430]].forEach(([y],i)=>w[i].forEach((q,j)=>h+=`<text x="${x}" y="${y+j*25}" text-anchor="${an}">${q}</text>`))}$(B,'#bl').innerHTML=h;
    const has=k=>Object.keys(p[k]||{}).length;E.key.innerHTML=(Object.values(W).flat().some(v=>v>.1)||l7()?'<span class="kw">Weak</span>':'')+(has('pin')?'<span class="kp">No pain or temperature</span>':'')+(has('vib')?'<span class="kt">No vibration or position sense</span>':'')||'<span>No weakness or numbness on the body</span>'}
  const l7=()=>p.l7?sd(p.l7):null,axis=s=>{for(const k in p.ax||{})if(sd(k)===s)return p.ax[k];return 0};
  const lost=(k,s,z)=>{for(const q in p[k]||{})if(sd(q)===s&&p[k][q].includes(z))return 1;return 0};
  function ik(sx,sy,tx,ty,a,b,out){let dx=tx-sx,dy=ty-sy,d=cl(Math.hypot(dx,dy),12,a+b-.5);const g=Math.atan2(dy,dx),al=Math.acos(cl((a*a+d*d-b*b)/(2*a*d),-1,1));const u=g+al*out;return[sx+a*Math.cos(u),sy+a*Math.sin(u),sx+d*Math.cos(g),sy+d*Math.sin(g)]}
  const nz=(t,q)=>Math.sin(t*2.1+q)+Math.sin(t*3.7+q*2.3)*.6+Math.sin(t*5.9+q*1.7)*.35;
  function body(t){const T=t-t0,cy=T%6;const lean=p.lean?m[sd(p.lean)]*K*6:0;A($(B,'#bodyg'),{transform:`rotate(${f1(lean)} 200 330)`});
    for(const s of'LR'){const k=m[s],[wf,wa,wl]=W[s].map(v=>v*K),ax=axis(s)*K;
      let rx=200+k*78,ry=262,tx=rx,ty=ry;const sh=[200+k*47,140];
      if(test==='arms'){const up=ss(.4,1.6,cy)*(1-ss(5.2,6,cy)),pw=cl(1-wa*1.15,0,1),drift=wa>.05?ss(1.8,4.6,cy)*cl(.25+wa*1.4,0,1):0,g=up*pw*(1-drift);const th=g*2.35;tx=sh[0]+k*Math.sin(.32+th)*118;ty=sh[1]+Math.cos(.32+th)*122;if(p.reach)tx+=0}
      else if(test==='nose'){const ah=Math.max(ax,p.hand&&sd(p.hand)===s?.18*K:0),turn=Math.floor(T/5)%2?'L':'R';if(turn===s){const c=T%5,g=.5-.5*Math.cos(c/5*Math.PI*4),nx=200,ny=74,ox=200+k*112,oy=150;tx=ox+(nx-ox)*g;ty=oy+(ny-oy)*g;const near=.35+.65*g;tx+=nz(t*2.2,k)*11*ah*near;ty+=nz(t*2.2+4,k)*9*ah*near;if(p.reach){tx+=k*26*(1-g)*K;ty+=18*(1-g)*K}const e=ss(0,.35,c)*(1-ss(4.6,5,c));tx=rx+(tx-rx)*e;ty=ry+(ty-ry)*e;tx+=(rx-tx)*cl(wa*1.1,0,1);ty+=(ry-ty)*cl(wa*1.1,0,1)}}
      if(p.mv&&s===sd('c')){if(p.mv==='ballism'){const q=t*1.5;tx+=K*(k*26+nz(q,1)*42);ty+=K*(-46+nz(q*1.15,5)*66)}else{tx+=Math.sin(t*22)*3.4*K;ty+=Math.cos(t*22)*2.4*K+nz(t*.5,2)*4*K}}
      if(p.slow&&(test!=='rest')){tx=rx+(tx-rx)*(1-.35*K);ty=ry+(ty-ry)*(1-.35*K)}
      const[ex,ey,hx,hy]=ik(...sh,tx,ty,66,66,-k);const d=`M${f1(sh[0])} ${f1(sh[1])}L${f1(ex)} ${f1(ey)}L${f1(hx)} ${f1(hy)}`;
      let la=.05,kn=0;if(test==='legs'){const up=ss(.4,1.5,cy)*(1-ss(5,5.9,cy)),pw=cl(1-wl*1.15,0,1),dr=wl>.05?ss(1.8,4.2,cy)*cl(.2+wl,0,1):0;la+=up*pw*(1-dr)*.42;la+=nz(t*2,k*2)*.035*ax*up;kn=.1*up}
      if(p.mv==='ballism'&&s===sd('c')){la+=K*(.2+nz(t*1.4,3)*.13);kn+=K*(.12+nz(t*1.8,7)*.16)}
      const hx0=200+k*28,hy0=338,kx=hx0+k*Math.sin(la)*78,ky=hy0+Math.cos(la)*78,fx=kx+k*Math.sin(la-kn)*72,fy=ky+Math.cos(la-kn)*72,ld=`M${f1(hx0)} ${hy0}L${f1(kx)} ${f1(ky)}L${f1(fx)} ${f1(fy)}`+`l${f1(k*(6+wl*7))} ${f1(11-wl*3)}`;
      for(const[n,dd,w]of[['a',d,wa],['l',ld,wl]]){const g=L[n+s];for(const q of g.children)q.setAttribute('d',dd);g.children[1].style.opacity=cl(w*.9,0,.8);g.children[2].style.opacity=lost('pin',s,n)*K;g.children[3].style.opacity=lost('vib',s,n)*K}
      for(const z of'tf'){const g=L[z+s];g.children[0].style.opacity=lost('pin',s,z)*K*.85;g.children[1].style.opacity=lost('vib',s,z)*K*.9}}
    const dR=faceW('R')*4,dL=faceW('L')*4,op=E._lid??1;A($(B,'#bm'),{d:`M189 ${f1(84+dR)}Q200 88 211 ${f1(84+dL)}`});A($(B,'#be'),{d:op<.35?'M183 62h10M207 62h10':'M188 60v5M212 60v5'})}
  const faceW=s=>Math.max(W[s][0],l7()===s?1:0)*K;
  /* face */
  const eye=s=>{const x=150+m[s]*45;return`<g data-e="${s}"><clipPath id="cl${s}"><path/></clipPath><path class="sc"/><g clip-path="url(#cl${s})"><circle class="ir" r="12.5" cy="0"/><circle class="pu"/><circle class="gl" r="2.4"/></g><path class="ld"/><path class="br"/></g>`};
  E.face.innerHTML=`<svg viewBox="14 0 272 330" role="img" aria-label="Close view of the patient's face"><path class="neck" d="M112 270V330H188V270Z"/><path class="hair" d="M52 150C30 40 100 14 150 16C200 14 270 40 248 150C256 176 248 200 240 206H60C52 200 44 176 52 150Z"/><path class="skf" d="M60 170C44 166 44 206 64 208ZM240 170C256 166 256 206 236 208Z"/><path class="skf" d="M66 128C68 66 110 52 150 52C190 52 232 66 234 128C240 200 218 246 192 274C174 292 126 292 108 274C82 246 60 200 66 128Z"/><path class="fh" d="M66 128C70 62 112 34 150 40C196 34 230 66 234 128C222 88 196 72 150 74C104 72 78 88 66 128Z"/>
  <g class="wr" id="wrR"><path d="M96 88Q118 80 142 86M92 99Q116 91 142 96"/></g><g class="wr" id="wrL"><path d="M158 86Q182 80 204 88M158 96Q184 91 208 99"/></g>
  ${eye('R')}${eye('L')}<path class="nose" d="M144 150C142 176 134 190 132 200C136 208 164 208 168 200C166 190 158 176 156 150"/><path class="nl" id="nlR"/><path class="nl" id="nlL"/><g id="mth"><path class="cav"/><path class="tng"/><path class="pal"/><path class="uv"/><path class="lip"/></g><g id="fin"><circle r="9"/></g><text class="ori" x="22" y="322" text-anchor="start">Right</text><text class="ori" x="278" y="322" text-anchor="end">Left</text></svg>`;
  const F=E.face,ey={L:$(F,'[data-e=L]'),R:$(F,'[data-e=R]')};
  const st={L:{x:0,y:0},R:{x:0,y:0}};
  function face(t,dt){const T=t-t0;
    if(look.auto){const q=(t%14)/14*8,i=Math.floor(q),P=[[0,0],[1,0],[0,0],[-1,0],[0,0],[0,1],[0,0],[0,-1]][i];look.x=P[0];look.y=P[1]}
    LX+=(look.x-LX)*Math.min(1,dt*5);LY+=(look.y-LY)*Math.min(1,dt*5);
    let gx=LX,gy=LY;const g=p.g||{};if(p.stare){gx+=(.15*Math.sin(t*.7)-gx)*K;gy+=(0-gy)*K}if(p.apr){gx+=(.6*Math.sin(Math.floor(t/2.6)*2.4)-gx)*K;gy+=(.4*Math.sin(Math.floor(t/2.6)*5.1)-gy)*K}
    if(g.rest){const r=m[sd(g.rest)],a=g.ra||.75;if(gx*r<a)gx+=((Math.max(gx*r*.3+a*.7,.3)*r)-gx)*K}
    for(const q of['i','c','L','R'])if(g[q]!==undefined){const d=m[sd(q)];if(gx*d>g[q])gx+=(g[q]*d-gx)*K}
    if(g.u!==undefined&&gy>g.u)gy+=(g.u-gy)*K;if(g.d!==undefined&&-gy>g.d)gy+=(-g.d-gy)*K;
    let jx=0;if(p.ny){const d=m[sd(p.ny)],c=(t*2.6)%1,s=(c<.82?-c/.82:(-1+(c-.82)/.18))+.5;jx=s*d*.17*K*(1+.5*Math.max(0,LX*d))}
    const bl=(t%4.3)<.16?1:0;let lidmin=0;
    for(const s of'LR'){const k=m[s],e=Object.assign({in:1,out:1,up:1,dn:1,rx:0,ry:0,pt:0,pu:1},eS(s)),G=ey[s];const o=gx*k;const mix=(a,b)=>a+(b-a)*K;let x=o>=0?Math.max(mix(0,e.rx),mix(o,o*e.out)):mix(o,e.rx*(1-e.in)+o*e.in);if(o>=0&&e.rx<0)x=mix(o,e.rx+(o)*(e.out)+0);x*=k;let y=gy>=0?mix(gy,gy*e.up-e.ry*(1-e.up)):mix(gy,Math.min(gy*e.dn,-e.ry));
      if(p.abn&&sd(p.abn)===s&&o>.3){const c=(t*2.8)%1;x+=k*K*.13*((c<.8?-c/.8:-1+(c-.8)/.2))}
      if(p.crn&&LY>.3){const c=(t*1.9)%1;x-=k*K*.3*(c<.15?c/.15:1-(c-.15)/.85)*LY}
      x+=jx;st[s].x=x;st[s].y=y;const X=150+k*45,Y=140,horn=p.h&&sd(p.h)===s?K:0,seven=l7()===s?K:0;
      let pt=e.pt*K+horn*.22;const sl=(p.sleep||0)*K*(.8+.2*Math.sin(t*.8));pt=Math.max(pt,sl);if(test==='lid')pt=Math.min(pt,0);let op=1-pt;fs[s].bro=(e.pt>.5?.35*K:0);const shut=test==='shut'?ss(.2,.6,T)*(1-ss(3.6,4,T%5)):0;const c=Math.max(shut,bl);op*=1-c*(1-seven*.55);if(test==='brow'&&!seven)op=Math.min(1.12,op+.08);lidmin=Math.max(lidmin,op);Object.assign(fs[s],{op,shut,bl:c,seven});
      const top=-13*op-(-6*(1-op))*0+9*(1-op),bot=10-seven*-2.5-c*(1-seven)*1;const sh=`M${X-26} ${Y+2}Q${X} ${f1(Y+top*1.75)} ${X+26} ${Y+2}Q${X} ${f1(Y+bot*1.7)} ${X-26} ${Y+2}Z`;
      A(G.firstElementChild.firstElementChild,{d:sh});A($(G,'.sc'),{d:sh});const cx=X+cl(x,-1.15,1.15)*13.5,cy=Y+1-y*8.5;const pr=fs[s].pr=5*(1+(e.pu-1)*K)*(1-horn*.42)*(op<.2?1:1);A($(G,'.ir'),{cx:f1(cx),cy:f1(cy)});A($(G,'.pu'),{cx:f1(cx),cy:f1(cy),r:f1(pr)});A($(G,'.gl'),{cx:f1(cx-3.5),cy:f1(cy-4)});
      A(G.querySelector('.ld'),{d:`M${X-27} ${Y+2}Q${X} ${f1(Y+top*1.75)} ${X+27} ${Y+2}M${X-22} ${f1(Y-8)}Q${X} ${f1(Y-21-(1-pt)*2)} ${X+22} ${f1(Y-8)}`});
      const br=(test==='brow'?-11*ss(.1,.5,T%3.5)*(1-ss(2.6,3,T%3.5)):0)*(1-seven)*(p.mute?1-K:1)+seven*6-(e.pt>.5?4*K:0);fs[s].up=(test==='brow'?ss(.1,.5,T%3.5)*(1-ss(2.6,3,T%3.5)):0)*(1-seven)*(p.mute?1-K:1);A($(G,'.br'),{d:`M${X-26} ${f1(Y-32+br+(k<0?0:0))}Q${X} ${f1(Y-43+br)} ${X+26} ${f1(Y-32+br)}`});$(F,'#wr'+s).style.opacity=test==='brow'?cl(-br/11,0,1):0}
    E._lid=lidmin;
    for(const s of'LR')Object.assign(fs[s],{x:st[s].x,y:st[s].y});
    // mouth
    const act=['smile','ah','tongue'].includes(test)?ss(.1,.6,T%4)*(1-ss(3.2,3.7,T%4)):0,mt=p.mute?1-K:1,co={};
    for(const s of'LR'){const w=faceW(s),k=m[s];const sm=test==='smile'?act*(1-w)*mt:0;fs[s].sm=sm;fs[s].w=w;co[s]=[150+k*(33+sm*13)-(k*w*(test==='smile'?act*3:0)),236+w*8-sm*12];A($(F,'#nl'+s),{d:`M${150+k*24} 204Q${150+k*(38+sm*8)} ${212-sm*3} ${150+k*(43+sm*8)} ${230-sm*4}`});$(F,'#nl'+s).style.opacity=(.35+.55*sm)*(1-w*.95)}
    const spk=E._say?E._say(performance.now()):0;const M=$(F,'#mth'),shx=(co.L[0]+co.R[0]-300)*.35,o=(test==='ah'?22:test==='tongue'?15:0)*act*mt+spk*2.1+(p.w&&Math.max(faceW('L'),faceW('R'))>.8?1:0),sm=test==='smile'?act*mt:0,mx=150+shx;
    Object.assign(fs,{o,spk,act,mt});
    const lip=`M${f1(co.R[0])} ${f1(co.R[1])}Q${f1(mx)} ${f1(238-o+sm*6-4)} ${f1(co.L[0])} ${f1(co.L[1])}Q${f1(mx)} ${f1(244+o*1.7+sm*13)} ${f1(co.R[0])} ${f1(co.R[1])}Z`;
    A($(M,'.lip'),{d:lip});A($(M,'.cav'),{d:lip});$(M,'.cav').style.fill=sm>.3&&o<3?'var(--teeth)':'';
    const tg=p.tg?m[sd(p.tg)]*K:0,out=test==='tongue'?act*mt:0;fs.tg=[out,tg];A($(M,'.tng'),{d:out>.05?`M${mx-15} 240C${mx-16} ${f1(240+14*out)} ${f1(mx-15+tg*24)} ${f1(240+38*out)} ${f1(mx+tg*30)} ${f1(240+40*out)}C${f1(mx+15+tg*24)} ${f1(240+38*out)} ${mx+16} ${f1(240+12*out)} ${mx+15} 240Z`:'M0 0'});
    const uv=p.uv?m[sd(p.uv)]*K:0,a=test==='ah'?act*mt:0;fs.pal=[a>.12?1:0,a,uv];$(M,'.uv').style.opacity=$(M,'.pal').style.opacity=a>.5?1:0;const yR=228+(uv>0?5:0)*Math.abs(uv),yL=228+(uv<0?5:0)*Math.abs(uv);A($(M,'.pal'),{d:`M128 ${f1(yR+7)}Q139 ${f1(yR-3)} ${f1(150+uv*7)} ${f1(232)}Q161 ${f1(yL-3)} 172 ${f1(yL+7)}`});A($(M,'.uv'),{d:`M${f1(150+uv*7)} 231L${f1(150+uv*12)} 243`});
    A($(F,'#fin'),{transform:`translate(${f1(150+LX*112)},${f1(140-LY*105)})`});E.eyes.textContent=misal()}
  const eS=s=>{for(const q in p.e||{})if(sd(q)===s)return p.e[q];return{}};
  const misal=()=>{const d=Math.abs(st.L.x-st.R.x);if(K<.5)return'Both eyes move together.';const a=look.x>.5?'left':look.x<-.5?'right':look.y>.5?'up':look.y<-.5?'down':'straight ahead';return`Asked to look ${a}: `+(d>.22?'the eyes point in different directions.':Math.abs(look.x)>.5&&(st.L.x*look.x<.25)?'neither eye gets there.':look.y>.5&&st.L.y<.3?'the eyes stay down.':look.y<-.5&&st.L.y>-.3?'the eyes stay up.':'the eyes move together.')};
  /* the same findings carried over to the 3D patient */
  const fs={L:{},R:{}},P3=window.THREE&&window.Patient3D?Patient3D(E.body,E.face,ok=>{for(const b of[E.body,E.face]){b.classList.remove('wait');b.classList.toggle('g3',ok)}document.getElementById('flat').hidden=ok}):null;
  if(!P3){for(const b of[E.body,E.face])b.classList.remove('wait');document.getElementById('flat').hidden=false}
  let odd=false,zoom=0,wide=0,az=0,el=.74,az1=0,el1=.74;
  function face3(t,dt){const w={},f={w,eye:{},tongue:fs.tg,palate:fs.pal,wr:[fs.L.up,fs.R.up],fo:[0,0]};
    for(const s of'LR'){const q=fs[s],i=s==='L'?0:1,cl1=v=>cl(v,0,1),tight=q.shut*(1-q.seven);
      w['eyeBlink'+s]=cl1(1-q.op);w['eyeWide'+s]=.45*cl1(q.op)+Math.max(0,q.op-1)*2.5+.28*q.seven*(1-q.bl*.4);w['eyeLookDown'+s]=cl1(-q.y)*.75*(1-cl1(1-q.op));w['eyeLookUp'+s]=cl1(q.y)*q.op;w['eyeWide'+s]+=cl1(q.y)*.35*q.op;
      w['browInnerUp'+s]=q.up*.95+q.bro*.7;w['browOuterUp'+s]=q.up+q.bro;w['browDown'+s]=.42*q.seven+.35*tight;w['eyeSquint'+s]=tight*.6+q.sm*.3;w['cheekSquint'+s]=tight*.55+q.sm*.5;w['noseSneer'+s]=tight*.2;
      w['mouthSmile'+s]=q.sm*.95-.16*q.w;w['mouthUpperUp'+s]=q.sm*.3;w['mouthDimple'+s]=q.sm*.25;w['mouthFrown'+s]=.62*q.w;w['mouthLowerDown'+s]=q.sm*.18+.12*q.w;
      f.fo[i]=(.55+.45*q.sm)*(1-q.w*.95);const roll=q.seven*Math.max(q.bl,0)*.8;
      f.eye[s]={x:cl(q.x,-1.25,1.25)*.56,y:cl(q.y,-1.2,1.2)*(q.y>0?.31:.42)+roll*.45,p:.17*q.pr/5*(q.pr>5?.92:1)}}$(F,'#fin').style.opacity=1-Math.min(1,zoom*2.5);
    const d=fs.L.w-fs.R.w,smile=Math.max(fs.L.sm,fs.R.sm);w[d>0?'mouthRight':'mouthLeft']=Math.abs(d)*(.12+.38*smile);
    const o=test==='ah'?fs.act*fs.mt:test==='tongue'?fs.act*fs.mt*.45:0,sp=Math.min(1,fs.spk/9);w.jawOpen=cl(o+sp*.38+smile*.10,0,1);w.tongueDown=test==='ah'?o:0;w.mouthFunnel=sp*(.25+.25*Math.sin(t*9));w.mouthPucker=sp*.2*(1+Math.sin(t*6.3));
    if(p.mute)w.jawOpen=Math.max(w.jawOpen,.06*K);
    zoom+=((test==='ah'?1:test==='tongue'?.35:0)-zoom)*Math.min(1,dt*4);P3.set(f)}
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function body3(t,dt){const b=P3.body,T=t-t0,cy=T%6,lift=test==='arms'||test==='nose'||p.mv==='ballism';wide+=((lift?1:0)-wide)*Math.min(1,dt*3);az+=(az1-az)*Math.min(1,dt*8);el+=(el1-el)*Math.min(1,dt*8);
    b.trunk({lean:p.lean?m[sd(p.lean)]*K*.17:0,t});const nose=b.bone.head.localToWorld(P3.nose.clone().add(V(0,0,.05)));
    for(const s of'LR'){const k=m[s],[,wa,wl]=W[s].map(v=>v*K),ax=axis(s)*K,S=b.at('arm'+s),n=q=>nz(t*2.2+q,k);
      const at=V(k*3.15,.42,1.0),o={to:at.clone(),pole:V(k,.1,-.5),palm:V(-k*.25,-1,0),curl:.32+.22*wa,point:0};
      if(test==='arms'){const up=ss(.4,1.6,cy)*(1-ss(5.2,6,cy)),pw=cl(1-wa*1.15,0,1),drift=wa>.05?ss(1.8,4.6,cy)*cl(.25+wa*1.4,0,1):0,g=up*pw*(1-drift),r0=at.clone().sub(S),l0=r0.length(),d0=r0.normalize(),d1=V(k*.22,.90,.38).normalize(),a=d0.angleTo(d1);
        const dir=d0.clone().multiplyScalar(Math.sin((1-g)*a)).addScaledVector(d1,Math.sin(g*a)).normalize();o.to=S.clone().addScaledVector(dir,l0+(4.95-l0)*g);const h=ss(0,.5,g),pro=wa>.05?drift:0;
        o.pole=V(k,.1-.4*h,-.5+.3*h);o.palm.lerp(V(0,.2,-1),h).normalize().applyAxisAngle(dir,-k*pro*1.7*h);o.curl+=(.05+.35*pro-o.curl)*h;o.to.x+=n(0)*.10*ax*h;o.to.z+=n(3)*.10*ax*h}
      else if(test==='nose'){const ah=Math.max(ax,p.hand&&sd(p.hand)===s?.18*K:0),turn=Math.floor(T/5)%2?'L':'R';if(turn===s){const c=T%5,g=.5-.5*Math.cos(c/5*Math.PI*4),e=ss(0,.35,c)*(1-ss(4.6,5,c))*(1-cl(wa*1.1,0,1)),far=S.clone().add(V(k*2.9,3.6,3.2)),q=far.lerp(nose,g),near=.35+.65*g;
          q.x+=n(0)*.42*ah*near;q.y+=n(4)*.36*ah*near;q.z+=Math.abs(n(7))*.25*ah;if(p.reach){q.x+=k*1.3*(1-g)*K;q.y-=.9*(1-g)*K}
          o.to.lerp(q,e);o.to.y+=Math.sin(e*Math.PI)*.6;o.point=ss(.15,.8,e);o.pole=V(k,-.55*o.point,.2*o.point-.4);o.palm=V(-k*(.25+.75*o.point),-1+.75*o.point,-.5*o.point).normalize()}}
      if(p.mv&&s===sd('c')){if(p.mv==='ballism'){const q=t*1.5;o.to.add(V(k*(1.0+nz(q,1)*1.3)*K,(2.4+nz(q*1.15,5)*2.0)*K,(.4+nz(q*.9,8)*1.4)*K));o.to.y=Math.max(.45,o.to.y);o.curl=.2+.25*Math.abs(nz(q,3))*K;o.pole=V(k,.2,-.3);o.palm=V(-k*.4,-1,.6*nz(q*.7,4)).normalize()}else{o.to.x+=Math.sin(t*22)*.13*K;o.to.y+=(.12+Math.cos(t*22)*.09)*K;o.curl+=Math.sin(t*22)*.10*K;o.wrist=Math.cos(t*22)*.10*K}}
      if(p.slow&&test!=='rest')o.to.lerp(at,.35*K);
      b.arm(s,o);
      let la=0,kn=0;if(test==='legs'){const up=ss(.4,1.5,cy)*(1-ss(5,5.9,cy)),pw=cl(1-wl*1.15,0,1),dr=wl>.05?ss(1.8,4.2,cy)*cl(.2+wl,0,1):0;la=up*pw*(1-dr)*.48+nz(t*2,k*2)*.05*ax*up;kn=.08*up;if(ax)o.out=nz(t*1.7,k*3)*.05*ax*up}
      let out=o.out||0;if(p.mv==='ballism'&&s===sd('c')){la+=K*cl(.32+nz(t*1.4,3)*.2,0,.8);kn+=K*cl(.35+nz(t*1.8,7)*.3,0,1);out+=K*nz(t*1.1,2)*.10}
      b.leg(s,{up:-.085+Math.max(0,la)*1.0,knee:kn,out,roll:.62*wl,drop:.10+.18*wl})
      const q=k>0?['x','z']:['y','w'],O=b.ov;O.oW.value[q[0]]=wa;O.oW.value[q[1]]=wl;O.oP.value[q[0]]=lost('pin',s,'a')*K;O.oP.value[q[1]]=lost('pin',s,'l')*K;O.oV.value[q[0]]=lost('vib',s,'a')*K;O.oV.value[q[1]]=lost('vib',s,'l')*K;const c=k>0?'x':'y';O.tP.value[c]=lost('pin',s,'t')*K;O.tV.value[c]=lost('vib',s,'t')*K}
    b.G.updateMatrixWorld(true);const two=k=>[lost(k,'L','f')*K,lost(k,'R','f')*K];P3.drawBody(az,el,wide,{W:[faceW('L'),faceW('R')],P:two('pin'),V:two('vib')})}
  // drag sideways to turn the bed; a double click puts it back
  {let on=null;B.addEventListener('pointerdown',e=>{on=[e.clientX,e.clientY,az1,el1]});addEventListener('pointerup',()=>on=null);addEventListener('pointercancel',()=>on=null);B.addEventListener('pointermove',e=>{if(!on||!e.buttons)return;az1=cl(on[2]-(e.clientX-on[0])*.007,-1.2,1.2);if(e.pointerType==='mouse')el1=cl(on[3]+(e.clientY-on[1])*.005,.2,1.35)});B.addEventListener('dblclick',()=>{az1=0;el1=.74})}
  /* vision */
  E.view.innerHTML=`<svg viewBox="0 0 400 230" role="img" aria-label="What the patient sees"><defs><g id="scene"><rect width="400" height="230" fill="#e9dcc3"/><rect y="168" width="400" height="62" fill="#b98f63"/><g id="win"><rect x="22" y="24" width="84" height="96" fill="#8cc7dc" stroke="#fff" stroke-width="7"/><path d="M64 24V120M22 72H106" stroke="#fff" stroke-width="5"/></g><circle cx="318" cy="52" r="27" fill="#fff" stroke="#39434a" stroke-width="5"/><path d="M318 52V35M318 52L330 58" stroke="#39434a" stroke-width="4" stroke-linecap="round"/><path d="M148 230C150 168 170 154 200 154C230 154 250 168 252 230Z" fill="#fff"/><path d="M188 154L200 182L212 154Z" fill="#3f7f98"/><rect x="189" y="134" width="22" height="26" fill="#c98f6b"/><ellipse cx="200" cy="108" rx="28" ry="35" fill="#dba47e"/><path d="M170 104C166 62 234 62 230 104C222 84 184 82 170 104Z" fill="#4a2c22"/><circle cx="189" cy="106" r="3.2" fill="#2a1c18"/><circle cx="211" cy="106" r="3.2" fill="#2a1c18"/><path d="M190 124Q200 131 210 124" stroke="#7d3b30" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="36" y="150" width="78" height="8" fill="#7d5a3a"/><path d="M58 128h28v22h-28zM86 133c12 0 12 12 0 12" fill="#d8453f" stroke="#d8453f" stroke-width="2"/><g id="sign"><rect x="286" y="104" width="94" height="58" rx="5" fill="#fff" stroke="#39434a" stroke-width="2"/><g font-family="Georgia,serif" font-size="17" fill="#222" text-anchor="middle"><text class="wd" x="333" y="129">HOME</text><text class="wd" x="333" y="150">TODAY</text></g></g></g>
  <radialGradient id="rg"><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><linearGradient id="ng"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#fff"/></linearGradient><filter id="gs"><feColorMatrix type="saturate" values="0"/></filter>
  <mask id="vm" maskUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="350"><rect x="-60" y="-60" width="520" height="350" fill="#fff"/><g id="mh"></g></mask></defs><rect width="400" height="230" fill="#17191b"/><g mask="url(#vm)"><g id="s1"><use href="#scene"/></g><g id="s2"><use href="#scene"/></g></g><g id="hal"></g><circle id="fx" cx="200" cy="107" r="3" fill="none" stroke="#fff"/></svg>`;
  const Vw=E.view;
  function vset(){const v=p.v||{},M=$(Vw,'#mh');let h='';const half=s=>`<rect x="${s==='L'?-60:200}" y="-60" width="260" height="350" fill="#000"/>`;
    if(v.hh)h+=half(sd(v.hh))+(v.mac?'<circle cx="200" cy="107" r="26" fill="url(#rg)"/>':'');if(v.q)h+=`<rect x="${sd('c')==='L'?-60:200}" y="-60" width="260" height="167" fill="#000"/>`;if(v.blind)h+='<rect x="-60" y="-60" width="520" height="350" fill="#000"/>';if(v.bal)h+='<rect x="-60" y="-60" width="520" height="350" fill="#000"/><circle id="sp" r="40" fill="url(#rg)"/>';M.innerHTML=h;
    $(Vw,'#hal').innerHTML=v.hal?'<g id="hg" fill="#e9c6ff"><circle cx="90" cy="60" r="9"/><path d="M80 98C80 70 100 70 100 98Z"/><circle cx="126" cy="72" r="7"/><path d="M118 102C118 80 134 80 134 102Z"/></g>':'';
    const mv=v.mac&&!v.hal&&sd(v.hh)==='R';  $(Vw,'#sign').setAttribute('transform',mv?'translate(-262,-60)':'');$(Vw,'#win').style.display=mv?'none':'';Vw.querySelectorAll('.wd').forEach((w,i)=>w.textContent=v.alex&&!H?['ʎɅHϽ','ΓΦDΛЯ'][i]:['HOME','TODAY'][i]);
    const c=sd('c')==='L'?'left':'right';E.vtxt.textContent=H?'Vision is normal.':v.blind?'Nothing at all, although the patient describes a scene.':v.bal?'One object at a time. The rest is there but cannot be put together.':v.neg?`The ${c} half is missing, and the patient does not notice that it is. A field cut and neglect are separate problems: see the attention tests below.`:v.alex?`The ${c} half is missing. The sign sits in the half that is seen, yet its words cannot be recognised (drawn here as symbols).`:v.hal?`Half the scene is missing (both halves in some patients), with vivid figures that are not there.`:v.hh?`The ${c} half is missing in both eyes${v.mac?', but the centre is spared':''}.`:v.q?`The upper ${c} quarter is missing in both eyes.`:v.dip===2?(test==='lid'?'Double vision, now that the lid is lifted.':'Single vision, because the drooping lid covers one eye. Hold the lids open to see the double vision.'):v.dip?'Double vision, worse when looking in some directions.':v.spin?'The room spins.':'Vision is normal.'}
  function vis(t){const v=p.v||{},a=$(Vw,'#s1'),b=$(Vw,'#s2');$(Vw,'#mh').style.opacity=K;let tr='';if(v.spin){const c=(t*.9)%1;tr=`rotate(${f1((c<.8?c/.8:1-(c-.8)/.2)*13*K-6*K)} 200 107) scale(1)`}A(a,{transform:tr});const dip=v.dip===2?test==='lid':v.dip,dx=dip?(st.L.x-st.R.x)*-46*K:0,dy=dip?(st.L.y-st.R.y)*40*K:0;b.style.opacity=dip&&Math.hypot(dx,dy)>3?.5:0;A(b,{transform:`translate(${f1(dx)},${f1(dy)})`});
    const sp=$(Vw,'#sp');if(sp){const q=[[72,140],[200,107],[318,52],[333,132]][Math.floor(t/2.6)%4];A(sp,{cx:q[0],cy:q[1]})}const hg=$(Vw,'#hg');if(hg){hg.style.opacity=K*(.55+.35*Math.sin(t*1.3));A(hg,{transform:`translate(${f1(Math.sin(t*.6)*12)},0)`})}}
  const svg=$(F,'svg');const aim=e=>{const r=svg.getBoundingClientRect();look={x:cl((e.clientX-r.left-r.width/2)/(r.width*.41),-1,1),y:cl(-(e.clientY-r.top-r.height*.424)/(r.height*.32),-1,1),auto:false}};
  svg.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)aim(e)});svg.addEventListener('pointerdown',aim);svg.addEventListener('pointerleave',()=>look.auto=true);
  let last=0;
  return{set(s){S=s;p=s.p;W.L=[0,0,0];W.R=[0,0,0];for(const q in p.w||{})W[sd(q)]=p.w[q];labels();vset()},test(n){test=n;if(S)vset();t0=performance.now()/1000},look(x,y){look={x,y,auto:x===null}},sev(k){K=k},healthy(h){H=h;if(S){labels();vset()}},say(f){E._say=f},
    draw(now){const t=now/1000;if(!S)return;if(fast&&t-last<.25)return;const dt=Math.min(.3,t-last);last=t;face(t,dt);if(P3&&P3.ok){const v=P3.inView();if(v.face||v.body)face3(t,dt);
      // face and body take turns, so each frame draws only one of them
      odd=!odd;if(v.face&&(odd||fast||!v.body))P3.face(zoom,test==='ah'?fs.act||0:0);if(v.body&&(!odd||fast||!v.face))body3(t,dt*2)}else body(t);vis(t)}}}

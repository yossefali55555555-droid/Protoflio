import * as THREE from "three";

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const COL = { cy: 0x56d3f0, gr: 0x3fe094, pink: 0xe978a0, dim: 0x3a4a5a, white: 0xdfe9f2 };

// ---------- WebGL guard ----------
function webglOK(){
  try { const c=document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl")||c.getContext("experimental-webgl"))); }
  catch(e){ return false; }
}
if(!webglOK()){
  document.getElementById("webgl").style.display="none";
  document.getElementById("loader").style.display="none";
  document.getElementById("hint").style.display="none";
  document.getElementById("noWebgl").hidden=false;
  document.body.classList.add("nogl");
  document.body.prepend(document.querySelector(".topbar"), document.getElementById("noWebgl"));
  document.getElementById("scroll-spacer").style.display="none";
  throw new Error("no webgl");
}

// ---------- renderer / scene / camera ----------
const canvas = document.getElementById("webgl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:false, powerPreference:"high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x05080c, 1);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x05080c, 0.016);

const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 2000);
camera.position.set(0, 1.5, 16);

// lights
scene.add(new THREE.AmbientLight(0x30465c, 1.1));
const key = new THREE.PointLight(COL.cy, 2.2, 240, 2); key.position.set(10,16,20); scene.add(key);
const fill = new THREE.PointLight(COL.gr, 1.3, 260, 2); fill.position.set(-16,-8,10); scene.add(fill);
const cam2 = new THREE.PointLight(0x89b4d0, 1.0, 60, 2); camera.add(cam2); scene.add(camera);

// ---------- helpers ----------
const SPACING = 55;
const centerZ = i => -SPACING * i;

function glowSprite(color, size, opacity){
  const cv=document.createElement("canvas"); cv.width=cv.height=128;
  const g=cv.getContext("2d");
  const grad=g.createRadialGradient(64,64,0,64,64,64);
  const c=new THREE.Color(color);
  grad.addColorStop(0,`rgba(${c.r*255|0},${c.g*255|0},${c.b*255|0},1)`);
  grad.addColorStop(.25,`rgba(${c.r*255|0},${c.g*255|0},${c.b*255|0},.5)`);
  grad.addColorStop(1,"rgba(0,0,0,0)");
  g.fillStyle=grad; g.fillRect(0,0,128,128);
  const tex=new THREE.CanvasTexture(cv);
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:color,transparent:true,opacity:opacity??0.8,blending:THREE.AdditiveBlending,depthWrite:false}));
  m.scale.set(size,size,1); return m;
}

function roundRect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}

// label / card texture via canvas
function makeCard(title, stack, lines, accentHex){
  const W=640,H=400, cv=document.createElement("canvas"); cv.width=W; cv.height=H;
  const g=cv.getContext("2d");
  g.fillStyle="#0d141d"; roundRect(g,0,0,W,H,26); g.fill();
  g.lineWidth=3; g.strokeStyle=accentHex; roundRect(g,2,2,W-4,H-4,26); g.stroke();
  g.fillStyle=accentHex; g.fillRect(44,52,18,18);
  g.fillStyle="#e7edf4"; g.font="700 34px 'Space Grotesk',Segoe UI,sans-serif"; g.fillText(title,78,70);
  g.fillStyle=accentHex; g.font="500 20px 'JetBrains Mono',Consolas,monospace"; g.fillText(stack,46,118);
  g.fillStyle="#9db0c2"; g.font="400 22px 'Space Grotesk',Segoe UI,sans-serif";
  lines.forEach((l,i)=>{ g.fillStyle=accentHex; g.fillText("•",48,176+i*44); g.fillStyle="#9db0c2"; g.fillText(l,74,176+i*44); });
  const tex=new THREE.CanvasTexture(cv); tex.anisotropy=4;
  return tex;
}

// captioned image panel (image + bottom caption bar) returned once loaded
const texLoader=new THREE.TextureLoader();
function captionedPanel(file, caption, accent, onReady){
  const img=new Image();
  img.onload=()=>{
    const pad=0, capH=56, scale= Math.min(1024/img.width,1);
    const W=Math.round(img.width*scale), iH=Math.round(img.height*scale), H=iH+capH;
    const cv=document.createElement("canvas"); cv.width=W; cv.height=H;
    const g=cv.getContext("2d");
    g.fillStyle="#0a0f16"; g.fillRect(0,0,W,H);
    g.drawImage(img,0,0,W,iH);
    g.fillStyle="#0b141c"; g.fillRect(0,iH,W,capH);
    g.fillStyle=accent; g.fillRect(0,iH,4,capH);
    g.fillStyle="#cfe0ee"; g.font="500 22px 'JetBrains Mono',Consolas,monospace";
    g.textBaseline="middle"; g.fillText(caption,18,iH+capH/2);
    const tex=new THREE.CanvasTexture(cv); tex.anisotropy=8; tex.colorSpace=THREE.SRGBColorSpace;
    onReady(tex, W/H);
  };
  img.src="assets/evidence/"+file;
}

function framedPlane(tex, aspect, h, accent){
  const w=h*aspect;
  const grp=new THREE.Group();
  const frame=new THREE.Mesh(new THREE.PlaneGeometry(w+0.22,h+0.22),
    new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:0.55}));
  frame.position.z=-0.02;
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(w+0.8,h+0.8),
    new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:0.08,blending:THREE.AdditiveBlending,depthWrite:false}));
  glow.position.z=-0.05;
  const pic=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({map:tex,toneMapped:false,side:THREE.DoubleSide}));
  grp.add(glow,frame,pic); grp.userData={w,h};
  return grp;
}

// ---------- particle field (the "spine" of the journey) ----------
const P_COUNT = REDUCED ? 1400 : 4200;
const pGeo=new THREE.BufferGeometry();
const pPos=new Float32Array(P_COUNT*3), pCol=new Float32Array(P_COUNT*3), pPhase=new Float32Array(P_COUNT);
const cCy=new THREE.Color(COL.cy), cGr=new THREE.Color(COL.gr);
for(let i=0;i<P_COUNT;i++){
  const z=-Math.random()*(SPACING*8+40)+20;
  const r=6+Math.random()*34, a=Math.random()*Math.PI*2;
  pPos[i*3]=Math.cos(a)*r; pPos[i*3+1]=(Math.random()-0.5)*40; pPos[i*3+2]=z;
  const c=Math.random()<0.5?cCy:cGr; const t=0.4+Math.random()*0.6;
  pCol[i*3]=c.r*t; pCol[i*3+1]=c.g*t; pCol[i*3+2]=c.b*t; pPhase[i]=Math.random()*Math.PI*2;
}
pGeo.setAttribute("position",new THREE.BufferAttribute(pPos,3));
pGeo.setAttribute("color",new THREE.BufferAttribute(pCol,3));
const pTex=(()=>{const cv=document.createElement("canvas");cv.width=cv.height=64;const g=cv.getContext("2d");
  const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,"#fff");gr.addColorStop(.3,"rgba(255,255,255,.6)");gr.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv);})();
const points=new THREE.Points(pGeo,new THREE.PointsMaterial({size:0.42,map:pTex,vertexColors:true,transparent:true,
  opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true}));
scene.add(points);

// ---------- scene groups ----------
const groups=[]; // one per scene for show/hide convenience
function newGroup(i){const g=new THREE.Group(); g.position.z=centerZ(i); scene.add(g); groups[i]=g; return g;}

// S0 — awakening: wire icosahedron + core glow
const g0=newGroup(0); g0.position.x=3.2;
const ico=new THREE.Mesh(new THREE.IcosahedronGeometry(5.1,1),
  new THREE.MeshStandardMaterial({color:0x0a1a24,emissive:COL.cy,emissiveIntensity:0.45,metalness:.6,roughness:.3,wireframe:true}));
g0.add(ico);
g0.add(glowSprite(COL.cy,17,0.45));
const icoSolid=new THREE.Mesh(new THREE.IcosahedronGeometry(2.6,0),
  new THREE.MeshStandardMaterial({color:0x061018,emissive:COL.cy,emissiveIntensity:0.35,metalness:.8,roughness:.25,flatShading:true}));
g0.add(icoSolid);

// S1 — identity: rotating rings
const g1=newGroup(1);
for(let k=0;k<3;k++){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(5-k*1.1,0.03,8,120),
    new THREE.MeshBasicMaterial({color:k===1?COL.gr:COL.cy,transparent:true,opacity:.5}));
  ring.rotation.x=Math.PI/2.4+k*0.3; ring.rotation.y=k*0.4; ring.userData.spd=0.12-k*0.03; g1.add(ring);
}
g1.add(glowSprite(COL.cy,12,0.35));

// S2 — cybersecurity: network graph + evidence panels
const g2=newGroup(2);
const NODES=REDUCED?26:46; const nodePos=[];
const nodeMat=new THREE.MeshStandardMaterial({color:0x0a1822,emissive:COL.cy,emissiveIntensity:1.15,metalness:.5,roughness:.4});
const nodeGeo=new THREE.SphereGeometry(0.21,14,14);
const nodeInst=new THREE.InstancedMesh(nodeGeo,nodeMat,NODES); const dummy=new THREE.Object3D();
for(let i=0;i<NODES;i++){
  const v=new THREE.Vector3((Math.random()-0.5)*20,(Math.random()-0.5)*13,(Math.random()-0.5)*16);
  nodePos.push(v); dummy.position.copy(v); dummy.scale.setScalar(0.6+Math.random()); dummy.updateMatrix(); nodeInst.setMatrixAt(i,dummy.matrix);
}
g2.add(nodeInst);
const linePts=[];
for(let i=0;i<NODES;i++)for(let j=i+1;j<NODES;j++){ if(nodePos[i].distanceTo(nodePos[j])<6.2 && Math.random()<0.5){ linePts.push(nodePos[i],nodePos[j]); } }
const netLines=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(linePts),
  new THREE.LineBasicMaterial({color:COL.cy,transparent:true,opacity:.28}));
g2.add(netLines);
// data pulses along network (points travelling)
const PULSE=REDUCED?10:26; const pulseSeg=[]; const pulseGeo=new THREE.BufferGeometry();
const pulseArr=new Float32Array(PULSE*3);
for(let i=0;i<PULSE;i++){ const a=Math.floor(Math.random()*nodePos.length),b=Math.floor(Math.random()*nodePos.length);
  pulseSeg.push({a:nodePos[a],b:nodePos[b],t:Math.random(),spd:0.15+Math.random()*0.5}); }
pulseGeo.setAttribute("position",new THREE.BufferAttribute(pulseArr,3));
const pulses=new THREE.Points(pulseGeo,new THREE.PointsMaterial({color:COL.gr,size:0.34,map:pTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
g2.add(pulses);

// S3 — backend architecture: labelled nodes + animated packets
const g3=newGroup(3);
const archDefs=[
  {t:"CLIENT",x:-9,y:0,cx:0,cy:6.6,c:COL.white},{t:"EXPRESS API",x:-3.2,y:2.3,cx:-1.9,cy:5.1,c:COL.gr},
  {t:"MIDDLEWARE",x:-3.2,y:-2.3,cx:1.9,cy:5.1,c:COL.cy},{t:"AUTH · JWT",x:2.6,y:2.6,cx:1.9,cy:3.6,c:COL.cy},
  {t:"MongoDB",x:8.4,y:2.4,cx:1.9,cy:2.1,c:COL.gr},{t:"Redis",x:8.4,y:0,cx:1.9,cy:0.6,c:COL.cy},
  {t:"Socket.IO",x:2.6,y:-2.6,cx:-1.9,cy:2.1,c:COL.pink},{t:"ImageKit",x:8.4,y:-2.4,cx:-1.9,cy:0.6,c:COL.white},
];
function labelPlane(text,color){
  const cv=document.createElement("canvas"); cv.width=320; cv.height=120; const g=cv.getContext("2d");
  g.fillStyle="#0c1621"; roundRect(g,4,30,312,60,14); g.fill();
  g.lineWidth=2; g.strokeStyle=color; roundRect(g,4,30,312,60,14); g.stroke();
  g.fillStyle="#e7edf4"; g.font="600 30px 'Space Grotesk',Segoe UI,sans-serif"; g.textAlign="center"; g.textBaseline="middle";
  g.fillText(text,160,60);
  const tex=new THREE.CanvasTexture(cv); tex.anisotropy=4;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(3.0,1.12),new THREE.MeshBasicMaterial({map:tex,transparent:true}));
  return m;
}
const archPos={}, archMesh=[];
archDefs.forEach(d=>{ const m=labelPlane(d.t,"#"+new THREE.Color(d.c).getHexString()); m.position.set(d.x,d.y,0); g3.add(m); archMesh.push(m); archPos[d.t]=new THREE.Vector3(d.x,d.y,0); });
const edges=[["CLIENT","EXPRESS API"],["CLIENT","MIDDLEWARE"],["EXPRESS API","AUTH · JWT"],["MIDDLEWARE","AUTH · JWT"],
  ["AUTH · JWT","MongoDB"],["AUTH · JWT","Redis"],["EXPRESS API","Socket.IO"],["Socket.IO","Redis"],["EXPRESS API","ImageKit"]];
const archLinePts=[]; edges.forEach(([a,b])=>archLinePts.push(archPos[a],archPos[b]));
const archLineGeo=new THREE.BufferGeometry().setFromPoints(archLinePts);
g3.add(new THREE.LineSegments(archLineGeo,
  new THREE.LineBasicMaterial({color:COL.cy,transparent:true,opacity:.3})));
const PK=edges.length; const pkGeo=new THREE.BufferGeometry(); const pkArr=new Float32Array(PK*3);
pkGeo.setAttribute("position",new THREE.BufferAttribute(pkArr,3));
const packets=new THREE.Points(pkGeo,new THREE.PointsMaterial({color:COL.gr,size:0.4,map:pTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
g3.add(packets);
const pkState=edges.map(()=>({t:Math.random(),spd:0.25+Math.random()*0.4}));

// S4 — evidence chamber (panels loaded async), S2 & S3 code panels too
// cy / ch: vertical position and height when stacked on portrait screens
function addPanel(file,cap,accent,parent,pos,rotY,h,cy,ch){
  captionedPanel(file,cap,accent,(tex,aspect)=>{
    const p=framedPlane(tex,aspect,h,accent); p.userData.place={pos,rotY,cy,cs:ch/h};
    p.userData.floatPhase=Math.random()*6.28; parent.add(p); floaters.push(p); placeFloater(p);
  });
}
const floaters=[];
const g4=newGroup(4);
// cyber evidence on S2
addPanel("ev_burp_graphql.jpg","Burp Suite Pro — live GraphQL testing","#56d3f0",g2,new THREE.Vector3(-8.4,1.7,4.5),0.42,4.4,2.0,3.6);
addPanel("ev_hackerone_dup.jpg","HackerOne — validated triage","#3fe094",g2,new THREE.Vector3(8.6,-1.5,4.5),-0.42,3.8,-1.9,3.2);
// backend code on S3
addPanel("code_jwt.png","JWT access + refresh · Redis session","#56d3f0",g3,new THREE.Vector3(-10.5,3.2,4),0.5,3.3,-1.8,3.2);
addPanel("code_otp.png","OTP brute-force lockout","#3fe094",g3,new THREE.Vector3(12.8,-1.6,3),-0.5,3.3,-5.3,3.2);
// evidence chamber S4 — arc gallery
addPanel("ev_dell_lfi.jpg","Path traversal → /etc/passwd (host IP blurred)","#e978a0",g4,new THREE.Vector3(-11,2.2,2),0.55,4.2,5.1,3.0);
addPanel("code_socket.png","Socket.IO auth gateway — real code","#56d3f0",g4,new THREE.Vector3(-3.8,3.4,5),0.18,3.2,1.7,3.2);
addPanel("code_schema.png","Field encryption + safe JSON output","#3fe094",g4,new THREE.Vector3(4.2,3.4,5),-0.18,3.2,-1.8,3.2);
addPanel("ev_cert_diploma.jpg","Cyber Security Diploma — 150 hours","#56d3f0",g4,new THREE.Vector3(11,1.4,2),-0.55,3.6,-5.4,3.4);

// S5 — projects: 3 floating cards
const g5=newGroup(5);
const projCards=[
  {t:"Social-Media API",s:"TypeScript · Mongo · Redis",l:["JWT · OAuth · OTP auth","Real-time chat & feeds","Socket.IO + ImageKit"],c:0x56d3f0,x:-6.7},
  {t:"Backend Diploma",s:"Node · MySQL · Sequelize",l:["Prepared-statement CRUD","Models, relations & hooks","Mongo aggregation"],c:0x3fe094,x:0},
  {t:"Security Research",s:"Bug Bounty · CTF",l:["Booking & Shopify reports","NoSQL bypass write-ups","Android APK analysis"],c:0xe978a0,x:6.7},
];
projCards.forEach((pc,i)=>{
  const tex=makeCard(pc.t,pc.s,pc.l,"#"+new THREE.Color(pc.c).getHexString());
  const card=framedPlane(tex,640/400,3.7,"#"+new THREE.Color(pc.c).getHexString());
  card.userData.place={pos:new THREE.Vector3(pc.x,0,0),rotY:0,cy:(1-i)*4.3,cs:1};
  card.userData.floatPhase=Math.random()*6.28; g5.add(card); floaters.push(card);
});

// S6 — synthesis: glowing torus knot
const g6=newGroup(6);
const knot=new THREE.Mesh(new THREE.TorusKnotGeometry(3.2,0.28,180,24,2,3),
  new THREE.MeshStandardMaterial({color:0x08141c,emissive:COL.cy,emissiveIntensity:.6,metalness:.7,roughness:.25,wireframe:false}));
g6.add(knot); g6.add(glowSprite(COL.cy,14,0.35));
const knotWire=new THREE.Mesh(new THREE.TorusKnotGeometry(3.2,0.5,120,16,2,3),
  new THREE.MeshBasicMaterial({color:COL.gr,wireframe:true,transparent:true,opacity:.1})); g6.add(knotWire);

// S7 — final: big icosahedron
const g7=newGroup(7);
const fIco=new THREE.Mesh(new THREE.IcosahedronGeometry(5,1),
  new THREE.MeshStandardMaterial({color:0x0a1a24,emissive:COL.cy,emissiveIntensity:.5,metalness:.6,roughness:.3,wireframe:true}));
g7.add(fIco); g7.add(glowSprite(COL.cy,20,0.5)); g7.add(glowSprite(COL.gr,10,0.3));

// ---------- camera path ----------
const camKeys=[
  {p:[0,1.5,14],  l:[0,0,0]},
  {p:[6,2.4,14],  l:[0,0.5,0]},
  {p:[-7,3,15],   l:[-1,0.5,0]},
  {p:[5,-2,15],   l:[1,0,0]},
  {p:[0,1,17],    l:[0,0.6,0]},
  {p:[0,2,15.5],  l:[0,0.3,0]},
  {p:[6,3,14],    l:[0,0.5,0]},
  {p:[0,1.5,13],  l:[0,0.4,0]},
];
const CAM_KEYS=camKeys.map(()=>({pos:new THREE.Vector3(),look:new THREE.Vector3(),shift:0}));

// ---------- responsive layout ----------
// Extents of what must stay visible per scene: half-width, top, bottom, nearest depth.
// Scenes with null keep their directed framing (abstract art behind side-aligned text).
const FIT_WIDE=[null,null,[12.2,3.9,-3.4,4.5],[15.6,4.9,-3.4,3],[14.4,5.1,-0.5,3],[9.9,2.1,-2.1,0],null,null];
const FIT_COMPACT=[[5.2,5.2,-5.2,0],[5.2,3.6,-3.6,0],[3.5,3.9,-3.6,4.5],[3.5,7.2,-7,0],[3.1,6.7,-7.2,0],[3.1,6.3,-6.3,0],[4.2,4.2,-4.2,0],[5.2,5,-5,0]];
const TAN=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
let compact=false, VW=1, VH=1;

function placeFloater(f){
  const p=f.userData.place;
  if(compact){ f.position.set(0,p.cy,0); f.rotation.y=0; f.scale.setScalar(p.cs); }
  else { f.position.copy(p.pos); f.rotation.y=p.rotY; f.scale.setScalar(1); }
  // cyber panels sit in front of the node network in both layouts
  if(compact && f.parent===g2) f.position.z=4.5;
  f.userData.baseY=f.position.y;
}

function layout(){
  VW=canvas.clientWidth; VH=canvas.clientHeight;
  const aspect=VW/VH; compact=aspect<1;
  document.body.classList.toggle("compact",compact);
  renderer.setSize(VW,VH,false); camera.aspect=aspect;

  g0.position.x=compact?0:3.2;
  archDefs.forEach((d,i)=>{ const x=compact?d.cx:d.x, y=compact?d.cy:d.y;
    archMesh[i].position.set(x,y,0); archPos[d.t].set(x,y,0); });
  archLineGeo.setFromPoints(archLinePts);
  floaters.forEach(placeFloater);
  // keep moving art clear of text: network behind the evidence, knot beside its text, sphere dimmed on phones
  [nodeInst,netLines,pulses].forEach(o=>o.position.set(0,compact?0:-2.5,-7));
  g6.position.x=compact?0:-5;
  fIco.material.emissiveIntensity=compact?0.16:0.5;

  const barH=document.querySelector(".topbar").offsetHeight;
  document.querySelectorAll(".scene").forEach((el,i)=>{
    const k=camKeys[i], K=CAM_KEYS[i], fit=(compact?FIT_COMPACT:FIT_WIDE)[i], z=centerZ(i);
    K.shift=0;
    if(!fit){ K.pos.set(k.p[0],k.p[1],z+k.p[2]); K.look.set(k.l[0],k.l[1],z+k.l[2]); return; }
    // free band of the screen, i.e. what the text of this scene leaves over
    const first=el.firstElementChild, last=el.lastElementChild;
    let top=barH, bottom=el.clientHeight-20;
    if(el.classList.contains("top")) top=last.offsetTop+last.offsetHeight+18;
    else if(!(el.classList.contains("center")&&!el.classList.contains("bottom"))) bottom=first.offsetTop-18;
    const free=Math.max(bottom-top,VH*0.2);
    const [hw,yT,yB,zN]=fit, cy=(yT+yB)/2, hh=(yT-yB)/2;
    const need=zN+1.06*Math.max(hw/(TAN*aspect*(1-(compact?60:90)/VW)), hh/(TAN*free/VH));
    const d=compact?need:Math.max(k.p[2],need);
    K.pos.set(k.p[0]*(compact?0:0.1), cy+(compact?0:0.8), z+d);
    K.look.set(0,cy,z);
    K.shift=VH/2-(top+bottom)/2;   // slide the image so the content is centred in that band
  });
}

const smooth=t=>t*t*(3-2*t);
let scrollP=0, targetP=0;
const tmpPos=new THREE.Vector3(), tmpLook=new THREE.Vector3();
function cameraAt(p){
  const n=camKeys.length-1; const f=Math.min(Math.max(p,0),1)*n;
  let i=Math.floor(f); if(i>=n)i=n-1; const t=smooth(f-i);
  tmpPos.lerpVectors(CAM_KEYS[i].pos,CAM_KEYS[i+1].pos,t);
  tmpLook.lerpVectors(CAM_KEYS[i].look,CAM_KEYS[i+1].look,t);
  camera.setViewOffset(VW,VH,0,CAM_KEYS[i].shift+(CAM_KEYS[i+1].shift-CAM_KEYS[i].shift)*t,VW,VH);
}

// ---------- scroll wiring ----------
const scenesEl=[...document.querySelectorAll(".scene")];
const nScenes=scenesEl.length;
const span=1/(nScenes-1);           // scene i is centered at p = i*span (camera arrival)
scenesEl.forEach(el=>gsap.set(el,{autoAlpha:0,y:24}));
function updateOverlays(p){
  const near=span*0.30, far=span*0.74;
  scenesEl.forEach((el,i)=>{
    const d=Math.abs(p - i*span); let o;
    if(d<near)o=1; else if(d>far)o=0; else o=1-(d-near)/(far-near);
    o=o*o*(3-2*o);
    gsap.set(el,{autoAlpha:o, y:(1-o)*22});
  });
}
// dots
const dotsWrap=document.getElementById("dots");
scenesEl.forEach((_,i)=>{
  const b=document.createElement("button"); b.setAttribute("aria-label","scene "+(i+1));
  b.onclick=()=>{ const y=(i*span)*(document.documentElement.scrollHeight-innerHeight);
    window.scrollTo({top:y,behavior:REDUCED?"auto":"smooth"}); };
  dotsWrap.appendChild(b);
});
const dotEls=[...dotsWrap.children];
function updateDots(p){ const idx=Math.round(p*(nScenes-1)); dotEls.forEach((d,i)=>d.classList.toggle("on",i===idx));
  const hint=document.getElementById("hint"); hint.style.opacity = p>0.02?0:0.9; }
updateDots(0);

// created after the dots: on a reload mid-page this fires onUpdate immediately
ScrollTrigger.create({
  trigger:"#scroll-spacer", start:"top top", end:"bottom bottom",
  scrub: REDUCED?true:1.0,
  onUpdate:self=>{ targetP=self.progress; updateDots(self.progress); updateOverlays(self.progress); }
});
updateOverlays(targetP);

// ---------- animate ----------
const clock=new THREE.Clock();
function tick(){
  const rawDt=clock.getDelta(), dt=Math.min(rawDt,0.05), t=clock.elapsedTime;
  // time-based damping: framerate-independent, and self-corrects if RAF is throttled
  scrollP += (targetP-scrollP)*(REDUCED?1:(1-Math.exp(-rawDt*4.5)));
  cameraAt(scrollP);
  // gentle idle orbit
  const orbit = REDUCED?0:Math.sin(t*0.12)*0.6;
  camera.position.set(tmpPos.x+orbit, tmpPos.y+Math.sin(t*0.16)*0.25, tmpPos.z);
  camera.lookAt(tmpLook);
  // particle reveal + drift
  const pm=points.material; pm.opacity += ((scrollP>0.004?0.85:0.0)-pm.opacity)*0.05;
  if(!REDUCED){ points.rotation.z=t*0.01; }
  // S0
  ico.rotation.y=t*0.18; ico.rotation.x=t*0.09;
  icoSolid.rotation.y=-t*0.4; icoSolid.rotation.z=t*0.2;
  // S1 rings
  g1.children.forEach(c=>{ if(c.userData.spd)c.rotation.z+=c.userData.spd*dt; });
  // S2 network
  if(!REDUCED){ nodeInst.rotation.y=t*0.05; netLines.rotation.y=t*0.05; pulses.rotation.y=t*0.05; }
  for(let i=0;i<PULSE;i++){ const s=pulseSeg[i]; s.t+=s.spd*dt; if(s.t>1)s.t-=1;
    pulseArr[i*3]=s.a.x+(s.b.x-s.a.x)*s.t; pulseArr[i*3+1]=s.a.y+(s.b.y-s.a.y)*s.t; pulseArr[i*3+2]=s.a.z+(s.b.z-s.a.z)*s.t; }
  pulseGeo.attributes.position.needsUpdate=true;
  // S3 packets
  for(let i=0;i<PK;i++){ const s=pkState[i], a=archPos[edges[i][0]], b=archPos[edges[i][1]]; s.t+=s.spd*dt; if(s.t>1)s.t-=1;
    pkArr[i*3]=a.x+(b.x-a.x)*s.t; pkArr[i*3+1]=a.y+(b.y-a.y)*s.t; pkArr[i*3+2]=a.z+(b.z-a.z)*s.t; }
  pkGeo.attributes.position.needsUpdate=true;
  // floating panels & cards
  floaters.forEach(f=>{ f.position.y = f.userData.baseY + Math.sin(t*0.6+f.userData.floatPhase)*0.12; if(!REDUCED) f.rotation.z=Math.sin(t*0.3+f.userData.floatPhase)*0.01; });
  // S6 knot
  knot.rotation.x=t*0.2; knot.rotation.y=t*0.15; knotWire.rotation.x=-t*0.1; knotWire.rotation.y=t*0.12;
  // S7
  fIco.rotation.y=t*0.1; fIco.rotation.x=t*0.05;
  renderer.render(scene,camera);
  requestAnimationFrame(tick);
}

// ---------- loader ----------
let prog=0; const fill2=document.getElementById("loaderFill");
const fakeLoad=setInterval(()=>{ prog=Math.min(100,prog+Math.random()*22); fill2.style.width=prog+"%";
  if(prog>=100){ clearInterval(fakeLoad); const l=document.getElementById("loader");
    l.style.opacity=0; setTimeout(()=>l.style.display="none",800);
    updateOverlays(targetP);
  } },180);

// ---------- resize ----------
// canvas is 100lvh, so a phone's collapsing address bar does not trigger a relayout
layout();
addEventListener("resize",()=>{
  if(canvas.clientWidth===VW && canvas.clientHeight===VH) return;
  const p=targetP;                     // stay on the same scene when a phone is rotated
  layout(); ScrollTrigger.refresh();
  scrollTo(0,p*(document.documentElement.scrollHeight-innerHeight)); });
document.fonts?.ready.then(layout);   // text height changes once the web fonts arrive

tick();
setTimeout(()=>ScrollTrigger.refresh(),400);

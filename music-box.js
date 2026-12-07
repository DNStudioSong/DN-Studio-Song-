// Real-time hinged walnut music box, with a photographic fallback in the page.
import * as T from './vendor/three.module.min.js';

const stage = document.querySelector('#case');
const PI = Math.PI;
function paint(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
// Perspective-correct a material sample from the studio's own photographs.
function samplePhoto(src, corners, apply) {
  const img = new Image();
  img.onload = () => {
    const source = document.createElement('canvas');
    source.width = img.naturalWidth; source.height = img.naturalHeight;
    const ctx = source.getContext('2d');
    ctx.drawImage(img,0,0);
    const pixels = ctx.getImageData(0,0,source.width,source.height).data;
    const tex = paint(384,256,(c,w,h) => {
      const result = c.createImageData(w,h);
      for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
        const u=x/(w-1), v=y/(h-1);
        const mix = axis => (1-v)*((1-u)*corners[0][axis]+u*corners[1][axis])+
          v*((1-u)*corners[3][axis]+u*corners[2][axis]);
        const px=Math.round(mix(0)*source.width/415),py=Math.round(mix(1)*source.height/415);
        const at=4*(py*source.width+px),to=4*(y*w+x);
        result.data[to]=pixels[at]; result.data[to+1]=pixels[at+1];
        result.data[to+2]=pixels[at+2]; result.data[to+3]=255;
      }
      c.putImageData(result,0,0);
    });
    tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;
    apply(tex);
  };
  img.src=src;
}
function materialPhoto(material, src, corners, centered=false) {
  samplePhoto(src,corners,tex=>{
    if(centered)tex.offset.set(.5,.5);
    material.map=tex; material.color.set(0xffffff); material.needsUpdate=true;
  });
}
function placard() {
  return paint(768, 434, (c,w,h) => {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const gold = c.createLinearGradient(0,40,w,h);
    gold.addColorStop(0,'#9a6732'); gold.addColorStop(.35,'#fff0be');
    gold.addColorStop(.62,'#c7a064'); gold.addColorStop(1,'#f6d49b');
    c.fillStyle = c.strokeStyle = gold;
    for(const inset of [18,26]) {
      c.lineWidth = inset === 18 ? 3 : 1.4;
      c.strokeRect(inset,inset,w-2*inset,h-2*inset);
    }
    for(const [x,y,sx,sy] of [[31,31,1,1],[w-31,31,-1,1],[31,h-31,1,-1],[w-31,h-31,-1,-1]]) {
      c.save(); c.translate(x,y); c.scale(sx,sy);
      c.beginPath(); c.moveTo(0,42); c.quadraticCurveTo(7,5,42,0); c.quadraticCurveTo(9,15,0,42); c.stroke(); c.restore();
    }
    c.font = 'italic 112px Georgia,serif'; c.fillText('DN',w/2,h*.43);
    c.font = '28px Georgia,serif'; c.fillText('S  T  U  D  I  O',w/2,h*.64);
    c.lineWidth=1.5;
    c.beginPath(); c.moveTo(w*.40,h*.77); c.lineTo(w*.48,h*.77); c.moveTo(w*.52,h*.77); c.lineTo(w*.60,h*.77);c.stroke();
    c.font = '16px Georgia,serif'; c.fillText('✧', w*.5, h*.77);
  });
}
function terraceGeometry() {
  const shape = new T.Shape();
  const w=1,h=1,r=.07;
  shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);
  shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);shape.lineTo(w/2,h/2-r);
  shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);shape.lineTo(-w/2+r,h/2);
  shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);shape.lineTo(-w/2,-h/2+r);
  shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
  const geom=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:true,bevelSegments:2,bevelSize:.012,bevelThickness:.021,curveSegments:4});
  geom.translate(0,0,-.5);geom.rotateX(-PI/2);
  return geom;
}
function populate(scene) {
  const model = new T.Group(); scene.add(model);
  const monogram = placard();
  const standard = (color,metalness,roughness,extra={}) => new T.MeshStandardMaterial({color,metalness,roughness,...extra});
  const walnut = new T.MeshPhysicalMaterial({color:0x67391e,roughness:.38,metalness:.03,clearcoat:.39,clearcoatRoughness:.29});
  const brass = standard(0xd2a45b,.85,.28);
  const gilt = standard(0xe7c78b,.91,.22);
  const bronze = standard(0x75532f,.78,.38);
  const oxidized = standard(0x312b24,.74,.36);
  const lining = new T.MeshPhysicalMaterial({color:0x542230,roughness:.94,sheen:.52,sheenColor:0x643641,sheenRoughness:.9});
  materialPhoto(walnut,'assets/closed.webp',[[82,163],[180,154],[193,222],[94,232]],true);
  materialPhoto(lining,'assets/open.webp',[[83,88],[305,65],[296,142],[82,156]],true);
  const wax = standard(0x862c37,.17,.38);
  const paper = standard(0xf5ddac,0,.84);
  const cube=new T.BoxGeometry(), plate=terraceGeometry(), round=new T.CylinderGeometry(1,1,1,40);
  function mesh(parent,geometry,mat,x,y,z,sx=1,sy=1,sz=1) {
    const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);
    return o;
  }
  const slab=(p,m,x,y,z,w,h,d)=>mesh(p,plate,m,x,y,z,w,h,d);
  const block=(p,m,x,y,z,w,h,d)=>mesh(p,cube,m,x,y,z,w,h,d);
  const disc=(p,m,x,y,z,rad,height)=>mesh(p,round,m,x,y,z,rad,height,rad);
  const axle=(p,m,x,y,z,rad,len)=>{const o=disc(p,m,x,y,z,rad,len);o.rotation.z=PI/2;return o;};
  function emblem(parent,tex,x,y,z,w,h,under=false){
    const m=new T.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,metalness:.38,roughness:.48,polygonOffset:true,polygonOffsetFactor:-2});
    const o=mesh(parent,new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.x=under?PI/2:-PI/2;return o;
  }
  for(const x of [-1.4,1.4]) for(const z of [-.84,.84]){
    disc(model,bronze,x,.11,z,.15,.14);disc(model,gilt,x,.075,z,.163,.033);
  }
  slab(model,walnut,0,.21,0,3.54,.15,2.26);
  slab(model,gilt,0,.285,0,3.52,.027,2.24);
  slab(model,walnut,0,.39,0,3.48,.21,2.20);
  slab(model,lining,0,.528,0,3.37,.068,2.09);
  function rim(mat,y,height,thick,w,d) {
    for(const x of [-1,1]) block(model,mat,x*(w-thick)/2,y,0,thick,height,d);
    for(const z of [-1,1]) block(model,mat,0,y,z*(d-thick)/2,w-2*thick,height,thick);
  }
  rim(walnut,.742,.50,.14,3.48,2.20);
  rim(bronze,.865,.05,.145,3.50,2.22);
  rim(gilt,.90,.026,.145,3.49,2.21);
  rim(walnut,.997,.117,.16,3.48,2.20);
  rim(lining,.776,.424,.025,3.20,1.92);
  for(const x of [-1.35,-1.30,1.30,1.35]) block(model,brass,x,.573,1.105,.017,.49,.012);
  // Front lock plate, keyhole, clasp and rivets.
  const lock=mesh(model,new T.SphereGeometry(1,28,16),bronze,0,.69,1.12,.25,.19,.035);
  mesh(model,lock.geometry,gilt,0,.69,1.152,.218,.165,.02);
  mesh(model,lock.geometry,oxidized,0,.70,1.174,.031,.046,.006);
  block(model,oxidized,0,.655,1.175,.023,.058,.008);
  for (const x of [-.14,.14]) mesh(model,lock.geometry,brass,x,.69,1.174,.014,.014,.012);
  // Lid pivots about the back rail. Visible underside is a framed velvet panel.
  const hinge = new T.Group();hinge.position.set(0,1.083,-1.06);model.add(hinge);
  slab(hinge,walnut,0,.080,1.06,3.52,.162,2.23);
  slab(hinge,brass,0,.152,1.06,3.48,.026,2.19);
  slab(hinge,walnut,0,.183,1.06,3.43,.07,2.15);
  emblem(hinge,monogram,0,.223,1.06,3.24,1.98);
  slab(hinge,brass,0,-.017,1.06,3.30,.03,2.025);
  slab(hinge,lining,0,-.046,1.06,3.22,.047,1.945);
  emblem(hinge,monogram,0,-.073,1.06,3.13,1.85,true);
  for(const x of [-1.10,1.1]) axle(model,brass,x,1.077,-1.045,.065,.43);
  // The mechanism, pin cylinder, bed plate, real comb tines and ratchet wheel.
  const machinery = new T.Group(); machinery.position.set(-.54,-.416,-.02);model.add(machinery);
  slab(machinery,bronze,0,.993,0,1.78,.057,1.58);
  slab(machinery,brass,0,1.028,0,1.71,.035,1.51);
  for(const x of [-.72,.72]) for(const z of [-.58,.58]){
    disc(machinery,oxidized,x,1.057,z,.039,.014);
    block(machinery,gilt,x,1.067,z,.048,.005,.009);
  }
  for(const x of [-.748,.748]) slab(machinery,bronze,x,1.17,-.2,.098,.24,.54);
  const roller=new T.Group();roller.position.set(0,1.265,-.2);machinery.add(roller);
  axle(roller,brass,0,0,0,.208,1.35);
  for(const x of [-.69,.69]) axle(roller,gilt,x,0,0,.23,.047);
  for(let i=0;i<17;i++) axle(roller,bronze,-.63+i*.079,0,0,.209,.006);
  const dummy=new T.Object3D();
  function instance(parent,g,m,n,pose) {
    const obj=new T.InstancedMesh(g,m,n);
    for(let i=0;i<n;i++){dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);pose(dummy,i);dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix);}
    parent.add(obj);return obj;
  }
  instance(roller,cube,gilt,104,(o,i)=>{const a=i*2.39996;const x=((i*43)%103)/102;
    o.position.set(-.625+x*1.25,Math.cos(a)*.215,Math.sin(a)*.215);
    o.rotation.x=a;o.scale.set(.019,.046,.016);});
  instance(machinery,cube,gilt,29,(o,i)=>{o.position.set(-.644+i*.046,1.157,.219);o.rotation.x=.16;o.scale.set(.029,.018,.49+i*.0018);});
  block(machinery,bronze,0,1.11,.47,1.51,.081,.14);
  for (const x of [-.59,0,.59]) disc(machinery,gilt,x,1.16,.466,.034,.018);
  const wheel=new T.Group();wheel.position.set(.82,1.247,-.20);machinery.add(wheel);
  axle(wheel,bronze,0,0,0,.192,.052);
  instance(wheel,cube,gilt,24,(o,i)=>{const a=i*PI/12;o.position.set(0,.199*Math.cos(a),.199*Math.sin(a));o.rotation.x=a;o.scale.set(.055,.035,.031);});
  // Cream envelope and a raised wax seal, on the velvet to the right of the mechanism.
  const letter=new T.Group();letter.position.set(.97,.588,.04);letter.rotation.y=-.15;model.add(letter);
  for(let i=0;i<3;i++){const slip=slab(letter,paper,0,i*.018,0,.93,.016,1.29);slip.rotation.y=(i-1)*.052;}
  const envelope = paint(256,350,(c,w,h)=>{
    c.fillStyle='#f2deb5';c.fillRect(0,0,w,h);
    c.strokeStyle='#bc9d6d';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(w*.5,h*.55);c.lineTo(w,0);c.stroke();
    c.strokeStyle='#d5bc90';c.beginPath();c.moveTo(0,h);c.lineTo(w*.38,h*.47);c.moveTo(w,h);c.lineTo(w*.62,h*.47);c.stroke();
  });
  const envelopeFace=emblem(letter,envelope,0,.054,0,.90,1.25);
  samplePhoto('assets/open.webp',[[218,210],[295,192],[314,235],[236,255]],tex=>{
    envelopeFace.material.map=tex; envelopeFace.material.needsUpdate=true; envelope.dispose();
  });
  disc(letter,wax,0,.073,.03,.125,.032);
  const stamp=paint(96,96,(c,w,h)=>{c.strokeStyle='#ed9e84';c.lineWidth=2;c.beginPath();c.arc(48,48,40,0,PI*2);c.stroke();c.fillStyle='#ecb1a1';c.font='italic 43px Georgia';c.textAlign='center';c.fillText('D',47,64);});
  emblem(letter,stamp,0,.092,.03,.224,.224);
  return {model,hinge,roller,wheel};
}
function start() {
  let renderer;
  try { renderer = new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'}); }
  catch { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
  renderer.setClearColor(0x000000,0);
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.96;
  stage.append(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
  const scene=new T.Scene();
  const envScene=new T.Scene();envScene.background=new T.Color(0x5b5146);
  for (const [x,y,z,w,h,color,power] of [[-4,6,3,6,3,0xffe0b1,4.3],[4,3,-4,2,6,0xffecd0,3.1],[3,4,4,3,2,0xe8eff5,1.6],[0,-3,2,5,3,0x584333,.6]]) {
    const pl=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power),side:T.DoubleSide}));
    pl.position.set(x,y,z);pl.lookAt(0,0,0);envScene.add(pl);
  }
  const pmrem=new T.PMREMGenerator(renderer);
  const environment=pmrem.fromScene(envScene,.06);scene.environment=environment.texture;
  pmrem.dispose();envScene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
  scene.add(new T.HemisphereLight(0xffe5b9,0x6d5544,1.25));
  for(const [x,y,z,color,intensity] of [[-3,7,5,0xffe4c2,2.9],[5,2,2,0xcadfd4,1.0],[1,5,-5,0xffd290,2.4]]) {
    const light=new T.DirectionalLight(color,intensity);light.position.set(x,y,z);scene.add(light);
  }
  const {model,hinge,roller,wheel}=populate(scene);
  const shadowTexture=paint(160,160,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,5,w/2,h/2,w/2);g.addColorStop(0,'#000c');g.addColorStop(.50,'#0008');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,w,h);});
  const shadow=new T.Mesh(new T.PlaneGeometry(6.3,4.4),new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false}));
  shadow.rotation.x=-PI/2;shadow.position.set(0,.004,.06);scene.add(shadow);
  const cam=new T.PerspectiveCamera(33,1,.1,50);
  let t=stage.dataset.paused==='true'?5.4:0, distance=7,raf=0,prev=0,near=true,disposed=false;
  function draw() {
    const phase=Math.min(1,Math.max(0,(t-.55)/2.75));
    const eased=phase*phase*(3-2*phase);
    hinge.rotation.x=-(.1+1.67*eased);
    model.rotation.y=-.28+.135*Math.sin(t*.41)-.18*(1-eased);
    roller.rotation.x=t*.77;wheel.rotation.x=-t*.77;
    cam.position.set(.25*distance, (.62+.025*Math.sin(t*.23))*distance+1.13,.83*distance);
    cam.lookAt(0,.78+.66*eased,0);
    renderer.render(scene,cam);
  }
  function loop(now) {
    raf=0;if(disposed||!near||document.hidden||stage.dataset.paused==='true')return;
    if(!prev) prev=now;
    if(now-prev>=32){t+=Math.min(.5,(now-prev)/1000);prev=now;draw();}
    raf=requestAnimationFrame(loop);
  }
  function schedule(){cancelAnimationFrame(raf);prev=0;if(!disposed&&near&&!document.hidden){draw();raf=requestAnimationFrame(loop);}}
  function resize(){
    if(disposed)return;
    const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
    cam.aspect=w/h;cam.updateProjectionMatrix();
    distance=Math.max(8.45,5.0/(2*Math.tan(T.MathUtils.degToRad(16.5))*cam.aspect));
    renderer.setSize(w,h,false);draw();
  }
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(entries=>{near=entries[0].isIntersecting;schedule();},{rootMargin:'60px'}).observe(stage);
  stage.addEventListener('motionchange',schedule);
  document.addEventListener('visibilitychange',schedule);
  renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();disposed=true;cancelAnimationFrame(raf);stage.classList.remove('ready');});
  resize();draw();stage.classList.add('ready');schedule();
}
start();

// Edifici seccionat en 3D. Cada tema del mòdul té un lloc a l'edifici, i la càmera hi va.
// Ús: Escena.mount(element) · Escena.focus(tema) · Escena.onpick / Escena.onhover
const Escena=(()=>{
const T=THREE,INK=0x151238,CABLE={coax:0xff5a1f,fibra:0xf5b800,parell:0x0fa968,porter:0x2f5bff}
const H=2.4,R=4*H // alçada de planta i cota de la coberta
// at: punt que es mira · az/el: angles · d: distància · on: xarxes amb senyal · tag: què s'hi veu
const VIEWS={
 inici:{at:[.9,7.1,0],az:.46,el:.19,d:45},
 '1.1':{at:[.9,6,0],az:.75,el:.3,d:41},
 '1.2':{at:[0,5,-2],az:.12,el:.1,d:25,tag:'Canalització principal',p:[0,6.1,-2.4]},
 '1.3':{at:[-2.7,8.4,-1],az:.34,el:.14,d:12,tag:'Preses d’usuari',p:[-3.6,8.75,-2.6],on:['coax','fibra']},
 '1.4':{at:[2.6,-1.1,-1],az:.3,el:.12,d:11.5,tag:'RITI',p:[2.7,-.35,-2]},
 '1.5':{at:[3.6,13.2,-1.5],az:.2,el:.05,d:30,tag:'Ona electromagnètica',p:[4.3,15.6,-2.6],on:['coax']},
 '1.6':{at:[-.6,13,-.6],az:.85,el:.4,d:12,tag:'Antena Yagi',p:[-.9,14.4,-.6],on:['coax']},
 '1.7':{at:[2.9,10.7,-.6],az:.3,el:.14,d:11.5,tag:'Capçalera al RITS',p:[2.9,11.2,-1],on:['coax']},
 '1.8':{at:[2.8,6,-1],az:.3,el:.14,d:11.5,tag:'Telèfon fix',p:[2.35,6.35,-1.3],on:['parell']},
 '1.9':{at:[-2.8,1.2,0],az:.42,el:.12,d:12.5,tag:'Placa de carrer',p:[-1.32,1.95,-.9],on:['porter']},
 '5.2':{at:[-4.2,13,.4],az:-.25,el:.08,d:23,tag:'Antena parabòlica',p:[-3.5,12.1,-.6],on:['coax']},
 '10':{at:[-2.8,6,-1],az:.3,el:.14,d:11,tag:'Mesurador de camp',p:[-2.55,6.35,-1.2],on:['coax']},
 '11':{at:[2.8,1.2,-.8],az:.3,el:.16,d:11.5,tag:'Banc de reparació',p:[2.6,1.35,-1]},
 '12':{at:[-3.2,10.6,1.2],az:.55,el:.2,d:12,tag:'Línia de vida',p:[-3.3,11.6,1.7]}
}
let renderer,scene,camera,host,label,ok=true,topic='inici',moving=!matchMedia('(prefers-reduced-motion:reduce)').matches
let yaw=0,raf=0,last=0,time=0,born=0,visible=true,hover=null
const now={at:null,az:0,el:0,d:0},levels=[],beads=[],waves=[],hits=[],api={mount,focus,setMotion,onpick(){},onhover(){},get motion(){return moving},get ok(){return ok}}
const mats={},mat=c=>mats[c]??=new T.MeshLambertMaterial({color:c})
const BOX=()=>BOX.g??=new T.BoxGeometry(1,1,1)

function add(parent,geo,m,x,y,z,cast=true){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o}
const box=(g,w,h,d,x,y,z,c=0xffffff)=>{const o=add(g,BOX(),Array.isArray(c)?c:mat(c),x,y,z);o.scale.set(w,h,d);return o}
const cyl=(g,r,h,x,y,z,c=0xffffff,r2=r,n=20)=>add(g,new T.CylinderGeometry(r2,r,h,n),mat(c),x,y,z)
const ball=(g,r,x,y,z,c=0xffffff)=>add(g,new T.SphereGeometry(r,20,14),mat(c),x,y,z)
// Barra recta entre dos punts
function rod(g,a,b,r,c){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),o=cyl(g,r,A.distanceTo(B),0,0,0,c,r,10)
 o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o
}
// La cara tallada de murs i forjats va en tinta, com en una secció d'arquitectura
const cut=(c=0xffffff)=>[mat(INK),mat(INK),mat(c),mat(c),mat(INK),mat(c)]

// Murs: dins blancs, talls en tinta. side: mur vist de costat (+x); si no, vist de front (+z)
const wall=side=>{const w=mat(0xffffff),k=mat(INK);return side?[w,w,k,w,k,k]:[k,k,k,w,w,k]}

function person(g,x,y,z,helmet,body,turn=0){
 const p=new T.Group();p.position.set(x,y,z);p.rotation.y=turn;g.add(p)
 box(p,.16,.62,.18,-.11,.31,0,INK);box(p,.16,.62,.18,.11,.31,0,INK)
 cyl(p,.25,.66,0,.94,0,body,.2);ball(p,.17,0,1.43,0,0xf0b48f)
 add(p,new T.SphereGeometry(.21,20,10,0,7,0,1.6),mat(helmet),0,1.46,0);cyl(p,.25,.03,0,1.47,.04,helmet)
 rod(p,[-.24,1.18,0],[-.2,.86,.36],.06,body);rod(p,[.24,1.18,0],[.2,.86,.36],.06,body)
 return p
}
function tv(g,x,y,screen){
 box(g,1.9,.36,.5,x,y+.18,-2.55,INK);box(g,1.65,.95,.08,x,y+.95,-2.62,INK)
 const s=box(g,1.53,.83,.02,x,y+.95,-2.57,screen);s.material=new T.MeshBasicMaterial({color:screen})
}
function sofa(g,x,y,z,c){box(g,1.9,.36,.75,x,y+.3,z,c);box(g,.22,.62,.75,x-.95,y+.31,z,c);box(g,.22,.62,.75,x+.95,y+.31,z,c);box(g,1.9,.75,.2,x,y+.45,z+.42,c)}
function rack(g,x,y,z,leds,n=6){
 box(g,.95,1.7,.55,x,y+.85,z,INK)
 for(let i=0;i<n;i++){box(g,.8,.17,.04,x,y+.3+i*.235,z+.29,0xe7e6f3);for(let k=0;k<4;k++)box(g,.07,.07,.03,x-.28+k*.15,y+.3+i*.235,z+.315,leds[(i+k)%leds.length])}
}

function build(){
 const L=i=>levels[i]??=scene.add(new T.Group())&&scene.children.at(-1)
 // Terreny i soterrani
 const g0=L(0),soil=[mat(0x2b2657),mat(0x2b2657),mat(0xffffff),mat(INK),mat(0x2b2657),mat(INK)]
 // Cap cara no pot quedar al mateix pla que una altra de color diferent: parpellejarien en moure's la càmera
 box(g0,3.59,H+.4,8.04,-6.955,-H/2-.2,-.98,soil);box(g0,5.59,H+.4,8.04,7.955,-H/2-.2,-.98,soil)
 box(g0,10.32,H+.4,1.8,0,-H/2-.2,-4.1,soil);box(g0,10.32,.4,6.2,0,-H-.2,-.1,cut())
 // Arqueta d'entrada al carrer
 box(g0,.9,.06,.9,7,.03,1.4,INK);box(g0,.7,.04,.7,7,.07,1.4,0xf5b800);box(g0,.8,.8,.1,7,-.5,3.02,0xffffff)
 for(const [x,z,s] of [[-7.6,-3.4,1],[-6.6,-4.1,.75],[9.6,.6,.9]]){cyl(g0,.08*s,1*s,x,.5*s,z,INK);ball(g0,.75*s,x,1.55*s,z,0x0fa968)}
 // Plantes: mur de fons, mur esquerre, envans i forjat
 for(let f=-1;f<4;f++){
  const g=L(f+1),y=f*H
  box(g,10.2,H,.16,0,y+H/2,-3.08,wall());box(g,.16,H,6,-5.08,y+H/2,0,wall(1))
  box(g,.12,H,2,-.56,y+H/2,-2,wall(1));box(g,.12,H,2,.56,y+H/2,-2,wall(1))
  box(g,1,H,.03,0,y+H/2,-2.97,0xd9d6ee);box(g,.16,H,.5,5.08,y+H/2,-2.75,wall(1))
  box(g,10.36,.2,6.2,0,y+H,0,cut())
  box(g,.62,.5,.14,0,y+1.55,-2.86,0xffffff);box(g,.5,.38,.02,0,y+1.55,-2.78,INK)
  if(f>=0)for(const x of [-4.1,4.1]){box(g,.86,1.15,.05,x,y+1.42,-2.99,INK);box(g,.74,1.03,.03,x,y+1.42,-2.965,0xbcd3ff)}
 }
 // Soterrani: garatge i RITI
 box(g0,2.9,.5,1.35,-2.9,-1.93,-.3,0x2f5bff);box(g0,1.6,.45,1.2,-3,-1.5,-.3,0xbcd3ff);box(g0,1.5,.06,1.22,-3,-1.27,-.3,0x2f5bff)
 for(const x of [-3.85,-1.95])for(const z of [-.95,.35]){const w=cyl(g0,.27,.2,x,-2.13,z,INK);w.rotation.x=Math.PI/2}
 rack(g0,1.6,-H,-2.5,[0xf5b800,0xf5b800,0x0fa968]);rack(g0,2.75,-H,-2.5,[0x0fa968,0xf5b800,0x2f5bff]);rack(g0,3.9,-H,-2.5,[0xff5a1f,0xf5b800])
 const reel=(x,z,c)=>{const q=new T.Group();q.position.set(x,-1.86,z);q.rotation.z=Math.PI/2;g0.add(q);cyl(q,.42,.42,0,0,0,c);cyl(q,.54,.06,0,.24,0,0xffffff);cyl(q,.54,.06,0,-.24,0,0xffffff)}
 reel(1.6,-.2,CABLE.coax);reel(2.9,.35,CABLE.fibra);reel(4.1,-.1,CABLE.parell)
 // Planta baixa: portal amb placa de carrer i taller
 const g1=L(1)
 box(g1,.16,H-.2,1,-1.95,H/2,-2.4,wall(1));box(g1,1.25,2,.1,-3.1,1,-1,INK);box(g1,1.05,1.82,.12,-3.1,.98,-1,0xbcd3ff);box(g1,.06,.45,.1,-2.72,1,-.9,INK)
 box(g1,1.1,H-.2,.14,-1.9,H/2,-1,wall());box(g1,1.2,H-.2,.14,-4.4,H/2,-1,wall())
 box(g1,.46,.8,.08,-1.75,1.4,-.9,0x2f5bff);box(g1,.28,.2,.03,-1.75,1.62,-.85,INK);for(let i=0;i<3;i++)box(g1,.26,.08,.03,-1.75,1.4-i*.13,-.85,0xffffff)
 person(g1,-1.9,.1,.7,INK,0xff5a1f,Math.PI)
 box(g1,2.7,.12,1,2.7,.92,-1.2,INK);for(const x of [1.5,3.9])box(g1,.12,.86,.85,x,.45,-1.2,INK)
 box(g1,.7,.42,.4,2,1.2,-1.35,0xff5a1f);box(g1,.4,.24,.02,1.92,1.22,-1.14,0xbcd3ff);cyl(g1,.05,.5,3.3,1.05,-1.1,0x0fa968).rotation.z=1.4;box(g1,.5,.26,.32,3.6,1.12,-1.35,0xf5b800)
 box(g1,1.7,.9,.05,2.4,1.72,-2.96,0xd9d6ee);for(let i=0;i<5;i++)box(g1,.08,.3+i%3*.14,.05,1.75+i*.32,1.72,-2.9,[INK,0xff5a1f,0x0fa968][i%3])
 person(g1,2.8,.1,-.1,0xf5b800,0x7f5cff,Math.PI)
 // Habitatges
 const g2=L(2),g3=L(3),g4=L(4)
 tv(g2,2.6,H+.1,0x0fa968);sofa(g2,2.6,H+.1,.4,0x7f5cff)
 box(g2,2.4,.9,.6,-3.4,H+.55,-2.6,0xd9d6ee);box(g2,2.5,.08,.68,-3.4,H+1.03,-2.6,INK);box(g2,.42,.5,.06,-1.3,H+1.45,-2.95,INK);box(g2,.32,.26,.03,-1.3,H+1.52,-2.9,0x2f5bff)
 cyl(g2,.75,.08,-2.8,H+.85,-.2,0xffffff);cyl(g2,.07,.75,-2.8,H+.45,-.2,INK);for(const x of [-3.9,-1.7])cyl(g2,.26,.45,x,H+.33,-.2,0xff5a1f)
 box(g3,1.5,.08,.8,2.3,2*H+.85,-1.4,INK);for(const x of [1.65,2.95])box(g3,.08,.75,.7,x,2*H+.47,-1.4,INK)
 box(g3,.62,.16,.5,2.3,2*H+.98,-1.4,0x0fa968);const hs=rod(g3,[1.95,2*H+1.16,-1.4],[2.65,2*H+1.16,-1.4],.07,0x0fa968);ball(g3,.12,1.97,2*H+1.1,-1.4,0x0fa968);ball(g3,.12,2.63,2*H+1.1,-1.4,0x0fa968)
 sofa(g3,2.4,2*H+.1,.7,0xf5b800)
 box(g3,.26,.26,.05,-3,2*H+.65,-2.97,INK)
 person(g3,-3.3,2*H+.1,-1.2,0xf5b800,0xff5a1f,.75);box(g3,.62,.42,.2,-2.75,2*H+1.02,-.85,INK).rotation.y=.4;box(g3,.44,.27,.02,-2.71,2*H+1.04,-.74,0x8dffc4).rotation.y=.4
 tv(g4,-2.9,3*H+.1,0xff5a1f);sofa(g4,-2.9,3*H+.1,.4,0x2f5bff);box(g4,.24,.24,.05,-1.55,3*H+.6,-2.97,INK)
 box(g4,1.9,.08,.8,2.7,3*H+.85,-2.3,INK);for(const x of [1.85,3.55])box(g4,.08,.75,.7,x,3*H+.47,-2.3,INK);box(g4,.85,.55,.05,2.8,3*H+1.25,-2.45,INK);box(g4,.75,.45,.02,2.8,3*H+1.25,-2.41,0xbcd3ff);cyl(g4,.27,.5,2.8,3*H+.35,-1.3,0x7f5cff)
 // Coberta: ampit, RITS, Yagi, parabòlica i línia de vida
 const g5=L(5),y=R+.1
 box(g5,10.36,.5,.16,0,y+.25,-3.02,wall());box(g5,.16,.5,6.1,-5.09,y+.25,0,wall(1));box(g5,.16,.5,6.1,5.09,y+.25,0,wall(1))
 box(g5,3.3,1.9,.14,2.9,y+.95,-2.4,wall());box(g5,.14,1.9,2,1.3,y+.95,-1.4,wall(1));box(g5,.14,1.9,2,4.5,y+.95,-1.4,wall(1));box(g5,3.6,.16,2.4,2.9,y+1.98,-1.4,cut(0xff5a1f))
 rack(g5,2.2,y,-1.95,[CABLE.coax,0x0fa968]);rack(g5,3.4,y,-1.95,[CABLE.coax,0xf5b800])
 const m=[-.9,-.6];cyl(g5,.07,4.4,m[0],y+2.2,m[1],INK);for(const [a,b] of [[-2,-2.2],[.3,-2.2],[-.9,1.1]])rod(g5,[m[0],y+2.6,m[1]],[a,y,b],.02,INK)
 // La Yagi apunta al repetidor (+x)
 const yg=new T.Group();yg.position.set(m[0],y+4.1,m[1]);yg.rotation.y=.17;g5.add(yg)
 rod(yg,[-1,0,0],[2,0,0],.05,INK);for(let i=0;i<9;i++)rod(yg,[-.5+i*.3,0,-.72+i*.045],[-.5+i*.3,0,.72-i*.045],.032,i===1?CABLE.coax:INK)
 for(const s of [-1,1])for(let k=0;k<3;k++)rod(yg,[-.75-k*.12,s*(.12+k*.2),-.65],[-.75-k*.12,s*(.12+k*.2),.65],.026,INK)
 cyl(g5,.09,1.2,-3.5,y+.6,-.6,INK)
 const dish=new T.Group();dish.position.set(-3.5,y+1.55,-.6);g5.add(dish)
 const pts=[];for(let i=0;i<=14;i++){const r=i/14*1.15;pts.push(new T.Vector2(r,r*r*.36))}
 const dm=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});add(dish,new T.LatheGeometry(pts,40),dm,0,0,0)
 for(const a of [0,2.1,4.2])rod(dish,[Math.cos(a)*1.1,.43,Math.sin(a)*1.1],[0,1.25,0],.025,INK);cyl(dish,.13,.3,0,1.25,0,CABLE.coax)
 const SAT=new T.Vector3(-8.2,16.4,3.4);dish.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),SAT.clone().sub(dish.position).normalize())
 for(const x of [-4.7,-1.6])cyl(g5,.05,1.1,x,y+.55,2.2,INK);rod(g5,[-4.7,y+1.05,2.2],[-1.6,y+1.05,2.2],.03,0xff5a1f)
 person(g5,-3.3,y,1.55,0xf5b800,0x0fa968,.3);rod(g5,[-3.3,y+1,1.7],[-3,y+1.05,2.2],.025,0xff5a1f)
 // Repetidor
 const tw=[8.4,-2.8],top=15.6
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])rod(g0,[tw[0]+a*.95,0,tw[1]+b*.95],[tw[0]+a*.16,top-1.6,tw[1]+b*.16],.06,INK)
 for(let i=0;i<8;i++){const q=k=>.95-.79*k*1.75/(top-1.6),a=q(i),b=q(i+1),y0=i*1.75,y1=y0+1.75
  for(const [u,v] of [[[-a,a],[b,b]],[[a,a],[-b,b]],[[a,a],[b,-b]],[[-a,-a],[-b,b]]])rod(g0,[tw[0]+u[0],y0,tw[1]+u[1]],[tw[0]+v[0],y1,tw[1]+v[1]],.028,INK)}
 cyl(g0,.07,2,tw[0],top-.7,tw[1],0xff5a1f);for(const s of [-.42,.42])box(g0,.12,1,.2,tw[0]+s,top-2,tw[1]+.2,0xffffff)
 // Satèl·lit
 const st=new T.Group();st.name='sat';st.position.copy(SAT);st.rotation.set(.35,.5,-.25);g5.add(st)
 box(st,.75,.95,.75,0,0,0,0xf5b800);for(const s of [-1,1]){rod(st,[0,0,0],[s*.8,0,0],.04,INK);for(const k of [0,1]){box(st,.95,.75,.05,s*(1.25+k),0,0,0x2f5bff);box(st,.03,.75,.07,s*(1.25+k),0,0,INK)}}
 cyl(st,.42,.2,0,-.6,0,0xffffff,.12)

 // Cables
 const net=new T.Group();net.name='net';scene.add(net)
 const sockets=[]
 function cable(type,pts,n=7){
  const c=CABLE[type],path=new T.CurvePath()
  pts.slice(1).forEach((p,i)=>{rod(net,pts[i],p,.042,c);const j=ball(net,.042,...p,c);j.castShadow=false;path.add(new T.LineCurve3(new T.Vector3(...pts[i]),new T.Vector3(...p)))})
  sockets.push({type,path,n:Math.max(2,Math.round(path.getLength()/2.6)),len:path.getLength()})
 }
 const zs=-2.8
 cable('coax',[[m[0]+.06,y+4,m[1]],[m[0]+.06,y+.08,m[1]],[1.95,y+.08,-1.3],[1.95,y+.3,-1.62]])
 cable('coax',[[-3.4,y+1.1,-.6],[-3.4,y+.08,-.6],[-3.4,y+.08,-1.1],[1.75,y+.08,-1.1],[1.75,y+.3,-1.62]])
 const down=[[2.2,y+.1,-1.62],[-.3,y+.1,-1.62],[-.3,y,zs]]
 cable('coax',[...down,[-.3,3*H+.7,zs],[-.3,3*H+.7,-2.94],[-1.55,3*H+.7,-2.94],[-2.1,3*H+.7,-2.85]])
 cable('coax',[...down,[-.3,2*H+.65,zs],[-3,2*H+.65,-2.9],[-3,2*H+.25,-2.6],[-2.7,2*H+.95,-.95]])
 cable('coax',[...down,[-.3,H+.45,zs],[2.6,H+.45,-2.9]])
 const up=[[7,-.4,1.4],[7,-.9,1.4],[5,-.9,1.4],[5,-.62,-2.2],[1.6,-.62,-2.2],[.3,-.62,-2.2],[.3,-.62,zs]]
 cable('fibra',[...up,[.3,3*H+.6,zs],[2.3,3*H+.6,-2.9],[2.3,3*H+.95,-2.6]])
 cable('fibra',[...up,[.3,H+.7,zs],[1.7,H+.7,-2.9]])
 const pr=[[2.75,-.7,-2.2],[2.75,-.45,-2.2],[.1,-.45,-2.2],[.1,-.45,zs]]
 cable('parell',[...pr,[.1,2*H+.5,zs],[2.3,2*H+.5,-2.9],[2.3,2*H+.95,-1.6]])
 cable('parell',[...pr,[.1,3*H+.4,zs],[3.4,3*H+.4,-2.9],[3.4,3*H+.95,-2.4]])
 const po=[[-1.75,1.8,-.95],[-1.75,2.2,-1.1],[-1.75,2.2,-2.9],[-.12,2.2,zs]]
 cable('porter',[...po,[-.12,H+1.45,zs],[-1.3,H+1.45,-2.92]])
 cable('porter',[...po,[-.12,3*H+1.5,zs],[1.2,3*H+1.5,-2.92]]);box(net,.36,.46,.06,1.25,3*H+1.5,-2.93,INK);box(net,.26,.22,.03,1.25,3*H+1.56,-2.89,0x2f5bff)
 for(const type in CABLE){
  const list=sockets.filter(s=>s.type===type),mesh=new T.InstancedMesh(new T.SphereGeometry(.105,14,10),mat(CABLE[type]),list.reduce((a,s)=>a+s.n,0))
  mesh.frustumCulled=false;net.add(mesh);beads.push({type,list,mesh})
 }
 // Fronts d'ona del repetidor a la Yagi i del satèl·lit a la parabòlica
 for(const [from,to,only,c,spread] of [[[tw[0],top,tw[1]],[m[0]+1.6,y+4.1,m[1]-.3],null,INK,.95],[SAT.toArray(),[-3.5,y+1.9,-.6],'5.2',CABLE.coax,.5]]){
  const g=new T.Group(),A=new T.Vector3(...from),B=new T.Vector3(...to),dir=B.clone().sub(A),len=dir.length();dir.normalize()
  g.position.copy(A);{const n=new T.Vector3().crossVectors(dir,new T.Vector3(0,1,0)).normalize();g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(dir,new T.Vector3().crossVectors(n,dir),n))};scene.add(g)
  const rings=Array.from({length:7},()=>{const o=new T.Mesh(new T.TubeGeometry(new(class extends T.LineCurve3{getPoint(t,v=new T.Vector3()){const a=(t-.5)*spread;return v.set(Math.cos(a),Math.sin(a),0)}getTangent(t,v=new T.Vector3()){const a=(t-.5)*spread;return v.set(-Math.sin(a),Math.cos(a),0)}}),24,.012,6),new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false}));g.add(o);return o})
  waves.push({g,rings,len,only})
 }
 // Zones que es poden tocar
 for(const [k,w,h,d,x,yy,z] of [['1.2',1,9.4,1.4,0,4.8,-2.4],['1.3',4.3,2.2,5,-2.8,8.4,0],['1.4',4.4,2.2,5,2.9,-1.2,0],['1.5',2.2,16,2.2,8.4,8,-2.8],['1.6',3.6,2.6,1.8,-.4,13.2,-.6],['1.7',3.6,2.1,2.6,2.9,10.7,-1.2],['1.8',4.3,2.2,5,2.9,6,0],['1.9',4.3,2.2,5,-2.8,1.2,0],['5.2',2.3,2.9,2.4,-3.6,11.2,-.6],['10',4.3,2.2,5,-2.8,6,0],['11',4.3,2.2,5,2.9,1.2,0],['12',3.6,2,1.1,-3.2,10.7,1.9]]){
  const o=new T.Mesh(BOX(),new T.MeshBasicMaterial());o.scale.set(w,h,d);o.position.set(x,yy,z);o.visible=false;o.userData.topic=k;o.updateMatrixWorld();hits.push(o)
 }
}

function init(){
 try{renderer=new T.WebGLRenderer({antialias:true,alpha:true})}catch{ok=false;return}
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
 scene=new T.Scene();camera=new T.PerspectiveCamera(26,1,1,160)
 scene.add(new T.HemisphereLight(0xffffff,0xc9c2f5,2.1))
 const sun=new T.DirectionalLight(0xffffff,1.75);sun.position.set(13,24,22);sun.target.position.set(0,5,0);sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:15,bottom:-14,near:1,far:70});sun.shadow.normalBias=.04;sun.shadow.radius=3
 scene.add(sun,sun.target)
 levels.length=0;build()
 const c=renderer.domElement;c.setAttribute('aria-hidden','true')
 label=document.createElement('a');label.className='etiqueta';label.tabIndex=-1;label.setAttribute('aria-hidden','true')
 new ResizeObserver(size).observe(c)
 new IntersectionObserver(e=>{visible=e.at(-1).isIntersecting;wake()}).observe(c)
 document.addEventListener('visibilitychange',wake)
 let down=null
 c.onpointerdown=e=>{down={x:e.clientX,yaw,moved:false};if(e.pointerType==='mouse')c.setPointerCapture(e.pointerId)}
 c.onpointermove=e=>{
  if(down){const dx=e.clientX-down.x;if(Math.abs(dx)>5)down.moved=true;if(down.moved){yaw=T.MathUtils.clamp(down.yaw-dx*.006,-1.1,.9);wake()}return}
  const k=pick(e);if(k!==hover){hover=k;c.style.cursor=k?'pointer':'grab';if(k)api.onhover(k)}
 }
 c.onpointerup=e=>{if(down&&!down.moved){const k=pick(e);if(k)api.onpick(k)}down=null}
 c.onpointercancel=()=>down=null
 c.onpointerleave=()=>{hover=null}
 born=moving?performance.now()+150:-1e5
}
function pick(e){
 const r=renderer.domElement.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera)
 return ray.intersectObjects(hits)[0]?.object.userData.topic||null
}
function size(){
 if(!host)return
 const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
 renderer.setSize(w,h,false);camera.aspect=w/h
 const shift=parseFloat(getComputedStyle(host).getPropertyValue('--desplaca'))||0
 camera.setViewOffset(w,h,-shift*w,0,w,h);camera.updateProjectionMatrix()
 api.fit=Math.max(1,.98/(w*(1-2*shift)/h));draw(0);wake()
}
const clampStep=(a,b,k)=>a+(b-a)*k
function draw(dt){
 const v=VIEWS[topic]||VIEWS.inici,k=!now.at||!moving?1:1-Math.exp(-dt*4.2)
 now.at??=[...v.at];let gap=0
 for(let i=0;i<3;i++){now.at[i]=clampStep(now.at[i],v.at[i],k);gap+=Math.abs(now.at[i]-v.at[i])}
 for(const p of ['az','el','d']){now[p]=clampStep(now[p],v[p],k);gap+=Math.abs(now[p]-v[p])}
 const sway=moving?Math.sin(time*.35)*.05:0,a=now.az+yaw+sway,d=now.d*(api.fit||1),e=now.el
 camera.position.set(now.at[0]+Math.sin(a)*Math.cos(e)*d,now.at[1]+Math.sin(e)*d,now.at[2]+Math.cos(a)*Math.cos(e)*d);camera.lookAt(...now.at)
 // Plans de retall ajustats a la distància: més precisió de profunditat
 camera.near=Math.max(1.5,d-20);camera.far=d+45;camera.updateProjectionMatrix()
 // Muntatge inicial: les plantes cauen al seu lloc una sola vegada
 const t=(performance.now()-born)/1000,net=scene.getObjectByName('net'),sat=scene.getObjectByName('sat'),building=t<2.3
 if(building||!api.built){
  levels.forEach((g,i)=>{const q=T.MathUtils.clamp((t-i*.17)/.95,0,1),z=1-Math.pow(1-q,4);g.position.y=(1-z)*(5+i*4.5);g.visible=q>0})
  net.visible=t>1.75;renderer.shadowMap.needsUpdate=true;api.built=!building
 }
 sat.visible=topic==='5.2'
 const o=new T.Object3D()
 for(const {type,list,mesh} of beads){
  mesh.visible=!v.on||v.on.includes(type);if(!mesh.visible)continue
  let n=0
  for(const s of list)for(let i=0;i<s.n;i++){s.path.getPoint((i/s.n+time*1.5/s.len)%1,o.position);o.updateMatrix();mesh.setMatrixAt(n++,o.matrix)}
  mesh.instanceMatrix.needsUpdate=true
 }
 for(const w of waves){
  w.g.visible=t>1.9&&(!w.only||w.only===topic)
  w.rings.forEach((r,i)=>{const q=(i/w.rings.length+time*.11)%1;r.scale.setScalar(q*w.len+.01);r.material.opacity=Math.min(1,q*8)*(1-q*.55)})
 }
 renderer.render(scene,camera)
 if(v.tag&&t>1.9){
  const p=new T.Vector3(...v.p).project(camera),w=host.clientWidth,h=host.clientHeight
  label.textContent=v.tag;label.hidden=gap>2.5
  label.style.transform='translate('+Math.min(w-label.offsetWidth/2-12,Math.max(label.offsetWidth/2+12,(p.x+1)/2*w)).toFixed(1)+'px,'+((1-p.y)/2*h).toFixed(1)+'px)'
 }else label.hidden=true
 return moving||gap>.01||building
}
function frame(t){
 raf=0;const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(moving)time+=dt
 if(draw(dt))wake()
}
function wake(){if(!raf&&renderer&&host?.isConnected&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
function mount(el){
 if(!renderer&&ok)init()
 if(!ok){el.classList.add('sense3d');return}
 host=el;el.prepend(renderer.domElement,label);size()
}
function focus(k){if(!VIEWS[k])k='inici';if(k!==topic){topic=k;yaw=0}wake()}
function setMotion(on){moving=on;if(!on){born=-1e5;api.built=false}wake()}
return api
})()

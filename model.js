function laptop(canvas){
const T=THREE, renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,4,-4,.1,80)
camera.position.z=25
const group=(parent)=>{let g=new T.Group;parent.add(g);return g},unit=group(scene),base=group(unit),battery=group(unit),board=group(unit),top=group(unit),lid=group(top)
const silver=0xb5c2cc,ink=0x192326
function piece(g,w,h,d,x,y,z,col,r=.04){
let a=w/2,b=d/2,p=new T.Shape
r=Math.min(r,b,a)
p.moveTo(-a+r,-b);p.lineTo(a-r,-b);p.quadraticCurveTo(a,-b,a,-b+r);p.lineTo(a,b-r);p.quadraticCurveTo(a,b,a-r,b);p.lineTo(-a+r,b);p.quadraticCurveTo(-a,b,-a,b-r);p.lineTo(-a,-b+r);p.quadraticCurveTo(-a,-b,-a+r,-b)
let bevel=Math.min(.018,h*.22),geo=new T.ExtrudeGeometry(p,{depth:h-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:5})
geo.center();geo.rotateX(-Math.PI/2)
// Map each canvas once across the upper face, independent of the model scale.
if(col.map){
 const {position,uv}=geo.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/(w+2*bevel),.5-position.getZ(i)/(d+2*bevel))
 uv.needsUpdate=true
}
let m=new T.Mesh(geo,col.isMaterial?col:new T.MeshStandardMaterial({color:col,metalness:.36,roughness:.36}))
m.position.set(x,y,z);g.add(m);return m}
function texture(w,h,paint){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshBasicMaterial({map:t})}
piece(base,6.4,.09,4.15,0,0,0,silver,.19)
piece(base,6.14,.02,3.93,0,.05,0,0x849097,.16)
for(let x of [-3,3])for(let z of [-1.84,1.84])piece(base,.09,.03,.09,x,.07,z,ink)
for(let i=0;i<4;i++)piece(battery,1.43,.09,3.58,(i-1.5)*1.48,0,0,0x25292d,.07)
piece(board,5.95,.04,3.49,0,0,0,0x102f2c,.13)
let seed=432,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<100;i++){let x=rand()*5.6-2.8,z=rand()*3.18-1.59;piece(board,.06+rand()*.22,.05,.05+rand()*.16,x,.04,z,i%4?ink:0xc8ad75,.01)}
for(let i=-2;i<3;i++)piece(board,.55,.09,.36,i*1.08,.08,-1.14,ink)
piece(board,1.45,.11,1.32,-.64,.09,.05,ink);piece(board,1.15,.04,1,-.64,.16,.05,silver)
let chip=piece(board,1,.12,.89,1.8,.09,.59,0x00d889)
piece(board,.79,.01,.72,1.8,.16,.59,texture(256,256,c=>{c.fillStyle='#009761';c.fillRect(0,0,256,256);c.strokeStyle='white';c.lineWidth=14;for(let i of [8,41,75,109]){c.beginPath();c.arc(128,185,i,-2.35,-.79);c.stroke()}}))
piece(top,6.4,.145,4.15,0,0,0,silver,.2)
for(let i=0;i<3;i++)piece(top,.012,.069,.23,3.21,0,-1.58+i*.4,ink)
piece(top,5.31,.027,2.16,0,.08,-.68,texture(1440,600,c=>{
c.fillStyle='#75818a';c.fillRect(0,0,1440,600);let rows=['·1234567890−=⌫','  QWERTYUIOP[]','  ASDFGHJKL:↵','  ZXCVBNM,./↑','⌘⌥        ⌥←↓→']
for(let j=0;j<6;j++)for(let i=0;i<14;i++){if(j==5&&i>3&&i<10)continue;let x=i*102.8+5,y=j*100+4;c.fillStyle='#48535e';c.beginPath();c.roundRect(x,y,j===5&&i===3?711:94,92,12);c.fill();c.fillStyle='#33454b';c.beginPath();c.roundRect(x+2,y+2,j===5&&i===3?707:90,84,11);c.fill();c.font='26px Arial';c.fillStyle='#e5efee';c.fillText(j?rows[j-1][i]||'':'F'+(i+1),x+28,y+52)}}))
piece(top,2.32,.008,1.25,0,.077,1.18,0x758088,.08);piece(top,2.28,.009,1.21,0,.083,1.18,silver,.07)
lid.position.set(0,.085,-1.96);lid.rotation.x=1.23
piece(lid,6.38,.103,3.94,0,0,-1.97,silver,.18)
piece(lid,6.3,.014,3.86,0,.059,-1.97,ink,.15)
let screen=piece(lid,6.19,.013,3.72,0,.072,-2,texture(1280,768,c=>{
let g=c.createLinearGradient(0,0,1280,740);['#d7e9eb','#b9e4da','#95d9c3','#e2f5ed','#96c8c1'].forEach((v,i)=>g.addColorStop([0,.4,.72,.78,1][i],v));c.fillStyle=g;c.fillRect(0,0,1280,768)
let a=c.createRadialGradient(640,384,0,640,384,315);a.addColorStop(0,'#ebfff6');a.addColorStop(.36,'#8dffc488');a.addColorStop(1,'#6db8a311');c.fillStyle=a;c.fillRect(0,0,1280,768)
for(let r of [70,135,205]){c.strokeStyle='#ffffff80';c.lineWidth=2;c.beginPath();c.arc(640,384,r,0,7);c.stroke()}
}),.12)
const mint=screen.material
const aurora=texture(1280,768,c=>{
 const bg=c.createLinearGradient(0,0,1250,760)
 ;['#021520','#004f51','#032334','#02131e'].forEach((v,i)=>bg.addColorStop(i/3,v))
 c.fillStyle=bg;c.fillRect(0,0,1280,768)
 for(let j=0;j<3;j++){
  for(let k=0;k<130;k++){
   let f=k/130
   c.beginPath();c.moveTo(-20,450+j*125-160*f)
   c.bezierCurveTo(290,-240+830*f,780,1050-600*f,1310,40+210*j-180*f)
   c.strokeStyle=['#92ffdf','#23f1aa','#59cfff'][j]
   c.globalAlpha=.015+.62*Math.pow(f,8);c.lineWidth=1.8;c.stroke()
  }
 }

})
const card=board.children[board.children.length-1]
scene.add(new T.HemisphereLight(0xffffff,0xaac8cb,1.85))
for(let [x,y,z,k] of [[-6,8,5,2.1],[4,3,-7,3],[4,1,7,.75]]){let l=new T.DirectionalLight(0xffffff,k);l.position.set(x,y,z);scene.add(l)}
const point=new T.Vector3, bounds=new T.Box3(), exposed=new T.Box3()
let reveal=0, previous=0
const trace=texture(1200,700,c=>{
 c.fillStyle='#103a35';c.fillRect(0,0,1200,700)
 for(let i=0;i<52;i++){
  const y=48+i*11.6, j=i%13
  c.strokeStyle=i%7?'#266056':'#699383';c.lineWidth=1.6
  c.beginPath();c.moveTo(22,y);c.lineTo(155+j*8,y);c.lineTo(231+j*8,y-42)
  c.lineTo(702-j*7,y-42);c.lineTo(774-j*7,y);c.lineTo(1170,y);c.stroke()
 }
})
piece(board,5.84,.004,3.39,0,.023,0,trace,.1)
return (open,mx,my,w,h)=>{
screen.material=wallpaper?mint:aurora
const now=performance.now(),dt=Math.min(80,now-previous)
previous=now
const target=expanded&&current===1?1:0
reveal=reduced||current!==1?target:reveal+Math.sign(target-reveal)*Math.min(Math.abs(target-reveal),dt/760)
const ease=v=>v*v*(3-2*v)
const opacity=1-ease(Math.min(1,reveal/.53))
const focus=ease(Math.max(0,(reveal-.3)/.7))
top.visible=opacity>0
top.traverse(obj=>{
 if(!obj.isMesh)return
 const mat=obj.material, blend=opacity<1
 if(mat.transparent!==blend){mat.transparent=blend;mat.depthWrite=!blend;mat.needsUpdate=true}
 mat.opacity=opacity
})
chip.position.y=.09+focus*.25;card.position.y=.16+focus*.25
chip.scale.setScalar(1+focus*.19);card.scale.setScalar(1+focus*.19)
let d=Math.min(devicePixelRatio,1.75)
if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d)){renderer.setPixelRatio(d);renderer.setSize(w,h,false)}
let width=Math.max(9.4,h?8.15*w/h:10),height=width*h/w
Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});camera.updateProjectionMatrix()
unit.rotation.set(.34+.075*my+.09*open+.59*focus,-.24-.25*open+.16*mx+.32*focus,0)
unit.position.set(0,-1.62+.8*open,0);unit.scale.setScalar(1.035-.125*open+.29*focus)
base.position.y=-.12-open*2.15;battery.position.y=-.055-open*1.36;board.position.y=-.045-open*.53;top.position.y=.08+open*.38+.32*(1-opacity)
;[base,battery,board,top].forEach((o,i)=>{o.position.x=(i-1.5)*mx*open*.12;o.position.z=(i-1.5)*my*open*.12})
chip.material.emissive.setHex(highlight||expanded?0x00ff88:0x008843)
// Keep the projected assembly within the canvas, including parallax extremes.
unit.updateMatrixWorld(true)
bounds.setFromObject(unit)
if(focus>0){
 exposed.setFromObject(board).expandByObject(battery).expandByObject(base)
 const blend=ease(Math.max(0,(reveal-.53)/.47))
 bounds.max.lerp(exposed.max,blend)
 bounds.min.lerp(exposed.min,blend)
}
const span=bounds.max.y-bounds.min.y
const fit=Math.min(1,height*(.94-.10*open)/span,width*.95/(bounds.max.x-bounds.min.x))
unit.scale.multiplyScalar(fit)
const center=(bounds.min.y+bounds.max.y)/2
unit.position.y=unit.position.y*fit-center*fit*open
const half=height*.48
unit.position.y+=Math.max(0,-half-(bounds.min.y-center*open)*fit)-Math.max(0,(bounds.max.y-center*open)*fit-half)
renderer.render(scene,camera);chip.getWorldPosition(point).project(camera)
return [(point.x+1)*w/2,(1-point.y)*h/2]}}


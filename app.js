const $=s=>document.querySelector(s),web=$('#web'),art=$('#art'),ctx=art.getContext('2d'),hot=$('#hot'),more=$('#more'),detail=$('#detail'),menu=$('dialog')
const steps=[
['Behind Every <span>Click<i aria-hidden="true"></i></span>','Ke mana data pergi setelah kamu mengeklik sebuah tautan?'],
['Di dalam perangkat','Browser menerima klikmu. Sistem operasi menyiapkan komunikasi jaringan dan meneruskan data ke adaptor Wi-Fi.','Sorot adaptor Wi-Fi','Adaptor mengubah data menjadi sinyal radio untuk dikirim ke access point. Di rumah, access point dan router sering ada dalam satu perangkat.'],
['Mencari alamat','Browser perlu alamat IP untuk menghubungi server. Jika alamat belum tersimpan, resolver DNS membantu mencarinya.','Gunakan cache DNS','Resolver sudah menyimpan jawaban yang masih berlaku. Kali ini ia bisa langsung mengirim alamat IP tanpa bertanya lagi ke server DNS lain.'],
['Memilih jalur','Router membaca alamat IP tujuan pada paket. Tabel routing membantunya menentukan ke mana paket diteruskan berikutnya.','Putuskan jalur A','Di simulasi ini, router sudah menemukan rute alternatif lewat B. Pada jaringan nyata, pemulihan memerlukan waktu dan jalur cadangan belum tentu ada.'],
['Melintasi dunia','Dalam contoh ini, server berada di luar negeri. Sinyal cahaya membawa data melalui serat optik, termasuk kabel bawah laut.','Kenapa terasa lambat?','Waktu tempuh dipengaruhi jarak, pemrosesan, dan antrean paket. Server cache terdekat bisa memperpendek perjalanan. Jalur di globe hanya ilustrasi.'],
['Di sisi server','Setelah koneksi aman terbentuk, browser mengirim permintaan HTTPS. Server memprosesnya dan mengirim respons.','Buka respons','200 OK berarti permintaan berhasil. Untuk halaman ini, browser menerima HTML, lalu meminta aset lain seperti CSS, gambar, dan JavaScript.'],
['Kembali ke layar','Browser menyusun struktur halaman dari HTML, menerapkan CSS, dan menjalankan JavaScript. Halaman yang kamu lihat adalah hasil perjalanan itu.','Ringkas perjalanan','Perangkat → pencarian DNS → routing → server → respons → tampilan. Dalam praktiknya browser bisa memuat beberapa aset secara bersamaan.']]
let model,highlight=false;try{model=laptop(web)}catch(e){console.warn(e)}
hot.onpointerenter=()=>{highlight=true;last=-1}
hot.onpointerleave=()=>{highlight=false;last=-1}
let current=-1,expanded=false,x=0,y=0,tx=0,ty=0,audio=null,progress=0,last=-1,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const sound=$('#sound')
let bus
function tone(n){
  if(muted||!audio||audio.state!=='running')return
  const t=audio.currentTime
  for(const [ratio,amp,delay] of [[1,.32,0],[2,.075,.012],[1.5,.08,.075]]){
    const o=audio.createOscillator(),g=audio.createGain(),start=t+delay
    const hz=(460+n*34)*ratio
    o.frequency.setValueAtTime(hz*1.18,start)
    o.frequency.exponentialRampToValueAtTime(hz,start+.06)
    g.gain.setValueAtTime(0,start)
    g.gain.linearRampToValueAtTime(amp,start+.014)
    g.gain.exponentialRampToValueAtTime(.0001,start+.68)
    o.connect(g).connect(bus);o.start(start);o.stop(start+.7)
  }
}
let muted=false, wallpaper=0
async function enableAudio(){
  if(muted||!window.AudioContext)return
  if(!audio){audio=new AudioContext();bus=audio.createGain();bus.connect(audio.destination);bus.gain.value=.62}
  if(audio.state!=='running')await audio.resume()
}
for(const event of ['click','keydown'])addEventListener(event,e=>{
  if(!sound.contains(e.target))enableAudio()
},{capture:true})
sound.onclick=async ()=>{
  muted=!muted
  sound.setAttribute('aria-pressed',String(muted))
  $('#sound span').textContent=muted?'Aktifkan suara':'Bisukan suara'
  if(!muted)await enableAudio()
  if(bus)bus.gain.setTargetAtTime(muted?0:.62,audio.currentTime,.015)
  if(!muted)tone(1)
}
$('#paper').onclick=()=>{
  wallpaper=1-wallpaper; last=-1;menu.close()
  if(current!==0&&current!==1&&current!==6)go(0)
}

function go(i){menu.close();scrollTo({top:Math.max(0,i%7)*(document.documentElement.scrollHeight-innerHeight)/6,behavior:reduced?'instant':'smooth'})}
$('#home').onclick=()=>go(0);$('#prev').onclick=()=>go(current-1)
$('#chapters').onclick=()=>menu.showModal();$('#closeMenu').onclick=()=>menu.close()
steps.forEach(([name],i)=>{for(let sel of ['nav','section']){let b=document.createElement('button');b.onclick=()=>go(i);let title=name.replace(/<[^>]+>/g,'');b.setAttribute('aria-label',title);if(sel==='section')b.textContent='0'+(i+1)+'　'+title;$(sel).append(b)}})
let started=0
function showDetail(v){expanded=v;started=performance.now();more.textContent=v?['','Lepas fokus','Ulangi tanpa cache','Pulihkan jalur A','Tutup penjelasan','Tutup respons','Tutup ringkasan'][current]:steps[current][2]||'';detail.textContent=v?steps[current][3]:'';more.setAttribute('aria-expanded',v);last=-1}
more.onclick=hot.onclick=()=>{
  tone(2);showDetail(!expanded)
  if(!reduced&&current!==1)$('#stage').animate([{opacity:.65,scale:'.98'},{opacity:1,scale:'1'}],320)
}
function update(n){current=n;tone(n);document.body.classList.toggle('inside',n>0);$('small').textContent=n?'Bab 0'+n+' / 06':'';$('h1').innerHTML=steps[n][0];$('p').textContent=steps[n][1];showDetail(false)
$('#next').textContent=n===6?'Ulangi perjalanan':n?'Lanjut':'Mulai perjalanan';$('#prev').style.display=n?'flex':'none'
;[...$('nav').children].forEach((b,i)=>b.classList.toggle('on',i===n))
if(!reduced)$('article').animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],350)}
addEventListener('pointermove',e=>{tx=2*e.clientX/innerWidth-1;ty=2*e.clientY/innerHeight-1})
addEventListener('keydown',e=>{if(menu.open)return;if(['ArrowRight','ArrowLeft'].includes(e.key))go(current+(e.key==='ArrowRight'?1:-1))})
const clamp=t=>Math.min(1,Math.max(0,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
let land=[],img=new Image;img.onload=()=>{let c=document.createElement('canvas');c.width=720;c.height=360;let z=c.getContext('2d');z.drawImage(img,0,0,720,360);let a=z.getImageData(0,0,720,360).data
for(let j=0;j<360;j+=2)for(let i=0;i<720;i+=2)if(a[4*(j*720+i)]<110){let lat=(90-j/2)*Math.PI/180,lon=(i/2-285)*Math.PI/180;land.push([Math.cos(lat)*Math.sin(lon),-Math.sin(lat),Math.cos(lat)*Math.cos(lon)])}last=-1};img.src=earthMap
function draw(w,h,n,t){
let c=ctx,s=Math.min(w/820,h/(n===4?740:650));c.save();c.translate(w/2,h/2);c.scale(s,s)
function dot(x,y,r,color='#5bffb9'){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=color;c.fill()}
function text(str,x,y,size=20){c.font='600 '+size+'px Manrope, sans-serif';c.fillStyle='#e4fff5';c.textAlign='center';c.fillText(str,x,y)}
function line(a,b,active=true,rev=false){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=active?'#56ffad':'#608b8055';c.lineWidth=2;c.stroke();if(active){let f=rev?1-t:t;c.shadowBlur=18;c.shadowColor='#41ffad';dot(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,6);c.shadowBlur=0}}
function route(a,b,on,phase,bend){
  const q=f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*smooth(f)+bend*Math.sin(Math.PI*f)]
  c.save();c.lineCap='round';c.beginPath()
  for(let i=0;i<=56;i++)c.lineTo(...q(i/56))
  c.strokeStyle=on?'#30ffc12b':'#80bead55';c.lineWidth=on?9:2
  if(!on)c.setLineDash([5,10])
  c.stroke()
  if(on){
    const g=c.createLinearGradient(...a,...b)
    g.addColorStop(0,'#189a80');g.addColorStop(.5,'#8affda');g.addColorStop(1,'#1fa886')
    c.strokeStyle=g;c.lineWidth=2;c.shadowBlur=13;c.shadowColor='#28ffb2';c.stroke()
    c.shadowBlur=0
    if(phase>=0&&phase<=1){
      for(let i=20;i>0;i--){c.globalAlpha=(21-i)/38;dot(...q(clamp(phase-i*.011)),4-i*.14)}
      c.globalAlpha=1;c.shadowBlur=18;dot(...q(phase),6,'#eefffa')
    }
  }
  c.restore()
}
function node(a,str,lit=true){
  let [x,y]=a;c.save();c.translate(x,y)
  const glow=c.createRadialGradient(0,0,2,0,0,53)
  glow.addColorStop(0,lit?'#29ffc596':'#60968750');glow.addColorStop(1,'#00eeaa00')
  dot(0,0,53,glow);dot(0,0,29,'#062822')
  c.strokeStyle=lit?'#74ffcc':'#43766a';c.lineWidth=1.5;c.stroke()
  dot(0,0,19,lit?'#14735d':'#214139');dot(0,0,9,lit?'#94ffda':'#658b7d')
  text(str,0,66,26);c.restore()
}
if(n===2){
 const a=[-287,0],b=[-72,0],ends=[[245,-173],[245,0],[245,173]]
 const count=expanded?2:8,k=Math.floor(t*count),u=t*count-k
 route(a,b,true,k===0?u:k===count-1?1-u:-1,-32)
 ends.forEach((v,i)=>{
   const active=!expanded&&(k===1+i*2||k===2+i*2)
   route(b,v,!expanded,active?(k%2?u:1-u):-1,(i-1)*24)
   node(v,['Root','.com','Otoritatif'][i],!expanded)
 })
 node(a,'Browser');node(b,'Resolver')
 text(expanded?'Cache aktif':'example.com',0,-266,30)
 text(expanded?'Alamat tersimpan   /   192.0.2.1':(['Tanya resolver','Tanya root','Rujukan ke .com','Tanya .com','Rujukan ke server domain','Tanya server otoritatif','Alamat IP ditemukan','Jawaban ke browser'][k]||''),0,293,23)
}
if(n===3){
 const a=[-280,0],b=[280,0]
 ;[[0,-145],[0,145]].forEach((v,i)=>{
  let on=i===+expanded
  route(a,v,on,2*t,i?18:-18);route(v,b,on,2*t-1,i?18:-18)
  node(v,'Router '+(i?'B':'A'),on)
 })
 node(a,'Asal');node(b,'Tujuan')
 text(expanded?'Jalur B aktif':'Jalur A aktif',0,-262,29)
}
if(n===4){let R=281,g=c.createRadialGradient(0,0,130,0,0,335);g.addColorStop(0,'#02271e');g.addColorStop(.83,'#187c5b');g.addColorStop(.86,'#73ffbd');g.addColorStop(1,'#00a66c00');dot(0,0,335,g)
let angle=x*.36+.18*Math.sin(t*6.283),co=Math.cos(angle),si=Math.sin(angle);c.fillStyle='#83f9bd';for(let [a,b,d] of land)if(d*co-a*si>0)c.fillRect((a*co+d*si)*R,b*R,2,2)
for(let i=0;i<3;i++){let dest=[[-212,-137],[178,-134],[-92,-200]][i],p=f=>[12+(dest[0]-12)*f,30+(dest[1]-30)*f-350*f*(1-f)];c.beginPath();c.moveTo(12,30);c.quadraticCurveTo((dest[0]+12)/2,(dest[1]+30)/2-175,...dest);c.strokeStyle='#afffd8';c.stroke();dot(...p((t+i/3)%1),6)}}
if(n===5){for(let j=0;j<6;j++){let a=-210+j*70;c.fillStyle='#134b3e';c.beginPath();c.roundRect(-165,a,330,60,10);c.fill();for(let k=0;k<26;k++){c.fillStyle='#032620';c.fillRect(-145+k*8,a+14,4,32)}dot(130,a+30,6,j===Math.floor(t*6)?'#fff':'#25e49c')}line([-330,-40],[-170,-40]);line([170,40],[330,40]);text('GET /',-255,-68);text(expanded?'200 OK':'HTML',255,12)}
if(!model&&(n<2||n===6)){c.fillStyle='#2c6051';c.fillRect(-255,-210,510,305);c.fillStyle='#b1ead6';c.fillRect(-244,-199,488,283);for(let i=0;i<4;i++){c.fillStyle=['#99abb4','#257660','#122522','#8399a0'][i];c.fillRect(-270,95+i*(n===1?46:6),540,12)}}
c.restore()}
const field=$('#field'),ink=field.getContext('2d')
const launch=$('#next')
let attraction=0,energy=0,burst=-2000
launch.onpointermove=e=>{
  if(current!==0||reduced||e.pointerType==='touch')return
  const b=launch.getBoundingClientRect()
  launch.style.setProperty('--dx',((e.clientX-b.left)/b.width-.5)*18+'px')
  launch.style.setProperty('--dy',((e.clientY-b.top)/b.height-.5)*10+'px')
  attraction=1
}
launch.onpointerleave=launch.onblur=()=>{
  attraction=0
  launch.style.setProperty('--dx','0px')
  launch.style.setProperty('--dy','0px')
}
launch.onfocus=()=>{if(!current)attraction=1}
launch.onclick=()=>{
  if(!current&&!reduced){
    burst=performance.now()
    launch.animate([{scale:1},{scale:.93,offset:.22},{scale:1.05,offset:.63},{scale:1}],{duration:380,easing:'ease-out'})
  }
  launch.onpointerleave()
  go(current+1)
}

// Two depths of optical fibres converge behind the device.
function heroField(ms,w,h,mx,my){
  const c=ink,small=w<h,t=reduced?0:ms*.00052
  energy+=((reduced?0:attraction)-energy)*.16
  const pulse=clamp((ms-burst)/560),speed=energy*.06
  c.save()
  c.globalAlpha=1-smooth(progress*2)
  const opacity=c.globalAlpha
  const center=w*(.5+.035*mx),cy=h*(.63+.024*my)
  const light=c.createRadialGradient(center,cy,0,center,cy,Math.max(w*.36,h*.45))
  light.addColorStop(0,'rgba(24,230,156,'+(.36+.24*energy)+')')
  light.addColorStop(.67,'#60f7d735');light.addColorStop(1,'#50f0df00')
  c.fillStyle=light;c.fillRect(0,0,w,h)
  for(let layer=0;layer<2;layer++){
    const count=small?15:26
    const curve=(u,k)=>{
      const v=u+.025*mx*(layer?1:-1)
      const a=Math.sin(6.8*v+t*.58+layer*2.7+k*.84)
      const b=Math.sin(10*v-t*.46+k*2.1)
      return h*((layer?.702:.57)+(small?.6:1)*(.117*a+.046*b+(k-.5)*.18)+.032*my*(layer?1:-1))
    }
    const tint=c.createLinearGradient(0,0,w,0)
    ;[layer?'#00ad84':'#039399','#ffffff','#18bd93','#faffff',layer?'#008d72':'#22b99a'].forEach((col,i)=>tint.addColorStop(i/4,col))
    c.strokeStyle=tint
    for(let j=0;j<count;j++){
      const k=j/(count-1)
      c.beginPath()
      for(let i=0;i<=112;i++)c.lineTo(w*i/112,curve(i/112,k))
      c.globalAlpha=opacity*(.07+.32*k*k+energy*.06)
      c.lineWidth=j===count-1?2:1
      c.stroke()
      if(j%5!==0)continue
      const dir=(j+layer)%2?1:-1
      const travel=(t*(.09+.009*j)+j*.317+layer*.32+speed)%1
      const u=dir>0?travel:1-travel
      const px=u*w,py=curve(u,k)
      c.globalAlpha=opacity*.9
      c.beginPath()
      for(let r=0;r<=16;r++){
        const v=u-dir*(16-r)*.0028
        c.lineTo(v*w,curve(v,k))
      }
      const tail=c.createLinearGradient(px-dir*w*.045,0,px,0)
      tail.addColorStop(0,'#00a68700');tail.addColorStop(1,'#00aa7b')
      c.strokeStyle=tail;c.lineWidth=1.6;c.stroke();c.strokeStyle=tint
      c.shadowColor='#00e9a6';c.shadowBlur=10
      c.beginPath();c.arc(px,py,(layer?3:2)+energy,0,7)
      c.fillStyle='#008f6d';c.fill();c.shadowBlur=0
      c.fillStyle='#effff9';c.beginPath();c.arc(px,py,1.1,0,7);c.fill()
    }
  }
  if(pulse<1){
    c.globalAlpha=(1-pulse)*.75
    c.strokeStyle='#00af81';c.lineWidth=2
    c.beginPath();c.ellipse(w/2,h*.82,w*.46*pulse,h*.16*pulse,0,0,7);c.stroke()
  }
  c.restore()
}

let paintTime=-100
function waves(ms,dark){
  if(ms-paintTime<48&&!reduced)return
  paintTime=ms
  const W=field.clientWidth,H=field.clientHeight,d=Math.min(devicePixelRatio,1.4)
  if(field.width!==Math.floor(W*d)||field.height!==Math.floor(H*d)){field.width=W*d;field.height=H*d}
  ink.setTransform(d,0,0,d,0,0);ink.clearRect(0,0,W,H)
  const mobile=W<H,t=reduced?0:ms*.00032,mx=reduced?0:x,my=reduced?0:y
  if(current===0){heroField(ms,W,H,mx,my);return}
  const light=ink.createRadialGradient(W*((current===0?.5:.69)+mx*.095),H*(.65+my*.08),0,W*(current===0?.5:.7),H*.65,W*.45)
  light.addColorStop(0,'rgba(0,230,145,'+(.22-dark*.16)+')');light.addColorStop(1,'rgba(0,218,137,0)')
  ink.fillStyle=light;ink.fillRect(0,0,W,H)
  const color=dark>.5?'#53efac':'#008c69'
  ink.fillStyle=ink.strokeStyle=color
  const rows=mobile?24:36
  for(let j=0;j<=rows;j++){
    const k=j/rows
    function point(u){
      const v=u+mx*.028*(1+k)
      return H*((mobile?.8:.73)+.22*(k-.5)+.095*Math.sin(7*v-1+t*.6+k*2)+.042*Math.cos(12*v+t+k*4)-.24*Math.pow(u,4)+my*.04*(1-k))
    }
    ink.globalAlpha=(.09+.27*Math.sin(k*Math.PI))*(1-.5*dark)
    ink.beginPath()
    for(let i=0;i<W;i+=mobile?8:10){let Y=point(i/W),r=.65+k*.58;ink.moveTo(i+r,Y);ink.arc(i,Y,r,0,Math.PI*2)}
    ink.fill()
    if(j%8===3){
      ink.globalAlpha=.17;ink.lineWidth=.8;ink.beginPath()
      for(let i=0;i<=W;i+=3)ink.lineTo(i,point(i/W))
      ink.stroke()
      const u=(t*.16+j*.37)%1
      ink.globalAlpha=.85;ink.beginPath();ink.arc(W*u,point(u),2.6,0,7);ink.fill()
    }
  }
  ink.globalAlpha=1
}
let lastHeight=innerHeight
function frame(ms){
requestAnimationFrame(frame);if(document.hidden)return
if(lastHeight!==innerHeight){
  const delta=Math.abs(lastHeight-innerHeight)
  lastHeight=innerHeight
  if(current>=0&&delta>120)scrollTo({top:progress*(document.documentElement.scrollHeight-innerHeight)/6,behavior:'instant'})
  last=-1
}
let p=6*scrollY/(document.documentElement.scrollHeight-innerHeight);progress=reduced?Math.round(p):p;let n=Math.round(progress);if(n!==current)update(n)
let w=art.clientWidth,h=art.clientHeight,d=Math.min(2,devicePixelRatio)
if(art.width!==Math.floor(w*d)||art.height!==Math.floor(h*d)){art.width=Math.floor(w*d);art.height=Math.floor(h*d);last=-1}
if(last===progress&&(reduced||ms-frame.time<32))return;frame.time=ms;last=progress
x+=(tx-x)*.12;y+=(ty-y)*.12
let dark=smooth((progress-1.15)/.7)*(1-smooth((progress-5.16)/.72))
waves(ms,dark);$('main').style.setProperty('--dim',dark);document.body.classList.toggle('dark',dark>.53)
let open=smooth(progress),alpha=1-smooth((progress-1.25)/.5)+smooth((progress-5.2)/.65)
ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
web.style.opacity=alpha;if(n!==1)hot.textContent=''
if(alpha>0&&model){
let a=reduced?0:x,b=reduced?0:y,pt=model(n>=5?0:open,a,b,w,h)
const hero=1-smooth(progress),portrait=matchMedia('(max-aspect-ratio:1/1)').matches
const drift=reduced?0:Math.sin(ms*.0013)*4
const shiftX=portrait?0:-17.5*hero
const shiftY=portrait?-4*hero:10*hero
const zoom=(1-(portrait?.02:.21)*hero)
web.style.transform='translate('+shiftX+'vw,calc('+shiftY+'vh + '+drift+'px)) scale('+zoom+')'
web.style.filter='drop-shadow(0 24px 16px #164e4038)'
if(n===1){pt[0]=w/2+(pt[0]-w/2)*zoom+shiftX*innerWidth/100;pt[1]=h/2+(pt[1]-h/2)*zoom+shiftY*innerHeight/100+drift;if(!hot.textContent)hot.textContent='Adaptor Wi-Fi';hot.style.left=Math.min(w-68,pt[0])+'px';hot.style.top=(pt[1]-(expanded?Math.min(55,w*.057):0))+'px'}}
if(!model||n>=2&&n<=5){ctx.globalAlpha=model?1-alpha:1;draw(w,h,n,reduced?.35:(Math.max(0,ms-started)/(n===2?(expanded?2400:8400):n===4?12000:3200))%1);ctx.globalAlpha=1}}
requestAnimationFrame(frame)

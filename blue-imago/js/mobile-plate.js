'use strict';

// 由阅读器推进同一帧时钟。绘制层只读取梦境锚星和时间，不控制翻页。
function createBookPlate({screen,bookRule,opacity,X,Y,south,wingRadius,lowerRadius,mapTime,dreamLight,study}){
const upperRadius=64,north=Y-wingRadius-upperRadius;
function orbit(g,x,y,r,a,b,w,o,dash=[]){
  g.globalAlpha=o;g.strokeStyle=inkBlue;g.lineWidth=w;g.setLineDash(dash);
  g.beginPath();g.arc(x,y,r,a*rad,b*rad);g.stroke();g.setLineDash([]);
}
let wings,printer;
function mount(pair){
  printer?.terminate();printer=null;
  wings=pair;
}
// 制版比一帧长。把同一份画法交给后台，传回两张透明印版。
// 不支持离屏绘制时，等到确实需要显影再在本页印一次。
function prepare(){
  if(!window.Worker||!window.OffscreenCanvas)return;
  const source=[$('#ink-primitives').textContent,$('#ink-plates').textContent,
    'const pair=printPair().map(c=>c.transferToImageBitmap());postMessage(pair,pair)'];
  const url=URL.createObjectURL(new Blob(source,{type:'text/javascript'}));
  try{
    printer=new Worker(url);
    printer.onmessage=e=>mount(e.data);
    printer.onerror=e=>{e.preventDefault();printer?.terminate();printer=null};
  }catch{printer=null}
  finally{URL.revokeObjectURL(url)}
}
// 一格月相等四位中轴数据，二十四格走完一周。两个月错开七格。
const electric='#084de8',cycle=5,steps=24;
const mod=(x,n)=>((x%n)+n)%n;
const clockBits=t=>(t-.61)*4.8;
const bell=(x,width)=>1-span(Math.abs(x),0,width);
const gate=(t,a,b,c,d)=>span(t,a,b)*(1-span(t,c,d));
// 同一块月面印两次，用弦线裁出背光面。纸纹不翻转，盈亏在刻度之间连续移动。
function moonFace(dark){
  const g=surface(32,32),r=random(72);
  g.translate(16,16);
  dot(g,0,0,14,dark?'#113e9e':paperWhite);
  const dust=dark?paperWhite:inkBlue;
  for(let i=0;i<1000;i++){
    const x=r()*28-14,y=r()*28-14,d=Math.hypot(x,y);
    if(d>13.75)continue;
    const grain=.14+.26*span(d,8,14)+.21*Math.cos(x*.84+Math.sin(y))**4;
    dot(g,x,y,.12+.46*r()**3,dust,r()*grain);
  }
  return g.canvas;
}
const fullMoon=moonFace(false),shadowMoon=moonFace(true);
function moon(g,y,phase){
  const edge=-Math.cos(phase*2*PI/steps);
  g.save();g.globalAlpha=1;g.translate(X,y);
  g.drawImage(fullMoon,-16,-16,32,32);
  const side=mod(phase,steps)>steps/2?-1:1;
  g.save();g.scale(side,1);
  g.beginPath();g.arc(0,0,14,-PI/2,PI/2,true);
  g.ellipse(0,0,14*Math.abs(edge),14,0,PI/2,-PI/2,edge>0);
  g.closePath();g.clip();g.scale(side,1);
  g.drawImage(shadowMoon,-16,-16,32,32);
  g.restore();
  orbit(g,0,0,14,0,360,.49,.81);
  g.restore();
}
function chart(){
  const g=surface(424,924,2);
  stroke(g,X,163,X,787,.72,.74);
  for(const side of [-1,1]){
    stroke(g,X+side*81,Y,X+side*160,Y,.37,.26);
    dot(g,X+side*wingRadius,Y,1.27,inkBlue,.72);
  }
  return g.canvas;
}
const atlas=chart();
const vow=binary('即便所有更新都崩溃成废墟，我也永远会找到你。');
const spool=$('.silk .spool').getContext('2d');
const bitAt=i=>vow[((i%vow.length)+vow.length)%vow.length];
const front=t=>mix(148,848,span(t,.61,2.12));
// 每二十四位承诺，蓝光从另一扇翅起笔。
const sky=$('.silk .tide').getContext('2d');
const firstRay=1.74;
function glint(g,x,y,r,a){
  dot(g,x,y,r*2.9,electric,.07*a);
  dot(g,x,y,r,electric,a);
  dot(g,x,y,r*.37,'#87caff',a);
}
function arcLight(g,x,y,r,a,b,width,alpha){
  g.beginPath();g.arc(x,y,r,a*rad,b*rad,b<a);
  g.strokeStyle=electric;g.lineWidth=width;g.globalAlpha=alpha;g.stroke();
}
function lunarOrbit(g,t,lower,beat){
  const y=lower?south:north,mid=lower?270:90,r=lower?lowerRadius:upperRadius;
  const phase=clockBits(t)/4+(lower?7:0),index=mod(Math.floor(phase),steps);
  const direction=lower?1:-1,hand=-90+direction*phase*360/steps;
  moon(g,y,phase);
  const age=beat?.age??mod(Math.max(0,t-firstRay),cycle),light=bell(age-3.55,1.42);
  // 细内圈计月，外圈接住从两翼传来的光。上弧留开口，下弧让小蝶飞完一周。
  orbit(g,X,y,23,hand-134,hand+22,.36,.38);
  for(let i=0;i<steps;i++){
    const a=-90+direction*i*360/steps,p=polar([X,y],20,a);
    stroke(g,...p,...polar([X,y],i%6?21.1:23,a),i===index ? .85:.38,i===index ? .91:.36,i===index?electric:inkBlue);
  }
  glint(g,...polar([X,y],23,hand),1.07,.68+.32*light);
  const drift=direction*(beat ? clockBits(firstRay)+(lower?28:0)+48/PI*Math.sin(PI*Math.max(0,t-firstRay)/10) : phase*4);
  orbit(g,X,y,43,mid-53+drift,mid+53+drift,.46,.46,[.85,2.56]);
  orbit(g,X,y,43,mid+109+drift,mid+146+drift,.4,.38);
  const needle=mid+53+drift;
  dot(g,...polar([X,y],43,needle),1.06,inkBlue,.68);
  orbit(g,X,y,r-6,mid-37,mid+37,.43,.41);
  for(const a of [mid-37,mid+37]){
    stroke(g,...polar([X,y],r-7,a),...polar([X,y],r+1,a),.44,.57);
    dot(g,...polar([X,y],r-6,a),.83,inkBlue,.72);
  }
  for(const side of [-1,1]){
    const a=mid+side*64;
    stroke(g,...polar([X,y],r,a),...polar([X,y],r+10,a),.45,.64);
    dot(g,...polar([X,y],r,a),1.48,inkBlue,.82);
  }
  const contact=y+(lower?-r:r);
  dot(g,X,contact,2.45,inkBlue);
  glint(g,X,contact,2.35,light);
  const u=span(age,3.14,4.36);
  glint(g,X,mix(contact,y+(lower?-15:15),u),1.14,bell(age-3.75,.66));
  arcLight(g,X,y,14.7,hand-180*light,hand+180*light,.86,light*.81);
}

// 主脉和横脉共用制版的曲线。光走到分叉才点亮支路，在两根穿过星弧的脉上交给月轮。
const raySpeed=141;
const paths=tracery.map(({f,i,start,at})=>{
  const end=at(1),origin=at(0),r=random(3781+f*777+i*119);
  const length=Math.hypot(end[0]-origin[0],end[1]-origin[1]);
  const parentLength=Math.hypot(...vein(f,i,0,1));
  const delay=.045*(i%3)+.026*i;
  const begin=delay+start*parentLength/raySpeed,duration=start?length/83:parentLength/raySpeed;
  const grains=Array.from({length:start?0:46},()=>{
    const t=.15+.85*r(),[x,y]=at(t),s=(2+8*r())*(1-.42*t);
    return {x,y,t,dx:(r()-.16)*s,dy:(r()-.5)*s*2,size:(.26+.68*r())*(1-.69*t*t)};
  });
  let link;
  if(!start&&i===(f?4:2)){
    let lo=0,hi=1;
    for(let j=0;j<14;j++){
      const u=(lo+hi)/2;
      if(Math.hypot(...at(u))<wingRadius)lo=u;else hi=u;
    }
    const [x,y]=at(hi);
    link={angle:Math.atan2(y,x)/rad,arrival:begin+hi*duration};
  }
  const tail=f===1&&i===4&&!start;
  return {f,i,at,begin,duration,branch:start>0,grains,link,tail};
});
// 晕色只落在鳞粉上。外翼逐渐透纸，另让一小段亮脉跟着光尖掠过空隙。
const bloom=surface(190,320,2),tinted=surface(190,320,2),wingMask=wingShape();
function flow(g,{p,q,strength,lift}){
  const {at,branch}=p;
  const head=clamp(q+.065),tail=clamp(q-(branch ? .68:.32));
  if(tail>=head)return;
  const dye=g.createLinearGradient(...at(tail),...at(head));
  dye.addColorStop(0,'#0034ff00');dye.addColorStop(.64,'#003aff');
  dye.addColorStop(.84,'#287cff');dye.addColorStop(1,'#246bff00');
  strand(g,at,tail,head,7);
  g.strokeStyle=dye;
  const width=(p.tail ? 1 : branch ? .21 : .42)*(1-.77*lift);
  g.globalAlpha=strength*.32*(1-lift);g.lineWidth=14*width;g.stroke();
  g.globalAlpha=strength*.61*(1-.78*lift);g.lineWidth=6*width;g.stroke();
  g.globalAlpha=strength;g.lineWidth=2.4*width;g.stroke();
}
function scintilla(g,{p,q,strength,lift},side,turn){
  const {f,i,at,branch}=p;
  const [x,y]=at(clamp(q));
  const tip=strength*(1-span(q,.78,1.08)),fine=1-.67*lift;
  const thread=p.tail?1:.52;
  const head=clamp(q+.025),tail=clamp(q-(branch ? .52:.2));
  if(tip>0&&head>tail){
    const gleam=g.createLinearGradient(...at(tail),...at(head));
    gleam.addColorStop(0,'#003bff00');
    gleam.addColorStop(.76,'#144aff');
    gleam.addColorStop(1,'#75adff00');
    strand(g,at,tail,head,5);
    g.strokeStyle=gleam;g.globalAlpha=tip*(branch ? .57:.82);
    g.lineWidth=(branch ? .79:1.32)*fine*thread;g.stroke();
  }
  glint(g,x,y,(branch ? .56:.95)*fine*Math.sqrt(thread),tip);
  dot(g,x,y,(branch ? .37:.64)*fine*Math.sqrt(thread),'#bedfff',tip);
  if(branch||(i+turn)%3!==0)return;
  // 经过鳞片才显出几位承诺。扶正左半边的字，翅尖的数字随散粉离开。
  for(let j=0;j<5;j++){
    const t=q-.048*j;
    if(t<.16||t>.97)continue;
    const [a,b]=at(t),[u,v]=at(t+.01);
    g.save();g.translate(a,b);g.rotate(Math.atan2(v-b,u-a));g.scale(side,1);
    g.globalAlpha=strength*(1-.16*j)*span(t,.16,.32)*(1-span(t,.52,.88));
    g.fillStyle=t<.42?'#c2eaff':'#063ee0';
    g.fillText(bitAt(Math.floor(t*20)+f*129+i*24+turn*24+side*48),0,-2.7);g.restore();
  }
}
function looseLight(g,{p,q,strength}){
  for(const {x,y,t,dx,dy,size} of p.grains){
    const age=q-t;
    if(age<0||age>.39)continue;
    const k=age/.39;
    dot(g,x+dx*k,y+dy*k,size,electric,(1-k)*strength);
  }
}
const wingLag=(f,turn)=>(turn%2?1-f:f)*.22;
function wingLight(g,{age,turn,speed},silkLight){
  const linger=1-span(age,2.28,3.32);
  if(!wings||age<=0||!linger||reduce.matches)return;
  const clock=age*speed;
  const active=[];
  bloom.save();bloom.translate(0,160);
  for(const p of paths){
    const lag=wingLag(p.f,turn);
    const q=(clock-p.begin-lag)/p.duration;
    if(q<=0||q>=1.42)continue;
    if(!active.length)bloom.clearRect(0,-160,190,320);
    const power=span(q,0,.13)*(1-span(q,.84,1.42));
    const strength=power*(turn&&(p.i+turn)%3!==0 ? .62 : 1);
    // 横脉在翅面中段才起笔，延续主脉在这里的轻重。
    const lift=p.branch?span(Math.hypot(...p.at(clamp(q))),34,132):span(q,.24,.94);
    const ray={p,q,strength,lift};
    flow(bloom,ray);
    active.push(ray);
  }
  bloom.restore();
  for(const side of [-1,1]){
    g.save();g.translate(X,Y);g.scale(side,1);g.globalAlpha=1;
    if(active.length){
      tinted.globalCompositeOperation='copy';tinted.drawImage(bloom.canvas,0,0,190,320);
      tinted.globalCompositeOperation='destination-in';
      tinted.drawImage(wings[side>0?1:0],0,-20,200,380);
      g.drawImage(tinted.canvas,0,-160,190,320);
      // 脉光和数字贴着翅膜，脱落的几点鳞粉可以漂到纸白里。
      g.save();g.clip(wingMask);
      g.textAlign='center';g.textBaseline='middle';g.font='5.2px monospace';
      for(const ray of active)scintilla(g,ray,side,turn);
      g.restore();
      for(const ray of active)looseLight(g,ray);
    }
    silkLight(g,clock,turn,linger);
    g.restore();
  }
}

// 字模只印一次。星弦在蝶轮之外分三道，中央一弦最亮，两侧是较轻的断弧。
const starDigits=surface(10,9,2);
starDigits.font='6.5px monospace';starDigits.fillStyle=electric;
starDigits.textAlign='center';starDigits.textBaseline='middle';
starDigits.fillText('0',2.5,4.5);starDigits.fillText('1',7.5,4.5);
// 上下月轮与中间星弧沿用同一齿距。
const wheels=[
  {y:north,r:upperRadius,n:36,sign:1},
  {y:Y,r:wingRadius,n:72,sign:-1},
  {y:south,r:lowerRadius,n:54,sign:1}
];
function tooth(w,i,teeth,offset=0){
  return polar([X,w.y],w.r+offset,-90+(i+w.sign*teeth)*360/w.n);
}
// 两个月盘用同一把分度尺。中间只在露纸处留下断弧和星位，仍与上下盘等弧长反转。
function gear(g,w,teeth){
  const {y,r,n,sign}=w,angle=-90+sign*teeth*360/n;
  if(y===Y){
    for(const a of [-90,0,90,180]){
      const half=a%180?32:12;
      orbit(g,X,y,r,a-half,a+half,.42,.23,[.65,2.05]);
      orbit(g,X,y,r,a-7,a+7,.42,.5);
    }
    for(let i=0;i<n;i+=6){
      const p=tooth(w,i,teeth);
      const a=span(Math.abs(p[1]-Y),102,122);
      if(a)dot(g,...p,.97,inkBlue,.68*a);
    }
    return;
  }
  g.save();
  if(y===north){
    g.beginPath();g.rect(0,177,424,924);g.clip();
    orbit(g,X,y,r,-32,212,.48,.44);
  }else orbit(g,X,y,r,0,360,.47,.43);
  for(let i=0;i<n;i++){
    const p=tooth(w,i,teeth),major=i%6===0;
    const a=y===north?span(p[1],177,195):1;
    if(!a)continue;
    const size=major?4.7:i%3?1.45:2.8;
    stroke(g,...p,...tooth(w,i,teeth,size),major ? .52:.38,a*(major ? .68:.4));
    if(major)dot(g,...p,.94,inkBlue,.74*a);
    if(i%(n/3)===0){
      const start=angle+i*360/n;
      arcLight(g,X,y,r,start-sign*16,start,.86,.73*a);
      orbit(g,X,y,r-3.3,start-19,start+6,.42,.51*a);
      orbit(g,...p,2.48,0,360,.42,.64*a);
      glint(g,...p,1.18,.9*a);
    }
  }
  g.restore();
}
function star(g,x,y,s,a){
  g.save();g.translate(x,y);g.scale(s,s);
  path(g,'M0 -1L.13 -.15L.66 0L.13 .15L0 1L-.13 .15L-.66 0L-.13 -.15Z',electric,null,0,a);
  g.restore();
}
// 指尖只扰动悬在下月轮的粉尘。坐标与画纸一致，松手后留一段回流。
let breeze=null;
function moveMist(x,y){
  const now=performance.now();
  if(!breeze)breeze={x,y,level:0,last:now-16};
  breeze.toX=x;breeze.toY=y;breeze.held=true;
}
function releaseMist(){
  if(breeze)breeze.held=false;
}
function suspendedMist(g,t,haze,ink){
  if(breeze){
    const now=performance.now(),dt=Math.min(100,now-breeze.last);
    breeze.last=now;
    const k=1-Math.exp(-dt/88);
    breeze.x=mix(breeze.x,breeze.toX,k);breeze.y=mix(breeze.y,breeze.toY,k);
    breeze.level=mix(breeze.level,+breeze.held,1-Math.exp(-dt/(breeze.held?120:390)));
    if(!breeze.held&&breeze.level<.006)breeze=null;
  }
  if(!ink)return;
  const hand=breeze?.level||0;
  const drift=12*Math.sin(t*.34),lift=5*Math.sin(t*.54);
  g.save();g.translate(X,south);
  // 两缕雾在月后错身。较细的尘附在横向气流里，近手处才绕开一个小涡。
  const mist=hand?(haze.touch??=surface(408,200,2)):g;
  mist.save();
  if(hand){
    mist.clearRect(0,0,408,200);
    mist.translate(204,92);
  }
  mist.globalAlpha=.46*ink;
  mist.drawImage(haze.sheet,-192+drift,-44+lift,384,153);
  mist.scale(-1,1);mist.globalAlpha=.34*ink;
  mist.drawImage(haze.sheet,-183+drift*.68,-75-lift,366,129);
  if(hand){
    const {x,y}=breeze;
    mist.scale(-1,1);
    const clear=mist.createRadialGradient(x,y,2,x,y,62);
    clear.addColorStop(0,'#000');clear.addColorStop(1,'#0000');
    mist.globalCompositeOperation='destination-out';
    mist.globalAlpha=.83*hand;mist.fillStyle=clear;
    mist.fillRect(x-62,y-62,124,124);
    g.globalAlpha=1;g.drawImage(mist.canvas,-204,-92,408,200);
  }
  mist.restore();
  g.fillStyle=inkBlue;
  for(const p of haze.dust){
    const a=t*p.speed+p.phase;
    let x=p.x+9*Math.sin(a)+drift*p.layer;
    let y=p.y+5*Math.cos(a*.86)+lift*p.layer;
    let strength=0;
    if(hand){
      const dx=x-breeze.x,dy=y-breeze.y,d=Math.sqrt(dx*dx+dy*dy+25);
      strength=hand*(1-span(d,7,76));
      const force=strength*(24+8*Math.sin(a))/d;
      x+=force*(dx-.66*dy);
      y+=force*(dy+.66*dx)-strength*9;
    }
    g.globalAlpha=ink*p.ink*(1+strength*1.65);
    g.fillRect(x,y,p.w,p.w);
  }
  g.restore();
}
// 落雾按后翼的节拍重放。换夜只在两次落雾之间补一缕薄雾，不重置合相。
let haze;
function moonMist(g,t,{age,turn,speed,dir,full},mapOpen){
  const fall=age*speed-wingLag(1,turn);
  const flip=mapOpen?span(t-mapTime(),0,1.48):1;
  const turning=flip>0&&flip<1;
  const falling=fall>.29&&fall<4.02;
  const floating=span(t-firstRay,1.94,2.8);
  if(reduce.matches||(!turning&&!falling&&!floating))return;
  if(!haze){
    const v=surface(384,176,2),r=random(1977);
    for(let i=0;i<17000;i++){
      const u=r(),x=384*u,k=Math.floor(r()*9)/8,spread=(r()+r()+r()-1.5);
      const y=87+31*Math.sin(6.7*u+k*.9)+14*Math.sin(14*u-k*2)+spread*(1.6+33*k*k);
      const a=Math.sin(PI*u)**2*(.45+r()*.55);
      if(i<550){
        const radius=4+18*r(),d=v.createRadialGradient(x,y,0,x,y,radius);
        d.addColorStop(0,'#698dde');d.addColorStop(1,'#839fea00');
        v.globalAlpha=a*.044;v.fillStyle=d;v.fillRect(x-radius,y-radius,radius*2,radius*2);
      }else dot(v,x,y,.12+r()**5*.58,i%4?inkBlue:paperWhite,a*(.09+.46*r()));
    }
    // 取后翼原版的坐标。尘粒各自离开脉尖，落向月轮时才逐渐被横风吹开。
    const motes=[];
    for(let i=0;i<710;i++){
      const rib=r()*6.9,side=i%2?1:-1;
      const [x,y]=vein(1,rib|0,rib%1,.24+.7*r());
      const at=.07+x/raySpeed+y/240+.23*r();
      motes.push({x:side*x,y,at,life:1.01+.91*r(),drift:(r()-.5)*105,
        w:.46+1.05*r()**4,ink:.2+.58*r()**3});
    }
    const dust=[];
    for(let i=0;i<640;i++){
      const x=(r()-.5)*318,layer=i%3===0?-1:1;
      const y=15+layer*(13+19*Math.sin(x*.019+.48))+(r()+r()+r()-1.5)*32;
      dust.push({x,y,layer,phase:2*PI*r(),speed:.38+.39*r(),w:.38+.81*r()**3,
        ink:(.09+.27*r()**2)*(1-span(Math.abs(x),94,159))});
    }
    haze={sheet:v.canvas,motes,dust};
  }
  const {sheet,motes}=haze;
  const settle=gate(fall,1.63,2.54,2.89,4.02);
  suspendedMist(g,t,haze,floating*(1-.75*settle));
  if(turning){
    g.save();
    g.globalAlpha=.82*Math.sin(PI*flip)*(1-gate(fall,.29,.92,2.69,4.02));
    g.drawImage(sheet,X-220+28*flip,mix(Y-79,south-40,flip),440-56*flip,200-24*flip);
    g.restore();
  }
  if(!falling)return;
  const amp=full?1:.53;
  g.save();g.translate(X,Y);
  // 前沿从两片后翅下各卷出一缕，越过星弧后才展宽，在月轮后方散尽。
  for(const side of [-1,1]){
    const u=clamp((fall-.42-.09*dir*side)/2.54);
    if(!u||u===1)continue;
    const drop=u*u*(2-u),spread=span(u,.13,.96);
    const w=157+126*spread,h=78+61*spread;
    const x=side*(65+29*Math.sin(u*PI)-39*spread);
    const y=mix(35,south-Y+48,drop);
    g.save();g.translate(x,y);
    g.scale(side,1);g.rotate(.46-.73*spread);
    g.globalAlpha=amp*gate(u,0,.25,.6,1);
    g.drawImage(sheet,-w*.5,-h*.5,w,h);
    // 留在后缘的较轻一层慢半步，散开时让两股尘错过去。
    g.globalAlpha*=.54;g.rotate(-.45);
    g.drawImage(sheet,-w*.63,-h*(.49+.45*spread),w*1.14,h*.83);
    g.restore();
  }
  g.fillStyle=electric;
  for(const p of motes){
    const u=(fall-p.at)/p.life;
    if(u<=0||u>=1)continue;
    const v=u*(.46+.54*u);
    const y=mix(p.y,south-Y+47,v);
    const x=p.x*(1-.18*v)+p.drift*u+dir*18*v*Math.sin(u*5+p.x*.026);
    g.globalAlpha=p.ink*amp*gate(u,0,.16,.42,1);
    g.fillRect(x,y,p.w,p.w*(1+.83*u));
  }
  if(settle){
    g.globalAlpha=.82*amp*settle;
    g.drawImage(sheet,-192+dir*11*(fall-2.6),south-Y-57,384,156);
  }
  g.restore();
}
// 一束光从蝶心沿中轴落到月轮，顺弧抵达所触的星，再折向下弦，交给摘句。
// 小蝶经过哪颗星，那颗也会短暂复亮，但不会替读者换句。
function dreamSky(g,t,proximity){
  const {litAt,stars,pick}=dreamLight();
  const age=Math.max(0,t-litAt),still=reduce.matches;
  g.save();g.globalAlpha=1;
  stars.forEach(({x,y,west},i)=>{
    const active=i===pick;
    const near=proximity?.(stars[i])??0;
    const dir=west?-1:1;
    stroke(g,x+dir*5,y,x+dir*18,y,.54,.68);
    dot(g,x,y,2.05,inkBlue);
    if(!active)orbit(g,x,y,4.1,0,360,.48,.56*(1-near));
    if(active||near>.01){
      star(g,x,y,(active?7:3.6)+near*4.3,active?1:near);
      if(near)orbit(g,x,y,4+near*3.6,0,360,.54,.72*near);
      glint(g,x,y,1.52,active ? .86 : .88*near);
    }
    if(!active)return;
    const angle=Math.atan2(y-south,x-X)/rad;
    const start=-90,end=west?(angle>0?angle-360:angle):angle;
    const q=still?1:span(age,.1,.68);
    const last=[X,south+lowerRadius];
    // 星光留下的两条细弦每夜随锚点换形。
    for(const [j,other] of stars.entries())if(j!==i){
      const v=still?1:span(age,.52,.96);
      stroke(g,x,y,mix(x,other.x,v),mix(y,other.y,v),.4,.28);
    }
    if(still||age>1.6)return;
    if(age<.23)glint(g,X,mix(Y,south-lowerRadius,span(age,0,.23)),1.55,1);
    if(age>.1&&age<.8){
      const head=mix(start,end,q),tail=mix(start,end,span(age,.22,.8));
      arcLight(g,X,south,lowerRadius,tail,head,1,.9);
      glint(g,...polar([X,south],lowerRadius,head),1.6,1);
    }
    const v=span(age,.59,1.13),tail=span(age,.78,1.34);
    const at=k=>[mix(x,last[0],k),mix(y,last[1],k)];
    if(v>tail){
      stroke(g,...at(tail),...at(v),.73,.8,electric);
      glint(g,...at(v),1.48,.95);
    }
    if(age>1.07)glint(g,X,mix(last[1],752,span(age,1.07,1.49)),1.4,1-span(age,1.25,1.51));
  });
  g.restore();
}
let bookOrbit;
function activeOrbit(){
  if((reduce.matches&&!study)||typeof createBookOrbit!=='function')return null;
  return bookOrbit??=createBookOrbit({
    screen,bookRule,X,Y,south,wingRadius,cycle,firstRay,paths,wingLag,raySpeed,wingMask,
    wheels,tooth,gear,orbit,glint,arcLight,star,electric,mod,bell,gate,starDigits,bitAt,
    lunarOrbit,paintWing,wingLight,moonMist,dreamSky,study
  });
}
function draw(t,fade,anchors,unlit){
  const g=sky,head=front(t);
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,424,924);
  opacity(g.canvas,fade);
  if(!fade||head<=163){bookOrbit?.clear();return}
  g.save();g.beginPath();g.rect(0,0,424,head);g.clip();
  const plate=activeOrbit();
  if(plate){
    plate.draw(g,t,fade,wings,anchors,unlit);
  }else{
    bookOrbit?.clear();
    for(const wheel of wheels)gear(g,wheel,0);
    lunarOrbit(g,t,false);lunarOrbit(g,t,true);
    if(anchors)dreamSky(g,t);
  }
  g.restore();
}

// 每过一个字距，从上端送入下一位，绕到背面时墨色变轻。
function wind(t,fade=1,split=1){
  const g=spool,head=front(t),travel=clockBits(t),first=Math.floor(travel);
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,48,924);
  if(!fade||head<163)return;
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=inkBlue;
  const start=mix(163,128,split);
  for(let i=-5;i<90;i++){
    const y=163+(i+travel-first)*7.25;
    if(y>=Math.min(head,787))break;
    const a=(y-Y)*.039-t*.47,depth=.5+.5*Math.cos(a);
    const moonDistance=Math.min(Math.abs(y-north),Math.abs(y-south));
    const radius=9+10*(1-span(moonDistance,0,41))+2*Math.sin(y*.018);
    const edge=span(y,start,start+20)*(1-span(y,756,787))*span(head-y,0,16);
    g.globalAlpha=fade*edge*(.16+.49*depth);
    g.font=(5.4+depth*1.7)+'px monospace';
    g.fillText(bitAt(first-i),24+Math.sin(a)*radius,y);
  }
}
function meridian(g,t,fade,split=1){
  const head=front(t);
  wind(t,fade,split);
  if(head<=148||!fade)return;
  g.save();g.globalAlpha=fade;g.beginPath();g.rect(0,0,424,head);g.clip();
  g.drawImage(atlas,0,0,424,924);
  stroke(g,118,163,209,163,.46,.48*fade*(1-split));stroke(g,233,163,324,163,.46,.48*fade*(1-split));
  if(split)stroke(g,X,mix(163,128,split),X,163,.72,.74*fade);
  g.restore();
  if(t>=2.38)return;
  const r=random(887);g.font='6px monospace';g.textAlign='center';g.fillStyle=inkBlue;
  for(let i=0;i<248;i++){
    const k=r(),side=(r()-.5)*2,y=head-k*186+r()*13;
    if(y<145)continue;
    g.globalAlpha=fade*(1-k)*(.27+.69*r())*(1-span(t,1.95,2.38));
    g.fillText(bitAt(i+Math.floor(t*17)),X+side*(2+26*k*k),y);
  }
  g.globalAlpha=1;
}

// 用带颗粒的等距线显影。两侧速度相同，前锋在翅脉和飞粉处错开。
const reveal=surface(100,190,1),mask=reveal.createImageData(100,190);
const emerging=surface(200,380,2),grit=random(906);
const threshold=Float32Array.from({length:19000},(_,k)=>{
  const x=k%100*2,y=Math.floor(k/100)*2-180;
  const angle=Math.atan2(y,x);
  return Math.hypot(x,y*.79)+13*Math.sin(angle*15)+6*Math.cos(angle*31+x*.1)+48*(grit()-.5);
});
function exposedWing(i,reach){
  emerging.clearRect(0,0,200,380);
  emerging.drawImage(wings[i],0,0,200,380);
  for(let k=0;k<threshold.length;k++)mask.data[4*k+3]=255*span(reach,threshold[k]-32,threshold[k]+24);
  reveal.putImageData(mask,0,0);
  emerging.globalCompositeOperation='destination-in';
  emerging.drawImage(reveal.canvas,0,0,200,380);
  emerging.globalCompositeOperation='source-over';
  return emerging.canvas;
}
function paintWing(g,i,x,y,size,alpha,reach=260){
  if(alpha<=0||reach<=0)return;
  g.save();g.translate(x,y);g.scale(i?size:-size,size);g.globalAlpha=alpha;
  g.drawImage(reach<254?exposedWing(i,reach):wings[i],0,-180,200,380);
  g.restore();
}
return {
  prepare,ensureWings(){if(!wings)mount(printPair())},
  activeOrbit,spool,clearOrbit(){bookOrbit?.clear()},
  moveMist,releaseMist,clearMist(){breeze=null},
  electric,bitAt,sky,wind,meridian,paintWing,draw
};
}

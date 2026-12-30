'use strict';
const $=s=>document.querySelector(s), NS='http://www.w3.org/2000/svg', rad=PI/180;
function svg(parent,name,attrs) {
  const el=document.createElementNS(NS,name);
  for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
  parent.append(el); return el;
}
const polar=([x,y],r,a)=>[x+r*Math.cos(a*rad),y+r*Math.sin(a*rad)];
function arc(c,r,a,b){return 'M'+polar(c,r,a)+'A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+polar(c,r,b)}
const ring=$('.ring'), nav=$('nav'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
// 翅片原稿不动，主盘随题签下移，留出编年与书形横线之间的纸白。
const mainDrop=5;
const wingOrigin=[67,423],pivot=[wingOrigin[0],wingOrigin[1]+mainDrop];
const dials=[
  {c:[115,pivot[1]],r:212,lo:-101,hi:84,angle:0},
  {c:[390,772],r:147,lo:180,hi:270,angle:0}
];
// 点位在轨道上，题签各自找留白。坐标对应题签中心。
const entries=[
  ['M','编年','Chronology',-94,116,179],
  ['H','壁灯','Lamplight',-46,317,247],
  ['E','回响','Echoes',-4,366,402],
  ['S','应痕','Imprints',34,334,556],
  ['G','浮光','Afterglow',70,238,647],
  ['T','追引','Trace',257,371,666],
  ['sealed','密匣','Sealed',225,321,701],
  ['D','梦境','Dream',193,286,750]
];
const segment=(p,q)=>'M'+p+'L'+q;
const guides=svg(ring,'g',{opacity:0,transform:'translate(0 '+mainDrop+')'});
svg(guides,'path',{d:'M44 423H347',opacity:.22,'stroke-width':.38});
svg(guides,'path',{d:'M115 222V613',opacity:.17,'stroke-width':.4});
function dial(d,j) {
  const ring=d.group=svg($('.ring'),'g',{});
  const {c,r,lo,hi}=d;
  const line=(path,opacity,w=.6)=>svg(ring,'path',{d:path,opacity,'stroke-width':w});
  line(arc(c,r,lo,hi),.86,.62);
  line(arc(c,r-14,lo+4,hi-4),.27,.4);
  if(!j) {
    line(arc(c,r-28,lo+12,hi-8),.23,.48).setAttribute('stroke-dasharray','1.1 4.1');
    line(arc(c,r-83,lo+11,hi-16),.24,.42);
  }
  const clip=svg(ring,'clipPath',{id:'sector'+j});
  svg(clip,'path',{d:arc(c,r+14,lo,hi)+'L'+c+'Z',fill:'black'});
  const track=svg(ring,'g',{'clip-path':'url(#sector'+j+')'});
  d.track=track;d.wheels=[];d.stops=[];
  for(let layer=0;layer<2;layer++){
    let rail=track;
    if(layer){
      const inset=svg(ring,'clipPath',{id:'inset'+j});
      svg(inset,'path',{d:arc(c,r,lo+3,hi-3)+'L'+c+'Z',fill:'black'});
      rail=svg(track,'g',{'clip-path':'url(#inset'+j+')'});
    }
    const g=svg(rail,'g',{}); d.wheels.push(g);
    const rr=r-(layer?14:0), step=layer?15:1.5;
    let minor='',major='';
    for(let i=0;i<360/step;i++){
      const a=i*step, big=i%10===0;
      if(layer){
        const p=polar(c,rr,a);
        const stop={p,hollow:i%3===0};d.stops.push(stop);
        svg(g,'circle',{cx:p[0],cy:p[1],r:i%3===0?1.52:.64,fill:i%3===0?'none':'currentColor',opacity:.65});
        if(!j && i%2===0){
          const t=polar(c,rr-10,a);
          const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][(i/2+3)%12];
          stop.label={t,roman,a};
          svg(g,'text',{x:t[0],y:t[1],transform:'rotate('+(a+90)+' '+t.join(' ')+')','font-family':'Georgia,serif','font-size':6.1,'letter-spacing':.55,fill:'currentColor',stroke:'none',opacity:.7,'text-anchor':'middle'}).textContent=roman;
        }
      }else{
        const mark=segment(polar(c,rr+(big?3:0),a),polar(c,rr-(big?8:i%5===0?5:2.35),a));
        if(big)major+=mark;else minor+=mark;
      }
    }
    if(!layer){
      d.ticks=[[minor,.55,.42],[major,.83,.72]].map(([d,opacity,width])=>{
        svg(g,'path',{d,opacity,'stroke-width':width});
        return {path:new Path2D(d),opacity,width};
      });
    }
  }
  d.glint=svg(track,'path',{d:arc(c,r,lo,hi),stroke:'#166ed7','stroke-width':1.5,opacity:0,'stroke-linecap':'round',pathLength:100,'stroke-dasharray':'12 140'});
  for(const a of [lo,hi]) line(segment(polar(c,r-3,a),polar(c,r+3,a)),.8);
}
dials.forEach(dial);
const items=entries.map(([id,zh,en,angle,x,y],i)=>{
  const small=i>=5, d=dials[+small], p=polar(d.c,d.r,angle);
  if(!small)y+=mainDrop;
  const end=[mix(p[0],x,.35),mix(p[1],y,.35)];
  const g=svg(ring,'g',{transform:'translate('+p.join(' ')+')'});
  svg(g,'path',{d:segment([0,0],[end[0]-p[0],end[1]-p[1]]),opacity:.76});
  const halo=svg(g,'circle',{r:6,opacity:0});
  svg(g,'circle',{r:small?2.25:2.7,fill:'#164397',stroke:'#faf6ed','stroke-width':.68});
  const b=document.createElement('button');
  b.type='button'; b.dataset.series=id; b.className=small?'minor':'';
  b.style.left=x/424*100+'%'; b.style.top=y/924*100+'%';
  b.setAttribute('aria-pressed','false'); b.setAttribute('aria-label',zh);
  b.innerHTML='<span class="label"><span class="zh">'+zh+'</span><span class="en" lang="en">'+en.toUpperCase()+'</span></span>';
  const pin=document.createElement('span');pin.className='pin';
  pin.style.left='calc(50% + '+((p[0]-x)/4.24)+'cqw)';
  pin.style.top='calc(50% + '+((p[1]-y)/4.24)+'cqw)';
  b.append(pin);
  nav.append(b); b.onclick=()=>choose(i);
  return {b,label:b.querySelector('.label'),p,halo,marker:g,x,y,angle,small,d};
});

// 纸纤维、印墨和数字各用固定种子。换尺寸、重播都留住同一只蝶。
function paper(){
  const g=$('.grain').getContext('2d'), rand=random(33);
  const tile=document.createElement('canvas'); tile.width=tile.height=384;
  const t=tile.getContext('2d'), buf=t.createImageData(384,384);
  for(let i=0;i<buf.data.length;i+=4){
    buf.data[i]=84;buf.data[i+1]=61;buf.data[i+2]=39;
    buf.data[i+3]=Math.pow(rand(),6)*28;
  }
  t.putImageData(buf,0,0); g.fillStyle=g.createPattern(tile,'repeat'); g.fillRect(0,0,1272,2772);
  for(let i=0;i<8400;i++){
    const x=rand()*1272,y=rand()*2772,l=1+rand()**4*23,a=rand()*PI*2;
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.6*Math.cos(a+.16),y+l*.6*Math.sin(a+.16),x+l*Math.cos(a),y+l*Math.sin(a));
    g.lineWidth=.35+rand()*.9;g.strokeStyle='rgba(101,71,51,'+(.035+rand()*.16)+')';g.stroke();
  }
}
paper();
const scale=3, canvas=$('.ink'),mainWing=$('.main-wing');
function layer(show=false,density=scale){
  const el=document.createElement('canvas');el.width=264*density;el.height=468*density;
  if(show){el.className='ink';el.setAttribute('aria-hidden','true');mainWing.append(el)}
  const g=el.getContext('2d');g.setTransform(density,0,0,density,-32*density,-230*density);return g;
}
const ink=canvas.getContext('2d'), shimmer=layer(true,1.5), rain=layer(true,2);
ink.setTransform(scale,0,0,scale,-32*scale,-230*scale);
const randomInk=random(1729), blue=getComputedStyle($('.book')).color, deep='#102f68';
// 只放大主蝶。墨片、跳字和垂线共享针轴，右下小盘和双针的会合点留在书页坐标里。
const wingScale=1.08;
mainWing.style.transformOrigin=wingOrigin.map(n=>n/4.24+'cqw').join(' ');
mainWing.style.translate='0 '+mainDrop/4.24+'cqw';
mainWing.style.transform='scale('+wingScale+')';
// 两翅各有一块完整的中室。白缝到中室边上就停，外侧短室沿各边展开。
const facets=[
  // 前缘从针轴陡起，弧顶在壁灯旁压平。外缘一路斜收，末室贴盘心水平落下。
  ['M77 415Q106 366 140 342L161 332L172 338L164 354L148 370L124 383Q98 398 77 415Z','cell'],
  ['M77 406C97 361 146 317 195 300L162 329L139 340Q105 365 77 406Z'],
  ['M164 330L193 304L219 302L200 324L174 336Z'],
  ['M175 338L201 327L219 329L209 345L167 353Z'],
  ['M167 356Q191 351 207 349L198 367Q174 365 151 370Z'],
  ['M148 373Q173 368 197 370L189 388Q162 382 128 383Z'],
  ['M124 386Q157 383 188 391L178 402Q139 394 82 416Z'],
  ['M80 420Q134 400 177 405L167 413Q132 407 80 420Z'],
  ['M80 422.7Q133 410 169 416L185 416L177 423.3Z'],
  ['M192 300Q220 287 248 290L241 306L222 299L196 302Z','edge'],
  ['M223 303L240 309L232 330L204 324Z','edge'],
  ['M222 329L231 333Q225 339 223 351L211 347Z','edge'],
  ['M210 350L222 354Q216 362 216 370L201 367Z','edge'],
  ['M200 370L215 373Q211 378 209 390L192 389Z','edge'],
  ['M192 392L208 393Q206 406 192 413L172 413Z','edge'],

  // 后翅的肩在两翅交界处隆起，腰以下两侧都向尾根收，留出右侧的纸白。
  ['M79 431Q104 434 124 447L137 459L137 471L128 480L115 476L101 461Q89 447 79 431Z','cell'],
  ['M82 428Q127 420 158 438L150 442Q130 433 108 434Z'],
  ['M111 437Q143 439 171 455L170 469Q153 457 137 456L126 445Z'],
  ['M140 459Q155 461 171 473L169 492Q154 477 140 470Z'],
  ['M140 474Q155 481 167 495L159 511Q145 492 131 481Z'],
  ['M117 480L127 483Q143 495 157 514L146 523Q131 495 117 480Z'],
  ['M101 465L113 478Q130 500 142 522L119 510Q112 485 101 465Z'],
  ['M79 436L98 462Q107 484 115 508L96 492Q89 459 79 436Z'],
  ['M76 439Q86 458 92 489L79 473Z'],
  ['M146 428Q168 432 179 452L174 453L154 443L164 438Z','edge'],
  ['M174 456L181 455Q189 463 187 476L173 470Z','edge'],
  ['M174 474L187 479Q190 492 179 499L172 493Z','edge'],
  ['M170 497L177 502Q174 514 164 518L161 514Z','edge'],
  ['M159 517L163 522L154 536L148 525Z','edge'],
  ['M120 514L143 526L149 539Q130 533 120 514Z','edge'],
  ['M96 496L116 512L120 521Q103 515 96 496Z','edge'],
  ['M79 477L93 494L94 503Q82 494 79 477Z','edge'],
  // 尾丝铅直垂过刻度。坠子与翅缘一样斜切，最后才显出底尖。
  ['M146 527L152 531L158 528L152.5 542L152 637H150.5L150 542Z M151 633L156 646L153 655L146 659L145 649Z','tail']
];
const chips=[
  [178,303,197,294,190,300],[242,311,249,300,244,316],
  [234,334,241,322,233,345],[221,365,229,350,226,364],
  [214,393,219,379,216,399],[190,421,207,408,201,418],
  [178,442,189,451,184,453],[192,489,196,474,196,486],
  [176,519,182,507,182,515],[161,537,167,529,163,540],
  [129,535,137,537,142,544],[90,502,99,511,95,512]
].map(([x,y,a,b,c,d],i)=>{
  const cx=(x+a+c)/3,cy=(y+b+d)/3;
  return {shape:'M'+[x,y]+'L'+[a,b]+'L'+[c,d]+'Z',cx,cy,wing:i<6?-1:1,
    x:pivot[0]+(cx-wingOrigin[0])*wingScale,y:pivot[1]+(cy-wingOrigin[1])*wingScale,
    angle:Math.atan2(b-y,a-x)/rad};
});
// 两扇翅的视觉重心不同。绕过浅中室数，前翅第三片、后翅第四片各压一笔深蓝。
const rimInk=wing=>wing<0?blue:'#10316f';
const glassInk=['#ced1e1','#a6c2ef','#a2b1e5','#94a5df','#85a8e8','#8298dc','#698fdd','#4c79d1','#3156a1'];
const innerOrder=[
  0, 4,7,8,7,6,5,3,2,
  0, 1,4,7,8,7,6,4,1
].values();
const plates=[], flecks=[];
function cutPlate(shape,tone,i){
  const rand=random(790+i*73);
  const measure=document.createElementNS(NS,'path');
  measure.setAttribute('d',shape);
  // 隐藏量尺只在建版时使用。裁成小图，动起来时无需逐帧重画颗粒。
  $('.plate').append(measure);
  const bounds=measure.getBBox();measure.remove();
  const x=Math.floor(bounds.x)-1,y=Math.floor(bounds.y)-1;
  const w=Math.ceil(bounds.width)+3,h=Math.ceil(bounds.height)+3;
  const cx=x+w/2,cy=y+h/2;
  const tile=document.createElement('canvas');tile.width=w*scale;tile.height=h*scale;
  const g=tile.getContext('2d',{willReadFrequently:true});
  g.setTransform(scale,0,0,scale,-x*scale,-y*scale);
  const wing=cy<423?-1:1, dist=Math.hypot(cx-67,cy-423);
  const edge=tone==='edge', tail=tone==='tail';
  const outline=new Path2D(shape);
  const level=edge||tail?null:innerOrder.next().value;
  const color=level===null?rimInk(wing):glassInk[level];
  g.fillStyle=color;
  g.fill(outline);
  // 翅根墨浅，沿内侧留一笔细线，让纸白的脉络仍然可辨。
  if(!edge&&!tail){
    g.strokeStyle='rgba(18,60,134,.42)';g.lineWidth=.46;g.stroke(outline);
  }
  // 蓝晒网点与方块共用这片轮廓。内室保住长而干净的切边，越靠外越松散。
  const buf=g.getImageData(0,0,tile.width,tile.height), data=buf.data;
  for(let v=0;v<tile.height;v++)for(let u=0;u<tile.width;u++){
    const k=4*(v*tile.width+u);
    if(!data[k+3])continue;
    const px=x+u/scale,py=y+v/scale;
    const grain=rand(), bands=Math.sin(px*1.65+py*.73);
    const noise=.95+rand()*.1+.02*bands;
    for(let n=0;n<3;n++)data[k+n]*=noise;
    if(grain<(edge ? .085 :.036))data[k+3]*=.18;
  }
  g.putImageData(buf,0,0);
  g.save();g.clip(outline);
  for(let u=x;u<x+w;u+=2.35)for(let v=y;v<y+h;v+=2.35){
    const k=4*(Math.floor((v-y)*scale)*tile.width+Math.floor((u-x)*scale));
    if(!data[k+3])continue;
    const power=tail ? .05 :edge ? .83 :tone==='cell' ? .1 :.09+.36*(u-x)/w;
    if(rand()>power)continue;
    const side=.4+rand()**2*1.65;
    if(rand()<.31){
      if(edge && rand()<.54)flecks.push([u+rand()*14-3,v+rand()*10-4,side,rand(),color]);
    }else{
      g.fillStyle=rand()<.5?deep:'#d8dfec';
      g.globalAlpha=.08+rand()*.23;g.fillRect(u,v,side,side);
    }
  }
  g.restore();
  return {tile,original:tile,color,pale:level!==null&&level<=5,x,y,w,h,cx,cy,wing,tone,
    delay:tone==='cell' ? .08 :clamp((dist-25)/180)};
}
facets.forEach(([s,tone],i)=>plates.push(cutPlate(s,tone,i)));
const margins=plates.filter(p=>p.tone==='edge');
const residue=layer();
for(const [x,y,size,t,color] of flecks){
  residue.fillStyle=color;residue.globalAlpha=.24+t*.73;
  residue.fillRect(x,y,size,size);
}
residue.globalAlpha=1;
for(let i=0;i<520;i++){
  const p=margins[Math.floor(randomInk()*margins.length)];
  const x=p.cx+(randomInk()-.38)*(p.w+23),y=p.cy+(randomInk()-.48)*(p.h+18);
  if(x>258&&y<293)continue;
  const size=.3+randomInk()**5*2;
  residue.globalAlpha=.12+randomInk()*.77;residue.fillStyle=p.color;
  residue.fillRect(x,y,size,size);
}
residue.globalAlpha=1;
let printed=false,rimOpacity=1;
function restoreRim(amount){
  if(amount===rimOpacity)return;
  rimOpacity=amount;printed=false;printWings();
}
function printWings(t=1){
  const done=t>=1;
  if(done&&printed)return;
  printed=done;
  clear(ink);
  ink.globalAlpha=span(t,.55,.95);
  ink.drawImage(residue.canvas,32,230,264,468);
  ink.globalAlpha=1;
  for(const p of plates){
    if(p.tone==='tail'){
      ink.save();ink.beginPath();ink.rect(p.x,p.y,p.w,p.h*span(t,.62,1));ink.clip();
      ink.drawImage(p.tile,p.x,p.y,p.w,p.h);
      ink.restore();
    }else{
      const v=span(t,.06+p.delay*.31,.43+p.delay*.32);
      alpha(p.proof,1-v);
      ink.globalAlpha=v;
      if(v)ink.drawImage(p.tile,p.x,p.y,p.w,p.h);
      ink.globalAlpha=1;
    }
  }
  // 最外沿的碎片先越过轮廓，随蓝光退回各自的缺口。
  if(!rimOpacity)return;
  chips.forEach(({shape,wing},i)=>{
    const q=span(t,.47+(i%4)*.034,.96);
    if(!q)return;
    const lift=Math.sin(PI*q)*(1-q);
    ink.save();
    ink.translate((18+i%5*6)*lift,wing*lift*(23+i%3*9));
    path(ink,shape,rimInk(wing),null,0,clamp(q*3)*rimOpacity);
    ink.restore();
  });
}


// 纸上叠印的字、两座罗盘和开卷时的反白版共用书页坐标。
const instrument=document.createElementNS(NS,'svg');
instrument.classList.add('ring');instrument.setAttribute('viewBox','0 0 424 924');
instrument.setAttribute('aria-hidden','true');nav.before(instrument);
instrument.style.clipPath='inset(1.6% 3.4% 1.6% 6.8%)';
// 封面只用固定的装饰词。字和数字共用同一个落点，换字时不会挪动翅脉。
const words=['晨窗','长青','蓝岛','永恒','浮光','回响','应','虎','梦','书','岛','光'];
// 把跳字从转动的罗盘中分出来。每张小印版只覆盖本身的落墨范围。
function inkStrip(x,y,w,h,density,before=instrument){
  const el=document.createElement('canvas');
  el.width=w*density;el.height=h*density;el.setAttribute('aria-hidden','true');
  Object.assign(el.style,{position:'absolute',pointerEvents:'none',left:x/4.24+'%',top:y/9.24+'%',width:w/4.24+'%',height:h/9.24+'%'});
  before.before(el);
  const g=el.getContext('2d');g.setTransform(density,0,0,density,-x*density,-y*density);
  return g;
}
const typeInk=inkStrip(90,282,178,254,3),letters=typeInk.canvas;
const song=getComputedStyle($('.book')).fontFamily;
const stamps=[];
function engrave(){
  const rand=random(20261207), placed=[];
  const probe=document.createElement('canvas').getContext('2d');
  const shapes=facets.map(([d])=>new Path2D(d));
  function stamp(word,index){
    const size=word ? (word.length>1?7.6:8.4) : 5.7+rand()*1.6;
    const bit=rand()<.55?'0':'1', pair=word?.length===2 || (!word&&rand()<.25);
    const code=pair ? (rand()<.5?'01':'10') : bit;
    const w=word ? size*word.length : size*code.length*.61;
    for(let tries=0;tries<(word?1200:450);tries++){
      const x=102+rand()*140, y=292+rand()*237;
      if(word && (index%2 ? y<425 : y>422))continue;
      if(placed.some(p=>Math.abs(x-p.x)<(p.w+w)/2+4 && Math.abs(y-p.y)<(p.size+size)/2+3))continue;
      const a=w/2+.4,b=size*.45;
      const inside=shapes.findIndex((s,i)=>{
        const p=plates[i];
        return x-a>p.x&&x+a<p.x+p.w&&y-b>p.y&&y+b<p.y+p.h&&
          [[-a,-b],[a,-b],[a,b],[-a,b],[0,0]].every(([u,v])=>probe.isPointInPath(s,x+u,y+v));
      });
      if(inside<0)continue;
      placed.push({x,y,w,size});
      const weight=rand(),phase=rand();
      const opacity=word ? .94 : index%3===0 ? .6+.33*weight : .46+rand()*.48;
      stamps.push({word,code,phase,x,y,size,opacity,plate:plates[inside],value:word||code});
      break;
    }
  }
  words.forEach(stamp);
  for(let i=0;i<78;i++)stamp('',i);
}
function printStamps(){
  const g=typeInk;
  g.clearRect(90,282,178,254);g.textAlign='center';
  for(const {value,x,y,size,opacity,plate} of stamps){
    g.font=size+'px '+(/^[01]+$/.test(value)?'Consolas,monospace':song);
    g.fillStyle=plate.pale&&!plate.dark?blue:'#fffdf5';
    g.globalAlpha=opacity;g.fillText(value,x,y+size*.34);
  }
}
engrave();printStamps();
document.fonts.ready.then(printStamps);

// 同一片玻璃在两座盘上同时接到信号。跳码停帧时连颜色一起停，入书时沿用当帧的碎片。
const innerPanes=plates.filter(p=>p.tone!=='edge'&&p.tone!=='tail');
const sparks=new Map();
const signalColors=['#123cce','#1749ef','#067aff'];
const signals=new Map();
let paneBeat=0;
function tintPane(p,light,shade,cold){
  const strength=light+shade;
  if(!strength){
    p.tile=p.original;
    p.small.setAttribute('fill',p.color);
  }else{
    if(!p.tint){
      const c=document.createElement('canvas');
      c.width=p.original.width;c.height=p.original.height;
      p.tint=c.getContext('2d');
    }
    const g=p.tint;
    p.tile=g.canvas;
    const {width,height}=p.tile;
    g.globalCompositeOperation='copy';g.drawImage(p.original,0,0);
    g.globalCompositeOperation='source-atop';
    const night='#102c71';
    const rgb=[1,3,5].map(i=>{
      const channel=c=>parseInt(c.slice(i,i+2),16);
      return Math.round(channel(p.color)*(1-strength)+channel(cold)*light+channel(night)*shade);
    });
    g.fillStyle='rgb('+rgb.join(',')+')';
    g.globalAlpha=.91;g.fillRect(0,0,width,height);g.globalAlpha=1;
    p.small.setAttribute('fill',g.fillStyle);
  }
  p.dark=strength>=.36;
}
function resetPanes(){
  paneBeat=0;
  if(!sparks.size)return;
  for(const p of sparks.keys())tintPane(p,0,0);
  sparks.clear();signals.clear();printed=false;
  if(!opening){digits(0);releaseThreads(1,0)}
  if(!opening)printWings();
  printStamps();
}
function flashPanes(){
  // 一阵亮色过后，让最后几片自然归位，留几拍看清完整的底色。
  if(++paneBeat<=0)return;
  if(paneBeat<=14&&sparks.size<4&&(!sparks.size||Math.random()<.26)){
    const p=pick(innerPanes);
    if(!sparks.has(p))sparks.set(p,{age:0,length:9+Math.random()*6,color:pick(signalColors)});
  }
  signals.clear();
  for(const [p,s] of sparks){
    const t=++s.age/s.length;
    const on=span(t,0,.13)*(1-span(t,.51,1)),dim=span(t,.22,.58);
    tintPane(p,on*(1-dim),on*dim,s.color);
    // 翅根先亮，墨片暗下去时，亮色还在往线梢走。跳码停拍也一起停。
    if(t<1)for(const line of p.lines)signals.set(line,{head:t*1.46-.11,color:s.color,tone:3+signalColors.indexOf(s.color)});
    if(t>=1)sparks.delete(p);
  }
  if(!sparks.size&&paneBeat>=14)paneBeat=-5;
  printed=false;printWings();
}

// 字位与墨量固定。每阵沿一条斜线先后跳码，最后让整片翅停在同一帧上。
// 翅外的数字共用这个节拍，沿各自的细线传到末梢。停帧时整页一起停。
let stampTimer=0,beat=0,beats=0,slope=1,offset=0;
const vocabulary=[[],words.filter(w=>w.length===1),words.filter(w=>w.length===2)];
function jumpInk(){
  if(document.hidden||reduce.matches)return;
  if(!beat){
    beats=10+Math.floor(Math.random()*12);
    slope=Math.random()<.5?-1:1;
    offset=(offset+1+Math.floor(Math.random()*4))%vocabulary[1].length;
  }
  const hold=++beat===beats;
  for(const s of stamps){
    const band=(s.x-100)/280+(slope>0?s.y-292:529-s.y)/474;
    const near=Math.abs(band+.12*(s.phase-.5)-beat/beats)<.2;
    if(!hold && Math.random()>(near ? .8 : .16))continue;
    const list=vocabulary[s.word.length];
    if(s.word && Math.random()<(hold ? .7 : .34)){
      s.value=list[(list.indexOf(s.word)+offset)%list.length];
    }else{
      const bits=s.code.length===2?['00','01','10','11']:['0','1'];
      s.value=pick(bits);
    }
  }
  for(const s of [...streams,...threads]){
    for(let k=0;k<s.bits.length;k++){
      const near=Math.abs(k/s.bits.length+.24*(s.seed-.5)-beat/beats)<.16;
      if(s.bits[k] && Math.random()<(near ? .48 : .055))s.bits[k]=flipBit(s.bits[k],true);
    }
  }
  if(!opening&&!document.body.dataset.moving){
    flashPanes();
    advanceFlow(performance.now());
    digits(0);releaseThreads(1,0);
  }
  printStamps();
  if(hold)beat=0;
  stampTimer=setTimeout(jumpInk,hold?390+Math.random()*490:62+Math.random()*44);
}
function syncInk(){
  clearTimeout(stampTimer);
  if(!$('.passage').hidden&&!$('.passage').inert)return;
  if(reduce.matches||document.hidden)resetPanes();
  if(reduce.matches){
    for(const s of stamps)s.value=s.word||s.code;
    printStamps();
    beat=0;
  }else if(!document.hidden)jumpInk();
}

// 跳字之外保留缓慢移动的墨色，拨针时加速。
let flowTime=0,lastFlow=0;
function advanceFlow(now,speed=1){
  if(lastFlow)flowTime+=Math.max(0,Math.min(now-lastFlow,250))*.001*speed;
  lastFlow=now;
}
function ripple(seed,u){
  const phase=flowTime/(12+seed*9)+seed*3-u*.81;
  const d=phase-Math.round(phase);
  return {flip:Math.floor(phase)&1,weight:Math.max(0,1-Math.abs(d)/.13)**2};
}
const flipBit=(digit,flip)=>!flip||!digit?digit:(digit==='0'?'1':'0');
// 大蝶向下垂，小蝶向上生长。最长的一根和对面的罗盘轴心隔纸相望。
const lowerInk=inkStrip(108,617,76,164,3),upperInk=inkStrip(304,400,90,372,2);
const falls=lowerInk.canvas,rises=upperInk.canvas;
rain.canvas.classList.add('wing-code');
rises.classList.add('wing-code');
mainWing.append(letters,falls);
// 数字的墨色、位置与透明度可以每拍变化，字形只须印一次。
const bitStrip=document.createElement('canvas');
bitStrip.width=64;bitStrip.height=40*(3+signalColors.length);
{
  const g=bitStrip.getContext('2d');
  g.font='22px monospace';g.textAlign='center';
  [blue,'#158fea','#007ddc',...signalColors].forEach((color,i)=>{
    g.fillStyle=color;g.fillText('0',16,29+i*40);g.fillText('1',48,29+i*40);
  });
}
function digitAt(g,digit,x,y,tone=0){
  g.drawImage(bitStrip,digit==='1'?32:0,tone*40,32,40,x-4,y-7.25,8,10);
}
// 只在已有的数字印版上补一小截彩墨。亮端短，拖尾逐字还原到纸上的浅蓝。
function signalInk(g,signal,line,k,y,digit){
  const {x,step,bits}=line,u=k/bits.length;
  const d=signal.head-u;
  const power=1-Math.abs(d)/(d<0 ? .14 : .38);
  if(power<=0)return;
  g.fillStyle=signal.color;
  g.globalAlpha=.9*power;
  g.fillRect(x-2.91,line.y+(k-.5)*step,.62,step);
  if(digit){
    g.globalAlpha=Math.min(1,power*1.45);
    digitAt(g,digit,x,y,signal.tone);
  }
}
const down=[[119,625,714],[127,635,746],[135,646,727],[143,657,772],[151,666,747],[159,650,720],[167,641,696]];
const up=[[318,727,652],[325,729,588],[332,732,623],[339,735,514],[346,738,562],
  [353,741,pivot[1]],[360,744,488],[367,747,542],[374,750,641]];
const threads=[...down,...up].map(([x,y,end],j)=>{
  const rising=end<y,dir=rising?-1:1,i=rising?j-down.length:j;
  const rand=random(910+j);
  const step=dir*(rising?7.8:7),count=Math.floor((Math.abs(end-y)-9)/Math.abs(step)),bits=[];
  const weights=Array.from({length:count},(_,k)=>{
    const opacity=(.56-.38*k/count)*(.6+.4*rand())*(rising ? .9:1);
    bits.push(rand()<(rising ? .19+.2*k/count:.13)?'':rand()<.5?'0':'1');
    return opacity;
  });
  return {x,y,end,i,rising,dir,step,weights,bits,seed:(j*.37+.13)%1,dx:0,dy:0};
});
const diamond=new Path2D('M0 -2L1 0L0 2L-1 0Z');
function releaseThreads(growth,light,smallGrowth=growth){
  lowerInk.clearRect(108,617,76,164);upperInk.clearRect(304,400,90,372);
  for(const line of threads){
    const {x,y,end,i,rising,dir,step,weights,bits,seed,dx,dy}=line,signal=signals.get(line);
    const delay=rising?Math.abs(i-5)*.025:i*.035;
    const v=span(rising?smallGrowth:growth,delay,(rising ? .87:.76)+delay);
    if(!v)continue;
    const g=rising?upperInk:lowerInk,tip=mix(y,end,v),stem=x-(i%2?2.6:0);
    g.save();g.translate(dx,dy);
    if(i%2){
      g.strokeStyle=blue;g.lineWidth=.32;g.globalAlpha=.25;
      g.beginPath();g.moveTo(stem,y);g.lineTo(stem,tip);g.stroke();
    }
    g.save();g.translate(stem,tip);g.fillStyle=blue;g.globalAlpha=v*(i%2 ? .48 : .19);g.fill(diamond);g.restore();
    for(let k=0;k<bits.length*v;k++){
      if(!bits[k]&&!signal)continue;
      const u=k/bits.length,{weight,flip}=ripple(seed,u),digit=flipBit(bits[k],flip);
      const py=y+k*step+dir*weight*1.4;
      g.globalAlpha=clamp(weights[k]+weight*.22+(digit==='1' ? .075 : 0));
      if(digit)digitAt(g,digit,x,py,light>0&&Math.abs(light*1.6-.27-i*.04-u)<.12?1:0);
      if(signal)signalInk(g,signal,line,k,py,digit);
    }
    g.restore();
  }
  upperInk.save();upperInk.globalCompositeOperation='destination-out';
  for(const it of items)if(it.x>235&&it.y>370)soften(upperInk,it.x,it.y,it.small?47:65,34);
  upperInk.restore();
}

const alpha=(el,v)=>el.setAttribute('opacity',clamp(v));
const pose=(el,s)=>el.setAttribute('transform',s);
const bearing=(origin,p)=>Math.atan2(p[1]-origin[1],p[0]-origin[0])/rad;
const shortest=(a,b)=>((b-a)%360+540)%360-180;
const axis=svg(instrument,'g',{transform:'translate('+pivot.join(' ')+')'});
// 开卷第一拍就是放大的同一枚罗盘。深墨圆版收进轴心，纸色的刻线留到最后。
const disc=svg(axis,'g',{});
svg(disc,'circle',{r:79,fill:blue,stroke:'none'});
for(const [r,w] of [[77,.24],[71,.11],[48,.22],[47,.09],[29,.13]])
  svg(disc,'circle',{r,stroke:paperWhite,'stroke-width':w,opacity:.8});
const protractor=svg(disc,'g',{stroke:paperWhite});
let marks='';
for(let i=0;i<120;i++)marks+=segment(polar([0,0],76,i*3),polar([0,0],i%10?74.8:71,i*3));
svg(protractor,'path',{d:marks,'stroke-width':.24});
svg(protractor,'path',{d:arc([0,0],48,-142,-27)+arc([0,0],48,47,82),'stroke-width':1.4});
svg(protractor,'path',{d:'M-78 0H78M0 -52V52','stroke-width':.17});
// 两扇剪影从针侧展开。跨过墨盘边界时，盘内反白，盘外着蓝。
const defs=svg(axis,'defs',{});
const cut=svg(defs,'clipPath',{id:'insideDial'});
const cutCircle=svg(cut,'circle',{r:79});
const proof=svg(defs,'g',{id:'proof',stroke:'none'});
const leaves=[svg(proof,'g',{}),svg(proof,'g',{})];
plates.forEach((p,i)=>{
  if(p.tone!=='tail')p.proof=svg(leaves[p.wing<0?0:1],'path',{d:facets[i][0]});
});
const impression=svg(axis,'g',{});
svg(impression,'use',{href:'#proof',fill:blue});
svg(impression,'use',{href:'#proof',fill:paperWhite,'clip-path':'url(#insideDial)'});
function unfoldPrint(time,size,radius){
  cutCircle.setAttribute('r',radius);
  alpha(impression,span(time,.13,.18)*(1-span(time,.69,.74)));
  if(time<.13||time>.74)return;
  leaves.forEach((leaf,i)=>{
    const v=span(time,.135+i*.034,.39+i*.027);
    const a=mix(-39,0,span(time,.15,.394))+(i?4:-4)*(1-v);
    const zoom=(mix(2.62,wingScale,span(time,.245,.416))+.12*Math.sin(PI*v))/size;
    pose(leaf,'rotate('+a+') scale('+zoom+' '+zoom*(.025+.975*v)+') translate(-67 -423)');
  });
}
const wind=svg(axis,'path',{d:'M0 -52V54M-29 0H37','stroke-width':.44,opacity:.75});
const poles=svg(axis,'g',{class:'poles'});
for(const [s,y] of [['Y',-56],['H',65]])svg(poles,'text',{y}).textContent=s;
const gear=svg(axis,'g',{});
const zero=[0,0];
let teeth='';
for(let i=0;i<48;i++){
  const a=i*7.5;
  teeth+=segment(polar(zero,17.4,a),polar(zero,i%4===0?21:18.9,a));
}
svg(gear,'path',{d:teeth,'stroke-width':.74,opacity:.8});
let rim='M'+polar(zero,14.8,0);
for(let a=0;a<360;a+=15){
  for(const [offset,r] of [[3,14.8],[4,16.4],[10,16.4],[11,14.8],[15,14.8]])
    rim+='L'+polar(zero,r,a+offset);
}
svg(gear,'path',{d:rim+'Z','stroke-width':.48,opacity:.78});
svg(gear,'path',{d:arc(zero,23,96,248),stroke:blue,'stroke-width':.85});
svg(gear,'path',{d:arc(zero,23,255,279),'stroke-width':.35});
// 带菱形尖的长针始终在盘上。纸色细边让针经过深色翅面时仍能读到方向。
// 游丝在章名背后留空。遮片固定在纸上，只有遮片里面的线随针转动。
function makeThread(parent,origin,id){
  // 游丝只需在题签处断开。用几何裁切即可，避免随针转动反复混合两张整页遮罩。
  const clip=svg(defs,'clipPath',{id});
  let d='M0 0H424V924H0Z';
  for(const it of items){
    const width=it.small?44:it===items[0]?86:66;
    d+='M'+(it.x-width/2)+' '+(it.y-17)+'h'+width+'v34h-'+width+'Z';
  }
  svg(clip,'path',{d,'clip-rule':'evenodd',transform:'translate('+(-origin[0])+' '+(-origin[1])+')'});
  return svg(svg(parent,'g',{'clip-path':'url(#'+id+')'}),'path',{stroke:blue,'stroke-width':.64,opacity:0});
}
const ray=makeThread(axis,pivot,'mainGaps');
const pointer=svg(axis,'g',{});
svg(pointer,'path',{d:'M-18 0L-5 -2.7L0 -4L9 -2.6L87 0L9 2.6L0 4L-5 2.7Z',fill:paperWhite,stroke:paperWhite,'stroke-width':1.35});
const blade=svg(pointer,'path',{d:'M-18 0L0 -4L9 -2.6L87 0L9 2.6L0 4ZM-18 0H0V-4ZM0 0H87L9 2.6L0 4Z','fill-rule':'evenodd',fill:blue,'stroke-width':.64});
svg(pointer,'path',{d:'M86 0H98M54 -2.3V2.3M73 -1.5V1.5','stroke-width':.75});
svg(pointer,'path',{d:'M97 0L102 -2L113 0L102 2Z',fill:blue,stroke:paperWhite,'stroke-width':.5});
svg(axis,'circle',{r:6.3,fill:paperWhite,'stroke-width':1});
svg(axis,'path',{d:'M0 -4.3L3 0L0 4.3L-3 0Z',fill:deep,stroke:'none'});
const hub=svg(axis,'circle',{r:1.1,fill:paperWhite,stroke:'none'});
poles.setAttribute('paint-order','stroke');
poles.style.stroke=paperWhite;poles.style.strokeWidth='2px';
axis.append(poles);
const homeSmall=-109;
let gearAngle=0, needleAngle=-73, littleAngle=homeSmall;
function setGear(angle){
  gearAngle=angle;pose(gear,'rotate('+angle+')');
}

// 小盘里的左翅沿用同一副中室和边斑，压短尾丝，避开梦境题签与书脚的环。
const littlePivot=[386,755];
const little=svg(instrument,'g',{transform:'translate('+littlePivot.join(' ')+')'});
const fan=svg(little,'g',{});
const miniature=svg(fan,'g',{transform:'matrix(-.35 .08 .068 .30 0 0) translate(-67 -423)',stroke:'none'});
const band=svg(miniature,'linearGradient',{id:'smallLight',gradientUnits:'userSpaceOnUse',x1:0,y1:0,x2:85,y2:0});
for(const [offset,opacity] of [[0,0],[.5,.94],[1,0]])
  svg(band,'stop',{offset,'stop-color':'#40aeff','stop-opacity':opacity});
const smallPrint=svg(miniature,'g',{});
const smallShapes=facets.map(([d,tone],i)=>{
  const shape=tone==='tail'?'M145 528L154 530L152 556L156 567L149 574L146 567L150 556Z':d;
  const p=plates[i];
  p.small=svg(smallPrint,'path',{d:shape,fill:p.color});
  return shape;
});
chips.forEach(({shape,wing})=>svg(smallPrint,'path',{d:shape,fill:rimInk(wing)}));
for(const [x,y] of [[222,313],[209,358],[199,399],[175,461],[172,494],[136,528]])
  svg(smallPrint,'path',{d:'M'+x+' '+y+'l4 -3 -1 6 -5 2Z',fill:paperWhite});
const wingLight=svg(miniature,'path',{d:smallShapes.join(' '),fill:'url(#smallLight)'});
const smallDust=random(192);
for(let i=0;i<55;i++){
  const p=margins[i%margins.length],x=p.cx+smallDust()*20,y=p.cy+(smallDust()-.5)*24;
  svg(miniature,'rect',{x,y,width:1+smallDust()*2,height:1+smallDust()*2,fill:p.color,opacity:.22+smallDust()*.57});
}
const littleGear=svg(little,'g',{});
svg(littleGear,'path',{d:arc([0,0],10,80,397),'stroke-width':.52});
svg(littleGear,'path',{d:teeth,transform:'scale(.52)','stroke-width':1.2});
const littleRay=makeThread(little,littlePivot,'smallGaps');
const littleHand=svg(little,'g',{});
svg(littleHand,'path',{d:'M-8 0L0 -2L50 0L0 2Z',fill:blue,stroke:paperWhite,'stroke-width':.62});
svg(littleHand,'path',{d:'M49 0H55','stroke-width':.55});
svg(littleHand,'path',{d:'M56 0L59 -1L64 0L59 1Z',fill:blue,stroke:paperWhite,'stroke-width':.75,'paint-order':'stroke'});
svg(little,'circle',{r:3.8,fill:paperWhite});
svg(little,'path',{d:'M0 -2L1.3 0L0 2L-1.3 0Z',fill:blue,stroke:'none'});
function setHands(a,b){
  needleAngle=a;littleAngle=b;
  pose(pointer,'rotate('+a+')');
  pose(ray,'rotate('+a+')');
  pose(littleHand,'rotate('+b+') scale(.69 1)');
  pose(littleRay,'rotate('+b+')');
  pose(littleGear,'rotate('+(-gearAngle*.73)+')');
}
let fold=0;
function flutter(open,beat,light){
  fold=beat;
  const angle=(1-open)*32-4*beat,sx=open*(1-.29*beat);
  pose(fan,'rotate('+angle+') scale('+sx+' '+open+')');
  // 只让线根跟随翅面上的落点，数字仍然竖直向上。
  const c=Math.cos(angle*rad),s=Math.sin(angle*rad);
  for(const thread of threads){
    if(!thread.rising)continue;
    const x=thread.x-littlePivot[0],y=thread.y-littlePivot[1];
    thread.dx=x*sx*c-y*open*s-x;thread.dy=x*sx*s+y*open*c-y;
  }
  alpha(little,span(open,0,.25));
  band.setAttribute('gradientTransform','translate('+mix(-16,250,light)+' 0)');
  alpha(wingLight,light>=1?0:Math.sin(PI*light));
}
// 针长恒定。记录游丝当前已经放出的长度，连点时从眼前的位置接着拨。
const mainTip=113, smallTip=64*.69;
const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const crossing=svg(instrument,'circle',{r:1.9,fill:blue,stroke:paperWhite,'stroke-width':.55,opacity:0});
// 归星只记住针的落点，题签仍需先选章。拖动取消时也回到这个位置。
let aim,parked=null;
function stretch(el,tip,length,light){
  el.setAttribute('d','M'+tip+' 0h'+length);
  el.setAttribute('stroke',light>.15?'#1867c7':blue);
  alpha(el,length>0 ? .83+.16*light:0);
}
function pointHands(a,b,long,short,dial,angle,light=0){
  aim={a,b,long,short,dial,angle};
  setHands(a,b);
  stretch(ray,mainTip,long,light);
  stretch(littleRay,smallTip,short,light);
}
function settleHands(item){
  if(item){
    pointHands(bearing(pivot,item.p),item.small?bearing(littlePivot,item.p):homeSmall,
      distance(pivot,item.p)-mainTip,item.small?distance(littlePivot,item.p)-smallTip:0,item.d,item.angle);
  }else pointHands(-73,homeSmall,0,0,null,0);
  alpha(crossing,0);
  blade.setAttribute('fill',blue);hub.setAttribute('fill',paperWhite);
  flutter(1,0,0);
}
function direct(t,item,from){
  const stroke=Math.sin(PI*span(t,.02,.4));
  const v=span(t,0,.32), swing=v+.024*Math.sin(PI*span(t,.23,.39));
  const same=from.dial===item.d;
  // 同一条弧上的两针始终牵着同一个移动的点。跨盘时大针带线扫过去，小针收放自己的线。
  const nudge=same&&Math.abs(from.angle-item.angle)<.01 ? 2.3*Math.sin(PI*span(t,0,.3)) : 0;
  const angle=same?mix(from.angle,item.angle,swing)+nudge:item.angle;
  const p=polar(item.d.c,item.d.r,angle);
  const turn=(a,b)=>a+shortest(a,b)*swing;
  const a=same?bearing(pivot,p):turn(from.a,bearing(pivot,p));
  const b=same&&item.small?bearing(littlePivot,p):turn(from.b,item.small?bearing(littlePivot,p):homeSmall);
  const long=distance(pivot,p)-mainTip, short=item.small?distance(littlePivot,p)-smallTip:0;
  pose(crossing,'translate('+p.join(' ')+')');
  alpha(crossing,same?span(t,0,.06)*(1-span(t,.28,.39)):0);
  const take=span(t,.06,.34);
  pointHands(a,b,same?long:mix(from.long,long,from.long?v:take),
    same?short:mix(from.short,short,item.small?take:span(t,0,.24)),
    same||t>=.39?item.d:null,angle,stroke);
  blade.setAttribute('fill',stroke>.2?'#1762bc':blue);
  hub.setAttribute('fill',stroke>.2?'#56d8ff':paperWhite);
  if(from.fold)flutter(1,from.fold*(1-span(t,0,.16)),0);
}

// 翅外的字沿细线向两端散开，点章时再叠上原有的蓝光。
const streams=[], rnd=random(805);
for(let i=0;i<43;i++){
  const x=72+i*4.55+(rnd()-.5)*1.1;
  const upper=x>189;
  const y=upper ? Math.min(417,418-(x-200)*2.65)
    : Math.min(536,473+(x-76)*.92,536-(x-154)*1.52);
  const len=Math.round(6+rnd()**1.5*16+(x<125?6:0));
  const step=5.5+rnd()*2.5;
  const first=Math.max(y-rnd()*37,upper?302:0);
  streams.push({x,y:first,len,step,opacity:.29+rnd()*.55,seed:rnd(),bits:Array.from({length:len},()=>rnd()<.14?'':rnd()<.5?'0':'1')});
  if(rnd()<.45){
    const end=Math.min(686,first+step*len+9);
    path(residue,'M'+x+' '+y+'V'+end,null,blue,.28,.29);
    if(rnd()<.6)path(residue,'M'+x+' '+end+'l1.05 2.3 -1.05 2.3 -1.05 -2.3Z',blue,null,0,.35);
  }
}
for(let i=0;i<20;i++){
  const x=123+rnd()*132,y=319-(x-150)*.32-rnd()*32;
  path(residue,'M'+x+' '+y+'v'+(9+rnd()*46),null,blue,.3,.27);
  for(let k=0;k<4;k++)dot(residue,x,y+k*5,rnd()*.8,blue,.2+rnd()*.38);
}
// 上缘已有点线和刻度，隔几列才落字，最上面的数字让出外弧。
for(const [x,y,len] of [[129,335,5],[142,325,8],[157,316,6],[173,306,9],
  [188,298,5],[203,293,7],[218,287,4],[232,285,6]]){
  streams.push({x,y,len,step:-6.5,opacity:.43,seed:rnd(),
    bits:Array.from({length:len},()=>rnd()<.12?'':rnd()<.5?'0':'1')});
}
// 每块翅片只牵动近旁的一列。小盘按它自己反向倾斜的翼面找对应的上行列。
function nearestLine(lines,x){
  return lines.reduce((a,b)=>Math.abs(a.x-x)<Math.abs(b.x-x)?a:b);
}
for(const p of innerPanes){
  const main=streams.filter(s=>p.wing<0?s.step<0:s.step>0&&s.x<189);
  const smallX=littlePivot[0]-.35*(p.cx-wingOrigin[0])+.068*(p.cy-wingOrigin[1]);
  p.lines=[nearestLine(main,p.cx),nearestLine(threads.filter(s=>s.rising),smallX)];
}
function clear(g){g.clearRect(32,230,264,468)}
function digits(t,growth=1){
  clear(rain);
  for(const s of streams){
    const signal=signals.get(s);
    const head=t*1.72-s.seed*.4;
    const count=growth===1?s.len:s.len*span(growth,s.seed*.28,.75+s.seed*.25);
    for(let k=0;k<s.len;k++){
      if(k>=count)break;
      const u=k/s.len,dist=head-u,y=s.y+k*s.step;
      if(y>693)continue;
      const lit=t>0 && dist>-.04 && dist<.2 ? Math.sin(PI*(dist+.04)/.24):0;
      const {weight,flip}=ripple(s.seed,u);
      let digit=flipBit(s.bits[k],flip);
      if(lit>.12)digit=String((Math.floor(t*26)+k+serial)%2);
      rain.globalAlpha=clamp(((s.opacity+(digit==='1' ? .075 : 0))*(1-u*.92)+lit*.48+weight*.18)*clamp((697-y)/22))*clamp(count-k);
      const py=y+Math.sign(s.step)*(lit*3.5+weight*1.2);
      digitAt(rain,digit,s.x,py,lit>.4?2:0);
      if(signal)signalInk(rain,signal,s,k,py,digit||'0');
    }
  }
  rain.globalAlpha=1;
}
// 纸背只在拨针时显影。三种切法各有翼根、展开次序和数据经过的方向。
const coverLift=22,dialLift=16;
$('.cover').style.setProperty('--lift',-coverLift/4.24+'cqw');
$('.dials').style.top=-dialLift/4.24+'cqw';
const windowCut=new Path2D($('#innerFrame').getAttribute('d'));
const wingVeins=[
  'M-70 458Q67 86 286 -62H-70Z',
  'M-70 458Q67 86 286 -62H518L321 107L183 168Q57 270 -70 458Z',
  'M-70 458Q57 270 183 168L251 175L231 258L143 319Z',
  'M183 168L321 107L518 -62L489 157L347 226L251 175Z',
  'M231 258L251 175L347 226L489 157L483 284L334 297Z',
  'M143 319L231 258L334 297L483 284L480 376Q310 315 143 319Z',
  'M-70 458L143 319Q310 315 480 376L462 432Q191 372 -70 458Z',
  'M-70 458Q191 372 462 432L442 511L298 481Q104 421 -70 458Z',
  'M-70 458Q104 421 298 481L442 511L473 668L306 602L192 511Z',
  'M-70 458L192 511L306 602L235 659L155 605Z',
  'M306 602L473 668L475 838L336 754L235 659Z',
  'M-70 458L155 605L235 659L336 754L254 827Q47 644 -70 458Z',
  'M336 754L475 838L479 988L292 990L254 827Z',
  'M160 739Q204 783 254 827L292 990L153 994L82 749Z',
  'M-70 458L82 749L153 994H-35Z',
  'M-70 458Q19 599 160 739L82 749Z'
];
// 从右侧向左折出长三角。折线在中途分叉，宽面和极窄的楔形交替。
const folds=[
  'M460 342L306 74L368 -60H460Z',
  'M460 342L306 74L368 -60H94L199 107Z',
  'M94 -60L199 107L-54 23V-60Z',
  'M460 342L199 107L-54 23V165L117 181Z',
  'M460 342L117 181L-54 165V310Z',
  'M460 342L-54 310V458L152 399Z',
  'M460 342L152 399L-54 458V590L239 461Z',
  'M460 342L239 461L-54 590V717L178 568Z',
  'M460 342L178 568L-54 717V983L62 824Z',
  'M460 342L62 824L-54 983H86L240 680Z',
  'M460 342L240 680L86 983H166L281 713Z',
  'M460 342L281 713L166 983H325L372 628Z',
  'M460 342L372 628L325 983H460Z'
];
// 小蝶一侧的弧向书脊上方扩开。每圈错开切口，宽弧之间夹一圈窄墨。
function scales(){
  const c=[470,790], paths=[];
  let inner=0;
  for(const [r,...cuts] of [[178,207],[319,182,241],[354,215],[503,203,248],[663,235],[712,251],[980,244]]){
    let a=141;
    for(const b of [...cuts,275]){
      const back=inner?'L'+polar(c,inner,b)+'A'+inner+' '+inner+' 0 0 0 '+polar(c,inner,a):'L'+c;
      paths.push(arc(c,r,a,b)+back+'Z');
      a=b;
    }
    inner=r;
  }
  return paths;
}
// 字落在章名之间。每幅取一枚大字、一处页眉和分散的短词。
const cuts=[
  {paths:wingVeins,root:[-70,458],angle:16,slide:side=>side*9,head:[329,63,-11],large:[203,731,-11],
    slots:[[81,111,-32],[358,187,12],[366,337,-9],[354,472,11],[227,570,25],[77,799,19]]},
  {paths:folds,root:[460,342],angle:-29,slide:side=>side*36,head:[103,69,17],large:[353,333,9],
    slots:[[349,122,-16],[69,275,4],[363,475,-22],[213,560,-36],[201,732,-27],[78,807,-34],[349,874,-12]]},
  {paths:scales(),root:[470,790],angle:-57,slide:()=>54,head:[324,64,-12],large:[83,790,-15],
    slots:[[81,122,-28],[361,191,-10],[367,335,-14],[358,472,-18],[215,564,-32],[202,727,-21],[353,875,12]]}
];
// 每片只印一种蓝，让纸本身的暖色透过来。
const glassColors=[['#587fba',.14],['#94afc5',.075],['#163f9f',.08],
  ['#5278a8',.09],['#668cc4',.17],['#9ab3c6',.095],['#214e9c',.11]];
// 题签的淡晕只减去经过这里的墨量，纸纹保持清晰。
const haloInk=document.createElement('canvas');haloInk.width=130;haloInk.height=68;
{
  const g=haloInk.getContext('2d'),shade=g.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'rgba(0,0,0,.96)');shade.addColorStop(.46,'rgba(0,0,0,.84)');shade.addColorStop(1,'transparent');
  g.translate(65,34);g.scale(65,34);g.fillStyle=shade;g.fillRect(-1,-1,2,2);
}
function soften(g,x,y,rx,ry,strength=1){
  g.globalAlpha=strength;g.drawImage(haloInk,x-rx,y-ry,2*rx,2*ry);
}

const singleInk='应 梦 浮 蓝 蝶 光 岛 潮 书 虎'.split(' ');
const shortInk='即便 崩溃 更新 废墟 回响 碎片 蓝岛 追引 呼吸 色彩 航道 黄昏 朝暮 晨窗 长青 潮汐 拾贝 遗梦 群青 晨露 海岸 落日 青野 应许 星图 永恒 笔迹 回声'.split(' ');
const latinInk=['2:57','master','blue'];
const pick=list=>list[Math.floor(Math.random()*list.length)];
function draw(pool){return pool.splice(Math.floor(Math.random()*pool.length),1)[0]}
let remaining=[],lastCut=null,lastHead='';
function nextCut(){
  if(!remaining.length)remaining=cuts.slice();
  lastCut=pick(remaining.filter(c=>c!==lastCut));
  remaining.splice(remaining.indexOf(lastCut),1);
  return lastCut;
}
function inscribe(cut,chapter){
  const pool=shortInk.filter(w=>w!==chapter), slots=cut.slots.slice();
  const head=pick(latinInk.filter(w=>w!==lastHead));
  lastHead=head;
  const marks=[[cut.head,head,head==='2:57'?57:39],[cut.large,pick(singleInk),45]];
  // 细线可以穿过意象，像两次错开的套印。上下各留一两处字迹。
  for(const half of [slots.filter(p=>p[1]<440),slots.filter(p=>p[1]>=440)]){
    for(let i=0;i<(half.length>3?2:1);i++)marks.push([draw(half),draw(pool),pick([19,22,25])]);
  }
  return marks.map(([[x,y,a],word,size])=>({x,y,a,word,size,spacing:word===head?1:size*.12}));
}

// 只给纸背一张定宽画布。高倍屏上若每块玻璃和每束数字各占一层，
// 转动时连透明的空白也要参与整页合成。前景印字、蝶翼和罗盘仍独立保留精度。
const glass=document.createElement('canvas'),wash=glass.getContext('2d');
const glassScale=1.5;
glass.width=424*glassScale;glass.height=924*glassScale;
glass.className='glass';glass.hidden=true;glass.setAttribute('aria-hidden','true');
$('.binding').before(glass);
wash.scale(glassScale,glassScale);wash.lineJoin='round';wash.lineWidth=.55;wash.strokeStyle='#284887';
function glassWindow(){
  const g=surface(424,924,glassScale);
  g.fill(windowCut);g.globalCompositeOperation='destination-out';
  for(const {x,y,small} of items)soften(g,x,y-coverLift-dialLift,small?47:65,34);
  soften(g,221,63,148,54,.78);soften(g,221,850,176,55,.76);
  return g.canvas;
}
function panePieces(cut){
  const group=svg($('.plate'),'g',{visibility:'hidden'});
  const paths=cut.paths.map(d=>svg(group,'path',{d}));
  const panes=paths.map((el,i)=>{
    const box=el.getBBox(),x=box.x+box.width/2,y=box.y+box.height/2;
    const r=distance([x,y],cut.root)||1,[fill,density]=glassColors[i%glassColors.length];
    return {path:new Path2D(cut.paths[i]),fill,density,x,y,ux:(x-cut.root[0])/r,uy:(y-cut.root[1])/r,
      delay:.11*clamp(r/840)+.013*(i%3)};
  });
  group.remove();return panes;
}
function wordPiece(mark){
  const g=surface(220,96,2);
  g.font=mark.size+'px "Huiwen Mincho",serif';g.letterSpacing=mark.spacing+'px';
  g.textAlign='center';g.fillStyle=blue;g.fillText(mark.word,110,68);
  return {...mark,print:g.canvas};
}
// 四束不同速度的扫流共用一张窄字版。每行仍取自这次浮出的字，短行先到，长行拖着渐淡的墨尾。
function dataSweep(marks,angle){
  const bits=Array.from(new TextEncoder().encode(marks.map(m=>m.word).join(' ')),
    n=>n.toString(2).padStart(8,'0')).join('');
  const rows=[];
  let k=0;
  for(let y=-512;y<520;y+=6+Math.random()*13){
    const n=8+Math.floor(Math.random()*22),size=5+Math.random()*4;
    const x=35*Math.sin(y*.038)+Math.random()*63-32;
    rows.push({x,y,size,speed:(Math.floor(Math.random()*4)-1.5)*125,
      opacity:.38+Math.random()*.55,line:(bits+bits).slice(k,k+n),spark:n%3===0});
    k=(k+n)%bits.length;
  }
  const w=208,h=16,ink=surface(w,h*rows.length,2);
  ink.textAlign='right';ink.letterSpacing='.7px';
  rows.forEach(({size,opacity,line,spark},i)=>{
    const y=i*h+12;
    ink.font=size+'px Consolas,monospace';
    const wake=ink.createLinearGradient(200-ink.measureText(line).width,0,200,0);
    wake.addColorStop(0,'rgba(16,59,175,0)');wake.addColorStop(.47,'rgba(16,59,175,.46)');wake.addColorStop(1,'#103baf');
    ink.fillStyle=wake;ink.globalAlpha=opacity;ink.fillText(line,200,y);
    if(spark){ink.globalAlpha=1;ink.fillStyle=blue;ink.fillRect(203,y-size*.55,2,2)}
  });
  const extent=212*Math.abs(Math.cos(angle*rad))+462*Math.abs(Math.sin(angle*rad));
  return (g,t)=>{
    const light=.48*span(t,.08,.22)*(1-span(t,.54,.76));
    if(!light)return;
    g.save();g.globalAlpha=light;g.translate(218,462);g.rotate(angle*rad);
    g.translate(mix(-extent-60,extent+160,clamp((t-.08)/.66)),0);
    rows.forEach(({x,y,speed},i)=>g.drawImage(ink.canvas,0,i*h*2,w*2,h*2,x+speed*(t-.36)-200,y-12,w,h));
    g.restore();
  };
}
let sheet=null,paperMask=null;
function hideGlass(){
  glass.getAnimations().forEach(a=>a.cancel());
  glass.hidden=true;sheet=null;wash.clearRect(0,0,424,924);
}
function beginGlass(chapter,cut=nextCut()){
  hideGlass();
  paperMask??=glassWindow();cut.panes??=panePieces(cut);
  const marks=inscribe(cut,chapter).map(wordPiece);
  sheet={cut,marks,sweep:dataSweep(marks,cut.angle),t:.4,light:0};
  glass.hidden=false;
}
function paintGlass(t,exit=0){
  const g=wash,{cut,marks,sweep}=sheet;
  const leaving=exit>0;
  if(!leaving){sheet.t=t;sheet.light=span(t,0,.13)}
  // 轮廓合齐后留出一整拍。纸背只轻移，二进制仍按原速横穿整幅。
  const poseTime=t<.32?t*.4/.32:t<.64?mix(.4,.44,(t-.32)/.32):mix(.44,1,(t-.64)/.36);
  const light=leaving?mix(sheet.light,.91,span(exit,0,.24))*(1-span(exit,.76,1.24)):sheet.light;
  g.clearRect(0,0,424,924);
  cut.panes.forEach(({path,fill,density,x,y,ux,uy,delay},i)=>{
    const rise=span(poseTime,delay,.22+delay),leave=span(poseTime,.44+delay,.84+delay);
    const side=i%2?1:-1,open=1-rise,travel=(leave-open)*(26+i%5*7),slide=cut.slide(side)*(open-leave);
    const q=span(exit,.14+delay,.99+delay);
    const opacity=mix(rise*(1-leave),1,span(exit,0,.24));
    if(!opacity||q===1)return;
    const dx=ux*travel-uy*slide+(ux*560-side*uy*480)*q;
    const dy=uy*travel+ux*slide+(uy*960+side*ux*450)*q;
    g.save();g.translate(x+dx,y+dy);g.rotate(side*(open*6-leave*9+q*14)*rad);
    g.transform(1,0,Math.tan(side*(open+leave)*7*rad),1,0,0);g.translate(-x,-y);
    g.fillStyle=fill;g.globalAlpha=opacity*density;g.fill(path);
    g.globalAlpha=opacity*.29;g.stroke(path);g.restore();
  });
  marks.forEach(({x,y,a,print},i)=>{
    const delay=.035*i,enter=span(poseTime,.09+delay,.29+delay),out=span(poseTime,.49+delay,.73+delay);
    const drift=1-enter-out;
    const opacity=mix((i<2 ? .25 : .22)*enter*(1-out),.17,span(exit,0,.14))*(1-span(exit,.14,.48+i*.018));
    if(!opacity)return;
    g.save();g.translate(x+drift*12,y+drift*16-t*7);g.rotate((a+drift*5)*rad);
    g.globalAlpha=opacity;g.drawImage(print,-110,-68,220,96);g.restore();
  });
  sweep(g,mix(t,1,span(exit,0,.9)));
  g.save();g.globalCompositeOperation='destination-in';g.globalAlpha=light;
  g.drawImage(paperMask,0,0,424,924);g.restore();
}

// 编年在开卷时叠印章名，其他七册由回拨的针带出同一层字。
function chapterSweep(it){
  const sweep=dataSweep([{word:it.b.getAttribute('aria-label')}],bearing(pivot,it.p));
  paperMask??=glassWindow();
  glass.hidden=false;
  return t=>{
    wash.clearRect(0,0,424,924);
    sweep(wash,t);
    wash.save();wash.globalCompositeOperation='destination-in';
    wash.drawImage(paperMask,0,0,424,924);wash.restore();
  };
}
function returnSweep(it){
  settleHands(null);
  const from=aim,sweep=chapterSweep(it),index=items.indexOf(it);
  let lastPaint=-Infinity;
  return (t,now=performance.now())=>{
    direct(.4*clamp((t-.14)/.72),it,from);
    const u=clamp((t-.12)/.89);
    sweep(u);
    if(now-lastPaint>=31){
      lightWings(u,index,now);lastPaint=now;
    }
  };
}

// 由罗盘向翼尖传递两道波。明灭只落在原有蓝墨上，纸白始终透出来。
const cells=[];
for(let y=292;y<659;y+=5)for(let x=70;x<258;x+=5){
  const dx=x-66,dy=y-428;
  if(Math.abs(dy)>dx*2.1+15 && !(y>527 && x>133 && x<162))continue;
  cells.push({x,y,phase:Math.hypot(dx,dy)*.0048+(y>425 ? .08 : 0),tone:rnd(),size:3+rnd()*2.4});
}
function illuminate(t,index){
  clear(shimmer);
  if(t<=0||t>=1)return;
  const env=Math.sin(PI*t)**.7;
  for(const c of cells){
    const v=t*2.1-c.phase+.045*Math.sin(c.y*.1+index);
    const glow=Math.max(0,1-Math.abs(v-.16)*4, .65-Math.abs(v-.73)*4);
    const shade=Math.max(0,1-Math.abs(v-.43)*6);
    if(!glow&&!shade)continue;
    shimmer.fillStyle=glow ? (c.tone>.84?'#b1efff':c.tone>.45?'#28abff':'#0074ef') : '#031546';
    shimmer.globalAlpha=env*(glow*.94+shade*.65);
    shimmer.fillRect(c.x,c.y,c.size,c.size);
  }
  shimmer.globalAlpha=1;
  shimmer.globalCompositeOperation='destination-in';
  shimmer.drawImage(canvas,32,230,264,468);
  shimmer.globalCompositeOperation='source-over';
}
function lightWings(t,index,now){
  if(rimOpacity<1)restoreRim(span(t,.62,.86));
  const q=span(t,.02,.86);
  flutter(1,Math.sin(PI*q)**2,q);
  advanceFlow(now,1+6*(1-span(t,.23,.62)));
  illuminate(t,index);digits(t);releaseThreads(1,t);
}
// 两片翅绕身体独立开合。飞行切线决定身体朝向，转弯时两侧投影不等宽。
const flight=$('.flight');
const debris=svg(flight,'g',{'aria-hidden':'true',opacity:0});

const mothEdge='C12 -6 10 -1 5 0C10 2 6 6 4 6L3 9';
const mothOutline='M0 0Q2 -7 12 -10'+mothEdge+'L2 5Q0 4 0 1Z';
function moth(parent=flight,solid=false){
  const g=svg(parent,'g',{fill:'#103879',opacity:0});
  const wings=[-1,1].map(()=>{
    const wing=svg(g,'g',{});
    // 前翅挑长，后翅垂一枚小尾。展翅滑行时能看见两道浅色翼脉。
    svg(wing,'path',{d:mothOutline});
    if(!solid)svg(wing,'path',{d:'M1 0L10 -8L6 -3ZM2 1L6 2L4 2Z',fill:'#b6d1ed',opacity:.85});
    return wing;
  });
  svg(g,'path',{d:'M-.6 -2Q0 -4 .6 -2L.25 5H-.25ZM0 -2L-2 -5L0 -3L2 -5Z'});
  return {g,wings};
}
// 书封坐标。两行分别给出两股飞蝶的走向，章点附近可以合流、分岔或交错。
const flightLines={
  // 共沿后翼上升。到前翅尖，一路横过编年，一路掠过页顶小书。
  M:[
    [[125,575],[225,483],[281,354],[256,277],[166,202],[69,177],[-40,166]],
    [[125,575],[225,483],[281,354],[264,247],[241,157],[191,83],[121,-8]]
  ],
  // 从刻度弧和下翼分别起飞，在壁灯旁擦肩。
  H:[
    [[83,240],[197,230],[270,271],[328,376],[307,505],[247,646],[159,817],[26,1006]],
    [[143,530],[219,420],[249,307],[265,176],[242,80],[202,-8]]
  ],
  // 上下翼的外缘各延出一道弧，擦过回响后向书口上下分开。
  E:[
    [[94,383],[167,289],[251,289],[316,400],[389,509],[470,590]],
    [[99,465],[164,554],[242,541],[316,422],[391,325],[470,260]]
  ],
  S:[
    [[216,293],[311,343],[341,446],[301,555],[198,627],[63,641],[-40,601]],
    [[360,750],[340,630],[295,538],[207,463],[98,422],[-40,412]]
  ],
  G:[
    [[259,308],[315,411],[291,531],[203,625],[85,682],[-40,705]],
    [[79,433],[113,551],[185,638],[296,686],[466,694]]
  ],
  T:[
    [[258,291],[348,371],[392,496],[361,637],[276,768],[122,854],[-40,862]],
    [[316,744],[359,651],[363,548],[320,422],[221,320],[85,270],[-40,268]]
  ],
  sealed:[
    [[254,299],[319,411],[316,522],[275,661],[312,773],[467,845]],
    [[376,751],[309,674],[199,609],[77,581],[-40,598]]
  ],
  D:[
    [[157,531],[177,641],[251,753],[347,810],[467,823]],
    [[380,745],[308,714],[235,728],[158,794],[70,840],[-40,850]]
  ]
};

// 第二队在各章交点处错身。分别调整起飞和出纸的时刻，整条弧都用同样的升速。
const flightStagger={E:[.10,0],S:[0,-.115],G:[.025,-.145],T:[-.07,-.14],sealed:[-.045,0],D:[.01,0]};

// 均匀三次 B 样条让接缝两侧的切向与曲率都连续。按弧长取点，避免经过密集的控制点时突然收速。
function flightArc(points){
  const extend=(p,q)=>[2*p[0]-q[0],2*p[1]-q[1]];
  const samples=[];
  let length=0;
  for(let i=0;i<points.length-1;i++){
    const b=points[i],c=points[i+1],a=points[i-1]||extend(b,c),d=points[i+2]||extend(c,b);
    for(let j=i?1:0;j<=24;j++){
      const t=j/24,v=1-t;
      const at=k=>(v**3*a[k]+(4-6*t*t+3*t**3)*b[k]+(4-6*v*v+3*v**3)*c[k]+t**3*d[k])/6;
      const tangent=k=>v*v*(b[k]-a[k])+(1+2*t*v)*(c[k]-b[k])+t*t*(d[k]-c[k]);
      const x=at(0),y=at(1),dx=tangent(0),dy=tangent(1),r=Math.hypot(dx,dy);
      const prev=samples.at(-1);
      if(prev)length+=Math.hypot(x-prev.x,y-prev.y);
      samples.push({x,y,dx:dx/r,dy:dy/r,length});
    }
  }
  return (u,lane)=>{
    const s=length*u;
    let lo=0,hi=samples.length-1;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(samples[mid].length<s)lo=mid;else hi=mid;
    }
    const a=samples[lo],b=samples[hi],t=(s-a.length)/(b.length-a.length);
    const dx=mix(a.dx,b.dx,t),dy=mix(a.dy,b.dy,t);
    return {x:mix(a.x,b.x,t)-lane*dy,y:mix(a.y,b.y,t)+lane*dx,angle:Math.atan2(dy,dx)/rad+90};
  };
}
let moths=[];
const flock=[
  {lane:0,delay:.01,end:.79,size:1.14,ink:1},
  {lane:0,delay:.078,end:.862,size:.95,ink:.94},
  {lane:-11,delay:.108,end:.894,size:.72,ink:.81},
  {lane:10,delay:.154,end:.938,size:.66,ink:.77},
  {lane:7,delay:.205,end:.99,size:.84,ink:.9},
  {lane:-7,delay:.244,end:1,size:.55,ink:.74}
];
function retireFlight(){
  if(!moths.length)return;
  const trail=svg(flight,'g',{});
  for(const m of moths)trail.append(m.g);
  trail.append(...debris.children);
  moths=[];
  trail.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'}).onfinish=()=>trail.remove();
}
// 复用印在主蝶边缘的十二片原墨。编年两队同从下翼升起，前翅的六片在半途接上。
const rimPairs=[[0,3],[9,6],[1,4],[10,7],[2,5],[11,8]];
const risingPairs=[[10,4],[11,3],[9,5],[8,2],[7,1],[6,0]];
// 来路与出发方向相反时，先从纸边兜入切线。顺序为两队各自的首片和随片。
const liftFrom={
  M:[[83,544],[157,444],[80,552],[341,445]],
  H:[[46,344],[118,223],[90,581],[247,527]],
  E:[[62,489],[81,377],[8,459],[166,474]],
  S:[[85,357],null,[137,856],[159,808]],
  G:[[156,293],null,[6,434],[72,425]],
  T:[[150,320],null,[121,778],[171,773]],
  sealed:[[161,308],null,[214,890],[222,877]],
  D:[[64,437],[95,577],[290,952],[292,889]]
};
const travelAt=u=>u*(.68+.32*u);
function detach(chip,bird,side,meet,via){
  const node=svg(debris,'path',{d:chip.shape,fill:rimInk(chip.wing)});
  const point=u=>bird.arc(travelAt(u),bird.butterfly.lane);
  const target=point(meet),prev=point(meet-.01);
  const slant=Math.atan2(-4,side*6)/rad;
  const turn=shortest(chip.angle,target.angle+slant);
  // 末端速度取自同一只蝶，接到翼上时不停车。离航线近的碎片晚些离开。
  const vx=(target.x-prev.x)*100,vy=(target.y-prev.y)*100;
  const gap=Math.hypot(target.x-chip.x,target.y-chip.y);
  const run=Math.min(meet+.46,.18+1.6*gap/Math.hypot(vx,vy));
  const pull=via?Math.min(3,3*gap/Math.hypot(via[0]-chip.x,via[1]-chip.y)):0;
  const dx=via?pull*(via[0]-chip.x):144,dy=via?pull*(via[1]-chip.y):chip.wing*133;
  let settled=false,placed=false;
  return (u,p,size,flap)=>{
    if(settled)return;
    if(u>=meet+.29){node.remove();settled=true;return}
    const progress=clamp(1+(u-meet)/run);
    if(!progress&&placed)return;
    placed=true;
    const t=progress*progress*(2-progress),join=smooth(t);
    const bow=t*(1-t)**2,lead=run*t*t*(1-t);
    const at=t<1?target:p;
    const x=mix(chip.x,at.x,join)+bow*dx-lead*vx;
    const y=mix(chip.y,at.y,join)+bow*dy-lead*vy;
    const fold=span(t,.66,1),reach=side*6*flap;
    const rotation=turn*join+fold*(shortest(target.angle,at.angle)+Math.atan2(-4,reach)/rad-slant);
    pose(node,'translate('+x+' '+y+') rotate('+at.angle+') translate('+
      reach*size*fold+' '+(-4*size*fold)+') rotate('+(rotation-at.angle)+') scale('+
      mix(wingScale,.47*size,span(t,.55,1))+') translate('+(-chip.cx)+' '+(-chip.cy)+')');
    if(t>=1&&node.getAttribute('fill')!=='#2187f6')node.setAttribute('fill','#2187f6');
    alpha(node,1-span(u,meet+.035,meet+.29));
  };
}
function launch(item,start,duration){
  const key=item.b.dataset.series,arcs=flightLines[key].map(flightArc);
  const pairs=key==='M'?risingPairs:rimPairs;
  debris.replaceChildren();alpha(debris,1);restoreRim(0);
  // 保留翅缘脱墨的起拍，按领蝶飞完长弧的时间等比缩放两队的行程和间隔。
  const takeoffAt=start+duration*.28,flightTime=850/(flock[0].end-flock[0].delay);
  flock.forEach((butterfly,i)=>{
    const [takeoff,exit]=i%2&&flightStagger[key]||[0,0];
    const delay=butterfly.delay+takeoff;
    const bird={...moth(),arc:arcs[i%2],butterfly,
      start:takeoffAt+flightTime*delay,duration:flightTime*(butterfly.end+exit-delay)};
    const [first,second]=pairs[i];
    const j=i%2*2;
    bird.left=detach(chips[first],bird,-1,.035,liftFrom[key][j]);
    bird.right=detach(chips[second],bird,1,key==='M'?.38:.265,liftFrom[key][j+1]);
    moths.push(bird);
  });
  flight.append(debris);
  fly(start);
}
function fly(now){
  moths=moths.filter(m=>{
    const {g,wings,arc,butterfly}=m,u=(now-m.start)/m.duration;
    const p=arc(travelAt(clamp(u)),butterfly.lane);
    const glide=span(u,.32,.5)*(1-span(u,.65,.79));
    const beat=.5+.5*Math.cos(2*PI*((7-1.7*butterfly.size)*u+.18*Math.sin(2*PI*u))+butterfly.lane);
    const flap=mix(.19+.81*Math.sqrt(beat),.97,glide);
    const bank=.23*Math.sin(2*PI*u+butterfly.lane);
    const size=butterfly.size*mix(.28,1,span(u,0,.19))*(1+.22*glide);
    const left=flap*(1-bank),right=flap*(1+bank);
    m.left(u,p,size,left);m.right(u,p,size,right);
    if(u>=1){g.remove();return false}
    if(u<=0)return true;
    alpha(g,span(u,.015,.11)*butterfly.ink);
    pose(g,'translate('+p.x+' '+p.y+') rotate('+p.angle+') scale('+size+')');
    pose(wings[0],'scale('+(-left)+' 1)');
    pose(wings[1],'scale('+right+' 1)');
    return true;
  });
}
let frame=0,serial=0,chosen=-1;
function rotate(d,a){
  d.angle=a;
  d.wheels.forEach((g,k)=>g.setAttribute('transform','rotate('+(k?-a*.54:a)+' '+d.c.join(' ')+')'));
}
// 拨针时只有两段窄弧要动。沿用原刻度的坐标，局部重画，避免整页 SVG 跟着重排。
// 开卷和进章仍需整座盘一起裁切、旋转，交还原图前先同步当下角度。
function turnTrack(d,a,it,progress,t,near=1){
  if(!d.strip){
    const box=d===large?[64,192+mainDrop,280,462]:[230,610,174,178];
    const g=inkStrip(...box,2.5,ring);
    g.strokeStyle=g.fillStyle=blue;g.textAlign='center';g.font='6.1px Georgia,serif';g.letterSpacing='.55px';
    d.strip={g,box,clips:[0,3].map(k=>new Path2D(arc(d.c,d.r+(k?0:14),d.lo+k,d.hi-k)+'L'+d.c+'Z'))};
  }
  const {g,box,clips}=d.strip,[x,y]=d.c;
  d.angle=a;
  if(d.track.style.display!=='none'){g.canvas.hidden=false;d.track.style.display='none'}
  g.clearRect(...box);
  g.save();g.clip(clips[0]);g.translate(x,y);g.rotate(a*rad);g.translate(-x,-y);
  for(const tick of d.ticks){g.lineWidth=tick.width;g.globalAlpha=tick.opacity;g.stroke(tick.path)}
  g.restore();
  g.save();g.clip(clips[1]);g.translate(x,y);g.rotate(-a*.54*rad);g.translate(-x,-y);
  g.lineWidth=.64;
  for(const {p,hollow,label} of d.stops){
    if(hollow){g.globalAlpha=.65;g.beginPath();g.arc(...p,1.52,0,2*PI);g.stroke()}
    else dot(g,...p,.64,blue,.65);
    if(label){
      g.save();g.translate(...label.t);g.rotate((label.a+90)*rad);
      g.globalAlpha=.7;g.fillText(label.roman,0,0);g.restore();
    }
  }
  g.restore();
  if(d!==it.d)return;
  g.save();g.globalAlpha=.72*near;g.lineWidth=.64;
  g.beginPath();g.arc(...it.p,5.7+3*Math.sin(PI*t)**2,0,2*PI);g.stroke();
  const half=(d.hi-d.lo)*.06;
  g.strokeStyle='#166ed7';g.lineWidth=1.5;g.lineCap='round';g.globalAlpha=Math.sin(PI*t);
  g.beginPath();g.arc(x,y,d.r,Math.max(d.lo,progress-half)*rad,Math.min(d.hi,progress+half)*rad);g.stroke();g.restore();
}
function restoreTracks(){
  for(const d of dials)if(d.strip&&!d.strip.g.canvas.hidden){
    d.strip.g.canvas.hidden=true;d.track.style.display='';rotate(d,d.angle);
  }
}
function rest(){
  cancelAnimationFrame(frame);frame=0;
  restoreTracks();clear(shimmer);digits(0);hideGlass();
  debris.replaceChildren();alpha(debris,0);restoreRim(1);
  settleHands(items[chosen]??parked);releaseThreads(1,0);
  dials.forEach(d=>d.glint.setAttribute('opacity',0));
  moths.forEach(m=>m.g.remove());moths=[];
  items.forEach(({halo},i)=>{halo.setAttribute('opacity',i===chosen ? .72 : 0);halo.setAttribute('r',5.7)});
  const resume=!!document.body.dataset.moving;
  delete document.body.dataset.moving;
  if(resume)syncInk();
}
function interruptSelection(){
  cancelAnimationFrame(frame);frame=0;clearTimeout(stampTimer);
  retireFlight();alpha(debris,0);restoreRim(1);clear(shimmer);
  if(sheet){
    sheet=null;
    glass.animate([{opacity:1},{opacity:0}],{duration:170,fill:'forwards'});
  }
  items.forEach(({halo})=>alpha(halo,0));
}
function rollTracks(it,angle,turn,progress,old,gear,near){
  dials.forEach((d,k)=>turnTrack(d,old[k]+turn*(d===it.d?1:-.32),it,angle,progress,near));
  setGear(gear-turn*1.5);
}
function choose(i,drag=null){
  const beforeOpening=opening ? {a:needleAngle,b:littleAngle} : null;
  finishOpening();
  const from={...aim,...beforeOpening,fold};
  const last=chosen;chosen=i;parked=null;serial++;
  items.forEach(({b},k)=>b.setAttribute('aria-pressed',String(k===i)));
  if(reduce.matches){rest();return}
  interruptSelection();
  const it=items[i],old=dials.map(d=>d.angle);
  const sign=drag?(Math.sign(it.angle-drag.start)||1):(i>=last?1:-1);
  const turn=sign*(36+(last<0?i:Math.abs(i-last))*6),initialGear=gearAngle;
  document.body.dataset.moving=it.b.dataset.series;
  // 一只时钟，三次交接。停住前景才展开彩窗，扫流走完才把光传给翅膀。
  // 各拍只在交接时落一次终帧。中途改点或进章，取消这一帧即可截断后续动作。
  turnLeaf(ornaments[0],sign,800);
  const dialEnd=drag?180+Math.abs(it.angle-drag.angle)*6:820;
  const glassEnd=dialEnd+1560,end=glassEnd+1780,start=performance.now();
  let stopped=false,launched=false,lastPaint=-100;
  function turnDials(t){
    if(drag){
      const q=1-(1-t)**3;
      followNeedle(drag,mix(drag.angle,it.angle,q),mix(drag.near,1,q),mix(drag.join,1,q));
      return;
    }
    const progress=1-(1-smooth(t))**2;
    const head=mix(sign>0?it.d.lo:it.d.hi,it.angle,progress);
    rollTracks(it,head,turn*progress,t,old,initialGear);
    direct(t*.4,it,from);
  }
  function tick(now){
    const time=Math.max(0,now-start);
    if(time>=end||reduce.matches){rest();return}
    if(time<dialEnd)turnDials(time/dialEnd);
    else {
      if(!stopped){
        stopped=true;turnDials(1);restoreTracks();settleHands(it);
        it.halo.setAttribute('r',5.7);alpha(it.halo,.72);
        releaseThreads(1,0);beginGlass(it.b.getAttribute('aria-label'));
      }
      if(time<glassEnd)paintGlass((time-dialEnd)/(glassEnd-dialEnd));
      else {
        if(!launched){
          launched=true;hideGlass();lastFlow=now;
          launch(it,start+glassEnd,end-glassEnd);
        }
        const t=(time-glassEnd)/(end-glassEnd);
        fly(now);
        if(now-lastPaint>31){lightWings(t,i,now);lastPaint=now}
      }
    }
    frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
}

// 针轴与刻度圆不同心。将针的方向投到圆上，才是游丝和刻度相交的位置。
function dialAngle(d,origin,heading){
  const a=heading*rad,mid=(d.lo+d.hi)/2;
  const cross=(d.c[0]-origin[0])*Math.sin(a)+(origin[1]-d.c[1])*Math.cos(a);
  return mid+shortest(mid,heading+Math.asin(cross/d.r)/rad);
}
function followNeedle(drag,angle,near,join){
  const {d,it,from}=drag,p=polar(d.c,d.r,angle),both=d===small;
  const a=bearing(pivot,p),b=both?bearing(littlePivot,p):homeSmall;
  // 手下的针直接跟指，另一枚针和游丝从上一帧接过来。
  pointHands(both?from.a+shortest(from.a,a)*join:a,
    both?b:from.b+shortest(from.b,b)*join,
    mix(from.long,distance(pivot,p)-mainTip,join),
    mix(from.short,both?distance(littlePivot,p)-smallTip:0,join),d,angle,.5);
  pose(crossing,'translate('+p.join(' ')+')');alpha(crossing,join*(1-near));
  rollTracks(it,angle,angle-drag.start,.5,drag.old,drag.gear,near);
}
function bindNeedles(cancelLoad){
  let grip=null;
  function move(e){
    const g=grip;
    if(!g||e.pointerId!==g.id)return;
    const p=g.local(e),travel=distance(g.down,p);
    if(!g.active){
      if(travel<3)return;
      cancelLoad();finishOpening();interruptSelection();
      document.body.dataset.moving='drag';
      flutter(1,0,0);releaseThreads(1,0);
      const start=dialAngle(g.d,g.origin,g.heading);
      Object.assign(g,{active:true,from:aim,start,raw:start,gear:gearAngle,join:0,
        offset:g.finger==null?0:shortest(g.finger,start),reach:0,
        old:dials.map(d=>d.angle),at:performance.now()});
    }
    if(distance(g.origin,p)>10){
      const current=dialAngle(g.d,g.origin,bearing(g.origin,p));
      // 起手保留指腹与针的偏差，离开抓取处后按真实指向选章。反向时不再带回偏差。
      g.finger=g.finger==null?current:g.finger+shortest(g.finger,current);
      g.reach=Math.max(g.reach,travel);
      const raw=g.finger+g.offset*(1-span(g.reach,3,g.d===small?32:58));
      g.raw=Math.max(g.d.lo,Math.min(g.d.hi,raw));
    }
    const gap=it=>Math.abs(it.angle-g.raw);
    const it=g.stops.reduce((a,b)=>gap(a)<gap(b)?a:b);
    if(it!==g.it){g.it?.b.removeAttribute('data-near');g.it=it}
    g.near=1-span(gap(it),1,g.d===small?10:9);
    g.angle=mix(g.raw,it.angle,g.near);
    it.b.toggleAttribute('data-near',g.near>.12);
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function draw(){
    frame=0;
    const g=grip;
    g.join=span(performance.now()-g.at,0,150);
    followNeedle(g,g.angle,g.near,g.join);
    if(g.join<1)frame=requestAnimationFrame(draw);
  }
  function unwind(g){
    const from=aim,angles=dials.map(d=>d.angle),gear=gearAngle,start=performance.now();
    restoreTracks();settleHands(items[chosen]??parked);
    const to=aim;
    function step(now){
      const u=reduce.matches||document.hidden?1:span(now-start,0,260);
      dials.forEach((d,k)=>rotate(d,mix(angles[k],g.old[k],u)));
      setGear(mix(gear,g.gear,u));
      if(u===1){rest();return}
      pointHands(from.a+shortest(from.a,to.a)*u,from.b+shortest(from.b,to.b)*u,
        mix(from.long,to.long,u),mix(from.short,to.short,u),null,0);
      frame=requestAnimationFrame(step);
    }
    step(start);
  }
  function end(e){
    const g=grip;
    if(!g||(e?.pointerId!=null&&e.pointerId!==g.id))return;
    const commit=e?.type==='pointerup';
    if(commit)move(e);
    grip=null;
    if(g.el.hasPointerCapture(g.id))g.el.releasePointerCapture(g.id);
    if(!g.active)return true;
    cancelAnimationFrame(frame);frame=0;
    g.it.b.removeAttribute('data-near');
    if(commit)choose(items.indexOf(g.it),g);
    else unwind(g);
    return true;
  }
  for(const [hand,d,origin,tip] of [[pointer,large,pivot,mainTip],[littleHand,small,littlePivot,64]]){
    const el=svg(hand,'path',{class:'needle-grip',d:'M4 0H'+tip});
    const stops=items.filter(it=>it.d===d);
    el.addEventListener('pointerdown',e=>{
      if(grip||!e.isPrimary||e.button!==0)return;
      const box=instrument.getBoundingClientRect();
      const local=ev=>[(ev.clientX-box.left)*424/box.width,(ev.clientY-box.top)*924/box.height];
      const down=local(e);
      const finger=distance(origin,down)>10?dialAngle(d,origin,bearing(origin,down)):null;
      grip={id:e.pointerId,el,d,origin,stops,local,down,finger,heading:d===small?littleAngle:needleAngle};
      el.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    el.addEventListener('pointermove',move);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,end);
  }
  window.addEventListener('blur',end);
  window.addEventListener('resize',end);
  document.addEventListener('visibilitychange',end);
  document.addEventListener('click',()=>end(),true);
  return end;
}

// 针尖牵出主弧。笔锋经过哪枚刻度，哪一章才落印。弧末的余光沿纸白滑入小轮。
const replay=$('.replay');
const sweeps=dials.map((d,i)=>{
  const def=svg(ring,'clipPath',{id:'unfold'+i});
  return svg(def,'path',{fill:'black'});
});
const endOfDial=(d,a)=>polar(d.c,d.r,a);
const [large,small]=dials;
const pen=svg(ring,'g',{opacity:0,stroke:'#2088ee'});
const lead=svg(pen,'path',{d:'M'+pivot+'Q69 '+(304+mainDrop)+' '+endOfDial(large,large.lo),pathLength:1});
const bridge=svg(pen,'path',{d:'M'+endOfDial(large,large.hi)+'C108 754 199 795 '+endOfDial(small,small.lo),pathLength:1});
const nib=svg(pen,'circle',{r:1.9,fill:'#339ef3',stroke:'#e2f7ff','stroke-width':.6});
for(const line of [lead,bridge])line.setAttribute('stroke-dasharray','.42 2');
function drawDial(d,j,q,done){
  if(done)d.group.removeAttribute('clip-path');
  else {
    d.group.setAttribute('clip-path','url(#unfold'+j+')');
    sweeps[j].setAttribute('d',arc(d.c,d.r+24,d.lo-1,mix(d.lo-.999,d.hi+1,q))+'L'+d.c+'Z');
  }
  rotate(d,(j?98:-86)*(1-q));
  d.glint.setAttribute('stroke-dashoffset',12-100*q);
  d.glint.setAttribute('opacity',Math.sin(PI*q));
  for(const it of items){
    if(it.d!==d)continue;
    const f=(it.angle-d.lo)/(d.hi-d.lo);
    const v=span(q,f-.02,Math.min(1,f+.2));
    it.marker.style.opacity=done?'':clamp(v*4);
    it.b.style.opacity=done?'':v;
    it.label.style.translate=done?'':(1-v)*(it.p[0]-it.x)*.42+'px '+(1-v)*(it.p[1]-it.y)*.42+'px';
  }
}
const title=$('header'),foot=$('footer'),ornaments=document.querySelectorAll('.cover .plate > g');
const ruleY=Array.from(ornaments,el=>el.transform.baseVal.getItem(0).matrix.f);
// 取壁灯展开后的两行中心。封面在整张纸上另有一次上移，先补回这段距离。
const headingY=[58,85];
Array.from(title.children).forEach((line,i)=>{
  line.style.top=(headingY[i]+coverLift)/4.24+'cqw';
});
// 纸根始终钉在书脊。页尖先抬起，经过正中时只见纸边，落下时重新贴合原描线。
function leafPose(t,direction){
  const a=PI*smooth(t),x=direction*Math.cos(a),lift=Math.sin(a);
  const bow=direction*lift*2.2,tip=18*x+bow,y=-7-14*lift;
  const d='M0 5 Q'+(6*x+bow*2)+' '+(-8-3*lift)+' '+tip+' '+y+
    ' L'+(21*x+bow)+' '+(y+4-3*lift)+' Q'+(6*x+bow*2)+' '+(-4-3*lift)+' 0 5Z';
  return {d,opacity:Math.min(1,t*8,(1-t)*8)};
}
function turnLeaf(rule,direction=1,duration=980,delay=0){
  const leaf=rule.querySelector('.turning-page');
  leaf.getAnimations().forEach(a=>a.cancel());
  if(reduce.matches||document.hidden)return;
  const frames=Array.from({length:25},(_,i)=>{
    const {d,opacity}=leafPose(i/24,direction);
    return {d:'path("'+d+'")',opacity};
  });
  leaf.animate(frames,{duration,delay});
}
// 先让针转过一大段，停一拍，再把整面盘收进蝶身。落定后，针尖接着牵出主弧。
function openingPose(time,paintDigits=true,printChapter=null){
  const done=time>=1, t=clamp((time-.235)/.765);
  const turn=span(time,.015,.18), pull=span(time,.20,.415);
  const size=mix(4.46,1,pull)+.13*Math.sin(PI*turn);
  const cx=mix(231,pivot[0],pull),cy=mix(438,pivot[1],pull);
  const radius=79*(1-span(time,.295,.419));
  title.style.opacity=span(time,.30,.48);
  foot.style.opacity=span(time,.79,.98);
  pose(axis,'translate('+cx+' '+cy+') scale('+size+')');
  ornaments[0].style.opacity=title.style.opacity;
  ornaments[1].style.opacity=foot.style.opacity;
  pose(disc,'scale('+radius/79+')');
  unfoldPrint(time,size,radius);
  alpha(disc,1-span(time,.386,.42));
  pose(protractor,'rotate('+mix(-39,21,turn)+')');
  gear.style.stroke=radius>19?paperWhite:'';
  wind.style.stroke=radius>35?paperWhite:'';
  poles.style.fill=radius>60?paperWhite:blue;
  poles.style.stroke=radius>60?blue:paperWhite;
  alpha(guides,span(t,.16,.5));
  setGear(-134*(1-span(t,.05,.78))+158*(1-turn));
  printWings(span(time,.409,.85));
  letters.style.opacity=span(t,.58,.79);
  const littleOpen=span(t,.77,.97);
  flutter(littleOpen,Math.sin(PI*littleOpen)*.38,span(t,.82,1));
  if(paintDigits||done)releaseThreads(span(t,.63,.94),span(t,.67,1),span(t,.81,1));
  const start=span(t,.09,.28), first=span(t,.28,.68), link=span(t,.68,.8), last=span(t,.8,.98);
  const point=endOfDial(large,mix(large.lo,large.hi,first));
  const sweep=span(t,.16,.28)*(1-span(t,.69,.87));
  const entry=mix(-151,-39,turn)-34*pull;
  const near=endOfDial(small,mix(small.lo,small.hi,last));
  const nearAngle=bearing(littlePivot,near);
  setHands(mix(entry,bearing(pivot,point),sweep),mix(nearAngle,homeSmall,span(t,.97,1)));
  littleRay.setAttribute('d','M44 0H'+Math.hypot(near[0]-littlePivot[0],near[1]-littlePivot[1]));
  alpha(littleRay,.55*span(t,.8,.84)*(1-span(t,.94,.98)));
  ray.setAttribute('d','M113 0H'+distance(point,pivot));
  alpha(ray,.52*span(t,.26,.32)*(1-span(t,.64,.70)));
  drawDial(large,0,first,done);
  drawDial(small,1,last,done);
  pen.setAttribute('opacity',span(t,.09,.14)*(1-span(t,.96,1)));
  lead.setAttribute('stroke-dashoffset',.42-start-span(t,.28,.35)*.43);
  bridge.setAttribute('stroke-dashoffset',.42-link-span(t,.8,.86)*.43);
  // 轨道之间只有移动中的笔迹，落版后仍是两段独立的留白。
  if(!done){
    const line=t<.28?lead:bridge, d=t<.68?large:small;
    let p;
    if(t<.28 || (t>=.68 && t<.8)){
      const pt=line.getPointAtLength(line.getTotalLength()*(line===lead?start:link));
      p=[pt.x,pt.y];
    }else p=endOfDial(d,mix(d.lo,d.hi,d===large?first:last));
    nib.setAttribute('transform','translate('+p.join(' ')+')');
  }
  if(done){clear(shimmer);digits(0);settleHands(null)}
  else {
    const light=span(t,.23,1);
    illuminate(light,0);
    if(paintDigits){
      printChapter?.(light);
      digits(span(t,.39,1),span(t,.39,.91));
    }
  }
}
let opening=false;
function finishOpening(){
  if(!opening)return;
  cancelAnimationFrame(frame);frame=0;opening=false;
  openingPose(1);hideGlass();delete document.body.dataset.opening;
}
function unfold(from=0,returning=null){
  finishOpening();chosen=-1;parked=null;
  resetPanes();
  items.forEach(it=>it.b.setAttribute('aria-pressed','false'));
  opening=true;rest();
  if(reduce.matches){finishOpening();return}
  const sweep=returning&&chapterSweep(returning);
  document.body.dataset.opening='true';
  turnLeaf(ornaments[0],1,1080,Math.max(0,(.41-from)*4620));
  const start=performance.now()-4620*from;
  openingPose(from);
  let lastDigits=start;lastFlow=start;
  function advance(now){
    const t=clamp((now-start)/4620);
    if(t>=1||reduce.matches){finishOpening();return}
    const paintDigits=now-lastDigits>=31;
    if(paintDigits){advanceFlow(now,2.5);lastDigits=now}
    openingPose(t,paintDigits,sweep);
    frame=requestAnimationFrame(advance);
  }
  frame=requestAnimationFrame(advance);
}
replay.addEventListener('click',()=>unfold());
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){finishOpening();if(frame)rest()}
  syncInk();
});
reduce.addEventListener('change',()=>{
  if(reduce.matches)document.querySelectorAll('.turning-page').forEach(p=>p.getAnimations().forEach(a=>a.cancel()));
  syncInk();
});
unfold();
syncInk();

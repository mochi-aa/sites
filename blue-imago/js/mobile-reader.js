'use strict';
// 第二次点同一章才离开封面。
(()=>{
const page=$('.passage'),chapter=$('.chapter'),folio=$('.folio'),pages=$('.pages'),leaf=$('.leaf');
const screen=$('.silk canvas').getContext('2d'), X=221,Y=405;
const wingRadius=128,lowerRadius=96,south=Y+wingRadius+lowerRadius;
const opacity=(el,v)=>{el.style.opacity=clamp(v)};
// 从封面原版取印。书在合翼时悬于题字上，进入编年后落在题字下的分隔线上。
const trim=$('.bookmarks');
function imprint(index,y,iconOnly=false){
  const g=ornaments[index].cloneNode(true);
  if(iconOnly)g.firstElementChild.remove();
  pose(g,'translate('+X+' '+y+')');trim.append(g);return g;
}
const crest=imprint(0,52,true),bookRule=imprint(0,116),loopRule=imprint(1,815);
function dress(t,split){
  opacity(crest,span(t,.95,1.48)*(1-span(split,0,.38)));
  opacity(bookRule,span(split,.43,1));
  opacity(loopRule,span(t,1.86,2.22));
  pose(loopRule,'translate('+X+' '+(isDream()||waiting()?870:mix(815,chosen===0?825:858,split))+')');
}
// 仅同源展台为书页提供取景与时间控制。独立阅读时不建立第二幅画面。
const study=window.frameElement?.orbitStudy;
const plateInk=createBookPlate({
  study,
  screen,bookRule,opacity,X,Y,south,wingRadius,lowerRadius,
  mapTime:()=>mapAt,
  dreamLight:()=>({litAt,stars,pick:memories[nightIndex].pick})
});
const {activeOrbit,paintWing,meridian,wind,bitAt,electric,moveMist,releaseMist}=plateInk;
function livingPlate(t,fade){
  const anchors=phase==='plate'&&isDream()&&night.hidden?stars:null;
  plateInk.draw(t,fade,anchors,night.hidden&&lit<0);
  if(study&&phase==='plate'&&isDream()){
    const orbit=activeOrbit();
    study.draw(orbit.timing(t),orbit,screen.canvas,plateInk.spool.canvas,plateInk.sky.canvas);
  }
}

// 以每块真翅片的重心起飞。越过最近的纸边之后才换向，
// 回程时片上的印墨散成颗粒，落点沿新蝶的翅脉从内向外铺开。
function fragments(){
  const r=random(1321),parts=[];
  // 封面抬高，书内版心左移。两只蝶都从屏幕上最后一帧的实际位置拆开。
  const paper=trim.getScreenCTM().inverse(),base=paper.multiply(instrument.getScreenCTM());
  const largeMap=base.translate(...pivot).scale(wingScale).translate(-wingOrigin[0],-wingOrigin[1]);
  const smallMap=paper.multiply(miniature.getScreenCTM());
  for(const side of [1,-1])plates.forEach((p,i)=>{
    const small=side<0,m=small?smallMap:largeMap;
    const {x,y}=new DOMPoint(p.cx,p.cy).matrixTransform(m);
    const a=Math.atan2(y-base.f-(small?750:425+mainDrop),x-base.e-(small?345:157))+(r()-.5)*1.47;
    const dx=Math.cos(a),dy=Math.sin(a),pad=Math.hypot(p.w,p.h)*.56+24;
    const distance=Math.min(((dx>0?424+pad:-pad)-x)/dx,((dy>0?924+pad:-pad)-y)/dy);
    const f=+(p.wing>0),rib=Math.floor(r()*(ribs[f].length-1)),v=r(),h=.16+.74*r();
    const [tx,ty]=vein(f,rib,v,h);
    const arrival=1.64+.49*h+r()*.15;
    const start=.17+r()*.15+(1-p.delay)*.064, end=.91+r()*.25;
    const fromX=X+side*(245+r()*128),fromY=Y+ty*2+(r()-.5)*515;
    const powder=Array.from({length:59},()=>{
      const [u,w]=vein(f,rib,r(),clamp(h+(r()-.5)*.48));
      return [X+side*u+(r()-.5)*14,Y+w+(r()-.5)*14,r()-.5,r(),.36+1.55*r()**4];
    });
    parts.push({p,side,x,y,m,start,end,dx:dx*distance,dy:dy*distance,
      turn:(r()-.5)*4.2,bow:(r()-.5)*118,fromX,fromY,arrival,tx:X+side*tx,ty:Y+ty,powder});
  });
  return parts;
}
function shatter(g,t,parts){
  for(const b of parts){
    const {p,side,x,y,m,start,end,dx,dy,turn,bow,arrival,tx,ty}=b;
    if(t<end){
      const u=clamp((t-start)/(end-start)),q=u**1.64,drift=bow*Math.sin(PI*q);
      g.save();g.globalAlpha=span(t,.125,.17);
      g.translate(x+dx*q-drift*dy/550,y+dy*q+drift*dx/550);
      g.rotate(turn*q);
      g.transform(m.a,m.b,m.c,m.d,0,0);
      g.drawImage(p.tile,-p.w/2,-p.h/2,p.w,p.h);g.restore();
      continue;
    }
    const u=clamp((t-1.14-(arrival-1.7)*.42)/(arrival-1.14-(arrival-1.7)*.42));
    if(!u||t>arrival+.36)continue;
    const q=1-(1-u)**2.1,px=mix(b.fromX,tx,q),py=mix(b.fromY,ty,q)+bow*Math.sin(q*PI);
    const melt=span(u,.18,.82);
    if(melt<1){
      g.save();g.translate(px,py);g.rotate(turn*(1-q));g.scale(side*.54,.54);
      g.globalAlpha=(1-melt)*.91;g.drawImage(p.tile,-p.w/2,-p.h/2,p.w,p.h);g.restore();
    }
    g.fillStyle=inkBlue;
    for(const [a,bY,j,k,s] of b.powder){
      const drift=(1-q)*(k-.5)*86;
      g.globalAlpha=(.25+k*.74)*(1-span(t,arrival-.06,arrival+.35));
      g.fillRect(px+(a-tx)+drift,py+(bY-ty)+j*114*(1-q),s,s);
    }
  }
  g.globalAlpha=1;
}
let records=[],chat=null;
let index=0;
const couriers=$('.couriers'),perchSize=.66,perchRadius=28;
const portraits=new WeakMap();
function butterflyPose(b,x,y,angle,size,flap=1){
  pose(b.g,'translate('+x+' '+y+') rotate('+angle+') scale('+size+')');
  b.wings.forEach((wing,i)=>pose(wing,'scale('+(i?flap:-flap)+' 1)'));
}
function portrait(row,right,src){
  const p=svg(row,'svg',{class:'portrait',viewBox:'0 0 56 64','aria-hidden':true});
  const y=right?37:27,side=right?1:-1;
  svg(p,'path',{d:'M28 '+(y-24)+'a24 24 0 0 '+(right?1:0)+' 0 48',fill:'none',stroke:'currentColor','stroke-width':.76});
  const x=28,r=17.5,medal=svg(p,'circle',{class:'medal',cx:x,cy:y,r});
  // 裁圆跟随图片自身的边界。左右头像高度不同，只在放置图片时算一次偏移。
  if(src)svg(p,'image',{x:x-r,y:y-r,width:2*r,height:2*r,preserveAspectRatio:'xMidYMid slice',
    href:new URL(src,document.baseURI).href,'clip-path':'url(#portrait-disc)'});
  const perch=moth(p,true);
  perch.g.classList.add('perch');alpha(perch.g,1);
  butterflyPose(perch,x,y-side*perchRadius,side*17,perchSize);
  portraits.set(p,{side,y,medal,perch});
}
// 长编年只把当前页和两张相邻页放在纸上，离开时按不变的记录 id 存位置。
const scrolls=new Map();
// 只排日期字段。正文、编号、原始时间戳和未修改的旧写法都照原样保留。
const printedDate=value=>String(value||'').replace(/(^|\D)(\d{4})-(\d{2})-(\d{2})(?!\d)/g,'$1$2.$3.$4');
function storedDate(value,original){
  if(value===printedDate(original))return original||'';
  return value.replace(/^(\d{4})\.(\d{2})\.(\d{2})(?=$|[T\s])/,'$1-$2-$3');
}
function printDate(el,value){
  el.textContent=printedDate(value);
  el.dateTime=storedDate(el.textContent,'');
}
const tools=$('.tools'),echoSheet=$('.page-echoes'),echoRoll=$('.echo-roll');
const echoButton=$('[data-tool=echoes]'),rememberButton=$('[data-tool=remember]');
const expanded=new Map(),manuscripts=new WeakMap();
let pencil=null;

function footTools(){
  const record=records[index],echoing=!echoSheet.hidden;
  tools.hidden=!record;
  if(!record)return;
  rememberButton.hidden=!!pencil||echoing;
  const count=record.echoes.length;
  echoButton.hidden=!!pencil||echoing||(!count&&!record.echoError);
  echoButton.textContent=record.echoError?'重试回响':'echoes';
  if(count)add(echoButton,'sup','',String(count).padStart(2,'0'));
  echoButton.setAttribute('aria-label',record.echoError?'重试读取回响':'本页回响 '+count+' 篇');
  $('[data-tool=cancel]').hidden=$('[data-tool=save]').hidden=!pencil;
  $('[data-tool=return]').hidden=!echoing;
  chapter.setAttribute('aria-label',echoing?'返回编年原文':pencil?'校字中':'编年 · 返回封面');
}
function showEchoes(refreshing=false){
  const record=records[index];
  if(!record||record.echoError||!record.echoes.length)return hideEchoes();
  const top=refreshing?echoRoll.scrollTop:0;
  echoRoll.replaceChildren();
  add(echoRoll,'h2','','本页回响');
  add(echoRoll,'p','echo-origin',[record.code,record.title].filter(Boolean).join('　'));
  for(const entry of record.echoes){
    const article=add(echoRoll,'article','echo-entry');
    writeHere(article,entry);
    add(article,'small','signature',[entry.stamp,entry.author,printedDate(entry.date)].filter(Boolean).join(' · '));
  }
  pages.inert=true;folio.classList.add('echoing');echoSheet.hidden=false;
  echoSheet.dataset.page=record.id;
  echoRoll.scrollTop=top;
  footTools();
  if(!refreshing){
    turnLeaf(bookRule,1,500);
    echoRoll.focus({preventScroll:true});
  }
}
function hideEchoes(){
  if(echoSheet.hidden)return;
  echoSheet.hidden=true;pages.inert=false;folio.classList.remove('echoing');
  echoRoll.replaceChildren();footTools();
  turnLeaf(bookRule,-1,500);
  (echoButton.hidden?rememberButton:echoButton).focus({preventScroll:true});
}
function bindStains(row,record,items){
  const bar=row.querySelector('.byline')||add(row,'div','margin-mark');
  const toggle=add(bar,'button','stain-toggle');
  const glyph=svg(toggle,'svg',{viewBox:'-17 -13 34 26','aria-hidden':true});
  const mark=moth(glyph);
  butterflyPose(mark,0,1,-11,1);alpha(mark.g,1);
  add(toggle,'span','',items.length>1?'应痕 '+items.length:'应痕');
  const notes=add(row,'aside','stain-notes');
  const open=expanded.get(record.id)||new Set();
  expanded.set(record.id,open);
  function reveal(on){
    toggle.setAttribute('aria-expanded',String(on));notes.hidden=!on;
    if(!on||notes.childElementCount)return;
    for(const item of items){
      const entry=add(notes,'div','stain-entry');
      writeHere(entry,item);
      add(entry,'small','signature',[item.author,printedDate(item.date)].filter(Boolean).join(' · '));
    }
  }
  reveal(items.some(s=>open.has(s.id)));
  toggle.onclick=()=>{
    const on=notes.hidden,top=toggle.getBoundingClientRect().top;
    for(const item of items)if(on)open.add(item.id);else open.delete(item.id);
    reveal(on);
    chat.scrollTop+=toggle.getBoundingClientRect().top-top;
    if(on){
      const dy=notes.getBoundingClientRect().top+56-chat.getBoundingClientRect().bottom;
      if(dy>0)chat.scrollBy({top:Math.min(dy,Math.max(0,top-chat.getBoundingClientRect().top-14)),behavior:reduce.matches?'instant':'smooth'});
    }
  };
}
function drawDialogue(record,position){
  const el=add(pages,'section','dialogue');record.el=el;el.tabIndex=0;
  el.style.transform=position;
  el.setAttribute('aria-label',record.code);
  const heading=add(el,'div','heading');
  const title=add(heading,'h2','',record.title||record.code);
  const when=add(heading,'button','when',record.code);
  const date=printedDate(record.timestamp);
  when.setAttribute('aria-label',record.code+' '+date+' · 编年目录');
  when.append(document.createElement('i'),date);
  when.onclick=()=>tool('catalog',when);
  const byDate=add(heading,'div','when date-line',record.code);byDate.hidden=true;
  add(byDate,'i','');
  const timestamp=add(byDate,'span','',date);
  const time=add(heading,'p','where',printedDate(record.time));
  const words=add(heading,'button','page-words',record.anchors.split(/[,，]/).map(v=>v.trim()).filter(Boolean).join('　·　'));
  words.setAttribute('aria-label','整理本页锚点 '+words.textContent);
  if(!words.textContent)words.textContent='anchor';
  words.onclick=()=>beginPencil(true);
  const anchors=add(heading,'div','page-words',record.anchors);anchors.hidden=true;
  const slots=[
    {node:title,key:'title',hint:'题名',value:record.title},
    {node:timestamp,key:'timestamp',hint:'日期',value:date},
    {node:time,key:'time',hint:'时空',value:time.textContent},
    {node:anchors,key:'anchors',hint:'锚点，用逗号分隔',value:record.anchors}
  ];
  const {turns,avatar,revise}=book.dialogue(record);
  manuscripts.set(el,{slots,revise,when,byDate,words,anchors});
  const list=add(el,'div','turns');
  if(!turns.length&&record.stains.length)turns.push({type:'text',lines:[]});
  const marks=new Map();
  for(const item of record.stains){
    if(!marks.has(item.position))marks.set(item.position,[]);
    marks.get(item.position).push(item);
  }
  for(const [i,p] of turns.entries()){
    const right=p.speaker==='user',bubble=p.type==='bubble';
    const row=add(list,'div','turn'+(right?' right':''));
    row.dataset.paragraph=i;
    if(bubble){
      const bar=add(row,'div','byline');
      portrait(bar,right,avatar(right,p.name));add(bar,'span','speaker',p.name);
    }
    const parts=p.parts||[...(p.cotLines?[{kind:'cot',text:p.cotLines.join('\n')}]:[]),
      {kind:p.type,text:p.line??p.lines?.join('\n')}];
    for(const [j,part] of parts.entries()){
      if(!part.text&&!part.result)continue;
      if(part.kind==='tool'){
        const detail=add(row,'details','aside');
        add(detail,'summary','',part.text);add(detail,'div','',part.result);
      }else{
        const cls=part.kind==='cot'?'aside':bubble?'bubble':'narration';
        const line=add(row,'p',cls);
        if(part.kind==='voice')line.classList.add('spoken');
        line.textContent=part.text;
        if(part.kind!=='cot')slots.push({node:line,index:i,part:p.parts?j:-1,hint:(p.name||'原文')+' · 第'+(i+1)+'段',value:part.text});
      }
    }
    if(marks.has(i))bindStains(row,record,marks.get(i));
  }
  el.scrollTop=scrolls.get(record.id)||0;
}
// 按原段在阅读窗里的相对位置回落。首屏标题也可能因锚点增减而改变高度。
function readingPlace(){
  if(!chat?.classList.contains('dialogue')||chat.scrollTop<8)return null;
  const y=chat.getBoundingClientRect().top+12;
  const row=[...chat.querySelectorAll('.turn')].find(n=>n.getBoundingClientRect().bottom>y);
  return row&&{id:records[index].id,paragraph:row.dataset.paragraph,top:row.getBoundingClientRect().top-y};
}
function restorePlace(place){
  if(!place||place.id!==records[index]?.id)return;
  const row=chat.querySelector('[data-paragraph="'+place.paragraph+'"]');
  if(row)chat.scrollTop+=row.getBoundingClientRect().top-chat.getBoundingClientRect().top-12-place.top;
}
function beginPencil(focusWords=false){
  if(pencil||busy||!echoSheet.hidden||phase!=='reading')return;
  if(pending||failures.length)return failures.length?report():say('正在记下这一笔。');
  const record=records[index],{el,...base}=record;
  const place=readingPlace();
  pencil={base,...manuscripts.get(el)};
  el.classList.remove('reink');
  folio.classList.add('writing');
  pencil.words.hidden=pencil.when.hidden=true;
  pencil.anchors.hidden=pencil.byDate.hidden=false;
  for(const node of el.querySelectorAll('.stain-notes,.stain-toggle'))node.inert=true;
  for(const {node,value,hint,key} of pencil.slots){
    node.textContent=value;node.contentEditable='plaintext-only';node.spellcheck=false;
    node.dataset.hint=hint;node.setAttribute('aria-label',hint);node.setAttribute('role','textbox');
    if(key)node.dataset.field=key;
  }
  footTools();restorePlace(place);
  if(focusWords)pencil.anchors.focus({preventScroll:true});
}
function endPencil(saved){
  const record=records[index],place=readingPlace();
  if(saved)for(const k of ['title','timestamp','time','anchors','archive'])record[k]=saved[k]||'';
  pencil=null;
  if(!failures.length)notice.hidden=true;
  folio.classList.remove('writing');
  dropPage(record);positionPages();restorePlace(place);footTools();
  chat.classList.add('reink');
  rememberButton.focus({preventScroll:true});resume();
}
async function savePencil(){
  if(!pencil||busy)return;
  document.activeElement?.blur();
  const {base,revise,slots}=pencil,values={},changes=[];
  if(!failures.length)notice.hidden=true;
  try{
    for(const {node,key,index,part,value} of slots){
      const text=node.innerText;
      if(key){
        values[key]=key==='anchors'?text.split(/[,，]/).map(w=>w.trim()).filter(Boolean).join(', '):
          key==='timestamp'||key==='time'?storedDate(text,base[key]):text;
      }else if(text!==value){
        if(!text.trim()){
          node.focus();say('请保留这一段的文字。',node);return;
        }
        changes.push({index,part,text});
      }
    }
    values.archive=revise(changes);
    busy=true;folio.inert=true;
    const saved=await book.remember(base,values);
    folio.inert=false;endPencil(saved);
    deferred=true;
  }catch(e){say(e.message)}
  finally{busy=false;folio.inert=false;resume()}
}
function dropPage(r){
  if(!r.el)return;
  scrolls.set(r.id,r.el.scrollTop);r.el.remove();delete r.el;
}
function positionPages(offset=0,animate=false){
  if(!records.length)return;
  for(const [i,r] of records.entries()){
    if(Math.abs(i-index)>1){dropPage(r);continue}
    const position='translateX(calc('+(i-index)*108+'% + '+offset+'px))';
    const slide=animate&&!reduce.matches&&!!r.el;
    if(!r.el)drawDialogue(r,position);
    const el=r.el;el.inert=i!==index;
    el.style.transition=slide?'transform .38s cubic-bezier(.2,.76,.24,1)':'none';
    el.style.transform=position;
  }
  chat=records[index].el;
}
function turnPage(delta){
  if(pencil||!echoSheet.hidden)return;
  const previous=index;
  index=Math.max(0,Math.min(records.length-1,index+delta));positionPages(0,Math.abs(index-previous)<=1);
  footTools();
  if(index!==previous)turnLeaf(bookRule,Math.sign(index-previous),620);
}


const shelves={H:[],E:[],S:[],G:[],sealed:[]};
const lamps=$('.lamps'),places=new Map();
let plain=false,lampRows=[],lit=-1,selected=0,catalogTop=0;
// 书脚的环竖起来，中轴穿心。翼根在环外留一丝纸白。
function makeBeacon(){
  const icon=svg(lamps,'svg',{class:'beacon',viewBox:'0 0 50 50','aria-hidden':true,fill:'none'});
  const defs=svg(icon,'defs',{});
  svg(defs,'path',{id:'lamp-outline',d:'M1.94 -1.67Q5 -8 12 -10'+mothEdge+'L2.32 5Q1.92 4 1.94 1.78',transform:'scale(1.28)',
    'stroke-width':.68,'stroke-linejoin':'round','stroke-linecap':'round'});
  const mask=svg(defs,'mask',{id:'lamp-wing',maskUnits:'userSpaceOnUse',x:-1,y:-15,width:18,height:29});
  svg(mask,'use',{href:'#lamp-outline',stroke:'white'});
  const dye=svg(defs,'linearGradient',{id:'lamp-blue'});
  for(const [offset,color] of [[0,'#1346bc00'],[.32,'#1346bc'],[.63,'#064cff'],[.77,'#359aff'],[1,'#1346bc00']])
    svg(dye,'stop',{offset,'stop-color':color});
  const center=svg(icon,'g',{transform:'translate(25 25)'});
  const other=svg(center,'g',{class:'other'});
  svg(other,'use',{href:'#lamp-outline',stroke:'#214e98'});
  const half=svg(center,'g',{class:'half'});
  svg(half,'use',{href:'#lamp-outline',stroke:'#123c86'});
  const ray=svg(svg(half,'g',{mask:'url(#lamp-wing)'}),'rect',{x:-13,y:-14,width:12,height:27,fill:'url(#lamp-blue)'});
  const loop=svg(center,'g',{class:'lamp-loop',transform:'rotate(90) scale(.33)',stroke:'#123c86'});
  for(const path of Array.from(ornaments[1].children).slice(1)){
    const line=path.cloneNode(true);
    line.setAttribute('stroke-width',1.84*Number(path.getAttribute('stroke-width')));
    loop.append(line);
  }
  return {icon,half,other,ray,loop};
}
const beacon=makeBeacon();
beacon.icon.remove();
function kindle(delay=0){
  if(reduce.matches||document.hidden)return;
  const opts={delay,duration:780,easing:'ease-out'};
  beacon.loop.animate([{stroke:'#123c86',filter:'none'},{offset:.23,stroke:'#105aff',filter:'drop-shadow(0 0 2px #287aff)'},{stroke:'#123c86',filter:'none'}],opts);
  beacon.ray.animate([{transform:'translateX(0)'},{transform:'translateX(30px)'}],{...opts,delay:delay+65});
  const name=lampRows[selected].row.querySelector('.lamp-name');
  if(CSS.supports('background-clip','text')){
    const positions=selected%2?['0%','100%']:['100%','0%'];
    name.animate(positions.map(x=>({backgroundPosition:x+' 0',color:'transparent'})),
      {id:'lamp-light',delay:delay+315,duration:820,easing:'ease-in-out'});
  }
}
function beaconPose(){
  const r=beacon.icon.getBoundingClientRect();
  const wings=[beacon.half,beacon.other].map(el=>{
    const style=getComputedStyle(el);
    return {width:new DOMMatrix(style.transform).a,opacity:+style.opacity};
  });
  return {y:r.top+r.height/2,wings};
}
function placeBeacon(from=null,shine=false){
  if(plain)return;
  const {icon,half,other}=beacon,side=selected%2?-1:1;
  icon.getAnimations({subtree:true}).forEach(a=>a.cancel());
  lampRows[selected].wick.append(icon);
  half.style.transform='scaleX('+side+')';
  other.style.transform='scaleX('+(-side)+')';
  if(!from||reduce.matches||document.hidden)return;
  const dy=from.y-beaconPose().y;
  const duration=Math.min(870,480+Math.abs(dy)/lamps.clientHeight*450);
  const opts={duration,easing:'cubic-bezier(.36,.02,.18,1)'};
  icon.animate([{translate:'0 '+dy+'px'},{translate:'0 0'}],opts);
  // 飞行中补出另一半，振翅两次。连点时按纸面左右接续，落定只留朝向题名的一翼。
  for(const el of [half,other]){
    const stay=el===half,dir=stay?side:-side;
    const prior=from.wings.find(w=>w.width*dir>0);
    // 围绕环边收翼，根部始终留在弧上。
    const beat=(offset,width,opacity=1)=>({offset,opacity,easing:'ease-in-out',
      transform:'translateX('+(dir*2.55*(1-width))+'px) scaleX('+(dir*width)+')'});
    el.animate([beat(0,prior?.opacity?Math.abs(prior.width):.04,prior?.opacity||0),
      beat(.16,.28,.86),beat(.32,1.06),beat(.48,.24),beat(.66,1),
      beat(.82,stay ? .72 : .35,stay?1:.54),beat(1,stay?1:.04,stay?1:0)],{duration});
  }
  if(shine)kindle(duration*.79);
}
function previewLamp(i){
  const previous=lampRows[selected],next=lampRows[i];
  for(const a of previous.caption.getAnimations({subtree:true}))if(a.id==='lamp-light')a.cancel();
  previous.row.classList.remove('preview');previous.button.removeAttribute('aria-current');
  previous.excerpt.textContent=previous.body.split('\n')[0];
  selected=i;next.row.classList.add('preview');next.button.setAttribute('aria-current','true');
  next.excerpt.textContent=next.body.replace(/\s+/g,' ');
}
function pickEntry(i){
  stopFollowing();
  if(!plain&&lit<0&&selected!==i){
    const from=beaconPose();
    const {caption,excerpt}=lampRows[i],before=caption.getBoundingClientRect().top;
    previewLamp(i);placeBeacon(from,true);
    if(!reduce.matches){
      const dy=before-caption.getBoundingClientRect().top;
      caption.animate([{translate:'0 '+dy+'px'},{translate:'0 0'}],{duration:420,easing:'ease-out'});
      excerpt.animate([{clipPath:'inset(0 0 50%)'},{clipPath:'inset(0)'}],{duration:520,easing:'ease-out'});
    }
    return;
  }
  lightLamp(lit===i?-1:i);
}
// 读摘句时保留当前灯。手动滚到它离开画幅，才从纸边飞到新露出的刻度。
// 展开正文、恢复目录位置引起的滚动不换灯。
let followTimer=0;
function stopFollowing(){
  clearTimeout(followTimer);followTimer=0;
}
function followLamp(){
  stopFollowing();
  if(!lampRows.length||phase!=='lamps'||plain||lit>=0||document.hidden)return;
  const box=lamps.getBoundingClientRect();
  const center=i=>{const r=lampRows[i].wick.getBoundingClientRect();return r.top+r.height/2};
  const y=center(selected);
  if(y>=box.top&&y<=box.bottom)return;
  const down=y<box.top,target=box.top+box.height*(down ? .28 : .72);
  const next=lampRows.reduce((best,_,i)=>Math.abs(center(i)-target)<Math.abs(center(best)-target)?i:best,selected);
  if(next===selected)return;
  const from=beaconPose(),before=center(next);
  from.y=down?box.top:box.bottom;
  previewLamp(next);
  lamps.scrollTop+=center(next)-before;
  placeBeacon(from,true);
}
function queueFollow(){
  stopFollowing();
  if(phase==='lamps'&&!plain&&lit<0)followTimer=setTimeout(followLamp,150);
}
lamps.addEventListener('wheel',queueFollow,{passive:true});
lamps.addEventListener('touchmove',queueFollow,{passive:true});
lamps.addEventListener('scroll',()=>{if(followTimer)queueFollow()},{passive:true});
function add(parent,tag,cls,text){
  const node=document.createElement(tag);node.className=cls;
  if(text!=null)node.textContent=text;
  parent.append(node);return node;
}
// 失焦才写。失败的字留在书上方，允许复制或重试，直到读者明确收起。
let pending=0,failures=[];
function persist(note,key,before,value,anchor){
  pending++;
  const retry=()=>persist(note,key,before,value,anchor);
  book.change(note,key,before,value).catch(e=>{
    failures.push({message:e.message,value,retry,anchor});report();
  }).finally(()=>{pending--;refresh()});
}
function writeHere(parent,note,key='body'){
  const dream=note.series==='D',field=key==='body'?(dream?'content':'body'):key==='title'?'name':'date';
  const shown=()=>key==='time'?printedDate(note[field]):note[field];
  const el=add(parent,'div',key==='body'?'inscription':'lamp-field '+key,shown());
  el.dataset.hint=key==='title'?'题名':key==='time'?'日期':'正文';
  el.setAttribute('aria-label',(note.kind||'梦境')+el.dataset.hint+'，原地编辑');
  el.setAttribute('role','textbox');el.tabIndex=0;el.spellcheck=false;
  const read=()=>dream?dreamText(el):el.innerText;
  let display;
  function start(){
    if(el.isContentEditable)return;
    el.contentEditable='plaintext-only';display=read();el.focus({preventScroll:true});
  }
  el.onclick=start;el.onfocus=start;
  el.onblur=()=>{
    const typed=read(),before=note[field];el.contentEditable='false';
    const value=key==='time'?storedDate(typed,before):typed;
    if(value.trim()&&typed!==display&&value!==before){
      note[field]=value;
      persist(note,key,before,value,el);
      if(!dream&&note.series!=='H')Object.assign(note,book.caption(value,note.series));
      const row=el.closest('.lamp');
      if(row){
        row.querySelector('.lamp-name').textContent=note.name||'未命名';
        row.querySelector('.excerpt').textContent=note.series==='H'?note.body.split('\n')[0]:note.excerpt;
        printDate(row.querySelector('time'),note.date);
      }
    }
    if(dream)dreamParagraphs(el,note.content);
    else el.textContent=shown();
    resume();
  };
  return el;
}


function bindWords(parent,note){
  const strip=add(parent,'div','tethers'),terms=add(strip,'div','terms');
  const toggle=add(strip,'button','tether','tether');
  toggle.setAttribute('aria-label','添加关键词');toggle.setAttribute('aria-expanded','false');
  const form=add(strip,'form','thread-input');form.hidden=true;
  const input=add(form,'input','');input.placeholder='关键词';
  input.setAttribute('aria-label','关键词');input.enterKeyHint='done';
  add(form,'button','','添加');
  const suggestions=add(form,'div','suggestions');
  function paintWords(){
    terms.replaceChildren();
    for(const word of note.words)add(terms,'span','term',word);
  }
  function append(batch){
    const fresh=batch.filter(word=>!note.words.includes(word));
    if(!fresh.length)return;
    note.words.push(...fresh);paintWords();persist(note,'keyword','',fresh,strip);
  }
  const commit=bindKeywordInput(input,append,suggest);
  function close(){
    commit();form.hidden=true;toggle.setAttribute('aria-expanded','false');
  }
  toggle.onclick=()=>{
    if(!form.hidden){close();return}
    form.hidden=false;toggle.setAttribute('aria-expanded','true');input.focus();
  };
  form.onsubmit=e=>{e.preventDefault();commit();input.focus()};
  strip.onfocusout=e=>{if(!strip.contains(e.relatedTarget))close()};
  async function suggest(){
    suggestions.replaceChildren();
    const q=input.value.trim().toLowerCase();if(!q)return;
    const words=await book.suggest(note.owner,q,note.words);
    if(input.value.trim().toLowerCase()!==q)return;
    suggestions.replaceChildren();
    for(const word of words){
      const pick=add(suggestions,'button','',word);pick.type='button';
      pick.onclick=()=>{input.focus();input.value='';suggestions.replaceChildren();append([word])};
    }
  }
  paintWords();
}
const trace=$('.trace'),roll=$('.trace-roll'),agents=$('.agents');
let traces=[],currentTrace;
function showTrace(next){
  currentTrace=next;
  Array.from(agents.children).forEach((b,i)=>b.setAttribute('aria-pressed',traces[i]===next));
  roll.replaceChildren();
  if(!next?.items.length)add(roll,'p','blank',next?'还没有追引。':'还没有开启追引的助手。');
  if(!next)return;
  for(const note of next.items){
    const part=add(roll,'section','');
    add(part,'h3','',note.kind+' · '+printedDate(note.date));
    writeHere(part,note);
  }
  roll.scrollTop=next.top;
}
function bindTrace(rows){
  if(currentTrace)currentTrace.top=roll.scrollTop;
  for(const a of rows)a.top=traces.find(t=>t.id===a.id)?.top||0;
  traces=rows;agents.replaceChildren();
  for(const a of rows){
    const b=add(agents,'button','',a.name);
    b.onclick=()=>{if(currentTrace)currentTrace.top=roll.scrollTop;showTrace(a)};
  }
  currentTrace=rows.find(a=>a.id===(currentTrace?.id||book.current()))||rows[0];
}
function answerSheet(parent,answers){
  const lock=$('.awaiting svg').cloneNode(true);lock.classList.add('answer-lock');parent.append(lock);
  const jump=add(parent,'button','jump','后三问');
  const numbers='I II III IV V VI VII VIII IX X XI XII XIII'.split(' ');
  answers.forEach(({text,options,answer,reply},i)=>{
    const part=add(parent,'section','answer');
    add(part,'span','numeral',numbers[i]);add(part,'h3','',text);
    if(i===10){
      part.tabIndex=-1;
      jump.onclick=()=>{
        part.focus({preventScroll:true});
        // 只翻卷内的纸。scrollIntoView 会把外层固定的章名也推走。
        const box=lamps.getBoundingClientRect();
        lamps.scrollTo({top:lamps.scrollTop+part.getBoundingClientRect().top-box.top-box.width*.07,
          behavior:reduce.matches?'instant':'smooth'});
      };
    }
    if(!options.length){add(part,'p','writing',answer);return}
    const details=add(part,'details','');
    function option(j){
      const line=add(details,j===answer?'summary':'div',j===answer?'':'alternative');
      add(line,'span','letter',String.fromCharCode(65+j));line.append(options[j]);
    }
    option(answer);options.forEach((_,j)=>{if(j!==answer)option(j)});
    if(reply)add(part,'p','reply',reply);
  });
}
function buildRow(note,i){
  const {stamp,date,name,answers}=note;
  const row=document.createElement('section');row.className='lamp';
  row.innerHTML='<button type="button" class="entry" aria-expanded="false">'+
    '<span class="wick" aria-hidden="true">'+(plain?'':'<svg class="graduation" viewBox="-25 -25 50 50" fill="none" stroke="currentColor" stroke-width=".62" opacity=".7">'+
      '<path class="stem" d="M0 0H8"/><path d="M8 0H26M21 -1.8V1.8"/></svg>')+'</span>'+
    '<span class="caption"><span class="lamp-name"></span><span class="excerpt"></span></span>'+
    '<span class="stamp"></span></button><div class="prose" hidden></div>';
  const button=row.querySelector('button'),prose=row.querySelector('.prose'),time=document.createElement('time');
  printDate(time,date);
  row.querySelector('.stamp').append(stamp,time);
  row.querySelector('.lamp-name').textContent=name||'未命名';
  const excerpt=row.querySelector('.excerpt');excerpt.textContent=note.excerpt||'';
  prose.id='note-'+i;
  if(answers)row.classList.add('sheet');
  button.setAttribute('aria-controls',prose.id);
  button.onclick=()=>pickEntry(i);
  lamps.append(row);return {row,button,prose,note,get body(){return note.body},excerpt,caption:row.querySelector('.caption'),wick:row.querySelector('.wick')};
}
function openShelf(){
  stopFollowing();
  const [id,name]=entries[chosen],saved=places.get(id);
  plain=id!=='H';lamps.classList.toggle('plain',plain);
  lamps.setAttribute('aria-label',name+'阅读');
  lamps.replaceChildren();lampRows=shelves[id].map(buildRow);
  if(!lampRows.length)add(lamps,'p','blank',plain?'这一册还没有落笔。':'点亮第一盏壁灯');
  selected=Math.max(0,lampRows.findIndex(r=>r.note.id===saved?.id));
  if(!plain&&lampRows.length){previewLamp(selected);placeBeacon()}
  lamps.scrollTop=saved?.top||0;
}
function markLamp(i,on){
  if(i<0)return;
  const {row,button,prose,note}=lampRows[i];
  if(on){
    if(note.answers)answerSheet(prose,note.answers);
    else {
      if(note.series==='H'){
        writeHere(prose,note,'title');writeHere(prose,note,'time');
      }
      writeHere(prose,note);
      if(note.series==='E'||note.series==='G'){
        const source=note.origin?['Derived from '+note.origin,note.author]:[note.author,printedDate(note.date)];
        add(prose,'span','source',source.filter(Boolean).join(' · '));
      }
      if(note.words)bindWords(prose,note);
    }
  }else prose.replaceChildren();
  row.classList.toggle('open',on);button.setAttribute('aria-expanded',String(on));prose.hidden=!on;
}
// 快速反翻时，上一页可能只显影了一半。副本从眼前的墨色和位置退去。
function visibleCopy(source){
  const copy=source.cloneNode(true);
  const moving=source.getAnimations({subtree:true});
  if(!moving.length)return copy;
  const originals=[source,...source.querySelectorAll('*')],copies=[copy,...copy.querySelectorAll('*')];
  for(const a of moving){
    const el=a.effect.target,other=copies[originals.indexOf(el)];
    if(!other)continue;
    const style=getComputedStyle(el);
    for(const key of ['opacity','clipPath','filter','translate','transform'])other.style[key]=style[key];
  }
  return copy;
}
// 收卷时让刚读过的墨迹留在原处消散。副本在滚动区外，不会撑高目录或改变返回位置。
function fadeProse(prose){
  const b=lamps.getBoundingClientRect(),r=prose.getBoundingClientRect();
  if(r.bottom<=b.top||r.top>=b.bottom)return;
  const veil=lamps.cloneNode(false),ink=visibleCopy(prose);
  veil.classList.add('departing');veil.inert=true;veil.setAttribute('aria-hidden','true');
  veil.style.pointerEvents='none';veil.style.overflow='clip';
  ink.removeAttribute('id');
  Object.assign(ink.style,{position:'absolute',top:r.top-b.top+'px',left:r.left-b.left+'px',width:r.width+'px',margin:0});
  veil.append(ink);lamps.after(veil);
  const a=veil.animate([{opacity:1},{opacity:0}],{duration:180,easing:'ease-out'});
  a.onfinish=a.oncancel=()=>veil.remove();
}
function lampBounds(el){
  if(!el.matches('.lamp-name,.stamp'))return el.getBoundingClientRect();
  const range=document.createRange();range.selectNodeContents(el.firstChild);
  return range.getBoundingClientRect();
}
function lightLamp(next,immediate=false){
  if(next===lit||next < -1||next>=lampRows.length)return;
  if(lamps.contains(document.activeElement))document.activeElement.blur();
  stopFollowing();
  const old=lit,from=plain?null:beaconPose();
  if(old<0)catalogTop=lamps.scrollTop;
  $('.departing')?.remove();
  if(old>=0&&!reduce.matches)fadeProse(lampRows[old].prose);
  // 长目录只为离开和到达处的邻页量字、补位。
  const nearby=new Set();
  for(const center of [old,next])if(center>=0){
    for(let i=Math.max(0,center-10);i<=Math.min(lampRows.length-1,center+10);i++)nearby.add(i);
  }
  const parts=[...nearby].flatMap(i=>{
    const {row}=lampRows[i];
    return i===old||i===next?[...row.querySelectorAll('.lamp-name,.stamp')]:[row];
  });
  const before=immediate?[]:parts.map(lampBounds);
  lamps.getAnimations({subtree:true}).forEach(a=>a.cancel());
  if(!plain&&next>=0)previewLamp(next);
  markLamp(old,false);lit=next;markLamp(lit,true);
  const {button,prose}=lampRows[lit<0?old:lit];
  chapter.setAttribute('aria-label',entries[chosen][1]+(lit<0?' · 返回封面':' · 返回目录'));
  lamps.scrollTop=lit<0?catalogTop:button.offsetTop-lamps.clientWidth*.05;
  // 从浮现首次抵达不模拟点目录，避免题签出现一圈键盘焦点。
  if(!immediate)button.focus({preventScroll:true});
  placeBeacon(from,lit>=0);
  if(immediate||reduce.matches)return;
  // 先按最终行宽排好正文，题签再从手指按下的位置移过去。收起时回到原来那一行。
  const opts={duration:470,easing:'cubic-bezier(.22,.77,.23,1)'};
  const after=parts.map(lampBounds);
  parts.forEach((el,i)=>{
    const a=before[i],b=after[i],x=a.left-b.left+(a.width-b.width)/2,y=a.top-b.top+(a.height-b.height)/2;
    if(!a.width||!b.width||(!x&&!y)||a.bottom<0&&b.bottom<0||a.top>innerHeight&&b.top>innerHeight)return;
    el.animate([{translate:x+'px '+y+'px'},{translate:'0 0'}],opts);
  });
  if(old>=0)lampRows[old].row.querySelector('.excerpt').animate([{opacity:0},{opacity:1}],{...opts,delay:180,fill:'backwards'});
  if(lit>=0)prose.animate([{opacity:0,clipPath:'inset(0 0 100%)'},{opacity:1,clipPath:'inset(0)'}],
    {...opts,duration:540,delay:100,fill:'backwards'});
}
function revealLamps(t){
  const line=span(t,handoff,4.13);
  lamps.style.clipPath=line===1?'':'inset(0 0 '+(100*(1-line))+'%)';
  if(!line)return;
  for(const [i,{row,caption}] of lampRows.slice(0,12).entries()){
    const start=3.1+Math.min(i,7)*.092,u=span(t,start,start+.49);
    opacity(row,u);
    caption.style.translate=u===1?'':(plain?0:(i%2?1:-1)*(1-u)*3.6)+'cqw '+(1-u)*1.6+'cqw';
  }
}
let nights=[];
const dreams=$('.dreams'),map=$('.dream-map'),night=$('.night'),glimpse=$('.glimpse');
const isDream=()=>entries[chosen]?.[0]==='D'&&nights.length>0;
let memories=[];
let nightIndex=0,stars=[],litAt=0,mapAt=-Infinity;
function dreamMotion(el,frames,duration,delay=0){
  if(!reduce.matches&&!document.hidden)el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.22,.68,.22,1)'});
}
function clearDreamMotion(){
  dreams.querySelectorAll('.past-night').forEach(el=>el.remove());
  dreams.getAnimations({subtree:true}).forEach(a=>a.cancel());
}
// 同一个词未必在梦里原样出现。能找到就取附近的一句，否则按它在三颗星里的次序取景。
function glimpseOf(content,word,i){
  const lines=content.match(/[^。！？\n]+[。！？]?/gu)||[content];
  const found=word?lines.find(s=>s.includes(word)):null;
  let line=found||lines[Math.round(i*(lines.length-1)/2)];
  const next=lines[lines.indexOf(line)+1];
  if(line.length<10&&next&&line.length+next.length<=34)line+=next;
  if(line.length<=34)return line;
  const start=Math.max(0,Math.min(line.length-31,line.indexOf(word)-11));
  return (start?'…':'')+line.slice(start,start+31)+(start+31<line.length?'…':'');
}
function setDate(el){
  printDate(el,nights[nightIndex].dreamDate);
}
function focusStar(i,delay=0){
  const m=memories[nightIndex];m.pick=i;
  litAt=elapsed;
  stars.forEach(({button},j)=>{
    button.setAttribute('aria-pressed',j===i);
    button.title=j===i?'读这场梦':m.words[j];
  });
  const line=map.querySelector('.line');
  line.getAnimations().forEach(a=>a.cancel());
  line.textContent=glimpseOf(nights[nightIndex].content,m.words[i],i);
  // 显影时固定字距，临界行长的摘句才不会中途换行。
  dreamMotion(line,[{opacity:0,filter:'blur(6px)',translate:'0 -2.4cqw'},
    {opacity:1,filter:'blur(0)',translate:'0 0'}],740,delay+520);
  if(reduce.matches||study?.paused)livingPlate(elapsed,1);
}
// 星位在同一条月轨上，每夜换一组角度。字向纸边伸出，热区同时含字和星。
function showMap(direction=0){
  mapAt=direction?elapsed:-Infinity;
  const m=memories[nightIndex],holder=$('.anchors');
  const angles=[[209,-10,123],[152,321,62],[217,33,149],[195,309,56],[142,327,17]][nightIndex%5];
  holder.replaceChildren();
  stars=m.words.map((word,i)=>{
    const [x,y]=polar([X,south],lowerRadius,angles[i]),west=x<X;
    const button=document.createElement('button'),label=document.createElement('span');
    button.className='anchor '+(west?'west':'east');
    button.style.top=y/9.24+'%';
    button.style.left=(west?36:x-11)/4.24+'%';
    button.style.width=(west?x-25:417-x)/4.24+'%';
    label.textContent=word;button.append(label);holder.append(button);
    button.onclick=()=>i===m.pick?readNight():focusStar(i);
    dreamMotion(label,[{opacity:0,filter:'blur(5px)',translate:(west?5:-5)+'cqw 0'},
      {opacity:1,filter:'blur(0)',translate:'0 0'}],740,90+i*105);
    return {x,y,button,west};
  });
  setDate(glimpse.querySelector('time'));
  glimpse.querySelector('.dream-author').textContent=' · '+nights[nightIndex].author;
  $('.turn-night.prev').disabled=nightIndex===0;
  $('.turn-night.next').disabled=nightIndex===nights.length-1;
  focusStar(m.pick,150);
  dreamMotion(map,[{opacity:0,translate:direction*5+'cqw 0'},{opacity:1,translate:'0 0'}],490);
}
function dreamText(body){
  // WebView 的 innerText 会把空行中的占位 br 也读成一次换行。只数行界，保留段内软换行。
  let text='',block=false;
  for(const node of body.childNodes){
    const line=node.nodeName==='DIV';
    if(node!==body.firstChild&&(line||block))text+='\n';
    if(!(line&&node.childNodes.length===1&&node.firstChild.nodeName==='BR')){
      text+=node.nodeName==='BR'?'\n':node.innerText??node.textContent;
    }
    block=line;
  }
  return text;
}
function dreamParagraphs(body,text,direction){
  body.replaceChildren();
  // 读写共用同一组行，空行与回车生成的结构相同。
  let order=0;
  text.split(/\r\n?|\n/).forEach(s=>{
    const p=add(body,'div','',s);
    if(!s){p.append(document.createElement('br'));return}
    if(direction!==undefined)dreamMotion(p,[{opacity:0,filter:'blur(7px)',translate:direction*5+'cqw 3cqw'},
      {opacity:1,filter:'blur(0)',translate:'0 0'}],720,140+Math.min(order++,5)*58);
  });
}
function drawNight(direction){
  const d=nights[nightIndex],m=memories[nightIndex];
  night.innerHTML='<time></time><span class="by"></span>';
  setDate(night.querySelector('time'));night.querySelector('.by').textContent=d.author;
  const body=writeHere(night,d);
  dreamParagraphs(body,d.content,direction);
  if(m.words.length){
    const foot=document.createElement('div');foot.className='remains';
    foot.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4" r="2"/><path d="M12 6v16M9 10h6M5 13l-2 -1a9 9 0 0 0 18 0l-2 1"/></svg>';
    foot.append(m.words.join('　·　')+'……');night.append(foot);
    dreamMotion(foot,[{opacity:0},{opacity:1}],540,450);
  }
  night.scrollTop=m.top;
  dreamMotion(night,[{opacity:0},{opacity:1}],630);
}
function readNight(){
  clearDreamMotion();
  const from=glimpse.querySelector('time').getBoundingClientRect();
  releaseMist();
  map.inert=true;night.hidden=false;page.classList.add('deep');
  chapter.setAttribute('aria-label','梦境 · 返回月轨');
  drawNight(0);
  const date=night.querySelector('time'),to=date.getBoundingClientRect();
  if(!night.scrollTop)dreamMotion(date,[{transform:'translateY('+(from.top-to.top)+'px)'},{transform:'none'}],900);
  night.focus({preventScroll:true});
}
function closeNight(){
  document.activeElement?.blur();
  memories[nightIndex].top=night.scrollTop;
  dissolveNight();night.hidden=true;map.inert=false;page.classList.remove('deep');
  chapter.setAttribute('aria-label','梦境 · 返回封面');
  showMap();(stars[memories[nightIndex].pick]?.button||glimpse).focus({preventScroll:true});
}
function dissolveNight(){
  if(reduce.matches||document.hidden){clearDreamMotion();return}
  const echo=visibleCopy(night);
  clearDreamMotion();
  echo.inert=true;echo.setAttribute('aria-hidden','true');echo.classList.add('past-night');
  dreams.append(echo);echo.scrollTop=night.scrollTop;
  const fade=echo.animate([{opacity:echo.style.opacity||1,filter:'blur(0)'},{opacity:0,filter:'blur(6px)'}],{duration:320});
  fade.onfinish=fade.oncancel=()=>echo.remove();
}
function turnNight(direction){
  document.activeElement?.blur();
  const next=nightIndex+direction;
  if(!nights[next])return;
  if(night.hidden)clearDreamMotion();
  else{memories[nightIndex].top=night.scrollTop;dissolveNight()}
  turnLeaf(bookRule,direction,620);
  nightIndex=next;
  if(night.hidden)showMap(direction);
  else drawNight(direction);
}
$('.turn-night.next').append($('.turn-night.prev svg').cloneNode(true));
$('.turn-night.prev').onclick=()=>turnNight(-1);
$('.turn-night.next').onclick=()=>turnNight(1);
glimpse.onclick=$('.dream-excerpt').onclick=$('.moon-door').onclick=readNight;

let phase='cover',raf=0,started=0,scene=null,returnFocus=null;
const ordinaryEnd=2.64,handoff=3.08,readerEnd=4.24,landingEnd=5.46;
const series=()=>entries[chosen]?.[0];
const isShelf=()=>series()==='sealed'?!!shelves.sealed.length:!!shelves[series()];
const isTrace=()=>entries[chosen]?.[0]==='T';
const waiting=()=>(series()==='sealed'&&!shelves.sealed.length)||(series()==='D'&&!nights.length);
const hasReader=()=>chosen===0||isShelf()||isTrace();
const paperAxis=.21,paperSky=.17;
const fading=[letters,falls,rises,guides,ray,littleRay,crossing,rain.canvas,shimmer.canvas,debris];
function locate(el){
  const r=el.getBoundingClientRect(),b=page.getBoundingClientRect();
  return [(r.left+r.width/2-b.left)*424/b.width,(r.top+r.height/2-b.top)*924/b.height];
}
// 封面中英文共用左边线。逐行量字，换字体前仍让原字沿着自己的轨迹走。
function titleStart(el,target){
  const range=document.createRange();range.selectNodeContents(el);
  const box=el.getBoundingClientRect(),r=range.getBoundingClientRect(),book=page.getBoundingClientRect();
  const style=getComputedStyle(el),px=424/book.width;
  const width=r.width-parseFloat(style.letterSpacing),x=r.left+width/2,y=box.top+box.height/2;
  el.style.transformOrigin=(x-box.left)/box.width*100+'% 50%';
  target.style.transform='';
  range.selectNodeContents(target);
  const end=getComputedStyle(target),endWidth=range.getBoundingClientRect().width-parseFloat(end.letterSpacing);
  return {el,x:(x-book.left)*px,y:(y-book.top)*px,width:width/endWidth,
    size:parseFloat(style.fontSize)/parseFloat(end.fontSize)};
}
function placeTitle(t,split){
  const u=span(t,.34,1.51),change=u>=.56;
  for(const [i,el] of [$('.english'),$('.chinese')].entries()){
    const {x,y,size,width,el:source}=scene.labels[i];
    const end=mix(i?130:98,headingY[i],split);
    const bypass=Math.sin(PI*clamp(u/.84))*(scene.labels[0].x<X?1:-1);
    const dx=(X-x)*u+(i?-19:94)*bypass,dy=(end-y)*u,sx=mix(width,1,u),sy=mix(size,1,u);
    source.style.transform='translate('+dx/4.24+'cqw,'+dy/4.24+'cqw) scale('+sx/width+','+sy/size+')';
    opacity(source,change?0:1);
    el.style.left=(x+dx)/4.24+'%';el.style.top=(y+dy)/9.24+'%';
    el.style.transform='translate(-50%,-50%) scale('+sx+','+sy+')';
    opacity(el,change?1:0);
  }
}
function dismissCover(t){
  const gone=span(t,.14,.68),spin=span(t,.16,1.07);
  const slip=span(t,.08,.89);
  for(const [i,el] of [title,foot].entries()){
    const dy=(i?1:-1)*slip*215;
    el.style.transform='translateY('+dy/4.24+'cqw)';
    ornaments[i].setAttribute('transform','translate(221 '+(ruleY[i]+dy)+')');
    opacity(el,1-slip);opacity(ornaments[i],1-slip);
  }
  for(const [j,d] of dials.entries()){
    const sign=j?-1:1;
    pose(d.group,'translate('+(-sign*235*spin)+' '+(sign*80*spin)+') rotate('+sign*158*spin+' '+d.c.join(' ')+')');
    opacity(d.group,1-span(t,.48,1.05));
  }
  pose(axis,'translate('+(pivot[0]-192*spin)+' '+(pivot[1]+78*spin)+') rotate('+310*spin+')');
  pose(little,'translate('+(386+152*spin)+' '+(755-76*spin)+') rotate('+(-310*spin)+')');
  fading.forEach((el,i)=>opacity(el,scene.strength[i]*(1-gone)));
  for(const el of [canvas,fan])opacity(el,1-span(t,.125,.17));
  items.forEach((it,i)=>{
    const v=span(t,.04,.37);
    opacity(it.marker,1-v);opacity(it.b,i===chosen?1:1-v);
    if(i!==chosen)it.label.style.translate=(it.p[0]-it.x)*v/4.24+'cqw '+(it.p[1]-it.y)*v/4.24+'cqw';
  });
}
// 分翼时用整页坐标。到达头像就把同形的实心蝶交给本行，读者可以边看它绕行边滚动或翻页。
function deliver(t,p){
  const {bird,medal,perch,side}=p;
  const time=Math.max(0,t-3.09-(side>0 ? .13 : 0)),run=clamp(time/.96);
  if(run===1){alpha(bird.g,0);circleAvatar(t,p);return}
  alpha(perch.g,0);
  const [cx,cy]=locate(medal);
  const lift=span(time,.28,.79),solid=span(time,.49,.82);
  const u=run,v=1-u;
  // 最后一小段向弧的行进方向拐弯，两只蝶从相反方向切入。
  const x=v**3*X+3*v*v*u*(X+side*108)+3*v*u*u*(cx-side*41)+u**3*cx;
  const y=v**3*Y+3*v*v*u*(Y-(side>0?88:48))+u*u*(1+2*v)*(cy-side*perchRadius);
  const angle=side*90*span(u,.12,1),flap=.32+.68*Math.abs(Math.cos(time*12.4));
  if(solid<1){
    const size=mix(1,.087,span(run,0,.77));
    screen.save();screen.translate(x,y);screen.rotate(angle*rad);
    screen.scale(mix(1,flap,lift),1);
    paintWing(screen,side>0?1:0,0,0,size,1-solid);
    paintWing(screen,side>0?0:1,0,0,size*lift,lift*(1-solid));
    screen.restore();
  }
  butterflyPose(bird,x,y,angle,mix(1.4,.85,span(time,.55,.96)),flap);
  alpha(bird.g,solid);
}
function circleAvatar(t,{perch,side,y}){
  const time=t-4.05-(side>0 ? .13 : 0),lap=clamp(time/1.27);
  const turn=lap+lap*lap-lap**3,a=2*PI*turn,land=span(lap,.75,1);
  // 靠书边贴弧，向版心舒展，可以掠过名字。只在停稳时给头像留白。
  const r=perchRadius+3*Math.sin(PI*turn)+16*Math.max(0,-Math.sin(a))**2;
  const angle=mix(side*90+360*turn,side*17+360,land);
  const flap=mix(.32+.68*Math.abs(Math.cos((time+.96)*12.4)),1,land);
  alpha(perch.g,1);
  butterflyPose(perch,28+side*r*Math.sin(a),y-side*r*Math.cos(a),angle,mix(.85,perchSize,lap),flap);
}
function reading(t){
  const open=span(t,3.38,4.14);
  opacity($('.tools'),span(t,3.64,4.24));
  opacity(pages,open);
  chat.style.pointerEvents=t>=readerEnd?'':'none';
  for(const delivery of scene.pair)deliver(t,delivery);
}
// 密匣的题签先归位，答卷迟到时也能接住领蝶的翻书动作。
function paint(t,plateTime=t){
  const split=hasReader()&&series()!=='sealed'?span(t,handoff,4.14):span(t,1.64,ordinaryEnd);
  if(!scene.cleared){
    dismissCover(Math.min(t,1.28));
    if(sheet&&t>0&&t<1.28)paintGlass(sheet.t,t);
    if(t>=1.28){scene.cleared=true;hideGlass()}
  }
  placeTitle(t,split);
  const g=screen;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,424,924);
  const dim=hasReader()?span(t,handoff,3.79):0;
  meridian(g,plateTime,mix(1,paperAxis,dim),split);
  if(t<2.74)shatter(g,t,scene.parts);
  if(t>=1.43){
    plateInk.ensureWings();
    const reach=260*span(t,1.43,2.53);
    const ink=chosen===0&&t>=handoff ? .13 : mix(1,.13,dim);
    for(let i=0;i<2;i++)paintWing(g,i,X,Y,1,ink,reach);
  }
  livingPlate(plateTime,mix(1,paperSky,dim));
  if(chosen===0&&t>=handoff)reading(t);
  if(isShelf())revealLamps(t);
  if(isTrace())opacity(trace,span(t,3.38,4.18));
  dress(t,split);
}

let elapsed=0,lastTick=0,arrivals=[],arrivalTime=0;
function settleBirds(t){
  for(const p of arrivals)circleAvatar(t,p);
  if(t>=landingEnd)arrivals=[];
}
function syncPlate(){
  if(!['plate','reading','lamps','trace'].includes(phase))return;
  cancelAnimationFrame(raf);raf=lastTick=0;
  const viewing=study&&isDream();
  if(document.hidden||(viewing?study.paused:reduce.matches)){
    settleBirds(landingEnd);
    // 切换系统偏好时撤走正在翼上的光，保留月相、当前星位和下一拍的起点。
    if(reduce.matches&&!document.hidden)livingPlate(elapsed,phase==='plate'?1:paperSky);
    return;
  }
  function tick(now){
    if(!lastTick)lastTick=now;
    const reading=phase!=='plate';
    const plate=activeOrbit();
    if(now-lastTick>=(arrivals.length||(!reading&&night.hidden)?16:32)){
      const dt=(now-lastTick)/1000;
      elapsed=plate?plate.advance(elapsed,Math.min(.15,dt)*(viewing?study.speed:1)):elapsed+dt;
      lastTick=now;
      if(arrivals.length)settleBirds(arrivalTime+=dt);
      wind(elapsed,reading?paperAxis:1);livingPlate(elapsed,reading?paperSky:1);
    }
    raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);
}
function finish(plateTime){
  cancelAnimationFrame(raf);raf=0;
  const end=hasReader()?readerEnd:ordinaryEnd;
  const plate=activeOrbit();
  elapsed=reduce.matches?3.78:plateTime??(plate&&hasReader()?plate.advance(0,end):end);
  paint(end,elapsed);
  phase=chosen===0?'reading':isShelf()?'lamps':isTrace()?'trace':'plate';
  folio.inert=lamps.inert=trace.inert=false;
  $('.awaiting').hidden=!waiting();
  if(phase==='reading')queueFolio();
  if(phase==='lamps'&&!plain&&lampRows.length)kindle();
  moths.forEach(m=>m.g.remove());moths=[];
  arrivals=scene.pair;couriers.replaceChildren();
  arrivalTime=end;scene=null;syncPlate();
  if(isDream()){
    dreams.hidden=false;showMap();
    if(study){
      study.connect({sync:syncPlate,seek(t){
        elapsed=t;lastTick=0;mapAt=litAt=-Infinity;
        wind(t);livingPlate(t,1);
      }});
      wind(elapsed);livingPlate(elapsed,1);
    }
  }
  readyPage();
}
function advance(now){
  const wall=(now-started)/1000,plate=activeOrbit();
  const orbitTime=plate?plate.advance(0,wall):wall;
  // 六册按初版的实秒分翼。星轮在纸背独立走，正文接手时沿用这一帧的进度。
  const reader=hasReader();
  let t=reader?wall:orbitTime;
  let done=t>=(reader?readerEnd:ordinaryEnd);
  if(series()==='sealed'&&plate){
    const after=wall-plate.firstRoundTime;
    t=Math.min(wall,handoff+Math.max(0,after));
    if(!reader&&wall>=ordinaryEnd&&$('.awaiting').hidden)$('.awaiting').hidden=false;
    done=reader?t>=readerEnd:after>=0;
  }
  if(reduce.matches||done){finish(orbitTime);return}
  fly(now);paint(t,orbitTime);raf=requestAnimationFrame(advance);
}
function enter(){
  cancelAnimationFrame(frame);frame=0;clearTimeout(stampTimer);
  restoreTracks();
  delete document.body.dataset.moving;
  const it=items[chosen],name=entries[chosen][1];
  plateInk.clearMist();mapAt=-Infinity;
  phase='entering';page.getAnimations().forEach(a=>a.cancel());
  page.hidden=page.inert=false;$('.cover').inert=true;
  ring.style.clipPath='inset(1.6% 3.4% 1.6% 6.8%)';
  $('.english').textContent=entries[chosen][2].toUpperCase();$('.chinese').textContent=name;
  chapter.setAttribute('aria-label',name+' · 返回封面');
  $('.book').classList.add('inside');
  page.classList.toggle('dreaming',isDream());page.classList.remove('deep');
  page.classList.toggle('waiting',waiting());$('.awaiting').hidden=true;
  trace.hidden=!isTrace();trace.inert=true;
  if(isTrace())showTrace(currentTrace);
  clearDreamMotion();dreams.hidden=night.hidden=true;map.inert=false;
  lamps.hidden=!isShelf();lamps.inert=true;
  if(isShelf())openShelf();
  folio.hidden=chosen!==0;folio.inert=true;opacity(pages,0);opacity($('.tools'),0);
  if(chosen===0){
    positionPages();
    for(const r of records)if(r.el)r.el.scrollTop=scrolls.get(r.id)||0;
  }
  const direct=requested?.direct;
  if(!direct&&!reduce.matches&&!sheet)beginGlass(name,lastCut||cuts[0]);
  const labels=[it.b.querySelector('.en'),it.b.querySelector('.zh')];
  scene={parts:direct?[]:fragments(),
    labels:labels.map((el,i)=>titleStart(el,i?$('.chinese'):$('.english'))),
    strength:fading.map(el=>+getComputedStyle(el).opacity),
    pair:chosen===0?[-1,1].map(side=>{
      const p=chat.querySelector(side>0?'.right .portrait':'.turn:not(.right) .portrait');
      return p&&{...portraits.get(p),bird:moth(couriers,true)};
    }).filter(Boolean):[]};
  if(!direct)chapter.focus({preventScroll:true});
  plateInk.clearOrbit();
  bookRule.querySelector('.turning-page').getAnimations().forEach(a=>a.cancel());
  if(direct||reduce.matches){finish();return}
  turnLeaf(crest,1,850,1160);
  started=performance.now();paint(0);raf=requestAnimationFrame(advance);
}
// 书内页在纸心，封面两道弧略高。用同一张纸的坐标把翻起的书页送回原刻度。
let finishReturn;
function returnToMark(it,quick){
  const cover=$('.cover');
  const dream=it.b.dataset.series==='D';
  const duration=quick?260:dream?1080:it.small?1360:1120;
  const animations=[];
  function fade(el,a,b,delay,ms){
    animations.push(el.animate([{opacity:a},{opacity:b}],{duration:ms,delay,fill:'both',easing:'ease-in-out'}));
  }
  fade(page,1,0,0,quick?190:370);
  fade(cover,0,1,quick?0:70,quick?260:495);
  if(!quick){
    // 章名和书名在同一处换字。
    fade(chapter,1,0,0,145);
    fade(title,0,1,178,300);
  }
  const start=performance.now();
  let rafId=0,layer;
  function done(){
    if(finishReturn!==done)return;
    cancelAnimationFrame(rafId);
    page.hidden=true;
    layer?.remove();
    if(!quick)rest();
    nav.style.opacity=it.b.style.opacity='';
    for(const motion of animations)motion.cancel();
    cover.removeEventListener('pointerdown',done,true);
    cover.removeEventListener('click',done,true);
    finishReturn=null;
  }
  finishReturn=done;
  cover.addEventListener('pointerdown',done,true);
  cover.addEventListener('click',done,true);
  if(quick){animations[1].onfinish=done;return}

  document.body.dataset.moving='return';
  const sweep=returnSweep(it);
  // 大弧从章名下的小书起飞，小弧多绕一道。梦境直接摘下月轮里的一点蓝。
  const offset=coverLift+dialLift;
  const [x,y]=it.p;
  const from=[424/2,(dream?south:116)+offset];
  const stroke=dream?'C129 674 177 829 ':it.small?'C348 161 381 388 302 512 S155 645 ':
    'C'+[X+97,130]+' '+[x+(y<400?-77:42),y-79]+' ';
  layer=svg($('.book'),'svg',{class:'couriers',viewBox:'0 0 424 924','aria-hidden':'true'});
  layer.style.zIndex=5;
  const ink=svg(layer,'g',{transform:'translate(0 '+(-offset)+')'});
  const thread=svg(ink,'path',{d:'M'+from+stroke+it.p,fill:'none',stroke:'#0f42c3',
    'stroke-width':.58,'stroke-linecap':'round',pathLength:1,'stroke-dasharray':'.31 1.1'});
  const length=thread.getTotalLength();
  const marks=Array.from({length:Math.floor(length/11)},(_,i)=>{
    const s=(i+.5)*11,p=thread.getPointAtLength(s);
    const digit=svg(ink,'text',{x:p.x+(i%2?4:-4),y:p.y+2,fill:electric,'font-family':'monospace','font-size':6});
    digit.textContent=bitAt(i+Math.round(x));return digit;
  });
  const bird=moth(ink);
  const seal=svg(ink,'circle',{cx:x,cy:y,fill:'none',stroke:electric,'stroke-width':.63});
  const {d,angle}=it;
  const rim=svg(ink,'path',{d:arc(d.c,d.r,Math.max(d.lo,angle-14),Math.min(d.hi,angle+14)),
    fill:'none',stroke:electric,'stroke-width':1.15,pathLength:1,'stroke-dasharray':'.36 2'});
  turnLeaf(ornaments[0],-1,590,210);
  function tick(now){
    const t=clamp((now-start)/duration);
    if(t>=1){done();return}
    sweep(t,now);
    // 反复切换封面 inert 时，给 nav 单独挂淡入动画会让 Chromium 在第二次归星后仍把八册判为禁用。
    // 题签跟着飞蝶显影，刚读过的一册晚半拍落印。
    opacity(nav,span(t,.38,.62));
    opacity(it.b,span(t,.68,.9));
    const u=span(t,.04,.8),s=length*u;
    const p=thread.getPointAtLength(s),a=thread.getPointAtLength(Math.max(0,s-2)),b=thread.getPointAtLength(s+2);
    const angle=Math.atan2(b.y-a.y,b.x-a.x)/rad+90;
    const flap=.22+.78*Math.abs(Math.cos(t*duration*.013));
    const fold=span(t,.63,.82);
    butterflyPose(bird,p.x,p.y,angle,1.04-.92*fold,flap);
    alpha(bird.g,span(t,0,.14)*(1-fold));
    thread.setAttribute('stroke-dashoffset',.31-u);
    alpha(thread,.62*span(t,.04,.25)*(1-span(t,.6,.83)));
    marks.forEach((el,i)=>{
      const gap=s-(i+.5)*11;
      alpha(el,.57*span(gap,0,13)*(1-span(gap,18,84))*(1-fold));
    });
    const press=span(t,.65,1);
    seal.setAttribute('r',3+10*press);
    alpha(seal,.93*Math.sin(PI*press));
    rim.setAttribute('stroke-dashoffset',.36-1.36*press);
    alpha(rim,.86*Math.sin(PI*press));
    rafId=requestAnimationFrame(tick);
  }
  tick(start);
}
function back(){
  if(busy)return;
  finishReturn?.();
  if(cancelNeedle())return;
  document.activeElement?.blur();
  if(phase==='cover'){if(loading)cancelLoad();else leaveBook();return}
  if(!leaf.hidden){closeLeaf();return}
  if(pencil){say('校字还在纸上，请点「记下」或「取消」。');return}
  if(!echoSheet.hidden){hideEchoes();return}
  if(phase==='plate'&&isDream()&&!night.hidden){closeNight();return}
  if(phase==='lamps'&&lit>=0){lightLamp(-1);return}
  returnToCover(!reduce.matches&&!document.hidden);
}
function returnToCover(returning){
  if(isDream())study?.disconnect();
  invalidate();
  $('.light-new').hidden=true;
  if(isTrace()){
    if(roll.contains(document.activeElement))document.activeElement.blur();
    if(currentTrace)currentTrace.top=roll.scrollTop;
  }
  if(isShelf())places.set(entries[chosen][0],{top:lamps.scrollTop,id:lampRows[selected]?.note.id});
  if(chosen===0)for(const r of records)if(r.el)scrolls.set(r.id,r.el.scrollTop);
  cancelAnimationFrame(raf);raf=0;
  if(scene)arrivals=scene.pair;
  settleBirds(landingEnd);
  couriers.replaceChildren();scene=null;
  const quick=phase==='entering'&&performance.now()-started<ordinaryEnd*1000;
  phase='cover';$('.cover').inert=false;
  $('.book').classList.remove('inside');
  title.style.transform=foot.style.transform='';
  ornaments.forEach((el,i)=>pose(el,'translate(221 '+ruleY[i]+')'));
  pose(axis,'translate('+pivot.join(' ')+')');pose(little,'translate(386 755)');
  for(const d of dials){d.group.removeAttribute('transform');d.group.style.opacity=''}
  ring.style.clipPath='';
  for(const el of [title,foot,...ornaments,canvas,fan,...fading])el.style.opacity='';
  for(const it of items){it.b.style.opacity=it.marker.style.opacity=it.label.style.translate=''}
  for(const el of items[chosen].label.children)el.style.transform=el.style.transformOrigin=el.style.opacity='';
  page.inert=true;
  page.hidden=!returning;items[chosen].b.focus({preventScroll:true});
  // 只有编年从指南针收向蝶心的那一拍接回开卷。其余册保留刻度位置和两次点按。
  if(chosen!==0){
    const it=items[chosen];
    parked=it;chosen=-1;
    for(const item of items)item.b.setAttribute('aria-pressed','false');
    rest();syncInk();
    if(returning)returnToMark(it,quick);
    return;
  }
  unfold(.18,returning&&!quick?items[0]:null);syncInk();
  if(returning){
    const retreat=page.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-out'});
    retreat.onfinish=()=>{if(phase==='cover')page.hidden=true};
    instrument.animate([{opacity:0},{opacity:1}],{duration:390,easing:'ease-in-out'});
  }
}
items.forEach(({b},i)=>b.onclick=()=>{
  if(phase!=='cover')return;
  if(i===chosen)load(i);else {cancelLoad();choose(i)}
});
chapter.onclick=back;
function syncPassage(){
  if(document.hidden||reduce.matches){finishReturn?.();plateInk.clearMist();clearDreamMotion()}
  if((document.hidden||reduce.matches)&&!lamps.hidden){
    lamps.getAnimations({subtree:true}).forEach(a=>a.cancel());
    $('.departing')?.remove();
  }
  if(phase==='entering'&&(document.hidden||reduce.matches))finish();
  else syncPlate();
}
document.addEventListener('visibilitychange',syncPassage);
reduce.addEventListener('change',syncPassage);
document.addEventListener('keydown',e=>{
  if(e.target.isContentEditable||e.target.matches?.('input,textarea')){
    if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.target.blur()}
    return;
  }
  if(e.key==='Escape'){e.preventDefault();back();return}
  if(phase==='plate'&&isDream()&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();turnNight(e.key==='ArrowRight'?1:-1);return;
  }
  if(phase==='lamps'&&lit>=0&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();turnLamp(e.key==='ArrowRight'?1:-1);return;
  }
  if(phase==='reading'&&leaf.hidden&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();turnPage(e.key==='ArrowRight'?1:-1);
  }
});
let finger=null,swiped=false;
function turnLamp(delta){
  const next=lit+delta;
  if(lit>=0&&next>=0&&next<lampRows.length){turnLeaf(bookRule,Math.sign(delta),620);lightLamp(next)}
}
// 极快的横滑在最后一次移动才取得捕获，松手后仍可能合成一次对原题签的点击。
page.addEventListener('click',e=>{
  if(swiped&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
},true);
// 旁听纸面上的移动，点星、横滑换夜和正文滚动继续由原来的控件处理。
function brushMist(e){
  if(!e.isPrimary||reduce.matches||phase==='cover'||!night.hidden||!leaf.hidden)return;
  const rect=plateInk.sky.canvas.getBoundingClientRect();
  const x=(e.clientX-rect.left)*424/rect.width-X;
  const y=(e.clientY-rect.top)*924/rect.height-south;
  if(Math.abs(y)<105&&Math.abs(x)<196)moveMist(x,y);
  else releaseMist();
}
for(const type of ['pointerdown','pointermove'])page.addEventListener(type,brushMist,{passive:true});
for(const type of ['pointerleave','pointercancel','pointerup'])page.addEventListener(type,releaseMist,{passive:true});
page.addEventListener('pointerdown',e=>{
  if(e.isPrimary)swiped=false;
  if(!e.isPrimary||!leaf.hidden||pencil||!echoSheet.hidden||e.target.closest('.stain-notes'))return;
  if(e.target.closest('.thread-input,.inscription:focus,.lamp-field:focus'))return;
  // 短篇上下会露出相邻题签。轻点仍交给题签，横滑达到阈值后才接管整页。
  const shelfSwipe=phase==='lamps'&&lit>=0&&lamps.contains(e.target);
  const dreamSwipe=phase==='plate'&&isDream()&&dreams.contains(e.target);
  if(!shelfSwipe&&!dreamSwipe&&(phase!=='reading'||e.target.closest('button')))return;
  finger={x:e.clientX,y:e.clientY,id:e.pointerId,drag:false};
});
window.addEventListener('pointermove',e=>{
  if(!finger||e.pointerId!==finger.id)return;
  const dx=e.clientX-finger.x,dy=e.clientY-finger.y;
  if(!finger.drag){
    if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.45)return;
    finger.drag=swiped=true;page.setPointerCapture(e.pointerId);
    if(phase==='reading')finger.offset=chat.getBoundingClientRect().left-pages.getBoundingClientRect().left;
  }
  if(phase!=='reading')return;
  const edge=dx>0?index===0:index===records.length-1;
  const limit=pages.clientWidth;
  if(!reduce.matches)positionPages(Math.max(-limit,Math.min(limit,finger.offset+(edge?dx*.16:dx))));
});
window.addEventListener('pointercancel',()=>{
  if(finger?.drag&&phase==='reading')positionPages(0,true);
  finger=null;
});
window.addEventListener('pointerup',e=>{
  if(!finger||e.pointerId!==finger.id)return;
  const dx=e.clientX-finger.x,dy=e.clientY-finger.y,drag=finger.drag;finger=null;
  if(!drag||!leaf.hidden)return;
  const turn=Math.abs(dx)>Math.max(42,(phase==='reading'?pages:page).clientWidth*.15)&&Math.abs(dx)>Math.abs(dy)*1.35;
  if(phase==='plate'&&isDream()&&turn)turnNight(-Math.sign(dx));
  else if(phase==='lamps'&&turn)turnLamp(-Math.sign(dx));
  else if(phase==='reading')turnPage(turn?-Math.sign(dx):0);
});
const fields=$('.fields'),submit=$('.choices [type=submit]'),notice=$('.notice'),newLamp=$('.light-new');
function bindKeywordInput(input, append, suggest) {
  const delimiter = /[,，、\s]+/u;
  let composing = false;
  function accept(text, finish) {
    const parts = text.split(delimiter);
    const tail = finish ? '' : parts.pop();
    if (tail !== input.value) input.value = tail;
    const batch = [...new Set(parts.filter(Boolean))];
    if (batch.length) append(batch);
    return suggest();
  }
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => {
    composing = false;
    return accept(input.value, false);
  });
  input.addEventListener('input', e => {
    if (!composing && !e?.isComposing) return accept(input.value, e?.inputType === 'insertFromPaste');
  });
  // 单行输入框会吃掉剪贴板里的换行，先取原文，并保留选区外的文字。
  input.addEventListener('paste', e => {
    const text = e.clipboardData?.getData('text/plain');
    if (composing || !text || !delimiter.test(text)) return;
    e.preventDefault();
    const {value, selectionStart, selectionEnd} = input;
    accept(value.slice(0, selectionStart) + text + value.slice(selectionEnd), true);
  });
  return () => accept(input.value, true);
}
const book=createBook();
const cancelNeedle=bindNeedles(cancelLoad);
// Android 给键盘让出高度时，保留原纸宽和字号，只收短可滚动的正文。
let paperWidth=0,viewportWidth=0;
function fitPaper(){
  const paper=$('main'),editing=document.activeElement?.matches('input,textarea,[contenteditable="plaintext-only"]');
  if(viewportWidth!==innerWidth||(!editing&&!document.body.classList.contains('typing'))){
    document.body.classList.remove('typing');
    viewportWidth=innerWidth;paperWidth=paper.getBoundingClientRect().width;
    paper.style.setProperty('--paper-width',paperWidth+'px');
  }
  const short=innerHeight+1<paperWidth*231/106;
  document.body.classList.toggle('typing',short);
}
function fitFolio(){
  const viewport=window.visualViewport;
  const limit=viewport?viewport.offsetTop+viewport.height:innerHeight;
  const cut=Math.max(0,folio.getBoundingClientRect().bottom-Math.min(innerHeight,limit));
  folio.style.setProperty('--covered',cut+'px');
  folio.classList.toggle('short',cut>20);
  const active=document.activeElement,range=getSelection();
  if(!folio.contains(active)||!active.isContentEditable||!range?.isCollapsed||!range.rangeCount)return;
  const box=active.closest('.dialogue,.echo-roll');
  const caret=range.getRangeAt(0).getBoundingClientRect();
  if(!box||!caret.height)return;
  const r=box.getBoundingClientRect();
  if(caret.bottom>r.bottom-24)box.scrollTop+=caret.bottom-r.bottom+24;
  else if(caret.top<r.top+20)box.scrollTop+=caret.top-r.top-20;
}
let keyboardFrame;
function queueFolio(){
  if(folio.hidden)return;
  cancelAnimationFrame(keyboardFrame);keyboardFrame=requestAnimationFrame(fitFolio);
}
fitPaper();window.addEventListener('resize',fitPaper);
window.addEventListener('resize',queueFolio);
window.visualViewport?.addEventListener('resize',queueFolio);
window.addEventListener('pagehide',()=>window.visualViewport?.removeEventListener('resize',queueFolio),{once:true});
folio.addEventListener('focusin',queueFolio);
folio.addEventListener('input',queueFolio);
let busy=false,loading=false,ticket=0,deferred=false,requested=null,noticeTimer,saveLeaf=null;
const drafts=new Map();
let noticeAnchor;
function placeNotice(anchor){
  noticeAnchor=anchor;
  const paper=$('main').getBoundingClientRect(),r=anchor?.getBoundingClientRect();
  const h=Math.min(paper.height,innerHeight-paper.top),edge=paper.width*.04;
  notice.style.maxHeight=Math.max(0,h-2*edge)+'px';
  const w=notice.offsetWidth,n=notice.offsetHeight;
  const near=r?.width&&r.bottom>paper.top&&r.top<paper.top+h;
  const x=near?(r.left+r.right-w)/2-paper.left:(paper.width-w)/2;
  const up=near&&r.top-paper.top>n+2*edge;
  const y=!near||r.height>h*.6?(h-n)/2:(up?r.top-n-edge:r.bottom+edge)-paper.top;
  notice.style.left=Math.max(edge,Math.min(x,paper.width-edge-w))+'px';
  notice.style.top=Math.max(edge,Math.min(y,h-edge-n))+'px';
  notice.style.setProperty('--rise',up?'1.5cqw':'-1.5cqw');
}
window.addEventListener('resize',()=>{if(!notice.hidden)placeNotice(noticeAnchor)});
function say(message,anchor=phase==='cover'?items[chosen]?.b:$('.chapter .chinese')){
  if(failures.length)return;
  clearTimeout(noticeTimer);notice.textContent=message;notice.hidden=false;
  placeNotice(anchor);
  noticeTimer=setTimeout(()=>notice.hidden=true,3800);
}
function report(){
  clearTimeout(noticeTimer);notice.replaceChildren();notice.hidden=!failures.length;
  if(!failures.length){refresh();return}
  const f=failures[0];
  add(notice,'div','',f.message);
  const copy=add(notice,'textarea','');copy.readOnly=true;copy.value=f.value;
  add(notice,'button','','收起这份修改').onclick=()=>{failures.shift();report()};
  add(notice,'button','','重试').onclick=()=>{failures.shift();f.retry();report()};
  placeNotice(f.anchor);
}
function leaveBook(){
  if(pending)return say('正在记下这一笔，请稍候。',$('.shut'));
  if(failures.length)return report();
  replay.click();
}
$('.shut').onclick=()=>{if(phase==='cover')leaveBook()};
replay.addEventListener('click',cancelLoad);
function invalidate(){ticket++;deferred=loading=false;requested=null}
function cancelLoad(){if(phase==='cover')invalidate()}
function locked(){
  return phase==='entering'||!leaf.hidden||pencil||busy||pending||failures.length||
    document.activeElement?.matches('[contenteditable="plaintext-only"],input,textarea')||finger;
}
let pendingJump;
function resume(){if(deferred||pendingJump)setTimeout(refresh,0)}
document.addEventListener('focusout',resume);
window.addEventListener('pointerup',resume);
window.addEventListener('pointercancel',resume);

function setRecords(rows,id){
  const key=id||records[index]?.id;
  if(phase==='reading')records.forEach(dropPage);
  pages.replaceChildren();
  records=rows;
  index=Math.max(0,rows.findIndex(r=>r.id===key));
  footTools();
  if(!rows.length)chat=add(pages,'div','blank','还没有编年。');
  positionPages();
}
function setNights(rows,id){
  const key=id||nights[nightIndex]?.id;
  if(!night.hidden&&memories[nightIndex])memories[nightIndex].top=night.scrollTop;
  const places=new Map(nights.map((n,i)=>[n.id,memories[i]]));
  nights=rows;nightIndex=Math.max(0,rows.findIndex(d=>d.id===key));
  memories=rows.map(d=>{
    const words=String(d.anchors).split(/[,，]/).map(s=>s.trim()).filter(Boolean).slice(0,3);
    const m=places.get(d.id);
    return {words,pick:Math.max(0,words.indexOf(m?.words[m.pick])),top:m?.top||0};
  });
  stars=[];
}
function replaceShelf(rows){
  const key=series(),id=lampRows[lit]?.note.id,top=lamps.scrollTop;
  const anchor=lit>=0?lampRows[lit]:lampRows.find(r=>r.row.offsetTop+r.row.offsetHeight>top);
  const offset=anchor?top-anchor.row.offsetTop:0;
  places.set(key,{id:lampRows[selected]?.note.id,top:lit<0?top:catalogTop});
  shelves[key]=rows;lit=-1;openShelf();
  const next=rows.findIndex(r=>r.id===id);
  if(next>=0){
    catalogTop=lamps.scrollTop;lit=next;
    if(!plain){previewLamp(lit);placeBeacon()}
    markLamp(lit,true);
  }
  const same=anchor&&lampRows.find(r=>r.note.id===anchor.note.id);
  if(same)lamps.scrollTop=same.row.offsetTop+offset;
  chapter.setAttribute('aria-label',entries[chosen][1]+(lit<0?' · 返回封面':' · 返回目录'));
}
function waitingText(title,hint,retry){
  const el=$('.awaiting'),lock=el.querySelector('svg');
  el.replaceChildren(lock,title);lock.style.display=series()==='sealed'?'':'none';
  add(el,'small','',hint);
  if(retry)add(el,'button','','再试一次').onclick=retry;
}
async function load(i,target){
  const seq=++ticket,key=entries[i][0];loading=true;
  try{
    const rows=await book.read(key);
    if(seq!==ticket||chosen!==i||phase!=='cover')return;
    requested=target;lit=-1;
    if(key==='M')setRecords(rows,target?.id);
    else if(key==='D'){setNights(rows,target?.id);waitingText('还没有梦境。','')}
    else if(key==='T')bindTrace(rows);
    else shelves[key]=rows;
    if(key==='sealed')waitingText('等待开启','还没有答卷。');
    loading=false;enter();
  }catch(e){if(seq===ticket){loading=false;say(e.message)}}
}
function readyPage(){
  newLamp.hidden=series()!=='H';
  if(requested?.id){
    if(series()==='D'){
      if(nights[nightIndex]?.id===requested.id)readNight();
      else if(requested.direct)say('这场梦已不在书里了。');
    }
    else if(isShelf()){
      const i=lampRows.findIndex(({note:n})=>n.id===requested.id&&(!requested.page||n.page===requested.page));
      if(i>=0)lightLamp(i,requested.direct);
      else if(requested.direct)say('这条记忆已不在书里了。');
    }
  }
  requested=null;resume();
}
function jump(target){
  const i=entries.findIndex(([k])=>k===target?.series);
  if(i<0)return;
  if(target.fromNotice){
    pendingJump=null;
    document.activeElement?.blur();
    if(locked()){
      pendingJump=target;
      if(pencil||!leaf.hidden)say('收好手上这一页，就翻到提醒里的那一页。');
      return;
    }
    cancelNeedle();
    if(phase!=='cover'){
      hideEchoes();
      returnToCover(false);
    }
  }
  if(phase!=='cover')return;
  finishReturn?.();finishOpening();chosen=i;rest();load(i,target);
}
async function refresh(){
  if(pendingJump&&!locked()){jump(pendingJump);return}
  if(phase==='cover'){if(loading)deferred=true;return}
  if(series()==='sealed')return;
  if(locked()){deferred=true;return}
  deferred=false;
  const key=series(),seq=++ticket;
  try{
    const rows=await book.read(key);
    if(seq!==ticket||key!==series()||phase==='cover')return;
    if(locked()){deferred=true;return}
    // 内容没变就留下原来的滚动节点、选区和动画。
    const current=key==='M'?records:key==='D'?nights:key==='T'?traces:shelves[key];
    if(rows.length===current.length&&rows.every((row,i)=>sameRow(row,current[i])))return;
    if(key==='M'){
      const place=readingPlace();
      settleBirds(landingEnd);setRecords(rows);restorePlace(place);
      if(!echoSheet.hidden){
        if(String(records[index]?.id)===echoSheet.dataset.page)showEchoes(true);
        else hideEchoes();
      }
    }
    else if(key==='D'){
      const reading=!night.hidden,id=nights[nightIndex]?.id;
      setNights(rows);
      dreams.hidden=!rows.length;$('.awaiting').hidden=!!rows.length;
      page.classList.toggle('dreaming',!!rows.length);
      page.classList.toggle('waiting',!rows.length);
      if(reading&&nights[nightIndex]?.id===id)drawNight(0);
      else{
        night.hidden=true;map.inert=false;page.classList.remove('deep');
        if(rows.length)showMap();
      }
    }else if(key==='T'){bindTrace(rows);showTrace(currentTrace)}
    else replaceShelf(rows);
  }catch(e){say(e.message)}
}
function sameRow(row,old){
  return Object.keys(row).every(k=>{
    if(k==='items'||k==='echoes'||k==='stains')return row[k].length===old[k].length&&row[k].every((item,i)=>sameRow(item,old[k][i]));
    if ((k==='words'||k==='paragraphIds') && Array.isArray(row[k])) {
      return Array.isArray(old[k]) && row[k].length===old[k].length && row[k].every((v,i)=>v===old[k][i]);
    }
    return row[k]===old[k];
  });
}
function closeLeaf(saved=false){
  if(busy)return;
  if(leaf.dataset.tool==='mirror'&&!saved){
    tool('catalog',returnFocus);
    fields.querySelector('[data-tool=mirror]')?.focus({preventScroll:true});
    return;
  }
  if(leaf.draftKey){
    if(saved)drafts.delete(leaf.draftKey);
    else if(leaf.dirty)drafts.set(leaf.draftKey,{base:leaf.base,values:values()});
  }
  leaf.hidden=true;folio.inert=lamps.inert=false;fields.replaceChildren();
  chapter.setAttribute('aria-label',entries[chosen][1]+' · 返回封面');
  returnFocus?.focus({preventScroll:true});resume();
}
function values(){return Object.fromEntries([...fields.querySelectorAll('textarea')].map(el=>[el.name,el.value]))}
function edit(key,label,value,rows){
  const box=add(add(fields,'label','',label),'textarea','');
  box.name=key;box.rows=rows;box.value=value||'';
}
function tool(action,button){
  const record=records[index],adding=action==='lamp';
  returnFocus=button;leaf.dataset.tool=action;
  leaf.style.setProperty('--rise',action==='catalog'?'-2cqw':'2cqw');
  if(!failures.length)notice.hidden=true;
  folio.inert=lamps.inert=true;leaf.hidden=false;chapter.setAttribute('aria-label','返回阅读');
  $('#leafName').textContent=({lamp:'点灯',catalog:'编年'})[action]||action;
  const hint=$('.leaf small');hint.textContent='';
  fields.replaceChildren();submit.hidden=action==='catalog';submit.disabled=false;
  leaf.dirty=false;leaf.draftKey=adding?'lamp':null;
  const draft=drafts.get(leaf.draftKey);leaf.base=draft?.base||record;
  if(action==='catalog'){
    for(const [i,r] of records.entries()){
      const b=add(fields,'button','catalog',r.title||r.code);b.type='button';
      add(b,'small','',r.code).append(document.createElement('i'),printedDate(r.timestamp));
      if(i===index){
        b.setAttribute('aria-current','page');
        const mirror=add(fields,'button','catalog-mirror','mirror　·　入镜');
        mirror.type='button';mirror.dataset.tool='mirror';
        mirror.onclick=()=>tool('mirror',button);
      }
      b.onclick=()=>{closeLeaf();turnPage(i-index);chat.focus({preventScroll:true})};
    }
  }else if(action==='mirror'){
    hint.textContent='入镜预览 · 仅展示将带入的对话，不创建会话';
    submit.hidden=true;
    for(const t of book.dialogue(record).turns){
      const line=add(fields,'p','',t.name?t.name+'\n'+t.line:t.line);
      line.style.whiteSpace='pre-wrap';
    }
  }else{
    if(book.temporary)hint.textContent='示例 · 刷新后恢复初始内容';
    leaf.base=draft?.base||{id:book.newId(),time:book.today()};
    const data=draft?.values||leaf.base;
    edit('title','题名',data.title,1);
    edit('time','日期',printedDate(data.time),1);
    edit('archive','原文',data.archive,12);
    submit.textContent='点亮';
    saveLeaf=async()=>{
      const v=values();
      v.time=storedDate(v.time,leaf.base.time);
      if(!v.title.trim()&&!v.archive.trim())throw Error('先写下题名或正文。');
      const id=await book.create(leaf.base.id,v.title.trim(),v.time.trim(),v.archive);
      const rows=await book.read('H');replaceShelf(rows);
      lightLamp(rows.findIndex(r=>r.id===id));
    };
  }
  leaf.scrollTop=fields.scrollTop=0;
  const current=fields.querySelector('[aria-current]');
  if(current)fields.scrollTop=current.offsetTop-fields.clientHeight/3;
  $('.choices button').focus({preventScroll:true});
}
newLamp.onclick=()=>tool('lamp',newLamp);
tools.addEventListener('click',e=>{
  const action=e.target.closest('button')?.dataset.tool;
  if(busy)return;
  if(action==='remember')beginPencil();
  else if(action==='cancel')endPencil();
  else if(action==='save')savePencil();
  else if(action==='return')hideEchoes();
  else if(action==='echoes'){
    if(records[index].echoError)refresh();
    else showEchoes();
  }
});
$('.choices button').onclick=()=>closeLeaf();
fields.oninput=()=>{leaf.dirty=true};
$('.leaf form').onsubmit=async e=>{
  e.preventDefault();if(busy||submit.hidden)return;
  busy=true;leaf.inert=true;
  try{
    await saveLeaf();busy=false;leaf.inert=false;closeLeaf(true);refresh();
  }catch(e){busy=false;leaf.inert=false;$('.leaf small').textContent=e.message}
};
plateInk.prepare();
if(study){
  study.open=()=>jump({series:'D',direct:true,fromNotice:true});
  jump({series:'D',direct:true});
}else if(book.request)jump(book.request);

})();

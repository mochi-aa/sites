'use strict';

// 手机八章首次显影时制版。样书和真实书共用时钟，只有梦境传入当夜的锚星。
function createBookOrbit({
  screen,bookRule,X,Y,south,wingRadius,cycle,firstRay,paths,wingLag,raySpeed,wingMask,
  wheels,tooth,gear,orbit,glint,arcLight,star,electric,mod,bell,gate,starDigits,bitAt,
  lunarOrbit,paintWing,wingLight,moonMist,dreamSky,study
}){
const leaf=bookRule.querySelector(".turning-page");
let wings,stars=[];
// 晕色止于翅膜。细线沿印版的主脉走，在末端接切线，穿出纸上的墨迹。
const cutAt=.08;
const silkLines=(()=>{
  const lines=[];
  function add(f,begin,length,at,reach,width,power,wake){
    const curve=new Path2D(),end=at(1),prev=at(.99);
    const heading=Math.atan2(end[1]-prev[1],end[0]-prev[0]);
    const tx=Math.cos(heading),ty=Math.sin(heading);
    const sample=d=>d<=length?at(d/length):[end[0]+(d-length)*tx,end[1]+(d-length)*ty];
    const size=length+reach;
    curve.moveTo(...at(0));
    for(let i=1;i<=36;i++)curve.lineTo(...at(i/36));
    if(reach)curve.lineTo(...sample(size));
    lines.push({curve,f,begin,length,size,width,power,wake,sample});
  }
  // 横切线从蝶身出发，依次穿过翅缝、星弧交点与原版横线的两端。
  add(-1,cutAt,160,t=>[2+158*t,0],26,.89,1,125);
  for(const [f,i,reach,width,power,wake] of [
    [0,0,17,.35,.74,70],[0,2,32,.41,.88,80],[0,4,27,.29,.64,56],
    [1,1,33,.31,.71,61],[1,4,55,.84,1,126],[1,6,16,.26,.61,46]
  ]){
    const p=paths.find(p=>!p.branch&&p.f===f&&p.i===i);
    add(f,p.begin,p.duration*raySpeed,p.at,reach,width,power,wake)
  }
  return lines
})();
// 沿印版的脉隙分叉。每格的两端落在相邻主脉上，细脉从中室伸出，隔几格才闭合。
const lace=ribs.map((_,f)=>{
  const net=new Path2D(),tips=new Path2D();
  const point=(i,t)=>vein(f,Math.floor(i),i%1,t);
  const curve=(ink,p,m,q)=>{
    ink.moveTo(...p);ink.quadraticCurveTo(...m,...q)
  };
  // 每行依次给出根、岔点、两侧落点。前翅的室长一些，后翅随尾突收窄。
  const bays=f?[
    [.45,.66,.83,.76],[.34,.53,.64,.8],[.56,.68,.91,.82],
    [.39,.58,.74,.61],[.46,.62,.77,.91],[.31,.5,.65,.74],[.51,.66,.87,.81]
  ]:[
    [.42,.62,.83,.76],[.56,.71,.92,.84],[.36,.52,.66,.73],
    [.44,.63,.88,.79],[.32,.51,.69,.77],[.55,.68,.87,.94]
  ];
  bays.forEach(([root,fork,lo,hi],i)=>{
    const v=i+((i+f)%2 ? .61 : .39),u=i+1;
    const stem=point((i+f)%2?u:i,root-.064),joint=point(v,fork);
    const left=point(i,lo),right=point(u,hi);
    curve(net,stem,point(v,(root+fork)/2-.025),joint);
    curve(net,joint,point(v-.08,(fork+lo)/2+.024),left);
    curve(net,joint,point(v+.09,(fork+hi)/2-.017),right);
    if((i+f)%3===1)return;
    // 先用一条更细的横脉接到岔点，留空相邻的长室。
    const cross=point((i+f)%2?i:u,root+.032);
    curve(tips,cross,point(i+.48,root+.07),joint);
    const knot=point(i+.52,(lo+hi)/2+.023);
    curve(tips,lo<hi?left:right,point(i+(lo<hi ? .27 : .75),Math.min(lo,hi)+.06),knot);
    curve(tips,knot,point(v,.92),point(i+(lo<hi ? .68 : .31),.97));
    if(i%2===0)curve(tips,knot,point(i+(lo<hi ? .76 : .21),Math.max(lo,hi)+.01),lo<hi?right:left);
  });
  return {net,tips}
});
function laceLight(g,clock,turn,linger){
  g.save();g.clip(wingMask);
  for(const [f,{net,tips}] of lace.entries()){
    const head=(clock-wingLag(f,turn)-.145)*raySpeed;
    if(head<18)continue;
    // 同一片波前拂过岔点。近蝶心透一点纸白，外缘只剩蓝墨。
    const wash=g.createRadialGradient(0,0,0,0,0,220);
    for(let i=0;i<=22;i++){
      const d=i*10,k=span(d,48,104);
      const tail=Math.max(.62*linger,span(d,head-99,head-30));
      const a=tail*(1-span(d,head-4,head+14))*span(d,21,43);
      wash.addColorStop(i/22,'rgba('+Math.round(183-181*k)+','+Math.round(225-180*k)+',255,'+a+')')
    }
    g.strokeStyle=wash;
    g.lineWidth=.36;g.globalAlpha=.93;g.stroke(net);
    g.lineWidth=.27;g.globalAlpha=.78;g.stroke(tips);
  }
  g.restore()
}

function silkLight(g,clock,turn,linger){
  laceLight(g,clock,turn,linger);
  g.save();g.lineCap='round';g.lineJoin='round';
  for(const {curve,f,begin,length,size,width,power,wake,sample} of silkLines){
    const age=clock-begin-(f<0?0:wingLag(f,turn));
    const head=age*raySpeed;
    const sweep=1-span(head,size,size+wake*.79);
    if(head<=0||f<0&&!sweep)continue;
    // 留在翼内的脉络陪星座起笔，横光和翅尖外的切线仍跟着光头收走。
    const a=f<0?Math.max(0,head-wake):0,b=Math.min(size,head+5);
    if(b-a<.1)continue;
    const grad=g.createLinearGradient(...sample(a),...sample(b));
    const steps=f<0?9:18;
    for(let i=0;i<=steps;i++){
      const k=i/steps,d=mix(a,b,k),pt=sample(d);
      const paper=span(Math.hypot(...pt),18,f<0?53:76);
      const lift=span(d,size-Math.min(31,size*.39),size);
      const glow=f<0?0:.56*linger*(1-span(d,length-20,length));
      const trail=Math.max(glow,sweep*span(d,head-wake,head-wake*.22))*(1-span(d,head-6,head+5));
      const alpha=trail*span(d,0,6)*(1-.95*lift);
      const r=Math.round(mix(162,4,paper)),green=Math.round(mix(214,37,paper));
      grad.addColorStop(k,'rgba('+r+','+green+',247,'+alpha+')')
    }
    g.globalAlpha=power*span(head,0,10);
    g.lineWidth=width*(1-.29*span(head,size*.69,size+.1*wake));
    g.strokeStyle=grad;g.stroke(curve)
  }
  g.restore()
}

// 双月长雨同时离开翅缝。长短只决定落点，不随横光逐列起步。
const lunarThreads=(()=>{
  const r=random(714),cols=[];
  for(let x=21;x<167;x+=4.35+1.36*r()){
    for(const dir of [-1,1]){
      const high=dir<0;
      const fan=Math.max(bell(x-(high?50:41),23)*.82,bell(x-(high?91:81),28),bell(x-(high?136:123),25)*.81);
      const spanX=span(x,19,49)*(1-span(x,133,172));
      const seed=Math.floor(518*r()),height=r(),bias=r(),offset=r();
      const arc=(high?256:292)-.0036*(x-73)**2;
      const long=height>.82||fan>.8&&bias>.46;
      const reach=arc*(long ? .94+.06*bias:.42+.31*fan+.24*height);
      const weight=(.5+.5*bias)*(.49+.51*spanX);
      const drift=28+52*r(),gap=7.31+1.24*r();
      const bits=Array.from({length:46},()=>r());
      cols.push({x,dir,phase:r(),reach,fan,seed,offset,weight,long,drift,gap,bits});
    }
  }
  return cols
})();
function wingRain(g,{age,turn,full,speed}){
  const dt=age*speed-.6;
  if(!wings||dt<=0||age>=3.55)return;
  const travel=clamp(dt/1.6);
  const frontFade=1-span(travel,.82,1);
  const tipLight=gate(travel,0,.13,.80,1);
  const fade=span(dt,0,.17)*(1-span(age,2.76,3.55))*(full?1:.54);
  g.save();g.translate(X,Y);
  for(const col of lunarThreads){
    const {x,dir,phase,reach,fan,seed,offset,weight,long,drift,gap,bits}=col;
    if(!full&&!long&&seed%2)continue;
    const end=reach*(full?1:.84);
    const head=end*travel;
    const tail=dt-(1.34+.38*offset+.22*fan);
    const amplitude=fade*weight*(1-span(tail,.54,1.4));
    if(amplitude<.013)continue;
    const step=gap*1.023,shift=offset*step+dt*drift;
    const index=Math.floor(shift/step);
    const base=shift-index*step;
    // 闪光跟着同一个字漂移。两侧只亮一边，回拖时仍落在原字上。
    const sparkAt=.48+2.8*mod(phase+turn*.38,1);
    const sparkBit=mod(seed+turn*7,17)-3;
    const sparkSide=(seed+turn)%2?1:-1;
    const spark=bell(dt-sparkAt,.23);
    const horizon=1-span(x,142,171);
    for(let j=0,y=base;j<bits.length&&y<head;j++,y+=step){
      const n=j-index,grain=bits[mod(n,bits.length)];
      if(grain<.145)continue;
      const v=y/end;
      const clear=1-span(tail-.69*v,-.24,.55);
      const envelope=gate(y,3,17,end*(long ? .85:.73),end)*span(head-y,0,12);
      const ink=amplitude*envelope*clear*(.73+.27*horizon);
      const body=ink*(.11+.36*grain);
      if(body<.018)continue;
      const rim=span(Math.hypot(x,y),48,85);
      const flash=n===sparkBit?spark*ink*rim*span(head-y,22,46)*.66:0;
      const front=ink*rim*bell(head-y-13,long?19:15)*(long ? .36 : .18)*frontFade;
      const h=(8.35+1.04*grain+(long ? .5:0))*1.10,w=h*5/9;
      for(let side=-1;side<=1;side+=2){
        const left=side*x-w/2,top=dir*y-h/2,sx=10*bitAt(seed+turn*24+n+side*12);
        if(rim<1){
          g.globalAlpha=body*(1-rim)*.94;g.drawImage(lightDigits.canvas,sx,0,10,18,left,top,w,h)
        }
        if(rim>0){
          g.globalAlpha=clamp(body*rim+front+(side===sparkSide?flash:0));
          g.drawImage(starDigits.canvas,sx,0,10,18,left,top,w,h)
        }
      }
    }
    // 只给长束牵一截蓝线。列头抵达前收光，留下字间独立的闪烁。
    if(!long||!tipLight)continue;
    const a=.83*amplitude*tipLight;
    if(a<.025)continue;
    const from=Math.max(3,head-53);
    const dye=g.createLinearGradient(0,dir*from,0,dir*head);
    dye.addColorStop(0,'rgba(7,50,245,0)');
    dye.addColorStop(.78,'rgba(4,51,245,.66)');
    dye.addColorStop(1,'#083bfa');
    for(const side of [-1,1]){
      const at=side*(x+2.36);
      stroke(g,at,dir*from,at,dir*head,.63,a,dye);
      stroke(g,at,dir*Math.max(from,head-11),at,dir*head,.82,a*.65,'#0434df');
      glint(g,at,dir*head,1.07,a);
    }
  }
  g.restore()
}

// 裁到手机纸幅，保留原来大圆坐标系的圆心和半径。
const crownY=427,crownR=298,halfPlate=410;
const paper=surface(424,924,2);
paper.canvas.className="ecliptic";
screen.canvas.after(paper.canvas);
// 展台多印纸幅以外的部分。手机所见从同一张圆版裁出，双轮只画一次。
const stage=study?surface(2*halfPlate,2*halfPlate,2):paper;
const dx=study?halfPlate-X:0,dy=study?halfPlate-crownY:0;
const sapphire='#224aaa';
const tip=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
const meridianPoint=(r,degrees)=>tip(r,degrees*rad);
const startSpin=1.72,lockAt=4.39,shortLock=3.56;
function procession(t){
  // 开篇一左一右各占两拍，随后四个短轮。回到原点时，两个月轮也恰好归零。
  const s=Math.round(Math.max(0,t-firstRay)*1e9)/1e9;
  const slot=Math.floor(s/cycle),k=slot%(study?.continuous?4:8);
  const full=k<4;
  const start=full?slot-slot%2:slot;
  const turn=study?.continuous?start/2:Math.floor(slot/8)*6+(full?Math.floor(k/2):k-2);
  const age=Math.round((s-start*cycle)*1e9)/1e9,dir=turn%2?-1:1;
  const spin=full?(47*span(age,startSpin,lockAt-.1)+span(age,lockAt-.20,lockAt))/48
                 :span(age,startSpin,shortLock);
  const travel=full?12:6,stop=dir===1?travel:0;
  const teeth=travel*(dir===1?spin:1-spin);
  const sweepAngle=(spin-1)*120*wingRadius/edgeRadius;
  return {age,turn,dir,full,sweepAngle,spin:full?spin:0,teeth,stop,speed:1.17};
}

// 书脊和两轮读同一张时间表。跨过交接点的那一帧，把没走完的时间交给下一段。
const releaseAt=4.64,takeoff=5.20,flightLength=3.78;
// 飞蝶比转轮慢一拍。密匣等第一轮连星和末蝶的余迹都走完才收卷。
const rate=.72,gearRate=2*rate,flightRate=1.6*rate;
const firstRoundTime=firstRay+releaseAt/gearRate+(2*cycle-releaseAt)/flightRate;
// 映演台显示原速秒数。轮转、放蝶走不同的速度，定格和回拖都按这条分界换算。
function timing(t){
  const {age,dir,full,turn}=procession(t);
  const seconds=age=>Math.min(age,releaseAt)/gearRate+Math.max(0,age-releaseAt)/flightRate;
  return {dir,full,turn,age,seconds,begin:t-age,firstRay,cycle,
    time:seconds(age),duration:seconds(full?2*cycle:cycle)};
}
const halfFlight=takeoff+flightLength/2;
const orbitInk=t=>1-span(t,releaseAt,halfFlight);
const flightSweep=v=>360*v+9.2*Math.sin(4*PI*v);
// 领蝶飞到书脊时，纸页侧立。沿用开卷的折页曲线，换向时也用同一份进度。
// 读者翻页优先。同一次飞行余下的帧也让给手动翻页，避免纸页弹回半途。
let manualTurn=-1;
function syncLeaf(b){
  const t=(b.age-takeoff)*2/flightLength;
  if(b.full&&t>0&&t<1&&leaf.getAnimations().length)manualTurn=b.turn;
  if(!b.full||manualTurn===b.turn||t<=0||t>=1||reduce.matches){
    if(leaf.hasAttribute('d')){
      leaf.setAttribute('opacity','0');leaf.removeAttribute('d')
    }
    return
  }
  const frame=leafPose(t,-b.dir);
  leaf.setAttribute('d',frame.d);
  leaf.setAttribute('opacity',frame.opacity)
}

function advanceOrbit(t,dt){
  if(t<firstRay){
    if(t+dt<=firstRay)return t+dt;
    dt-=firstRay-t;t=firstRay;
  }
  while(dt>0){
    const {full,age}=procession(t);
    const flying=full&&age>=releaseAt;
    const velocity=flying?flightRate:gearRate;
    const edge=full?(flying?2*cycle:releaseAt):cycle;
    const left=(edge-age)/velocity;
    if(dt<left)return t+dt*velocity;
    dt-=left;t+=edge-age+1e-9;
  }
  return t
}
function rune(g,x,y,ang,h,n,alpha) {
  if(alpha<.018)return;
  g.save();g.translate(x,y);g.rotate(ang);g.globalAlpha=clamp(alpha);
  g.drawImage(starDigits.canvas,10*bitAt(n),0,10,18,-h*.2778,-h*.5,h*.5556,h);
  g.restore();
}

function guideStar(g,x,y,r,hot,color='#17479f'){
  if(hot<.02)return;
  g.save();g.translate(x,y);
  stroke(g,0,-r*1.57,0,r*1.57,.38,.65*hot,inkBlue);
  stroke(g,-r*1.17,0,r*1.17,0,.38,.65*hot,inkBlue);
  g.scale(r,r);
  path(g,'M0 -1.12 Q.04 -.14 .22 -.18L.46 -.36 .24 -.08 .91 0Q.12 .02 .14 .18L.38 .4 .07 .23 0 1.12Q-.04 .14 -.22 .18L-.46 .36 -.24 .08 -.91 0Q-.12 -.02 -.14 -.18L-.38 -.4 -.07 -.23Z',color,null,0,hot);
  dot(g,0,0,.105,paperWhite,.86*hot);
  g.restore()
}

function compassStar(g,x,y,r,a,color){
  if(a<.008)return;
  g.save();g.translate(x,y);
  orbit(g,0,0,.66*r,0,360,.4,.81*a);
  orbit(g,0,0,.89*r,3,80,.32,.73*a);
  orbit(g,0,0,.89*r,183,260,.32,.73*a);
  for(let j=0;j<8;j++){
    const d=j*45+22.5;
    stroke(g,...meridianPoint(.72*r,d),...meridianPoint(.91*r,d),.34,.73*a);
  }
  guideStar(g,0,0,r,a,color);
  dot(g,0,0,.17*r,electric,a);dot(g,0,0,.077*r,paperWhite,a);
  g.restore()
}
// 四支电文沿环向两极缀合，随真实抵达蝶脉的光点接亮。
const receivers=paths.filter(p=>p.link);
function litPulses(g,beat){
  const {age,turn,speed,spin,dir,full}=beat;
  const meet=span(age,1.04,1.74),stop=full?lockAt:shortLock;
  const erase=span(age,stop+.22,stop+(full?1.45:1.13));
  if(!wings||age<=0||erase>=1)return;
  g.save();g.translate(X,Y);
  const angle=dir*spin*(-120),R=wingRadius;
  const alive=1-erase,bright=bell(age-1.73,.39);
  const count=144;
  const rotor=full?gate(age,1.55,2.11,stop+.12,stop+.94):0;
  for(const f of [0,1]){
    const quadrant=age-wingLag(f,turn)/speed;
    const power=span(quadrant,0,.16)*alive;
    if(!power)continue;
    const ray=receivers[f],when=(ray.link.arrival+wingLag(f,turn))/speed;
    const wave=bell(age-when,.32);
    const contact=Math.abs(ray.link.angle),merge=span(age,when,1.74);
    for(const side of [-1,1]){
      const origin=side===1?0:180,sign=(f?1:-1)*side;
      const head=90*(1-Math.pow(1-clamp(quadrant/(1.74-wingLag(f,turn)/speed)),1.46));
      const edge=origin+sign*head+angle;
      const base=origin+angle;
      const lineR=R+6.2;
      arcLight(g,0,0,lineR,base,edge,.48,power*(.47-.22*meet));
      const flame=power*(1-span(age,1.45,1.77));
      if(flame){
        arcLight(g,0,0,lineR,edge-sign*Math.min(19,head),edge,.88,.68*flame);
        glint(g,...meridianPoint(lineR,edge),1.44,flame)
      }
      if(wave) {
        const a=base+sign*contact;
        glint(g,...meridianPoint(R,a),1.78,wave);
        arcLight(g,0,0,R,a-sign*6*wave,a+sign*6*wave,1.16,wave*.85);
      }
      if(merge>0&&merge<1){
        const a=base+sign*mix(contact,90,merge);
        const tail=base+sign*mix(contact,90,span(age,when+.22,1.75));
        arcLight(g,0,0,R,tail,a,.94,power);
        glint(g,...meridianPoint(R,a),1.56,power);
      }
      for(let j=0;j<36;j++){
        const at=(j+.5)*360/count;
        const id=(side>0?(f?j:143-j):(f?71-j:72+j));
        const fade=span(head-at,-2,4);
        if(!fade)break;
        const theta=base+sign*at;
        const radius=R+(.83+2.72*Math.sin(.074*at+1.6*age))*(1-meet);
        const shine=bell(head-at,15)*(1-meet)+wave*bell(contact-at,18);
        const density=.72+.23*Math.cos(PI*(id-4)/12)**2;
        const strength=fade*power*clamp(density+.48*shine+.17*bright);
        const pos=meridianPoint(radius,theta);
        if(id%12===0||id%12===11){
          dot(g,...pos,id%12?.49:.95,electric,strength);
        }else{
          rune(g,...pos,(theta+90)*rad,9.94+shine*.88,id+turn*24,strength);
        }
      }
    }
  }
  if(rotor){
    for(let i=0;i<12;i++){
      const a=angle+30*i,lead=i%6===innerIndex(dir)%6;
      const s=lead?1:.55;
      arcLight(g,0,0,R+6.2,a-8,a+1,lead?1.03:.65,rotor*.8*s);
      stroke(g,...meridianPoint(R+4,a),...meridianPoint(R+(lead?12:8),a),.53,rotor*s);
      glint(g,...meridianPoint(R+6.2,a),lead?1.65:.93,rotor*s);
      if(lead){
        const light=bell(age-lockAt,.51);
        const anchor=meridianPoint(R+6.2,a);
        compassStar(g,...anchor,4.14+light*1.64,rotor);
        if(light)orbit(g,...anchor,8.1,0,360,.42,light*.83)
      }
    }
  }
  for(const sign of [-1,1]){
    if(bright) {
      const y=R*sign;
      orbit(g,0,y,2.7+7*span(age,1.57,2.12),0,360,.46,.74*bright);
      glint(g,0,y,2.4,bright); star(g,0,y,8,bright)
    }
  }
  g.restore()
}

// 旧星弦的两行残句。只让正中的一行闭合，内外两弦沿纸背流，在月轮前留一道口。
// 蝶轮一内一外两道短码，共用原来 144 个字位的相位，扣合之后留回纸白。
function indexLetters(g,b){
  const {age,turn,dir,spin,full}=b;
  if(!full||age<3.12||age>=5.29||reduce.matches)return;
  const stop=bell(age-lockAt,.36);
  for(let row=0;row<2;row++){
    const arrive=span(age,3.12+.23*row,4.07+.22*row);
    const ink=arrive*(1-span(age,4.57-.04*row,5.29-.13*row));
    if(!ink)continue;
    const r=wingRadius+(row?29.5:-25.8)+(row?1:-1)*3.3*(1-spin);
    const step=6.18/r,tilt=dir*120*(1-spin)*rad;
    const cuts=row?[[-50,12],[-17,9],[12,17]]:[[-24,11],[17,5],[67,11],[112,5]];
    for(let side=0;side<2;side++){
      for(const [s,[offset,count]] of cuts.entries()){
        const head=(count+3)*arrive;
        for(let j=0;j<count;j++){
          const order=dir>0?count-1-j:j;
          const expose=span(head-order,0,3);
          if(!expose)continue;
          const a=tilt+side*PI+offset*rad+j*step,x=r*Math.cos(a),y=r*Math.sin(a);
          const air=row?span(Math.abs(x),52,77):span(Math.abs(x),5,19);
          const taper=gate(j+.5,0,2.45,count-2.75,count);
          const tone=.76+.24*Math.cos((j+side+2*s)*1.65);
          const alpha=ink*expose*air*taper*tone*((row?.58:.52)+.22*stop);
          if(alpha<.016)continue;
          const id=turn*24+side*72+row*36+s*19+j;
          if((j+3*s+side)%13===8)dot(g,x,y,.59,electric,alpha);
          else rune(g,x,y,a+PI/2,(row?8.65:8.13)+.38*stop,id,alpha)
        }
      }
    }
  }
}

function sideBands(g,b){
  const {age,turn,dir,spin,full}=b;
  const release=full?4.61:3.48;
  if(!wings||age<=0||age>release+1.21)return;
  g.save();g.translate(X,Y);
  indexLetters(g,b);
  for(const outside of [false,true]){
    const r=wingRadius+(outside?18:-15.5),step=6.33/r;
    const n=outside?23:18;
    for(const f of [0,1]){
      const start=wingLag(f,turn)/b.speed+(outside?.084:.024);
      const t=age-start,upper=f===0;
      const amount=gate(t,0,.38,release-start+(outside?.15:0),release-start+(outside?1.20:.94));
      if(!amount)continue;
      const travel=1-(1-clamp(t/(outside?1.64:1.46)))**2.36;
      for(const side of [-1,1]){
        const sign=(upper?-1:1)*side;
        const phase=dir*side*(outside?1:-1);
        const limit=upper?(outside?79:70):(outside?65:76);
        const end=limit+phase*5+4*Math.sin(.91*t+side+f+(turn%2)*.35);
        const lead=(5+travel*(end-5))*rad;
        const length=(n+2*phase)*step;
        const base=side<0?PI:0,front=base+sign*lead;
        const r0=r+(outside?-1:1)*(1-travel)*4.6;
        const cut=Math.max(.054,lead-length),light=amount*(outside?.82:.74);
        if(lead<=cut)continue;
        const a=base+sign*cut;
        orbit(g,0,0,r0-4.7,Math.min(a,front)/rad,Math.max(a,front)/rad,.39,light*.62,[.54,2.46]);
        glint(g,...tip(r0,front),.96,light*clamp(.92-.27*spin));
        const walk=(t*.88+spin*(outside?7.8:5.72))*(-dir*sign),offset=mod(walk,1);
        for(let j=-1;j<=n+4;j++){
          const m=j-offset+.72;
          const q=lead-step*m;
          const opacity=light*span(q,.045,.22)*gate(m,-.1,1.3,n+2*phase-9,n+2*phase);
          if(opacity<.013)continue;
          const theta=base+sign*q;
          const point=tip(r0,theta);
          const seed=turn*24+side*61+f*101+(outside?29:62)-(j+Math.floor(walk));
          if(mod(seed,11)<3)dot(g,...point,.49,electric,opacity*.83);
          else rune(g,...point,(theta+PI/2),outside?9.02:8.68,seed,opacity);
        }
      }
    }
  }
  g.restore();
  g.save();g.globalCompositeOperation='destination-out';
  for(let i=0;i<2;i++)paintWing(g,i,X,Y,1,1);
  g.restore();
}

// 蝶心的光和纸上静止的墨共用两侧印版，翼缘仍交给细脉和飞粉。
const innerFoil=surface(256,236,2),lapis=surface(256,236,2);
let heartPrint,heartDust;
function cutFoil(){
  innerFoil.clearRect(0,0,256,236);
  for(let i=0;i<2;i++)paintWing(innerFoil,i,128,118,1,1);
  innerFoil.save();
  const edge=innerFoil.createRadialGradient(128,118,0,128,118,114);
  edge.addColorStop(0,'#fff');edge.addColorStop(.42,'#fff');
  edge.addColorStop(.61,'#fffd');edge.addColorStop(.84,'#fff4');edge.addColorStop(1,'#fff0');
  innerFoil.globalCompositeOperation='destination-in';
  innerFoil.fillStyle=edge;innerFoil.fillRect(0,0,256,236);innerFoil.restore();
  heartPrint=wings
}
// 鳞粉的位置定在纸面上，同一轮不重新撒点。
function printSand(h,amount){
 if(!heartDust){
  const rand=random(8704);heartDust=[];
  for(let j=0;j<960;j++){
   const f=j%2,u=(ribs[f].length-1)*rand();
   const [x,y]=vein(f,u|0,u%1,.047+rand()*.61);
   heartDust.push([(j%4<2?-1:1)*x+4*(rand()-.5),y+4*(rand()-.5),.4+.8*rand()**3,.16+.51*rand()]);
  }
 }
 h.fillStyle='#e4edff';
 for(const [x,y,w,a] of heartDust){h.globalAlpha=a*amount;h.fillRect(x-w/2,y-w/2,w,w)}
}
function heartLight(g,{age,spin,dir,full,turn}){
  const sand=full&&turn===0?gate(age,3.55,4.18,4.62,5.1):0;
  const palette={base:[1,29,239],peak:[10,66,255],glint:'#0b50ffbd',wake:'#0937ff3a',hold:.84};
  const stop=full?lockAt:shortLock;
  if(!wings||age<=0||age>=stop+1.03)return;
  if(heartPrint!==wings)cutFoil();
  const open=gate(age,0,.25,.76,1.58);
  const align=bell(age-1.73,.45);
  const sustain=gate(age,.69,1.56,stop+.06,stop+1.03);
  const intensity=open+(1-open)*sustain*(full?palette.hold:.48)+.17*align;
  const h=lapis;
  h.clearRect(0,0,256,236);
  h.save();h.translate(128,118);
  // 近处先亮成一片，外沿的峰值一路传给原有的脉尖。
  const radius=age*143-13;
  const tint=h.createRadialGradient(0,0,0,0,0,132);
  for(let i=0;i<=24;i++){
    const d=i*5.5;
    const wave=bell(d-radius,47)*open;
    const power=1-span(d-radius,0,47);
    const k=wave*.84+.37*align;
    const rgb=palette.base.map((v,j)=>Math.round(mix(v,palette.peak[j],k)));
    tint.addColorStop(i/24,'rgba('+rgb.join(',')+','+power+')');
  }
  h.fillStyle=tint;h.fillRect(-128,-118,256,236);
  // 一对亮面随内圈反向换位，星座与脉尖压在光上。
  const angle=(-39-120*dir*spin)*rad;
  if(full&&sustain>0&&h.createConicGradient){
    const shine=h.createConicGradient(angle,0,0);
    for(const a of [0,.5]){
      shine.addColorStop(a,palette.glint);
      shine.addColorStop(a+.126,palette.wake);
      shine.addColorStop(a+.25,'#0145fa00');
      shine.addColorStop(a+.374,palette.wake)
    }
    shine.addColorStop(1,palette.glint);
    h.fillStyle=shine;h.globalAlpha=sustain;
    h.fillRect(-128,-118,256,236)
  }
  if(sand)printSand(h,sand);
  h.restore();
  h.save();h.globalCompositeOperation='destination-in';
  h.drawImage(innerFoil.canvas,0,0,256,236);h.restore();
  g.save();g.globalAlpha=clamp(intensity);
  g.drawImage(h.canvas,X-128,Y-118,256,236);g.restore()
}

// 光落到斜对面的两个交点。射线从蝶心出发，大圆圆心略低于蝶心。
const projectedAngle=(a,r=crownR)=>a-Math.asin((crownY-Y)*Math.cos(a*rad)/r)/rad;
const innerIndex=dir=>dir>0?2:4;
const rimGap=12.8;

const edgeRadius=crownR+rimGap;
function inkGlide(g,{trail,distance},t,kind,alpha,phase=null,reach=48){
 // 沿中室前缘进入斜脉，只在光尖经过的一小段重新着墨。
 const u=phase??((t-2.84-kind*.31)/(kind?.83:1.03));
 if(u<=0||u>=1)return;
 const head=mix(-5,distance+reach-6,u),tail=head-reach;
 const strength=gate(u,0,.16,.84,1);
 g.save();g.lineCap='round';
 for(let i=1;i<trail.length;i++){
   const a=trail[i-1],b=trail[i];
   if(b.d<=tail||a.d>=head)continue;
   const point=d=>[mix(a.x,b.x,(d-a.d)/(b.d-a.d)),mix(a.y,b.y,(d-a.d)/(b.d-a.d))];
   const from=point(Math.max(a.d,tail)),to=point(Math.min(b.d,head));
   const grad=g.createLinearGradient(...point(tail),...point(head));
   for(const [k,v] of [[0,0],[.4,.24],[.74,.94],[.86,1],[1,0]])grad.addColorStop(k,'rgba(7,40,230,'+v+')');
   g.strokeStyle=grad;g.globalAlpha=strength*.83*alpha;g.lineWidth=.81;
   g.beginPath();g.moveTo(...from);g.lineTo(...to);g.stroke();
 }
 g.restore()
}
// 翼根与斜对角的引星共用一个落点。最外一笔既是行星的椭圆轨道，也是长翅的前缘。
const celestialMesh=(()=>{
  const major=396,minor=341,incline=-48*rad;
  const horizon=a=>1/Math.hypot(Math.cos(a*rad-incline)/major,Math.sin(a*rad-incline)/minor);
  const point=([a,h])=>meridianPoint(h==null?horizon(a):edgeRadius+h,a);
  const rim=a=>[a,null];
  function wing(origin){
    const base=[origin,0];
    const paths=[];
    function line(width,ink,start,...steps){
      const p=new Path2D(),pts=[point(start)];
      p.moveTo(...pts[0]);
      let [a,h]=start;
      const add=v=>{pts.push(v);p.lineTo(...v)};
      for(const s of steps){
        const [b,y]=s.slice(-2);
        if(s.length===2)add(point(s));
        else{
          const z=h??horizon(a)-edgeRadius,w=y??horizon(b)-edgeRadius;
          const n=Math.max(7,Math.ceil(Math.abs(b-a)*1.5));
          for(let i=1;i<=n;i++)add(point([quad(a,s[0],b,i/n),quad(z,s[1],w,i/n)]))
        }
        a=b;h=y;
      }
      paths.push([p,width,ink]);
      return pts;
    }
    const shoulder=rim(-39),head=rim(-64),joint=[-52,54],crease=[-37,18];
    const elbow=[-20,36],fork=[-27,30],bay=[-43,47];
    const edge=line(.49,.49,base,[-15,71,...shoulder]);
    line(.4,.43,head,joint,bay,crease,[-15,14,...base]);
    const trace=line(.43,.47,base,[-10,31,...elbow],fork,bay,rim(-51));
    line(.4,.4,fork,crease);
    line(.39,.36,elbow,shoulder);
    // 短翅收成斜切的一角，让两扇之间的空处也能透出纸。
    const spur=[23,19],neck=[38,11];
    line(.42,.44,base,[12,25,...spur],neck,[51,13,62,0]);
    line(.38,.36,spur,rim(32));
    line(.35,.38,neck,rim(59));
    function along(pts){
      let distance=0;
      const trail=pts.map(([x,y],i)=>{
        if(i)distance+=Math.hypot(x-pts[i-1][0],y-pts[i-1][1]);
        return {x,y,d:distance}
      });
      return {trail,distance}
    }
    return {paths,glide:along(trace),edge:along(edge.reverse())}
  }
  // 蝶心比外圆心高。对面那枚翼根也要穿过自己的引星，不能简单翻转半圈。
  const lower=projectedAngle(120,edgeRadius)-projectedAngle(-60,edgeRadius)-180;
  return {major,minor,incline,horizon,halves:[wing(0),wing(lower)]}
})();
// 蓝线沿前缘收向引星。最后几位取自同一条路径，光抵达时字也正好落稳。
function rimSignal(g,edge,b,side){
  const {age:t,turn,dir}=b;
  if(t<3.51||t>=takeoff)return;
  const {trail,distance}=edge;
  const u=clamp((t-3.51)/(releaseAt-3.51));
  inkGlide(g,edge,t,side,1.06,u,74);
  const rise=span(t,3.69,lockAt);
  const ink=gate(t,3.69,4.18,4.5,releaseAt);
  if(!ink)return;
  const n=side?8:10;
  for(let j=0;j<n;j++){
    const k=n-1-j;
    const d=distance-18-k*7.15-9*(1-rise);
    const i=trail.findIndex(p=>p.d>=d);
    if(i<1)continue;
    const a=trail[i-1],z=trail[i],f=(d-a.d)/(z.d-a.d);
    const phi=Math.atan2(z.y-a.y,z.x-a.x);
    const x=mix(a.x,z.x,f)+6.4*Math.sin(phi),y=mix(a.y,z.y,f)-6.4*Math.cos(phi);
    const reveal=span(rise*(n+2)-j,0,2);
    const alpha=ink*reveal*gate(j+.5,0,2.48,n-2.5,n)*(.59+.25*bell(d-u*distance,34));
    g.save();g.translate(x,y);g.rotate(phi+(side?PI:0));g.scale(dir,1);
    rune(g,0,0,0,7.75,turn*24+side*13+18+j,alpha);g.restore()
  }
}

function wingOrbit(g,b){
  const {age:t,dir,turn}=b;
  if(t<=1.54)return;
  const {major,minor,incline,halves,horizon}=celestialMesh;
  const open=span(t,1.54,2.17),reach=span(t,1.59,2.93);
  const pin=projectedAngle(dir>0?-60:240,edgeRadius);
  const axis=pin+dir*b.sweepAngle;
  g.save();g.scale(dir,1);g.rotate((dir>0?axis:180-axis)*rad);
  g.lineCap='round';g.lineJoin='round';g.strokeStyle=inkBlue;
  g.globalAlpha=.39*open;g.lineWidth=.4;
  g.beginPath();g.ellipse(0,0,major,minor,incline,0,2*PI);g.stroke();
  for(let side=0;side<2;side++){
    if(side)g.rotate(PI);
    const {paths,glide,edge}=halves[side];
    g.save();
    if(reach<1){
      g.beginPath();g.moveTo(0,0);g.arc(0,0,halfPlate,-reach*1.17,reach*1.17);g.closePath();g.clip();
    }
    for(const [p,w,k] of paths){
      g.globalAlpha=open*k;g.lineWidth=w;g.strokeStyle=inkBlue;g.stroke(p)
    }
    if(!reduce.matches){
      inkGlide(g,glide,t,side,.78);
      rimSignal(g,edge,b,side)
    }
    g.restore();
    // 让短短一缕承诺沿椭圆依次印下，行星和数字用同一条切线。
    const a=-23+4.4*(mix(startSpin,lockAt,b.spin)-2.8),k=open*span(t,2.15,2.94);
    if(k>0){
      const pos=angle=>meridianPoint(horizon(angle),angle);
      const [x,y]=pos(a);
      orbit(g,x,y,4.8,-39,218,.36,.57*k);
      dot(g,x,y,2.06,inkBlue,.83*k);
      dot(g,x-.44,y-.4,.67,paperWhite,k*.88);
      const n=side?9:13,drift=(Math.min(t,lockAt)-2.2)*1.85,shown=span(t,2.36,3.34);
      for(let j=0;j<n;j++){
        const f=j+mod(drift,1),u=f/n,v=gate(u,0,.26,.7,1)*span(shown-u,-.1,.04);
        const theta=a-2.3-f*1.04,r=horizon(theta)+7.1;
        const [x1,y1]=pos(theta-.08),[x2,y2]=pos(theta+.08);
        const angle=Math.atan2(y2-y1,x2-x1)+(side?PI:0);
        const [px,py]=meridianPoint(r,theta);
        g.save();g.translate(px,py);g.rotate(angle);g.scale(dir,1);
        rune(g,0,0,0,7.18,turn*24+side*13+j-Math.floor(drift),v*(.58+.18*bell(t-lockAt,.46))*k);
        g.restore()
      }
    }
  }
  g.restore()
}

function revolution(g,b){
 const {age:t,dir,spin}=b,R=crownR;
 const ink=span(t,1.29,2.09);
 if(!ink)return;
 const lock=bell(t-lockAt,.51),u=span(t,1.25,2.37);
 g.save();
 wingOrbit(g,b);
 // 两根游丝只在两极附近略深。转向由两颗流星和交叠的翅脉交代。
 for(const a of [-90,90]){
   const q=a+dir*b.sweepAngle;
   orbit(g,0,0,R,a-90*u,a+90*u,.45,.56*ink);
   const extent=span(t,1.34,2.74);
   const mist=span(t,1.52,2.56);
   if(mist)orbit(g,0,0,R+rimGap,q-90*extent,q+90*extent,.37,.46*mist);
 }
 if(ink){
   for(const pole of [-60,120]){
     const bearing=dir>0?pole:180-pole;
     const pin=projectedAngle(bearing);
     const a=pin+dir*b.sweepAngle;
     const pt=meridianPoint(R,a);
     const outer=projectedAngle(bearing,edgeRadius)+dir*b.sweepAngle;
     const needle=meridianPoint(edgeRadius,outer);
     const k=ink*span(t,1.54,2.01);
     for(let j=0;j<12;j++){
       const x=outer-dir*2.7*j;
       arcLight(g,0,0,R+rimGap,x,x-dir*2.74,.47,k*.63*(1-j/12));
     }
     glint(g,...pt,.98,k*.87);
     guideStar(g,...needle,3.8+1.9*lock,k);
     dot(g,...meridianPoint(R,pin),.86,inkBlue,k*.77);
     if(lock)star(g,...pt,4.6,lock*.94)
   }
 }
 g.restore()
}

// 星位直接取自主脉。沿半透明的翼尖用蓝墨，在深墨里用留白相连。
const signBlue='#0338f5';
const inkSigns=[
 [ -1,0, [[5,.38],[2.7,.48],[3.7,.709],[1.1,.697],[1.4,.795]],[[0,1],[1,2],[2,3],[3,4]],1],
 [ 1,0, [[4.36,.29],[2.3,.436],[2.7,.7],[1,.724],[.66,.58],[4.3,.855]],[[0,1],[1,2],[2,3],[3,4],[4,1],[2,5]],1],
 [ -1,1, [[2,.3],[3.1,.51],[4.2,.715],[6.38,.64],[1.8,.715],[.91,.91]],[[0,1],[1,2],[1,3],[1,4],[4,5]],1],
 [ 1,1, [[.59,.54],[2.3,.36],[4.6,.535],[4.4,.716],[3.1,.73],[2.5,.61],[.9,.865]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,2],[5,6]],4]
].map(([side,f,map,edges,bright],k)=>{
  const nodes=map.map(([rib,u],i)=>{
    const [h,y]=vein(f,Math.floor(rib),rib%1,u);
    return {x:h*side,y,i,main:i===bright,wash:1-span(h,36,80),id:48*k+i*8}
  });
  return {nodes,edges,side,f}
});
const lightDigits=surface(10,9,2);
lightDigits.drawImage(starDigits.canvas,0,0,10,9);
lightDigits.globalCompositeOperation='source-in';lightDigits.fillStyle='#ebfbff';lightDigits.fillRect(0,0,10,9);
function wingSigns(g,{age:t,dir,turn,full}){
 if(!full||t<1.67||t>5.93||!wings)return;
 g.save();g.translate(X,Y);
 const emphasis=bell(t-lockAt,.56);
 for(const {nodes,edges,side,f} of inkSigns){
   const u=t-1.73-(side*dir>0?.05:.24)-f*.18;
   if(u<=0)continue;
   const paint=span(u,.02,1.67),clear=span(t,4.68+f*.16,5.65+f*.16);
   if(clear>=1)continue;
   for(const [i,[a,b]] of edges.entries()){
     const p=nodes[a],q=nodes[b];
     const head=clamp(paint*edges.length-i),tail=clamp(clear*edges.length-i);
     if(tail>=head)continue;
     const at=h=>[mix(p.x,q.x,h),mix(p.y,q.y,h)];
     const dye=g.createLinearGradient(p.x,p.y,q.x,q.y);
     for(let j=0;j<=5;j++){
       const light=1-span(Math.abs(at(j/5)[0]),42,74);
       dye.addColorStop(j/5,'rgb('+Math.round(mix(3,173,light))+','+Math.round(mix(56,228,light))+','+Math.round(mix(245,255,light))+')')
     }
     stroke(g,...at(tail),...at(head),1.43,.37,paperWhite);
     stroke(g,...at(tail),...at(head),.72+emphasis*.18,.97,dye);
     if(head<1||tail>0)glint(g,...at(tail||head),1.22,1);
   }
   for(const p of nodes){
     const {x,y,main,wash,id,i}=p;
     let index=edges.findIndex(e=>e.includes(i));
     const arrival=edges[index][0]===i?0:.74;
     const hot=span(paint*edges.length,index+arrival-.21,index+arrival+.37)*(1-span(clear*edges.length,index+.05,index+.98));
     if(hot<.01)continue;
     const r=(main?5.3:i%2===0?2.9:2.16)*(1+.24*emphasis);
     dot(g,x,y,r*.54,paperWhite,.79*hot);
     if(main||i===3) {
       orbit(g,x,y,r*.83,0,360,.46,hot*.91);
       orbit(g,x,y,r*1.37,55,268,.41,hot*.75,[.38,1.3]);
       stroke(g,x-r*1.55,y,x+r*1.55,y,.34,.88*hot,signBlue);
       stroke(g,x,y-r*1.7,x,y+r*1.7,.4,.8*hot,signBlue)
     }
     if(main||i===3||i===4)compassStar(g,x,y,r,hot,signBlue);
     else dot(g,x,y,1.1,signBlue,.97*hot);
     if(wash>.28||main){
       if(main)star(g,x,y,r*1.16,hot);
       dot(g,x,y,main?1.12:.86,'#f6faff',hot)
     }

     const active=side===(f?-dir:dir);
     if(active&&p.send)fallingVow(g,p,turn,f,hot,u,dir,t)
   }
 }
 g.restore()
}
// 选列时留开相邻的星。四翼借同一套星图，转一周后由另一条对角线接过书写。
for(const [k,sign] of inkSigns.entries()){
 const selected=[[1,3,4],[1,3,4],[1,2,5],[2,4,6]][k];
 for(const p of sign.nodes){
   p.rank=selected.indexOf(p.i);
   p.send=p.rank!==-1;
   if(!p.send)continue;
   const ix=sign.edges.findIndex(edge=>edge.includes(p.i));
   const threshold=(ix+(sign.edges[ix][0]===p.i?0:.74))/sign.edges.length;
   p.start=.02+1.65*(.5+Math.sin(Math.asin(2*threshold-1)/3));
   p.distance=Math.sqrt(crownR*crownR-p.x*p.x)+(sign.f?1:-1)*(crownY-Y-p.y);
 }
}
// 星子边一小段，外圈稍后回一小段。留在纸上的空隙比字本身长。
function fallingVow(g,p,turn,f,life,u,dir,t){
 const {x,y,distance:L,id,rank,wash}=p,sign=f?1:-1;
 const age=u-p.start,lock=bell(t-lockAt,.62);
 if(age<=0)return;
 const n=rank;
 const offset=Math.sign(x)*(n===0?-4:n===1?6:3);
 function scrap(start,len,dx,delay,strength,seed){
   const q=age-delay;
   if(q<=0)return;
   const pitch=6.1+.36*n;
   const travel=(q-Math.max(0,t-lockAt))*(2.31+.36*n)+seed*.17;
   const head=span(q,0,.43+.039*len)*(len+1);
   const fade=life*strength*gate(q,0,.31,2.02+.12*n,2.93+.1*n)*(1+.19*lock)*(start>L*.55?orbitInk(t):1);
   if(fade<.01)return;
   const sx=x+dx;
   for(let j=0;j<len;j++){
     const k=j+mod(travel,1);
     if(k>head)break;
     const h=start+pitch*k,yy=y+sign*h;
     const key=seed+j-Math.floor(travel);
     const w=gate(k,0,1.35,len*.47,len)*span(head-k,0,1.9);
     const flicker=.81+.19*Math.sin(key*2.37+q*2.9);
     const air=1-.57*bell(Math.hypot(sx,yy)-wingRadius,21);
     const ink=clamp(fade*w*air*flicker*wordGap(sx,Y+yy));
     if(ink<.017||mod(key,9)===1)continue;
     const bit=bitAt(turn*24+key);
     const size=9.36-.23*n;
     g.globalAlpha=ink;
     g.drawImage(wash>.45&&h<18?lightDigits.canvas:starDigits.canvas,10*bit,0,10,18,sx-size*.2778,yy-size*.5,size*.5556,size)
   }
 }
 scrap(6,[11,6,8][n],0,0,[.77,.53,.69][n],id);
 if(n===1)scrap(L*.42,8,-offset*.65,.36,.59,id+7);
 if(rank===0) {
   // 第一缕的末尾在外圆上拐弯。前后用同一串字、同一个字距，头尾都隐进纸色。
   const q=age-.51;
   if(q<=0)return;
   const xx=x+offset,dy=crownY-Y;
   const r=crownR+rimGap*.47;
   const rise=sign*Math.sqrt(r*r-xx*xx);
   const pole=Math.atan2(rise,xx);
   const pitch=6.85,turnAt=6.8;
    // 两路星座起笔有先后，各自算到引星还差几个字，让两列末字同时扣住。
    const bearing=dir>0?(f?120:-60):(f?60:240);
    const delta=projectedAngle(bearing,r)*rad-pole;
    const gap=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))*r;
    const last=turnAt+(gap-6)/pitch;
    const landing=span(q,0,q+lockAt-t);
    const run=landing*last*.69,head=(last+2.35)*landing;
    const tail=Math.max(-.5,head-last-1.1);
    const ink=life*span(q,0,.29)*orbitInk(t);
    // 下方题字可能正压着弧线。在抵达题字前回应，保留字下的淡墨。
    let clearTo=last;
    if(f)for(let j=turnAt;j<last;j++){
      const a=pole+dir*(j-turnAt)*pitch/r;
      if(wordGap(r*Math.cos(a),crownY+r*Math.sin(a))<.71){clearTo=Math.min(turnAt-2,j-1);break}
    }
    const bend=10.8;
    const [bx,by]=tip(r,pole+dir*bend/r);
    for(let j=0;j<=Math.ceil(last);j++){
      const k=j+mod(run,1);
      if(k>=head||k>last)break;
      const key=id+17+j-Math.floor(run);
      const dist=(k-turnAt)*pitch;
      const a=pole+dir*Math.max(0,dist)/r;
      const s=clamp(.5+.5*dist/bend);
      const sx=dist>bend?r*Math.cos(a):quad(xx,xx,bx,s);
      const sy=dy+(dist<-bend?rise+sign*dist:dist>bend?r*Math.sin(a):
              quad(rise-sign*bend,rise,by,s));
      const tilt=(a-sign*PI/2)*span(dist,-bend,bend);
      const onArc=span(dist,-16,8);
      const point=bell(Math.min(head-2.3,clearTo)-k,3.7);
      const alpha=ink*gate(k,tail,tail+3.3,last-1.85,last+.8)*span(head-k,0,2.35)*
        (.58+.19*onArc+.16*Math.cos(key*2.27)+.11*lock+(clearTo<last?.37:.17)*point)*wordGap(sx,Y+sy);
      if(mod(key,12)===3&&point<.5)dot(g,sx,sy,.65,electric,alpha*.78);
      else rune(g,sx,sy,tilt,9.18+onArc*.64+.54*point,key+turn*24,clamp(alpha))
    }
  }else{
    const tail=n===1?8:5;
    scrap(L-(n===1?19:39)-tail*(6.1+.36*n),tail,offset,.53+.09*n,n===1?.62:.48,id+16)
  }
}

// 另一对翼外各留一句弧字。
function correspondence(g,b){
 const {age:t,spin,dir,turn}=b;
 if(!b.full||!wings||t<1.18||t>=5.4)return;
 g.save();g.translate(X,Y);
 for(const f of [0,1]){
   const q=t-1.18-f*.21;
   const opacity=gate(q,0,.67,2.98,3.98)*(f?.59:.64);
   if(!opacity)continue;
   const r=f?197:186,n=f?15:19;
   const center=dir>0?(f?37:224):(f?143:-44);
   const step=6.65/r,angle=(center+dir*(13*spin-7))*rad;
   const travel=dir*q*1.51,front=span(q,0,.94)*(n+3);
   for(let j=-1;j<=n+1;j++){
     const s=j+mod(travel,1);
     const v=opacity*gate(s,-.3,3.6,n-3,n+.6)*span(front-(dir>0?s:n-s),0,3.4);
     if(v<.013)continue;
     const a=angle+(s-n*.5)*step;
     const [x,y]=tip(r,a);
     const key=j-Math.floor(travel)+f*62+turn*24;
     if(mod(key,13)<2)dot(g,x,y,.47,electric,v*.82);
     else rune(g,x,y,a+(f?-PI/2:PI/2),8.65,key,v)
   }
 }
 g.restore()
}
function wordGap(x,y){
 if(y<south-125)return 1;
 let a=1;
 for(const anchor of stars){
   const dx=x-(anchor.x-X),out=anchor.west?-dx:dx;
   a*=1-.91*bell(y-anchor.y,17)*span(out,9,27);
 }
 return a
}

const caravan=[
 [0,1,1,1.01],[.176,.71,-3,1.12],[.252,.54,6,.93],[.411,.79,4,1.16],[.508,.55,-5,.96],[.674,.45,.7,1.08],[.786,.36,-2,.94]
];
function flutter(g,b,age,size,number,tempo,ink){
 // 胸部朝向行进方向，前翅先提，尾翅随后收拢。每一只都有独立的振翅和倾侧。
 const f=(age*(2.88+tempo*.64)+.077*Math.sin(age*5.5+number)+.41*number)*2*PI;
 const swing=Math.sin(f),bank=.25*Math.sin(age*6+number*7);
 const mag=.132*size;
 g.save();g.scale(mag,mag);
 for(const side of [-1,1]){
   const tilt=(.5+.5*Math.sin(f+side*.21));
   const fold=Math.cos(.21+1.16*tilt+bank*side*.48);
   g.save();g.transform(side*fold,.104*swing+bank*.43,-side*.045*swing,.94+.085*Math.cos(f),0,0);
   paintWing(g,side<0?0:1,0,0,1,ink);
   paintWing(g,side<0?0:1,0,0,1,.88*ink);
   g.fillStyle=inkBlue;g.globalAlpha=.25*ink;g.fill(wingMask);
   // 缩印后补几笔墨，让尾突和前缘不会丢在浅色星尘里。
   for(const [f,i] of [[0,0],[0,3],[1,0],[1,4]]){
     const p=ribs[f][i];
     g.beginPath();g.moveTo(0,0);g.bezierCurveTo(...p);
     g.lineWidth=2.55;g.strokeStyle=sapphire;g.globalAlpha=.86*ink;g.stroke()
   }
   // 只给领飞的三只压一道蓝墨，分脉与翅片一起折转。
   if(number<3){
     const lift=.5+.5*Math.sin(f+side*.21);
     const pulse=ink*[1,.79,.61][number]*(.57+.43*lift);
     g.save();g.clip(wingMask);g.lineCap='round';
     for(const [wing,rib] of [[0,0],[0,2],[0,4],[1,1],[1,4]]){
       const p=ribs[wing][rib],dye=g.createLinearGradient(0,0,p[4],p[5]);
       dye.addColorStop(0,'#072cc632');dye.addColorStop(.28,'#0030ed');
       dye.addColorStop(.63,'#0825ce');dye.addColorStop(1,'#0b46e300');
       g.globalAlpha=pulse;g.lineWidth=rib===4&&wing?5.1:4.1;g.strokeStyle=dye;
       g.beginPath();g.moveTo(0,0);g.bezierCurveTo(...p);g.stroke()
     }
     g.restore()
   }

   g.restore()
 }
 g.beginPath();g.ellipse(0,1.8,5.45,24.5,0,0,2*PI);g.globalAlpha=ink;g.fillStyle=inkBlue;g.fill();
 for(const s of [-1,1]){
   g.beginPath();g.moveTo(0,-18);g.quadraticCurveTo(s*2,-33,s*17,-43);
   g.strokeStyle=sapphire;g.lineWidth=2.3;g.stroke()
 }
 g.restore()
}
// 航线只供取点，不描边。经过上下页边时减速，四分之一圈正好经过书脊。
function voyage(b,v,i){
  const a=-90+b.dir*(-90+flightSweep(v));
  const wind=(4+1.8*Math.sin(i))*Math.sin(v*8*PI+i*2.6)+1.7*Math.cos(v*16*PI+i*8.1);
  return [...meridianPoint(crownR-2.7+caravan[i][2]+wind,a),a]
}
const flyingType=surface(10,9,2);
flyingType.drawImage(starDigits.canvas,0,0,10,9);
flyingType.globalCompositeOperation='source-in';
flyingType.fillStyle='#082bdb';flyingType.fillRect(0,0,10,9);
function flightPrint(g,b,i,v){
  // 字位以已经飞过的时间取样。每位字停在落下的那一点，随余粉一起消失。
  const count=184,linger=i===0?.091:i===2?.067:.051;
  const top=Math.min(count,Math.floor(v*count));
  for(let j=Math.max(0,Math.ceil((v-linger)*count));j<=top;j++){
    const p=j/count,h=v-p;
    const fade=gate(h,0,.012,.019,linger)*gate(p,0,.055,.935,.987);
    if(fade<.012)continue;
    const [x,y,angle]=voyage(b,p,i);
    const seed=j+37*i+24*b.turn;
    const mark=i===0?j%8!==3:i===2?j%3!==0:i===6&&j%4===1;
    const offset=1.65*Math.sin(seed*3.64)+h*23*Math.sin(seed*.57);
    const r=angle*rad,dx=Math.cos(r)*offset,dy=Math.sin(r)*offset;
    if(mark){
      const height=(i===0?8.7:i===2?7.7:7.25)-7*h;
      g.save();g.translate(x+dx,y+dy);g.rotate(r+PI/2);
      g.globalAlpha=fade*(i===0?.58:i===2?.42:.33);
      g.drawImage(flyingType.canvas,bitAt(seed)*10,0,10,18,-height*.278,-height*.5,height*.556,height);
      g.restore();
    }else if((i+j)%3===0){
      dot(g,x+dx*2.4,y+dy*2.4,.35+.27*caravan[i][1],electric,.48*fade)
    }
  }
}
function departure(g,b){
  if(!wings||b.age<takeoff)return;
  const flight=b.age-takeoff;
  for(let i=caravan.length-1;i>=0;i--){
    const v=(flight-caravan[i][0])/flightLength;
    if(v>0&&v<1.1)flightPrint(g,b,i,v)
  }
  for(let i=caravan.length-1;i>=0;i--){
    const [lag,size,,tempo]=caravan[i],age=flight-lag,v=age/flightLength;
    if(v<=0||v>=1)continue;
    const alpha=gate(v,0,.066,.934,1);
    const [x,y]=voyage(b,v,i),h=voyage(b,v+.003,i),q=voyage(b,v-.003,i);
    g.save();g.translate(x,y);
    g.rotate(Math.atan2(h[1]-q[1],h[0]-q[0])+PI/2+.08*Math.sin(age*7+i));
    flutter(g,b,age,size,i,tempo,alpha);
    g.restore()
  }
}
let onPaper=false;
function outerPlate(b,fade){
  if(onPaper)clearStage();
  onPaper=Boolean(wings&&b.full&&b.age>1.25);
  if(!onPaper)return;
  // 整层退到正文纸背，避免叠印交点比线条深一倍。
  paper.canvas.style.opacity=Math.pow(fade,.76);
  stage.save();stage.translate(X+dx,crownY+dy);stage.lineCap='round';
  if(b.age<halfFlight){
    stage.save();revolution(stage,b);
    // 引星、经纬和双线在同一张版上收墨，避免交点在退场时残留。
    const amount=orbitInk(b.age);
    if(amount<1){
      stage.globalCompositeOperation='destination-in';stage.globalAlpha=amount;
      stage.fillStyle=inkBlue;stage.fillRect(-X-dx,-crownY-dy,stage.canvas.width/2,stage.canvas.height/2)
    }
    stage.restore();
  }
  departure(stage,b);
  stage.restore();
  if(study)paper.drawImage(stage.canvas,-dx,-dy,2*halfPlate,2*halfPlate);
}

function clearStage(){
  stage.clearRect(0,0,stage.canvas.width/2,stage.canvas.height/2);
  if(study)paper.clearRect(0,0,424,924);
}

// 领蝶飞到每颗锚星的径向方位时交棒。
function anchorBearing(star,dir){
  return 270+dir*(Math.atan2(star.y-crownY,star.x-X)/rad-90)
}
// 完整轮跟着领蝶连星。常轮从蝶心两侧的脉光接力，上下两支同拍扣住月轮。
const flightLinks=[[0,1,82,101],[0,6,88,106],[1,2,99,122],[6,2,105,125],
  [2,3,121,156],[3,4,153,183],[4,5,182,207],[4,7,189,214],[7,5,208,226]];
const pulseLinks=[[3,2,1.8,2.39],[3,4,1.9,2.43],[2,1,2.32,2.86],[4,5,2.38,2.89],
  [2,6,2.51,3.01],[4,7,2.57,3.06],[1,0,2.85,3.35],[5,7,2.91,3.39],
  [6,0,3.01,shortLock],[5,8,3.08,shortLock]];
function constellation(g,{age,teeth,stop,dir,full,turn}){
  if(!wings||age<(full?takeoff:1.8))return;
  const sweep=full?flightSweep((age-takeoff)/flightLength):age;
  if(full&&sweep<82)return;
  const side=full?dir:[1,-1,-1,1][turn%4],wide=full||turn%4<2;
  // 先选定落稳时的齿号，再跟这颗齿转。逐帧就近取整会在半齿处跳线。
  const node=(index,bearing)=>{
    const w=wheels[index],angle=side===1?bearing:180-bearing;
    return tooth(w,Math.round((90+angle)*w.n/360-w.sign*stop),teeth)
  };
  const p=[node(0,150),node(0,60),node(1,wide?-55:-40),node(1,5),node(1,wide?50:65),
    node(2,-52),node(1,-105),node(2,-120)];
  const links=full?flightLinks.slice():pulseLinks;
  if(full&&stars.length){
    const hits=stars.map(s=>({...s,at:anchorBearing(s,dir)})).sort((a,b)=>a.at-b.at);
    let last=5,at=224;
    for(const hit of hits){
      links.push([last,p.length,at,hit.at]);last=p.length;at=hit.at;p.push([hit.x,hit.y])
    }
  }else{
    p.push(node(2,3));
    if(full){
      p.push(node(2,66),node(2,132));
      links.push([5,8,224,249],[8,9,249,273],[9,10,273,296])
    }
  }
  const lit=Array(p.length).fill(0);
  for(const [j,[a,c,on,off]] of links.entries()){
    const head=span(sweep,on,off),end=full?8.46+j*.087:3.91+j*.065;
    const tail=span(age,end,end+(full ? .39 : .34));
    if(head<=tail)continue;
    const pos=u=>[mix(p[a][0],p[c][0],u),mix(p[a][1],p[c][1],u)];
    const k=(1-.34*tail)*(full?1:.8);
    stroke(g,...pos(tail),...pos(head),full ? .56 : .46,.67*k,'#1645ab');
    const u=tail||head;
    if(u<1){
      stroke(g,...pos(tail?u:Math.max(0,u-.24)),...pos(tail?Math.min(1,u+.24):u),.86,.86*k,electric);
      glint(g,...pos(u),1.32,.92*k)
    }
    lit[a]=Math.max(lit[a],(1-tail)*Math.min(1,head*5));
    lit[c]=Math.max(lit[c],head*(1-tail))
  }
  for(let i=0;i<p.length;i++){
    const a=lit[i]*(full?1:.83);if(!a)continue;
    if(i<8){
      if(i===0||i===2||i===5||i===7)orbit(g,...p[i],3.55,0,360,.44,.64*a);
      star(g,...p[i],i%3?4.1:5.65,a);dot(g,...p[i],.94,inkBlue,.87*a)
    }else star(g,...p[i],4.3,.95*a)
  }
}

function draw(g,t,fade,pair,anchors,turnPage){
  wings=pair;
  stars=anchors||[];
  const b=procession(t);
  syncLeaf(turnPage?b:{full:false,age:0});
  outerPlate(b,fade);
  moonMist(g,t,b,!!anchors);
  correspondence(g,b);
  sideBands(g,b);
  for(const wheel of wheels)gear(g,wheel,b.teeth);
  lunarOrbit(g,t,false,b);
  lunarOrbit(g,t,true,b);
  if(anchors){
    const flying=b.full&&b.age>=takeoff&&b.age<takeoff+flightLength;
    const angle=flightSweep((b.age-takeoff)/flightLength);
    dreamSky(g,t,point=>flying?bell(angle-anchorBearing(point,b.dir),16):0);
  }
  heartLight(g,b);
  wingRain(g,b);
  wingLight(g,b,silkLight);
  litPulses(g,b);
  wingSigns(g,b);
  constellation(g,b);
}

function clear(){
  stars=[];
  manualTurn=-1;syncLeaf({full:false,age:0});
  if(onPaper)clearStage();
  onPaper=false;
}
return {draw,clear,advance:advanceOrbit,firstRoundTime,timing,outer:stage.canvas,dx,dy};
}

'use strict';

const $=s=>document.querySelector(s);
const frame=$('iframe'),canvas=$('canvas'),g=canvas.getContext('2d'),range=$('input');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const moments=[...document.querySelectorAll('[data-age]')];
let reader,clock,orbit,closeUp=false;
const study={
  paused:motion.matches,speed:1,continuous:true,
  connect(view){
    reader=view;
    $('#zoom').hidden=false;
    $('#idle').hidden=true;$('#transport').hidden=false;
    reflect();
  },
  disconnect(){
    reader=null;
    $('#zoom').hidden=true;
    $('#idle').hidden=false;$('#transport').hidden=true;
  },
  draw(beat,plate,ink,spool,sky){
    clock=beat;orbit=plate;
    const x=2*plate.dx,y=2*plate.dy;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
    if(closeUp){
      g.translate(820,820);g.scale(1.88,1.88);g.translate(-820,-776);
    }
    g.drawImage(plate.outer,0,0);
    g.drawImage(spool,(canvas.width-spool.width)/2,y);
    g.drawImage(ink,x,y);
    g.drawImage(sky,x,y);
    range.max=beat.duration-.00001;
    range.value=beat.time;
    range.style.setProperty('--progress',100*beat.time/beat.duration+'%');
    $('#time').textContent=beat.time.toFixed(2)+' s';
    range.setAttribute('aria-valuetext',(beat.full?'双轮':'常轮')+' '+beat.time.toFixed(2)+' 秒');
    for(const button of moments){
      const on=study.paused&&beat.full&&Math.abs(Number(button.dataset.age)-beat.age)<.001;
      if(button.getAttribute('aria-pressed')!==String(on))button.setAttribute('aria-pressed',on);
    }
  }
};
function reflect(){
  $('#play').classList.toggle('paused',study.paused);
  $('#play').setAttribute('aria-label',study.paused?'播放':'暂停');
  $('#cycle').textContent=study.continuous?'连映':'间歇';
}
function setPaused(value){
  study.paused=value;reflect();reader?.sync();
}
function seek(time,pause=true){
  if(!reader)return;
  setPaused(pause);
  reader.seek(time);
}
function at(seconds){
  return orbit.advance(clock.begin,Math.max(0,Math.min(seconds,clock.duration-.00001)));
}
function start(dir){
  return clock.firstRay+(dir===1?0:2*clock.cycle);
}
function step(dir){
  if(!reader)return;
  // 按原速三十分之一秒步进，允许越过轮次交界。
  const time=clock.time+dir/30;
  if(time>=0)return seek(orbit.advance(clock.begin,time));
  let end=clock.begin;
  if(end<clock.firstRay+.001)end=clock.firstRay+(study.continuous?4:8)*clock.cycle;
  const prev=orbit.timing(end-.001);
  seek(orbit.advance(prev.begin,prev.duration+time));
}

for(const button of moments)button.onclick=()=>{
  if(reader)seek((clock.full?clock.begin:start(1))+Number(button.dataset.age));
};
range.oninput=()=>{if(reader)seek(at(range.valueAsNumber))};
$('#play').onclick=()=>{if(reader)seek(clock.begin+clock.age,!study.paused)};
$('#prev').onclick=()=>step(-1);
$('#next').onclick=()=>step(1);
$('#zoom').onclick=e=>{
  closeUp=!closeUp;
  $('.lens').classList.toggle('close',closeUp);
  const button=e.currentTarget;
  button.setAttribute('aria-pressed',closeUp);
  button.textContent=closeUp?'全轨':'近看';
  if(reader)reader.seek(clock.begin+clock.age);
};
$('#replay').onclick=()=>{if(reader)seek(start(1),false)};
$('#reverse').onclick=()=>{if(reader)seek(start(-clock.dir)+clock.age,study.paused)};
$('#cycle').onclick=()=>{
  if(!reader)return;
  study.continuous=!study.continuous;
  seek(study.continuous?start(1):clock.firstRay+clock.cycle*4,false);
};
for(const button of document.querySelectorAll('[data-speed]'))button.onclick=()=>{
  study.speed=Number(button.dataset.speed);
  for(const other of button.parentElement.children)other.setAttribute('aria-pressed',button===other);
  setPaused(false);
};
$('#return').onclick=()=>study.open?.();
document.addEventListener('keydown',e=>{
  if(!reader||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
  }else if(e.key===' '&&!e.target.closest('a,button')){
    e.preventDefault();$('#play').click();
  }
});
motion.addEventListener('change',e=>{if(e.matches)setPaused(true)});
frame.orbitStudy=study;
frame.src='book.html';

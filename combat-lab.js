'use strict';
const $=id=>document.getElementById(id);
const left=$('left'),right=$('right'),arena=$('arena');
const moves=[
  ['Idle','Ready stance','idle','',0,'idle'],
  ['Jab','Rearrange equation','attack','punch',1,'punch'],
  ['Stance kick','Choose multiplier','kick','kick',1,'kick'],
  ['Heavy strike','Clear denominators','attack','metal-impact',1,'heavy'],
  ['Roundhouse','Distribute multiplier','kick','kick',1,'roundhouse'],
  ['Double palm','Add equations','attack','punch',2,'palm'],
  ['Energy blast','Eliminate variable','attack','energy-blast',1,'blast'],
  ['Uppercut','Inverse operations','attack','punch',1,'uppercut'],
  ['Rapid punches','Substitute value','attack','punch',3,'rapid'],
  ['Flying kick','Solve remaining variable','kick','kick',1,'flying'],
  ['Knock out','Correct ordered pair','kick','knockout',1,'knockout'],
  ['Counterattack','First incorrect answer','attack','error',1,'counter'],
  ['Golden Glove','Victory','idle','reward',0,'victory']
];
let generation=0,animations=[],sounds=[],track,idleTimer=null,idleActors=[];
function fighterKey(el){return el===left?$('player').value:$('enemy').value;}
function pose(el,name,frame){
  const key=fighterKey(el),img=el.querySelector('img');
  if(['male','female','robot'].includes(key)){
    const action={attack:'punch',hurt:'hit',down:'hit'}[name]||name;
    const index=frame||({idle:1,attack:3,punch:3,kick:3,flying:3,hurt:1,hit:1,down:4}[name]||1);
    img.src=`./lab-sprites/sheets/${key}/${action}/${index}.png`;
  }else{
    img.src=`./lab-sprites/${key}-${name}.png`;
  }
}
function sound(name){if(!name||!$('sfx').checked)return;const a=new Audio(`./audio/${name}.ogg`);a.volume=.55;sounds.push(a);a.onended=()=>sounds=sounds.filter(x=>x!==a);a.play().catch(()=>{});}
function music(){if(track){track.pause();track=null;}if(!$('music').checked)return;track=new Audio(`./audio/${$('enemy').value==='boss'?'boss':'battle'}-music.mp3`);track.loop=true;track.volume=.23;track.play().catch(()=>{});}
function stopIdle(){if(idleTimer){clearInterval(idleTimer);idleTimer=null;}idleActors=[];}
function startIdle(actors=[left,right]){
  stopIdle();idleActors=actors;let tick=0;
  const poses=[
    {frame:1,x:0,y:0,turn:-1.4,scale:1},
    {frame:2,x:2,y:-5,turn:0,scale:1.015},
    {frame:3,x:0,y:-2,turn:1.4,scale:1.01},
    {frame:4,x:-2,y:1,turn:0,scale:1}
  ];
  const step=()=>{
    const p=poses[tick++%poses.length];
    for(const el of idleActors){
      pose(el,'idle',p.frame);
      const factor=fighterKey(el)==='robot'?.78:1;
      el.style.transform=`translate(${p.x*factor}px,${p.y*factor}px) rotate(${p.turn*factor}deg) scale(${p.scale})`;
    }
  };
  step();idleTimer=setInterval(step,300);
}
function clean(){stopIdle();generation++;animations.forEach(a=>a.cancel());animations=[];sounds.forEach(a=>a.pause());sounds=[];left.style.transform='';right.style.transform='';$('impact').style.opacity=0;$('projectile').style.opacity=0;}
function reset(animateIdle=true){clean();right.classList.toggle('boss',$('enemy').value==='boss');right.classList.toggle('robot',$('enemy').value==='robot');pose(left,'idle');pose(right,'idle');$('caption').textContent='READY';$('status').textContent='Ready to test.';$('status').dataset.state='';arena.style.backgroundImage=`url(${$('enemy').value==='boss'?'./boss/final_arena.png':'./core/main_arena.png'})`;if(animateIdle)startIdle();}
function animate(el,frames,ms,easing='ease-in-out'){
  const a=el.animate(frames,{duration:ms/Number($('speed').value),easing,fill:'none'});animations.push(a);
  return a.finished.then(()=>{a.cancel();animations=animations.filter(x=>x!==a);}).catch(()=>{});
}
function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms/Number($('speed').value)));}
async function animateSprite(el,action,frames,duration,valid){
  const key=fighterKey(el);
  if(!['male','female','robot'].includes(key)){await wait(duration);return;}
  const frameTime=duration/frames.length;
  for(const frame of frames){if(!valid())return;pose(el,action,frame);await wait(frameTime);}
}
function actionFor(kind){
  if(kind==='flying')return 'flying';
  if(['kick','roundhouse','knockout'].includes(kind))return 'kick';
  return 'punch';
}
async function doMove(move){
  reset(false);const token=generation;const [label,description,stance,sfx,count,kind]=move;
  const reverse=kind==='counter',attacker=reverse?right:left,target=reverse?left:right,dir=reverse?-1:1;
  const valid=()=>token===generation;$('caption').textContent=label.toUpperCase();$('status').textContent=description;$('status').dataset.state='busy';
  if(kind==='victory'){
    sound(sfx);await animate(left,[{transform:'translateY(0)'},{transform:'translateY(-26px) rotate(-5deg)'},{transform:'translateY(0)'}],620);
    if(valid()){$('status').textContent=description+' · animation complete';$('status').dataset.state='';startIdle();}return;
  }
  for(let hit=0;hit<count;hit++){
    if(!valid())return;
    pose(attacker,'idle');sound('swoosh');
    const windup=kind==='heavy'?140:kind==='roundhouse'?110:90;
    await animate(attacker,[{transform:'translate(0,0)'},{transform:`translate(${-dir*18}px,${kind==='flying'?-10:kind==='uppercut'?7:0}px) scale(.97)`},{transform:'translate(0,0)'}],windup);
    if(!valid())return;
    const action=actionFor(kind);pose(attacker,stance);pose(target,'hurt');sound(sfx);
    const dist=arena.clientWidth*(kind==='flying'?.28:kind==='roundhouse'?.23:kind==='heavy'?.2:.17);
    const lift=kind==='flying'?-52:kind==='kick'?-24:kind==='roundhouse'?-32:kind==='uppercut'?-34:kind==='knockout'?-22:0;
    const rotate=kind==='roundhouse'?dir*13:kind==='flying'?dir*-8:kind==='heavy'?dir*5:0;
    if(kind==='blast'){
      const bolt=$('projectile');bolt.style.left=reverse?'71%':'24%';bolt.style.top='47%';bolt.style.opacity=1;
      await animate(bolt,[{transform:'translateX(0) scale(.65)',opacity:1},{transform:`translateX(${dir*arena.clientWidth*.4}px) scale(1.35)`,opacity:1},{transform:`translateX(${dir*arena.clientWidth*.43}px) scale(1.8)`,opacity:0}],390,'cubic-bezier(.2,.8,.2,1)');
      bolt.style.opacity=0;
      if(!valid())return;
      pose(target,'hurt');
      await Promise.all([animate(target,[{transform:'translateX(0)'},{transform:`translateX(${dir*32}px) rotate(${dir*9}deg)`},{transform:'translateX(0)'}],360),flashImpact(reverse)]);
    }else{
      const travel=kind==='flying'?dist:kind==='roundhouse'?dist:kind==='knockout'?dist*.92:dist;
      const duration=kind==='heavy'?680:kind==='flying'?650:560;
      await Promise.all([
        animate(attacker,[{transform:'translate(0,0)'},{transform:`translate(${dir*travel*.28}px,${lift}px) rotate(${rotate}deg) scale(1.04)`},{transform:`translate(${dir*travel}px,${lift}px) rotate(${rotate}deg) scale(1.02)`},{transform:'translate(0,0)'}],duration),
        animateSprite(attacker,action,[2,3,4],duration,valid),
        animate(target,[{transform:'translateX(0)'},{transform:`translateX(${dir*34}px) rotate(${dir*8}deg)`},{transform:'translateX(0)'}],360),
        flashImpact(reverse)
      ]);
    }
    if(!valid())return;
    if(hit<count-1){pose(attacker,'idle');pose(target,'idle');await wait(100);}
  }
  if(kind==='knockout'){
    pose(target,'down');await animate(target,[{transform:'rotate(0) translateY(0)'},{transform:`rotate(${dir*18}deg) translateY(18px)`}],330);
    pose(attacker,'idle');
  }else{pose(attacker,'idle');pose(target,'idle');}
  if(valid()){$('status').textContent=description+' · animation complete';$('status').dataset.state='';startIdle(kind==='knockout'?[attacker]:[left,right]);}
}
function flashImpact(reverse){const fx=$('impact');fx.style.left=reverse?'22%':'63%';return animate(fx,[{opacity:0,transform:'scale(.25) rotate(-15deg)'},{opacity:1,transform:'scale(1) rotate(8deg)'},{opacity:0,transform:'scale(1.6) rotate(18deg)'}],300,'ease-out');}
for(const move of moves){const button=document.createElement('button');button.type='button';button.textContent=move[0];const sub=document.createElement('small');sub.textContent=move[1];button.append(sub);button.onclick=()=>doMove(move);$('moves').append(button);}
$('reset').onclick=reset;$('player').onchange=reset;$('enemy').onchange=()=>{reset();music();};$('music').onchange=music;reset();

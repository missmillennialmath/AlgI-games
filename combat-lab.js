'use strict';
const $=id=>document.getElementById(id), left=$('left'),right=$('right'),arena=$('arena');
const moves=[['Idle','Ready stance','idle','',0],['Jab','Rearrange equation','attack','punch',1],['Stance kick','Choose multiplier','kick','kick',1],['Heavy strike','Clear denominators','attack','metal-impact',1],['Roundhouse','Distribute multiplier','kick','kick',1],['Double palm','Add equations','attack','punch',2],['Energy blast','Eliminate variable','attack','energy-blast',1],['Uppercut','Inverse operations','attack','punch',1],['Rapid punches','Substitute value','attack','punch',3],['Flying kick','Solve remaining variable','kick','kick',1],['Finisher','Correct ordered pair','kick','knockout',1],['Counterattack','First incorrect answer','attack','error',1],['Knockout','Second incorrect answer','kick','defeat',1],['Golden Glove','Victory','idle','reward',0]];
let generation=0,animations=[],sounds=[],track;
function fighterKey(el){return el===left?$('player').value:$('enemy').value;}
function spriteKey(key){if(key==='female')return 'male';if(key==='male')return 'female';return key;}
function pose(el,p){
  const key=fighterKey(el), source=spriteKey(key);
  // The warrior's alternate exports omit body pieces; keep its complete idle
  // silhouette and animate the assembled body as one unit.
  if(key==='robot')p='idle';
  // Lord Coefficius's hurt export is unusually wide and has a stray red strip.
  if(key==='boss' && p==='hurt')p='idle';
  // The male apprentice's kick, hurt, and down exports are cropped or mislabeled.
  if(key==='male' && ['kick','hurt','down'].includes(p))p='idle';
  el.querySelector('img').src=`lab-sprites/${source}-${p}.png`;
}
function play(name){if(!name||!$('sfx').checked)return;let a=new Audio(`audio/${name}.ogg`);a.volume=.55;sounds.push(a);a.onended=()=>sounds=sounds.filter(x=>x!==a);a.play().catch(()=>{});}
function music(){if(track)track.pause();if(!$('music').checked)return;track=new Audio(`audio/${$('enemy').value==='boss'?'boss':'battle'}-music.mp3`);track.loop=true;track.volume=.23;track.play().catch(()=>{});}
function reset(){generation++;animations.forEach(a=>a.cancel());animations=[];sounds.forEach(a=>a.pause());sounds=[];left.classList.remove('punching');right.classList.remove('punching');right.classList.toggle('boss',$('enemy').value==='boss');right.classList.toggle('robot',$('enemy').value==='robot');pose(left,'idle');pose(right,'idle');$('caption').textContent='READY';$('status').textContent='Ready to test.';arena.backgroundImage=`url(${$('enemy').value==='boss'?'boss/final_arena.png':'core/main_arena.png'})`;const bolt=$('projectile');bolt.style.opacity=0;}
function animate(el,frames,ms){let a=el.animate(frames,{duration:ms/Number($('speed').value),easing:'ease-in-out'});animations.push(a);return a.finished.then(()=>{a.cancel();animations=animations.filter(x=>x!==a);}).catch(()=>{});}
async function run(m){
  reset();let token=generation;let [name,math,p,sound,hits]=m;let reverse=['Counterattack','Knockout'].includes(name),attacker=reverse?right:left,target=reverse?left:right,sign=reverse?-1:1;let valid=()=>token===generation;
  $('caption').textContent=name.toUpperCase();$('status').textContent=math;
  if(!hits){play(sound);await animate(left,[{transform:'translateY(0)'},{transform:'translateY(-12px)'},{transform:'translateY(0)'}],650);return;}
  const distance=arena.clientWidth*(name==='Energy blast'?.04:name==='Flying kick'?.32:name==='Roundhouse'?.26:name==='Heavy strike'?.28:.24)*sign;
  const windup=name==='Heavy strike'?170:name==='Roundhouse'?120:name==='Flying kick'?140:100;
  for(let i=0;i<hits;i++){
    if(!valid())return;
    pose(attacker,'idle');
    play('swoosh');
    const crouch=name==='Flying kick'?-24:name==='Uppercut'?12:name==='Heavy strike'?8:0;
    await animate(attacker,[{transform:'translate(0,0)'},{transform:`translate(${-sign*18}px,${crouch}px) scale(.98)`},{transform:'translate(0,0)'}],windup);
    if(!valid())return;
    if(name==='Energy blast'){
      const bolt=$('projectile');bolt.style.left=reverse?'72%':'25%';bolt.style.top='48%';bolt.style.opacity=1;
      play(sound);
      await animate(bolt,[{transform:'translateX(0) scale(.7)',opacity:1},{transform:`translateX(${sign*arena.clientWidth*.39}px) scale(1.25)`,opacity:1},{transform:`translateX(${sign*arena.clientWidth*.42}px) scale(1.8)`,opacity:0}],360);
      if(!valid())return;bolt.style.opacity=0;
    } else {
        pose(attacker,p);pose(target,'hurt');
      if(p==='attack' && fighterKey(attacker)!=='robot')attacker.classList.add('punching');
      play(sound);
      const travel=name==='Flying kick'?distance:name==='Roundhouse'?distance:name==='Counterattack'?distance:name==='Knockout'?distance:distance;
      const lift=name==='Flying kick'?-90:name==='Stance kick'?-52:name==='Uppercut'?-48:name==='Roundhouse'?-38:0;
      const angle=name==='Roundhouse'?sign*28:name==='Stance kick'?sign*12:name==='Heavy strike'?sign*8:0;
      $('impact').style.left=reverse?'24%':'65%';
      await Promise.all([
        animate(attacker,[{transform:'translate(0,0)'},{transform:`translate(${travel*.28}px,${lift}px) rotate(${angle}deg) scale(1.04)`},{transform:`translate(${travel}px,${lift}px) rotate(${angle}deg) scale(1.02)`},{transform:'translate(0,0)'}],name==='Heavy strike'?760:name==='Flying kick'?700:650),
        animate(target,[{transform:'translateX(0)'},{transform:`translateX(${sign*35}px) rotate(${sign*8}deg)`},{transform:'translateX(0)'}],400),
        animate($('impact'),[{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1.5)'},{opacity:0,transform:'scale(2)'}],330)
      ]);
      if(!valid())return;
    }
    attacker.classList.remove('punching');pose(attacker,'idle');pose(target,'idle');
  }
  if(['Finisher','Knockout'].includes(name)){
    const key=fighterKey(target);
    if(key==='robot'){
      await animate(target,[{transform:'rotate(0) scale(1)'},{transform:`rotate(${sign*70}deg) scale(.85) translateY(24px)`}],350);
    }else{
      pose(target,'down');
      await animate(target,[{transform:'rotate(0)'},{transform:`rotate(${sign*12}deg) translateY(12px)`}],250);
    }
  }
  $('status').textContent=math+' · animation complete';
}
for(const m of moves){let b=document.createElement('button');b.textContent=m[0];let s=document.createElement('small');s.textContent=m[1];b.append(s);b.onclick=()=>run(m);$('moves').append(b);}
$('reset').onclick=reset;$('player').onchange=reset;$('enemy').onchange=()=>{reset();music()};$('music').onchange=music;reset();

/* ERXNZ SHADOW GUARD - everything runs locally in your browser.
   The password is never sent, stored, or logged anywhere. */
(()=>{
'use strict';
const $=i=>document.getElementById(i);
const COMMON=['password','passw0rd','123456','12345678','123456789','1234567890','qwerty','qwertyuiop','abc123','letmein','welcome','admin','administrator','login','iloveyou','monkey','dragon','football','baseball','master','shadow','sunshine','princess','superman','batman','trustno1','whatever','freedom','hello','secret','guest','default','changeme','111111','000000','1q2w3e','minecraft','pokemon','naruto','anime','cyber'];
const ROWS=['qwertyuiop','asdfghjkl','zxcvbnm','1234567890'],LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s','!':'i'};
const LV=[
 {n:'Waiting for input',m:'idle',t:"Type a password and I'll analyze it. Nothing leaves your device."},
 {n:'Very Weak',m:'vweak',t:"Danger! This could be cracked almost instantly."},
 {n:'Weak',m:'weak',t:"I'm worried... add more length and variety."},
 {n:'Medium',m:'med',t:"Not bad. Let me focus - a few upgrades will help."},
 {n:'Strong',m:'strong',t:"Solid work! I feel confident about this one."},
 {n:'Very Strong',m:'max',t:"Shadow Guard approved! Still, use a unique password for every account."}];
const SUG={len:'Use at least 12 characters (14 or more is even better).',up:'Add an uppercase letter.',lo:'Add a lowercase letter.',num:'Add a number.',sym:'Add a special character such as ! ? # or _.',rep:'Avoid repeating the same character three times in a row.',seq:'Avoid sequences (abc, 123) and keyboard runs (qwer, asdf).',com:'Avoid common words and passwords, even with swaps like p@ssw0rd.'};

function analyze(p){
  const L=p.length;if(!L)return null;
  const has={lower:/[a-z]/.test(p),upper:/[A-Z]/.test(p),num:/\d/.test(p),sym:/[^A-Za-z0-9]/.test(p)};
  const pool=(has.lower?26:0)+(has.upper?26:0)+(has.num?10:0)+(has.sym?33:0);
  const low=p.toLowerCase(),norm=low.replace(/[013457@$!]/g,c=>LEET[c]);
  const rep=/(.)\1{2,}/.test(p);
  let seq=false,run=1,pd=0;
  for(let i=1;i<L;i++){const d=low.charCodeAt(i)-low.charCodeAt(i-1);
    if(Math.abs(d)===1&&(run===1||d===pd)){run++;pd=d;if(run>=3)seq=true}else{run=Math.abs(d)===1?2:1;pd=d}}
  let kb=false;
  for(const r of ROWS)for(const s of [r,[...r].reverse().join('')])for(let i=0;i+4<=s.length;i++)if(low.includes(s.substr(i,4)))kb=true;
  const exact=COMMON.includes(low)||COMMON.includes(norm);
  const word=exact?null:COMMON.find(w=>w.length>=4&&norm.includes(w));
  const year=/(19|20)\d{2}/.test(p);
  const uni=new Set(p).size,dup=L-uni;
  const eff=Math.max(1,uni+dup*.25-(seq?3:0)-(kb?3:0)-(word?4:0)-(year?2:0));
  const entropy=exact?Math.log2(COMMON.length*100):(pool?eff*Math.log2(pool):0);
  let score=Math.min(100,Math.round(entropy));
  if(L<8)score=Math.min(score,35);else if(L<12)score=Math.min(score,70);else if(L<14)score=Math.min(score,84);
  if(exact)score=Math.min(score,8);else if(word)score=Math.min(score,40);
  const lvl=score<25?1:score<45?2:score<65?3:score<85?4:5;
  const checks={len:L>=12,up:has.upper,lo:has.lower,num:has.num,sym:has.sym,rep:!rep,seq:!seq&&!kb,com:!exact&&!word};
  const warn=[];
  if(exact)warn.push('This is a very common password. Attackers try it first.');
  if(word)warn.push('Contains the common word "'+word+'" (even with character swaps).');
  if(rep)warn.push('Repeated characters make guessing easier.');
  if(seq)warn.push('Sequential characters detected (like abc or 123).');
  if(kb)warn.push('Predictable keyboard pattern detected (like qwer).');
  if(year)warn.push('Looks like it contains a year, which is a predictable pattern.');
  if(/^\d+$/.test(p))warn.push('Only digits: this is easy to brute-force.');
  const sug=Object.keys(checks).filter(k=>!checks[k]).map(k=>SUG[k]);
  if(lvl<5&&L<16)sug.push('Try a passphrase of 4 or more random words.');
  sug.push('Use a unique password per account and turn on 2-step login.');
  return{L,uni,entropy,score,lvl,checks,warn,sug};
}
function crackTime(bits){ // average guesses = 2^(bits-1) at 10 billion guesses/second
  const s=Math.pow(2,Math.max(0,bits-1))/1e10;
  if(s<1)return 'under a second';if(s<60)return Math.round(s)+' seconds';
  if(s<3600)return Math.round(s/60)+' minutes';if(s<86400)return Math.round(s/3600)+' hours';
  if(s<2592000)return Math.round(s/86400)+' days';
  const y=s/31557600;if(y<1)return Math.round(s/2592000)+' months';
  if(y<1000)return Math.round(y).toLocaleString()+' years';if(y<1e6)return Math.round(y/1000).toLocaleString()+' thousand years';
  return 'millions of years or more';
}
// ----- particles & burst effect -----
const cv=$('fx'),cx=cv.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=0,H=0,dots=[],burst=[],live=true;
function size(){W=cv.width=innerWidth;H=cv.height=innerHeight;dots=[];const n=reduce?0:Math.min(55,innerWidth/14|0),col=['#2fd4ff','#b13cff','#4d7cff'];
  for(let i=0;i<n;i++)dots.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2+.6,vx:(Math.random()-.5)*.25,vy:-(Math.random()*.3+.08),c:col[i%3]})}
function frame(){if(!live)return;cx.clearRect(0,0,W,H);
  for(const d of dots){d.x+=d.vx;d.y+=d.vy;if(d.y<-5){d.y=H+5;d.x=Math.random()*W}cx.globalAlpha=.6;cx.fillStyle=d.c;cx.beginPath();cx.arc(d.x,d.y,d.r,0,7);cx.fill()}
  for(let i=burst.length-1;i>=0;i--){const b=burst[i];b.x+=b.vx;b.y+=b.vy;b.vy+=.12;b.l--;if(b.l<=0){burst.splice(i,1);continue}cx.globalAlpha=Math.min(1,b.l/25);cx.fillStyle=b.c;cx.fillRect(b.x,b.y,4,4)}
  cx.globalAlpha=1;requestAnimationFrame(frame)}
function celebrate(){const r=$('char').getBoundingClientRect(),c=['#2fd4ff','#b13cff','#fff','#ffd54a'];
  for(let i=0;i<46;i++){const a=Math.random()*6.28,s=2+Math.random()*5;burst.push({x:r.left+r.width/2,y:r.top+r.height*.45,vx:Math.cos(a)*s,vy:Math.sin(a)*s-2,l:55+Math.random()*30,c:c[i%4]})}}
document.addEventListener('visibilitychange',()=>{live=!document.hidden;if(live)frame()});
addEventListener('resize',size);size();frame();
// ----- UI -----
const app=$('app'),ch=$('char'),inp=$('inp');let shown=0,tok=0,maxed=false,tt;
function tween(to){const from=shown,t0=performance.now(),my=++tok;
  (function f(t){if(my!==tok)return;const k=Math.min(1,(t-t0)/450);shown=Math.round(from+(to-from)*k);$('score').textContent=shown;if(k<1)requestAnimationFrame(f)})(t0)}
const li=(a)=>a.map(t=>{const e=document.createElement('li');e.textContent=t;return e});
function render(a){
  const lv=a?a.lvl:0,score=a?a.score:0;
  app.dataset.lvl=lv;ch.dataset.mood=LV[lv].m;$('lvlName').textContent=LV[lv].n;$('bubble').textContent=LV[lv].t;
  $('bar').style.width=score+'%';$('ring').style.strokeDashoffset=276.5*(1-score/100);tween(score);
  $('sEnt').textContent=a?Math.round(a.entropy)+' bits':'-';$('sTime').textContent=a?crackTime(a.entropy):'-';$('sLen').textContent=a?a.L:0;$('sUni').textContent=a?a.uni:0;
  document.querySelectorAll('#chk li').forEach(e=>{e.className=a?(a.checks[e.dataset.k]?'ok':'bad'):''});
  $('warnBox').classList.toggle('hid',!(a&&a.warn.length));$('warn').replaceChildren(...li(a?a.warn:[]));
  $('sug').replaceChildren(...li(a?a.sug:['Start typing to get personalized advice.']));
  if(lv===5&&!maxed&&!reduce)celebrate();maxed=lv===5;
}
inp.addEventListener('input',()=>{
  render(analyze(inp.value));ch.classList.add('typ');clearTimeout(tt);tt=setTimeout(()=>ch.classList.remove('typ'),300);
  document.querySelector('.pupils').style.transform='translate('+((inp.value.length%5)-2)*1.2+'px,2px)';
});
$('bShow').addEventListener('click',()=>{const s=inp.type==='password';inp.type=s?'text':'password';$('bShow').textContent=s?'Hide':'Show';$('bShow').setAttribute('aria-pressed',s)});
$('bClear').addEventListener('click',()=>{inp.value='';render(null);inp.focus()});
$('bReset').addEventListener('click',()=>{inp.value='';inp.type='password';$('bShow').textContent='Show';$('bShow').setAttribute('aria-pressed','false');burst.length=0;maxed=false;render(null);document.querySelector('.pupils').style.transform='';inp.blur()});
addEventListener('pagehide',()=>{inp.value=''});
render(null);
setTimeout(()=>{const b=$('boot');b.classList.add('off');setTimeout(()=>b.remove(),700)},1700);
})();

const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a), lcm=(a,b)=>Math.abs(a*b)/gcd(a,b);
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const nz=()=>[-4,-3,-2,-1,1,2,3,4][rand(0,7)];
function generate(level,big){for(let tries=0;tries<10000;tries++){let a=nz(),b=nz(),d=nz(),e=nz(); if(level===6)level=rand(1,5);if(level<=2)d=-a;if(level===3)d=a;if(level===4){d=a*2;if(b===e||b===-e)continue}if(level===5){a=2;d=3;b=4;e=-5}if(a*e-b*d===0)continue;if(level>=3&&(a===-d||b===-e))continue;let x=rand(-6,6),y=rand(-6,6),r=[[a,b,a*x+b*y],[d,e,d*x+e*y]],den=big?[rand(2,5),rand(2,5)]:[1,1];if(lcm(...den)>20)continue;return {r,den,x,y,level};}throw Error('generator exhausted')}
function parse(s){s=s.trim().replace(/−/g,'-');if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\s*\/\s*[+-]?\d+(?:\.\d*)?)?$/.test(s))return NaN;let [a,b='1']=s.split('/').map(Number);return a/Number(b)}
const eq=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<1e-8;
function format(n,d=1){let g=gcd(n,d);return d/g===1?String(n/g):`${n/g}/${d/g}`}
function line(r,d=1,reverse=false){let [a,b,c]=r;let term=(n,v)=>`${format(n,d)}${v}`;let parts=reverse?[[b,'y'],[a,'x']]:[[a,'x'],[b,'y']];return term(...parts[0])+(parts[1][0]<0?' − ':' + ')+term(Math.abs(parts[1][0]),parts[1][1])+' = '+format(c,d)}
if(typeof module!=='undefined')module.exports={generate,parse,eq,lcm};

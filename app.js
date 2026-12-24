const $=i=>document.getElementById(i),get=(k,d)=>{try{return JSON.parse(localStorage[k])}catch{return d}},put=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
const P=[['goal','Target goal',100000,1],['start','Starting principal',5000,1],['monthly','Monthly savings',500,1],['ret','Annual gross return %',9,0,0,25],['step','Annual contribution step-up %',5,0,0,30],['inf','Annual inflation %',4,0,0,25],['fee','Fees and tax drag %',1.5,0,0,10],['years','Years (horizon or target date)',10,0,1,40]];
const Q=[['price','Property price',150000,1],['down','Down payment %',20],['rate','Mortgage or plan interest %',12],['term','Repayment years',20],['rent','Monthly rent',1200,1],['exp','Monthly expenses',200,1],['vac','Vacancy %',8],['app','Yearly appreciation %',5]];
const all=[...P,...Q],money=all.filter(a=>a[3]).map(a=>a[0]);
let S=get('state',null),first=!S;S=S||{cur:'USD',v:Object.fromEntries(all.map(a=>[a[0],a[2]])),mode:'time',theme:'gold',fn:'ApexWealth Pro',fc:'',gap:3};
let FX=get('fx',null),last='monthly',R;
const num=s=>parseFloat(String(s).replace(/,/g,''))||0,fmt=n=>Math.round(n).toLocaleString('en-US');
const cash=n=>{try{return new Intl.NumberFormat('en',{style:'currency',currency:S.cur,maximumFractionDigits:0}).format(n)}catch{return S.cur+' '+fmt(n)}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function field([id,l,,m,min,max]){return `<label for="${id}">${l}</label><input id="${id}" inputmode="decimal">`+(max?`<input type="range" id="${id}_r" min="${min}" max="${max}" step="0.5" aria-label="${l}">`:'')}
$('f').innerHTML=P.map(field).join('');$('pf').innerHTML=Q.map(field).join('');
function fill(){all.forEach(([id,,,m])=>{const v=S.v[id];$(id).value=m?v.toLocaleString('en-US',{maximumFractionDigits:2}):v;if($(id+'_r'))$(id+'_r').value=v});['mode','theme','fn','fc','gap'].forEach(k=>$(k).value=S[k])}
function sim(months,monthly=S.v.monthly,ret=S.v.ret){const v=S.v,r=(ret-v.fee)/1200;let b=v.start,c=v.start,m=monthly,out=[{n:0,b,c,real:b}];
for(let i=1;i<=months;i++){if(i>1&&(i-1)%12==0)m*=1+v.step/100;b=b*(1+r)+m;c+=m;out.push({n:i,b,c,real:b/Math.pow(1+v.inf/100,i/12)})}return out}
function need(ret){const n=Math.round(S.v.years*12),end=m=>sim(n,m,ret)[n].b;if(end(0)>=S.v.goal)return 0;let lo=0,hi=S.v.goal;for(let i=0;i<50;i++){const x=(lo+hi)/2;end(x)<S.v.goal?lo=x:hi=x}return hi}
const eta=ret=>{const h=sim(1200,S.v.monthly,ret).find(p=>p.b>=S.v.goal);return h?`${h.n/12|0}y ${h.n%12}m`:'Over 100y'};
function calc(){const v=S.v;v.years=Math.min(Math.max(v.years,1),60);const solve=S.mode=='save',m=solve?need(v.ret):v.monthly;R=sim(Math.round(v.years*12),m);const e=R.at(-1);
$('kl1').textContent=solve?'Save monthly':'Time to goal';$('k1').textContent=solve?cash(m):eta(v.ret);$('kl2').textContent=`Value in ${v.years} years`;$('k2').textContent=cash(e.b);
$('tb').innerHTML='<tr><th>Year</th><th>Value</th><th>Real</th><th>Paid in</th></tr>'+R.filter(p=>p.n&&(p.n%12==0||p==e)).map(p=>`<tr><td>${+(p.n/12).toFixed(1)}</td><td>${fmt(p.b)}</td><td>${fmt(p.real)}</td><td>${fmt(p.c)}</td></tr>`).join('');
const sc=[['Conservative',v.ret-S.gap],['Base',v.ret],['Aggressive',v.ret+S.gap]].map(([n,r])=>{const s=sim(R.length-1,solve?need(r):v.monthly,r).at(-1);return[n,r+'%',solve?fmt(need(r)):eta(r),fmt(s.b),fmt(s.real)]});
$('cmp').innerHTML=['Scenario','Return',solve?'Monthly':'Time','Value','Real'].map((h,i)=>'<tr><th>'+h+'</th>'+sc.map(s=>(i?'<td>':'<th>')+s[i]+(i?'</td>':'</th>')).join('')+'</tr>').join('');
prop();$('firm').textContent=S.fn;$('curB').textContent=S.cur;document.documentElement.dataset.t=S.theme;put('state',S);draw()}
function prop(){const v=S.v,dp=v.price*v.down/100,loan=Math.max(v.price-dp,0),r=v.rate/1200,n=v.term*12,pay=!n?0:r?loan*r/(1-Math.pow(1+r,-n)):loan/n;
const noi=v.rent*(1-v.vac/100)-v.exp,cf=noi-pay,y=Math.min(10,v.term),k=y*12,left=r?loan*Math.pow(1+r,k)-pay*(Math.pow(1+r,k)-1)/r:loan-pay*k,val=t=>v.price*Math.pow(1+v.app/100,t),pc=x=>x.toFixed(2)+'%';
$('po').innerHTML=[['Down payment',cash(dp)],['Monthly payment',cash(pay)],['Gross rental yield',pc(v.rent*1200/(v.price||1))],['Net rental yield',pc(noi*1200/(v.price||1))],['Net monthly cash flow',cash(cf)],['Cash-on-cash return',dp?pc(cf*1200/dp):'n/a'],['Value in 5 years',cash(val(5))],['Value in 10 years',cash(val(10))],[`Equity in ${y} years`,cash(val(y)-Math.max(left||0,0))]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}
function draw(at){const c=$('cv'),w=c.clientWidth,h=c.clientHeight,d=devicePixelRatio||1;if(!w)return;c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.scale(d,d);
const top=Math.max(S.v.goal,...R.map(p=>p.b))*1.08||1,X=i=>i/(R.length-1)*w,Y=n=>h-n/top*(h-18)-4,css=k=>getComputedStyle(document.documentElement).getPropertyValue(k);
const line=(f,col,dash=[])=>{g.beginPath();g.setLineDash(dash);g.strokeStyle=col;g.lineWidth=2;R.forEach((p,i)=>g.lineTo(X(i),Y(f(p))));g.stroke()};
line(p=>p.b,css('--a'));line(p=>p.real,css('--ok'));line(p=>p.c,'#888');line(()=>S.v.goal,css('--tx'),[5,5]);g.fillStyle=css('--tx');g.font='12px Arial';g.fillText(cash(top),0,12);
if(at!=null){const p=R[at];line(()=>0,'transparent');g.setLineDash([]);g.fillStyle=css('--a2');g.fillRect(X(at),0,1,h);$('tip').textContent=`Year ${(p.n/12).toFixed(1)}: ${cash(p.b)}, real ${cash(p.real)}, paid in ${cash(p.c)}`}}
const scrub=e=>{const b=$('cv').getBoundingClientRect();draw(Math.round(Math.min(Math.max((e.clientX-b.left)/b.width,0),1)*(R.length-1)))};$('cv').onpointerdown=$('cv').onpointermove=scrub;
document.querySelector('main').addEventListener('input',e=>{const t=e.target,id=t.id.replace('_r','');
if(id in S.v){if(money.includes(id)){const before=t.value.slice(0,t.selectionStart).replace(/[^\d.]/g,'').length;let[a,b]=t.value.replace(/[^\d.]/g,'').split('.');t.value=(a?(+a).toLocaleString('en-US'):'')+(b!=null?'.'+b.slice(0,2):'');let i=0,s=0;while(i<t.value.length&&s<before)if(/[\d.]/.test(t.value[i++]))s++;t.setSelectionRange(i,i)}
S.v[id]=Math.max(num(t.value),0);const o=$(t.id==id?id+'_r':id);if(o)o.value=S.v[id]}else if(id in S)S[id]=id=='gap'?num(t.value):t.value;else return;calc()});
document.addEventListener('focusin',e=>{if(money.includes(e.target.id))last=e.target.id});
$('chips').onclick=e=>{const a=e.target.dataset.v;if(a==null)return;S.v[last]=+a?S.v[last]+ +a:all.find(x=>x[0]==last)[2]*(FX?.[S.cur]||1);fill();calc()};
function setCur(c){if(!FX?.[c]||!FX[S.cur])return false;const k=FX[c]/FX[S.cur];money.forEach(i=>S.v[i]=Math.round(S.v[i]*k*100)/100);S.cur=c;fill();calc();return true}
const names=(()=>{try{return new Intl.DisplayNames(['en'],{type:'currency'})}catch{return{of:c=>c}}})();
function list(){const q=$('q').value.toLowerCase();$('list').innerHTML=Object.keys(FX||{USD:1}).map(c=>[c,names.of(c)]).filter(a=>a.join(' ').toLowerCase().includes(q)).map(([c,n])=>`<button data-c="${c}">${c} ${n}</button>`).join('')||'No match'}
$('curB').onclick=()=>{list();$('dlg').showModal()};$('q').oninput=list;$('x').onclick=()=>$('dlg').close();$('list').onclick=e=>{const c=e.target.dataset.c;if(c){S.picked=1;setCur(c);$('dlg').close()}};
function clients(){const C=get('clients',[]);$('cl').innerHTML=C.length?C.map((c,i)=>`<div class="c">${esc(c.name)}<div class="r" data-i="${i}"><button data-a="load">Load</button><button data-a="ren">Rename</button><button data-a="del">Delete</button></div></div>`).join(''):'<div class="c">No saved clients yet. Enter a name and save the current plan.</div>'}
$('save').onclick=()=>{const name=$('cn').value.trim();if(!name)return $('cn').focus();const C=get('clients',[]).filter(c=>c.name!=name);C.push({name,cur:S.cur,v:S.v,mode:S.mode});put('clients',C);clients()};
$('cl').onclick=e=>{const a=e.target.dataset.a;if(!a)return;const C=get('clients',[]),i=+e.target.parentNode.dataset.i,c=C[i];
if(a=='load'){Object.assign(S,{cur:c.cur,v:{...c.v},mode:c.mode,picked:1});$('cn').value=c.name;fill();calc()}
if(a=='ren'){const n=prompt('New name',c.name);if(n?.trim())c.name=n.trim()}
if(a=='del'&&confirm('Delete '+c.name+'?'))C.splice(i,1);put('clients',C);clients()};
const summary=()=>`${S.fn}\n${$('cn').value?'Client: '+$('cn').value+'\n':''}Goal: ${cash(S.v.goal)}\n${$('kl1').textContent}: ${$('k1').textContent}\n${$('kl2').textContent}: ${$('k2').textContent}\nAfter inflation: ${cash(R.at(-1).real)}\nAssumes ${S.v.ret}% return, ${S.v.fee}% fees/tax, ${S.v.inf}% inflation. Estimates, not guaranteed.\n${S.fc}`;
$('share').onclick=()=>{const text=summary();navigator.share?navigator.share({text}).catch(()=>{}):open('https://wa.me/?text='+encodeURIComponent(text))};
$('csv').onclick=()=>{const q=x=>{x=String(x);if(/^[=+\-@]/.test(x))x="'"+x;return'"'+x.replace(/"/g,'""')+'"'};
const rows=[[S.fn],[S.fc],['Client',$('cn').value],['Currency',S.cur],...P.map(p=>[p[1],S.v[p[0]]]),[$('kl1').textContent,$('k1').textContent],[],['Month','Value','Real value','Paid in'],...R.filter(p=>p.n%12==0||p==R.at(-1)).map(p=>[p.n,...[p.b,p.real,p.c].map(Math.round)])];
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}));a.download='client-report.csv';a.click()};
const tabs=['plan','compare','property','clients','more'];let tab=0;
function go(i){tab=(i+5)%5;tabs.forEach((t,j)=>{$(t).classList.toggle('on',j==tab);$('nav').children[j].classList.toggle('on',j==tab)});scrollTo(0,0);draw()}
$('nav').innerHTML=tabs.map(t=>`<button>${t[0].toUpperCase()+t.slice(1)}</button>`).join('');[...$('nav').children].forEach((b,i)=>b.onclick=()=>go(i));
let sx,sy;addEventListener('touchstart',e=>{sx=e.target.closest('input,canvas,table,dialog,nav')?null:e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
addEventListener('touchend',e=>{if(sx==null)return;const x=e.changedTouches[0].clientX-sx,y=e.changedTouches[0].clientY-sy;if(Math.abs(x)>70&&Math.abs(y)<50&&tab-Math.sign(x)>=0&&tab-Math.sign(x)<5)go(tab-Math.sign(x))});
const json=u=>fetch(u).then(r=>r.json());
async function detect(){for(const u of['https://ipapi.co/json/','https://ipwho.is/'])try{const d=await json(u),c=typeof d.currency=='string'?d.currency:d.currency?.code;if(c)return c}catch{}
const z=Intl.DateTimeFormat().resolvedOptions().timeZone,reg=navigator.language.split('-')[1];return({'Africa/Nairobi':'KES','Asia/Dubai':'AED','Africa/Kampala':'UGX','Africa/Dar_es_Salaam':'TZS','Europe/London':'GBP','Asia/Kolkata':'INR'})[z]||({KE:'KES',US:'USD',AE:'AED',GB:'GBP',NG:'NGN',ZA:'ZAR',IN:'INR',CA:'CAD',AU:'AUD',DE:'EUR',FR:'EUR'})[reg]||'USD'}
(async()=>{fill();calc();clients();go(0);try{const d=await json('https://open.er-api.com/v6/latest/USD');if(d.rates){FX=d.rates;put('fx',FX)}}catch{}
if(!S.picked){const c=await detect();if(!S.picked&&FX&&setCur(FX[c]?c:'USD'))S.picked=1;put('state',S)}})();
addEventListener('resize',()=>draw());$('theme').addEventListener('change',()=>draw());
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');

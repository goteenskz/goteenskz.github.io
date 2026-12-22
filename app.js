{
const CFG={site:'https://goteenskz.github.io/',script:'https://script.google.com/macros/s/AKfycbwXDMZNtOSqDnRvuBYA8A2hzD4wOhaAL_mF0_hW0zrIeQug0oQK56w-UyrZ7sE2tWPiCw/exec'};const T0=Date.now();
const TXT='Го со мной на Xmas Party от Go Teens! 9 января в 17:00, Брусиловского 16.';
const $=id=>document.getElementById(id);
window.addEventListener('error',e=>{const m=$('fm');if(m&&!m.textContent){m.className='msg err';m.textContent='Ошибка на странице: '+(e.message||'неизвестная')+'. Открой сайт в Safari или Chrome'}});
if(!window.IntersectionObserver)window.IntersectionObserver=class{constructor(cb){this.cb=cb}observe(t){this.cb([{isIntersecting:true,target:t}],this)}unobserve(){}disconnect(){}};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const BUILD='1797942614';try{fetch('version.txt?'+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(v=>{v=v.trim();let k='';try{k=sessionStorage.getItem('gt_up')||''}catch(e){}if(/^\d+$/.test(v)&&v!==BUILD&&k!==v&&location.search.indexOf('u='+v)<0){try{sessionStorage.setItem('gt_up',v)}catch(e){}location.replace(location.pathname+'?u='+v+location.hash)}}).catch(()=>{})}catch(e){}
document.documentElement.classList.add('js');
const reduce=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)').matches:false;
const start=new Date('2027-01-09T17:00:00+05:00').getTime();
const pl=(n,a,b,c)=>{const m=n%10,h=n%100;return n+' '+(m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c)};
const w=(n,a,b,c)=>pl(n,a,b,c).split(' ')[1],z=n=>String(n).padStart(2,'0');
const tick=()=>{const ms=start-Date.now();if(ms<=0){$('cdw').hidden=true;$('cd').hidden=false;$('cd').textContent=ms>-4*36e5?'Вечеринка уже идёт':'Спасибо, что были с нами';return}
const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4),sc=Math.floor(ms%6e4/1e3);
$('cD').textContent=z(d);$('cH').textContent=z(h);$('cM').textContent=z(m);$('cS').textContent=z(sc);
$('lD').textContent=w(d,'день','дня','дней');$('lH').textContent=w(h,'час','часа','часов');$('lM').textContent=w(m,'минута','минуты','минут');$('lS').textContent=w(sc,'секунда','секунды','секунд')};
tick();setInterval(tick,1000);
document.querySelectorAll('#h1 .ln').forEach((ln,li)=>{const t=ln.textContent;ln.textContent='';ln.setAttribute('aria-hidden','true');[...t].forEach((c,i)=>{const sp=document.createElement('span');sp.className='ch';sp.textContent=c;sp.style.animationDelay=(.15+li*.25+i*.05)+'s';ln.appendChild(sp)})});
try{const sc=$('snow'),g=sc.getContext('2d'),hero=$('top');if(!g)throw 0;let fl=[],vis=true;
let lw=0;const rs=()=>{if(hero.clientWidth===lw&&fl.length){sc.height=hero.clientHeight*devicePixelRatio;return}lw=hero.clientWidth;sc.width=hero.clientWidth*devicePixelRatio;sc.height=hero.clientHeight*devicePixelRatio;const n=Math.round(hero.clientWidth/14);fl=Array.from({length:n},()=>({x:Math.random(),y:Math.random(),r:.6+Math.random()*1.8,v:.0004+Math.random()*.0009,a:Math.random()*6,o:.25+Math.random()*.55}))};
rs();addEventListener('resize',rs);new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(hero);
const fall=()=>{if(vis&&!reduce){const W=sc.width,H=sc.height,k=devicePixelRatio;g.clearRect(0,0,W,H);for(const f of fl){f.y+=f.v;f.a+=.01;if(f.y>1.02){f.y=-.02;f.x=Math.random()}g.globalAlpha=f.o;g.fillStyle='#fff';g.beginPath();g.arc((f.x+Math.sin(f.a)*.01)*W,f.y*H,f.r*k,0,7);g.fill()}}requestAnimationFrame(fall)};
if(!reduce)fall()}catch(e){}
const cv=$('fx'),cx=cv.getContext('2d');let parts=[],raf=0;
const size=()=>{if(!cx)return;cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio};size();addEventListener('resize',size);
const burst=(x,y,n)=>{if(reduce||!cx)return;const cols=['#e3242b','#ffffff','#1f7a4d','#0e3b2a'];for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=3+Math.random()*8;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-6,r:Math.random()*3,vr:(Math.random()-.5)*.3,s:3+Math.random()*5,c:cols[i%4],life:0})}if(!raf)raf=requestAnimationFrame(loop)};
const loop=()=>{const k=devicePixelRatio;cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.life<200&&p.y<innerHeight+40);
for(const p of parts){p.life++;p.vy+=.22;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;cx.save();cx.translate(p.x*k,p.y*k);cx.rotate(p.r);cx.fillStyle=p.c;const s=p.s*k;cx.beginPath();cx.moveTo(0,-s);cx.lineTo(s*.22,-s*.22);cx.lineTo(s,0);cx.lineTo(s*.22,s*.22);cx.lineTo(0,s);cx.lineTo(-s*.22,s*.22);cx.lineTo(-s,0);cx.lineTo(-s*.22,-s*.22);cx.fill();cx.restore()}
raf=parts.length?requestAnimationFrame(loop):0};
const star=$('star'),slot=$('slot'),hero=$('top');
star.addEventListener('click',()=>{const r=star.getBoundingClientRect();star.classList.remove('spin');void star.offsetWidth;star.classList.add('spin');clearTimeout(star._t);star._t=setTimeout(()=>star.classList.remove('spin'),750);burst(r.left+r.width/2,r.top+r.height/2,90)});
const pin=$('pin'),snow=$('snow'),fos=[...hero.querySelectorAll('.fo')];
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('vis');io.unobserve(x.target)}}),{threshold:.1});
document.querySelectorAll('.rv,.mask').forEach(el=>io.observe(el));
const url=CFG.site;
$('wa').href='https://wa.me/?text='+encodeURIComponent(TXT+' '+url);
$('tg').href='https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(TXT);
let tt;const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3500)};
const copy=async()=>{const v=TXT+' '+url;try{await navigator.clipboard.writeText(v)}catch(e){const a=document.createElement('textarea');a.value=v;a.setAttribute('readonly','');a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();if(!ok){toast('Скопируй ссылку: '+url);return}}toast('Ссылка скопирована, вставь её в чат другу')};
const doShare=async()=>{if(navigator.share){try{await navigator.share({title:'Xmas Party Go Teens',text:TXT,url});return}catch(e){if(e.name==='AbortError')return}}copy()};
$('cp').addEventListener('click',copy);$('shr').addEventListener('click',doShare);
$('share1').addEventListener('click',doShare);
const sel=$('fa');
const ph=$('fp');let pm=null;if(window.IMask){pm=IMask(ph,{mask:'+{7} ({7}00) 000-00-00',lazy:true});ph.addEventListener('focus',()=>{pm.updateOptions({lazy:false});requestAnimationFrame(()=>{const n=pm.value.indexOf('_');if(n>0)ph.setSelectionRange(n,n)})});ph.addEventListener('blur',()=>{if(pm.unmaskedValue.length<=2){pm.updateOptions({lazy:true});pm.value=''}})}
const phoneOk=()=>pm?pm.masked.isComplete:ph.value.replace(/\D/g,'').length>=11;
['fn','fl','fa','fp'].forEach(id=>$(id).addEventListener(id==='fa'?'change':'input',()=>$(id).removeAttribute('aria-invalid')));
let reg=false,heroOut=false,formIn=false;const st=$('stick');
const upd=()=>{const on=heroOut&&!formIn&&!reg;st.classList.toggle('on',on);st.setAttribute('aria-hidden',on?'false':'true')};
new IntersectionObserver(e=>{heroOut=!e[0].isIntersecting;upd()}).observe(document.querySelector('.cta'));
new IntersectionObserver(e=>{formIn=e[0].isIntersecting;upd()},{threshold:.05}).observe($('reg'));
const showTicket=name=>{$('f').style.display='none';$('tkn').textContent=name;$('tk').classList.add('on');$('after').classList.add('on');reg=true;upd()};
const saved=store.get('gt_reg');if(saved)showTicket(saved);
const LT="A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІіЇїЄєҐґ",reW=new RegExp("^["+LT+"]+(?:[-'’]["+LT+"]+)*$");
const nm=v=>{v=v.trim().replace(/\s+/g,' ').replace(/[’`]/g,"'");if(v===v.toLowerCase()||v.slice(1)===v.slice(1).toUpperCase())v=v.toLowerCase();return v.replace(/(^|[-'])(\S)/g,(m,a,b)=>a+b.toUpperCase())};
const chk=(v,w,acc)=>!v?'впиши '+acc:/\s/.test(v)?w+' одним словом'+(w==='имя'?', фамилию впиши в соседнее поле':''):/\d/.test(v)?w+' без цифр':!reW.test(v)?w+' только буквами':v.replace(/[-']/g,'').length<2?w+' от 2 букв':v.length>30?w+' до 30 символов':'';
['fn','fl'].forEach(id=>$(id).addEventListener('blur',()=>{const el=$(id);if(el.value.trim())el.value=nm(el.value)}));
$('fct').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const x=$('fcx'),op=x.hidden;x.hidden=!op;$('fct').setAttribute('aria-expanded',String(op))});$('fc').addEventListener('change',()=>$('fc').removeAttribute('aria-invalid'));
$('f').addEventListener('submit',async e=>{e.preventDefault();const m=$('fm');try{
$('fn').value=$('fn').value.trim()?nm($('fn').value):'';$('fl').value=$('fl').value.trim()?nm($('fl').value):'';
const name=$('fn').value,surname=$('fl').value,age=sel.value,phone=ph.value.trim(),instagram=$('fi').value.trim(),friend=$('ff').value.trim();
const bad=[];const e1=chk(name,'имя','имя'),e2=chk(surname,'фамилия','фамилию');if(e1)bad.push(['fn',e1]);if(e2)bad.push(['fl',e2]);if(!age)bad.push(['fa','выбери возраст']);if(!phoneOk())bad.push(['fp','впиши телефон полностью']);if(!$('fc').checked)bad.push(['fc','отметь согласие на обработку данных']);
if(bad.length){bad.forEach(b=>$(b[0]).setAttribute('aria-invalid','true'));m.className='msg err';m.textContent='Проверь, пожалуйста: '+bad.map(b=>b[1]).join('; ');$(bad[0][0]).focus();return}
m.className='msg';
if($('fw').value){showTicket(name);return}
if(!/^https:\/\/script\.google\.com\//.test(CFG.script)){m.textContent='Регистрация откроется совсем скоро. Загляни чуть позже';return}
$('fs').disabled=true;m.textContent='Отправляем…';
const body=()=>new URLSearchParams({name,surname,age,phone,instagram,friend,consent:'1',t:String(Math.round((Date.now()-T0)/1000))});
const send=async(mode)=>{const ac=new AbortController();const to=setTimeout(()=>ac.abort(),15000);try{return await fetch(CFG.script,{method:'POST',mode,body:body(),signal:ac.signal})}finally{clearTimeout(to)}};
const done=()=>{store.set('gt_reg',name);showTicket(name);const r=$('tk').getBoundingClientRect();burst(r.left+r.width/2,r.top+60,140)};
const fail=t=>{m.className='msg err';m.textContent=t;$('fs').disabled=false};
let res=null;
try{res=await send('cors')}catch(err){if(err.name==='AbortError'){fail('Сервер долго не отвечает. Попробуй ещё раз через минуту');return}
 try{await new Promise(r=>setTimeout(r,800));await send('no-cors');done()}catch(e2){fail('Не получилось отправить. Проверь интернет или открой сайт в Safari или Chrome')}return}
let j=null;try{j=await res.json()}catch(e){}
if(j&&j.ok===false){fail(j.error||'Не получилось отправить. Попробуй ещё раз');return}
if(!res.ok&&!j){fail('Не получилось отправить. Попробуй ещё раз');return}
done()}catch(err){m.className='msg err';m.textContent='Не получилось отправить ('+(err&&err.message||err)+'). Открой сайт в Safari или Chrome и попробуй ещё раз';$('fs').disabled=false}});
}

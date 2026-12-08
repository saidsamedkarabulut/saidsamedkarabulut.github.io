const nodes=[...document.querySelectorAll('[data-tr]')];nodes.forEach(n=>n.dataset.en=n.textContent);let lang='en';try{lang=localStorage.getItem('ssk-lang')==='tr'?'tr':'en'}catch{}function render(){document.documentElement.lang=lang;nodes.forEach(n=>n.textContent=n.dataset[lang]);const b=document.getElementById('lang');b.textContent=lang==='en'?'TR':'EN';b.setAttribute('aria-label',lang==='en'?'Türkçeye geç':'Switch to English')}document.getElementById('lang').onclick=()=>{lang=lang==='en'?'tr':'en';try{localStorage.setItem('ssk-lang',lang)}catch{}render()};render();

// V4: single-shot interactions; never run a continuous animation.
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
function once(el,cls,duration){if(el.classList.contains(cls))return;el.classList.add(cls);window.setTimeout(()=>el.classList.remove(cls),duration)}
const brand=document.querySelector('.brand');
if(brand){const blink=()=>{if(!reducedMotion.matches)once(brand,'is-blinking',400)};brand.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')blink()});brand.addEventListener('focus',blink);}
const greet=document.querySelector('.greet');
if(greet){const hello=()=>once(greet,'is-greeting',1550);greet.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hello()});greet.addEventListener('click',hello);greet.addEventListener('focus',hello);}
document.querySelectorAll('.area').forEach(area=>{area.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')once(area,'is-active',1000)});area.addEventListener('focusin',()=>once(area,'is-active',1000));});
const progress=document.querySelector('.reading-progress');
const navLinks=[...document.querySelectorAll('nav a[href^="#"]')];
const targets=navLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean).sort((a,b)=>a.offsetTop-b.offsetTop);
let queued=false;
function updateReading(){queued=false;const max=document.documentElement.scrollHeight-innerHeight;if(progress)progress.style.transform=`scaleX(${max>0?Math.max(0,Math.min(1,scrollY/max)):0})`;const marker=scrollY+Math.min(innerHeight*.35,220);let active=null;for(const section of targets){if(section.offsetTop<=marker)active=section.id}for(const a of navLinks){if(a.hash==='#'+active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}
function scheduleReading(){if(!queued){queued=true;requestAnimationFrame(updateReading)}}
window.addEventListener('scroll',scheduleReading,{passive:true});window.addEventListener('resize',scheduleReading);window.addEventListener('load',scheduleReading);scheduleReading();


// Slow, independent slideshows. Pause when reading or offscreen.
document.querySelectorAll('[data-gallery]').forEach((g,gi)=>{
 let index=0,category='books',paused=false,visible=false,hover=false,focused=false,timer;
 const tabs=[...g.querySelectorAll('[data-category]')], thumbs=g.querySelector('.corner-thumbs'), toggle=g.querySelector('.auto-toggle');
 const deck=()=>tabs.length?g.querySelector('[data-deck="'+category+'"]'):g.querySelector('.album-frame');
 const slides=()=>[...deck().querySelectorAll('.corner-slide')];
 function show(){let ss=slides();index=(index+ss.length)%ss.length;ss.forEach((s,i)=>{s.hidden=i!==index;let img=s.querySelector('img');s.querySelector('.corner-image').style.setProperty('--art',`url("${img.getAttribute('src')}")`)});g.querySelector('.counter').textContent=(index+1)+' / '+ss.length;[...thumbs.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===index)));}
 function build(){thumbs.replaceChildren();slides().forEach((s,i)=>{let b=document.createElement('button'),im=s.querySelector('img').cloneNode();b.type='button';b.setAttribute('aria-label',im.alt);im.alt='';b.append(im);b.onclick=()=>{index=i;show();restart()};thumbs.append(b)});show()}
 function restart(){clearTimeout(timer);if(!paused&&!hover&&!focused&&visible&&!document.hidden&&!reducedMotion.matches)timer=setTimeout(()=>{index++;show();restart()},gi?8500:7000)}
 g.querySelector('.prev').onclick=()=>{index--;show();restart()};g.querySelector('.next').onclick=()=>{index++;show();restart()};
 toggle.onclick=()=>{paused=!paused;toggle.textContent=paused?'▶':'Ⅱ';toggle.setAttribute('aria-pressed',String(paused));toggle.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');restart()};
 tabs.forEach(t=>t.onclick=()=>{category=t.dataset.category;index=0;tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===t)));g.querySelectorAll('[data-deck]').forEach(d=>d.hidden=d.dataset.deck!==category);build();restart()});
 g.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;restart()}});g.addEventListener('pointerleave',()=>{hover=false;restart()});g.addEventListener('focusin',()=>{focused=true;restart()});g.addEventListener('focusout',e=>{if(!g.contains(e.relatedTarget)){focused=false;restart()}});document.addEventListener('visibilitychange',restart);reducedMotion.addEventListener('change',restart);new IntersectionObserver(es=>{visible=es[0].isIntersecting;restart()},{threshold:.25}).observe(g);build();
});

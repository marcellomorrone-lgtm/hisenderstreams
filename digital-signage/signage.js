const menu=document.querySelector('#menu');
function expand(open){
  menu.setAttribute('aria-expanded',String(open));
  document.querySelector('#sections').classList.toggle('open',open);
  menu.textContent=open?'×':'☰';
}
menu.onclick=()=>expand(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))expand(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){expand(false);menu.focus()}});
const scenes=[...document.querySelectorAll('#places button')];
const images=document.querySelectorAll('.ds-photos img');
scenes.forEach((button,i)=>button.onclick=()=>scenes.forEach((item,j)=>{
  item.setAttribute('aria-pressed',String(i===j));
  images[j].classList.toggle('active',i===j);
  images[j].setAttribute('aria-hidden',String(i!==j));
}));
const clock=document.querySelector('#clock');
const display=document.querySelector('.ds-screen');
function plan(){
 const m=Number(clock.value);
 const time=String(Math.floor(m/60)).padStart(2,'0')+'.'+String(m%60).padStart(2,'0')+' Uhr';
 document.querySelector('#time').value=time;
 clock.setAttribute('aria-valuetext',time);
 const scene=m<600?0:m<1020?1:m<1140?2:3;
 if(display.dataset.scene===String(scene))return;
 display.dataset.scene=scene;
 const [label,title,detail,price]=[
  ['Seeterrasse · bis 10 Uhr','Frühstück','Gipfeli, Beeren und Cappuccino','CHF 16'],
  ['Bistro · 10 – 17 Uhr','Mittagskarte','Blattsalat\nRavioli in Salbeibutter','CHF 28'],
  ['Hotelbar · 17 – 19 Uhr','Happy Hour','Aperol Spritz','CHF 9'],
  ['Restaurant · ab 19 Uhr','Abendmenü','Kürbissuppe\nSteinpilzrisotto\nPanna cotta','CHF 58']
 ][scene];
 display.querySelector('small').textContent=label;
 display.querySelector('strong').textContent=title;
 display.querySelector('span').textContent=detail;
 display.querySelector('b').textContent=price;
 document.querySelectorAll('[data-at]').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===scene)));
}
clock.oninput=plan;
document.querySelectorAll('[data-at]').forEach(btn=>btn.onclick=()=>{clock.value=btn.dataset.at;plan()});
plan();

const viewer=document.querySelector('#ds-view');
const photos=[...document.querySelectorAll('.ds-gallery a')];
const [previous,next,closeView]=viewer.querySelectorAll('button');
let active=0;
function showPhoto(i){
 active=(i+photos.length)%photos.length;
 const link=photos[active],picture=viewer.querySelector('img');
 picture.src=link.href;
 picture.alt=link.querySelector('img').alt;
 viewer.querySelector('span').textContent=(active+1)+' / '+photos.length+'　'+link.textContent;
}
photos.forEach((link,i)=>link.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();showPhoto(i);viewer.showModal();
});
previous.onclick=()=>showPhoto(active-1);
next.onclick=()=>showPhoto(active+1);
closeView.onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
viewer.onkeydown=e=>{
 if(e.key==='ArrowRight')next.click();
 if(e.key==='ArrowLeft')previous.click();
};


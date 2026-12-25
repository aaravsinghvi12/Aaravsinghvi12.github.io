const $=id=>document.getElementById(id),about=$('bio'),viewer=$('viewer'),work=$('portfolio'),large=$('large'),stage=$('stage'),sky=$('sky'),intro=$('intro'),filters=$('filters'),motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
$('mark').append(document.querySelector('.brand svg').cloneNode(true));
let list=[],i=0,category='About';
function play(){sky.muted=true;sky.play().catch(()=>{sky.pause()})}
new IntersectionObserver(([e])=>{if(e.intersectionRatio>0.05){if(!motionPreference.matches)play()}else sky.pause()},{threshold:0.05}).observe(intro);
function enter(){category="About";if(location.hash!=="#work")location.hash="work";else route()}
function home(){location.hash="home"}
const wrap=n=>(n+list.length)%list.length;

const groups=['About','Space','Concert','Skies','Street','Architecture','Nature'];
const filterPanel=document.createElement('div');
filterPanel.className='filterPanel';
filters.before(filterPanel);
const places=document.createElement('div');
places.className='places';
places.setAttribute('role','group');
places.setAttribute('aria-label','Street collections');
filterPanel.append(filters,places);
const streetLocations={
 'Show all':null,
 'Old City':['Old City'],
 'Mandai':['Mandai Market','Mandai Rickshaws'],
 'Pune Uni':['Pune University'],
 'Chappan':['Chappan']
};
let place='Show all';
for(const name of Object.keys(streetLocations)){
 const b=document.createElement('button');
 b.textContent=name;
 b.onclick=()=>{
  place=name;
  display();
  window.scrollTo({top:0,behavior:'instant'});
 };
 places.append(b);
}
for(const name of groups){
 const b=document.createElement('button');
 b.textContent=name;
 b.onclick=()=>{
  category=name;place='Show all';

  display();
  b.scrollIntoView({block:'nearest',inline:'center'});
  window.scrollTo({top:0,behavior:'instant'});
 };
 filters.append(b);
}
function display(){
 for(const b of filters.children)b.setAttribute('aria-pressed',b.textContent===category);

 places.hidden=category!=='Street';
 for(const b of places.children)b.setAttribute('aria-pressed',b.textContent===place);
 const selected=category==='Street'?streetLocations[place]:null;
 list=photos.filter(p=>p.group===category&&(!selected||selected.includes(p.series)));
 if(category==='About'){
  const section=document.createElement('section');
  section.className='profile';
  const image=new Image();
  const moon=photos.find(p=>p.title==='The Moon');
  image.src=moon.src;image.alt=moon.alt;
  const copy=document.createElement('div');
  for(const child of about.querySelectorAll('h2,p,a'))copy.append(child.cloneNode(true));
  section.append(image,copy);
  work.replaceChildren(section);
  return;
 }
 const tiles=document.createDocumentFragment();
 list.forEach((p,n)=>{
  const button=document.createElement('button'),img=new Image();
  button.className='tile';
  if(n<9)button.style.setProperty('--delay',n*22+'ms');
  button.setAttribute('aria-label','Open '+p.title);
  button.onclick=()=>{i=n;openView()};
  // Keep the credit in the lower right when a square preview crops the original.
  img.onload=()=>{
   const ratio=img.naturalWidth/img.naturalHeight;
   if(p.title==='Orion'||(ratio>=0.87&&ratio<1.36)){
    img.style.objectPosition='right bottom';
   }else{
    if(ratio>=1.36)img.style.objectPosition=Math.min(50,100*(1-0.34/(ratio-1)))+'% center';
    button.classList.add('preview-credit');
   }
  };
  img.alt=p.alt;img.loading=n<6?'eager':'lazy';img.decoding='async';img.src=p.src;
  const title=document.createElement('span');title.textContent=p.title;
  button.append(img,title);tiles.append(button);
 });
 work.replaceChildren(tiles);
}
let slide;
function step(n){
 i=wrap(i+n);
 slide?.cancel();
 loadImage();
 if(!motionPreference.matches&&stage.animate){
  slide=stage.animate([{opacity:.35,transform:'translateX('+n*20+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'});
 }
}
let z=1,x=0,y=0,points=new Map(),swipe=null;
function paint(){$('locate').textContent=z>1?'Show full Orion':'Locate Orion Nebula';
 let w=stage.clientWidth,h=stage.clientHeight,ratio=large.naturalWidth/(large.naturalHeight||1)||1;
 let mx=Math.max(0,(Math.min(w,h*ratio)*z-w)/2),my=Math.max(0,(Math.min(h,w/ratio)*z-h)/2);
 x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y));
 large.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';$('reset').textContent=Math.round(100*z)+'%';stage.style.cursor=z>1?'grab':'zoom-in'
}
function resetZoom(){z=1;x=y=0;paint()}
function scaleBy(f,cx=0,cy=0){let old=z;z=Math.min(6,Math.max(1,z*f));x=cx+(x-cx)*z/old;y=cy+(y-cy)*z/old;paint()}
function loadImage(){ $('source').href=list[i].url;$('source').textContent=list[i].title+' ↗';$('locate').hidden=list[i].src!=='photos-1/photos-1/p-orion.webp';large.src=list[i].src;large.alt=list[i].alt;resetZoom()}
function openView(){viewer.showModal();loadImage()}
viewer.onclose=()=>{slide?.cancel();points.clear();swipe=null};
stage.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(-e.deltaY*.0018),e.clientX-stage.clientWidth/2,e.clientY-stage.clientHeight/2)};
stage.onpointerdown=e=>{if(e.button!==0)return;stage.setPointerCapture(e.pointerId);points.set(e.pointerId,e);swipe=points.size===1?e:null};
const distance=()=>{let [a,b]=points.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
stage.onpointermove=e=>{let last=points.get(e.pointerId);if(!last)return;
 if(points.size===2){let before=distance();points.set(e.pointerId,e);if(before>0)scaleBy(distance()/before)}
 else{points.set(e.pointerId,e);if(z>1){x+=e.clientX-last.clientX;y+=e.clientY-last.clientY;paint()}}};
stage.onpointerup=e=>{points.delete(e.pointerId);if(!swipe)return;let dx=e.clientX-swipe.clientX,dy=e.clientY-swipe.clientY;swipe=null;
 if(z===1&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1);
 else if(Math.hypot(dx,dy)<6){if(z>1)resetZoom();else scaleBy(2,e.clientX-stage.clientWidth/2,e.clientY-stage.clientHeight/2)}};
stage.onpointercancel=()=>{points.clear();swipe=null};
window.onresize=()=>{if(viewer.open)paint()};
document.onkeydown=e=>{
 if(about.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(!viewer.open&&document.documentElement.classList.contains("landing")){if(e.key==='ArrowDown'){e.preventDefault();enter()}return}
 if(!viewer.open)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
 if(viewer.open){if(['+','='].includes(e.key))scaleBy(1.5);if(e.key==='-')scaleBy(.67);if(e.key==='0')resetZoom()}
 else if(e.key==='Enter'&&document.activeElement===document.body)openView()
};
$('locate').onclick=()=>{
 if(z>1){resetZoom();return}
 const w=stage.clientWidth,h=stage.clientHeight,r=1338/965;
 scaleBy(4,(.93-.5)*Math.min(w,h*r),(.89-.5)*Math.min(h,w/r));
};
function route(){
 const landing=location.hash!=='#work';
 document.documentElement.classList.toggle('landing',landing);
 
 if(viewer.open)viewer.close();
 if(about.open)about.close();
 if(landing){if(!motionPreference.matches)play()}else{sky.pause();display()}
 window.scrollTo({top:0,behavior:'instant'});
}
motionPreference.addEventListener('change',()=>{
 if(motionPreference.matches){sky.pause();slide?.cancel()}
 else if(document.documentElement.classList.contains('landing'))play()
});
window.addEventListener('hashchange',()=>{
 if(motionPreference.matches){route();return}
 if(document.startViewTransition){
  document.startViewTransition(route);
 }else{
  route();
  const target=location.hash==='#work'?$('gallery'):intro;
  target.animate?.([{opacity:0},{opacity:1}],{duration:400,easing:'ease-out'});
 }
});
route();

// Story cards for a 2026 top 10 (Casey's picks, 2026-12-01, from the story sheet: cards A and C, swipe to pick (S4) with a Story/Link switch (S2)).
// Instagram, TikTok and Snapchat take no links from a web page, only a picture handed to the phone's own share sheet. So Share in the maker's
// glass bar turns the bar into the share controls (× · Story/Link · Share), the list sinks back, and the cards rise out of it: two 1080×1920
// pictures drawn here on canvases, A the list and C the covers five by two (I, the spines, was dropped after a try). They sit in a little deck
// like records in the crate: drag or swipe between them (they follow the finger and settle on a spring), the front one catches the light under
// the pointer and leans toward it. Link turns the front card around, the way a record turns over in the crate, to the link preview on its back.
// Share hands the front picture alone to the share sheet (navigator.share with files); a browser that can't share pictures saves it instead.
// The pictures are drawn as the view opens, because Safari only opens the share sheet straight after a tap: nothing is fetched once Share is pressed.
// Covers load with crossOrigin (Spotify and Apple send CORS headers); one that can't be read is a soft square. Crate Dig sits bottom left on each.
// Story.open({recs, name, colors:{bg,fg,n}, link:()=>Promise<url>, og:'/og/2026?…', title, page:<element to sink>, bar:<element the deck stops above>,
//   onSide(side), onClose(), onReady()}) → Story.side('story'|'link'), Story.go() → Promise<'shared'|'saved'|'link'|null>, Story.close()
(function(){
'use strict';
const W=1080,H=1920,P=96;
// the record mark, as src/lib/og.tsx draws it (public/vinyl/records-logo.svg)
const MARK=["M157.145 0.0252864C160.03 -0.268345 162.5 2.03448 162.5 4.94184V20.1458C162.5 22.7538 160.496 24.9183 157.911 25.2131C83.1157 33.7382 25.0003 97.5464 25 175C25 252.453 83.1156 316.262 157.911 324.787C160.496 325.082 162.5 327.245 162.5 329.853V345.057C162.5 347.965 160.03 350.268 157.145 349.975C68.8822 340.985 0 266.079 0 175C0.000299011 83.9203 68.8823 9.01514 157.145 0.0252864Z", "M187.5 4.94282C187.5 2.03527 189.97 -0.268454 192.855 0.0252864C281.118 9.01516 350 83.9211 350 175.001C350 266.08 281.118 340.985 192.855 349.975C189.97 350.269 187.5 347.966 187.5 345.058V329.853C187.5 327.245 189.504 325.082 192.089 324.787C266.884 316.262 325 252.454 325 175.001C325 97.5471 266.884 33.7373 192.089 25.2121C189.504 24.9174 187.5 22.7538 187.5 20.1458V4.94282Z", "M157.017 50.6613C159.943 50.2375 162.5 52.5624 162.5 55.5269V70.8483C162.5 73.3761 160.618 75.495 158.133 75.9195C110.937 83.9772 75.0003 125.27 75 175C75 224.729 110.936 266.022 158.133 274.079C160.618 274.504 162.5 276.623 162.5 279.151V294.473C162.5 297.438 159.943 299.763 157.017 299.34C96.5016 290.577 50 238.246 50 175C50.0003 111.753 96.5018 59.4244 157.017 50.6613Z", "M187.5 55.5279C187.5 52.5633 190.057 50.2374 192.983 50.6613C253.498 59.4244 300 111.754 300 175.001C300 238.247 253.498 290.576 192.983 299.339C190.057 299.763 187.5 297.438 187.5 294.473V279.151C187.5 276.623 189.381 274.504 191.867 274.079C239.063 266.022 275 224.73 275 175.001C275 125.271 239.064 83.9772 191.867 75.9195C189.381 75.4951 187.5 73.3762 187.5 70.8483V55.5279Z", "M156.713 101.879C159.712 101.123 162.5 103.489 162.5 106.59V122.448C162.5 124.733 160.947 126.705 158.79 127.447C139.132 134.215 125 152.948 125 175C125 197.051 139.132 215.785 158.79 222.553C160.947 223.295 162.5 225.266 162.5 227.552V243.409C162.5 246.51 159.712 248.877 156.713 248.121C124.13 239.916 100 210.29 100 175C100 139.709 124.13 110.084 156.713 101.879Z", "M187.5 106.59C187.5 103.489 190.287 101.123 193.286 101.878C225.869 110.083 250 139.709 250 175.001C250 210.291 225.869 239.917 193.286 248.122C190.287 248.877 187.5 246.51 187.5 243.41V227.551C187.5 225.266 189.053 223.294 191.21 222.552C210.868 215.784 225 197.052 225 175.001C225 152.949 210.868 134.215 191.21 127.447C189.053 126.705 187.5 124.734 187.5 122.448V106.59Z", "M174.622 150.689C188.429 150.689 199.622 161.91 199.622 175.751C199.622 189.593 188.429 200.814 174.622 200.814C160.815 200.814 149.622 189.593 149.622 175.751C149.622 161.91 160.815 150.689 174.622 150.689ZM174.622 170.739C171.861 170.739 169.622 172.983 169.622 175.751C169.622 178.52 171.861 180.764 174.622 180.764C177.383 180.764 179.622 178.52 179.622 175.751C179.622 172.983 177.383 170.739 174.622 170.739Z"];
const FONT='-apple-system,BlinkMacSystemFont,system-ui,"Segoe UI",Roboto,sans-serif';
const hex=h=>{h=(h||'').replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0)};
const mix=(a,b,p)=>{const A=hex(a),B=hex(b);return `rgb(${A.map((x,i)=>Math.round(x*p+B[i]*(1-p))).join(',')})`};

function load(r){return new Promise(res=>{if(!r||!r.thumb)return res(null);const tryU=(u,next)=>{const im=new Image();im.crossOrigin='anonymous';im.decoding='async';
  im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=1;c.getContext('2d').drawImage(im,0,0,1,1);c.getContext('2d').getImageData(0,0,1,1);res(im)}catch{next?tryU(next):res(null)}};
  im.onerror=()=>next?tryU(next):res(null);im.src=u};tryU(r.thumb,r.fallback)})}
function fit(x,t,w){t=String(t||'');if(x.measureText(t).width<=w)return t;while(t.length>1&&x.measureText(t+'…').width>w)t=t.slice(0,-1);return t.trimEnd()+'…'}
function rr(x,X,Y,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(X,Y,w,h,r);else x.rect(X,Y,w,h)}
function cover(x,im,X,Y,s,soft,r=3){x.save();rr(x,X,Y,s,s,r);x.clip();if(im){const k=Math.min(im.naturalWidth,im.naturalHeight)||1;x.drawImage(im,(im.naturalWidth-k)/2,(im.naturalHeight-k)/2,k,k,X,Y,s,s)}else{x.fillStyle=soft;x.fillRect(X,Y,s,s)}x.restore()}
function mark(x,X,Y,s,fill){x.save();x.translate(X,Y);x.scale(s/350,s/350);x.fillStyle=fill;for(const d of MARK)x.fill(new Path2D(d),'evenodd');x.restore()}
// the head: "My 2026 top 10", signed "by Name" under it, as the maker titles a list
function head(x,c,o,y,align='left',size=104){x.textAlign=align;const X=align==='center'?W/2:P;x.fillStyle=c.fg;x.font=`600 ${size}px ${FONT}`;x.fillText('My 2026 top 10',X,y+size*.86);
  if(o.name){x.fillStyle=c.mu;x.font=`500 46px ${FONT}`;x.fillText(fit(x,'by '+o.name,W-2*P),X,y+size*.86+68)}x.textAlign='left'}
// the foot: the mark and Crate Dig bottom left on every card (Casey, 2026-12-01), the list's address on the right
function foot(x,c,o,y){mark(x,P,y,46,c.fg);x.fillStyle=c.fg;x.font=`700 34px ${FONT}`;x.textBaseline='middle';x.fillText('Crate Dig',P+46+14,y+24);
  const left=P+46+14+x.measureText('Crate Dig').width+40;if(o.url){x.fillStyle=c.mu;x.font=`500 30px ${FONT}`;x.textAlign='right';x.fillText(fit(x,o.url,W-P-left),W-P,y+24);x.textAlign='left'}x.textBaseline='alphabetic'}

const CARDS={
  // A, the list: number, cover, album and artist for each
  list(x,c,o){head(x,c,o,250);const y0=510;o.recs.forEach((r,i)=>{const y=y0+i*96;
    x.fillStyle=c.n;x.font=`600 44px ${FONT}`;x.textAlign='right';x.fillText(String(i+1),P+62,y+62);x.textAlign='left';
    cover(x,o.ims[i],P+88,y+7,82,c.soft);const tx=P+88+82+26,tw=W-P-tx;
    x.fillStyle=c.fg;x.font=`600 37px ${FONT}`;x.fillText(fit(x,r.title,tw),tx,y+44);x.fillStyle=c.mu;x.font=`500 30px ${FONT}`;x.fillText(fit(x,r.artist,tw),tx,y+82)});
    foot(x,c,o,1500)},
  // C, the covers: the link card's grid stood up, five by two from edge to edge, no numbers
  wall(x,c,o){const t=560;head(x,c,o,t,'center',112);const g=t+260,s=W/5;
    for(let i=0;i<10;i++)cover(x,o.ims[i]||null,(i%5)*s,g+Math.floor(i/5)*s,s,i<o.recs.length?c.soft:c.soft2,0);
    foot(x,c,o,1500)}
};
const ORDER=['list','wall'],NAMES={list:'The list',wall:'The covers'};

const pal=cl=>({bg:cl.bg,fg:cl.fg,n:cl.n||cl.fg,mu:mix(cl.fg,cl.bg,.7),soft:mix(cl.fg,cl.bg,.12),soft2:mix(cl.fg,cl.bg,.06)});
function paint(cv,k,o,c){const x=cv.getContext('2d');x.fillStyle=c.bg;x.fillRect(0,0,W,H);try{CARDS[k](x,c,o)}catch(e){console.warn(e)}}
// the pictures alone, for anything that wants them without the view
async function draw(o){const c=pal(o.colors);try{await document.fonts?.ready}catch{}
  return Promise.all(ORDER.map(k=>new Promise(res=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;paint(cv,k,o,c);cv.toBlob(res,'image/png')})))}

// ---- the deck ----
const CSS=`
.svp{transition:transform .6s var(--ease),opacity .45s var(--ease);transform-origin:50% 40%}
.svp.sunk{transform:scale(.92);opacity:.18;pointer-events:none}
.sv{position:fixed;inset:0;z-index:calc(var(--z-bar) - 1);touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.sv-st{position:absolute;left:0;right:0;perspective:1800px;perspective-origin:50% 45%}
.sv-c{position:absolute;left:50%;top:0;width:var(--cw);height:var(--ch);margin-left:calc(var(--cw)/-2);transform-style:preserve-3d;will-change:transform;cursor:grab}
.sv.drag .sv-c{cursor:grabbing}
.sv-f,.sv-b{position:absolute;inset:0;opacity:var(--o,1);border-radius:calc(var(--cw)/40);overflow:hidden;-webkit-backface-visibility:hidden;backface-visibility:hidden;box-shadow:0 0 0 1px var(--line),var(--rest)}
.sv-f canvas{display:block;width:100%;height:100%}
.sv-lt{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(70% 45% at var(--lx,22%) var(--ly,14%),rgba(255,255,255,.22),rgba(255,255,255,0) 70%),linear-gradient(115deg,rgba(255,255,255,.06),rgba(0,0,0,.08))}
.sv-c.front .sv-lt{opacity:var(--light)}
.sv-b{transform:rotateY(180deg);background:var(--bg);display:flex;flex-direction:column;justify-content:center;gap:5%;padding:0 7%}
.sv-b img{display:block;width:100%;aspect-ratio:1200/630;object-fit:cover;border-radius:calc(var(--cw)/60);background:var(--soft);box-shadow:0 0 0 1px var(--line)}
.sv-b b{font-size:clamp(13px,calc(var(--cw)/16),var(--fs-5));font-weight:500;letter-spacing:-.015em;line-height:1.2;color:var(--fg);overflow-wrap:anywhere}
.sv-b span{display:block;margin-top:6px;font-size:clamp(11px,calc(var(--cw)/24),var(--fs-3));font-weight:400;color:var(--t2);overflow-wrap:anywhere}
.sv-b .mk{position:absolute;left:7%;bottom:5.5%;display:flex;align-items:center;gap:8px;font-weight:var(--w-name);font-size:clamp(11px,calc(var(--cw)/24),var(--fs-3));color:var(--fg)}
.sv-b .mk svg{width:1.35em;height:1.35em;fill:currentColor}
@media(prefers-reduced-motion:reduce){.svp{transition:opacity .2s}.svp.sunk{transform:none}}
`;
let st=null;
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine=()=>matchMedia('(hover:hover) and (pointer:fine)').matches;
function canFiles(){try{return !!(navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'],{type:'image/png'})],'x.png',{type:'image/png'})]}))}catch{return false}}
const MARKSVG=`<svg viewBox="0 0 350 350" aria-hidden="true">${MARK.map(d=>`<path fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`;
const escH=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

function open(o){
  if(st)return;
  if(!document.getElementById('sv-css')){const s=document.createElement('style');s.id='sv-css';s.textContent=CSS;document.head.appendChild(s)}
  const c=pal(o.colors),v=document.createElement('div');v.className='sv';v.setAttribute('role','region');v.setAttribute('aria-label','Story cards');
  v.innerHTML=`<div class="sv-st">${ORDER.map((k,i)=>`<div class="sv-c" data-i="${i}" role="img" aria-label="${NAMES[k]}"><div class="sv-f"><canvas width="${W}" height="${H}"></canvas><div class="sv-lt"></div></div>${i===0?`<div class="sv-b" aria-hidden="true"><img alt="" src="${escH(o.og)}"><div><b>${escH(o.title||'')}</b><span class="sv-u"></span></div><span class="mk">${MARKSVG}Crate Dig</span></div>`:''}</div>`).join('')}</div>`;
  document.body.appendChild(v);
  const stage=v.querySelector('.sv-st'),cards=[...v.querySelectorAll('.sv-c')],cvs=cards.map(e=>e.querySelector('canvas'));
  st={v,o,c,pos:0,vel:0,to:0,flip:0,flipTo:0,raf:0,side:'story',blobs:[],files:canFiles(),tilt:{x:0,y:0,tx:0,ty:0},enter:0,shown:''};
  const page=o.page;page?.classList.add('svp');
  // the deck sits between the top of the screen and the bar, as tall as that allows and never wider than the screen less a peek of the next card
  const size=()=>{const top=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0)+Math.max(18,innerHeight*.03);
    const bt=o.bar?o.bar.getBoundingClientRect().top:innerHeight-90,room=Math.max(200,bt-24-top-env());
    const ch=Math.min(room,(innerWidth-64)*16/9,1100),cw=ch*9/16;st.cw=cw;
    stage.style.top=(top+env())+'px';stage.style.height=ch+'px';v.style.setProperty('--cw',cw+'px');v.style.setProperty('--ch',ch+'px');place()};
  const env=()=>{const t=document.createElement('div');t.style.cssText='position:fixed;top:env(safe-area-inset-top);';document.body.appendChild(t);const y=parseFloat(getComputedStyle(t).top)||0;t.remove();return y};
  // each card's place from its distance to the front: the next ones step aside, turn a little and fall back, as records do flipping through a crate
  function place(){const gap=st.cw*1.02;cards.forEach((e,i)=>{const d=i-st.pos,a=Math.min(1,Math.abs(d));
    const fl=i===0?st.flip*180:0,fade=i===0?1:1-st.flip;
    const tx=d*gap*(1-.08*a),rot=-Math.max(-1,Math.min(1,d))*16,sc=1-.1*a,lift=(1-st.enter)*st.cw*.35;
    const tl=Math.abs(d)<.5?`rotateX(${(-st.tilt.y*5).toFixed(2)}deg) rotateY(${(st.tilt.x*5).toFixed(2)}deg)`:'';
    e.style.transform=`translate3d(${tx.toFixed(1)}px,${lift.toFixed(1)}px,${(-a*120).toFixed(0)}px) rotateY(${(rot+fl).toFixed(2)}deg) ${tl} scale(${(sc*(.9+.1*st.enter)).toFixed(4)})`;
    e.style.setProperty('--o',String(Math.max(0,Math.min(1,(1-.5*a)*st.enter*fade))));e.style.zIndex=String(10-Math.round(Math.abs(d)*2));
    e.classList.toggle('front',Math.abs(d)<.5);
    // which face shows is picked here, not left to backface-visibility, which WebKit drops in this stack: they swap when the card is edge on
    if(i===0){const back=st.flip>.5;e.firstElementChild.style.visibility=back?'hidden':'';e.lastElementChild.style.visibility=back?'':'hidden'}})}
  // one spring for everything that moves here, without overshoot (the crate's); it stops when nothing is left to settle
  function tick(t){st.raf=0;const dt=st.t?Math.min(.032,(t-st.t)/1000):1/60;st.t=t;let busy=false;
    const spring=(x,v,to,k=170,d=26)=>{if(reduce())return[to,0];v+=(-k*(x-to)-d*v)*dt;x+=v*dt;return Math.abs(x-to)<.0005&&Math.abs(v)<.002?[to,0]:[x,v]};
    if(!st.dragging){[st.pos,st.vel]=spring(st.pos,st.vel,st.to);if(st.pos!==st.to)busy=true}
    [st.flip,st.fv]=spring(st.flip,st.fv||0,st.flipTo,140,24);if(st.flip!==st.flipTo)busy=true;
    [st.enter,st.ev]=spring(st.enter,st.ev||0,st.enterTo??1,150,25);if(st.enter!==(st.enterTo??1))busy=true;
    for(const a of['x','y']){const k='t'+a;[st.tilt[a],st.tilt['v'+a]]=spring(st.tilt[a],st.tilt['v'+a]||0,st.tilt[k],120,20);if(st.tilt[a]!==st.tilt[k])busy=true}
    place();if(busy)st.raf=requestAnimationFrame(tick);else{st.t=0;st.done?.()}}
  const go=()=>{if(!st.raf)st.raf=requestAnimationFrame(tick)};st.go=go;
  // drag: the deck follows the finger one to one, rubbery past the ends, and settles where the flick was heading
  let x0=0,p0=0,last=[],moved=false;
  v.addEventListener('pointerdown',e=>{if(st.side!=='story'){return}x0=e.clientX;p0=st.pos;last=[[e.timeStamp,e.clientX]];moved=false;st.dragging=true;v.classList.add('drag');v.setPointerCapture?.(e.pointerId)});
  v.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'||st.dragging){const f=cards[Math.round(st.pos)]?.getBoundingClientRect();if(f&&f.width){const lx=(e.clientX-f.left)/f.width,ly=(e.clientY-f.top)/f.height;
      cards.forEach(cc=>{cc.style.setProperty('--lx',(lx*100).toFixed(1)+'%');cc.style.setProperty('--ly',(ly*100).toFixed(1)+'%')});
      if(fine()&&!st.dragging){st.tilt.tx=Math.max(-1,Math.min(1,lx*2-1));st.tilt.ty=Math.max(-1,Math.min(1,ly*2-1));go()}}}
    if(!st.dragging)return;const dx=e.clientX-x0;if(Math.abs(dx)>4)moved=true;
    let p=p0-dx/(st.cw*1.02);const max=ORDER.length-1;if(p<0)p=p/3;else if(p>max)p=max+(p-max)/3;st.pos=p;
    last.push([e.timeStamp,e.clientX]);if(last.length>5)last.shift();place()});
  const up=e=>{if(!st?.dragging)return;st.dragging=false;v.classList.remove('drag');
    const [t0,xa]=last[0],[t1,xb]=last[last.length-1],vx=t1>t0?(xb-xa)/(t1-t0):0; // px per ms
    let to=Math.round(st.pos-vx*180/(st.cw*1.02));
    if(!moved){const hit=e.target.closest?.('.sv-c');if(hit)to=+hit.dataset.i;else if(e.type==='pointerup'&&!e.target.closest('.sv-c')){close();return}}
    st.to=Math.max(0,Math.min(ORDER.length-1,to));st.vel=-vx*1000/(st.cw*1.02);go()};
  v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
  v.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){st.tilt.tx=st.tilt.ty=0;go()}});
  // the lid of the list: tapping around the deck (not on it) puts it away; Esc too; the arrow keys step through
  st.key=e=>{if(e.key==='Escape'){e.preventDefault();close()}else if(st.side==='story'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.target.closest?.('input')){e.preventDefault();st.to=Math.max(0,Math.min(ORDER.length-1,st.to+(e.key==='ArrowLeft'?-1:1)));go()}};
  document.addEventListener('keydown',st.key);
  st.ro=new ResizeObserver(size);st.ro.observe(document.documentElement);size();
  page?.classList.add('sunk');
  // rise: the cards come up out of the list on the spring
  st.enter=0;st.enterTo=1;place();requestAnimationFrame(()=>go());
  // draw now, covers or not, then again as covers arrive; the pictures to share are made from the last drawing
  const recs=o.recs.slice(0,10),ims=new Array(recs.length).fill(null);let url='';
  const render=()=>{if(!st||st.v!==v)return;ORDER.forEach((k,i)=>paint(cvs[i],k,{...o,recs,ims,url},c))};
  render();
  const loads=recs.map((r,i)=>load(r).then(im=>{ims[i]=im;render()}));
  const linkP=Promise.race([o.link(),new Promise(r=>setTimeout(()=>r(''),1500))]).catch(()=>'').then(u=>{
    // a short link prints whole; a long one (the short link didn't come back) prints as the maker's address
    url=!u?'':/\?/.test(u)?location.host+'/2026':String(u).replace(/^https?:\/\//,'');const su=v.querySelector('.sv-u');if(su)su.textContent=url;render()});
  st.ready=Promise.all([...loads,linkP,document.fonts?.ready]).then(()=>{if(!st||st.v!==v)return;render();
    return Promise.all(cvs.map(cv=>new Promise(r=>cv.toBlob(r,'image/png')))).then(b=>{if(st&&st.v===v){st.blobs=b;o.onReady?.()}})});
}
function side(s){if(!st)return;st.side=s;st.to=0;st.flipTo=s==='link'?1:0;st.go()}
// Share: the front picture alone (a link riding along makes some apps drop one or the other); its address is printed on it
async function shareNow(){if(!st)return null;const o=st.o;
  if(st.side==='link'){const url=await o.link();if(navigator.share){try{await navigator.share({title:o.title,url});return 'shared'}catch{return null}}return 'link'}
  const i=Math.round(st.to),b=st.blobs[i];if(!b)return null;const name=`my-2026-top-10-${ORDER[i]==='list'?'list':'covers'}.png`;
  if(st.files){try{await navigator.share({files:[new File([b],name,{type:'image/png'})]});return 'shared'}catch{return null}}
  const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return 'saved'}
function close(){if(!st||st.closing)return;const s=st;s.closing=true;document.removeEventListener('keydown',s.key);s.ro.disconnect();
  s.o.page?.classList.remove('sunk');s.enterTo=0;s.flipTo=s.flip;s.v.style.pointerEvents='none';
  const end=()=>{cancelAnimationFrame(s.raf);s.raf=0;s.v.remove();s.o.page?.classList.remove('svp');if(st===s)st=null};s.done=end;s.go();if(reduce())end();setTimeout(()=>{if(s.v.isConnected)end()},900);
  s.o.onClose?.()}
window.Story={open,close,side,go:shareNow,draw,ready:()=>!!(st&&st.blobs.length),files:canFiles};
})();

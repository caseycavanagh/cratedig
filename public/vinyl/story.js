// The story card for a 2026 top 10 (Casey's picks, 2026-12-01 and 12-02: the list card, one option, laid out like the crate's open record).
// Instagram, TikTok and Snapchat take no links from a web page, only a picture handed to the phone's own share sheet. So Share in the maker opens
// one 1080×1920 picture of the list, drawn here on a canvas, shown as the record with its details beside it. Share hands the picture alone to the
// share sheet (navigator.share with files); a browser that can't share pictures saves it instead. The picture is drawn as the view opens, because
// Safari only opens the share sheet straight after a tap: nothing is fetched once Share is pressed.
// Covers load with crossOrigin (Spotify and Apple send CORS headers); one that can't be read is a soft square. Crate Dig sits bottom left.
// Story.open({recs, name, colors:{bg,fg,n}, link:()=>Promise<url>, onShare(), onClose()}), Story.close(), Story.draw(o) → Promise<[Blob]>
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
  // A, the list: number, cover, album and artist for each, spread down the card with the same gap above it (under the byline) as below it (over the foot)
  list(x,c,o){head(x,c,o,230);const y0=486,step=116,s=100;o.recs.forEach((r,i)=>{const y=y0+i*step;
    x.fillStyle=c.n;x.font=`600 48px ${FONT}`;x.textAlign='right';x.fillText(String(i+1),P+66,y+s/2+17);x.textAlign='left';
    cover(x,o.ims[i],P+92,y,s,c.soft);const tx=P+92+s+30,tw=W-P-tx;
    x.fillStyle=c.fg;x.font=`600 40px ${FONT}`;x.fillText(fit(x,r.title,tw),tx,y+44);x.fillStyle=c.mu;x.font=`500 32px ${FONT}`;x.fillText(fit(x,r.artist,tw),tx,y+88)});
    foot(x,c,o,1716)}
};
const ORDER=['list'];

const pal=cl=>({bg:cl.bg,fg:cl.fg,n:cl.n||cl.fg,mu:mix(cl.fg,cl.bg,.7),soft:mix(cl.fg,cl.bg,.12),soft2:mix(cl.fg,cl.bg,.06)});
function paint(cv,k,o,c){const x=cv.getContext('2d');x.fillStyle=c.bg;x.fillRect(0,0,W,H);try{CARDS[k](x,c,o)}catch(e){console.warn(e)}}
// the pictures alone, for anything that wants them without the view
async function draw(o){const c=pal(o.colors);try{await document.fonts?.ready}catch{}
  return Promise.all(ORDER.map(k=>new Promise(res=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;paint(cv,k,o,c);cv.toBlob(res,'image/png')})))}

// ---- the view: one card, laid out like the crate's open record (LP view) ----
// On a phone the card sits on top with its details under it; on a laptop the pair is centered, card left, details right. One picture, one Share,
// and a copy-link circle beside it, where a record has Play. Nothing to pick, swipe or turn over (Casey, 2026-12-02: one option, no flips).
const CSS=`
.sv{position:fixed;inset:0;z-index:calc(var(--z-bar) - 1);background:var(--bg);overflow:hidden auto;overscroll-behavior:none;scrollbar-width:none;opacity:0;transition:opacity .45s ease-out;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.sv::-webkit-scrollbar{display:none}
.sv.in{opacity:1}
.sv.out{opacity:0;transition:opacity .2s var(--out)}
.sv-mk{position:fixed;z-index:2;top:calc(env(safe-area-inset-top) + 10px);left:max(14px,env(safe-area-inset-left));width:44px;height:44px;display:grid;place-items:center;color:var(--fg)}
.sv-mk svg{width:24px;height:24px;fill:currentColor}
.sv-x{all:unset;box-sizing:border-box;cursor:pointer;position:fixed;z-index:2;top:calc(env(safe-area-inset-top) + 10px);right:max(14px,env(safe-area-inset-right));width:44px;height:44px;border-radius:50%;border:1px solid var(--line);display:grid;place-items:center;color:var(--fg);transition:background-color .2s}
.sv-x svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
@media(hover:hover){.sv-x:hover{background:var(--hov)}}
.sv-x:focus-visible,.sv button:focus-visible{outline:1px solid var(--ring);outline-offset:2px}
.sv-pg{min-height:100%;display:grid;place-items:center;padding:calc(env(safe-area-inset-top) + 80px) 24px 80px;box-sizing:border-box}
.sv-g{display:flex;align-items:center;justify-content:center;gap:48px}
/* the tilt: on a laptop the card leans a few degrees toward the pointer while it's over it, on the same soft spring as the lamp, and settles flat when it leaves */
.sv-tl{flex:none;transform:perspective(1200px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transform-style:preserve-3d}
.sv-st{position:relative;width:var(--cw);height:var(--ch);flex:none;border-radius:var(--r-panel);overflow:hidden;box-shadow:var(--held);background:var(--soft);opacity:0;transform:translateY(28px) scale(.96);transition:transform .2s,opacity .2s}
.sv.in .sv-st{opacity:1;transform:none;transition:transform .85s var(--ease),opacity .4s}
.sv-st canvas{display:block;width:100%;height:100%}
.sv-lt{position:absolute;inset:0;pointer-events:none;opacity:var(--light);background:radial-gradient(60% 40% at var(--lx,22%) var(--ly,14%),rgba(255,255,255,.2),rgba(255,255,255,0) 70%)}
.sv-i{width:360px;flex:none;opacity:0;transform:translateX(-30%) scale(.96);transition:transform .2s,opacity .2s}
.sv.in .sv-i{opacity:1;transform:none;transition:transform .85s var(--ease) .1s,opacity .4s .1s}
.sv-i h2{margin:0;font-size:var(--fs-6);font-weight:500;letter-spacing:-.02em;line-height:1.1;text-wrap:balance;color:var(--fg)}
.sv-by{margin:6px 0 0;font-size:var(--fs-4);color:var(--m);overflow-wrap:anywhere}
.sv-row{display:flex;align-items:center;gap:10px;margin-top:28px}
.sv-go{all:unset;box-sizing:border-box;cursor:pointer;height:46px;padding:0 22px 0 18px;border-radius:var(--r-pill);background:var(--fg);color:var(--on-fg);display:inline-flex;align-items:center;gap:8px;font-size:var(--fs-4);font-weight:500;white-space:nowrap;transition:transform .35s var(--ease),opacity .25s}
.sv-go svg,.sv-cp svg,.sv-dl svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.sv-go:active{transform:scale(.96)}
.sv-go[aria-disabled=true],.sv-dl[aria-disabled=true]{opacity:.5;cursor:default}
.sv-cp,.sv-dl{all:unset;box-sizing:border-box;cursor:pointer;width:46px;height:46px;border-radius:50%;border:1px solid var(--line2);display:grid;place-items:center;color:var(--fg);transition:transform .35s var(--ease),background-color .2s}
.sv-dl[hidden]{display:none}
.sv-cp:active,.sv-dl:active{transform:scale(.92)}
@media(hover:hover){.sv-cp:hover,.sv-dl:hover{background:var(--hov)}.sv-go:hover{transform:scale(1.02)}}
@media(max-width:1040px){.sv-g{flex-direction:column;gap:32px}.sv-i{width:var(--cw);transform:translateY(-30%) scale(.96)}}
@media(max-width:700px){
  .sv-pg{display:block;padding:calc(env(safe-area-inset-top) + 64px) 0 calc(env(safe-area-inset-bottom) + 120px)}
  .sv-g{gap:24px}
  .sv-x{display:none}
  .sv-i{width:auto;padding:0 24px}
  .sv-st{border-radius:var(--r-in)}
  .sv-i h2{font-size:var(--fs-5)}
  .sv-row{margin-top:20px}
}
@media(prefers-reduced-motion:reduce){.sv,.sv-st,.sv-i,.sv.in .sv-st,.sv.in .sv-i{transition:opacity .2s;transform:none}.sv-tl{transform:none}}
`;
let st=null;
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const phone=()=>matchMedia('(max-width:700px)').matches;
function canFiles(){try{return !!(navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'],{type:'image/png'})],'x.png',{type:'image/png'})]}))}catch{return false}}
const MARKSVG=`<svg viewBox="0 0 350 350" aria-hidden="true">${MARK.map(d=>`<path fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`;
const escH=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const I={share:'<path d="M12 3.5v11M8 7.5l4-4 4 4M7 11H6.5A1.5 1.5 0 0 0 5 12.5v6A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-6a1.5 1.5 0 0 0-1.5-1.5H17"/>',
  dl:'<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',x:'<path d="M7 7l10 10M17 7L7 17"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

function open(o){
  if(st)return;
  if(!document.getElementById('sv-css')){const s=document.createElement('style');s.id='sv-css';s.textContent=CSS;document.head.appendChild(s)}
  const c=pal(o.colors),v=document.createElement('div');v.className='sv';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-labelledby','svT');v.tabIndex=-1;
  v.innerHTML=`<a class="sv-mk" href="/" aria-label="Crate Dig">${MARKSVG}</a><button class="sv-x" type="button" aria-label="Close">${svg('x')}</button>
  <div class="sv-pg"><div class="sv-g">
    <div class="sv-tl"><div class="sv-st"><canvas width="${W}" height="${H}" role="img" aria-label="Your top 10 as a picture"></canvas><div class="sv-lt"></div></div></div>
    <div class="sv-i"><h2 id="svT">My 2026 top 10</h2>${o.name?`<p class="sv-by">by ${escH(o.name)}</p>`:''}
      <div class="sv-row"><button type="button" class="sv-go" aria-disabled="true"></button><button type="button" class="sv-dl" aria-label="Download image" hidden>${svg('dl')}</button><button type="button" class="sv-cp" aria-label="Copy link">${svg('link')}</button></div></div>
  </div></div>`;
  document.body.appendChild(v);
  const stage=v.querySelector('.sv-st'),tl=v.querySelector('.sv-tl'),cv=v.querySelector('canvas'),go=v.querySelector('.sv-go'),cp=v.querySelector('.sv-cp'),dl=v.querySelector('.sv-dl');
  st={v,o,files:canFiles(),blob:null,lx:22,ly:14,tx:22,ty:14,vx:0,vy:0,raf:0,rx:0,ry:0,trx:0,try_:0,vrx:0,vry:0};
  // the card's size: on a phone as tall as leaves the name and Share above the bar; on a laptop as tall as the screen allows beside them
  const env=k=>{const t=document.createElement('div');t.style.cssText=`position:fixed;top:env(safe-area-inset-${k})`;document.body.appendChild(t);const y=parseFloat(getComputedStyle(t).top)||0;t.remove();return y};
  const size=()=>{let ch;if(phone()){const info=v.querySelector('.sv-i').offsetHeight;ch=Math.max(220,Math.min((innerWidth-48)*16/9,innerHeight-env('top')-env('bottom')-64-24-info-100))}else ch=Math.max(300,Math.min(innerHeight-200,780));
    const cw=Math.round(ch*9/16);ch=Math.round(cw*16/9);v.style.setProperty('--cw',cw+'px');v.style.setProperty('--ch',ch+'px')};
  // the lamp: on a laptop the light on the card follows the mouse on a soft spring, as it does on a record
  // and the tilt rides the same spring: up to 6° toward the pointer while it's over the card, back to flat when it leaves
  const MAXT=6,spring=(p,v,t,dt)=>{v+=(-160*(p-t)-24*v)*dt;return[p+v*dt,v]};
  const tick=t=>{st.raf=0;const dt=1/60;[st.lx,st.vx]=spring(st.lx,st.vx,st.tx,dt);[st.ly,st.vy]=spring(st.ly,st.vy,st.ty,dt);
    [st.rx,st.vrx]=spring(st.rx,st.vrx,st.trx,dt);[st.ry,st.vry]=spring(st.ry,st.vry,st.try_,dt);
    stage.style.setProperty('--lx',st.lx.toFixed(1)+'%');stage.style.setProperty('--ly',st.ly.toFixed(1)+'%');
    tl.style.setProperty('--rx',st.rx.toFixed(2)+'deg');tl.style.setProperty('--ry',st.ry.toFixed(2)+'deg');
    const d=Math.abs(st.lx-st.tx)+Math.abs(st.ly-st.ty)+Math.abs(st.rx-st.trx)+Math.abs(st.ry-st.try_),s=Math.abs(st.vx)+Math.abs(st.vy)+Math.abs(st.vrx)+Math.abs(st.vry);
    if(d>.02||s>.02)st.raf=requestAnimationFrame(tick)};
  const flat=()=>{st.trx=st.try_=0;if(!st.raf)st.raf=requestAnimationFrame(tick)};
  if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduce()){v.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();if(!r.width)return;
    const px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height,on=px>=0&&px<=1&&py>=0&&py<=1;
    st.tx=Math.max(-20,Math.min(120,px*100));st.ty=Math.max(-20,Math.min(120,py*100));
    st.trx=on?(.5-py)*2*MAXT:0;st.try_=on?(px-.5)*2*MAXT:0;if(!st.raf)st.raf=requestAnimationFrame(tick)});
    v.addEventListener('pointerleave',flat)}
  v.querySelector('.sv-x').addEventListener('click',close);
  st.key=e=>{if(e.key==='Escape'){e.preventDefault();close()}};document.addEventListener('keydown',st.key);
  const label=()=>{go.innerHTML=st.files?`${svg('share')}<span>Share</span>`:`${svg('dl')}<span>Save image</span>`;go.setAttribute('aria-disabled',String(!st.blob));dl.setAttribute('aria-disabled',String(!st.blob))};
  // Share: the picture alone (a link riding along makes some apps drop one or the other; the address is printed on it).
  // Download saves the PNG itself: a circle beside Share where pictures can be shared, and Share's own job (Save image) where they can't
  const save=btn=>{if(!st.blob)return;o.onShare?.();const u=URL.createObjectURL(st.blob),a=document.createElement('a');a.href=u;a.download='my-2026-top-10.png';
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
    if(btn===go){go.innerHTML=`${svg('check')}<span>Saved</span>`;setTimeout(label,1600)}else{dl.innerHTML=svg('check');setTimeout(()=>dl.innerHTML=svg('dl'),1600)}};
  go.addEventListener('click',async()=>{if(!st.blob)return;
    if(st.files){o.onShare?.();try{await navigator.share({files:[new File([st.blob],'my-2026-top-10.png',{type:'image/png'})]})}catch{}return}
    save(go)});
  dl.hidden=!st.files;dl.addEventListener('click',()=>save(dl));
  // Safari only lets the clipboard be written during the tap, so the link goes in as a promise there
  cp.addEventListener('click',async()=>{o.onShare?.();const p=o.link();
    try{if(window.ClipboardItem&&navigator.clipboard?.write)await navigator.clipboard.write([new ClipboardItem({'text/plain':p.then(u=>new Blob([u],{type:'text/plain'}))})]);else await navigator.clipboard.writeText(await p)}
    catch{try{await navigator.clipboard.writeText(await p)}catch{return}}
    cp.innerHTML=svg('check');cp.setAttribute('aria-label','Link copied');setTimeout(()=>{cp.innerHTML=svg('link');cp.setAttribute('aria-label','Copy link')},1600)});
  st.ro=new ResizeObserver(size);st.ro.observe(document.documentElement);size();label();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{v.classList.add('in');v.focus({preventScroll:true})}));
  // draw now, covers or not, then again as covers arrive; the picture to share is made from the last drawing, ready before Share is pressed
  const recs=o.recs.slice(0,10),ims=new Array(recs.length).fill(null);let url='';
  const render=()=>{if(st?.v===v)paint(cv,'list',{...o,recs,ims,url},c)};
  render();
  const loads=recs.map((r,i)=>load(r).then(im=>{ims[i]=im;render()}));
  const linkP=Promise.race([o.link(),new Promise(r=>setTimeout(()=>r(''),1500))]).catch(()=>'').then(u=>{
    // a short link prints whole; a long one (the short link didn't come back) prints as the maker's address
    url=!u?'':/\?/.test(u)?location.host+'/2026':String(u).replace(/^https?:\/\//,'');render()});
  Promise.all([...loads,linkP,document.fonts?.ready]).then(()=>{if(st?.v!==v)return;render();
    cv.toBlob(b=>{if(st?.v===v){st.blob=b;label()}},'image/png')});
}
function close(){if(!st||st.closing)return;const s=st;s.closing=true;document.removeEventListener('keydown',s.key);s.ro.disconnect();
  s.v.classList.remove('in');s.v.classList.add('out');s.v.style.pointerEvents='none';
  setTimeout(()=>{cancelAnimationFrame(s.raf);s.v.remove();if(st===s)st=null},reduce()?0:220);s.o.onClose?.()}
window.Story={open,close,draw,files:canFiles};
})();

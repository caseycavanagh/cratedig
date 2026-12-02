// Story cards for a 2026 top 10 (Casey's picks, 2026-12-01, from the story sheet: cards A and C, swipe to pick (S4) with a Story/Link switch (S2)).
// Instagram, TikTok and Snapchat take no links from a web page, only a picture handed to the phone's own share sheet. So Share in the maker opens
// the cards the way the crate opens a record (its LP view): two 1080×1920 pictures drawn here on canvases, A the list and C the covers five by two
// (I, the spines, was dropped after a try), each shown as the record with its details beside it. Swipe between them, turn one over to its link.
// Share hands the picture facing you alone to the share sheet (navigator.share with files); a browser that can't share pictures saves it instead.
// The pictures are drawn as the view opens, because Safari only opens the share sheet straight after a tap: nothing is fetched once Share is pressed.
// Covers load with crossOrigin (Spotify and Apple send CORS headers); one that can't be read is a soft square. Crate Dig sits bottom left on each.
// Story.open({recs, name, colors:{bg,fg,n}, link:()=>Promise<url>, og:'/og/2026?…', title, onShare(), onClose()}), Story.close()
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

// ---- the view: the crate's open record (LP view), with a story card for the record ----
// On a phone the card sits on top and its details under it (name, who, which card, Share and the link); on a laptop the pair is centered,
// card left, details right. The other card waits as a sliver at the edge of the screen, level with this one, and comes in with your finger:
// sweep sideways anywhere but on the card, tap the sliver, or the arrow keys. The card itself turns over like a sleeve: drag it round or tap
// it, and its back is the link preview. Share shares what faces you: the picture on the front, the link on the back.
const CSS=`
.sv{position:fixed;inset:0;z-index:calc(var(--z-bar) - 1);background:var(--bg);overflow:hidden auto;overscroll-behavior:none;scrollbar-width:none;opacity:0;transition:opacity .45s ease-out;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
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
.sv-g{position:relative;display:flex;align-items:center;justify-content:center;gap:48px}
.sv-st{position:relative;width:var(--cw);height:var(--ch);flex:none;perspective:2200px;opacity:0;transform:translateY(28px) scale(.96);transition:transform .2s,opacity .2s}
.sv.in .sv-st{opacity:1;transform:none;transition:transform .85s var(--ease),opacity .4s}
.sv-c{position:absolute;inset:0;transform-style:preserve-3d;cursor:grab;touch-action:none}
.sv-c.side{cursor:pointer}
.sv-f,.sv-b{position:absolute;inset:0;border-radius:var(--r-cover);overflow:hidden;box-shadow:var(--rest);background:var(--soft)}
.sv-f canvas{display:block;width:100%;height:100%}
.sv-lt{position:absolute;inset:0;pointer-events:none;opacity:var(--light);background:radial-gradient(60% 40% at var(--lx,22%) var(--ly,14%),rgba(255,255,255,.2),rgba(255,255,255,0) 70%)}
.sv-b{transform:rotateY(180deg);background:var(--bg);box-shadow:0 0 0 1px var(--line),var(--rest);display:flex;flex-direction:column;justify-content:center;gap:5%;padding:0 8%}
.sv-b img{display:block;width:100%;aspect-ratio:1200/630;object-fit:cover;border-radius:3px;background:var(--soft)}
.sv-b b{display:block;font-size:clamp(13px,calc(var(--cw)/15),var(--fs-5));font-weight:500;letter-spacing:-.015em;line-height:1.2;color:var(--fg);overflow-wrap:anywhere}
.sv-b span{display:block;margin-top:6px;font-size:clamp(11px,calc(var(--cw)/24),var(--fs-3));color:var(--t2);overflow-wrap:anywhere}
.sv-b .mk{position:absolute;left:8%;bottom:5.5%;display:flex;align-items:center;gap:8px;font-weight:var(--w-name);font-size:clamp(11px,calc(var(--cw)/24),var(--fs-3));color:var(--fg)}
.sv-b .mk svg{width:1.35em;height:1.35em;fill:currentColor}
.sv-i{width:360px;flex:none;opacity:0;transform:translateX(-30%) scale(.96);transition:transform .2s,opacity .2s}
.sv.in .sv-i{opacity:1;transform:none;transition:transform .85s var(--ease) .1s,opacity .4s .1s}
.sv-i h2{margin:0;font-size:var(--fs-6);font-weight:500;letter-spacing:-.02em;line-height:1.1;text-wrap:balance;color:var(--fg)}
.sv-by{margin:6px 0 0;font-size:var(--fs-4);color:var(--m);overflow-wrap:anywhere}
.sv-fa{margin:18px 0 0;font-size:var(--fs-3);color:var(--t2);min-height:1.4em;transition:opacity .2s}
.sv-row{display:flex;align-items:center;gap:10px;margin-top:28px}
.sv-go{all:unset;box-sizing:border-box;cursor:pointer;height:46px;padding:0 22px 0 18px;border-radius:var(--r-pill);background:var(--fg);color:var(--on-fg);display:inline-flex;align-items:center;gap:8px;font-size:var(--fs-4);font-weight:500;white-space:nowrap;transition:transform .35s var(--ease),opacity .25s}
.sv-go svg,.sv-cp svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.sv-go:active{transform:scale(.96)}
.sv-go[aria-disabled=true]{opacity:.5;cursor:default}
.sv-cp{all:unset;box-sizing:border-box;cursor:pointer;width:46px;height:46px;border-radius:50%;border:1px solid var(--line2);display:grid;place-items:center;color:var(--fg);transition:transform .35s var(--ease),background-color .2s}
.sv-cp:active{transform:scale(.92)}
@media(hover:hover){.sv-cp:hover{background:var(--hov)}.sv-go:hover{transform:scale(1.02)}}
.sv-pk{position:absolute;z-index:1;width:var(--cw);height:var(--ch);cursor:pointer;border-radius:var(--r-cover);overflow:hidden;opacity:.9;transition:opacity .3s}
.sv-pk canvas{display:block;width:100%;height:100%}
.sv-pk[hidden]{display:none}
.sv-tip{position:fixed;z-index:3;left:0;top:0;padding:8px 12px;border-radius:var(--r-in);background:var(--glass);border:1px solid var(--line);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);font-size:var(--fs-2);color:var(--fg);pointer-events:none;opacity:0;transform:translate(-50%,-100%) translateY(4px);transition:opacity .12s,transform 0s .12s}
.sv-tip.on{opacity:1;transform:translate(-50%,-100%);transition:opacity .2s,transform .45s var(--ease)}
@media(max-width:1040px){.sv-g{flex-direction:column;gap:32px}.sv-i{width:var(--cw);transform:translateY(-30%) scale(.96)}}
@media(max-width:700px){
  .sv-pg{display:block;padding:calc(env(safe-area-inset-top) + 64px) 0 calc(env(safe-area-inset-bottom) + 120px)}
  .sv-g{gap:24px}
  .sv-x{display:none}
  .sv-i{width:auto;padding:0 24px}
  .sv-i h2{font-size:var(--fs-5)}
  .sv-fa{margin-top:12px}
  .sv-row{margin-top:20px}
}
@media(prefers-reduced-motion:reduce){.sv,.sv-st,.sv-i,.sv.in .sv-st,.sv.in .sv-i{transition:opacity .2s;transform:none}}
`;
let st=null;
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine=()=>matchMedia('(hover:hover) and (pointer:fine)').matches;
const phone=()=>matchMedia('(max-width:700px)').matches;
function canFiles(){try{return !!(navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'],{type:'image/png'})],'x.png',{type:'image/png'})]}))}catch{return false}}
const MARKSVG=`<svg viewBox="0 0 350 350" aria-hidden="true">${MARK.map(d=>`<path fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`;
const escH=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const I={share:'<path d="M12 3.5v11M8 7.5l4-4 4 4M7 11H6.5A1.5 1.5 0 0 0 5 12.5v6A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-6a1.5 1.5 0 0 0-1.5-1.5H17"/>',
  dl:'<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',x:'<path d="M7 7l10 10M17 7L7 17"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const FACTS={list:'The list, for your story',wall:'The covers, for your story'};
// the sleeve's spring and pose, as the crate's open record has them (SK, SC, REST and TILT in public/index.html)
const SK=190,SC=24;

function open(o){
  if(st)return;
  if(!document.getElementById('sv-css')){const s=document.createElement('style');s.id='sv-css';s.textContent=CSS;document.head.appendChild(s)}
  const c=pal(o.colors),v=document.createElement('div');v.className='sv';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-labelledby','svT');v.tabIndex=-1;
  v.innerHTML=`<a class="sv-mk" href="/" aria-label="Crate Dig">${MARKSVG}</a><button class="sv-x" type="button" aria-label="Close">${svg('x')}</button>
  <div class="sv-pg"><div class="sv-g">
  ${ORDER.map((k,i)=>`<div class="sv-pk" data-i="${i}" aria-hidden="true" hidden><canvas width="${W}" height="${H}"></canvas></div>`).join('')}
    <div class="sv-st">${ORDER.map((k,i)=>`<div class="sv-c" data-i="${i}" role="button" tabindex="${i?-1:0}" aria-label="Turn the card over"><div class="sv-f"><canvas width="${W}" height="${H}"></canvas><div class="sv-lt"></div></div><div class="sv-b" style="visibility:hidden"><img alt="" src="${escH(o.og)}" onerror="this.remove()"><div><b>${escH(o.title||'')}</b><span class="sv-u"></span></div><span class="mk">${MARKSVG}Crate Dig</span></div></div>`).join('')}</div>
    <div class="sv-i"><h2 id="svT">My 2026 top 10</h2>${o.name?`<p class="sv-by">by ${escH(o.name)}</p>`:''}<p class="sv-fa"></p>
      <div class="sv-row"><button type="button" class="sv-go" aria-disabled="true"></button><button type="button" class="sv-cp" aria-label="Copy link">${svg('link')}</button></div></div>
  </div></div><div class="sv-tip" aria-hidden="true">Turn the card over</div>`;
  document.body.appendChild(v);
  const stage=v.querySelector('.sv-st'),cards=[...v.querySelectorAll('.sv-c')],cvs=[...v.querySelectorAll('.sv-c canvas')],pks=[...v.querySelectorAll('.sv-pk')],pcv=pks.map(p=>p.querySelector('canvas'));
  const go=v.querySelector('.sv-go'),fa=v.querySelector('.sv-fa'),tip=v.querySelector('.sv-tip');
  const rest=()=>phone()?{ry:0,rx:0}:{ry:-3,rx:-1};
  st={v,o,c,i:0,pos:0,pv:0,to:0,files:canFiles(),blobs:[],sl:ORDER.map(()=>({ry:rest().ry,rx:rest().rx,vy:0,vx:0,ty:rest().ry,tx:rest().rx})),raf:0,t:0};
  // sizes: on a phone the card is as tall as leaves its name and Share in view; on a laptop as tall as the screen allows beside its details
  const size=()=>{let ch;if(phone()){const info=v.querySelector('.sv-i').offsetHeight;ch=Math.max(220,Math.min((innerWidth-48)*16/9,innerHeight-env('top')-env('bottom')-64-24-info-100))}else ch=Math.max(300,Math.min(innerHeight-200,780));
    const cw=Math.round(ch*9/16);ch=Math.round(cw*16/9);v.style.setProperty('--cw',cw+'px');v.style.setProperty('--ch',ch+'px');st.cw=cw;st.ch=ch;placePeeks()};
  const env=k=>{const t=document.createElement('div');t.style.cssText=`position:fixed;top:env(safe-area-inset-${k})`;document.body.appendChild(t);const y=parseFloat(getComputedStyle(t).top)||0;t.remove();return y};
  // the slivers: the other cards at the screen's edges, level with this one (14px on a phone, 28 on a laptop)
  // the slivers: the other cards at the screen's edges, level with this one (14px on a phone, 28 on a laptop); they ride in the page so they scroll with it
  function placePeeks(){const g=stage.parentElement.getBoundingClientRect(),sl=phone()?14:28,left=stage.offsetLeft;st.off=innerWidth-sl-(g.left+left);st.offL=g.left+left+st.cw-sl;
    pks.forEach((p,i)=>{const d=i-st.to;p.hidden=Math.abs(d)!==1;p.style.top=stage.offsetTop+'px';p.style.left=(d<0?sl-st.cw-g.left:innerWidth-sl-g.left)+'px'})}
  // each card's place: the one you're on in the middle, the others off to the sides, sliding with the finger
  function place(){const off=st.off||innerWidth;cards.forEach((e,i)=>{const d=i-st.pos,s=st.sl[i];
    e.style.transform=`translate3d(${(d*(d<0?st.offL||off:off)).toFixed(1)}px,0,0) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;
    e.style.visibility=Math.abs(d)>=1?'hidden':'';
    const back=Math.cos(s.ry*Math.PI/180)<0;e.firstElementChild.style.visibility=back?'hidden':'';e.lastElementChild.style.visibility=back?'':'hidden'});
    pks.forEach(p=>p.style.opacity=String(Math.max(0,.9-Math.abs(st.pos-st.to)*3)))}
  function tick(t){st.raf=0;const dt=st.t?Math.min(.032,(t-st.t)/1000):1/60;st.t=t;let busy=false;
    if(!st.sliding){if(reduce()){st.pos=st.to;st.pv=0}else{st.pv+=(-170*(st.pos-st.to)-26*st.pv)*dt;st.pos+=st.pv*dt;if(Math.abs(st.pos-st.to)<.0005&&Math.abs(st.pv)<.002){st.pos=st.to;st.pv=0}else busy=true}}
    st.sl.forEach((s,i)=>{if(st.turning===i)return;if(reduce()){s.ry=s.ty;s.rx=s.tx;s.vy=s.vx=0;return}
      s.vy+=(-SK*(s.ry-s.ty)-SC*s.vy)*dt;s.ry+=s.vy*dt;s.vx+=(-SK*(s.rx-s.tx)-SC*s.vx)*dt;s.rx+=s.vx*dt;
      if(Math.abs(s.ry-s.ty)<.02&&Math.abs(s.vy)<.05&&Math.abs(s.rx-s.tx)<.02&&Math.abs(s.vx)<.05){s.ry=s.ty;s.rx=s.tx;s.vy=s.vx=0}else busy=true});
    place();if(busy)st.raf=requestAnimationFrame(tick);else{st.t=0}}
  const run=()=>{if(!st.raf)st.raf=requestAnimationFrame(tick)};st.run=run;
  const facing=()=>Math.cos(st.sl[st.to].ry*Math.PI/180)<0?'link':'story';
  function label(){const link=facing()==='link',save=!link&&!st.files;go.innerHTML=`${svg(save?'dl':'share')}<span>${link?'Share link':save?'Save image':'Share'}</span>`;
    go.setAttribute('aria-disabled',String(!link&&!st.blobs[st.to]));fa.textContent=link?'The link, for anywhere':FACTS[ORDER[st.to]]}
  st.label=label;
  function show(i){i=Math.max(0,Math.min(ORDER.length-1,i));if(i===st.to){run();return}st.to=i;cards.forEach((e,j)=>e.tabIndex=j===i?0:-1);placePeeks();label();run()}
  const turn=i=>{const s=st.sl[i],r=rest();s.ty=r.ry+180*Math.round((s.ty-r.ry)/180)+180;s.tx=r.rx;run();setTimeout(label,160)};
  // the card: drag it round to turn it (it follows your hand exactly), let go and it settles face on, or turned; a tap turns it
  let cd=null;
  stage.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;const el=e.target.closest('.sv-c');if(!el)return;const i=+el.dataset.i;if(i!==st.to)return;
    const s=st.sl[i];cd={i,x:e.clientX,y:e.clientY,ry:s.ry,lt:performance.now(),moved:false};st.turning=i;s.vy=0;el.setPointerCapture?.(e.pointerId)});
  stage.addEventListener('pointermove',e=>{const f=cards[st.to].getBoundingClientRect();if(f.width){cards[st.to].style.setProperty('--lx',((e.clientX-f.left)/f.width*100).toFixed(1)+'%');cards[st.to].style.setProperty('--ly',((e.clientY-f.top)/f.height*100).toFixed(1)+'%')}
    if(fine()&&!cd){tip.style.left=e.clientX+'px';tip.style.top=(e.clientY-14)+'px';tip.classList.add('on')}
    if(!cd)return;const dx=e.clientX-cd.x;if(Math.abs(dx)>4||Math.abs(e.clientY-cd.y)>4)cd.moved=true;
    const s=st.sl[cd.i],now=performance.now(),y=cd.ry+dx*.6;s.vy=.6*s.vy+.4*(y-s.ry)/Math.max(.008,(now-cd.lt)/1000);cd.lt=now;s.ry=y;place()});
  stage.addEventListener('pointerleave',()=>tip.classList.remove('on'));
  const cardUp=()=>{if(!cd)return;const s=st.sl[cd.i],r=rest();st.turning=null;tip.classList.remove('on');
    if(!cd.moved){s.vy=0;s.ty=r.ry+180*Math.round((s.ry-r.ry)/180)+180}else s.ty=r.ry+180*Math.round((s.ry+s.vy*.12-r.ry)/180);
    s.tx=r.rx;cd=null;run();setTimeout(label,160)};
  stage.addEventListener('pointerup',cardUp);stage.addEventListener('pointercancel',cardUp);
  cards.forEach((e,i)=>e.addEventListener('keydown',k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();turn(i)}}));
  // sideways anywhere else: the cards slide with the finger and settle on the one the flick was heading for
  let sw=null;
  v.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.target.closest('.sv-c,button,a,.sv-pk'))return;sw={x:e.clientX,y:e.clientY,p:st.to,ax:null,last:[[e.timeStamp,e.clientX]]}});
  v.addEventListener('pointermove',e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
    if(!sw.ax){if(Math.abs(dx)<8&&Math.abs(dy)<8)return;sw.ax=Math.abs(dx)>Math.abs(dy)?'x':'y';if(sw.ax==='x'){st.sliding=true;v.setPointerCapture?.(e.pointerId)}}
    if(sw.ax!=='x')return;let p=sw.p-dx/(st.off||innerWidth);const max=ORDER.length-1;if(p<0)p=p/4;else if(p>max)p=max+(p-max)/4;st.pos=p;sw.last.push([e.timeStamp,e.clientX]);if(sw.last.length>5)sw.last.shift();place()});
  const swUp=()=>{if(!sw)return;const was=sw;sw=null;if(was.ax!=='x')return;st.sliding=false;
    const [t0,xa]=was.last[0],[t1,xb]=was.last[was.last.length-1],vx=t1>t0?(xb-xa)/(t1-t0):0;
    const off=st.off||innerWidth,to=Math.round(st.pos-vx*200/off);st.pv=-vx*1000/off;show(to);run()};
  v.addEventListener('pointerup',swUp);v.addEventListener('pointercancel',swUp);
  pks.forEach(p=>p.addEventListener('click',()=>show(+p.dataset.i)));
  v.querySelector('.sv-x').addEventListener('click',close);
  st.key=e=>{if(e.key==='Escape'){e.preventDefault();close()}else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.target.closest?.('input')){e.preventDefault();show(st.to+(e.key==='ArrowLeft'?-1:1))}};
  document.addEventListener('keydown',st.key);
  // Share: what faces you. The picture alone (a link riding along makes some apps drop one or the other; its address is printed on it), or the link
  go.addEventListener('click',async()=>{if(go.getAttribute('aria-disabled')==='true')return;o.onShare?.();
    if(facing()==='link'){const url=await o.link();if(navigator.share){try{await navigator.share({title:o.title,url})}catch{}}else copy(url);return}
    const b=st.blobs[st.to],name=`my-2026-top-10-${ORDER[st.to]==='list'?'list':'covers'}.png`;
    if(st.files){try{await navigator.share({files:[new File([b],name,{type:'image/png'})]})}catch{}return}
    const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
    go.innerHTML=`${svg('check')}<span>Saved</span>`;setTimeout(label,1600)});
  const cp=v.querySelector('.sv-cp');cp.addEventListener('click',()=>{o.onShare?.();copy()});
  // Safari only lets the clipboard be written during the tap, so the link goes in as a promise there
  async function copy(known){const p=known?Promise.resolve(known):o.link();
    try{if(window.ClipboardItem&&navigator.clipboard?.write)await navigator.clipboard.write([new ClipboardItem({'text/plain':p.then(u=>new Blob([u],{type:'text/plain'}))})]);else await navigator.clipboard.writeText(await p)}
    catch{try{await navigator.clipboard.writeText(await p)}catch{return}}
    cp.innerHTML=svg('check');cp.setAttribute('aria-label','Link copied');setTimeout(()=>{cp.innerHTML=svg('link');cp.setAttribute('aria-label','Copy link')},1600)}
  st.ro=new ResizeObserver(()=>{size();place()});st.ro.observe(document.documentElement);size();place();label();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{v.classList.add('in');v.focus({preventScroll:true})}));
  // draw now, covers or not, then again as covers arrive; the pictures to share are made from the last drawing
  const recs=o.recs.slice(0,10),ims=new Array(recs.length).fill(null);let url='';
  const render=()=>{if(st?.v!==v)return;ORDER.forEach((k,i)=>{paint(cvs[i],k,{...o,recs,ims,url},c);pcv[i].getContext('2d').drawImage(cvs[i],0,0)})};
  render();
  const loads=recs.map((r,i)=>load(r).then(im=>{ims[i]=im;render()}));
  const linkP=Promise.race([o.link(),new Promise(r=>setTimeout(()=>r(''),1500))]).catch(()=>'').then(u=>{
    // a short link prints whole; a long one (the short link didn't come back) prints as the maker's address
    url=!u?'':/\?/.test(u)?location.host+'/2026':String(u).replace(/^https?:\/\//,'');v.querySelectorAll('.sv-u').forEach(e=>e.textContent=url);render()});
  Promise.all([...loads,linkP,document.fonts?.ready]).then(()=>{if(st?.v!==v)return;render();
    return Promise.all(cvs.map(cv=>new Promise(r=>cv.toBlob(r,'image/png')))).then(b=>{if(st?.v===v){st.blobs=b;label()}})});
}
function close(){if(!st||st.closing)return;const s=st;s.closing=true;document.removeEventListener('keydown',s.key);s.ro.disconnect();
  s.v.classList.remove('in');s.v.classList.add('out');s.v.style.pointerEvents='none';
  setTimeout(()=>{cancelAnimationFrame(s.raf);s.v.remove();if(st===s)st=null},reduce()?0:220);s.o.onClose?.()}
window.Story={open,close,draw,files:canFiles};
})();

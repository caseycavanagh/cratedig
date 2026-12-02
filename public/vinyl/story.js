// Story cards for a 2026 top 10 (Casey's picks, 2026-12-01, from the story sheet: cards A, C and I, the share view S1 with S2's Story/Link switch).
// Instagram, TikTok and Snapchat take no links from a web page, only a picture handed to the phone's own share sheet, so Share opens a full-screen
// view of three 1080×1920 cards drawn here on a canvas: A the list, C the covers five by two, I the spines on two shelves of five. Swipe to pick one;
// Share hands that picture to the share sheet (navigator.share with files), or on a browser that can't share pictures, Save image downloads it.
// Link shows the link preview (/og/2026) and shares the address, as the bar's Share did before. Crate Dig sits bottom left on every card.
// The pictures are drawn as the view opens, because Safari only opens the share sheet straight after a tap: nothing is fetched once Share is pressed.
// Covers load with crossOrigin (Spotify and Apple send CORS headers); one that can't be read becomes a soft square.
// Story.open({recs:[{title,artist,thumb,fallback}], name, colors:{bg,fg,n}, link:()=>Promise<url>, og:'/og/2026?…', title, onShare, from})
(function(){
'use strict';
const W=1080,H=1920,P=96;
// the record mark, as src/lib/og.tsx draws it (public/vinyl/records-logo.svg)
const MARK=["M157.145 0.0252864C160.03 -0.268345 162.5 2.03448 162.5 4.94184V20.1458C162.5 22.7538 160.496 24.9183 157.911 25.2131C83.1157 33.7382 25.0003 97.5464 25 175C25 252.453 83.1156 316.262 157.911 324.787C160.496 325.082 162.5 327.245 162.5 329.853V345.057C162.5 347.965 160.03 350.268 157.145 349.975C68.8822 340.985 0 266.079 0 175C0.000299011 83.9203 68.8823 9.01514 157.145 0.0252864Z", "M187.5 4.94282C187.5 2.03527 189.97 -0.268454 192.855 0.0252864C281.118 9.01516 350 83.9211 350 175.001C350 266.08 281.118 340.985 192.855 349.975C189.97 350.269 187.5 347.966 187.5 345.058V329.853C187.5 327.245 189.504 325.082 192.089 324.787C266.884 316.262 325 252.454 325 175.001C325 97.5471 266.884 33.7373 192.089 25.2121C189.504 24.9174 187.5 22.7538 187.5 20.1458V4.94282Z", "M157.017 50.6613C159.943 50.2375 162.5 52.5624 162.5 55.5269V70.8483C162.5 73.3761 160.618 75.495 158.133 75.9195C110.937 83.9772 75.0003 125.27 75 175C75 224.729 110.936 266.022 158.133 274.079C160.618 274.504 162.5 276.623 162.5 279.151V294.473C162.5 297.438 159.943 299.763 157.017 299.34C96.5016 290.577 50 238.246 50 175C50.0003 111.753 96.5018 59.4244 157.017 50.6613Z", "M187.5 55.5279C187.5 52.5633 190.057 50.2374 192.983 50.6613C253.498 59.4244 300 111.754 300 175.001C300 238.247 253.498 290.576 192.983 299.339C190.057 299.763 187.5 297.438 187.5 294.473V279.151C187.5 276.623 189.381 274.504 191.867 274.079C239.063 266.022 275 224.73 275 175.001C275 125.271 239.064 83.9772 191.867 75.9195C189.381 75.4951 187.5 73.3762 187.5 70.8483V55.5279Z", "M156.713 101.879C159.712 101.123 162.5 103.489 162.5 106.59V122.448C162.5 124.733 160.947 126.705 158.79 127.447C139.132 134.215 125 152.948 125 175C125 197.051 139.132 215.785 158.79 222.553C160.947 223.295 162.5 225.266 162.5 227.552V243.409C162.5 246.51 159.712 248.877 156.713 248.121C124.13 239.916 100 210.29 100 175C100 139.709 124.13 110.084 156.713 101.879Z", "M187.5 106.59C187.5 103.489 190.287 101.123 193.286 101.878C225.869 110.083 250 139.709 250 175.001C250 210.291 225.869 239.917 193.286 248.122C190.287 248.877 187.5 246.51 187.5 243.41V227.551C187.5 225.266 189.053 223.294 191.21 222.552C210.868 215.784 225 197.052 225 175.001C225 152.949 210.868 134.215 191.21 127.447C189.053 126.705 187.5 124.734 187.5 122.448V106.59Z", "M174.622 150.689C188.429 150.689 199.622 161.91 199.622 175.751C199.622 189.593 188.429 200.814 174.622 200.814C160.815 200.814 149.622 189.593 149.622 175.751C149.622 161.91 160.815 150.689 174.622 150.689ZM174.622 170.739C171.861 170.739 169.622 172.983 169.622 175.751C169.622 178.52 171.861 180.764 174.622 180.764C177.383 180.764 179.622 178.52 179.622 175.751C179.622 172.983 177.383 170.739 174.622 170.739Z"];
const FONT='-apple-system,BlinkMacSystemFont,system-ui,"Segoe UI",Roboto,sans-serif';
const hex=h=>{h=(h||'').replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0)};
const mix=(a,b,p)=>{const A=hex(a),B=hex(b);return `rgb(${A.map((x,i)=>Math.round(x*p+B[i]*(1-p))).join(',')})`};
const lum=([r,g,b])=>(.2126*r+.7152*g+.0722*b)/255;

function load(r){return new Promise(res=>{if(!r||!r.thumb)return res(null);const tryU=(u,next)=>{const im=new Image();im.crossOrigin='anonymous';im.decoding='async';
  im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=1;c.getContext('2d').drawImage(im,0,0,1,1);c.getContext('2d').getImageData(0,0,1,1);res(im)}catch{next?tryU(next):res(null)}};
  im.onerror=()=>next?tryU(next):res(null);im.src=u};tryU(r.thumb,r.fallback)})}
// a cover's average color, pushed a little toward its own contrast, for its spine
function avg(im){try{const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.drawImage(im,0,0,8,8);const d=x.getImageData(0,0,8,8).data;let s=[0,0,0];
  for(let i=0;i<d.length;i+=4){s[0]+=d[i];s[1]+=d[i+1];s[2]+=d[i+2]}return s.map(v=>Math.round(Math.min(255,Math.max(0,(v/64-128)*1.25+128))))}catch{return null}}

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
    foot(x,c,o,1500)},
  // I, the spines: ten records seen from the shelf on two shelves of five, each spine in its cover's own color, number one pulled up a little
  spines(x,c,o){head(x,c,o,250,'left',96);const sw=(W-2*P)/5,sh=470;
    [470,990].forEach((top,row)=>{for(let k=0;k<5;k++){const i=row*5+k,r=o.recs[i],X=P+k*sw,lift=i===0?30:0,Y=top-lift,h=sh+lift;
      const col=r&&o.ims[i]?avg(o.ims[i]):null,bg=col?`rgb(${col})`:(r?c.soft:c.soft2),ink=col?(lum(col)>.55?'#111111':'#ffffff'):c.mu;
      x.fillStyle=bg;x.fillRect(X,Y,sw,h);
      const g=x.createLinearGradient(X,0,X+sw,0);g.addColorStop(0,'rgba(255,255,255,.14)');g.addColorStop(.12,'rgba(255,255,255,0)');g.addColorStop(.85,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.28)');x.fillStyle=g;x.fillRect(X,Y,sw,h);
      if(!r)continue;
      x.fillStyle=ink;x.font=`700 40px ${FONT}`;x.textAlign='center';x.fillText(String(i+1),X+sw/2,Y+h-28);x.textAlign='left';
      x.save();x.translate(X+sw/2,Y+30);x.rotate(Math.PI/2);const len=h-30-96;
      x.fillStyle=ink;x.font=`600 40px ${FONT}`;x.fillText(fit(x,r.title,len),0,-6);x.globalAlpha=.78;x.font=`500 28px ${FONT}`;x.fillText(fit(x,r.artist,len),0,34);x.restore()}
      x.fillStyle=mix(c.fg0,c.bg0,.28);x.fillRect(P-20,top+sh,W-2*P+40,12)});
    foot(x,c,o,1520)}
};
const ORDER=['list','wall','spines'],NAMES={list:'The list',wall:'The covers',spines:'The spines'};

async function draw(o){
  const c={bg:o.colors.bg,fg:o.colors.fg,n:o.colors.n||o.colors.fg,bg0:o.colors.bg,fg0:o.colors.fg,mu:mix(o.colors.fg,o.colors.bg,.7),soft:mix(o.colors.fg,o.colors.bg,.12),soft2:mix(o.colors.fg,o.colors.bg,.06)};
  try{await document.fonts?.ready}catch{}
  return Promise.all(ORDER.map(k=>new Promise(res=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
    x.fillStyle=c.bg;x.fillRect(0,0,W,H);try{CARDS[k](x,c,o)}catch(e){console.warn(e)}cv.toBlob(b=>res(b),'image/png')})))}

// ---- the share view ----
const IC={share:'<path d="M12 3.5v11M8 7.5l4-4 4 4M7 11H6.5A1.5 1.5 0 0 0 5 12.5v6A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-6a1.5 1.5 0 0 0-1.5-1.5H17"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',dl:'<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
  x:'<path d="M7 7l10 10M17 7L7 17"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',l:'<path d="M14.5 6l-6 6 6 6"/>',r:'<path d="M9.5 6l6 6-6 6"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const CSS=`
.sv{position:fixed;inset:0;z-index:var(--z-pop);display:flex;flex-direction:column;align-items:center;gap:14px;padding:calc(env(safe-area-inset-top) + 12px) 0 calc(env(safe-area-inset-bottom) + 20px);background:color-mix(in srgb,var(--bg) 94%,transparent);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);color:var(--fg);font-family:var(--sans);animation:svIn .35s var(--ease)}
.sv.out{opacity:0;transition:opacity .18s var(--out)}
@keyframes svIn{from{opacity:0}}
:where(.sv) button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}
.sv button:focus-visible{outline:1px solid var(--ring);outline-offset:2px}
.sv-top{position:relative;width:100%;display:flex;justify-content:center;padding:0 max(14px,env(safe-area-inset-right)) 0 max(14px,env(safe-area-inset-left));box-sizing:border-box}
.sv-tabs{display:flex;gap:4px;padding:3px;border-radius:var(--r-pill);background:var(--soft)}
.sv-tabs button{height:34px;padding:0 18px;border-radius:var(--r-pill);display:flex;align-items:center;font-size:var(--fs-2);font-weight:500;color:var(--t2);white-space:nowrap;transition:background-color .2s,color .2s}
.sv-tabs button[aria-pressed=true]{background:var(--fg);color:var(--on-fg)}
.sv-x{position:absolute;right:max(14px,env(safe-area-inset-right));top:0;width:40px;height:40px;border-radius:50%;display:grid!important;place-items:center;color:var(--t1);background:var(--soft)}
.sv-x svg,.sv-ar svg,.sv-go svg,.sv-cp svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}
.sv-mid{position:relative;flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}
.sv-car{height:100%;width:100%;display:grid;grid-auto-flow:column;grid-auto-columns:var(--cw);gap:14px;padding:0 calc(50% - var(--cw)/2);box-sizing:border-box;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;align-items:center}
.sv-car::-webkit-scrollbar{display:none}
.sv-c{scroll-snap-align:center;width:var(--cw);aspect-ratio:9/16;border-radius:12px;overflow:hidden;background:var(--soft);box-shadow:0 0 0 1px var(--line),var(--float);transition:opacity .3s,transform .4s var(--ease);opacity:.4;transform:scale(.94)}
.sv-c.on{opacity:1;transform:none}
.sv-c img{display:block;width:100%;height:100%}
.sv-c.wait{background:linear-gradient(100deg,var(--soft) 40%,var(--sel) 50%,var(--soft) 60%) 0 0/300% 100%;animation:svSh 1.4s linear infinite}
@keyframes svSh{to{background-position:-150% 0}}
.sv-ar{position:absolute;top:50%;width:48px;height:48px;margin-top:-24px;border-radius:50%;display:none!important;place-items:center;background:var(--glass);border:1px solid var(--line);color:var(--fg);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur)}
.sv-ar[disabled]{opacity:0;pointer-events:none}
@media(hover:hover) and (pointer:fine){.sv-ar{display:grid!important}}
.sv-ln{width:min(560px,calc(100% - 32px));display:grid;gap:10px}
.sv-ln img{display:block;width:100%;aspect-ratio:1200/630;border-radius:var(--r-in);background:var(--soft);box-shadow:0 0 0 1px var(--line);object-fit:cover}
.sv-ln p{margin:0;font-size:var(--fs-3);color:var(--t2);overflow-wrap:anywhere}
.sv-dots{display:flex;gap:6px;height:6px}
.sv-dots i{width:6px;height:6px;border-radius:3px;background:var(--t3);transition:width .3s var(--ease),background-color .2s}
.sv-dots i.on{width:18px;background:var(--fg)}
.sv-acts{display:grid;gap:10px;width:min(400px,calc(100% - 32px))}
.sv-go,.sv-cp{height:50px;border-radius:var(--r-pill);display:flex!important;align-items:center;justify-content:center;gap:8px;font-size:var(--fs-4);font-weight:500;white-space:nowrap;transition:transform .15s,opacity .2s}
.sv-go{background:var(--fg);color:var(--on-fg)}
.sv-go[aria-disabled=true]{opacity:.5;cursor:default}
.sv-cp{border:1px solid var(--line2);color:var(--fg)}
.sv-go:active,.sv-cp:active{transform:scale(.98)}
@media(min-width:701px){.sv-acts{grid-template-columns:1fr 1fr}}
@media(prefers-reduced-motion:reduce){.sv,.sv-c,.sv-dots i{animation:none;transition:none}.sv-c.wait{animation:none}}
`;
let st;
function canFiles(){try{return !!(navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'],{type:'image/png'})],'x.png',{type:'image/png'})]}))}catch{return false}}

function open(o){
  if(st)return;if(!document.getElementById('sv-css')){const s=document.createElement('style');s.id='sv-css';s.textContent=CSS;document.head.appendChild(s)}
  const files=canFiles(),from=o.from||document.activeElement;
  const v=document.createElement('div');v.className='sv';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label','Share');
  v.innerHTML=`<div class="sv-top"><div class="sv-tabs" role="group" aria-label="What to share"><button type="button" data-tab="story" aria-pressed="true">Story</button><button type="button" data-tab="link" aria-pressed="false">Link</button></div><button type="button" class="sv-x" aria-label="Close">${ic('x')}</button></div>
  <div class="sv-mid"><div class="sv-car" tabindex="-1">${ORDER.map(k=>`<div class="sv-c wait" role="img" aria-label="${NAMES[k]}"></div>`).join('')}</div><button type="button" class="sv-ar" data-d="-1" aria-label="Previous card">${ic('l')}</button><button type="button" class="sv-ar" data-d="1" aria-label="Next card">${ic('r')}</button>
  <div class="sv-ln" hidden><img alt="" src="${o.og}"><p></p></div></div>
  <div class="sv-dots" aria-hidden="true">${ORDER.map(()=>'<i></i>').join('')}</div>
  <div class="sv-acts"><button type="button" class="sv-go" aria-disabled="true"></button><button type="button" class="sv-cp">${ic('link')}<span>Copy link</span></button></div>`;
  document.body.appendChild(v);
  st={v,o,files,from,blobs:[],i:0,tab:'story',urls:[]};
  const car=v.querySelector('.sv-car'),cs=[...car.children],dots=[...v.querySelectorAll('.sv-dots i')],go=v.querySelector('.sv-go'),ars=[...v.querySelectorAll('.sv-ar')],mid=v.querySelector('.sv-mid');
  v.querySelector('.sv-ln p').textContent=o.title||'';
  // the cards are as tall as the room allows and never wider than the screen less a peek of the next one
  const size=()=>{const h=mid.clientHeight,w=Math.min(h*9/16,v.clientWidth-72);v.style.setProperty('--cw',Math.max(120,Math.round(w))+'px');
    const cw=parseFloat(v.style.getPropertyValue('--cw'));ars[0].style.left=`calc(50% - ${cw/2+72}px)`;ars[1].style.left=`calc(50% + ${cw/2+24}px)`;car.scrollLeft=st.i*(cw+14)};
  const step=()=>parseFloat(v.style.getPropertyValue('--cw'))+14;
  const mark=()=>{const i=Math.max(0,Math.min(ORDER.length-1,Math.round(car.scrollLeft/step())));st.i=i;cs.forEach((c,j)=>c.classList.toggle('on',j===i));dots.forEach((d,j)=>d.classList.toggle('on',j===i));ars[0].disabled=i===0;ars[1].disabled=i===ORDER.length-1};
  const label=()=>{const story=st.tab==='story';go.innerHTML=story&&!files?`${ic('dl')}<span>Save image</span>`:`${ic('share')}<span>Share</span>`;
    go.setAttribute('aria-disabled',String(story&&!st.blobs[st.i]));v.querySelector('.sv-dots').style.visibility=story?'':'hidden'};
  st.size=size;size();mark();label();
  st.ro=new ResizeObserver(()=>{size();mark()});st.ro.observe(mid);
  car.addEventListener('scroll',()=>{mark();label()},{passive:true});
  ars.forEach(a=>a.addEventListener('click',()=>car.scrollBy({left:+a.dataset.d*step(),behavior:'smooth'})));
  v.querySelector('.sv-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;st.tab=b.dataset.tab;
    v.querySelectorAll('.sv-tabs button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    car.hidden=st.tab!=='story';ars.forEach(a=>a.hidden=st.tab!=='story');v.querySelector('.sv-ln').hidden=st.tab==='story';label()});
  v.querySelector('.sv-x').addEventListener('click',close);
  v.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}
    else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&st.tab==='story'&&!e.target.closest('.sv-tabs')){e.preventDefault();car.scrollBy({left:(e.key==='ArrowLeft'?-1:1)*step(),behavior:'smooth'})}});
  // Share: the picture alone (a link riding along makes some apps drop one or the other); the address is printed on it, and Copy link is beside it
  go.addEventListener('click',async()=>{
    if(st.tab==='link'){o.onShare?.();const url=await o.link();if(navigator.share){try{await navigator.share({title:o.title,url})}catch{}}else copy(url);return}
    const b=st.blobs[st.i];if(!b)return;o.onShare?.();
    const name=`my-2026-top-10-${ORDER[st.i]}.png`;
    if(files){try{await navigator.share({files:[new File([b],name,{type:'image/png'})]})}catch{}return}
    const a=document.createElement('a');a.href=st.urls[st.i];a.download=name;document.body.appendChild(a);a.click();a.remove()});
  v.querySelector('.sv-cp').addEventListener('click',()=>copy());
  // Safari only lets the clipboard be written during the tap, so the link goes in as a promise there
  async function copy(known){o.onShare?.();const p=known?Promise.resolve(known):o.link();const cp=v.querySelector('.sv-cp');
    try{if(window.ClipboardItem&&navigator.clipboard?.write)await navigator.clipboard.write([new ClipboardItem({'text/plain':p.then(u=>new Blob([u],{type:'text/plain'}))})]);else await navigator.clipboard.writeText(await p)}
    catch{try{await navigator.clipboard.writeText(await p)}catch{return}}
    cp.innerHTML=`${ic('check')}<span>Link copied</span>`;clearTimeout(st?.cpT);if(st)st.cpT=setTimeout(()=>{cp.innerHTML=`${ic('link')}<span>Copy link</span>`},1600)}
  requestAnimationFrame(()=>v.querySelector('.sv-tabs button').focus({preventScroll:true}));
  document.documentElement.style.overflow='hidden';
  // draw the three pictures now, with the address the list will have (the short link if it comes back quickly)
  (async()=>{const [ims,url]=await Promise.all([Promise.all(o.recs.slice(0,10).map(load)),Promise.race([o.link(),new Promise(r=>setTimeout(()=>r(''),1500))]).catch(()=>'')]);
    if(!st||st.v!==v)return;
    // a short link prints whole; a long one (the short link didn't come back) prints as the maker's address
    const shown=!url?'':/\?/.test(url)?location.host+'/2026':String(url).replace(/^https?:\/\//,'');
    const blobs=await draw({...o,recs:o.recs.slice(0,10),ims,url:shown});if(!st||st.v!==v)return;
    st.blobs=blobs;blobs.forEach((b,i)=>{if(!b)return;const u=URL.createObjectURL(b);st.urls[i]=u;cs[i].classList.remove('wait');cs[i].innerHTML=`<img alt="" src="${u}">`});label()})();
}
function close(){if(!st)return;const {v,ro,urls,from}=st;st=null;ro.disconnect();document.documentElement.style.overflow='';
  v.classList.add('out');setTimeout(()=>{v.remove();urls.forEach(u=>u&&URL.revokeObjectURL(u))},matchMedia('(prefers-reduced-motion:reduce)').matches?0:200);
  try{from?.focus({preventScroll:true})}catch{}}
window.Story={open,close,draw};
})();

// Crate Dig's own color picker, in place of the browser's (Casey's pick A, 2026-12-10): a square for strength and shade, a hue strip
// under it, the hex in mono. It draws from tokens.css, so on a 2026 list it takes that list's colors. Used by the 2026 maker's own
// colors (top10.html) and a record's jacket color in the crate's edit panel (index.html).
//   const p=CDPicker({value:'#121212',label:'Page color',onInput:hex=>…,onChange:hex=>…});  el.append(p.el);  p.set('#f4d23c')
// onInput runs as you drag or type; onChange once you let go, press Enter or leave the hex.
(()=>{
const css=`
.cdp{display:flex;flex-direction:column;gap:12px;-webkit-user-select:none;user-select:none}
.cdp-sv{position:relative;height:168px;border-radius:var(--r-in);touch-action:none;cursor:crosshair;outline:none;
  background:linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(var(--h,0) 100% 50%))}
.cdp-hu{position:relative;height:28px;border-radius:var(--r-pill);touch-action:none;cursor:pointer;outline:none;box-shadow:inset 0 0 0 1px var(--line);
  background:linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)}
.cdp-th{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;box-sizing:border-box;border-radius:50%;border:3px solid #fff;
  box-shadow:0 0 0 1px #0005,0 2px 8px #0007;pointer-events:none;background:var(--c);transition:scale .25s var(--ease)}
.cdp-hu .cdp-th{top:50%}
.cdp-sv:active .cdp-th,.cdp-hu:active .cdp-th{scale:1.15}
.cdp-sv:focus-visible .cdp-th,.cdp-hu:focus-visible .cdp-th{box-shadow:0 0 0 1px #0005,0 0 0 4px var(--ring),0 2px 8px #0007}
.cdp-hx{all:unset;box-sizing:border-box;width:100%;height:36px;padding:0 14px;border-radius:var(--r-pill);background:var(--soft);color:var(--fg);
  font:500 var(--fs-2)/36px var(--mono);text-transform:uppercase;-webkit-user-select:text;user-select:text}
.cdp-hx:focus-visible{box-shadow:inset 0 0 0 1px var(--ring)}
@media(max-width:700px){.cdp-hx{font-size:var(--fs-4)}}
@media(prefers-reduced-motion:reduce){.cdp-th{transition:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);
// the picker keeps hue, strength and shade (HSV), so dragging through black or white never loses the hue
const toHex=({h,s,v})=>{const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return'#'+[f(5),f(3),f(1)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')};
const toHsv=hx=>{const[r,g,b]=[1,3,5].map(i=>parseInt(hx.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let h=0;
  if(d){h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return{h,s:M?d/M:0,v:M}};
const norm=t=>{t=String(t||'').trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(t))t=t.replace(/./g,'$&$&');return/^[0-9a-f]{6}$/i.test(t)?'#'+t.toLowerCase():null};
window.CDPicker=({value='#000000',label='Color',onInput=()=>{},onChange=()=>{}}={})=>{
  const el=document.createElement('div');el.className='cdp';
  el.innerHTML=`<div class="cdp-sv" tabindex="0" role="slider" aria-label="${label}, strength and shade"><i class="cdp-th"></i></div>
<div class="cdp-hu" tabindex="0" role="slider" aria-label="${label}, hue" aria-valuemin="0" aria-valuemax="360"><i class="cdp-th"></i></div>
<input class="cdp-hx" aria-label="${label}, hex" spellcheck="false" autocomplete="off" autocapitalize="off" enterkeyhint="done" maxlength="7">`;
  const sv=el.querySelector('.cdp-sv'),hu=el.querySelector('.cdp-hu'),hx=el.querySelector('.cdp-hx'),[t1,t2]=el.querySelectorAll('.cdp-th');
  let c=toHsv(norm(value)||'#000000'),last=toHex(c);
  const draw=keepHex=>{const x=toHex(c);el.style.setProperty('--h',Math.round(c.h));t1.style.setProperty('--c',x);t2.style.setProperty('--c',toHex({h:c.h,s:1,v:1}));
    t1.style.left=`clamp(12px,${c.s*100}%,calc(100% - 12px))`;t1.style.top=`clamp(12px,${(1-c.v)*100}%,calc(100% - 12px))`;
    t2.style.left=`clamp(12px,${c.h/360*100}%,calc(100% - 12px))`;
    sv.setAttribute('aria-valuetext',x);hu.setAttribute('aria-valuenow',Math.round(c.h));if(!keepHex)hx.value=x;return x};
  const input=keepHex=>{const x=draw(keepHex);onInput(x)};
  const commit=()=>{const x=toHex(c);if(x!==last){last=x;onChange(x)}};
  // drag on the square or the strip; the value follows the pointer and holds on past the edges
  let on=null;
  const at=e=>{const r=on.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));
    if(on===sv){c.s=x;c.v=1-y}else c.h=Math.min(x*360,359.9);input()};
  for(const n of [sv,hu]){
    n.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();on=n;n.setPointerCapture?.(e.pointerId);n.focus({preventScroll:true});at(e)});
    n.addEventListener('pointermove',e=>{if(on===n)at(e)});
    const up=()=>{if(on!==n)return;on=null;commit()};n.addEventListener('pointerup',up);n.addEventListener('pointercancel',up);
    n.addEventListener('lostpointercapture',up)}
  // arrow keys move a little, Shift moves more
  el.addEventListener('keydown',e=>{const k=e.key,n=e.target;if(n===hx){if(k==='Enter'){e.preventDefault();hx.blur()}return}
    const d=(e.shiftKey?10:1)*(k==='ArrowRight'||k==='ArrowUp'?1:k==='ArrowLeft'||k==='ArrowDown'?-1:0);if(!d)return;e.preventDefault();
    if(n===hu)c.h=(c.h+d*2+360)%360;else if(k==='ArrowUp'||k==='ArrowDown')c.v=Math.max(0,Math.min(1,c.v+d/100));else c.s=Math.max(0,Math.min(1,c.s+d/100));
    input()});
  el.addEventListener('keyup',e=>{if(e.target!==hx&&e.key.startsWith('Arrow'))commit()});
  hx.addEventListener('input',()=>{const x=norm(hx.value);if(x){c=toHsv(x);input(true)}});
  hx.addEventListener('blur',()=>{draw();commit()});
  draw();
  return{el,set(v){const x=norm(v);if(!x)return;c=toHsv(x);last=x;draw()},get:()=>toHex(c)}};
})();

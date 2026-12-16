// Living borders, from the Dustborn game (src/living.js): animated light drawn on a canvas over the border picture.
(() => {
const themes=[
 ['blood','Blood Sovereign','Royal wrath','#ff3727',50,342,16,74,65,52],
 ['abyss','Abyss Devourer','Toxic surge','#a2ff14',38,327,19,69,69,58],
 ['diamond','Diamond Overlord','Crystal storm','#72cdff',42,318,16,74,76,54],
 ['rose','Rose Empress','Thorn bloom','#ff4d9b',46,320,0,69,68,59]]
const {sin,cos,PI}=Math,tau=2*PI,frac=x=>x-Math.floor(x),rand=i=>frac(sin(i*453.2+76)*4367)
function render(canvas,id,frame,portrait,t=0,phase=-1){
 const g=canvas.getContext('2d'),[,,,color,cy,ey,dx,top,left,bottom]=themes[id],power=phase<0||phase>1?0:sin(PI*phase)**2,pulse=.5+.5*sin(t*PI),b=.35+.55*pulse+power
 g.save();g.setTransform(canvas.width/436,0,0,canvas.height/436,0,0);g.clearRect(0,0,436,436);g.translate(18,18)
 function halo(x,y,r,a,c=color){
 if(r<=0||a<.005)return
 const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(.4,c+'78');v.addColorStop(1,c+'00')
 g.save();g.globalAlpha=Math.min(1,a);g.globalCompositeOperation='lighter';g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
 }
 function glint(x,y,size){
 if(size<.2)return
 halo(x,y,size*1.4,.55)
 g.save();g.translate(x,y);g.rotate(.18*sin(t*PI));g.fillStyle='#fffdf5';g.beginPath()
 for(let j=0;j<8;j++){let r=j%2?size*.108:size;g.lineTo(r*cos(j*PI/4),r*sin(j*PI/4))}g.fill();g.restore()
 }
 function petal(x,y,r,a){
 g.save();g.translate(x,y);g.rotate(a);g.scale(.55+.45*cos(a*2),1);let v=g.createLinearGradient(-r,0,r,0);v.addColorStop(0,'#8b002a');v.addColorStop(.65,'#fa285f');v.addColorStop(1,'#ffbfdc');g.fillStyle=v
 g.beginPath();g.moveTo(-r,0);g.bezierCurveTo(-r,-r,r,-r,r,r*.25);g.quadraticCurveTo(r*.65,r*.07,r*.5,r*.66);g.quadraticCurveTo(-r,r*.56,-r,0);g.fill();g.restore()
 }
 // Portrait is clipped independently of foreground ornament.
 if(portrait){
 let w=400-2*left,h=400-top-bottom,d=Math.max(w,h),q=Math.min(portrait.width,portrait.height)
 g.save();g.beginPath();g.roundRect(left,top,w,h,20);g.clip()
 g.drawImage(portrait,(portrait.width-q)/2,(portrait.height-q)/2,q,q,200-d/2,top+(h-d)/2,d,d)
 let shade=g.createRadialGradient(200,192,77,200,192,178);shade.addColorStop(0,'#05030100');shade.addColorStop(1,'#080405c0');g.fillStyle=shade;g.fillRect(0,0,400,400);g.restore()
 }
 for(let x of [53,347])halo(x,195,88,.08+.24*power)
 if(frame)g.drawImage(frame,0,0,400,400)
 halo(200,cy,30+24*b,.48*b);glint(200,cy-9,5+9*b)
 for(let sign of [-1,1]){
 const X=x=>sign===-1?x:400-x
 if(dx){let x=200+dx*sign;halo(x,ey,10+b*11,b);halo(x,ey,3+b*2,.95,'#fff5cb')}
 if(id===0){
 let f=frac(t*.25);for(let n=0;n<16;n++){
 let u=frac(f-n*.009),x=u<.29?200-u/.29*149:u<.73?51:51+125*(u-.73)/.27,y=u<.29?63:u<.73?63+222*(u-.29)/.44:285+58*(u-.73)/.27
 halo(X(x),y,9,.37*(1-n/16));if(!n)glint(X(x),y,8+7*power)}
 for(let n=0;n<14;n++){
 let p=frac(rand(n)+t*.25),x=X(42+rand(n+90)*111+9*sin(t*PI+n)),y=355-p*(62+150*power)
 halo(x,y,3+rand(n)*2,sin(p*PI)*(.55+power),'#ff7f1b')
 }
 halo(X(139),346,52,.5*power)
 }else if(id===1){
 for(let y=104;y<266;y+=7){if(y>154&&y<184)continue
 let x=X(35+.0028*(y-186)**2);halo(x,y,13,.13+.4*power+.17*sin(t*PI+y*.05))}
 for(let n=0;n<12;n++){
 let v=frac(rand(n+sign*9)+t*(n%2?.5:.25)),y=264-v*159
 if(y>153&&y<185)continue
 let r=1+2.3*rand(4+n),x=X(35+.0028*(y-186)**2+4*sin(n+t*PI))
 g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle='#28550088';g.fill();g.strokeStyle='#e1ff96cc';g.lineWidth=.7;g.stroke();halo(x-1,y-1,r,.9,'#efffa1')
 }
 for(let n=0;n<13;n++){let v=frac(n/13+t*.5);halo(X(140-78*v+10*sin(t*PI+n)),359-v*65,9+v*22,(1-v)*(.09+power*.32),'#8ccd21')}
 halo(X(140),362,22,b*.5)
 }else if(id===2){
 const gems=[[72,135],[74,201],[74,268],[146,30],[113,54],[121,335],[152,312],[54,113],[41,319]]
 gems.forEach(([x,y],j)=>glint(X(x),y,(12+power*13)*Math.max(0,cos(t*PI+j*1.72+sign))**8))
 for(let n=0;n<6;n++){
 let a=t*PI*.5+tau*n/6,r=6+n%3+5*power,x=X(24+10*sin(a)+power*15),y=206+105*cos(a)
 g.save();g.translate(x,y);g.rotate(.43*sin(a*2));g.scale(.35+.65*Math.abs(cos(a)),1)
 for(let k of [-1,1]){g.fillStyle=k>0?'#d3fdff':'#4c84c0';g.beginPath();g.moveTo(0,-r);g.lineTo(k*r*.55,0);g.lineTo(0,r);g.fill()}
 g.restore();halo(x,y,18,.33+power*.44)
 }
 if(power>.05)for(let j=0;j<12;j++){let a=j*.24+.25;glint(200+sign*(55+phase*143)*sin(a),195+(55+phase*143)*cos(a),power*(4+rand(j)*9))}
 glint(200,367,8*b)
 }else{
 for(let n=0;n<8;n++){
 let p=frac(t*.25+rand(n+sign*20)),x=55+sin(p*tau+n)*23+rand(n+75)*28
 petal(X(x),53+p*303,(4+rand(n)*5)*sin(p*PI)**.5,sign*(p*11+n))
 }
 if(power>0)for(let n=0;n<14;n++){
 let v=rand(n)*.75+.25
 petal(200+sign*phase*200*v,318-phase*(240+rand(n+11)*260)+phase**2*220,10*power,phase*11+n)
 }
 halo(X(64),151,18,b*.5);glint(X(57),195,9*b);halo(X(124),316,37,power*.65);halo(200,ey,36+b*12,b*.35);glint(200,379,6*b)
 }
 }
 g.restore()
}

const T0 = performance.now(); let last = 0; const BURST = new WeakMap(), DRAWN = new WeakSet();
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function tick(now) {
  requestAnimationFrame(tick);
  if (document.hidden || now - last < 33) return; last = now;
  const st = still(), H = innerHeight, W = innerWidth;
  for (const c of document.querySelectorAll('canvas.lvb')) {
    const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || r.right < 0 || r.left > W || !r.width) continue;
    if (st && DRAWN.has(c)) continue;
    const b = BURST.get(c) ?? -9e9;
    render(c, +c.dataset.t || 0, null, null, st ? 0 : (now - T0) / 1000, st ? -1 : (now - b) / 2200); DRAWN.add(c);
  }
}
if (typeof requestAnimationFrame === 'function') requestAnimationFrame(tick);
// Tap a living border to play its burst, like in the game.
document.addEventListener('click', (e) => { const a = e.target?.closest?.('.lvart'); const c = a && a.querySelector('canvas.lvb'); if (c) BURST.set(c, performance.now()); }, true);
})();

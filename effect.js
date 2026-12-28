// A compact logical screen, with responsive scaling handled by input.js.
const white='#fafafa',muted='#99999f',paper='#19191b',green='#51bb89',red='#f06b62';
function label(s,x,y,size=14,color=white,weight=500,align='left'){
  c.font=weight+' '+size+'px -apple-system,system-ui,sans-serif';
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);
}
function line(x,y,X,Y,w,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function grad(x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function pill(x,y,w,h,title,bg=paper,fg=white){
  box(x,y,w,h,h/2,bg);text(title,x+w/2,y+h/2,14,fg);
}
function header(title){
  text(title,190,54,16,white);line(18,85,362,85,1,'#222');
}
function noise(w,h,opacity){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const ctx=el.getContext('2d'),pixels=ctx.createImageData(w,h);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=Math.random()*255;
    pixels.data.set([n,n,n,opacity],i);
  }
  ctx.putImageData(pixels,0,0);return el;
}
function stage(draw,input){
  let sx,sy,at;
  run(380,760,draw,(type,x,y)=>{
    if(type==='start'){sx=x;sy=y;at=performance.now()}
    input(type,x,y,x-sx,y-sy,(performance.now()-at)/1000);
  });
}
// Small generative sleeve designs. No streaming artwork or audio dependencies.
const genres=['Garage Rock','Ambient','Neo Soul','Jazz','Deep House','Folk','Alt Pop','Electronic','Shoegaze','Disco','Indie','Afrobeat'];
const artists=['Mirage','Low Tide','Moon Room','After Dark','Vista','June','Aria','Signal','Drift','Halo','Days','Lagos'];
const covers=Array.from({length:48},(_,i)=>{
  const el=document.createElement('canvas');el.width=el.height=160;
  const g=el.getContext('2d'),h=(i*137)%360;
  const gradient=g.createLinearGradient(0,0,160,130);
  gradient.addColorStop(0,'hsl('+h+' 55% 58%)');gradient.addColorStop(1,'hsl('+(h+60)+' 62% 15%)');
  g.fillStyle=gradient;g.fillRect(0,0,160,160);g.translate(80,80);g.rotate(i*.34);
  for(let j=0;j<10;j++){
    g.fillStyle=j%2?'#121214bb':'#ffeacf88';
    g.beginPath();
    if(i%3===0)g.arc(0,0,80-j*7,0,TAU);
    else if(i%3===1)g.rect(-140,j*14-70,280,8);
    else{g.rotate(.32);g.ellipse(0,-44,21,40,0,0,TAU)}
    g.fill();
  }
  g.resetTransform();g.font='bold 17px system-ui';g.fillStyle='white';g.fillText(artists[i%12],10,147);
  return el;
});
function sleeve(i,x,y,size,circle=false){
  c.save();box(x-size/2,y-size/2,size,size,circle?size/2:6,'#111');c.clip();
  c.drawImage(covers[wrap(i,48)],x-size/2,y-size/2,size,size);c.restore();
}
let ox=0,oy=0,ax=0,ay=0,z=0,target=0,selected=0;
stage((dt,t)=>{
  ox=mix(ox,ax,1-exp(-16*dt));oy=mix(oy,ay,1-exp(-16*dt));z=mix(z,target,1-exp(-7*dt));
  let closest=Infinity;
  for(let j=-6;j<=6;j++)for(let i=-4;i<=4;i++){
    const a=i-floor(ax/83),b=j-floor(ay/74);
    const x=a*83+ox+(b%2?41:0),y=b*74+oy;
    const d=hypot(x,y),r=exp(-d*d/30500);
    const index=wrap(a+b*9,48);
    if(d<closest){closest=d;selected=index}
    const s=clamp(1.5-d/360,.3,1);
    const k=.7+.88*r;
    c.globalAlpha=clamp(1.2-d/390,.25,1);
    sleeve(index,190+x*k,360+y*k,65*s*(.52+1.24*r),true);
  }
  c.globalAlpha=1;
  pill(72,676,236,58,genres[selected%12]+'   ›');
  if(z>.01){
    c.globalAlpha=z;box(0,0,380,760,0,grad(0,0,0,760,'#273744','#0b0d10'));
    sleeve(selected,190,316,116+z*208);
    label(genres[selected%12],30,522,25);label(artists[selected%12],30,557,18,muted);
    text('‹   Back to genres',190,666,16,white);
  }
},(type,x,y,dx,dy)=>{
  if(type==='start'){ax=ox;ay=oy}
  if(type==='move'&&!target){ax+=x-(pointer.prevX??x-dx);ay+=y-(pointer.prevY??y-dy)}
  pointer.prevX=x;pointer.prevY=y;
  if(type==='end'&&hypot(dx,dy)<10)target=1-target;
});

// Dusk over the lake
const ctx=document.querySelector('canvas').getContext('2d');
function box(x,y,w,h,c){
  ctx.fillStyle=c;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
let seed=47;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
['#413e81','#62569d','#8765ab','#b475ab','#e68a99','#ffa384','#ffbf86'].forEach((c,i)=>box(0,i*13,400,13,c));
for(let i=0;i<60;i++)box(random()*400,random()*47,1,1,'#fffaca');
for(let i=0;i<28;i++)box(random()*400,45+random()*31,6+Math.floor(random()*35),2,'#ffb49c88');
for(let y=-19;y<=19;y++){
  const r=Math.round(Math.sqrt(370-y*y));
  box(291-r,62+y,2*r,1,'#fff3ad');
}
for(let layer=0;layer<3;layer++){
  for(let x=0;x<400;x++){
    const y=80+layer*7-12*Math.abs(Math.sin(x/36+layer))*Math.abs(x-293)/125-5*Math.sin(x/9+layer);
    box(x,y,1,50,['#a15e91','#674e84','#383963'][layer]);
  }
}
box(0,94,400,44,'#57568e');
for(let i=0;i<530;i++){
 const x=random()*400,y=94+random()*44;
 box(x,y,1+Math.floor(random()*10),1,Math.abs(x-287)<random()*30?'#ffb88c':i%2?'#8674ac':'#474979');
}
function pine(x,y,h){
 const c='#191d38';
 box(x,y-h,2,h,c);
 for(let i=0;i<h*.85;i++){
   const w=Math.floor(i*.22+(i%8)*.45);
   box(x-w,y-h+i,2*w+1,1,c);
 }
}
for(let x=0;x<400;x++){
 const y=133-33*Math.exp(-x/62)-36*Math.exp((x-400)/46)+Math.sin(x/12)*2;
 box(x,y,1,50,'#191d38');
 if(random()<.16)pine(x,y+3,6+Math.floor(random()*(Math.abs(x-200)/6)));
}
pine(380,118,75);pine(357,123,49);pine(12,122,51);
// Cabin
box(313,105,26,18,'#31213e');
for(let i=0;i<14;i++)box(318-i,93+i,15+i*2,1,i<3?'#ff9569':'#492744');
for(const x of [316,330])box(x,110,5,6,'#ffca76');
box(332,91,3,9,'#30213b');
for(let i=0;i<4;i++)box(332+i*2,87-i*4,4,2,'#ffdfbb99');

const viewer=document.querySelector('#viewer');
let current=0;
function showPhoto(index){
 current=(index+photos.length)%photos.length;
 const img=viewer.querySelector('img');
 img.src=photos[current];
 img.alt='摄影作品 '+(current+1);
 viewer.querySelector('span').textContent=(current+1)+' / '+photos.length;
 if(!viewer.open)viewer.showModal();
}
photos.forEach((url,i)=>{
 const button=document.createElement('button');
 const img=new Image();
 img.loading='lazy';img.src=url;img.alt='摄影作品 '+(i+1);
 button.append(img);button.onclick=()=>showPhoto(i);
 document.querySelector('#album').append(button);
});
document.querySelector('#prev').onclick=()=>showPhoto(current-1);
document.querySelector('#next').onclick=()=>showPhoto(current+1);
viewer.onkeydown=e=>{
 if(e.key==='ArrowLeft')showPhoto(current-1);
 if(e.key==='ArrowRight')showPhoto(current+1);
};

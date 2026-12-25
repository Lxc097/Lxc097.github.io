(() => {
  const $ = selector => document.querySelector(selector);
  const board = $('.drawing-board');
  const range = $('#explode');
  const panel = $('#inside');
  const menu = $('#menu');
  const index = $('#index');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Each sprite is cropped from the same 880 × 900 orthographic render.
  // x, y, width, height, displacement at full separation, tilt
  const parts = [
    ['helmet', 178,81,518,440, -25,-110,-7],
    ['body', 182,442,492,254, 28,4,4],
    ['fan', 52,457,252,259, -154,-22,-21],
    ['camera', 459,539,258,232, 264,-38,13],
    ['left-foot', 275,621,172,196, -79,119,-13],
    ['right-foot',415,635,171,196, 90,119,11]
  ].map(([name,x,y,w,h,dx,dy,tilt])=>{
    const el=$('.'+name);
    Object.assign(el.style,{
      left:x/8.8+'%',top:y/9+'%',width:w/8.8+'%',height:h/9+'%'
    });
    return {el,dx,dy,tilt,w,h};
  });
  const notes=[...board.querySelectorAll('.note')];
  const anchors=[[.16,.51],[.82,.31],[.28,.54],[.79,.55]];
  const wires=notes.map((note,i)=>{
    const group=document.createElementNS('http://www.w3.org/2000/svg','g');
    group.innerHTML='<path/><circle r="4.5"/>';
    $('.wires').append(group);
    const [x,y]=anchors[i];
    const anchor=document.createElement('i');
    anchor.style.cssText='position:absolute;pointer-events:none;left:'+100*x+'%;top:'+100*y+'%';
    parts[i].el.append(anchor);
    return {group,note,anchor};
  });
  function trace(){
    const rect=board.getBoundingClientRect();
    const portrait=rect.height>rect.width;
    const paths=wires.map(({note,anchor},i)=>{
      const label=note.getBoundingClientRect();
      const dot=anchor.getBoundingClientRect();
      const x=dot.left-rect.left,y=dot.top-rect.top;
      const side=i%2===0 ? 1 : -1;
      const startX=(side===1 ? label.right+12 : label.left-12)-rect.left;
      const startY=label.top+label.height*.34-rect.top;
      const corner=side*Math.min(Math.abs(startX-x)*.65,Math.abs(startY-y));
      if(portrait){
        const a=label.left+label.width*.5-rect.left;
        const b=(i<2 ? label.bottom+5 : label.top-6)-rect.top;
        return {x,y,path:'M'+a+' '+b+' V'+(b+(y-b)*.46)+' L'+x+' '+y};
      }
      return {x,y,path:'M'+startX+' '+startY+' H'+(x-corner)+' L'+x+' '+y};
    });
    paths.forEach(({x,y,path},i)=>{
      const {group}=wires[i];
      group.firstChild.setAttribute('d',path);
      group.lastChild.setAttribute('cx',x);
      group.lastChild.setAttribute('cy',y);
    });
  }
  function place(amount,fly=0){
    range.value=Math.round(amount);
    range.style.setProperty('--pos',range.value+'%');
    board.style.setProperty('--reveal',Math.max(0,1-fly*6));
    parts.forEach(({el,dx,dy,w,h,tilt},i)=>{
      const progress=amount*.01+fly*(i===1 ? 2 : .88);
      const x=dx*progress/w*100;
      const y=(dy*progress+(i===1?fly*280:0))/h*100;
      el.style.transform='translate('+x+'%,'+y+'%) rotate('+(tilt*progress+fly*tilt*3)+'deg) scale('+(1-.65*fly)+')';
      el.style.opacity=1-fly;
    });
    trace();
    $('.shadow').style.opacity=1-amount*.005;
  }
  let frame;
  const smooth = t => t*t*(3-2*t);
  function tween(ms,draw){
    cancelAnimationFrame(frame);
    let start;
    function update(now){
      start??=now;
      const t=Math.min(1,(now-start)/ms);
      draw(t);
      if(t<1)frame=requestAnimationFrame(update);
    }
    frame=requestAnimationFrame(update);
  }
  function replay(){
    if(reduced.matches){place(+range.value>20?0:42);return}
    tween(2050,t=>{
      if(t<.49){
        const f=1-smooth(t/.49);
        place(100*f,f);
      }else place(42*smooth(Math.max(0,(t-.68)/.32)));
    });
  }
  function moveTo(amount){
    const from=+range.value;
    if(reduced.matches)place(amount);
    else tween(580,t=>place(from+(amount-from)*smooth(t)));
  }
  $('#replay').onclick=replay;
  $('#assemble').onclick=()=>moveTo(0);
  $('#scatter').onclick=()=>moveTo(100);
  range.onpointerdown=()=>{
    cancelAnimationFrame(frame);
    place(+range.value);
  };
  range.oninput=()=>{
    cancelAnimationFrame(frame);
    place(+range.value);
  };
  new ResizeObserver(trace).observe(board);
  // Drag a part away from its socket to separate the assembly. The centre
  // of the body has almost no travel so dragging it works like the slider.
  let grip=null, dragged=false;
  board.onpointerdown=e=>{
    dragged=false;
    const el=e.target.closest('.piece');
    if(!el||e.button!==0||!e.isPrimary)return;
    cancelAnimationFrame(frame);
    place(+range.value);
    const part=parts.find(p=>p.el===el);
    const len=Math.hypot(part.dx,part.dy);
    grip={id:e.pointerId,x:e.clientX,y:e.clientY,amount:+range.value,
      vx:part.dx/len,vy:part.dy/len,travel:Math.max(94,$('.toy').clientWidth*.34)};
    el.setPointerCapture(e.pointerId);
  };
  board.onpointermove=e=>{
    if(!grip||e.pointerId!==grip.id)return;
    const dx=e.clientX-grip.x,dy=e.clientY-grip.y;
    if(!dragged&&Math.hypot(dx,dy)<6)return;
    dragged=true;
    board.classList.add('dragging');
    const delta=(dx*grip.vx+dy*grip.vy)*100/grip.travel;
    place(Math.min(100,Math.max(0,grip.amount+delta)));
  };
  board.onlostpointercapture=()=>{
    grip=null;
    board.classList.remove('dragging');
    if(dragged&&(+range.value<8||+range.value>92))moveTo(+range.value<8?0:100);
  };
  function highlight(key){
    parts.forEach(({el})=>el.classList.toggle('hot',el.dataset.key===key));
    wires.forEach(({group,note})=>{
      group.classList.toggle('on',note.dataset.key===key);
      note.classList.toggle('hot',note.dataset.key===key);
    });
  }
  board.querySelectorAll('[data-key]').forEach(el=>{
    el.onpointerenter=e=>{if(e.pointerType!=='touch')highlight(el.dataset.key)};
    el.onpointerleave=()=>highlight('');
    el.onfocus=()=>highlight(el.dataset.key);
    el.onblur=()=>highlight('');
  });
  function toggleMenu(open){
    index.hidden=!open;
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.onclick=()=>toggleMenu(index.hidden);
  document.addEventListener('click',e=>{
    if(!menu.contains(e.target))toggleMenu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!index.hidden){toggleMenu(false);menu.focus()}
  });
  const known=['about','cfd','cad','photos','work'];
  let returnTo;
  function route(){
    const key=location.hash.slice(1);
    if(!known.includes(key)){
      panel.close();
      if(returnTo)returnTo.focus({preventScroll:true});
      highlight('');
      return;
    }
    cancelAnimationFrame(frame);
    place(+range.value);
    toggleMenu(false);
    highlight(key);
    renderInside(key);
    if(!panel.open)panel.showModal();
    panel.querySelector('[data-exit]').focus();
  }
  document.addEventListener('click',event=>{
    const hit=event.target.closest('.piece, a[href^="#"]');
    if(!hit||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(dragged&&hit.matches('.piece'))return;
    const key=hit.dataset.key||hit.hash.slice(1);
    returnTo=index.contains(hit)?menu:notes.find(n=>n.dataset.key===key);
    history.pushState({fromToy:true},'', '#'+key);
    route();
  });
  function leave(){
    if(history.state?.fromToy)history.back();
    else{
      history.replaceState(null,'',location.pathname+location.search);
      route();
    }
  }
  panel.oncancel=e=>{e.preventDefault();leave()};
  panel.addEventListener('click',e=>{
    if(e.target===panel||e.target.closest('[data-exit]'))leave();
  });
  window.addEventListener('popstate',route);
  window.addEventListener('hashchange',()=>{
    if(!panel.open&&known.includes(location.hash.slice(1)))route();
  });
  if(!reduced.matches&&!location.hash){place(100,1);replay()}
  else{place(42);route()}
})();

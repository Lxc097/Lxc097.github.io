(() => {
  const $ = selector => document.querySelector(selector);
  const board = $('.drawing-board');
  const latch = $('.latch');
  const panel = $('#inside');
  const menu = $('#menu');
  const index = $('#index');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Each sprite is cropped from the same 1050 × 1200 orthographic render.
  // x, y, width, height, displacement at full separation, tilt
  const parts = [
    ['helmet', 354,60,345,337, -31,-86,-7],
    ['body', 366,350,314,384, 0,0,0],
    ['fan', 166,395,243,406, -233,-52,14],
    ['camera', 604,412,216,406, 256,-37,-15],
    ['left-foot', 372,684,143,457, -133,86,11],
    ['right-foot',530,690,134,459, 128,86,-11]
  ].map(([name,x,y,w,h,dx,dy,tilt])=>{
    const el=$('.'+name);
    // The socket stays put while the visible part (and its line) lifts.
    const model=document.createElement('div');
    model.className='model';
    model.append(...Array.from(el.children).filter(child=>child!==latch));
    el.append(model);
    Object.assign(el.style,{
      left:x/10.5+'%',top:y/12+'%',width:w/10.5+'%',height:h/12+'%'
    });
    return {el,model,dx,dy,tilt,w,h,lift:0};
  });
  const notes=[...board.querySelectorAll('.note')];
  const anchors=[[.12,.56],[.82,.29],[.23,.78],[.81,.79]];
  const wires=notes.map((note,i)=>{
    const group=document.createElementNS('http://www.w3.org/2000/svg','g');
    group.innerHTML='<path/><circle r="4.5"/>';
    $('.wires').append(group);
    const [x,y]=anchors[i];
    const anchor=document.createElement('i');
    anchor.style.cssText='position:absolute;pointer-events:none;left:'+100*x+'%;top:'+100*y+'%';
    parts[i].model.append(anchor);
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
  const gaze=$('.gaze'), visor=$('.visor');
  let pointer=null, gazeFrame;
  function look(){
    gazeFrame=null;
    if(!pointer||reduced.matches||panel.open){
      gaze.style.transform='';
      return;
    }
    const face=visor.getBoundingClientRect();
    const dx=pointer.x-face.left-face.width/2;
    const dy=pointer.y-face.top-face.height/2;
    const radius=Math.hypot(dx,dy,face.width*1.35,1);
    gaze.style.transform='translate('+18*dx/radius+'%,'+22*dy/radius+'%)';
  }
  function track(next){
    pointer=next;
    if(!gazeFrame)gazeFrame=requestAnimationFrame(look);
  }
  window.addEventListener('pointermove',e=>{
    if(e.pointerType!=='touch'&&!reduced.matches&&!panel.open)
      track({x:e.clientX,y:e.clientY});
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>track(null));
  window.addEventListener('blur',()=>{track(null);highlight('')});

  // Displacements in render coordinates. At full separation the outer
  // parts have less room to travel, especially on a portrait screen.
  let spread=0, open=false, busy=false;
  const offsets=[[-6,-49,-3],[0,0,0],[-97,-31,8],[97,-35,-8],[-69,14,7],[68,14,-7]];
  function floatParts(){
    const room=1-spread*.82;
    parts.forEach(({model,lift,w,h},i)=>{
      const [x,y,r]=offsets[i];
      const d=lift*room;
      // Leave space above the antenna even when the joints are released.
      const rise=i===0 ? -38*lift*room*room : y*d;
      model.style.transform=lift
        ? 'translate('+100*x*d/w+'%,'+100*rise/h+'%) rotate('+r*lift+'deg) scale('+(1+lift*(i===1 ? .065 : .095))+')'
        : '';
    });
    trace();
    if(pointer)track(pointer);
  }
  const clamp=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>t*t*(3-2*t);
  const spring=t=>1+(t-1)**2*(2.45*t-1);
  const sequence=[.15,0,0,.05,.27,.32];
  const pose=[[-7,0,-4],[0,0,0],[-32,-12,11],[19,-1,-7],[-12,0,4],[19,-5,-6]];
  function place(value,fly=0){
    spread=clamp(value);
    board.style.setProperty('--reveal',clamp(1-fly*3));
    parts.forEach(({el,dx,dy,w,h,tilt},i)=>{
      const time=clamp((spread-sequence[i])/.68);
      const progress=smooth(time);
      const kick=Math.sin(time*Math.PI);
      const [restX,restY,restTilt]=pose[i];
      const x=(restX*(1-progress)+dx*(progress+fly)+(i===0?40:kick*dx*.12)*kick)/w*100;
      const y=(restY*(1-progress)+dy*progress+fly*(i===1?330:dy*2)-kick*(i===1?0:45))/h*100;
      const angle=restTilt*(1-progress)+tilt*(progress+fly*3+kick*.72);
      const size=1-.6*fly-(i===1 ? .08 : .155)*progress;
      el.style.transform='translate('+x+'%,'+y+'%) rotate('+angle+'deg) scale('+size+')';
      el.style.opacity=1-fly;
    });
    floatParts();
    $('.shadow').style.opacity=1-spread*.56;
  }
  function state(next){
    open=next;
    latch.setAttribute('aria-pressed',String(open));
    latch.setAttribute('aria-label',open?'拼回机器人':'拆开机器人');
    $('.hint span').textContent=open?'再按一下，拼回去':'按下胸前的橙色按钮，拆开看看';
  }
  let frame;
  function stop(){
    cancelAnimationFrame(frame);
    board.classList.remove('burst');
    busy=false;
  }
  function tween(ms,draw){
    let start;
    busy=true;
    function update(now){
      start??=now;
      const t=Math.min(1,(now-start)/ms);
      draw(t);
      if(t<1)frame=requestAnimationFrame(update);
      else stop();
    }
    frame=requestAnimationFrame(update);
  }
  function toggle(){
    stop();
    highlight('');
    state(!open);
    if(reduced.matches){place(+open);return}
    const from=spread;
    board.classList.add('burst');
    tween(940,t=>{
      const time=clamp((t-.08)/.92);
      place(from+(+open-from)*time);
    });
  }
  function replay(){
    stop();
    highlight('');
    state(false);
    if(reduced.matches){place(0);return}
    tween(1370,t=>{
      const f=1-smooth(t);
      place(f,Math.max(0,1-spring(clamp(t*1.7))));
    });
  }
  latch.onclick=toggle;
  $('.hint').onclick=toggle;
  $('#replay').onclick=replay;
  new ResizeObserver(floatParts).observe(board);
  // Pull a module away to unlatch, or nudge it back into the assembly.
  let grip=null, dragged=false;
  board.onpointerdown=e=>{
    dragged=false;
    const el=e.target.closest('.piece');
    if(!el||e.target.closest('.latch')||e.button!==0||!e.isPrimary)return;
    const part=parts.find(p=>p.el===el);
    const len=Math.hypot(part.dx,part.dy);
    if(!len)return;
    grip={id:e.pointerId,x:e.clientX,y:e.clientY,vx:part.dx/len,vy:part.dy/len};
    el.setPointerCapture(e.pointerId);
  };
  board.onpointermove=e=>{
    if(!grip||e.pointerId!==grip.id)return;
    const dx=e.clientX-grip.x,dy=e.clientY-grip.y;
    if(!dragged&&Math.hypot(dx,dy)<7)return;
    dragged=true;
    board.classList.add('dragging');
    const pull=(dx*grip.vx+dy*grip.vy)*(open?-1:1);
    if(!grip.released&&pull>26){
      grip.released=true;
      toggle();
    }
  };
  board.onlostpointercapture=()=>{
    grip=null;
    board.classList.remove('dragging');
  };
  let lifted=null,liftFrame;
  function highlight(key,source){
    const next=source?.matches('.piece')?source:parts.find(p=>p.el.dataset.key===key)?.el;
    if(next===lifted)return;
    lifted=next;
    cancelAnimationFrame(liftFrame);
    const start=performance.now();
    const from=parts.map(p=>p.lift);
    parts.forEach(({el})=>{
      el.classList.toggle('hot',el===next);
      if(el===next)el.style.zIndex='1';
    });
    function tick(now){
      let running=false;
      parts.forEach((part,i)=>{
        const active=part.el===next;
        const t=reduced.matches?1:Math.min(1,Math.max(0,now-start)/(active?310:245));
        const eased=active?1+(t-1)**2*(2.25*t-1):smooth(t);
        const target=active&&!reduced.matches?1:0;
        part.lift=from[i]+(target-from[i])*eased;
        if(t<1&&from[i]!==target)running=true;
        if(!active&&part.lift===0)part.el.style.zIndex='';
      });
      floatParts();
      if(running)liftFrame=requestAnimationFrame(tick);
    }
    tick(start);
    wires.forEach(({group,note})=>{
      group.classList.toggle('on',note.dataset.key===key);
      note.classList.toggle('hot',note.dataset.key===key);
    });
  }
  board.querySelectorAll('[data-key]').forEach(el=>{
    el.onpointerenter=e=>{if(e.pointerType!=='touch'&&!grip&&!busy&&!panel.open)highlight(el.dataset.key,el)};
    el.onpointerleave=()=>highlight('');
    el.onfocus=()=>{if(el.matches(':focus-visible'))highlight(el.dataset.key,el)};
    el.onblur=()=>highlight('');
  });
  latch.onpointerenter=()=>highlight('');
  latch.onpointerleave=e=>{
    if(e.pointerType!=='touch'&&!busy&&e.relatedTarget instanceof Node&&parts[1].el.contains(e.relatedTarget))
      highlight('cad',parts[1].el);
  };
  reduced.addEventListener('change',()=>{
    stop();
    track(null);
    highlight('');
    place(+open);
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
    stop();
    place(+open);
    toggleMenu(false);
    track(null);
    highlight('');
    renderInside(key);
    if(!panel.open)panel.showModal();
    panel.querySelector('[data-exit]').focus();
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('.latch'))return;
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
  if(!location.hash)replay();
  else{place(0);route()}
})();

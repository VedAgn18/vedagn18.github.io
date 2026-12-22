// The scroll track, swipe gesture and project buttons drive the same helix.
// At rest the front screenshot sits outside the 3D layer for crisp pixel rendering.
(() => {
  const stage=document.querySelector('.spiral');
  const scene=stage.querySelector('.spiral-scene'), ring=scene.querySelector('.spiral-ring');
  const cards=[...ring.children], N=cards.length;
  const strip=stage.querySelector('.filmstrip'), prev=stage.querySelector('.turn'), next=stage.querySelector('.turn:last-child');
  const find=selector=>stage.querySelector(selector);
  const items=[...document.querySelectorAll('#projects .work-item')];
  const tags={
    audit:['vision','engineering'],dashboard:['engineering'],disease:['vision','research'],
    cleaning:['vision','engineering','research'],annotation:['vision','engineering'],package:['engineering'],
    agriclean:['engineering'],counting:['vision','research'],unknowns:['vision','research']
  };
  const demos={audit:['audit',4],dashboard:['crop',3],disease:['disease',5],annotation:['labelling',4]};
  const shortNames=['Data Audit','CropSense','Disease','Label QA','Conotation','npm','AgriClean','Counting','Open set'];
  const projectId=card=>card.hash.slice(1);
  const links=items.map(item=>item.querySelector('.site-links a')?.href);
  const still=()=>siteMotion.paused;
  const stagePreview=document.createElement('div');
  stagePreview.className='reel-screen';
  scene.append(stagePreview);
  let at=0, target=0, frame=0, drag, shown=-1, size=0, last=0, settle;
  const clamp=n=>Math.min(N-1,Math.max(0,n));

  const choices=cards.map((card,i)=>{
    const item=items[i], key=projectId(card);
    item.dataset.topic=tags[key].join(' ');
    const bar=card.querySelector('.plate-bar em');
    if(bar&&links[i])bar.textContent=new URL(links[i]).hostname;
    const btn=document.createElement('button');
    btn.setAttribute('aria-label','Show '+card.dataset.name);
    const number=document.createElement('small');
    number.textContent=String(i+1).padStart(2,'0');
    btn.append(number,shortNames[i]);
    btn.addEventListener('click',()=>go(i));
    strip.append(btn);
    return btn;
  });

  function describe(i){
    const card=cards[i], d=card.dataset, slug=projectId(card);
    const name=find('.spiral-name'), line=find('.spiral-line'), stats=find('.spiral-stats');
    find('.spiral-kind').textContent=d.kind;
    name.textContent=d.name;
    line.textContent=d.line;
    stats.replaceChildren(...d.stats.split(';').map(pair=>{
      const [value, label]=pair.split('|'), cell=document.createElement('div');
      cell.append(Object.assign(document.createElement('dt'),{textContent:value}),Object.assign(document.createElement('dd'),{textContent:label}));
      return cell;
    }));
    const read=find('.spiral-open'), live=find('.spiral-live');
    read.href=card.hash;
    live.hidden=!links[i];
    if(links[i])live.href=links[i];
    find('.spiral-count').textContent=String(i+1).padStart(2,'0')+' / 0'+N;
    choices.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
    const select=choices[i];
    strip.scrollTo({left:select.offsetLeft-(strip.clientWidth-select.offsetWidth)/2,behavior:still()?'instant':'smooth'});
    stage.dispatchEvent(new CustomEvent('spiralchange',{detail:{index:i,moved:shown>=0}}));
    if(shown>=0) [name,line,stats].forEach((el,j)=>siteMotion.reveal(el,12,j*35));
    shown=i;
    stagePreview.replaceChildren();
    const screen=document.createElement('a');
    screen.href=card.hash;
    screen.setAttribute('aria-label','Explore '+d.name);
    if(demos[slug]){
      const [app,start]=demos[slug];
      const player=document.createElement('product-replay');
      player.dataset.app=app;
      player.dataset.start=start;
      player.setAttribute('aria-hidden','true');
      screen.append(player);
    }else{
      const shot=card.querySelector('.plate-shot').cloneNode(true);
      shot.querySelectorAll('img').forEach(img=>img.loading='eager');
      screen.append(shot);
    }
    stagePreview.append(screen);
  }

  function measure(){
    size=cards[0].offsetWidth;
    const height=find('.spiral-stage').offsetHeight;
    const mobile=matchMedia('(max-width:920px)').matches;
    const top=mobile?72:Math.max(0,Math.min(88,innerHeight-height));
    stage.style.setProperty('--pin',top+'px');
    const pinned=!still()&&(mobile?matchMedia('(orientation:portrait) and (min-height:600px)').matches:innerHeight>=height+48);
    stage.classList.toggle('pinned',pinned);
    // A stable scroll distance keeps the selected card in place as the phone toolbar collapses.
    stage.style.setProperty('--journey',!pinned?'0px':mobile?(28*(N-1))+'svh':Math.round(innerHeight*.41)*(N-1)+'px');
    paint();
  }
  function paint(){
    const idle=at===target&&Number.isInteger(at)&&!drag;
    scene.classList.toggle('resting',idle);
    stagePreview.inert=!idle;
    const radius=size*.69;
    ring.style.transform='translateZ('+(-radius)+'px)';
    cards.forEach((card,i)=>{
      const d=(i-at+N*1.5)%N-N*.5, dist=Math.abs(d);
      const angle=d*69, yaw=39*Math.sin(angle*Math.PI/180);
      const scale=1-Math.min(.45,dist*.18);
      card.style.transform='rotateY('+angle+'deg) translateY('+d*size*.297+'px) translateZ('+radius+'px) rotateY('+(yaw-angle)+'deg) scale('+scale+')';
      card.style.opacity=idle&&i===shown?'0':String(Math.max(0,1-dist**1.34*.26));
      card.classList.toggle('is-front',dist<.5);
      card.style.pointerEvents=idle&&dist>.5&&dist<2.5?'auto':'none';
    });
    stage.style.setProperty('--p',clamp(at)/(N-1));
  }
  function tick(now){
    frame=0;
    const delta=Math.min(50,now-last);
    last=now;
    at+=(target-at)*(1-Math.exp(-delta/86));
    if(Math.abs(at-target)<.002||still())at=target;
    const nearest=(Math.round(at)+N)%N;
    if(shown!==nearest)describe(nearest);
    paint();
    if(at!==target)frame=requestAnimationFrame(tick);
  }
  function aim(i){
    target=clamp(i);
    if(still())at=target;
    if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  const track=find('.spiral-track'), pin=find('.spiral-stage');
  const span=()=>track.offsetHeight-pin.offsetHeight;
  const pinTop=()=>parseFloat(stage.style.getPropertyValue('--pin'))||0;
  function sync(){
    if(drag||still()||span()<1||document.querySelector('dialog[open]'))return;
    const top=track.getBoundingClientRect().top;
    if(top>innerHeight||top+track.offsetHeight<0)return;
    const value=clamp((pinTop()-top)*(N-1)/span());
    const k=Math.round(value), diff=value-k;
    const progress=Math.max(0,(Math.abs(diff)-.23)/.27);
    clearTimeout(settle);
    if(!progress&&at===k&&target===k&&scene.classList.contains('resting'))return;
    aim(k+Math.sign(diff)*.5*progress*progress);
    if(progress)settle=setTimeout(()=>aim(k),120);
  }
  function go(i){
    clearTimeout(settle);
    i=(Math.round(i)+N)%N;
    if(Math.abs(at-i)>N/2)at+=Math.sign(i-at)*N;
    aim(i);
    if(span()>0&&!still())scrollTo({top:scrollY+track.getBoundingClientRect().top-pinTop()+target*span()/(N-1),behavior:'instant'});
  }
  addEventListener('scroll',sync,{passive:true});
  addEventListener('resize',measure);
  prev.onclick=()=>go(target-1);
  next.onclick=()=>go(target+1);
  scene.addEventListener('keydown',e=>{
    const dest={ArrowRight:target+1,ArrowLeft:target-1,End:N-1,Home:0}[e.key];
    if(dest===undefined)return;
    e.preventDefault();go(dest);
  });
  scene.addEventListener('dragstart',e=>e.preventDefault());
  let swiped=false;
  scene.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    swiped=false;
    clearTimeout(settle);
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,start:Math.round(target)};
  };
  scene.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=drag.x-e.clientX;
    if(!swiped&&(Math.abs(dx)<9||Math.abs(dx)<Math.abs(drag.y-e.clientY)))return;
    if(!swiped){scene.setPointerCapture(e.pointerId);swiped=true;cancelAnimationFrame(frame);frame=0}
    if(!still()){at=drag.start+Math.max(-1,Math.min(1,dx/(size*.68)));paint()}
  };
  scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=e=>{
    // Touch capture transfers from the image to the scene when a swipe begins.
    if(e.type==='lostpointercapture'&&e.target!==scene)return;
    if(!drag||drag.id!==e.pointerId)return;
    const dx=drag.x-e.clientX, start=drag.start;
    drag=null;
    if(swiped)go(e.type==='pointerup'&&Math.abs(dx)>32?start+Math.sign(dx):start);
    else if(!Number.isInteger(target))aim(start);
  };
  scene.addEventListener('click',e=>{
    if(swiped&&e.detail){e.preventDefault();e.stopPropagation();return}
    const card=e.target.closest('.spiral-card');
    if(card){e.preventDefault();e.stopPropagation();go(cards.indexOf(card))}
  },true);
  stage.classList.add('is-live');
  ring.setAttribute('aria-hidden','true');
  describe(0);
  measure();
  new ResizeObserver(measure).observe(scene);
  document.addEventListener('motionchange',()=>{
    clearTimeout(settle);
    const y=pin.getBoundingClientRect().top, oldScroll=scrollY;
    const oldSpan=span(), origin=oldScroll+track.getBoundingClientRect().top;
    measure();
    if(y+pin.offsetHeight<=0)scrollTo({top:oldScroll+span()-oldSpan,behavior:'instant'});
    else if(y<innerHeight){
      const index=shown;
      if(span()>0)requestAnimationFrame(()=>go(index));
      else if(oldSpan>0)scrollTo({top:origin-Math.max(pinTop(),y),behavior:'instant'});
    }
  });

  const filters=document.querySelectorAll('.work-filter button');
  const output=document.querySelector('.work-filter output');
  function filter(btn,animate){
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    let n=0;
    for(const item of items){
      item.hidden=btn.dataset.topic!=='all'&&!item.dataset.topic.split(' ').includes(btn.dataset.topic);
      if(!item.hidden){
        if(animate)siteMotion.reveal(item,10,Math.min(n,4)*35);
        n++;
      }
    }
    output.textContent=n+' projects';
  }
  filters.forEach(b=>b.onclick=()=>filter(b,true));
  filter(filters[0],false);
})();

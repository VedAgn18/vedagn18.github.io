// Each frame is a capture from the running app. Coordinates below use the source layout in CSS pixels.
// [file, crop left, crop top, crop width, pointer x, pointer y, label, duration, click, detail, mark]
// detail is one plain sentence shown under the label; mark is [x, y, width, height] of the part to look at.
const captures={
  audit:[
    ['audit2-home',300,145,914,1144,331,'Is this photo usable?',2700,false,'Data Audit screens crop photos before they enter a dataset.',[368,205,782,170]],
    ['audit2-drop',368,338,780,663,617,'Drop photos or a whole folder',2600,true,'JPG, PNG or WEBP, up to 500 photos in a batch.',[578,594,360,46]],
    ['audit2-run',560,338,780,1028,633,'Six checks run in order',2700,false,'Crop and weeds first, then photo quality, then crop health.',[782,512,494,272]],
    ['audit2-ready',218,60,1100,512,132,'Each photo gets a verdict',2600,false,'In this batch, 1 is ready and 2 need a retake.',[240,96,246,30]],
    ['audit-detail-citrus',0,0,1680,1514,135,'All six checks passed',2700,false,'The citrus photo passed the crop, quality and health checks.',[99,54,1482,437]],
    ['audit-detail-citrus',0,1696,1680,1192,2020,'Health is checked last',2700,false,'Disease and pest checks only run on photos that passed quality.',[99,1941,1482,662]],
    ['audit2-retake',218,60,1100,449,187,'Open a photo that failed',2400,true,'The wheat field looks fine to the eye.',[412,148,76,76]],
    ['audit-detail-wheat',0,0,1680,1490,150,'Why the photo needs a retake',3000,false,'The screen detector flagged the wheat photo. The app explains how to retake it.',[99,54,1482,866]],
    ['audit-detail-wheat',0,1844,1680,1130,2444,'Later checks are skipped',3000,false,'Quality failed, so the health models never run.',[99,2076,1482,675]],
    ['audit2-retake',560,60,780,1085,112,'Download the report',2300,true,'Export the results for the whole batch.',[1002,92,168,40]],
  ],
  crop:[
    ['sense-top',34,147,752,380,209,'14.39 million uploads across 465 crop types',2700,false,'The total and the count for 22 December sit side by side.',[70,170,680,387]],
    ['sense-top',44,278,731,612,470,'Separate pest and disease reports',2500,false,'Reviewers can see the size of each queue before opening individual photos.',[70,439,680,117]],
    ['sense-weekly',0,0,680,261,94,'Compare seven days of uploads',2700,false,'The line tracks uploads from 16 to 22 December. Tuesday was still in progress.'],
    ['sense-trend',61,321,568,325,419,'Friday peaked at 32,984 uploads',2800,false,'Hovering over a point gives the exact daily count.',[338,427,131,65]],
    ['sense-states',0,0,680,121,149,'Compare the number of crop types by state',3000,false,'Punjab leads this chart, followed by Rajasthan and Himachal Pradesh.'],
    ['sense-mix',0,0,692,453,161,'Check the crop distribution',3000,false,'The dashboard shows wheat, rice and tomato at 3% each.'],
    ['sense-mix',692,0,692,1245,172,'Read the crop mix alongside the legend',2600,false,'Green marks the pest and disease category, which accounts for 8% of uploads.'],
    ['sense-daily',0,0,790,422,120,'Find the busiest state on 22 December',2850,false,'Uttar Pradesh led with 1,683 uploads at the time of capture.'],
    ['sense-totals',0,0,790,413,119,'Compare that with the all-time ranking',2850,false,'Rajasthan leads the cumulative count with 2,188,399 uploads.'],
    ['sense-list',749,319,775,1050,545,'Find the densest areas on the map',2700,false,'Colour distinguishes lower and higher upload volumes. Each circle shows a state total.',[944,349,347,242]],
    ['sense-state',710,183,713,1043,551,'Open Kerala’s 309 uploads',2900,true,'The map breaks down the total by location source and lists the most photographed crops.',[902,219,280,318]],
    ['sense-crops',686,82,748,1036,501,'Compare the crop mix in Karnataka',2900,true,'Sugarcane leads with 24,326 uploads, followed by custard apple and cotton.',[896,120,280,365]]
  ],
  disease:[
    ['disease-ready',100,0,1350,1137,386,'Preview a banana leaf',2500,false,'The photo appears next to the upload controls before analysis.',[829,129,619,489]],
    ['disease-ready',55,313,745,706,520,'Turn on the heatmap',2400,true,'This adds a visual explanation to the result.',[119,490,620,61]],
    ['disease-scan',55,313,745,494,591,'Run detection',2500,true,'The first stage identifies the crop. The second checks for diseases.',[119,567,620,52]],
    ['disease-result',55,44,748,556,208,'The crop is banana',2500,false,'The crop determines which diseases to check next.',[86,157,686,94]],
    ['disease-result',52,227,754,540,430,'Three possible results, ranked',3000,false,'The app asks for a closer photo when the first image is inconclusive.',[86,275,686,318]],
    ['disease-result',777,212,724,1110,421,'Where the model focused',3000,false,'Red and yellow highlight the parts of the banana leaf that influenced the result.',[814,236,650,364]]
  ],
  labelling:[
    ['conotation-work-signin',645,148,828,1090,500,'Sign in with an invited account',2600,true,'An administrator issues each labeller’s account.',[911,336,383,180]],
    ['conotation-work-welcome',385,146,750,925,521,'A short guide on the first visit',2600,false,'Three cards explain drawing, autosave and moving to the next image.'],
    ['conotation-work-batches',0,57,620,213,148,'Track each batch separately',2700,false,'The left column shows how many images have been labelled in each batch.',[12,71,239,317]],
    ['conotation-work-queue',199,15,541,296,89,'Pick AI select',2500,true,'The toolbar also includes boxes, polygons, circles, points and brushes.',[276,68,44,44]],
    ['conotation-work-ai',178,63,1254,756,402,'One click outlines the leaf',2900,true,'Click to extend the outline, Shift-click to trim it and press Enter to keep it.'],
    ['conotation-work-draw',434,131,772,956,542,'Trace the edge by hand',2600,false,'Polygon vertices give the labeller control over the leaf’s irregular edges.'],
    ['conotation-work-label',615,38,705,945,289,'Search for the crop label',2500,true,'Typing Grapes narrows the list to the matching label.',[793,208,345,123]],
    ['conotation-work-disease',620,60,904,1331,283,'Tag a disease, pest or damage',2800,true,'Every shape carries its own tags.',[1238,159,276,385]],
    ['conotation-work-saved',611,0,870,1065,30,'Check the autosave status',2400,false,'The status beside Save confirms that the outline has been stored.',[1030,10,141,36]],
    ['conotation-work-next',0,0,1372,1326,28,'Save and move to the next photo',2800,true,'The new image opens with 2 of 14 photos labelled and the Grape batch at 1 of 4.',[8,6,240,164]],
    ['conotation-work-hidden',264,40,1100,760,392,'Hide photos when the window loses focus',3000,false,'The viewer covers the photo until the labeller returns.',[494,372,536,40]]
  ],
  conotation:[
    ['conotation-field',246,10,1248,394,181,'See every assigned batch',2300,false,'The field view groups work by crop and labeller.',[338,116,1087,322]],
    ['conotation-field',773,114,692,1011,286,'Read progress at a glance',2400,false,'Green squares show the share already labelled. Dark squares show the remaining work.',[892,211,245,164]],
    ['conotation-labeller',237,33,858,448,319,'Open one labeller’s queue',2400,true,'Select a labeller to see their current batches.',[355,286,296,64]],
    ['conotation-labeller',661,133,780,1140,348,'81 labelled, 1,524 remaining',2500,false,'Open a batch to see which photos still need labels.',[675,226,750,240]],
    ['conotation-mix',655,246,797,862,436,'See the mix of crops and conditions',2600,false,'Reviewers can filter the queue by crop, pest, disease or label.',[675,303,750,321]],
    ['conotation-changes',313,49,1133,1345,203,'Review a crop correction',2600,true,'A labeller flagged wheat as barley. An administrator can approve or reject the request.',[338,163,1087,186]],
    ['conotation-activity',324,129,1128,1347,281,'Trace a photo by its watermark',2700,false,'A view code connects each image view to its entry in the activity log.',[342,217,1083,104]]
  ]
};
// The new screenshots use three image pixels per CSS pixel on each axis.
// Convert all geometry together so the pointer, focus box and inspector agree.
for(const [app,steps] of Object.entries(captures)){
  if(app==='audit')continue;
  for(const step of steps){
    step[0]+='-3x';
    for(let i=1;i<=5;i++)step[i]*=3;
    if(step[10])step[10]=step[10].map(v=>v*3);
  }
}
// Panel dimensions in CSS pixels at capture time. Each PNG retains all three device pixels.
const senseScreens={
  'sense-weekly-3x':[680,390], 'sense-states-3x':[680,390],
  'sense-mix-3x':[1384,397], 'sense-map-3x':[680,793],
  'sense-daily-3x':[1384,463], 'sense-totals-3x':[1384,463]
};
const shotPath=id=>'assets/'+id+(senseScreens[id]?'.png':'.jpg');
const nativeWidth=id=>senseScreens[id]?senseScreens[id][0]*3:id.startsWith('audit-detail-')?1680:id.startsWith('audit')?1524:id.startsWith('disease-')?4704:4572;
// Reading time: every step stays on screen a little longer than the raw capture timing.
const PACE=1.45;
const icons={
  pause:'M8 5v14m8-14v14', play:'M7 4v16l13-8z', back:'M15 5l-7 7 7 7',
  next:'M9 5l7 7-7 7', expand:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
  shrink:'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
  inspect:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6M7 10h6m-3-3v6',
  fit:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6M7 10h6'
};
const symbol=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
const activePlayers=new Set();
const tourVisibility=new IntersectionObserver(entries=>{
  for(const entry of entries){
    entry.target.visible=entry.intersectionRatio>=.25;
    entry.target.schedule();
  }
},{threshold:[0,.25]});
const syncPlayback=()=>activePlayers.forEach(p=>p.schedule());
document.addEventListener('motionchange',syncPlayback);
document.addEventListener('visibilitychange',syncPlayback);
const overlayWatch=new MutationObserver(syncPlayback);
document.querySelectorAll('dialog').forEach(d=>overlayWatch.observe(d,{attributes:true,attributeFilter:['open']}));

class ProductReplay extends HTMLElement{
  connectedCallback(){
    this.frames=captures[this.dataset.app];
    this.interactive=this.hasAttribute('controls');
    this.stopped=false;
    this.visible=false;
    this.innerHTML='<div class="tour-frame"><div class="tour-mark" hidden></div><div class="tour-pointer"><svg viewBox="0 0 22 27" aria-hidden="true"><path d="M2 2 20 15l-8 .8-4.2 8Z"/></svg></div></div><div class="tour-label"><span></span><small></small><p></p></div><div class="tour-track" aria-hidden="true">'+this.frames.map(()=>'<i></i>').join('')+'</div>';
    this.container=this.querySelector('.tour-frame');
    this.cursor=this.querySelector('.tour-pointer');
    this.titleText=this.querySelector('.tour-label span');
    this.pages=this.querySelector('small');
    this.detail=this.querySelector('.tour-label p');
    this.mark=this.querySelector('.tour-mark');
    this.segments=[...this.querySelectorAll('.tour-track i')];
    // Hovering holds the current step so it can be read.
    this.addEventListener('pointerenter',e=>{if(!this.interactive&&e.pointerType==='mouse'){this.held=true;this.classList.add('held');this.schedule()}});
    this.addEventListener('pointerleave',()=>{if(this.held){this.held=false;this.classList.remove('held');this.schedule()}});
    this.planes=new Map();
    for(const [id] of this.frames){
      if(this.planes.has(id))continue;
      const plane=document.createElement('div');
      plane.className='tour-plane';
      const img=new Image();
      if(this.closest('.product-cover'))img.loading='lazy';
      img.dataset.src=shotPath(id);
      img.alt='';
      img.decoding='async';
      plane.append(img);
      this.container.prepend(plane);
      this.planes.set(id,plane);
    }
    if(this.interactive){this.addControls();this.classList.toggle('described',this.frames.some(f=>f[9]))}
    this.setFrame(Number(this.dataset.start)||0);
    activePlayers.add(this);
    tourVisibility.observe(this);
  }
  disconnectedCallback(){
    clearTimeout(this.timer);
    activePlayers.delete(this);
    tourVisibility.unobserve(this);
  }
  addControls(){
    const controls=document.createElement('div');
    controls.className='tour-controls';
    this.append(controls);
    const button=(name,icon,action)=>{
      const b=document.createElement('button');
      this.label(b,name,icon);
      b.onclick=action;
      controls.append(b);
      return b;
    };
    button('Previous step','back',()=>this.seek(-1));
    this.toggle=button('Pause tour','pause',()=>{
      if(this.zoomed)this.inspectFrame(false);
      if(siteMotion.paused){
        this.seek(1);
        return;
      }
      this.stopped=!this.stopped;
      this.schedule();
    });
    button('Next step','next',()=>this.seek(1));
    this.inspect=button('Inspect full resolution','inspect',()=>this.inspectFrame(!this.zoomed));
    this.inspect.setAttribute('aria-pressed','false');
    let touch;
    this.container.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='touch'||this.zoomed||!e.isPrimary){touch=null;return}
      touch={id:e.pointerId,x:e.clientX,y:e.clientY};
    });
    this.container.addEventListener('pointercancel',()=>{touch=null});
    this.container.addEventListener('pointerup',e=>{
      if(!touch||touch.id!==e.pointerId)return;
      const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
      touch=null;
      if(this.zoomed||Math.abs(dx)<36||Math.abs(dx)<Math.abs(dy)*1.3)return;
      this.seek(dx<0?1:-1);
      this.swipeTime=performance.now();
    });
    this.container.addEventListener('click',e=>{
      if(performance.now()-this.swipeTime<350)return;
      if(!this.zoomed)this.inspectFrame(true,e);
    });
    this.expand=button('Enlarge tour','expand',()=>this.enlarge(!this.classList.contains('large')));
    this.picker=document.createElement('select');
    this.picker.className='chapter-picker';
    this.picker.setAttribute('aria-label','Jump to step');
    this.frames.forEach((f,i)=>this.picker.add(new Option((i+1)+' / '+f[6],String(i))));
    this.picker.onchange=()=>{this.stopped=true;this.setFrame(this.picker.selectedIndex)};
    controls.insertBefore(this.picker,this.inspect);
    this.onkeydown=e=>{
      if(e.target===this.picker)return;
      if(this.zoomed&&e.key==='Escape'){
        e.preventDefault();
        this.inspectFrame(false);
        this.inspect.focus({preventScroll:true});
      }else if(this.zoomed&&e.target===this.container)return;
      else if(e.key==='Escape'&&this.classList.contains('large')){
        e.preventDefault();
        this.enlarge(false);
      }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        this.seek(e.key==='ArrowRight'?1:-1);
      }
    };
  }
  // Let readers pan the original image at full detail without any pointer or dimming.
  inspectFrame(on,event){
    const frame=this.container;
    const [id,x,y,w,px,py,,,,,mark]=this.frames[this.index];
    const rect=frame.getBoundingClientRect();
    const cx=event?x+(event.clientX-rect.left)*w/rect.width:mark?mark[0]+mark[2]*.5:px;
    const cy=event?y+(event.clientY-rect.top)*w/rect.width:mark?mark[1]+mark[3]*.5:py;
    this.zoomed=on;
    this.classList.toggle('inspecting',on);
    this.label(this.inspect,on?'Fit to tour':'Inspect full resolution',on?'fit':'inspect');
    this.inspect.setAttribute('aria-pressed',String(on));
    if(on){
      this.stopped=true;
      const ratio=Math.max(1,frame.clientWidth/w);
      this.current.style.setProperty('--full',Math.round(nativeWidth(id)*ratio)+'px');
      frame.tabIndex=0;
      frame.setAttribute('aria-label','Full screenshot. Scroll to inspect. Escape returns to the tour.');
      frame.scrollLeft=cx*ratio-frame.clientWidth/2;
      frame.scrollTop=cy*ratio-frame.clientHeight/2;
      frame.focus({preventScroll:true});
    }else{
      frame.scrollLeft=frame.scrollTop=0;
      frame.removeAttribute('tabindex');
      frame.removeAttribute('aria-label');
    }
    this.schedule();
  }
  label(button,name,icon){
    button.setAttribute('aria-label',name);
    button.title=name;
    button.innerHTML=symbol(icon);
  }
  enlarge(on){
    if(this.zoomed)this.inspectFrame(false);
    this.classList.toggle('large',on);
    this.label(this.expand,on?'Reduce tour':'Enlarge tour',on?'shrink':'expand');
    this.closest('dialog').scrollTop=0;
    this.expand.focus({preventScroll:true});
  }
  seek(offset){
    this.stopped=true;
    this.setFrame(this.index+offset);
  }
  setFrame(index){
    if(this.zoomed)this.inspectFrame(false);
    this.index=(index+this.frames.length)%this.frames.length;
    const [id,x,y,w,px,py,label,,click,detail,mark]=this.frames[this.index];
    const width=nativeWidth(id);
    const plane=this.planes.get(id);
    // Size the original image directly at the final crop resolution. Scaling a
    // precomposited card with transform would soften fine type at each zoom.
    plane.classList.toggle('panning',this.current===plane);
    plane.style.width=width*100/w+'%';
    plane.style.left=-100*x/w+'%';
    plane.style.top=-175*y/w+'%';
    const img=plane.firstElementChild;
    if(!img.hasAttribute('src'))img.src=img.dataset.src;
    img.alt=this.interactive?label:'';
    if(this.current!==plane){
      this.current?.classList.remove('shown');
      plane.classList.add('shown');
      this.current=plane;
    }
    this.cursor.style.setProperty('--x',(px-x)*100/w+'%');
    this.cursor.style.setProperty('--y',(py-y)*175/w+'%');
    this.cursor.classList.toggle('clicked',!!click);
    const zoomed=w<width*.8;
    this.container.classList.toggle('focus',zoomed&&!mark);
    this.mark.hidden=!mark;
    if(mark){
      const pad=Math.min(w*.009,mark[0]-x-2,mark[1]-y-2);
      this.mark.style.animation='none';void this.mark.offsetWidth;this.mark.style.cssText='left:'+(mark[0]-pad-x)*100/w+'%;top:'+(mark[1]-pad-y)*175/w+'%;width:'+(mark[2]+pad*2)*100/w+'%;height:'+(mark[3]+pad*2)*175/w+'%';
    }
    this.detail.textContent=detail||'';
    this.detail.hidden=!detail;
    this.container.style.setProperty('--fx',(px-x)*100/w+'%');
    this.container.style.setProperty('--fy',(py-y)*175/w+'%');
    this.titleText.replaceChildren(Object.assign(document.createElement('b'),{textContent:this.index+1}),label);
    this.pages.textContent='of '+this.frames.length;
    this.segments.forEach((seg,i)=>{
      seg.classList.remove('on');
      seg.classList.toggle('done',i<this.index);
    });
    void this.offsetWidth;
    const seg=this.segments[this.index];
    seg.style.setProperty('--d',this.frames[this.index][7]*PACE+'ms');
    seg.classList.add('on');
    if(this.picker)this.picker.selectedIndex=this.index;
    this.schedule();
  }
  schedule(){
    clearTimeout(this.timer);
    const revision=this.playRevision=(this.playRevision||0)+1;
    if(this.toggle){
      this.toggle.hidden=siteMotion.paused;
      this.label(this.toggle,this.stopped?'Play tour':'Pause tour',this.stopped?'play':'pause');
    }
    const idle=!this.visible||this.stopped||this.held||siteMotion.paused||document.hidden||this.zoomed;
    this.classList.toggle('held',idle);
    if(idle||
       (!this.interactive&&document.querySelector('dialog[open]')))return;
    // Only fetch the next frame of a running tour. Full-size captures are large.
    this.current.firstElementChild.loading='eager';
    const nextId=this.frames[(this.index+1)%this.frames.length][0];
    const upcoming=this.planes.get(nextId).firstElementChild;
    upcoming.loading='eager';
    if(!upcoming.hasAttribute('src'))upcoming.src=upcoming.dataset.src;
    // Restart the progress segment together with the timer.
    const seg=this.segments[this.index];
    seg.classList.remove('on');
    void seg.offsetWidth;
    seg.classList.add('on');
    this.timer=setTimeout(async()=>{
      // Keep the current screenshot visible while the next large capture decodes.
      try{await upcoming.decode()}catch{}
      if(this.isConnected&&this.playRevision===revision)this.setFrame(this.index+1);
    },this.frames[this.index][7]*PACE);
  }
}
customElements.define('product-replay',ProductReplay);

function productViewer(kind,more){
  if(kind==='conotation')return roleViewer(more);
  const root=document.createElement('div');
  root.className='product-viewer';
  const replay=document.createElement('product-replay');
  replay.dataset.app=kind;
  replay.setAttribute('controls','');
  const tabs=document.createElement('div');
  tabs.className='product-tabs';
  tabs.setAttribute('role','group');
  tabs.setAttribute('aria-label','Explore the app');
  tabs.innerHTML='<button>App tour</button><button>'+(kind==='disease'?'Field photo':'Audit results')+'</button>';
  root.append(tabs,replay,more);
  switcher(tabs.querySelectorAll('button'),i=>{
    replay.hidden=!!i;more.hidden=!i;
    if(replay.classList.contains('large'))replay.enlarge(false);
    if(i)siteMotion.reveal(more,6);
  });
  return root;
}

// Conotation has two audiences, so its viewer offers a tour for each.
function roleViewer(more){
  const root=document.createElement('div');
  root.className='product-viewer';
  const replays=['labelling','conotation'].map(app=>{
    const replay=document.createElement('product-replay');
    replay.dataset.app=app;
    replay.setAttribute('controls','');
    return replay;
  });
  const tabs=document.createElement('div');
  tabs.className='product-tabs';
  tabs.setAttribute('role','group');
  tabs.setAttribute('aria-label','Explore the app');
  tabs.innerHTML='<button>What a labeller sees</button><button>What an admin sees</button><button>Drawing a mask</button>';
  root.append(tabs,...replays,more);
  switcher(tabs.querySelectorAll('button'),i=>{
    replays.forEach((replay,n)=>{replay.hidden=n!==i;replay.classList.remove('large')});
    more.hidden=i!==2;
    if(i===2)siteMotion.reveal(more,6);
  });
  return root;
}

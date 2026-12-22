// Illustrative interactions are local to a case study. No private APIs or records.
function panel(markup, extra=''){
  const el=document.createElement('div');
  el.className='demo '+extra;
  el.innerHTML=markup;
  return el;
}
function switcher(buttons, select){
  function activate(i){
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    select(i);
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>activate(i)));
  activate(0);
}
// Each view uses a cropped Chrome capture. Keep the dashboard's own legends and labels.
function cropViewer(){
  const views=[
    ['Weekly trend',[
      ['weekly','Weekly uploads','16–22 Dec 2026','Friday led the week with 32,984 uploads. The final point covers part of Tuesday.']
    ]],
    ['By state',[
      ['states','Crop types','22 Dec 2026','Punjab recorded the widest range of crops, followed by Rajasthan and Himachal Pradesh.'],
      ['daily','Daily uploads','22 Dec 2026','Uttar Pradesh led with 1,683 uploads, followed by Telangana with 1,559.'],
      ['totals','All time','22 Dec 2026','Rajasthan and Punjab each passed one million uploads.'],
      ['map','Map','22 Dec 2026','The map groups uploads across 26 states. Colour shows upload density.']
    ]],
    ['Crop mix',[
      ['mix','Crop distribution','22 Dec 2026','Wheat, rice and tomato each accounted for 3% of uploads.']
    ]]
  ];
  const root=document.createElement('div');
  root.className='product-viewer sense-viewer';
  root.innerHTML='<div class="product-tabs" role="group" aria-label="Explore CropSense"><button>App tour</button>'+
    views.map(([label])=>'<button>'+label+'</button>').join('')+
    '<a href="https://dashboard.annam.ai/image-dashboard" target="_blank" rel="noopener">Gallery <svg aria-hidden="true"><use href="#ne"/></svg></a></div>'+
    '<product-replay data-app="crop" controls></product-replay>'+
    '<section class="sense-panel" hidden>'+
      '<div class="sense-select" role="group" aria-label="State breakdown"></div>'+
      '<button class="sense-shot" aria-label="Enlarge dashboard screenshot"><img alt=""></button>'+
      '<div class="sense-caption"><div aria-live="polite"><small></small><span></span></div><button aria-label="View full resolution">'+symbol('expand')+'<span>Expand</span></button></div>'+
    '</section>'+
    '<dialog class="sense-lightbox" aria-label="CropSense screenshot">'+
      '<div class="sense-tools"><strong></strong><button class="sense-zoom"></button><button class="sense-exit" aria-label="Close screenshot"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>'+
      '<div class="sense-scroll" tabindex="0"><img alt=""></div>'+
    '</dialog>';
  const replay=root.querySelector('product-replay');
  const section=root.querySelector('.sense-panel'),choices=root.querySelector('.sense-select');
  const image=section.querySelector('img'),caption=section.querySelector('.sense-caption');
  const box=root.querySelector('dialog'),scroll=box.querySelector('.sense-scroll'),full=scroll.querySelector('img');
  const zoom=box.querySelector('.sense-zoom');
  function magnify(on,event){
    const rect=full.getBoundingClientRect();
    const x=event?(event.clientX-rect.left)/rect.width:0.5;
    const y=event?(event.clientY-rect.top)/rect.height:0.5;
    scroll.classList.toggle('native',on);
    zoom.innerHTML=symbol(on?'fit':'inspect')+(on?'Fit':'100%');
    if(on)scroll.scrollTo(full.clientWidth*x-scroll.clientWidth/2,full.clientHeight*y-scroll.clientHeight/2);
    else scroll.scrollTo(0,0);
  }
  function open(){
    full.src=image.src;
    full.alt=image.alt;
    box.querySelector('strong').textContent=image.alt;
    box.showModal();
    magnify(false);
  }
  section.querySelector('.sense-shot').onclick=open;
  caption.querySelector('button').onclick=open;
  box.querySelector('.sense-exit').onclick=()=>box.close();
  zoom.onclick=()=>magnify(!scroll.classList.contains('native'));
  full.onclick=e=>magnify(!scroll.classList.contains('native'),e);
  box.onclick=e=>{if(e.target===box)box.close()};
  function show([key,title,date,note]){
    const id='sense-'+key+'-3x';
    const [w,h]=senseScreens[id];
    image.width=w;
    image.height=h;
    image.alt=title+' · '+date;
    image.src=shotPath(id);
    caption.querySelector('small').textContent=date;
    caption.querySelector('span').textContent=note;
    siteMotion.reveal(image,4);
  }
  switcher(root.querySelectorAll('.product-tabs button'),i=>{
    replay.hidden=!!i;
    section.hidden=!i;
    if(!i)return;
    const items=views[i-1][1];
    choices.hidden=items.length===1;
    if(choices.hidden)return show(items[0]);
    choices.innerHTML=items.map(([,name])=>'<button>'+name+'</button>').join('');
    switcher(choices.querySelectorAll('button'),j=>show(items[j]));
  });
  return root;
}
function auditDemo(){
  const flags=[
    ['All flags','4,903','Across four checks, 341 photos triggered at least two.'],
    ['Copies','642','Visually matched copies appeared under different labels.'],
    ['Neighbors','1,293','Most of the ten closest non-copy images pointed to another label.'],
    ['Filenames','3,213','A filename named a different crop or disease.'],
    ['Predictions','123','Of 38,035 eligible images, these had a strong conflicting prediction from a model that had never trained on them.']
  ];
  const el=panel('<p class="mono">Label audit · 262,480 images</p><div class="demo-tabs">'+flags.map(f=>'<button>'+f[0]+'</button>').join('')+'</div><div aria-live="polite"><strong></strong><span> flagged photos</span><p class="detail"></p></div>','audit-demo');
  const chart=document.createElement('div');
  chart.className='flag-comparison';
  chart.innerHTML=flags.slice(1).map(([label,n])=>'<div><span>'+label+'</span><i style="--amount:'+Number(n.replace(',',''))/3213+'"></i><b>'+n+'</b></div>').join('');
  el.append(chart);
  switcher(el.querySelectorAll('button'),i=>{
    [...chart.children].forEach((bar,j)=>bar.classList.toggle('dimmed',i>0&&j!==i-1));
    el.querySelector('strong').textContent=flags[i][1];
    el.querySelector('.detail').textContent=flags[i][2];
  });
  return el;
}
function experimentDemo(){
  const el=panel('<p class="mono">Unseen diseases accepted · Lower is better</p><div class="demo-tabs"><button>Keep 95% of known</button><button>Keep 99% of known</button></div><div class="rates" aria-live="polite"><div><span>Confidence</span><b></b><i></i></div><div><span>Neighbor distance</span><b></b><i></i></div></div>','experiment');
  switcher(el.querySelectorAll('button'),i=>{
    el.querySelectorAll('.rates>div').forEach((row,j)=>{
      const rate=[[68.2,86.7],[47.6,69.1]][j][i];
      row.querySelector('b').textContent=rate+'%';
      row.querySelector('i').style.transform='scaleX('+rate/100+')';
    });
  });
  return el;
}
function screeningDemo(){
  const el=panel('<p class="mono">Photo screening · 2 ready, 1 retake</p><div class="audit-photos" role="group" aria-label="Choose a photo"><button><span><img src="assets/fruit-clear.jpg" alt=""></span>Citrus</button><button><span><img src="assets/fruit-soft.jpg" alt=""></span>Orchard</button><button><span><img src="assets/wheat-field.jpg" alt=""></span>Wheat field</button></div><div class="stages" aria-live="polite"></div><p class="detail"></p>','screening');
  switcher(el.querySelectorAll('.audit-photos button'),i=>{
    const retry=i===2;
    const results=retry?['Passed','Failed','Skipped']:['Passed','Passed','Healthy'];
    el.querySelector('.stages').innerHTML=['Crop & weeds','Photo quality','Crop health'].map((name,j)=>
      '<div class="'+(retry&&j===2?'off':retry&&j===1?'stop':'pass')+'"><small>0'+(j+1)+'</small>'+name+'<b>'+results[j]+'</b></div>').join('');
    el.querySelector('.detail').textContent=retry?'Data Audit found a crop but flagged the photo as a possible screen capture. It skipped health checks and requested a retake.':'The '+(i?'orchard photo':'close-up')+' passed all six checks. Data Audit detected no disease or pests.';
  });
  return el;
}
function sensorDemo(visual){
  const el=panel('<p class="mono">One plant · Three sensors</p><div class="demo-tabs"><button>RGB</button><button>Depth</button><button>Thermal</button></div><div class="sensor"><img alt=""><p aria-live="polite"></p></div>','sensor-demo');
  switcher(el.querySelectorAll('button'),i=>{
    const shot=visual.querySelectorAll('img')[i];
    const img=el.querySelector('img');
    img.src=shot.src;img.alt=shot.alt;
    siteMotion.animate(img,[{opacity:.45,transform:'scale(.92)'},{opacity:1,transform:'scale(1)'}]);
    el.querySelector('.sensor p').textContent=['Color separates the green leaves from the dark background.','Depth captures leaf surfaces at different distances from the camera.','Thermal contrast reveals the outline of the plant even without color.'][i];
  });
  return el;
}
function reviewDemo(){
  const crops=['Barley','Banana leaf','Cucumber','Turmeric','Grape','Strawberry'];
  const el=panel('<p class="mono">Review queue</p><div class="review-row"><img width="98" height="98" alt="Barley"><div aria-live="polite"><strong></strong><p class="detail"></p></div></div><div class="controls"><button>Keep</button><button>Skip</button><button>Undo</button><button>Reset</button></div>','review');
  const [keep,skip,undo,reset]=el.querySelectorAll('button');
  const choices=[];
  function paint(){
    const i=choices.length, img=el.querySelector('img');
    img.hidden=keep.disabled=skip.disabled=i===crops.length;
    if(!img.hidden){
      img.src='assets/'+crops[i].toLowerCase().replace(' ','-')+'.jpg';img.alt=crops[i];
      siteMotion.animate(img,[{opacity:.2,transform:'translateX(10px) rotate(3deg)'},{opacity:1,transform:'none'}]);
    }
    el.querySelector('strong').textContent=crops[i]||'Queue complete';
    el.querySelector('.detail').textContent=i+' / 6 reviewed · '+choices.filter(Boolean).length+' kept';
    reset.disabled=undo.disabled=!i;
  }
  keep.onclick=()=>{choices.push(true);paint()};
  skip.onclick=()=>{choices.push(false);paint()};
  undo.onclick=()=>{choices.pop();paint()};
  reset.onclick=()=>{choices.length=0;paint()};
  paint();
  return el;
}

(() => {
  const skills=[
    ['Computer vision','I compared classifiers across field conditions and used feature distances to detect unfamiliar inputs.','Python|PyTorch|OpenCV|scikit-learn|Albumentations|CNNs|Vision transformers|Segmentation|Open-set recognition',['disease','unknowns']],
    ['ML systems','I trained six models for Data Audit and tested their performance on field photos.','Distributed training|Self-supervised learning|ONNX Runtime|Weights & Biases|TensorBoard|FastAPI|Celery',['audit','counting']],
    ['Backend & data','My APIs prevent two reviewers from claiming the same photo. Each label change has a history, so a reviewer can undo it.','Python|Node.js|Express|FastAPI|Flask|SQL|SQLite|DynamoDB|Redis|MongoDB|REST|JWT',['cleaning','agriclean']],
    ['Frontend & maps','I built the CropSense charts, maps and filters. In Conotation, annotators edit masks directly in the browser.','TypeScript|JavaScript|React|Next.js|Vite|Zustand|Recharts|Leaflet|Vitest|Supertest',['dashboard','annotation']],
    ['Cloud & delivery','I deployed image review services and monitored production workloads.','AWS|Lambda|SQS|S3|EC2|CloudWatch|Terraform|Docker|Kubernetes|Nginx|Linux|Git',['agriclean','dashboard']]
  ];
  window.skillAreas=skills;
  const evidence=document.querySelector('#evidence');
  const projects=[...document.querySelectorAll('.project')];
  const projectName=slug=>projects.find(a=>a.hash==='#'+slug).querySelector('h3').textContent;
  switcher(document.querySelectorAll('.skill-select button'),i=>{
    const [name,proof,stack,links]=skills[i];
    const title=Object.assign(document.createElement('h3'),{textContent:name});
    const detail=Object.assign(document.createElement('p'),{textContent:proof});
    const list=document.createElement('ul'), work=document.createElement('div');
    for(const tool of stack.split('|')){
      list.append(Object.assign(document.createElement('li'),{textContent:tool}));
    }
    for(const slug of links){
      const link=document.createElement('a');
      link.className='inline';
      link.href='#'+slug;
      link.textContent=projectName(slug);
      work.append(link);
    }
    evidence.replaceChildren(title,detail,list,work);
    const icon=document.querySelectorAll('.skill-select button svg')[i].cloneNode(true);
    icon.classList.add('skill-icon');
    evidence.prepend(icon);
  });
  const nav=[...document.querySelectorAll('nav a')];
  const palette=document.querySelector('#palette'), query=palette.querySelector('input');
  const results=document.querySelector('#matches');
  const pages=[
    ...[...nav,document.querySelector('.talk')].map(a=>[a.textContent.trim(),a.hash,'Section']),
    ...projects.map(a=>[a.querySelector('h3').textContent,a.hash,'Project',a.querySelector('.mono').textContent]),
    ['All case studies','#work','Section'],['Planned projects','#next','Section'],['Home','#top','Section'],['View résumé','vedant-agnihotri.pdf','PDF']
  ];
  function search(){
    const term=query.value.trim().toLowerCase();
    results.replaceChildren();
    for(const [name,href,type,keywords=''] of pages){
      if(!(name+' '+keywords).toLowerCase().includes(term))continue;
      const link=document.createElement('a');
      link.href=href;
      if(type==='PDF'){link.target='_blank';link.rel='noopener'}
      link.innerHTML=name+'<small>'+type+'</small>';
      link.onclick=()=>palette.close();
      results.append(link);
    }
    if(!results.children.length)results.textContent='No matches. Try “vision” or “data”.';
  }
  function open(){
    if(document.querySelector('dialog[open]'))return;
    query.value='';
    search();
    palette.showModal();
    query.focus();
    results.scrollTop=0;
  }
  document.querySelector('#jump').onclick=open;
  palette.querySelector('button').onclick=()=>palette.close();
  palette.addEventListener('click',e=>{if(e.target===palette)palette.close()});
  query.oninput=search;
  document.addEventListener('keydown',event=>{
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){
      event.preventDefault();
      palette.open?palette.close():open();
    }
    if(!palette.open)return;
    const items=[query,...results.children], j=items.indexOf(document.activeElement);
    if(['ArrowUp','ArrowDown'].includes(event.key)){
      event.preventDefault();
      items[(j+(event.key==='ArrowUp'?-1:1)+items.length)%items.length].focus();
    }else if(event.key==='Enter'&&j===0){
      event.preventDefault();
      results.firstElementChild?.click();
    }
  });
  const meter=document.querySelector('.reading');
  const sections=nav.map(a=>document.querySelector(a.hash));
  let requested=false;
  function position(){
    requested=false;
    const progress=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
    const cursor=innerHeight*.34;
    const active=sections.findIndex(section=>{
      const box=section.getBoundingClientRect();
      const bottom=section.id==='reel'?document.getElementById('work').getBoundingClientRect().bottom:box.bottom;
      return box.top<cursor&&bottom>=cursor;
    });
    meter.style.transform='scaleX('+Math.max(0,Math.min(1,progress))+')';
    nav.forEach((a,i)=>{
      if(i===active&&!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location');
      else if(i!==active&&a.hasAttribute('aria-current'))a.removeAttribute('aria-current');
    });
  }
  function refresh(){if(!requested){requested=true;requestAnimationFrame(position)}}
  window.addEventListener('scroll',refresh,{passive:true});
  window.addEventListener('resize',refresh);
  new ResizeObserver(refresh).observe(document.body);
  refresh();

})();

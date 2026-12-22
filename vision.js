// A luminance relief, sampled in the browser. No photos leave the page.
(() => {
  const canvas = document.querySelector('#leaf');
  const context = canvas.getContext('2d');
  const image = new Image();
  const controls = [...document.querySelectorAll('[data-mode]')];
  const W = 1500, H = 1320, n = 1024;
  const views = {};
  const cloud=document.getElementById('cloud'), flat=document.getElementById('flat-cloud');
  const stage=canvas.closest('.stage'), viewer=stage.parentElement;
  const slider=document.getElementById('scan');
  const count=document.getElementById('count'), angle=document.getElementById('angle');
  const hint=document.getElementById('hint');
  const samples=[];
  cloud.width=W;cloud.height=H;
  let yaw=0, pitch=0, drag=null, visible=true, render;
  let loop=0, time=0, last=0, selected='split', sweep=0, elapsed=0;
  const aim={x:0,y:0}, tilt={x:0,y:0};
  let morph=0,drawFallback;
  const isCloud=()=>selected==='points'||selected==='signature';
  // Sample the two strokes and the gold triangle in the portfolio's VA mark.
  // Each instance has a stable position and depth in both shapes.
  function logoCloud(){
    const positions=new Float32Array(samples.length/2);
    const sheet=buffer(570,340);
    sheet.scale(10,10);
    sheet.fill(new Path2D('M0 3h7.6l7.7 18.4L23.2 3h7.5L18.3 31h-6.1zm22.5 28L34.8 3h6.4l12 28h-7.6L38 12.6 30 31zM34.2 31l3.7-8.9 3.7 8.9z'));
    const mask=sheet.getImageData(0,0,570,340).data;
    let state=517;
    const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<positions.length;i+=3){
      let x,y;
      do{x=rand()*532;y=rand()*310}while(mask[4*(Math.floor(x)+Math.floor(y)*570)+3]<128);
      const drift=rand()<.075?Math.pow(rand(),2)*220:1.4;
      positions[i]=(x-266)*1.82+(rand()-.5)*drift;
      positions[i+1]=(y-170)*1.82+(rand()-.5)*drift;
      positions[i+2]=(rand()-.5)*(140+drift);
    }
    return positions;
  }
  function sample(x,y,size,power,opacity,scatter){
    const u=x-n/2,v=y-n/2;
    // A stylized curved surface inferred from the sample's brightness.
    const z=58*Math.cos((u-v)/245)-.00037*(u+v)**2+power*44+(scatter?84*Math.sin(x*y):0);
    samples.push(u,v,z,size,power,opacity);
  }
  function renderer(){
    const gl=cloud.getContext('webgl',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});
    if(!gl)return null;
    const program=gl.createProgram();
    function attach(type,code){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,code);gl.compileShader(shader);
      gl.attachShader(program,shader);
    }
    attach(gl.VERTEX_SHADER,`
      attribute vec3 position;
      attribute vec3 style;
      attribute vec3 signature;
      uniform float shape;
      uniform vec2 turn;
      uniform float clock;
      uniform float bloom;
      uniform float split;
      varying vec4 color;
      void main(){
        float seed=fract(position.x*.371+position.y*.726);
        float t=smoothstep(.21*seed,.79+.21*seed,shape);
        float wave=4.*t*(1.-t);
        vec3 p=mix(position,signature,t);
        p.xy+=wave*vec2(sin(6.28*seed+3.*t),cos(6.28*seed+3.*t))*210.;
        p.z+=wave*(seed-.5)*465.;
        vec2 c=cos(turn),s=sin(turn);
        p.xz=mat2(c.x,-s.x,s.x,c.x)*p.xz;
        p.yz=mat2(c.y,s.y,-s.y,c.y)*p.yz;
        float scale=1750./(1750.-p.z*(1.-.83*split));
        // Particles farther from the centre have a longer path into position.
        float weight=smoothstep(0.,530.,position.x+90.);
        p.xy+=bloom*weight*vec2(90.+350.*seed, (seed-.5)*370.);
        p.xy+=weight*vec2(4.*sin(clock*.95+seed*5.),6.*cos(clock*.9+seed*6.28));
        vec2 uv=mat2(.9945,.1048,-.1048,.9945)*(p.xy*vec2(1.065,1.015));
        uv=mix(uv,p.xy,t);
        gl_Position=vec4(uv*scale/vec2(750.,-660.),0.,1.);
        gl_PointSize=max(1.,style.x*scale*1.12);
        float glow=.95+.18*sin(position.x*.012-clock*1.55);
        color=vec4(mix(vec3(.83,.33,.05),vec3(1.,.88,.42),style.y)*glow,style.z);
        color=mix(color,vec4(mix(vec3(1.,.46,.06),vec3(1.,.95,.64),seed),.36+.52*seed),t);
      }`);
    attach(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec4 color;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(color.rgb,color.a*(1.-smoothstep(.37,.57,d)));
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(samples),gl.STATIC_DRAW);
    ['position','style'].forEach((name,i)=>{
      const loc=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,i*12);
    });
    const turn=gl.getUniformLocation(program,'turn'), clock=gl.getUniformLocation(program,'clock');
    const shape=gl.getUniformLocation(program,'shape');
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,logoCloud(),gl.STATIC_DRAW);
    const logo=gl.getAttribLocation(program,'signature');
    gl.enableVertexAttribArray(logo);gl.vertexAttribPointer(logo,3,gl.FLOAT,false,0,0);
    const bloom=gl.getUniformLocation(program,'bloom'), split=gl.getUniformLocation(program,'split');
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE);
    return (x,y,t,burst)=>{
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(turn,x,y);gl.uniform1f(clock,t);
      gl.uniform1f(shape,morph);
      gl.uniform1f(bloom,burst);gl.uniform1f(split,selected==='split'?1:0);
      gl.drawArrays(gl.POINTS,0,samples.length/6);
    };
  }
  function paint(){
    if(!views.points)return;
    const compare=selected==='split';
    const x=compare?tilt.x+Math.sin(time*.77)*.033:yaw+Math.sin(time*.77)*.13;
    const y=compare?tilt.y+Math.sin(time*.55)*.028:pitch+Math.sin(time*.53)*.068;
    if(render)render(x,y,time,sweep);
    else flat.style.transform='perspective(800px) rotateY('+x+'rad) rotateX('+y+'rad)';
    if(compare)return;
    const text=Math.round(x*180/Math.PI)%360+'° / '+Math.round(y*180/Math.PI)%360+'°';
    if(angle.textContent!==text)angle.textContent=text;
  }
  function update(){
    cancelAnimationFrame(loop);
    if(!visible||document.hidden||document.querySelector('dialog[open]')||
       (!isCloud()&&selected!=='split')||!views.points)return;
    if(siteMotion.paused||selected==='split')morph=Number(selected==='signature');
    paint();
    if(siteMotion.paused||drag)return;
    last=performance.now();
    function tick(now){
      const dt=Math.min(.065,(now-last)/1000);
      last=now;
      time+=dt;
      morph=Math.min(1,Math.max(0,morph+(selected==='signature'?dt:-dt)*.92));
      if(sweep){
        elapsed+=dt;
        sweep=Math.pow(Math.max(0,1-elapsed/1.45),3);
        setSplit(+slider.value+34*sweep);
      }
      const damping=1-Math.exp(-dt*8);
      tilt.x+=(aim.x-tilt.x)*damping;
      tilt.y+=(aim.y-tilt.y)*damping;
      paint();
      loop=requestAnimationFrame(tick);
    }
    loop=requestAnimationFrame(tick);
  }
  function stopSweep(){
    if(!sweep)return;
    sweep=0;
    setSplit(+slider.value);
  }
  document.addEventListener('motionchange',()=>{stopSweep();update()});
  document.addEventListener('visibilitychange',update);
  const dialogs=new MutationObserver(update);
  document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}));
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(stage);
  stage.onpointerdown=e=>{
    if(!isCloud()||drag||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
    stage.setPointerCapture(e.pointerId);
    update();
  };
  stage.onpointermove=e=>{
    if(selected==='split'&&e.pointerType==='mouse'&&!siteMotion.paused){
      const box=stage.getBoundingClientRect();
      aim.x=((e.clientX-box.left)/box.width-.5)*.32;
      aim.y=((e.clientY-box.top)/box.height-.5)*.24;
    }
    if(!drag||drag.id!==e.pointerId)return;
    yaw=drag.yaw+(e.clientX-drag.x)*.011;
    pitch=Math.max(-1.35,Math.min(1.35,drag.pitch-(e.clientY-drag.y)*.009));
    paint();
  };
  stage.onpointerleave=()=>{aim.x=aim.y=0};
  stage.onlostpointercapture=()=>{if(drag){drag=null;update()}};
  stage.ondblclick=()=>{if(isCloud()){yaw=pitch=time=0;paint()}};
  stage.onkeydown=e=>{
    if(!isCloud())return;
    const dir={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]}[e.key];
    if(e.key==='Home')yaw=pitch=time=0;
    else if(dir){yaw+=dir[0];pitch+=dir[1]}
    else return;
    e.preventDefault();paint();
  };
  canvas.width = W;
  canvas.height = H;

  function buffer(width, height) {
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = height;
    return surface.getContext('2d');
  }

  function prepare() {
    const pixels = buffer(n,n);
    // A hand-traced display mask. Hover reveals the full photographic background.
    const flower=new Path2D('M266 388 Q275 377 344 370 Q370 356 401 352 C356 344 319 325 283 305 L273 306 Q270 298 290 292 Q341 279 410 298 Q382 276 395 244 Q407 244 445 274 C417 224 386 195 344 195 Q341 186 359 183 C406 193 450 209 467 238 Q442 151 447 141 Q470 141 505 224 C516 163 539 85 570 98 Q589 121 568 223 Q597 157 652 146 Q663 146 651 163 L611 272 C652 230 723 219 761 252 Q746 275 690 300 Q751 315 751 367 Q739 377 689 352 Q648 350 609 395 C669 424 718 470 739 528 Q732 547 636 496 Q667 578 640 606 Q624 596 581 546 L581 584 Q565 599 515 542 L501 593 Q480 584 473 526 L431 620 Q377 583 431 459 Q360 522 329 520 Q308 500 372 423 Q270 432 266 388 Z');
    const scale=1.78;
    pixels.save();
    pixels.translate(n/2,n/2);pixels.scale(scale,scale);pixels.translate(-512,-354);
    pixels.clip(flower);
    pixels.drawImage(image,0,0);
    pixels.restore();
    const rgb = pixels.getImageData(0,0,n,n).data;
    const signal = new Float32Array(n*n);
    for (let i=0; i<signal.length; i++) {
      signal[i] = (rgb[4*i+1]*.77+rgb[4*i]*.23)/255;
    }
    const edges = pixels.createImageData(n,n);
    const e = edges.data;
    for (let i=n; i<signal.length-n; i++) {
      const dx = signal[i+1]-signal[i-1], dy = signal[i+n]-signal[i-n];
      const v = Math.min(1,Math.hypot(dx,dy)*3.3);
      e[4*i] = v*193;
      e[4*i+1] = v*251;
      e[4*i+2] = v*221;
      e[4*i+3] = 255;
    }
    flat.width=W;flat.height=H;
    const points = flat.getContext('2d');
    const texture = buffer(W,H);
    const outline = buffer(W,H);
    for (const ctx of [points,texture,outline]) {
      ctx.translate(W/2,H/2);
      ctx.rotate(.105);
      ctx.scale(1.065,1.015);
      ctx.translate(-n/2,-n/2);
    }
    texture.drawImage(pixels.canvas,0,0);
    const original=buffer(W,H);
    original.setTransform(texture.getTransform());
    original.translate(n/2,n/2);original.scale(scale,scale);original.translate(-512,-354);
    original.drawImage(image,0,0);
    views.original=original.canvas;
    pixels.putImageData(edges,0,0);
    outline.drawImage(pixels.canvas,0,0);
    // Seeded jitter keeps the image still while a visitor inspects it.
    let seed=6934;
    function random() {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    const palette = Array.from({length:128},(_,i)=>{
      const k=i/127;
      return 'rgb('+Math.round(190+65*k)+' '+Math.round(83+141*k)+' '+Math.round(18+56*k)+')';
    });
    function fallback(){
      points.clearRect(-300,-300,W+600,H+600);
      points.globalCompositeOperation='lighter';
      for(let i=0;i<samples.length;i+=6){
        points.fillStyle=palette[Math.floor(samples[i+4]*127)];
        points.globalAlpha=samples[i+5];
        points.fillRect(samples[i]+n/2,samples[i+1]+n/2,samples[i+3],samples[i+3]);
      }
    }
    for (let y=0;y<n;y+=2.7) {
      for (let x=0;x<n;x+=2.7) {
        const px=x+random()*2.65,py=y+random()*2.65;
        const i=Math.floor(py)*n+Math.floor(px);
        const level = signal[i];
        if (!(level>.045)) continue;
        const relief = Math.abs(level-signal[i-3]) + Math.abs(level-signal[i-3*n]);
        const power = Math.min(1,Math.max(0,level*1.18-.10+relief*.25));
        const radius = Math.min(1,Math.sqrt(((px-512)/561)**2 + ((py-512)/478)**2));
        const dissolve = (.15+.85*Math.pow(radius,3))*(1-power*.85);
        const scatter = random()<.055+dissolve*.35;
        const jitter = scatter ? 12+Math.pow(random(),3)*225 : 1+dissolve*16;
        const sx=px+(random()-.5)*jitter*1.75;
        const sy=py+(random()-.5)*jitter;
        const size = (1.05+power*2.1)*(.54+random()*.93);
        const intensity = Math.min(1,Math.pow(power,1.28)*1.37+.025);
        sample(sx,sy,size,power,intensity*(scatter?.65:1)*(.47+random()*.53),scatter);
      }
    }
    // A sparse halo traces the flower outline rather than filling the canvas.
    for(let j=0;j<36000;j++){
      const x=random()*n, y=random()*n;
      if(signal[Math.floor(y)*n+Math.floor(x)]<.1)continue;
      const dx=(random()-.5)*535,dy=(random()-.5)*490;
      const size=1+random()**3*3;
      const alpha=(.16+.76*random())*(1-Math.min(1,Math.hypot(dx,dy)/337));
      sample(x+dx,y+dy,size,90/127,alpha,true);
    }
    views.rgb=texture.canvas;
    views.edges=outline.canvas;
    views.points=points.canvas;
    drawFallback=fallback;
    render=renderer();
    cloud.addEventListener('webglcontextlost',e=>{e.preventDefault();render=null;show(selected)});
    cloud.addEventListener('webglcontextrestored',()=>{render=renderer();show(selected)});
    if(!siteMotion.paused&&selected==='split'&&!slider.matches(':focus')&&visible)sweep=1;
    show(selected);
  }

  function draw(pointer) {
    const source=views[selected==='split'?'rgb':selected];
    if(!source||selected==='points')return;
    context.clearRect(0,0,W,H);
    context.drawImage(source,0,0);
    if(!pointer) return;
    const {x,y}=pointer;
    context.save();
    context.beginPath();
    context.arc(x,y,137,0,Math.PI*2);
    context.clip();
    context.clearRect(0,0,W,H);
    context.translate(x,y);
    context.scale(1.65,1.65);
    context.drawImage(views.original,-x,-y);
    context.strokeStyle='#eaffde';
    context.lineWidth=3;
    context.stroke();
    context.restore();
  }

  function setSplit(value) {
    stage.style.setProperty('--cut',value+'%');
  }
  slider.addEventListener('pointerdown',stopSweep);
  slider.oninput=()=>{
    stopSweep();
    setSplit(+slider.value);
    slider.setAttribute('aria-valuetext',slider.value+'% photograph, '+(100-slider.value)+'% points');
  };
  slider.oninput();
  function show(mode) {
    const previous=selected;
    if(previous!==mode)stopSweep();
    selected=mode;
    viewer.dataset.view=mode;
    const dots=isCloud(), compare=mode==='split';
    if(previous!==mode&&mode==='signature'){yaw=0;pitch=0}
    if(!render&&views.points){
      const surface=flat.getContext('2d');
      surface.save();
      surface.setTransform(1,0,0,1,0,0);
      surface.clearRect(0,0,W,H);
      if(mode==='signature'){
        const positions=logoCloud();
        surface.fillStyle='#ffce54';surface.globalAlpha=.75;
        for(let i=0;i<positions.length;i+=3)surface.fillRect(W/2+positions[i],H/2+positions[i+1],2,2);
      }
      surface.restore();
      if(mode!=='signature')drawFallback();
    }
    slider.hidden=!compare;
    cloud.hidden=!render;
    flat.hidden=!!render;
    const active=render?cloud:flat;
    active.tabIndex=dots?0:-1;
    active.setAttribute('aria-hidden',String(!dots));
    active.setAttribute('aria-label',(mode==='signature'?'VA monogram':'Sunflower')+' point cloud. Drag or use the arrow keys to rotate. Press Home to reset.');
    hint.textContent=compare?'Drag to compare':dots?'Drag to rotate':matchMedia('(pointer:coarse)').matches?'Tap to inspect':'Move to inspect';
    const amount=(samples.length/6).toLocaleString('en-US')+' pts';
    count.textContent=dots?amount:mode==='edges'?'Edges':'RGB';
    angle.textContent=compare?amount:dots?'':'1024 × 683';
    setSplit(+slider.value+34*sweep);
    update();
    controls.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    canvas.setAttribute('aria-label',compare?'Sunflower photograph alongside its point cloud':mode==='edges'?'Sunflower edges highlighted':'Yellow sunflower in natural color');
    cancelAnimationFrame(frame);
    draw();
    if(previous!==mode){
      const layers=stage.querySelectorAll('.layer');
      for(const layer of layers)siteMotion.animate(layer,[
        {opacity:.52,transform:'scale(.975)'},{opacity:1,transform:'scale(1)'}
      ],360);
    }
  }
  controls.forEach(b=>b.addEventListener('click',()=>show(b.dataset.mode)));
  let frame;
  function inspect(ev){
    if(selected!=='rgb'&&selected!=='edges')return;
    if(siteMotion.paused&&!ev.buttons)return;
    const bounds=canvas.getBoundingClientRect();
    const x=(ev.clientX-bounds.left)*W/bounds.width;
    const y=(ev.clientY-bounds.top)*H/bounds.height;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>draw({x,y}));
  }
  stage.addEventListener('pointermove',inspect);
  stage.addEventListener('pointerdown',inspect);
  for(const name of ['pointerleave','pointercancel','pointerup']){
    stage.addEventListener(name,()=>{cancelAnimationFrame(frame);if(selected==='rgb'||selected==='edges')draw()});
  }
  image.onload = ()=>{
    prepare();
  };
  image.src=window.specimenSource;
})();

// All measurements are computed in this browser using the visible 960 × 640 crop.
(() => {
  const get=id=>document.getElementById(id);
  const shots=window.photoLibrary;
  const keys=['agave','gram','lily','maize'];
  const names=['Agave leaves','Gram plant','Glory lily','Maize field'];
  const raw=get('original'), out=get('processed');
  const ctx=raw.getContext('2d',{willReadFrequently:true}), dst=out.getContext('2d');
  const w=raw.width,h=raw.height,n=w*h;
  const converted=dst.createImageData(w,h);
  const light=new Uint8Array(n);
  const edges=new Uint8ClampedArray(n);
  const bins=[new Uint32Array(64),new Uint32Array(64)];
  const plot=get('distribution');
  const bars=Array.from({length:64},()=>{
    const bar=document.createElement('i');
    plot.append(bar);
    return bar;
  });
  // Reuse the distribution while dragging. A square-root scale preserves the tail.
  function histogram(value){
    const levels=selected===2;
    plot.classList.toggle('levels',levels);
    const hist=bins[selected];
    const peak=hist?Math.max(1,...hist):1;
    for(let i=0;i<bars.length;i++){
      const bar=bars[i];
      bar.hidden=levels&&i>=value;
      if(bar.hidden)continue;
      bar.style.transform=levels?'scaleY(1)':'scaleY('+Math.sqrt(hist[i]/peak)+')';
      if(levels){
        const c=Math.round(i*255/(value-1));
        bar.style.background='rgb('+c+' '+c+' '+c+')';
      }else{
        bar.style.background=i*4+3>=value?'var(--accent)':'#62645a';
      }
    }
  }
  const reveal=get('reveal'), control=get('strength');
  const configs=[
    ['Sobel','Edge threshold',1,255,60,'Raise the threshold to keep stronger edges. The yellow bars show where brightness changes fast enough to pass the filter.'],
    ['Green mask','Green threshold',0,255,35,'The filter subtracts red and blue from twice the green value. Yellow bars mark the green intensities that pass, including any green background.'],
    ['Quantize','Levels per channel',2,12,4,'Each color channel snaps to the nearest shade on this scale. Fewer levels erase subtle color differences.']
  ];
  let data, selected=0, ticket=0, raf;
  function schedule(){
    cancelAnimationFrame(raf);
    raf=requestAnimationFrame(run);
  }
  function run(){
    if(!data)return;
    const threshold=Number(control.value), p=converted.data;
    histogram(threshold);
    const start=performance.now();
    let count=0;
    const step=255/(threshold-1||1);
    // At most 12 levels per channel. Indexing a small table avoids hashing
    // every pixel while the visitor moves between palette sizes.
    const colors=selected===2?new Uint8Array(threshold**3):null;
    const level=colors?Uint8Array.from({length:256},(_,i)=>Math.round(i/step)):null;
    for(let i=0,j=0;i<n;i++,j+=4){
      const r=data[j],g=data[j+1],b=data[j+2];
      p[j+3]=255;
      if(colors){
        const red=level[r],green=level[g],blue=level[b];
        p[j]=red*step;p[j+1]=green*step;p[j+2]=blue*step;
        const idx=(red*threshold+green)*threshold+blue;
        if(!colors[idx]){colors[idx]=1;count++}
      }else{
        const match=(selected?2*g-r-b:edges[i])>=threshold;
        if(match)count++;
        const k=match?(selected?.5+.5*light[i]/255:.64+.36*edges[i]/255):0;
        p[j]=10+177*k;p[j+1]=15+239*k;p[j+2]=14+87*k;
      }
    }
    dst.putImageData(converted,0,0);
    get('duration').textContent=(performance.now()-start).toFixed(1)+' ms / filter';
    get('result').textContent=colors?count+' colors':(100*count/n).toFixed(1)+'% of pixels';
  }
  const buttons=keys.map((key,i)=>{
    const btn=document.createElement('button');
    const thumb=new Image();
    thumb.src=shots[key];
    thumb.alt=names[i];
    btn.title=names[i];
    btn.append(thumb);
    get('samples').append(btn);
    return btn;
  });
  const file=get('local-photo'), status=get('lab-message');
  const own=document.createElement('button');
  own.className='try-photo';
  own.textContent='+ Your photo';
  own.setAttribute('aria-pressed','false');
  own.onclick=()=>file.click();
  get('samples').append(own);
  function renderPhoto(src,name,custom=false){
    const photo=new Image(), id=++ticket;
    status.hidden=true;
    photo.onerror=()=>{
      if(custom)URL.revokeObjectURL(src);
      if(id!==ticket)return;
      status.hidden=false;
      status.textContent='Choose a readable JPG, PNG or WebP photo.';
    };
    photo.onload=()=>{
      if(custom)URL.revokeObjectURL(src);
      if(id!==ticket)return;
      if(custom)buttons.forEach(btn=>btn.setAttribute('aria-pressed','false'));
      own.setAttribute('aria-pressed',String(custom));
      const scale=Math.max(w/photo.width,h/photo.height);
      const width=photo.width*scale,height=photo.height*scale;
      ctx.clearRect(0,0,w,h);
      ctx.drawImage(photo,(w-width)/2,(h-height)/2,width,height);
      data=ctx.getImageData(0,0,w,h).data;
      bins.forEach(b=>b.fill(0));
      for(let k=0,j=0;k<n;k++,j+=4)light[k]=.299*data[j]+.587*data[j+1]+.114*data[j+2];
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
        const k=y*w+x,a=k-w,b=k+w;
        const gx=light[a+1]+2*light[k+1]+light[b+1]-light[a-1]-2*light[k-1]-light[b-1];
        const gy=light[b-1]+2*light[b]+light[b+1]-light[a-1]-2*light[a]-light[a+1];
        edges[k]=Math.sqrt(gx*gx+gy*gy);
      }
      for(let i=0,j=0;i<n;i++,j+=4){
        bins[0][edges[i]>>2]++;
        const green=2*data[j+1]-data[j]-data[j+2];
        if(green>=0)bins[1][Math.min(63,green>>2)]++;
      }
      raw.setAttribute('aria-label',name+' in natural color');
      schedule();
    };
    photo.src=src;
  }
  switcher(buttons,i=>renderPhoto(shots[keys[i]],names[i]));
  file.onchange=()=>{
    const selectedFile=file.files[0];
    if(!selectedFile)return;
    file.value='';
    if(!['image/jpeg','image/webp','image/png'].includes(selectedFile.type)){
      status.hidden=false;
      status.textContent='Choose a JPG, PNG or WebP photo.';
      return;
    }
    renderPhoto(URL.createObjectURL(selectedFile),'Your photo',true);
  };
  control.oninput=()=>{document.querySelector('.param output').value=control.value;schedule()};
  switcher(document.querySelectorAll('[data-filter]'),i=>{
    selected=i;
    const [name,label,min,max,initial,description]=configs[i];
    document.querySelector('.after').textContent=name.charAt(0)+name.slice(1).toLowerCase();
    document.querySelector('.param span').textContent=label;
    get('explain').textContent=description;
    control.min=min;control.max=max;control.value=initial;
    control.oninput();
  });
  reveal.oninput=()=>{
    reveal.parentElement.style.setProperty('--split',reveal.value+'%');
    reveal.setAttribute('aria-valuetext',reveal.value+'% original');
  };
  reveal.oninput();
})();

// Built from tools/design/va.js. Hairline runs independently of the contact links.
(()=>{
  const stage=document.querySelector('.contact-mark');
  if(!stage||typeof HL==='undefined')return;
  function hairline(figure){
    HL.inject(document);
    stage.setAttribute('data-hairline',figure.name);
    const svg=HL.mk('svg',{viewBox:'0 0 400 320','aria-hidden':'true'},stage);
    const read={textContent:''};
    let handle;
    function motion(){
      handle?.destroy();
      handle=figure.mount({stage,svg,read},figure.range[1]);
      stage.inert=siteMotion.paused;
    }
    motion();
    document.addEventListener('motionchange',motion);
  }
// Two opposed chevrons and the loose wedge below the A.
const { Cam, fit, proj, fillet, poly, open, mk, pointer, disposer, register,
  tween, tset, tval, tdone } = HL;

function mount({stage, svg, read}, value) {
  const bag = disposer();
  const c = Cam(45, .5, 2.17);
  const width = 82, height = 76, half = width / 2;
  const rail = 20, gap = 10, depth = 13;
  const shape = [[-half,height],[-half+rail,height],[0,26],[half-rail,height],
                 [half,height],[8,0],[-8,0]];
  const parts = [
    {name:'V', x:-30, base:4, points:shape},
    {name:'A', x:30, base:1, points:shape.map(([u,h])=>[-u,height-h])},
    {name:'triangle', x:30, base:0, points:[[-gap,0],[0,24],[gap,0]]}
  ];
  // Turn the extrusion slightly to expose the return of each cut.
  const angle = Math.PI / 8, co = Math.cos(angle), si = Math.sin(angle);
  const pos = (x,z,d)=>[x*co-d*si,-x*si-d*co,z];
  fit(c,parts.flatMap(part=>part.points.flatMap(([u,h])=>[
    pos(part.x+u,part.base+h,0),pos(part.x+u,part.base+h+16,depth)
  ])),200,156);
  const P=proj(c);
  const point=(x,z,d)=>P(...pos(x,z,d));
  const origin=point(0,0,0), back=point(0,0,depth);
  const dx=back[0]-origin[0],dy=back[1]-origin[1];
  let reach=value, selected=-1;
  for (const item of parts) {
    const ring=fillet(item.points,item.points.map(()=>1.25),5);
    const face=ring.map(([u,h])=>point(item.x+u,h+item.base,0));
    item.ring=face;
    const rim=[];
    const sides=face.map(([x,y],i)=>{
      const [a,b]=face[(i+1)%face.length];
      return (a-x)*dy-(b-y)*dx < 0;
    });
    for(let i=0;i<face.length;i++){
      const [x,y]=face[i];
      const before=sides[(i+face.length-1)%face.length];
      rim.push(before?[x+dx,y+dy]:[x,y]);
      if(before!==sides[i])rim.push(before?[x,y]:[x+dx,y+dy]);
    }
    item.z=tween(0);
    item.group=mk('g',{},svg);
    item.sil=mk('path',{d:poly(rim),class:'sil'},item.group);
    const seam=face;
    for(let i=0;i<face.length;i++)if(sides[i]&&!sides[(i+face.length-1)%face.length]){
      const run=[seam[i]];
      for(let j=i;sides[j%face.length]&&j<i+face.length;j++)run.push(seam[(j+1)%face.length]);
      mk('path',{d:open(run),class:'lo nf'},item.group);
    }
  }
  const loop=register(stage,(_,now)=>{
    let moving=false;
    for(const item of parts){
      const lift=tval(item.z,now);
      item.group.setAttribute('transform','translate(0 '+(-lift)+')');
      if(!tdone(item.z,now))moving=true;
    }
    return moving;
  });
  bag.add(loop.unregister);
  function hit([x,y]){
    let pick=-1, best=25;
    parts.forEach((obj,i)=>{
      obj.ring.forEach(([a,b],j)=>{
        const [u,v]=obj.ring[(j+1)%obj.ring.length];
        const dx=u-a,dy=v-b;
        const t=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
        const distance=Math.hypot(x-(a+t*dx),y-(b+t*dy));
        if(distance<best){best=distance;pick=i}
      });
    });
    return pick;
  }
  function choose(next){
    const from=next<0?selected:next;
    selected=next;
    parts.forEach((item,i)=>{
      item.sil.classList.toggle('hi',i===(next<0?2:next));
      tset(item.z,next===i?reach*(i===2?.24:1):0,performance.now(),Math.abs(i-from)*36);
    });
    read.textContent=next<0?'rest':parts[next].name;
    loop.wake();
  }
  choose(-1);
  bag.add(pointer(stage,{move:p=>{const i=hit(p);if(i!==selected)choose(i)},leave:()=>choose(-1)}));
  bag.add(()=>svg.replaceChildren());
  return {set:v=>{reach=v;choose(selected)},destroy:bag.dispose};
}

hairline({
  name:'va',
  means:'Move across the monogram to lift each piece of Vedant’s initials.',
  rules:[1,3,4,5,6,8,9,10],
  range:[10,24,36],
  tour:[[91,110],[251,118],[251,238],null],
  mount
});

})();

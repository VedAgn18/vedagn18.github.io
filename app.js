const studies = {
  dashboard: [
    ["Where did the spike come from?","I built a dashboard that lets reviewers trace a spike in weekly uploads to the regions and crops behind it."],
    ['From counts to photos', 'The gallery filters by crop, date, health status and plant age. Reviewers can compare similar images side by side. The product also supports direct uploads, video frame extraction, daily crop limits and a weather view.'],
    ["A closer look","Reviewers can compare a single day with all-time totals and see the geographic distribution of uploads."]
  ],
  cleaning: [
    ["A smaller queue for experts","I built review dashboards that flagged 4,903 of 262,480 photos for expert review and grouped them into 207 grids."],
    ["Checking possible duplicates","Only 18% of the visually similar pairs we reviewed were actual duplicates. Experts made the final call."],
    ['Making corrections reversible', 'In the folder-based tools, reviewers can move a photo to the right class, quarantine a bad image or undo a change from the activity log. An earlier review round produced 439 expert corrections.'],
    ['Checking the reviewers, too', 'In the verification dashboard, decisions live separately from the original photos. A second reviewer independently checks sampled grids and test images. Disagreements wait for an expert decision before the label can be used.']
  ],
  unknowns: [
    ["What slipped through?","I tested how often a classifier accepted unfamiliar diseases across 6,905 examples."],
    ['A useful negative result', 'I tested 23 combinations of confidence and distance on cached predictions. None cleared the preset improvement criterion. The small gains over distance alone were within bootstrap uncertainty.'],
    ['Two different decisions', 'Confidence worked better for identifying wrong answers among known classes (0.835 AUROC versus 0.757 for distance). My recommendation was to use distance for unfamiliar inputs and confidence for deciding whether to show a single answer or a shortlist.']
  ],
  audit: [
    ["Screening field photos","I trained six vision models and built the website and APIs. Reviewers can see whether an image needs to be retaken."],
    ["A whole folder in one pass","Reviewers can check up to 500 photos in one upload and export the results."],
    ["Integration","I built eight API endpoints for running checks from other applications."]
  ],
  disease: [
    ['The field problem', 'I scaled disease classification from 7 to 61 crops and 59 to 372 classes. A field photo can also show something the model has never learned to recognize. I wanted to measure how often the system could decline those inputs.'],
    ["Overall top-1 accuracy","Across 59,536 held-out images, the first prediction was correct 91.8% of the time, up from 81.0%. This benchmark combines 22,943 field photos and 36,593 lab photos."],
    ["Field and lab results","Comparing the 322-class and 372-class versions, field accuracy rose from 55.1% to 84.4%. Lab accuracy stayed above 96%, moving from 97.2% to 96.5%."],
    ["Uncertain results","When the diagnosis is uncertain, the app gives the user several candidates to compare."],
    ["How I tested it","I excluded exact and near matches to training and validation images, then weighted each test image equally. These scores compare model configurations before the final retraining. A separate farmer-photo benchmark is outside this total."],
    ['Knowing when to abstain', 'In a separate open-set evaluation, the classifier rejected 86% of unsupported crops while falsely rejecting 1.6% of supported inputs. Those two rates matter together. A stricter threshold can also turn away more valid requests.']
  ],
  package: [
    ['One command to start', 'I published a local annotation tool as the conotation package on npm. You install it with npm install -g conotation, type conotation, and it opens in your browser. There is no account to create and nothing to configure.'],
    ['Your images stay on your machine', 'The tool only accepts connections from your own computer. Other devices on the network cannot reach it, and no image is uploaded anywhere. The assisted outline also runs locally.'],
    ['Three layers on one image', 'Crop region, plant part and disease area are separate layers, so the same leaf can carry a part label and a disease label without one hiding the other. You can outline with one click, or draw a box, a polygon, a brush stroke or a point.'],
    ['Ready for training', 'Annotations export as a ZIP in three formats, and a split panel divides the images into train, validation and test sets. npm had recorded 1,118 downloads by 21 December 2026.']
  ],
  agriclean: [
    ['A shared queue', 'When reviewers worked on local copies, it was hard to tell what was still waiting for a decision. I built a Node.js service to assign images from one queue and record review actions.'],
    ["Consistent assignments","Reviewers can work on the same queue without claiming the same photo twice. Queue loads stayed under 200 ms."],
    ['What we counted', 'The 29-person team logged 386,379 review actions. A reviewer could undo a decision and review an image again, so this number includes repeat reviews.']
  ],
  counting: [
    ['One sensor goes offline', 'A leaf-counting system trained with color, depth and thermal images may have to make a prediction with one or more signals missing. I tested whether hiding inputs during training would make that easier.'],
    ['108 runs', 'I ran two continual learning methods with full and masked training inputs. For each method, I matched training runs across three task orders, three random seeds and three memory sizes. That gave me 27 pairs per method.'],
    ['Different responses', 'When evaluated on incomplete inputs, mean squared error fell by 10.2% for one method and 68.3% for the other. I kept the results separate because the methods started from different error levels.']
  ],
  annotation: [
    ['Editing in the browser', 'I built polygon, brush and box tools in React and TypeScript. Reviewers could refine a suggested mask in the browser using local inference.'],
    ["Keeping the source attached","Each annotation stays linked to the image that the reviewer saw."],
    ["Testing recovery","I tested how the tool handles an interrupted edit and protects previous work."]
  ]
};

const menu = document.querySelector('.menu');
function closeMenu(){menu.setAttribute('aria-expanded','false')}
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true')));
document.addEventListener('click',e=>{if(!menu.contains(e.target))closeMenu()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}
});
const layouts = document.querySelectorAll('[data-layout]');
layouts.forEach(button=>button.addEventListener('click',()=>{
  if(button.getAttribute('aria-pressed')==='true')return;
  const projects=document.querySelector('#projects');
  projects.classList.toggle('list',button.dataset.layout==='list');
  layouts.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  [...projects.children].forEach((card,i)=>siteMotion.reveal(card,12,Math.min(i,4)*32));
}));

const dialog=document.querySelector('dialog');
const content=document.querySelector('#study');
let openedFrom, reelReturn;
function fieldViewer(visual, slug) {
  const figure=document.createElement('figure');
  const toolbar=document.createElement('figcaption');
  figure.className='example';
  const annotation=slug==='annotation';
  const subjects=annotation?['Pomegranate','Citrus']:['Walnut'];
  const photos=subjects.map(name=>document.getElementById(name.toLowerCase()).content.firstElementChild.cloneNode(true));
  visual.classList.add('sample');
  visual.replaceChildren(...photos);
  photos.forEach((photo,i)=>{
    photo.hidden=i!==0;
    photo.querySelector('img').loading='eager';
  });
  if(annotation){
    const choices=document.createElement('div');
    choices.className='modes';
    choices.setAttribute('role','group');
    choices.setAttribute('aria-label','Choose a photograph');
    subjects.forEach((name,i)=>{
      const choice=document.createElement('button');
      choice.textContent=name;
      choice.setAttribute('aria-pressed',String(!i));
      choice.onclick=()=>{
        photos.forEach((photo,j)=>{
          photo.hidden=i!==j;
          if(i===j)siteMotion.animate(photo,[{opacity:.4},{opacity:1}],270);
          choices.children[j].setAttribute('aria-pressed',String(i===j));
        });
      };
      choices.append(choice);
    });
    toolbar.append(choices);
  }else{
    const label=document.createElement('span');
    label.className='mono';
    label.textContent='Walnut leaf';
    toolbar.append(label);
  }
  const toggle=document.createElement('button');
  toggle.className='marks';
  toggle.textContent='Hide marks';
  toggle.onclick=()=>{
    const hidden=visual.classList.toggle('unmarked');
    toggle.textContent=hidden?'Show marks':'Hide marks';
  };
  toolbar.append(toggle);
  figure.append(visual,toolbar);
  return figure;
}
function showCase(){
  const slug=location.hash.slice(1);
  if(!Object.hasOwn(studies,slug)){
    if(dialog.open)dialog.close();
    // Returning to #reel would otherwise scroll to the first project.
    if(reelReturn&&location.hash===reelReturn.hash){
      const {top}=reelReturn;
      requestAnimationFrame(()=>scrollTo({top,behavior:'instant'}));
    }
    reelReturn=null;
    return;
  }
  const source=document.querySelector('.project[href="#'+slug+'"]');
  const visual=source.querySelector('.cover').cloneNode(true);
  const hasPhoto=slug==='annotation'||slug==='disease';
  const story=document.createElement('div');
  story.className='story';
  function add(tag,text,css=''){
    const el=document.createElement(tag);
    el.textContent=text;
    el.className=css;
    story.append(el);
    return el;
  }
  add('p',source.querySelector('.mono').textContent,'mono');
  add('h2',source.querySelector('h3').textContent).id='study-title';
  const websites=source.parentElement.querySelector('.site-links');
  if(websites)story.append(websites.cloneNode(true));
  for(const [title,body] of studies[slug]){
    add('h3',title);
    add('p',body);
  }
  const cards=[...document.querySelectorAll('.project')];
  const current=cards.indexOf(source), next=cards[(current+1)%cards.length];
  const nextLink=add('a','','next-study');
  nextLink.href=next.hash;
  const label=document.createElement('span');
  label.className='mono';label.textContent='Next project';
  nextLink.append(label,document.createTextNode(next.querySelector('h3').textContent+' →'));
  const preview=document.createElement('div');
  preview.className='study-visual';
  preview.append(hasPhoto?fieldViewer(visual,slug):visual);
  content.replaceChildren(preview,story);
  if(hasPhoto){const figure=preview.firstElementChild;const slot=document.createComment('');figure.replaceWith(slot);slot.replaceWith(productViewer(slug==='disease'?'disease':'conotation',figure))}
  if(slug==='dashboard')visual.replaceWith(cropViewer());
  if(slug==='cleaning')visual.replaceWith(auditDemo());
  if(slug==='unknowns')visual.replaceWith(experimentDemo());
  if(slug==='audit')visual.replaceWith(productViewer('audit',screeningDemo()));
  if(slug==='counting')visual.replaceWith(sensorDemo(visual));
  if(slug==='agriclean')visual.replaceWith(reviewDemo());
  if(!dialog.open)dialog.showModal();
  else dialog.querySelector('.close').focus({preventScroll:true});
  dialog.scrollTop=0;
  siteMotion.reveal(preview,8);
  siteMotion.reveal(story,12,40);
}
document.addEventListener('click',e=>{
  const p=e.target.closest('a[href^="#"]');
  if(!p || !Object.hasOwn(studies,p.hash.slice(1)))return;
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(!dialog.open){
    openedFrom=p.closest('#palette')?document.querySelector('#jump'):p;
    reelReturn=p.closest('#reel')?{hash:location.hash,top:scrollY}:null;
  }
  const activeFrame=p.querySelector('product-replay');
  try {
    if(dialog.open)history.replaceState(history.state,'',p.hash);
    else history.pushState({study:true},'',p.hash);
  } catch {
    location.hash=p.hash;
    return;
  }
  showCase();
  if(activeFrame && !p.closest('.list')){
    const player=content.querySelector('product-replay');
    if(player&&player.dataset.app===activeFrame.dataset.app){
      player.stopped=true;
      player.setFrame(activeFrame.index);
    }
  }
});
window.addEventListener('hashchange',showCase);
dialog.addEventListener('click',e=>{
  if(e.target!==dialog) return;
  const rect=dialog.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();
});
dialog.addEventListener('close',()=>{
  if(Object.hasOwn(studies,location.hash.slice(1))){
    if(history.state?.study) history.back();
    else {
      history.replaceState(null,'','#work');
      document.querySelector('#work').scrollIntoView();
    }
  }
  openedFrom?.focus({preventScroll:true});
});
showCase();

let reset;
document.querySelector('#copy').addEventListener('click',async()=>{
  const email=document.querySelector('.contact-line a');
  const note=document.querySelector('#feedback');
  try{
    await navigator.clipboard.writeText(email.textContent);
    note.textContent='Email copied';
  }catch{
    const range=document.createRange();
    range.selectNodeContents(email);
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    note.textContent='Address selected. Use the copy shortcut.';
  }
  clearTimeout(reset);
  reset=setTimeout(()=>note.textContent='',3000);
});

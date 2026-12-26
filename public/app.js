function getServiceIcon(title) {
 const name=typeof title==='string'?title.toLowerCase().trim().replace(/\s+/g,' '):'';
 let svg;
 if(/research guidance|research support|study guidance/.test(name)){
  svg=`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.25" stroke="currentColor" stroke-width="1.7"/><path d="m15.2 15.2 5.3 5.3M7.5 10.5h6M10.5 7.5v6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
 }else if(/data analysis|data & analytics|analytics|statistical/.test(name)){
  svg=`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20V4M4 20h16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="7" y="13" width="3" height="7" rx="1" fill="currentColor"/><rect x="12" y="9" width="3" height="11" rx="1" fill="currentColor"/><rect x="17" y="5" width="3" height="15" rx="1" fill="currentColor"/></svg>`;
 }else if(/academic editing|editing|proofreading/.test(name)){
  svg=`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" stroke="currentColor" stroke-width="1.7"/><path d="M14 3v6h6M8 12h8M8 16h5M8 19h8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
 }else if(/research proposal|proposal support|proposal/.test(name)){
  svg=`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" stroke="currentColor" stroke-width="1.7"/><path d="M15 3v5h5M8 12h8M8 16h6M8 8h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
 }else if(/cv|sop|curriculum vitae|statement of purpose|profile review/.test(name)){
  svg=`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="8" r="4" stroke="currentColor" stroke-width="1.7"/><path d="M3 20c.4-4 2.4-6 6-6 2.1 0 3.7.7 4.7 2M15.5 17l1.8 1.8 3.7-4.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="16" r="5" stroke="currentColor" stroke-width="1.7"/></svg>`;
 }else if(/presentation design|presentation|slides|slide design/.test(name)){
  svg=`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M8 21h8M12 17v4M7 9h10M7 12h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
 }else{
  svg=`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v10M7 12h10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
 }
 return svg;
}

const defaultServices=[['research','Research Guidance','◎','Refine your research question, strengthen your methodology and build a clear direction for your study.'],['data','Data Analysis','▥','Turn raw data into meaningful findings with statistical methods and clear visual reporting.'],['writing','Academic Editing','▤','Improve clarity, flow, referencing and presentation while preserving your ideas and voice.'],['research','Research Proposal Support','◇','Develop a focused structure, identify your research gap and clarify your proposed approach.'],['writing','CV & SOP Review','✧','Communicate your experience, purpose and ambitions with a polished professional narrative.'],['writing','Presentation Design','▣','Shape complex ideas into compelling, well-structured slides for academic and professional audiences.']];
const grid=document.querySelector('#service-grid');
const serviceSelect=document.querySelector('#service-select');
let activeFilter='all';
function renderServices(items){
 if(!grid)return;
 grid.replaceChildren();
 const currentSelection=serviceSelect?serviceSelect.value:'';
 if(serviceSelect){
  serviceSelect.replaceChildren();
  const placeholder=document.createElement('option');
  placeholder.value='';placeholder.textContent='Select a service';
  serviceSelect.append(placeholder);
 }
 items.forEach(item=>{
  const category=Array.isArray(item)?item[0]:item.category;
  const name=Array.isArray(item)?item[1]:item.name;
  const icon=Array.isArray(item)?item[2]:(item.icon||'✧');
  const description=Array.isArray(item)?item[3]:item.description;
  const el=document.createElement('article');
  el.className='service';
  el.dataset.category=category;
  el.hidden=activeFilter!=='all'&&category!==activeFilter;
  const iconEl=document.createElement('span');
  iconEl.className='icon';iconEl.setAttribute('aria-hidden','true');iconEl.innerHTML=getServiceIcon(name)||icon;
  const h3=document.createElement('h3');h3.textContent=name;
  const p=document.createElement('p');p.textContent=description;
  const btn=document.createElement('button');btn.dataset.service=name;btn.textContent='Order / Discuss';
  btn.addEventListener('click',()=>{if(serviceSelect)serviceSelect.value=name;document.querySelector('#contact')?.scrollIntoView({behavior:'smooth'});});
  el.append(iconEl,h3,p,btn);
  grid.append(el);
  if(serviceSelect){
   const opt=document.createElement('option');opt.value=name;opt.textContent=name;serviceSelect.append(opt);
  }
 });
 if(serviceSelect&&currentSelection)serviceSelect.value=currentSelection;
}
renderServices(defaultServices);
fetch('/api/services').then(r=>r.ok?r.json():null).then(data=>{if(data&&Array.isArray(data.services)&&data.services.length)renderServices(data.services);}).catch(()=>{});
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{activeFilter=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});document.querySelectorAll('.service').forEach(card=>card.hidden=activeFilter!=='all'&&card.dataset.category!==activeFilter)}));
const menu=document.querySelector('.menu'),nav=document.querySelector('#nav');menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));
document.querySelectorAll('[data-service]').forEach(button=>button.addEventListener('click',()=>{if(serviceSelect)serviceSelect.value=button.dataset.service;document.querySelector('#contact')?.scrollIntoView({behavior:'smooth'})}));
const form=document.querySelector('#quote-form'),dialog=document.querySelector('#inquiry');
function readFileBase64(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>{
   const res=String(reader.result||'');
   const comma=res.indexOf(',');
   resolve(comma>=0?res.slice(comma+1):res);
  };
  reader.onerror=()=>reject(new Error('READ_ERROR'));
  reader.readAsDataURL(file);
 });
}
form.addEventListener('submit',async e=>{e.preventDefault();const d=new FormData(form);const fileInput=document.querySelector('#quote-attachment');const file=fileInput&&fileInput.files&&fileInput.files[0]?fileInput.files[0]:null;if(file&&file.size>5*1024*1024){alert('Please attach a file smaller than 5 MB.');return;}let attachment=null;if(file){try{attachment={name:file.name,type:file.type||'application/octet-stream',size:file.size,dataBase64:await readFileBase64(file)};}catch{}}const payload={name:String(d.get('name')||'').trim(),email:String(d.get('email')||'').trim(),service:String(d.get('service')||'').trim(),deadline:String(d.get('deadline')||'').trim(),details:String(d.get('details')||'').trim(),attachment};const submitBtn=form.querySelector('[type="submit"]');const originalLabel=submitBtn?submitBtn.textContent:'';if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='Sending...';}let savedId=null;try{const resp=await fetch('/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});if(resp.ok){const json=await resp.json();if(json&&json.inquiry)savedId=json.inquiry.id;}}catch{}finally{if(submitBtn){submitBtn.disabled=false;submitBtn.textContent=originalLabel;}}document.querySelector('#inquiry-content').textContent=`${savedId?'Reference ID: #'+savedId+'\n':''}Name: ${payload.name}\nEmail: ${payload.email}\nService: ${payload.service}\nPreferred deadline: ${payload.deadline}${file?'\nDocument attached: '+file.name:''}\n\nProject details:\n${payload.details}`;const dialogNote=dialog.querySelector('.form-note');if(dialogNote){dialogNote.textContent=savedId?'Your inquiry has been saved on the server. You can also continue on WhatsApp.':'Preview ready. Start the local server to save inquiries to the backend.';}if(savedId)form.reset();dialog.showModal()});document.querySelectorAll('.close,.close-dialog').forEach(b=>b.addEventListener('click',()=>dialog.close()));dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
const motionToggle=document.querySelector('.motion-toggle');
if(motionToggle){const illustration=document.querySelector('.art');motionToggle.addEventListener('click',()=>{const paused=illustration.classList.toggle('is-paused');motionToggle.setAttribute('aria-pressed',String(paused));motionToggle.setAttribute('aria-label',paused?'Play illustration animation':'Pause illustration animation');motionToggle.textContent=paused?'Play animation':'Pause animation'});document.addEventListener('visibilitychange',()=>{illustration.querySelectorAll('*').forEach(el=>el.style.animationPlayState=document.hidden?'paused':'')})}
const orbitTrack=document.querySelector('#research-orbit-track');
const orbitSatellite=document.querySelector('#research-satellite');
if(orbitTrack&&orbitSatellite){const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');const art=orbitTrack.closest('.art');const totalLength=orbitTrack.getTotalLength();let lastTime=null,elapsed=0;const place=()=>{const point=orbitTrack.getPointAtLength((elapsed/16000%1)*totalLength);orbitSatellite.setAttribute('cx',point.x);orbitSatellite.setAttribute('cy',point.y)};place();const tick=(now)=>{if(lastTime!==null&&!document.hidden&&!reducedMotion.matches&&!art.classList.contains('is-paused'))elapsed+=Math.min(now-lastTime,64);lastTime=now;place();requestAnimationFrame(tick)};requestAnimationFrame(tick)}

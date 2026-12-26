(()=>{'use strict';
const loginScreen=document.querySelector('#login-screen');
const adminShell=document.querySelector('#admin-shell');
const loginForm=document.querySelector('#login-form');
const loginError=document.querySelector('#login-error');
const sidebar=document.querySelector('#sidebar');
const mobileBtn=document.querySelector('#mobile-menu-btn');
const toastEl=document.querySelector('#toast');
let toastTimer=null;

function toast(msg){
 toastEl.textContent=msg;
 toastEl.classList.add('show');
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>toastEl.classList.remove('show'),2600);
}

mobileBtn.addEventListener('click',()=>sidebar.classList.toggle('open'));

const tabs=document.querySelectorAll('[data-tab]');
const panels=document.querySelectorAll('.admin-panel');
const pageTitle=document.querySelector('#page-title');
const tabTitles={
 overview:'Dashboard',
 orders:'Orders & Inbox',
 services:'Manage Services',
 reviews:'Client Reviews',
 socials:'Social Media Links',
 seo:'SEO & Ranking',
 settings:'WhatsApp & Support',
 security:'Security & Password'
};
tabs.forEach(btn=>btn.addEventListener('click',()=>{
 tabs.forEach(b=>b.classList.toggle('active',b===btn));
 panels.forEach(p=>p.hidden=p.id!=='tab-'+btn.dataset.tab);
 pageTitle.textContent=tabTitles[btn.dataset.tab]||'Dashboard';
 sidebar.classList.remove('open');
}));

let currentSettings={whatsapp:'923171872595'};
let allOrders=[];
let orderStatusFilter='all';
let orderSearchText='';

async function checkAuth(){
 const res=await fetch('/api/auth/status').then(r=>r.json()).catch(()=>({authenticated:false}));
 if(res&&res.authenticated){
  loginScreen.hidden=true;
  adminShell.hidden=false;
  loadAll();
 }else{
  adminShell.hidden=true;
  loginScreen.hidden=false;
 }
}

loginForm.addEventListener('submit',async e=>{
 e.preventDefault();
 loginError.textContent='';
 const password=document.querySelector('#login-password').value;
 const r=await fetch('/api/auth/login',{
  method:'POST',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify({password})
 });
 const data=await r.json().catch(()=>({}));
 if(r.ok&&data.ok){
  document.querySelector('#login-password').value='';
  checkAuth();
 }else{
  loginError.textContent=data.error||'Invalid password';
 }
});

document.querySelector('#logout-btn').addEventListener('click',async()=>{
 await fetch('/api/auth/logout',{method:'POST'});
 checkAuth();
});

async function loadAll(){
 const [inqRes,srvRes,setRes,revRes,socRes]=await Promise.all([
  fetch('/api/inquiries').then(r=>{if(r.status===401)checkAuth();return r.json();}),
  fetch('/api/services').then(r=>r.json()),
  fetch('/api/settings').then(r=>r.json()),
  fetch('/api/reviews').then(r=>r.json()),
  fetch('/api/socials').then(r=>r.json())
 ]);
 if(setRes&&setRes.settings){
  currentSettings=setRes.settings;
  document.querySelector('#set-wa').value=currentSettings.whatsapp||'';
  document.querySelector('#set-phone').value=currentSettings.phone||'';
  document.querySelector('#set-email').value=currentSettings.email||'';
  document.querySelector('#set-chat-title').value=currentSettings.chatTitle||'';
  document.querySelector('#set-chat-sub').value=currentSettings.chatSubtitle||'';
  document.querySelector('#set-chat-greet').value=currentSettings.chatGreeting||'';
  document.querySelector('#seo-banner').value=currentSettings.bannerText||'CLARITY RESEARCH HUB — Research guidance · Data analysis · Academic communication';
  document.querySelector('#seo-title').value=currentSettings.seoTitle||'Clarity Research Hub | Research Guidance, SPSS Data Analysis & Academic Editing';
  document.querySelector('#seo-desc').value=currentSettings.seoDescription||'Get expert research guidance, SPSS, Stata, Python, EViews & R Studio data analysis, thesis editing, research proposal support, and presentation design.';
  document.querySelector('#seo-keywords').value=currentSettings.seoKeywords||'research guidance, thesis support, dissertation help, SPSS data analysis, Stata analysis, Python data analysis, EViews analysis, R Studio analysis, academic editing, research proposal support';
  document.querySelector('#seo-ga').value=currentSettings.gaMeasurementId||'';
  updateSeoCounters();
 }
 if(inqRes&&Array.isArray(inqRes.inquiries)){
  allOrders=inqRes.inquiries;
  const newCount=allOrders.filter(o=>(o.status||'new')==='new').length;
  document.querySelector('#stat-inquiries').textContent=allOrders.length;
  document.querySelector('#stat-new').textContent=newCount;
  document.querySelector('#nav-badge-orders').textContent=allOrders.length;
  renderAnalytics(allOrders);
  renderOrders(allOrders,document.querySelector('#recent-orders'),true);
  applyOrderFilters();
 }
 if(srvRes&&Array.isArray(srvRes.services)){
  document.querySelector('#stat-services').textContent=srvRes.services.length;
  document.querySelector('#nav-badge-services').textContent=srvRes.services.length;
  renderServices(srvRes.services);
 }
 if(revRes&&Array.isArray(revRes.reviews)){
  document.querySelector('#stat-reviews').textContent=revRes.reviews.length;
  document.querySelector('#nav-badge-reviews').textContent=revRes.reviews.length;
  renderReviews(revRes.reviews);
 }
 if(socRes&&Array.isArray(socRes.socials)){
  document.querySelector('#nav-badge-socials').textContent=socRes.socials.length;
  renderSocials(socRes.socials);
 }
}

function renderAnalytics(orders){
 const total=Math.max(1,orders.length);
 const statuses=['new','in-progress','completed','cancelled'];
 const statusBox=document.querySelector('#status-breakdown');
 statusBox.replaceChildren();
 statuses.forEach(st=>{
  const count=orders.filter(o=>(o.status||'new')===st).length;
  const pct=orders.length?Math.round((count/total)*100):0;
  const row=document.createElement('div');row.className='bar-row';
  row.innerHTML=`<div class="bar-label"><span>${st}</span><b>${count} (${pct}%)</b></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>`;
  statusBox.append(row);
 });

 const serviceBox=document.querySelector('#service-breakdown');
 serviceBox.replaceChildren();
 if(!orders.length){
  const p=document.createElement('p');p.style.fontSize='13px';p.textContent='Orders will appear here once students submit inquiries.';
  serviceBox.append(p);return;
 }
 const counts={};
 orders.forEach(o=>{const k=o.service||'Other';counts[k]=(counts[k]||0)+1;});
 Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,5).forEach(([name,count])=>{
  const pct=Math.round((count/total)*100);
  const row=document.createElement('div');row.className='bar-row';
  row.innerHTML=`<div class="bar-label"><span>${escapeHtml(name)}</span><b>${count}</b></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>`;
  serviceBox.append(row);
 });
}

document.querySelector('#order-search').addEventListener('input',e=>{
 orderSearchText=e.target.value.toLowerCase();
 applyOrderFilters();
});

document.querySelectorAll('[data-status]').forEach(btn=>btn.addEventListener('click',()=>{
 document.querySelectorAll('[data-status]').forEach(b=>b.classList.toggle('active',b===btn));
 orderStatusFilter=btn.dataset.status;
 applyOrderFilters();
}));

document.querySelector('#export-csv-btn').addEventListener('click',()=>{
 if(!allOrders.length){toast('No orders to export');return;}
 const cols=['id','status','name','email','service','deadline','details','note','createdAt'];
 const esc=v=>`"${String(v??'').replace(/"/g,'""')}"`;
 const csv=[cols.join(','),...allOrders.map(o=>cols.map(c=>esc(o[c])).join(','))].join('\r\n');
 const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
 const a=document.createElement('a');
 a.href=URL.createObjectURL(blob);
 a.download='clarity-orders-'+new Date().toISOString().slice(0,10)+'.csv';
 a.click();
 URL.revokeObjectURL(a.href);
 toast('Orders exported to CSV');
});

function applyOrderFilters(){
 const filtered=allOrders.filter(item=>{
  const st=item.status||'new';
  const matchesStatus=orderStatusFilter==='all'||st===orderStatusFilter;
  const hay=(`${item.id} ${item.name} ${item.email} ${item.service} ${item.details} ${item.note||''}`).toLowerCase();
  return matchesStatus&&hay.includes(orderSearchText);
 });
 renderOrders(filtered,document.querySelector('#orders-list'),false);
}

function renderOrders(list,container,compact){
 container.replaceChildren();
 const items=compact?list.slice(0,4):list;
 if(!items.length){
  const empty=document.createElement('div');
  empty.className='item-card';
  empty.textContent='No orders or inquiries match this filter.';
  container.append(empty);
  return;
 }
 items.forEach(item=>{
  const card=document.createElement('article');
  card.className='item-card';

  const top=document.createElement('div');
  top.className='item-top';
  const title=document.createElement('strong');
  title.textContent=`#${item.id} · ${item.service}`;
  const statusPill=document.createElement('span');
  const st=item.status||'new';
  statusPill.className=`status-pill status-${st}`;
  statusPill.textContent=st;
  top.append(title,statusPill);

  const meta=document.createElement('div');
  meta.className='item-meta';
  meta.innerHTML=`<span><b>Client:</b> ${escapeHtml(item.name)}</span><span><b>Email:</b> ${escapeHtml(item.email)}</span><span><b>Deadline:</b> ${escapeHtml(item.deadline)}</span>`;

  const details=document.createElement('p');
  details.style.margin='0';
  details.textContent=item.details;

  const noteRow=document.createElement('div');
  noteRow.className='note-row';
  const noteInput=document.createElement('input');
  noteInput.type='text';
  noteInput.placeholder='Add private admin note (price quoted, progress)...';
  noteInput.value=item.note||'';
  const noteBtn=document.createElement('button');
  noteBtn.type='button';
  noteBtn.className='btn-sm';
  noteBtn.textContent='Save Note';
  noteBtn.addEventListener('click',async()=>{
   const r=await fetch('/api/inquiries/'+encodeURIComponent(item.id),{
    method:'PATCH',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({note:noteInput.value.trim()})
   });
   if(r.ok){toast('Note saved');loadAll();}
  });
  noteRow.append(noteInput,noteBtn);

  const actions=document.createElement('div');
  actions.className='item-actions';

  const select=document.createElement('select');
  ['new','in-progress','completed','cancelled'].forEach(optVal=>{
   const o=document.createElement('option');
   o.value=optVal;o.textContent=optVal;
   if(optVal===st)o.selected=true;
   select.append(o);
  });
  select.addEventListener('change',async()=>{
   const r=await fetch('/api/inquiries/'+encodeURIComponent(item.id),{
    method:'PATCH',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({status:select.value})
   });
   if(r.ok){toast('Order status updated');loadAll();}
  });

  const waBtn=document.createElement('a');
  waBtn.className='btn-sm btn-wa';
  waBtn.target='_blank';
  waBtn.rel='noopener noreferrer';
  waBtn.textContent='Reply on WhatsApp';
  waBtn.href='https://wa.me/'+currentSettings.whatsapp+'?text='+encodeURIComponent(`Hello ${item.name}, thank you for your Clarity Research Hub inquiry (#${item.id}) for ${item.service}. Let's discuss your project!`);

  const mailBtn=document.createElement('a');
  mailBtn.className='btn-sm';
  mailBtn.textContent='Email Client';
  mailBtn.href=`mailto:${item.email}?subject=${encodeURIComponent('Re: Clarity Research Hub Inquiry #'+item.id)}`;

  actions.append(select,waBtn,mailBtn);
  if(item.attachment&&item.attachment.originalName){
   const dlBtn=document.createElement('a');
   dlBtn.className='btn-sm';
   dlBtn.style.borderColor='var(--gold)';
   dlBtn.style.color='var(--ink)';
   dlBtn.href=`/api/inquiries/${encodeURIComponent(item.id)}/attachment`;
   dlBtn.setAttribute('download',item.attachment.originalName);
   dlBtn.textContent=`📎 Download: ${item.attachment.originalName}`;
   actions.append(dlBtn);
  }

  const delBtn=document.createElement('button');
  delBtn.className='btn-sm btn-danger';
  delBtn.textContent='Delete';
  delBtn.addEventListener('click',async()=>{
   const r=await fetch('/api/inquiries/'+encodeURIComponent(item.id),{method:'DELETE'});
   if(r.ok){toast('Inquiry deleted');loadAll();}
  });

  actions.append(delBtn);
  card.append(top,meta,details,noteRow,actions);
  container.append(card);
 });
}

function renderServices(list){
 const container=document.querySelector('#services-list');
 container.replaceChildren();
 list.forEach(srv=>{
  const card=document.createElement('article');
  card.className='item-card';
  const top=document.createElement('div');
  top.className='item-top';
  const title=document.createElement('strong');
  title.textContent=srv.name;
  const cat=document.createElement('span');
  cat.className='pill';
  cat.style.color='var(--ink)';
  cat.style.borderColor='#d7ccd9';
  cat.textContent=srv.category;
  top.append(title,cat);

  const desc=document.createElement('p');
  desc.style.margin='0';
  desc.textContent=srv.description;

  const actions=document.createElement('div');
  actions.className='item-actions';
  const editBtn=document.createElement('button');
  editBtn.className='btn-sm';
  editBtn.textContent='Edit';
  editBtn.addEventListener('click',()=>{
   document.querySelector('#srv-id').value=srv.id;
   document.querySelector('#srv-name').value=srv.name;
   document.querySelector('#srv-category').value=srv.category;
   document.querySelector('#srv-desc').value=srv.description;
   document.querySelector('#service-form-title').textContent='Edit Service';
   document.querySelector('#srv-cancel').hidden=false;
   document.querySelector('#srv-name').focus();
  });

  const delBtn=document.createElement('button');
  delBtn.className='btn-sm btn-danger';
  delBtn.textContent='Delete';
  delBtn.addEventListener('click',async()=>{
   const r=await fetch('/api/services/'+encodeURIComponent(srv.id),{method:'DELETE'});
   if(r.ok){toast('Service removed');loadAll();}
  });

  actions.append(editBtn,delBtn);
  card.append(top,desc,actions);
  container.append(card);
 });
}

function renderReviews(list){
 const container=document.querySelector('#admin-reviews-list');
 container.replaceChildren();
 if(!list.length){
  const empty=document.createElement('div');
  empty.className='item-card';
  empty.textContent='No client reviews submitted yet.';
  container.append(empty);
  return;
 }
 list.forEach(rev=>{
  const card=document.createElement('article');
  card.className='item-card';
  const top=document.createElement('div');
  top.className='item-top';
  const title=document.createElement('strong');
  title.textContent=`${rev.name} · ${rev.service}`;
  const stars=document.createElement('span');
  stars.style.color='var(--gold)';
  stars.textContent='★'.repeat(rev.rating)+'☆'.repeat(5-rev.rating);
  top.append(title,stars);

  const body=document.createElement('p');
  body.style.margin='0';
  body.textContent=rev.text;

  const actions=document.createElement('div');
  actions.className='item-actions';
  const delBtn=document.createElement('button');
  delBtn.className='btn-sm btn-danger';
  delBtn.textContent='Delete Review';
  delBtn.addEventListener('click',async()=>{
   const r=await fetch('/api/reviews/'+encodeURIComponent(rev.id),{method:'DELETE'});
   if(r.ok){toast('Review deleted');loadAll();}
  });
  actions.append(delBtn);
  card.append(top,body,actions);
  container.append(card);
 });
}

function renderSocials(list){
 const container=document.querySelector('#socials-list');
 container.replaceChildren();
 if(!list.length){
  const empty=document.createElement('div');
  empty.className='item-card';
  empty.textContent='No social media links yet. Add one using the form.';
  container.append(empty);
  return;
 }
 list.forEach(s=>{
  const card=document.createElement('article');
  card.className='item-card';
  const top=document.createElement('div');
  top.className='item-top';
  const title=document.createElement('strong');
  title.textContent=`${s.label||s.platform} (${s.platform})`;
  top.append(title);

  const link=document.createElement('a');
  link.href=s.url;link.target='_blank';link.rel='noopener noreferrer';
  link.style.color='var(--gold)';link.style.fontSize='14px';link.style.wordBreak='break-all';
  link.textContent=s.url;

  const actions=document.createElement('div');
  actions.className='item-actions';
  const delBtn=document.createElement('button');
  delBtn.className='btn-sm btn-danger';
  delBtn.textContent='Delete';
  delBtn.addEventListener('click',async()=>{
   const r=await fetch('/api/socials/'+encodeURIComponent(s.id),{method:'DELETE'});
   if(r.ok){toast('Social link removed');loadAll();}
  });
  actions.append(delBtn);
  card.append(top,link,actions);
  container.append(card);
 });
}

function updateSeoCounters(){
 const t=document.querySelector('#seo-title').value.length;
 const d=document.querySelector('#seo-desc').value.length;
 document.querySelector('#cnt-title').textContent=`${t} / 70 recommended`;
 document.querySelector('#cnt-desc').textContent=`${d} / 160 recommended`;
}
document.querySelector('#seo-title').addEventListener('input',updateSeoCounters);
document.querySelector('#seo-desc').addEventListener('input',updateSeoCounters);

document.querySelector('#seo-form').addEventListener('submit',async e=>{
 e.preventDefault();
 const payload={
  bannerText:document.querySelector('#seo-banner').value.trim(),
  seoTitle:document.querySelector('#seo-title').value.trim(),
  seoDescription:document.querySelector('#seo-desc').value.trim(),
  seoKeywords:document.querySelector('#seo-keywords').value.trim(),
  gaMeasurementId:document.querySelector('#seo-ga').value.trim()
 };
 const r=await fetch('/api/settings',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 if(r.ok){toast('SEO & ranking settings saved');loadAll();}
 else toast('Failed to save SEO settings');
});

document.querySelector('#social-form').addEventListener('submit',async e=>{
 e.preventDefault();
 const payload={
  platform:document.querySelector('#soc-platform').value,
  label:document.querySelector('#soc-label').value.trim(),
  url:document.querySelector('#soc-url').value.trim()
 };
 const r=await fetch('/api/socials',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 if(r.ok){
  document.querySelector('#social-form').reset();
  toast('Social link added');
  loadAll();
 }else{
  toast('Failed to add social link');
 }
});

document.querySelector('#srv-cancel').addEventListener('click',resetServiceForm);
function resetServiceForm(){
 document.querySelector('#service-form').reset();
 document.querySelector('#srv-id').value='';
 document.querySelector('#service-form-title').textContent='Add New Service';
 document.querySelector('#srv-cancel').hidden=true;
}

document.querySelector('#service-form').addEventListener('submit',async e=>{
 e.preventDefault();
 const id=document.querySelector('#srv-id').value;
 const payload={
  name:document.querySelector('#srv-name').value.trim(),
  category:document.querySelector('#srv-category').value,
  description:document.querySelector('#srv-desc').value.trim()
 };
 const url=id?'/api/services/'+encodeURIComponent(id):'/api/services';
 const method=id?'PUT':'POST';
 const r=await fetch(url,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 if(r.ok){
  toast(id?'Service updated':'Service added');
  resetServiceForm();
  loadAll();
 }else{
  toast('Failed to save service');
 }
});

document.querySelector('#settings-form').addEventListener('submit',async e=>{
 e.preventDefault();
 const payload={
  whatsapp:document.querySelector('#set-wa').value.trim(),
  phone:document.querySelector('#set-phone').value.trim(),
  email:document.querySelector('#set-email').value.trim(),
  chatTitle:document.querySelector('#set-chat-title').value.trim(),
  chatSubtitle:document.querySelector('#set-chat-sub').value.trim(),
  chatGreeting:document.querySelector('#set-chat-greet').value.trim()
 };
 const r=await fetch('/api/settings',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 if(r.ok){toast('Support & WhatsApp settings saved');loadAll();}
 else toast('Failed to save settings');
});

document.querySelector('#password-form').addEventListener('submit',async e=>{
 e.preventDefault();
 const currentPassword=document.querySelector('#pwd-current').value;
 const newPassword=document.querySelector('#pwd-new').value;
 const confirm=document.querySelector('#pwd-confirm').value;
 if(newPassword!==confirm){
  toast('New passwords do not match');
  return;
 }
 const r=await fetch('/api/auth/password',{
  method:'POST',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify({currentPassword,newPassword})
 });
 const data=await r.json().catch(()=>({}));
 if(r.ok&&data.ok){
  document.querySelector('#password-form').reset();
  toast('Admin password updated');
 }else{
  toast(data.error||'Failed to update password');
 }
});

function escapeHtml(str){
 return String(str||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

checkAuth();
})();

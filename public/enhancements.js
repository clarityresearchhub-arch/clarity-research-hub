(()=>{'use strict';
const previewBar=document.querySelector('.preview');
if(previewBar&&!previewBar.querySelector('.preview-track')){const html=previewBar.innerHTML,track=document.createElement('div');track.className='preview-track';for(let i=0;i<4;i++){const item=document.createElement('div');item.className='preview-item';if(i>0)item.setAttribute('aria-hidden','true');item.innerHTML=html;track.append(item)}previewBar.replaceChildren(track)}
let contact='923171872595';
let greetingText='Hello! I can help you explore research guidance, data analysis, editing and presentations. What are you working on?';
const wa=(message)=>'https://wa.me/'+contact+'?text='+encodeURIComponent(message);
const dock=document.createElement('div');dock.className='help-dock';dock.innerHTML='<a class="whatsapp-float" target="_blank" rel="noopener noreferrer" aria-label="Contact Clarity Research Hub on WhatsApp">WhatsApp</a><button class="chat-launcher" aria-expanded="false" aria-controls="site-chat">✦ <span>Chat help</span></button>';document.body.append(dock);dock.querySelector('a').href=wa('Hello Clarity Research Hub, I would like to discuss a project.');
const panel=document.createElement('section');panel.id='site-chat';panel.className='chat-panel';panel.hidden=true;panel.setAttribute('aria-label','Website help chat');panel.innerHTML='<div class="chat-header"><div><b>Clarity Guide</b><span>Services & project support</span></div><button class="chat-close" aria-label="Close chat">×</button></div><div class="chat-disclosure">Instant guide · WhatsApp support available</div><div class="chat-messages" role="log" aria-live="polite" aria-relevant="additions"></div><div class="chat-chips"><button data-question="What services do you offer?">Services</button><button data-question="How much does it cost?">Pricing</button><button data-question="Which software do you use?">Analysis tools</button><button data-question="How do I start?">Get started</button></div><form class="chat-input"><label class="sr-only" for="chat-question">Your question</label><input id="chat-question" maxlength="500" placeholder="Ask about your project…" required autocomplete="off"><button type="submit" aria-label="Send question">Send</button></form><div class="chat-bottom"><button class="clear-chat">Clear chat</button><a target="_blank" rel="noopener noreferrer">Talk to a person on WhatsApp</a></div>';document.body.append(panel);panel.querySelector('.chat-bottom a').href=wa('Hello, I have a question about your research services.');
const log=panel.querySelector('.chat-messages'),input=panel.querySelector('input'),launch=dock.querySelector('button');
function message(text,type){const el=document.createElement('div');el.className='chat-bubble '+type;el.textContent=text;log.append(el);log.scrollTop=log.scrollHeight}
function greet(){message(greetingText,'assistant')}
fetch('/api/settings').then(r=>r.ok?r.json():null).then(data=>{
 if(!data||!data.settings)return;
 const s=data.settings;
 if(s.whatsapp){
  contact=s.whatsapp;
  dock.querySelector('a').href=wa('Hello Clarity Research Hub, I would like to discuss a project.');
  panel.querySelector('.chat-bottom a').href=wa('Hello, I have a question about your research services.');
  document.querySelectorAll('.wa-link').forEach(a=>a.href=wa('Hello Clarity Research Hub, I would like a consultation.'));
 }
 if(s.email)document.querySelectorAll('a[href^="mailto:"]').forEach(a=>{a.href='mailto:'+s.email;a.textContent=s.email;});
 if(s.phone)document.querySelectorAll('a[href^="tel:"]').forEach(a=>{a.href='tel:'+s.phone.replace(/\s+/g,'');a.textContent=s.phone;});
 if(s.chatTitle)panel.querySelector('.chat-header b').textContent=s.chatTitle;
 if(s.chatSubtitle)panel.querySelector('.chat-header span').textContent=s.chatSubtitle;
 if(s.chatGreeting){
  greetingText=s.chatGreeting;
  const firstBubble=log.querySelector('.chat-bubble.assistant');
  if(firstBubble&&log.children.length===1)firstBubble.textContent=greetingText;
 }
 if(s.bannerText&&previewBar){
  previewBar.querySelectorAll('.preview-item').forEach(el=>{el.textContent=s.bannerText;});
 }
 const isHome=/^\/($|index\.html$)/i.test(location.pathname);
 if(isHome){
  if(s.seoTitle)document.title=s.seoTitle;
  const desc=document.querySelector('meta[name="description"]');
  if(desc&&s.seoDescription)desc.setAttribute('content',s.seoDescription);
  const kw=document.querySelector('meta[name="keywords"]');
  if(kw&&s.seoKeywords)kw.setAttribute('content',s.seoKeywords);
 }
 if(s.gaMeasurementId&&/^G-[A-Z0-9]+$/i.test(s.gaMeasurementId)&&!document.querySelector('#crh-ga')){
  const sc=document.createElement('script');sc.id='crh-ga';sc.async=true;
  sc.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(s.gaMeasurementId);
  document.head.append(sc);
  window.dataLayer=window.dataLayer||[];
  function gtag(){window.dataLayer.push(arguments);}
  gtag('js',new Date());gtag('config',s.gaMeasurementId);
 }
}).catch(()=>{});
function openChat(){panel.hidden=false;launch.setAttribute('aria-expanded','true');input.focus()}
function closeChat(){panel.hidden=true;launch.setAttribute('aria-expanded','false');launch.focus()}
launch.addEventListener('click',()=>panel.hidden?openChat():closeChat());panel.querySelector('.chat-close').addEventListener('click',closeChat);panel.addEventListener('keydown',e=>{if(e.key==='Escape')closeChat()});document.querySelectorAll('.open-chat').forEach(b=>b.addEventListener('click',openChat));
function reply(q){const t=q.toLowerCase();if(/price|cost|quote|budget|rate|kitn|paisa/.test(t))return 'Quotes depend on your project scope, complexity, deadline and deliverables. Share your topic and requirements through Get a Quote or WhatsApp for a tailored estimate.';if(/software|spss|stata|python|eviews|excel|studio|tools/.test(t))return 'Our services cover SPSS, Stata, Python, EViews, Excel and R Studio. Mention your preferred tool, research question and the kind of dataset you have.';if(/deadline|urgent|time|deliver|kab/.test(t))return 'Share your preferred deadline with our team through the inquiry form or WhatsApp so we can confirm availability and delivery milestones.';if(/review|trust|portfolio|sample|proof/.test(t))return 'Open Our Work for sample deliverables and Reviews to read or share client feedback.';if(/plagiar|grade|guarantee|assignment|thesis|paper/.test(t))return 'Our support focuses on research guidance, methodological help and academic editing while preserving your authorship. Discuss your institution’s requirements with our team.';if(/start|contact|whatsapp|book|begin|shuru/.test(t))return 'Start with your topic, the service you need, objectives and preferred deadline. Submit the Get a Quote form or click Talk to a person on WhatsApp below.';if(/privacy|confiden|data|upload/.test(t))return 'For data analysis, describe your research question and dataset structure first. Once we review your brief, our team will share secure file-sharing instructions.';if(/service|help|editing|research|presentation|cv|sop/.test(t))return 'We offer research guidance, proposal support, data analysis, academic editing, CV/SOP review and presentation design. Visit Explore Expertise for full details.';return 'I can help with services, pricing process, software tools, deadlines and how to start. For a project-specific answer, click Talk to a person on WhatsApp below.'}
function ask(q){message(q,'user');message(reply(q),'assistant')}
panel.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const q=input.value.trim();if(q){ask(q);input.value=''}});panel.querySelectorAll('[data-question]').forEach(b=>b.addEventListener('click',()=>ask(b.dataset.question)));panel.querySelector('.clear-chat').addEventListener('click',()=>{log.replaceChildren();greet()});greet();
document.querySelectorAll('.wa-link').forEach(a=>a.href=wa('Hello Clarity Research Hub, I would like a consultation.'));
const inquiry=document.querySelector('#inquiry');if(inquiry){const a=document.createElement('a');a.className='button whatsapp-action';a.target='_blank';a.rel='noopener noreferrer';a.textContent='Continue on WhatsApp';a.href=wa('Hello, I would like to request a quote.');inquiry.append(a);document.querySelector('#quote-form').addEventListener('submit',()=>{const d=new FormData(document.querySelector('#quote-form'));a.href=wa('Hello Clarity Research Hub, here is my project brief:\nName: '+d.get('name')+'\nService: '+d.get('service')+'\nDeadline: '+d.get('deadline')+'\nDetails: '+d.get('details'))})}
const recommendations={research:['Research & proposal guidance','Start with your research question, objectives and methodology. Explore a clear roadmap for your study.','research'],data:['Data analysis & interpretation','Describe your dataset, objectives and preferred software. Discuss suitable analysis and reporting.','data'],editing:['Academic editing & document review','Bring your existing document for feedback on structure, clarity, consistency and referencing.','editing'],slides:['Presentation design','Turn your objectives, methods and findings into a clear visual narrative.','presentation']};
const recommendationIcons={
 research:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.25" stroke="currentColor" stroke-width="1.7"/><path d="m15.2 15.2 5.3 5.3M7.5 10.5h6M10.5 7.5v6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
 data:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20V4M4 20h16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="7" y="13" width="3" height="7" rx="1" fill="currentColor"/><rect x="12" y="9" width="3" height="11" rx="1" fill="currentColor"/><rect x="17" y="5" width="3" height="15" rx="1" fill="currentColor"/></svg>',
 editing:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" stroke="currentColor" stroke-width="1.7"/><path d="M14 3v6h6M8 12h8M8 16h5M8 19h8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
 presentation:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M8 21h8M12 17v4M7 9h10M7 12h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
 fallback:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v10M7 12h10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
};
const projectBuilder=document.querySelector('.project-builder'),projectChoices=Array.from(document.querySelectorAll('[data-recommend]')),recommendation=document.querySelector('#recommendation');
if(projectBuilder&&projectChoices.length&&recommendation){
 let currentIndex=0,slideTimer=null,visible=true,paused=false;
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');

 const stopTimer=()=>{if(slideTimer!==null){window.clearTimeout(slideTimer);slideTimer=null}};
 const showRecommendation=(index,fromUser=false)=>{
  stopTimer();
  currentIndex=(index+projectChoices.length)%projectChoices.length;
  const button=projectChoices[currentIndex],key=button.dataset.recommend,r=recommendations[key];
  if(!r)return;
  projectChoices.forEach((choice,i)=>{const selected=i===currentIndex;choice.classList.toggle('selected',selected);choice.setAttribute('aria-selected',String(selected));choice.tabIndex=selected?0:-1});
  recommendation.classList.remove('is-changing');void recommendation.offsetWidth;recommendation.replaceChildren();
  const icon=document.createElement('span');icon.className='recommend-icon';icon.setAttribute('aria-hidden','true');icon.innerHTML=recommendationIcons[r[2]]||recommendationIcons.fallback;
  const tag=document.createElement('p');tag.className='eyebrow';tag.textContent='YOUR SUGGESTED STARTING POINT';
  const h=document.createElement('h3');h.textContent=r[0];
  const p=document.createElement('p');p.textContent=r[1];
  const progress=document.createElement('div');progress.className='recommend-progress';progress.setAttribute('aria-hidden','true');progress.innerHTML='<span></span>';
  const actions=document.createElement('div');actions.className='recommend-actions';
  const a=document.createElement('a');a.className='button';a.href='services.html';a.textContent='Explore this expertise';
  const counter=document.createElement('span');counter.className='recommend-counter';counter.textContent=String(currentIndex+1).padStart(2,'0')+' / '+String(projectChoices.length).padStart(2,'0');
  actions.append(a,counter);recommendation.append(icon,tag,h,p,progress,actions);recommendation.classList.add('is-changing');
  startTimer();
 };
 const startTimer=()=>{stopTimer();if(!visible||paused||reducedMotion.matches)return;slideTimer=window.setTimeout(()=>showRecommendation(currentIndex+1,false),2000)};

 projectChoices.forEach((button,index)=>{
  button.setAttribute('role','tab');button.setAttribute('aria-selected','false');button.tabIndex=-1;button.setAttribute('aria-controls','recommendation');
  button.addEventListener('click',()=>showRecommendation(index,true));
  button.addEventListener('keydown',e=>{
   if(e.key==='ArrowDown'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowLeft'){
    e.preventDefault();const forward=e.key==='ArrowDown'||e.key==='ArrowRight';const next=forward?(index+1)%projectChoices.length:(index-1+projectChoices.length)%projectChoices.length;showRecommendation(next,true);projectChoices[next].focus();
   }
  });
 });
 if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;visible?(slideTimer===null&&startTimer()):stopTimer()},{threshold:.1});observer.observe(projectBuilder)}
 reducedMotion.addEventListener?.('change',()=>{if(reducedMotion.matches)stopTimer();else startTimer()});
 showRecommendation(0,false);
}
const avatarMap={'ayesha khan':'assets/avatar-ayesha.jpg','daniel okafor':'assets/avatar-daniel.jpg','sana tariq':'assets/avatar-sana.jpg'};
const makeAuthorRow=(nameText,serviceText)=>{
 const row=document.createElement('div');row.className='review-author';
 const avatarSrc=avatarMap[(nameText||'').toLowerCase()];
 if(avatarSrc){
  const img=document.createElement('img');img.className='review-avatar-img';img.src=avatarSrc;img.alt=nameText;img.width=44;img.height=44;row.append(img);
 }else{
  const av=document.createElement('span');av.className='review-avatar-badge';av.setAttribute('aria-hidden','true');av.textContent=(nameText||'C').trim().slice(0,1).toUpperCase();row.append(av);
 }
 const meta=document.createElement('div');meta.className='review-author-meta';
 const b=document.createElement('b');b.textContent=nameText;
 const sm=document.createElement('small');sm.textContent=serviceText;
 meta.append(b,sm);row.append(meta);return row;
};
const homeReviews=document.querySelector('#home-reviews');
if(homeReviews){
 const fallbackHomeReviews=[
  {name:'Ayesha Khan',service:'Data analysis',rating:5,text:'My MPhil survey dataset in SPSS was cleaned, analysed, and explained clearly so I could defend my thesis with confidence.'},
  {name:'Daniel Okafor',service:'Research guidance',rating:5,text:'Structured feedback helped me define a clear research gap and a realistic study methodology in just two sessions.'},
  {name:'Sana Tariq',service:'Academic editing',rating:5,text:'Excellent editing on my final thesis chapters—improved flow, tone, and APA 7th referencing while keeping my voice intact.'}
 ];
 const renderHomeReviews=(items)=>{
  homeReviews.replaceChildren();
  items.slice(0,3).forEach(r=>{
   const card=document.createElement('article');
   card.className='local-review';
   const badge=document.createElement('span');
   badge.className='pill';badge.textContent='Verified client';
   const stars=document.createElement('p');
   stars.className='review-stars';stars.textContent='★'.repeat(r.rating)+'☆'.repeat(5-r.rating)+' · '+r.rating+'/5';
   const content=document.createElement('p');
   content.textContent=r.text;
   card.append(badge,stars,content,makeAuthorRow(r.name,r.service));
   homeReviews.append(card);
  });
 };
 renderHomeReviews(fallbackHomeReviews);
 fetch('/api/reviews').then(r=>r.ok?r.json():null).then(data=>{if(data&&Array.isArray(data.reviews)&&data.reviews.length)renderHomeReviews(data.reviews);}).catch(()=>{});
}
const reviewList=document.querySelector('#review-list');if(reviewList){const key='clarity-review-previews-v1';let reviews=[];try{const value=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(value))reviews=value.filter(r=>r&&typeof r.text==='string'&&typeof r.service==='string'&&typeof r.name==='string'&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5).slice(0,30)}catch{}const search=document.querySelector('#review-search'),filter=document.querySelector('#review-filter'),sort=document.querySelector('#review-sort');function render(){const q=search.value.toLowerCase();const list=reviews.filter(r=>(filter.value==='all'||filter.value===r.service)&&(r.text+' '+r.service+' '+r.name).toLowerCase().includes(q)).sort((a,b)=>sort.value==='rating'?b.rating-a.rating:b.time-a.time);reviewList.replaceChildren();if(!list.length){const empty=document.createElement('div');empty.className='empty-reviews';empty.textContent=reviews.length?'No entries match these filters.':'No client reviews yet. Submit the feedback form below to add one.';reviewList.append(empty)}list.forEach(r=>{const card=document.createElement('article');card.className='local-review';const badge=document.createElement('span');badge.className='pill';badge.textContent=r.source==='server'?'Verified client':'Pending verification';const stars=document.createElement('p');stars.className='review-stars';stars.textContent='★'.repeat(r.rating)+'☆'.repeat(5-r.rating)+' · '+r.rating+'/5';const content=document.createElement('p');content.textContent=r.text;card.append(badge,stars,content,makeAuthorRow(r.name,r.service));reviewList.append(card)})}function save(){try{localStorage.setItem(key,JSON.stringify(reviews.filter(r=>r.source!=='server')));return true}catch{return false}}async function loadFromServer(){try{const resp=await fetch('/api/reviews');if(resp.ok){const data=await resp.json();if(data&&Array.isArray(data.reviews)){const localOnly=reviews.filter(r=>r.source!=='server');reviews=[...data.reviews,...localOnly];render();}}}catch{}}[search,filter,sort].forEach(e=>e.addEventListener(e===search?'input':'change',render));const feedback=document.querySelector('#feedback');feedback.addEventListener('submit',async()=>{const d=new FormData(feedback);const payload={name:String(d.get('name')).slice(0,100),service:String(d.get('service')),rating:Number(d.get('rating')),text:String(d.get('feedback')).slice(0,2000)};let serverSaved=false;try{const resp=await fetch('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});if(resp.ok){const data=await resp.json();if(data&&data.review){reviews.unshift(data.review);serverSaved=true;}}}catch{}if(!serverSaved){reviews.unshift({id:Date.now().toString()+Math.random().toString(16).slice(2),...payload,time:Date.now()});}reviews=reviews.slice(0,50);const saved=save();render();const note=document.querySelector('#detail-body .form-note');if(note)note.textContent=serverSaved?'Feedback saved on the server and added to the list below.':(saved?'Saved only on this device as an unverified demo entry.':'Preview created for this session.')});render();loadFromServer()}
const premiumCharts=document.querySelectorAll('.premium-mini-chart');
if(premiumCharts.length){
 if('IntersectionObserver'in window){
  const premiumChartObserver=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');premiumChartObserver.unobserve(entry.target)}})
  },{threshold:.35});
  premiumCharts.forEach(chart=>premiumChartObserver.observe(chart));
 }else{premiumCharts.forEach(chart=>chart.classList.add('is-visible'))}
}
const serviceExplorer=document.querySelector('#service-explorer');
if(serviceExplorer){
 const openBook=document.querySelector('#book-open');
 const closeBook=serviceExplorer.querySelector('.explorer-close');
 const list=serviceExplorer.querySelector('.explorer-list');
 const title=serviceExplorer.querySelector('#explorer-title');
 const category=serviceExplorer.querySelector('.explorer-category');
 const description=serviceExplorer.querySelector('.explorer-description');
 const bullets=serviceExplorer.querySelector('.explorer-bullets');
 const counter=serviceExplorer.querySelector('.explorer-counter');
 const prev=serviceExplorer.querySelector('.explorer-prev');
 const next=serviceExplorer.querySelector('.explorer-next');
 const discuss=serviceExplorer.querySelector('.explorer-discuss');
 const services=[
  {name:'Research Guidance',category:'RESEARCH SUPPORT',description:'Turn your initial idea into a focused research direction. Explore your question, objectives and suitable methodology.',bullets:['Refine your topic and research question','Discuss methodology and study design','Plan manageable next steps']},
  {name:'Data Analysis',category:'DATA & ANALYSIS',description:'Transform raw data into meaningful findings through appropriate methods, clear visuals and careful interpretation.',bullets:['Prepare and review your dataset','Apply suitable statistical methods','Explain results and next steps']},
  {name:'Academic Editing',category:'WRITING & PRESENTATION',description:'Improve clarity, flow and presentation while preserving your ideas, voice and academic requirements.',bullets:['Strengthen structure and readability','Review consistency and referencing','Improve language and formatting']},
  {name:'Research Proposal Support',category:'RESEARCH SUPPORT',description:'Build a focused proposal with a clear research gap, objectives, framework and practical roadmap.',bullets:['Define the research gap and objectives','Organise the proposal structure','Create a realistic study roadmap']},
  {name:'CV & SOP Review',category:'WRITING & PRESENTATION',description:'Shape a clear, relevant and confident professional story for applications and career opportunities.',bullets:['Improve structure and positioning','Clarify achievements and goals','Refine language and presentation']},
  {name:'Presentation Design',category:'WRITING & PRESENTATION',description:'Turn objectives, methods and findings into a polished visual narrative that communicates with clarity.',bullets:['Structure the presentation story','Design clear charts and slides','Support confident communication']}
 ];
 let current=0;
 services.forEach((service,index)=>{const button=document.createElement('button');button.type='button';button.textContent=service.name;button.addEventListener('click',()=>showService(index));list.append(button)});
 function showService(index){
  current=(index+services.length)%services.length;
  const service=services[current];
  category.textContent=service.category;title.textContent=service.name;description.textContent=service.description;
  bullets.replaceChildren();service.bullets.forEach(text=>{const li=document.createElement('li');li.textContent=text;bullets.append(li)});
  counter.textContent=(current+1)+' / '+services.length;
  prev.disabled=current===0;next.disabled=current===services.length-1;
  list.querySelectorAll('button').forEach((button,i)=>{button.classList.toggle('active',i===current);button.setAttribute('aria-current',i===current?'true':'false')});
 }
 function openExplorer(){showService(0);if(typeof serviceExplorer.showModal==='function')serviceExplorer.showModal();else serviceExplorer.setAttribute('open','');}
 openBook?.addEventListener('click',openExplorer);
 closeBook.addEventListener('click',()=>serviceExplorer.close());
 prev.addEventListener('click',()=>showService(current-1));
 next.addEventListener('click',()=>showService(current+1));
 discuss.addEventListener('click',()=>{const service=services[current].name;serviceExplorer.close();const select=document.querySelector('#service-select');if(select)select.value=service;document.querySelector('#contact')?.scrollIntoView({behavior:'smooth'})});
 serviceExplorer.addEventListener('click',event=>{if(event.target===serviceExplorer){const rect=serviceExplorer.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)serviceExplorer.close()}});
 showService(0);
}
const socialIcons={
 facebook:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9Z"/></svg>',
 instagram:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
 fiverr:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><text x="12" y="16" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="13">fi</text></svg>',
 freelancer:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 4 9.8 9.2l4.2.8L13.5 4Zm-4.9 5.5L3 8.2l4.3 4.1 1.3-2.8Zm6.2 1.2-4.6-.8-2.9 6.6 3.7-2.6 3.8-3.2ZM15 10l6-3.8-6.4 1.6.4 2.2Zm-1.2 1.6L10.3 15l.9 5 2.6-8.4Z"/></svg>',
 upwork:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><text x="12" y="16" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="11">Up</text></svg>',
 linkedin:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.5 8.5a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6ZM5 10h3v9.5H5V10Zm5.2 0h2.9v1.3h.1c.4-.8 1.4-1.6 2.9-1.6 3.1 0 3.7 2 3.7 4.7v5.1h-3v-4.5c0-1.1 0-2.5-1.5-2.5s-1.8 1.2-1.8 2.4v4.6h-3V10Z"/></svg>',
 youtube:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z"/></svg>',
 twitter:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.2 3h3l-6.6 7.5L22.3 21h-6.1l-4.8-6.2L5.9 21H2.9l7-8L2.5 3h6.2l4.3 5.7L18.2 3Zm-1.1 16.2h1.7L7.8 4.7H6l11.1 14.5Z"/></svg>',
 tiktok:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 3c.3 2.1 1.6 3.5 3.6 3.8v2.7a6.6 6.6 0 0 1-3.6-1.1v6.2a5.5 5.5 0 1 1-4.8-5.4v2.8a2.8 2.8 0 1 0 2 2.7V3h2.8Z"/></svg>',
 github:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.7.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z"/></svg>',
 other:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>'
};
const footerEl=document.querySelector('footer');
if(footerEl){
 const renderSocials=(items)=>{
  if(!items||!items.length)return;
  let wrap=footerEl.querySelector('.social-links');
  if(!wrap){wrap=document.createElement('div');wrap.className='social-links';const firstCol=footerEl.querySelector('div');if(firstCol)firstCol.append(wrap);else footerEl.append(wrap);}
  wrap.replaceChildren();
  items.forEach(s=>{
   const a=document.createElement('a');
   a.className='social-link';
   a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';
   a.setAttribute('aria-label',s.label||s.platform);
   a.title=s.label||s.platform;
   a.innerHTML=socialIcons[s.platform]||socialIcons.other;
   wrap.append(a);
  });
 };
 fetch('/api/socials').then(r=>r.ok?r.json():null).then(data=>{if(data&&Array.isArray(data.socials))renderSocials(data.socials);}).catch(()=>{});
}
const spotlightPlot=document.querySelector('.analysis-card .plot svg');
if(spotlightPlot){
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const W=440,H=130,N=28;
 let goldPts=[],lavPts=[],t=0;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 let gVal=86,lVal=98;
 for(let i=0;i<N;i++){
  gVal=clamp(gVal+(Math.sin(i*.65)*12+(Math.random()-.47)*16),20,112);
  lVal=clamp(lVal+(Math.cos(i*.55)*10+(Math.random()-.48)*14),32,118);
  goldPts.push(gVal);lavPts.push(lVal);
 }
 spotlightPlot.innerHTML=`<defs><linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0b865" stop-opacity=".28"/><stop offset="100%" stop-color="#e0b865" stop-opacity="0"/></linearGradient></defs><path class="spot-area" fill="url(#goldArea)"/><line class="spot-guide" x1="0" x2="${W}" stroke="#e0b865" stroke-width="1" stroke-dasharray="4 4" opacity=".45"/><path class="spot-lav" fill="none" stroke="#9e82ba" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path class="spot-gold" fill="none" stroke="#e0b865" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/><circle class="spot-dot" r="4.5" fill="#fff2b2" stroke="#e0b865" stroke-width="2"/>`;
 const areaEl=spotlightPlot.querySelector('.spot-area');
 const guideEl=spotlightPlot.querySelector('.spot-guide');
 const lavEl=spotlightPlot.querySelector('.spot-lav');
 const goldEl=spotlightPlot.querySelector('.spot-gold');
 const dotEl=spotlightPlot.querySelector('.spot-dot');
 const toPath=(pts,offsetPx=0)=>{
  const step=W/(N-2);
  return pts.map((y,i)=>`${i===0?'M':'L'}${(i*step-offsetPx).toFixed(1)} ${y.toFixed(1)}`).join(' ');
 };
 const draw=(offsetPx=0)=>{
  const gPath=toPath(goldPts,offsetPx);
  const lPath=toPath(lavPts,offsetPx);
  const step=W/(N-2);
  const lastX=(N-1)*step-offsetPx;
  const lastY=goldPts[goldPts.length-1];
  goldEl.setAttribute('d',gPath);
  lavEl.setAttribute('d',lPath);
  areaEl.setAttribute('d',`${gPath} L${lastX.toFixed(1)} ${H} L0 ${H} Z`);
  guideEl.setAttribute('y1',lastY.toFixed(1));
  guideEl.setAttribute('y2',lastY.toFixed(1));
  const tipX=Math.min(W-6,lastX);
  dotEl.setAttribute('cx',tipX.toFixed(1));
  dotEl.setAttribute('cy',lastY.toFixed(1));
 };
 draw(0);
 if(!reduced.matches){
  const step=W/(N-2);
  let last=0,progress=0;
  const tick=(now)=>{
   if(!last)last=now;
   const dt=Math.min(now-last,50);last=now;
   if(!document.hidden){
    progress+=dt*0.022;
    if(progress>=step){
     progress-=step;
     t+=1;
     goldPts.shift();
     lavPts.shift();
     const prevG=goldPts[goldPts.length-1];
     const prevL=lavPts[lavPts.length-1];
     const nextG=clamp(prevG+Math.sin(t*.7)*11+(Math.random()-.5)*22,18,112);
     const nextL=clamp(prevL+Math.cos(t*.55)*9+(Math.random()-.5)*18,28,118);
     goldPts.push(nextG);
     lavPts.push(nextL);
    }
    draw(progress);
   }
   requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
 }
}
const revealTargets=document.querySelectorAll('.service,.work-tile,.process article,.portfolio-card,.catalog-row');
if(revealTargets.length&&'IntersectionObserver'in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 const revealObs=new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-shown');revealObs.unobserve(e.target);}});
 },{threshold:.12});
 revealTargets.forEach(el=>{el.classList.add('reveal-ready');revealObs.observe(el);});
}
})();

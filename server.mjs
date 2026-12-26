import http from 'node:http';
import {mkdir,readFile,stat,writeFile} from 'node:fs/promises';
import {randomBytes,randomUUID,scryptSync,timingSafeEqual} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.resolve(fileURLToPath(new URL('./public/',import.meta.url)));
const dataDir=process.env.DATA_DIR?path.resolve(process.env.DATA_DIR):path.resolve(fileURLToPath(new URL('./data/',import.meta.url)));
const uploadsDir=path.join(dataDir,'uploads');
const inquiriesFile=path.join(dataDir,'inquiries.json');
const reviewsFile=path.join(dataDir,'reviews.json');
const servicesFile=path.join(dataDir,'services.json');
const settingsFile=path.join(dataDir,'settings.json');
const socialsFile=path.join(dataDir,'socials.json');
const adminFile=path.join(dataDir,'admin.json');

const sessions=new Map();
const SESSION_TTL_MS=1000*60*60*12;

const defaultServices=[
 {id:'srv-research-guidance',category:'research',name:'Research Guidance',icon:'◎',description:'Refine your research question, strengthen your methodology and build a clear direction for your study.'},
 {id:'srv-data-analysis',category:'data',name:'Data Analysis',icon:'▥',description:'Turn raw data into meaningful findings with statistical methods and clear visual reporting.'},
 {id:'srv-academic-editing',category:'writing',name:'Academic Editing',icon:'▤',description:'Improve clarity, flow, referencing and presentation while preserving your ideas and voice.'},
 {id:'srv-proposal-support',category:'research',name:'Research Proposal Support',icon:'◇',description:'Develop a focused structure, identify your research gap and clarify your proposed approach.'},
 {id:'srv-cv-sop',category:'writing',name:'CV & SOP Review',icon:'✧',description:'Communicate your experience, purpose and ambitions with a polished professional narrative.'},
 {id:'srv-presentation',category:'writing',name:'Presentation Design',icon:'▣',description:'Shape complex ideas into compelling, well-structured slides for academic and professional audiences.'}
];

const defaultSettings={
 whatsapp:'923171872595',
 phone:'+92 317 1872595',
 email:'zenithdataworks@gmail.com',
 chatTitle:'Clarity Guide',
 chatSubtitle:'Services & project support',
 chatGreeting:'Hello! I can help you explore research guidance, data analysis, editing and presentations. What are you working on?',
 bannerText:'CLARITY RESEARCH HUB — Research guidance · Data analysis · Academic communication',
 seoTitle:'Clarity Research Hub | Research Guidance, SPSS Data Analysis & Academic Editing',
 seoDescription:'Get expert research guidance, SPSS, Stata, Python, EViews & R Studio data analysis, thesis editing, research proposal support, and presentation design.',
 seoKeywords:'research guidance, thesis support, dissertation help, SPSS data analysis, Stata analysis, Python data analysis, EViews analysis, R Studio analysis, academic editing, research proposal support',
 gaMeasurementId:''
};

const defaultReviews=[
 {id:'rev-1',name:'Ayesha Khan',service:'Data analysis',rating:5,text:'My MPhil survey dataset in SPSS was completely messy. Clarity Research Hub cleaned the variables, ran the regression and mediation tests, and explained every output table clearly so I could defend my thesis with confidence.',time:Date.now()-86400000*14,source:'server'},
 {id:'rev-2',name:'Daniel Okafor',service:'Research guidance',rating:5,text:'I was stuck narrowing down my dissertation topic and methodology. Their structured feedback helped me define a clear research gap and a realistic study plan in just two sessions.',time:Date.now()-86400000*10,source:'server'},
 {id:'rev-3',name:'Sana Tariq',service:'Academic editing',rating:5,text:'Excellent editing on my final thesis chapters. They improved flow, academic tone, and APA 7th referencing while keeping my original voice intact.',time:Date.now()-86400000*6,source:'server'},
 {id:'rev-4',name:'Hamza Siddiqui',service:'Data analysis',rating:5,text:'Needed panel data analysis in EViews for my economics paper. The diagnostic tests, stationary checks, and interpretation notes were super clear and delivered ahead of my deadline.',time:Date.now()-86400000*4,source:'server'},
 {id:'rev-5',name:'Maria Fernandes',service:'Presentation design',rating:5,text:'Turned my 40-page research report into a sharp 14-slide viva defense deck with clean charts and clear speaker flow.',time:Date.now()-86400000*2,source:'server'},
 {id:'rev-6',name:'Usman Raza',service:'Research guidance',rating:4,text:'Very helpful proposal review and literature matrix guidance. Quick communication on WhatsApp whenever I had a question.',time:Date.now()-86400000,source:'server'}
];

const defaultSocials=[
 {id:'soc-fb',platform:'facebook',label:'Facebook',url:'https://facebook.com'},
 {id:'soc-ig',platform:'instagram',label:'Instagram',url:'https://instagram.com'},
 {id:'soc-fv',platform:'fiverr',label:'Fiverr',url:'https://fiverr.com'},
 {id:'soc-fl',platform:'freelancer',label:'Freelancer',url:'https://freelancer.com'},
 {id:'soc-li',platform:'linkedin',label:'LinkedIn',url:'https://linkedin.com'},
 {id:'soc-yt',platform:'youtube',label:'YouTube',url:'https://youtube.com'}
];

const mime={
 '.html':'text/html; charset=utf-8',
 '.css':'text/css; charset=utf-8',
 '.js':'text/javascript; charset=utf-8',
 '.json':'application/json; charset=utf-8',
 '.png':'image/png',
 '.jpg':'image/jpeg',
 '.jpeg':'image/jpeg',
 '.webp':'image/webp',
 '.svg':'image/svg+xml',
 '.xml':'application/xml; charset=utf-8',
 '.txt':'text/plain; charset=utf-8'
};

function hashPassword(password,salt=randomBytes(16).toString('hex')){
 const derived=scryptSync(password,salt,64).toString('hex');
 return `${salt}:${derived}`;
}

function verifyPassword(password,stored){
 if(typeof stored!=='string'||!stored.includes(':'))return false;
 const [salt,hash]=stored.split(':');
 const derived=scryptSync(password,salt,64);
 const expected=Buffer.from(hash,'hex');
 return derived.length===expected.length&&timingSafeEqual(derived,expected);
}

async function ensureAdmin(){
 await mkdir(dataDir,{recursive:true});
 try{
  const data=JSON.parse(await readFile(adminFile,'utf8'));
  if(data&&typeof data.passwordHash==='string')return data;
 }catch{}
 const initialPass=process.env.ADMIN_PASSWORD||'admin123';
 const adminData={passwordHash:hashPassword(initialPass),updatedAt:new Date().toISOString()};
 await writeFile(adminFile,JSON.stringify(adminData,null,2)+'\n','utf8');
 return adminData;
}

function parseCookies(req){
 const header=req.headers.cookie||'';
 const out={};
 header.split(';').forEach(part=>{
  const i=part.indexOf('=');
  if(i>0)out[part.slice(0,i).trim()]=decodeURIComponent(part.slice(i+1).trim());
 });
 return out;
}

function isAuthenticated(req){
 const token=parseCookies(req).crh_admin_session;
 if(!token)return false;
 const exp=sessions.get(token);
 if(!exp||Date.now()>exp){
  sessions.delete(token);
  return false;
 }
 return true;
}

async function ensureJson(filePath,fallback){
 await mkdir(dataDir,{recursive:true});
 try{await stat(filePath);}catch{await writeFile(filePath,JSON.stringify(fallback,null,2)+'\n','utf8');}
}

async function readJson(filePath,fallback){
 await ensureJson(filePath,fallback);
 try{return JSON.parse(await readFile(filePath,'utf8'));}catch{return fallback;}
}

async function writeJson(filePath,value){
 await ensureJson(filePath,value);
 await writeFile(filePath,JSON.stringify(value,null,2)+'\n','utf8');
}

function sendJson(res,status,payload,extraHeaders={}){
 res.writeHead(status,{
  'Content-Type':'application/json; charset=utf-8',
  'X-Content-Type-Options':'nosniff',
  'Cache-Control':'no-store',
  ...extraHeaders
 });
 res.end(JSON.stringify(payload));
}

async function readBody(req,maxBytes=65536){
 const chunks=[];
 let size=0;
 for await (const chunk of req){
  size+=chunk.length;
  if(size>maxBytes)throw new Error('PAYLOAD_TOO_LARGE');
  chunks.push(chunk);
 }
 return JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}');
}

function cleanText(value,maxLen){
 return typeof value==='string'?value.trim().slice(0,maxLen):'';
}

ensureAdmin().catch(()=>{});

http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  const pathname=decodeURIComponent(url.pathname);

  if(pathname==='/api/health'&&req.method==='GET'){
   return sendJson(res,200,{ok:true,status:'running'});
  }

  // Admin Auth API
  if(pathname==='/api/auth/status'&&req.method==='GET'){
   return sendJson(res,200,{ok:true,authenticated:isAuthenticated(req)});
  }

  if(pathname==='/api/auth/login'&&req.method==='POST'){
   const body=await readBody(req);
   const password=typeof body.password==='string'?body.password:'';
   const admin=await ensureAdmin();
   if(!verifyPassword(password,admin.passwordHash)){
    return sendJson(res,401,{ok:false,error:'Incorrect admin password.'});
   }
   const token=randomBytes(32).toString('hex');
   sessions.set(token,Date.now()+SESSION_TTL_MS);
   const isHttps=req.headers['x-forwarded-proto']==='https';
   return sendJson(res,200,{ok:true},{
    'Set-Cookie':`crh_admin_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_MS/1000}${isHttps?'; Secure':''}`
   });
  }

  if(pathname==='/api/auth/logout'&&req.method==='POST'){
   const token=parseCookies(req).crh_admin_session;
   if(token)sessions.delete(token);
   return sendJson(res,200,{ok:true},{
    'Set-Cookie':'crh_admin_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0'
   });
  }

  if(pathname==='/api/auth/password'&&req.method==='POST'){
   if(!isAuthenticated(req))return sendJson(res,401,{ok:false,error:'Unauthorized'});
   const body=await readBody(req);
   const currentPassword=typeof body.currentPassword==='string'?body.currentPassword:'';
   const newPassword=typeof body.newPassword==='string'?body.newPassword:'';
   const admin=await ensureAdmin();
   if(!verifyPassword(currentPassword,admin.passwordHash)){
    return sendJson(res,400,{ok:false,error:'Current password is incorrect.'});
   }
   if(newPassword.length<6){
    return sendJson(res,400,{ok:false,error:'New password must be at least 6 characters.'});
   }
   const updated={passwordHash:hashPassword(newPassword),updatedAt:new Date().toISOString()};
   await writeJson(adminFile,updated);
   return sendJson(res,200,{ok:true});
  }

  // Settings API
  if(pathname==='/api/settings'){
   if(req.method==='GET'){
    const settings=await readJson(settingsFile,defaultSettings);
    return sendJson(res,200,{ok:true,settings:{...defaultSettings,...settings}});
   }
   if(req.method==='PUT'){
    if(!isAuthenticated(req))return sendJson(res,401,{ok:false,error:'Unauthorized'});
    const body=await readBody(req);
    const current=await readJson(settingsFile,defaultSettings);
    const whatsappDigits=cleanText(body.whatsapp,24).replace(/[^\d]/g,'');
    const updated={
     whatsapp:whatsappDigits||current.whatsapp||defaultSettings.whatsapp,
     phone:cleanText(body.phone,40)||current.phone||defaultSettings.phone,
     email:cleanText(body.email,160)||current.email||defaultSettings.email,
     chatTitle:cleanText(body.chatTitle,60)||current.chatTitle||defaultSettings.chatTitle,
     chatSubtitle:cleanText(body.chatSubtitle,100)||current.chatSubtitle||defaultSettings.chatSubtitle,
     chatGreeting:cleanText(body.chatGreeting,400)||current.chatGreeting||defaultSettings.chatGreeting,
     bannerText:cleanText(body.bannerText,180)||current.bannerText||defaultSettings.bannerText,
     seoTitle:cleanText(body.seoTitle,120)||current.seoTitle||defaultSettings.seoTitle,
     seoDescription:cleanText(body.seoDescription,320)||current.seoDescription||defaultSettings.seoDescription,
     seoKeywords:cleanText(body.seoKeywords,400)||current.seoKeywords||defaultSettings.seoKeywords,
     gaMeasurementId:typeof body.gaMeasurementId==='string'?cleanText(body.gaMeasurementId,30):(current.gaMeasurementId||'')
    };
    await writeJson(settingsFile,updated);
    try{
     const indexPath=path.join(root,'index.html');
     let html=await readFile(indexPath,'utf8');
     const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
     html=html.replace(/<title>.*?<\/title>/is,`<title>${esc(updated.seoTitle)}</title>`);
     html=html.replace(/<meta name="description" content="[^"]*">/i,`<meta name="description" content="${esc(updated.seoDescription)}">`);
     await writeFile(indexPath,html,'utf8');
    }catch{}
    return sendJson(res,200,{ok:true,settings:updated});
   }
   return sendJson(res,405,{ok:false,error:'Method not allowed'});
  }

  // Services API
  if(pathname==='/api/services'){
   if(req.method==='GET'){
    const list=await readJson(servicesFile,defaultServices);
    return sendJson(res,200,{ok:true,services:Array.isArray(list)?list:defaultServices});
   }
   if(req.method==='POST'){
    if(!isAuthenticated(req))return sendJson(res,401,{ok:false,error:'Unauthorized'});
    const body=await readBody(req);
    const name=cleanText(body.name,80);
    const category=cleanText(body.category,30);
    const description=cleanText(body.description,400);
    const icon=cleanText(body.icon,8)||'✧';
    if(!name||!['research','data','writing'].includes(category)||!description){
     return sendJson(res,400,{ok:false,error:'Name, valid category (research/data/writing), and description are required.'});
    }
    const list=await readJson(servicesFile,defaultServices);
    const service={id:'srv-'+randomUUID().slice(0,8),category,name,icon,description};
    list.push(service);
    await writeJson(servicesFile,list);
    return sendJson(res,201,{ok:true,service});
   }
   return sendJson(res,405,{ok:false,error:'Method not allowed'});
  }

  if(pathname.startsWith('/api/services/')){
   if(!isAuthenticated(req))return sendJson(res,401,{ok:false,error:'Unauthorized'});
   const id=pathname.slice('/api/services/'.length);
   if(!id)return sendJson(res,400,{ok:false,error:'Missing service id'});
   const list=await readJson(servicesFile,defaultServices);
   const idx=list.findIndex(s=>s.id===id);
   if(idx===-1)return sendJson(res,404,{ok:false,error:'Service not found'});
   if(req.method==='PUT'){
    const body=await readBody(req);
    const name=cleanText(body.name,80)||list[idx].name;
    const category=['research','data','writing'].includes(body.category)?body.category:list[idx].category;
    const description=cleanText(body.description,400)||list[idx].description;
    const icon=cleanText(body.icon,8)||list[idx].icon;
    list[idx]={...list[idx],name,category,description,icon};
    await writeJson(servicesFile,list);
    return sendJson(res,200,{ok:true,service:list[idx]});
   }
   if(req.method==='DELETE'){
    const next=list.filter(s=>s.id!==id);
    await writeJson(servicesFile,next);
    return sendJson(res,200,{ok:true,deleted:true});
   }
   return sendJson(res,405,{ok:false,error:'Method not allowed'});
  }

  // Inquiries / Orders API
  if(pathname==='/api/inquiries'){
   if(req.method==='GET'){
    if(!isAuthenticated(req))return sendJson(res,401,{ok:false,error:'Unauthorized'});
    const list=await readJson(inquiriesFile,[]);
    return sendJson(res,200,{ok:true,count:list.length,inquiries:list});
   }
   if(req.method==='POST'){
    const body=await readBody(req,8*1024*1024);
    const name=cleanText(body.name,100);
    const email=cleanText(body.email,160);
    const service=cleanText(body.service,100);
    const deadline=cleanText(body.deadline,40);
    const details=cleanText(body.details,3000);
    if(!name||!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!service||!deadline||!details){
     return sendJson(res,400,{ok:false,error:'Please fill in all required fields with a valid email.'});
    }
    const id=randomUUID().slice(0,8).toUpperCase();
    let attachment=null;
    if(body.attachment&&typeof body.attachment==='object'&&typeof body.attachment.dataBase64==='string'){
     const origName=cleanText(body.attachment.name,120).replace(/[^a-zA-Z0-9._-]/g,'_')||'document';
     const buf=Buffer.from(body.attachment.dataBase64,'base64');
     if(buf.length>0&&buf.length<=5*1024*1024){
      await mkdir(uploadsDir,{recursive:true});
      const storedName=`${id}-${origName}`;
      await writeFile(path.join(uploadsDir,storedName),buf);
      attachment={
       storedName,
       originalName:cleanText(body.attachment.name,120)||origName,
       mime:cleanText(body.attachment.type,100)||'application/octet-stream',
       size:buf.length
      };
     }
    }
    const inquiry={
     id,name,email,service,deadline,details,
     attachment,
     status:'new',
     createdAt:new Date().toISOString()
    };
    const list=await readJson(inquiriesFile,[]);
    list.unshift(inquiry);
    await writeJson(inquiriesFile,list.slice(0,500));
    return sendJson(res,201,{ok:true,inquiry});
   }
   return sendJson(res,405,{ok:false,error:'Method not allowed'});
  }

  if(pathname.startsWith('/api/inquiries/')){
   if(!isAuthenticated(req))return sendJson(res,401,{ok:false,error:'Unauthorized'});
   const rest=pathname.slice('/api/inquiries/'.length);
   if(rest.endsWith('/attachment')&&req.method==='GET'){
    const id=rest.slice(0,-'/attachment'.length);
    const list=await readJson(inquiriesFile,[]);
    const item=list.find(x=>x.id===id);
    if(!item||!item.attachment||!item.attachment.storedName){
     return sendJson(res,404,{ok:false,error:'Attachment not found'});
    }
    const safePath=path.resolve(uploadsDir,path.basename(item.attachment.storedName));
    if(!safePath.startsWith(uploadsDir+path.sep))return sendJson(res,403,{ok:false,error:'Forbidden'});
    const bytes=await readFile(safePath);
    res.writeHead(200,{
     'Content-Type':item.attachment.mime||'application/octet-stream',
     'Content-Disposition':`attachment; filename="${item.attachment.originalName.replace(/"/g,'')}"`,
     'X-Content-Type-Options':'nosniff'
    });
    return res.end(bytes);
   }
   const id=rest;
   if(!id)return sendJson(res,400,{ok:false,error:'Missing inquiry id'});
   const list=await readJson(inquiriesFile,[]);
   const idx=list.findIndex(item=>item.id===id);
   if(idx===-1)return sendJson(res,404,{ok:false,error:'Inquiry not found'});
   if(req.method==='PATCH'){
    const body=await readBody(req);
    const allowed=['new','in-progress','completed','cancelled'];
    if(body.status&&allowed.includes(body.status))list[idx].status=body.status;
    if(typeof body.note==='string')list[idx].note=cleanText(body.note,500);
    await writeJson(inquiriesFile,list);
    return sendJson(res,200,{ok:true,inquiry:list[idx]});
   }
   if(req.method==='DELETE'){
    const next=list.filter(item=>item.id!==id);
    await writeJson(inquiriesFile,next);
    return sendJson(res,200,{ok:true,deleted:true});
   }
   return sendJson(res,405,{ok:false,error:'Method not allowed'});
  }

  // Social Media Links API
  if(pathname==='/api/socials'){
   if(req.method==='GET'){
    const list=await readJson(socialsFile,defaultSocials);
    return sendJson(res,200,{ok:true,socials:Array.isArray(list)?list:defaultSocials});
   }
   if(req.method==='POST'){
    if(!isAuthenticated(req))return sendJson(res,401,{ok:false,error:'Unauthorized'});
    const body=await readBody(req);
    const platform=cleanText(body.platform,30).toLowerCase();
    const label=cleanText(body.label,40)||platform;
    const rawUrl=cleanText(body.url,300);
    if(!platform||!rawUrl||!/^https?:\/\//i.test(rawUrl)){
     return sendJson(res,400,{ok:false,error:'Platform and a valid http/https URL are required.'});
    }
    const list=await readJson(socialsFile,defaultSocials);
    const item={id:'soc-'+randomUUID().slice(0,8),platform,label,url:rawUrl};
    list.push(item);
    await writeJson(socialsFile,list);
    return sendJson(res,201,{ok:true,social:item});
   }
   return sendJson(res,405,{ok:false,error:'Method not allowed'});
  }

  if(pathname.startsWith('/api/socials/')&&req.method==='DELETE'){
   if(!isAuthenticated(req))return sendJson(res,401,{ok:false,error:'Unauthorized'});
   const id=pathname.slice('/api/socials/'.length);
   if(!id)return sendJson(res,400,{ok:false,error:'Missing social id'});
   const list=await readJson(socialsFile,defaultSocials);
   const next=list.filter(s=>s.id!==id);
   await writeJson(socialsFile,next);
   return sendJson(res,200,{ok:true,deleted:next.length<list.length});
  }

  // Reviews API
  if(pathname==='/api/reviews'){
   if(req.method==='GET'){
    let list=await readJson(reviewsFile,defaultReviews);
    if(!Array.isArray(list)||!list.length){
     list=defaultReviews;
     await writeJson(reviewsFile,list);
    }
    return sendJson(res,200,{ok:true,reviews:list});
   }
   if(req.method==='POST'){
    const body=await readBody(req);
    const name=cleanText(body.name,100);
    const service=cleanText(body.service,100);
    const rating=Number(body.rating);
    const text=cleanText(body.text,2000);
    if(!name||!service||!Number.isInteger(rating)||rating<1||rating>5||!text){
     return sendJson(res,400,{ok:false,error:'Please provide name, service, rating (1-5) and feedback.'});
    }
    const review={
     id:randomUUID(),
     name,service,rating,text,
     time:Date.now(),
     source:'server'
    };
    const list=await readJson(reviewsFile,[]);
    list.unshift(review);
    await writeJson(reviewsFile,list.slice(0,200));
    return sendJson(res,201,{ok:true,review});
   }
   return sendJson(res,405,{ok:false,error:'Method not allowed'});
  }

  if(pathname.startsWith('/api/reviews/')&&req.method==='DELETE'){
   if(!isAuthenticated(req))return sendJson(res,401,{ok:false,error:'Unauthorized'});
   const id=pathname.slice('/api/reviews/'.length);
   if(!id)return sendJson(res,400,{ok:false,error:'Missing review id'});
   const list=await readJson(reviewsFile,[]);
   const next=list.filter(item=>item.id!==id);
   await writeJson(reviewsFile,next);
   return sendJson(res,200,{ok:true,deleted:next.length<list.length});
  }

  if(!['GET','HEAD'].includes(req.method)){
   res.writeHead(405);
   return res.end('Method not allowed');
  }

  const targetPath=pathname.endsWith('/')?pathname+'index.html':pathname;
  const file=path.resolve(root,'.'+targetPath);
  if(!file.startsWith(root+path.sep)){
   res.writeHead(403);
   return res.end('Forbidden');
  }
  if(!(await stat(file)).isFile())throw Error();
  const bytes=await readFile(file);
  const headers={
   'Content-Type':mime[path.extname(file)]||'application/octet-stream',
   'X-Content-Type-Options':'nosniff',
   'X-Frame-Options':'SAMEORIGIN',
   'Referrer-Policy':'strict-origin-when-cross-origin'
  };
  if(pathname==='/admin.html')headers['X-Robots-Tag']='noindex, nofollow';
  res.writeHead(200,headers);
  res.end(req.method==='HEAD'?undefined:bytes);
 }catch(err){
  if(err&&err.message==='PAYLOAD_TOO_LARGE')return sendJson(res,413,{ok:false,error:'Request too large'});
  if(err instanceof SyntaxError)return sendJson(res,400,{ok:false,error:'Invalid JSON body'});
  res.writeHead(404);
  res.end('Not found');
 }
}).listen(Number(process.env.PORT||3000),process.env.HOST||'0.0.0.0',()=>console.log('Website: http://localhost:'+(process.env.PORT||3000)));

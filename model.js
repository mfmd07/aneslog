export const techniques=['Genel','Spinal','Epidural','KSE','Rejyonel','Sedasyon'];
export const defaults={blocks:['Adduktor kanal (ACB)','İPACK','Femoral','Popliteal','İnterskalen','Supraklaviküler','İnfraklaviküler','Aksiller','TAP','ESP','PECS','PENG','Fasya iliaka','Quadratus lumborum','Serratus anterior'],drugs:['Bupivakain','Hiperbarik bupivakain','İzobarik bupivakain','Lidokain','Ropivakain','Prilokain','Fentanil','Morfin','Propofol','Midazolam','Ketamin','Deksmedetomidin'],branches:['Ortopedi','Genel cerrahi','Beyin cerrahisi','Kadın doğum','Üroloji','KBB','Göz','Çocuk cerrahisi','Plastik cerrahi','Göğüs cerrahisi','Kalp damar cerrahisi','Gastroenteroloji','Girişimsel radyoloji'],procedures:['Arter kateteri','SVK','Videolaringoskopi','Fiberoptik entübasyon','Periferik blok kateteri','Epidural kateter'],events:['Hipotansiyon','Zor entübasyon','Yetersiz blok','Genel anesteziye geçiş','Desatürasyon','PONV','Alerjik reaksiyon'],hospitals:['Gaziantep Şehir Hastanesi'],operations:[]};
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const clock=()=>new Date().toTimeString().slice(0,5);
export const id=()=>crypto.randomUUID();
export const fresh=()=>({schema:1,cases:[],templates:[],operationCatalog:[],hiddenOperations:[],workDraft:null,lists:structuredClone(defaults),settings:{theme:'system',identity:false,lockMinutes:3,hidden:[],quickDefault:false},lastBackup:null});
export function blank(){return {id:id(),date:today(),time:clock(),name:'',patientCode:'',age:'',ageUnit:'yıl',branch:'',service:'',doctor:'',hospital:'',room:'',operation:'',asa:'',urgency:'',shift:'',role:'',techniques:[],general:{airway:'',maintenance:'',difficult:false},neuraxial:{},blocks:[],sedation:'',procedures:[],events:[],destination:'',duration:'',weight:'',height:'',favorite:false,draft:false,note:'',learning:'',created:new Date().toISOString(),updated:''}}
export const block=name=>({id:id(),name,side:'',usg:false,catheter:false,result:'',meds:[{drug:'',concentration:'',volume:''}]});
export const norm=s=>String(s??'').toLocaleLowerCase('tr').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/ı/g,'i');
// Extract only allowlisted fields. OCR often omits the colon or separates it by a newline.
export function parseLabel(text,identity=false){
 const raw=String(text??'').slice(0,24000).normalize('NFC').replace(/\r\n?/g,'\n').replace(/^[ \t]*[—–>©•*|]+[ \t]*/gm,'');
 const folded=raw.replace(/[İIı]/g,'i').replace(/[Şş]/g,'s').replace(/[Ğğ]/g,'g').replace(/[Üü]/g,'u').replace(/[Öö]/g,'o').replace(/[Çç]/g,'c').toLowerCase();
 // Allowed labels and explicit boundaries for fields we must never collect.
 const pattern='hasta(?:[ \\t]*(?:adi(?:[ \\t]*soyadi)?|ad[ \\t]*soyad))?|ad[ \\t]*soyad|serv[il1]s(?:[ \\t]*adi)?|klinik|[i1l][s5][l1i]e[mn][ \\t]*(?:n[o0](?:su)?|numarasi)|ya[s5]|doktor|hekim|yat[i1l]s|oda(?:[ \\t]*[/\\\\][ \\t]*yatak)?|yatak|t[ \\t]*\\.?[ \\t]*c[ \\t]*\\.?[ \\t]*(?:kimlik[ \\t]*)?(?:n[o0](?:su)?|numarasi)?|kimlik(?:[ \\t]*no)?|d[ \\t]*\\.?[ \\t]*tarih[i1l]?|dogum(?:[ \\t]*tarihi)?';
 const marker=new RegExp('(?:^|[\\n;]|[ \\t]+)([ \\t]*(?:'+pattern+'))(?=[ \\t:：;=|.\\-\\n]|$)[ \\t]*(?:[:：;=|]+[ \\t]*)?','gm');
 const matches=[...folded.matchAll(marker)].filter(x=>{const k=x[1].trim();const lineStart=x.index===0||folded[x.index]==='\n'||folded[x.index]===';'||/^[ \t]*$/.test(folded.slice(folded.lastIndexOf('\n',x.index-1)+1,x.index));return lineStart||/[:：;=|]/.test(x[0])||/^ya[s5]$/.test(k)||/^(?:t[ \t]*\.?[ \t]*c|kimlik|dogum|d[ \t]*\.?[ \t]*tarih)/.test(k);});
 const values={patientCode:[],age:[],name:[],service:[]};
 for(let i=0;i<matches.length;i++){
   const x=matches[i], k=x[1].trim(), end=x.index+x[0].length;
   const v=raw.slice(end,matches[i+1]?.index??raw.length).trim().replace(/^[:：;=|.\-]+\s*/,'').split('\n')[0].trim().replace(/^\([^:]{1,3}\s*:\s*/,'');
   if(!v)continue;
   if(/^[i1l][s5][l1i]e[mn]/.test(k)){
     // Only an explicitly labelled numeric value, never a substring of an 11-digit identity number.
     const n=v.match(/^([0-9]{8})(?![0-9])(?:\s*[.,;])?$/)?.[1];if(n)values.patientCode.push(n);
   }else if(/^ya[s5]$/.test(k)){
     const m=v.match(/^(\d{1,3})(?:\s*(gün|ay|yıl|yaş))?(?=\s|$|[.,;])/i);
     if(m){const u=norm(m[2]);const unit=u==='gun'?'gün':u==='ay'?'ay':'yıl';if(Number(m[1])<=(unit==='yıl'?125:999))values.age.push([m[1],unit].join('|'));}
   }else if(/^(hasta|ad[ \t]*soyad)/.test(k)){
     if(identity&&/^[\p{L} .’'\-]{2,100}$/u.test(v)&&v.split(/\s+/).length>=2&&!/\b(?:doktor|hekim|servis|klinik|tarih|barkod)\b/i.test(norm(v)))values.name.push(v);
   }else if(/^(serv|klinik)/.test(k)){
     if(k==='klinik'&&/yatis|barkod/.test(norm(v)))continue;
     if(v.length<=150&&/\p{L}/u.test(v)&&!/\d{11,}|\d{2}[./]\d{2}[./]\d{4}/.test(v)&&!/(?:kimlik|dogum|doktor|hekim|\bt\.?\s*c\.?\s*no)/i.test(norm(v)))values.service.push(v);
   }
 }
 const pick=k=>{const a=values[k];return new Set(a.map(norm)).size===1?a[0]:''};
 const service=pick('service'), [age='',ageUnit='yıl']=pick('age').split('|');
 return {patientCode:pick('patientCode'),age,ageUnit,branch:service.replace(/\s*serv[İIıi]s[İIıi].*$/i,'').trim(),service,name:pick('name')};
}
// A value-only crop is explicitly selected by the user. Never infer a number from the full label.
export function parseSelectedValue(text,field){
 const v=String(text??'').normalize('NFC').trim().replace(/^[ :;|]+|[ :;|]+$/g,'').replace(/\s+/g,' ');
 if(field==='patientCode'){const n=v.replace(/^[:;|., ]+|[:;|., ]+$/g,'');return /^[0-9]{8}$/.test(n)?n:'';}
 if(field==='age')return /^\d{1,3}$/.test(v)&&Number(v)<=125?v:'';
 if(field==='name')return /^[\p{L} .’'\-]{2,100}$/u.test(v)&&v.split(/\s+/).length>=2&&!/\b(?:doktor|hekim|servis|klinik|hasta|barkod|kimlik|tarih)\b/i.test(norm(v))?v:'';
 if(field==='service')return v.length<=150&&/\p{L}/u.test(v)&&!/\d{11,}|\d{2}[./]\d{2}[./]\d{4}/.test(v)&&!/(?:kimlik|dogum|doktor|hekim|\bt\.?\s*c\.?\s*no)/i.test(norm(v))?v:'';
 return '';
}
// Combine only non-conflicting field candidates from separate OCR passes.
export function mergeLabels(a,b){const same=(x,y)=>!x?y||'':!y?x:norm(x)===norm(y)?x:'';const age=same(a.age&&`${a.age}|${a.ageUnit}`,b.age&&`${b.age}|${b.ageUnit}`);const [n='',unit='yıl']=age.split('|');const service=same(a.service,b.service);return {patientCode:same(a.patientCode,b.patientCode),name:same(a.name,b.name),age:n,ageUnit:unit,service,branch:service.replace(/\s*serv[İIıi]s[İIıi].*$/i,'').trim()};}
export function matchLabelBranch(d,service){const k=norm(service);if(!k)return '';const aliases={'ortopedi':'Ortopedi','beyin ve sinir':'Beyin cerrahisi','norosirurji':'Beyin cerrahisi','kadin hastaliklari':'Kadın doğum','kadin dogum':'Kadın doğum','kulak burun bogaz':'KBB','goz hastaliklari':'Göz','kalp ve damar':'Kalp damar cerrahisi','plastik ve rekonstruktif':'Plastik cerrahi'};const found=Object.entries(aliases).find(([x])=>k.includes(x))?.[1];return found?canonicalBranch(d,found):branchNames(d).slice().sort((a,b)=>b.length-a.length).find(x=>k.includes(norm(x)))||''}
export function mg(m){if(m.concentration===''||m.volume==='')return null;const a=Number(String(m.concentration).replace(',','.')),b=Number(String(m.volume).replace(',','.'));return Number.isFinite(a)&&Number.isFinite(b)&&a>=0&&b>=0?Math.round(a*b*10000)/1000:null}
export function validData(d){if(d?.schema!==1||!Array.isArray(d.cases)||!Array.isArray(d.templates)||!d.lists||!d.settings)throw Error('Desteklenmeyen kayıt yapısı');for(const c of d.cases){if(typeof c.id!=='string'||!Array.isArray(c.techniques)||!Array.isArray(c.blocks)||!Array.isArray(c.procedures)||!Array.isArray(c.events)||typeof c.date!=='string')throw Error('Geçersiz vaka yapısı')}return d}

// Branch-specific operation catalog. Keep schema 1 and all previous records intact.
export const seedOperations={
 'Ortopedi':['Total diz protezi','Total kalça protezi','Diz artroskopisi','Omuz artroskopisi','Femur kırığı','Distal radius kırığı'],
 'Genel cerrahi':['Laparoskopik kolesistektomi','Apendektomi','İnguinal herni','Tiroidektomi','Kolektomi'],
 'Beyin cerrahisi':['Lomber disk cerrahisi','Kraniyotomi','Spinal füzyon'],
 'Kadın doğum':['Sezaryen','Histerektomi','Küretaj'],
 'Üroloji':['TUR-P','TUR-M','URS','Perkütan nefrolitotomi'],
 'KBB':['Septoplasti','Tonsillektomi','Timpanoplasti'],
 'Göz':['Katarakt','Vitrektomi'],
 'Çocuk cerrahisi':['İnguinal herni','Orşiopeksi','Apendektomi'],
 'Plastik cerrahi':['Debridman','Deri grefti'],
 'Göğüs cerrahisi':['VATS','Lobektomi'],
 'Kalp damar cerrahisi':['Koroner bypass','AV fistül'],
 'Gastroenteroloji':['Gastroskopi','Kolonoskopi','ERCP'],
 'Girişimsel radyoloji':['Anjiyografi','Embolizasyon']
};
export function uniqueNames(xs){const seen=new Set();return xs.map(x=>String(x??'').trim()).filter(x=>{const k=norm(x);if(!k||seen.has(k))return false;seen.add(k);return true})}
export function branchNames(d){return uniqueNames([...d.lists.branches,...d.cases.map(c=>c.branch),...(d.operationCatalog||[]).map(c=>c.branch)]);}
export function canonicalBranch(d,branch){const b=String(branch??'').trim();return branchNames(d).find(x=>norm(x)===norm(b))||b}
export function rememberOperation(d,branch,operation,unhide=true){branch=canonicalBranch(d,branch);operation=String(operation??'').trim();if(!branch||!operation)return '';d.operationCatalog??=[];d.hiddenOperations??=[];if(unhide)d.hiddenOperations=d.hiddenOperations.filter(k=>k!==operationKey(branch,operation));const known=operationsFor(d,branch).find(x=>norm(x)===norm(operation));const name=known||operation;if(!d.operationCatalog.some(x=>norm(x.branch)===norm(branch)&&norm(x.operation)===norm(name)))d.operationCatalog.push({branch,operation:name});return name}
export function operationKey(branch,operation){return JSON.stringify([norm(branch),norm(operation)])}
export function operationsFor(d,branch){if(!branch)return [];const k=norm(branch);const used=d.cases.filter(c=>!c.draft&&norm(c.branch)===k).map(c=>c.operation);const stored=(d.operationCatalog||[]).filter(x=>norm(x.branch)===k).map(x=>x.operation);const seeds=Object.entries(seedOperations).filter(([b])=>norm(b)===k).flatMap(([,ops])=>ops);const counts=new Map();for(const o of used)counts.set(norm(o),(counts.get(norm(o))||0)+1);return uniqueNames([...used,...stored,...seeds]).filter(o=>!(d.hiddenOperations||[]).includes(operationKey(branch,o))).sort((a,b)=>(counts.get(norm(b))||0)-(counts.get(norm(a))||0)||a.localeCompare(b,'tr'));}
export function hideOperation(d,b,o){d.hiddenOperations??=[];const k=operationKey(b,o);if(!d.hiddenOperations.includes(k))d.hiddenOperations.push(k)}
export function ageYears(c){if(c.age===''||c.age==null)return null;const n=Number(c.age);return Number.isFinite(n)&&n>=0?n/({'gün':365.25,'ay':12,'yıl':1}[c.ageUnit||'yıl']||1):null}
export function validAge(c){if(c.age===''||c.age==null)return true;const n=ageYears(c);return n!==null&&n<=125&&((!c.ageUnit||c.ageUnit==='yıl')||(['ay','gün'].includes(c.ageUnit)&&Number.isInteger(Number(c.age))))}
export function ageLabel(c){return ageYears(c)===null?'':`${c.age} ${c.ageUnit==='gün'?'günlük':c.ageUnit==='ay'?'aylık':'yaş'}`}
export function migrateCatalog(d){d.operationCatalog??=[];d.hiddenOperations??=[];d.workDraft??=null;const names=new Map(branchNames(d).map(b=>[norm(b),b]));const key=(b,o)=>JSON.stringify([norm(b),norm(o)]);const seen=new Set(d.operationCatalog.map(x=>key(x.branch,x.operation)));for(const c of d.cases){if(!c.branch?.trim()||!c.operation?.trim())continue;const k=key(c.branch,c.operation);if(!seen.has(k)){d.operationCatalog.push({branch:names.get(norm(c.branch))||c.branch,operation:c.operation.trim()});seen.add(k)}}return d}

// OCR-only helpers for the hospital label layout. No patient identifiers are logged.
export function labelRows(tsv){
 const groups=new Map();
 for(const line of String(tsv||'').split(/\r?\n/)){
  const a=line.split('\t');if(a[0]!=='5'||a.length<12)continue;
  const [x,y,w,h]=a.slice(6,10).map(Number),t=a.slice(11).join('\t').trim();
  if(!t||![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)continue;
  const k=a.slice(1,5).join('/');if(!groups.has(k))groups.set(k,[]);groups.get(k).push({x,y,w,h,t});
 }
 // Some sparse OCR passes place adjacent words in different line groups. Merge by vertical overlap.
 const rows=[];for(const g of [...groups.values()].sort((a,b)=>a[0].y-b[0].y)){
  const center=g.reduce((n,v)=>n+v.y+v.h/2,0)/g.length;
  const target=rows.find(r=>Math.abs(r.center-center)<Math.min(r.height,Math.max(...g.map(v=>v.h)))*.4);
  if(target)target.words.push(...g);else rows.push({center,height:Math.max(...g.map(v=>v.h)),words:g.slice()});
 }
 return rows.map(r=>{const words=r.words.sort((a,b)=>a.x-b.x);return {...r,words,text:words.map(v=>v.t).join(' ')};}).sort((a,b)=>a.center-b.center);
}
export function labelRegions(tsv){
 const rows=labelRows(tsv), out={};const n=r=>norm(r.text);
 const forbidden=r=>/\b(?:t\s*\.?\s*c\s*\.?\s*(?:no|kimlik)|kimlik|dogum|d\.?\s*tarih|oda|yatak)\b/.test(n(r))||/\d{11,}/.test(r.text);
 const doctor=rows.findIndex(r=>/\b(?:doktor|poktor|dokior|hekim)\b/.test(n(r)));
 const admission=rows.findIndex((r,i)=>i>doctor&&(/\b(?:yat[i1l]s|yas|yam)\b/.test(n(r))||/\d{2}[./]\d{2}[./]\d{4}/.test(r.text))&&!forbidden(r));
 const exact=rows.filter(r=>!forbidden(r)&&/\b[i1l][s5][l1i]e[mn]\s*(?:n[o0]|numarasi)\b/.test(n(r)));
 let codeRows=exact;
 if(!codeRows.length&&doctor>=0&&admission>doctor+1&&admission-doctor<=3)codeRows=rows.slice(doctor+1,admission).filter(r=>!forbidden(r));
 const candidates=codeRows.flatMap(r=>r.words.filter(w=>/^[:;|.,]*[0-9]{8}[:;|.,]*$/.test(w.t)));
 if(candidates.length===1)out.patientCode=candidates[0];
 const serviceRows=rows.filter(r=>!forbidden(r)&&/^.{0,8}\bserv[il1]s\b/.test(n(r)));
 if(serviceRows.length===1){const r=serviceRows[0];const i=r.words.findIndex(w=>/^serv[il1]s[:;]?$/i.test(norm(w.t)));if(i>=0){const tail=r.words.slice(i+1);const start=tail.findIndex(w=>/^[:;]\p{L}/u.test(w.t));const selected=start>=0?tail.slice(start):tail.filter(w=>!/^[:;|]+$/.test(w.t));if(selected.length){const x=selected[0].x,y=Math.min(...selected.map(w=>w.y)),right=Math.max(...selected.map(w=>w.x+w.w)),bottom=Math.max(...selected.map(w=>w.y+w.h));out.service={x,y,w:right-x,h:bottom-y};}}}
 return out;
}
export function agreedOCR(a,b,field){const x=parseSelectedValue(a,field),y=parseSelectedValue(b,field);return x&&y&&norm(x)===norm(y)?x:'';}

// Keep independent readouts as suggestions; do not repair, truncate or invent digits.
export function cropReadout(reads,field){
 const candidates=[];
 for(const raw of reads){
  const value=parseSelectedValue(raw,field);
  if(!value)continue;
  const match=candidates.find(c=>norm(c.value)===norm(value));
  if(match)match.votes++;else candidates.push({value,votes:1});
 }
 candidates.sort((a,b)=>b.votes-a.votes);
 // A single candidate or conflicting candidates require explicit user selection.
 const value=candidates.length===1&&candidates[0].votes>=2?candidates[0].value:'';
 return {value,candidates};
}

// Clinical log helpers: no suggested treatment or automatic dose transfer.
export function recordedMeds(meds){
 if(!Array.isArray(meds)||!meds.length)return null;
 const out=[];
 for(const m of meds){
  const drug=String(m?.drug??'').trim(), concentration=String(m?.concentration??'').trim().replace(',','.'),volume=String(m?.volume??'').trim().replace(',','.');
  if(!drug||!concentration||!volume||!Number.isFinite(Number(concentration))||!Number.isFinite(Number(volume))||Number(concentration)<=0||Number(volume)<=0||Number(concentration)>100)return null;
  out.push({drug,concentration,volume});
 }
 return out;
}
export function medKey(meds){return JSON.stringify(meds.map(m=>[norm(m.drug),Number(m.concentration),Number(m.volume)]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));}
export function blockHistory(d,name,excludeId){
 const results=[],seen=new Set();
 for(const c of d.cases.filter(c=>!c.draft&&c.id!==excludeId&&c.techniques.includes('Rejyonel')).slice().sort((a,b)=>`${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))){
  for(const b of c.blocks.filter(b=>norm(b.name)===norm(name))){
   const meds=recordedMeds(b.meds);if(!meds)continue;
   const k=medKey(meds);if(seen.has(k))continue;seen.add(k);results.push({meds,date:c.date,mix:b.mix?structuredClone(b.mix):null});if(results.length>=5)return results;
  }
 }
 return results;
}
export function blockPresets(d,name){return (Array.isArray(d.blockPresets)?d.blockPresets:[]).filter(p=>norm(p.blockName)===norm(name)&&(p.mix?mixture({...mixPreparation(p.mix),applied:1}).total!==null:recordedMeds(p.meds)));}
export function blockTotals(blocks){
 const totals=new Map();let incomplete=0;
 for(const b of blocks){if(b.mix&&!mixture(b.mix).valid){incomplete++;continue;}for(const m of (b.mix?mixture(b.mix).actual:b.meds)||[]){
  const hasAny=[m.drug,m.concentration,m.volume].some(v=>String(v??'').trim());
  if(!recordedMeds([m])){incomplete++;continue;}
  const k=norm(activeDrug(m.drug)),old=totals.get(k)||{drug:activeDrug(m.drug),mg:0};old.mg+=Number(String(m.concentration).replace(',','.'))*Number(String(m.volume).replace(',','.'))*10;totals.set(k,old);
 }
 }
 return {items:[...totals.values()].map(x=>({...x,mg:Math.round(x.mg*1000)/1000})),incomplete};
}

// Prepared mixture and administered fraction are distinct. No treatment recipe defaults.
export const localProducts=['Bupivakain','Aritmal (lidokain)','Lidokain','Ropivakain','Prilokain','Levobupivakain','Mepivakain'];
export function activeDrug(n){const k=norm(n);return /^(aritmal(?: \(lidokain\))?|lidokain)$/.test(k)?'Lidokain':/^(hiperbarik |izobarik )?bupivakain$/.test(k)?'Bupivakain':localProducts.find(x=>norm(x)===k)||String(n??'').trim()}
export const referenceLimits={Bupivakain:[2,175],Lidokain:[4.5,300],Ropivakain:[3,200],Prilokain:[6,400],Levobupivakain:[2,200],Mepivakain:[5,350]};
export const stockHint=n=>activeDrug(n)==='Bupivakain'?'0.5':activeDrug(n)==='Lidokain'?'2':'';
export const newMix=()=>({meds:[{drug:'',concentration:'',volume:''}],saline:'0',applied:''});
const num=v=>String(v??'').trim()!==''&&Number.isFinite(Number(String(v).replace(',','.')))?Number(String(v).replace(',','.')):null;
// Legacy applied is always the total across sides. Never double historical doses.
export function mixPreparation(m){return {meds:structuredClone(m.meds),saline:m.saline,applied:''};}
export function splitMix(m){return {...mixPreparation(m),allocation:'split',batch:'shared',right:'',left:''};}
export function mixHasData(m){return !!m&&(m.meds?.some(x=>[x.drug,x.concentration,x.volume].some(v=>String(v??'').trim()))||Number(m.saline)!==0||[m.applied,m.right,m.left].some(v=>String(v??'').trim()));}
export function mixture(m){
 const ingredients=recordedMeds(m?.meds),sf=num(m?.saline),split=m?.allocation==='split',separate=split&&m.batch==='separate';
 const fail=(total=null,recipeTotal=null,appliedTotal=null,reason='ingredients')=>({valid:false,total,recipeTotal,appliedTotal,actual:[],reason});
 if(!ingredients||sf===null||sf<0)return fail();
 const recipeTotal=ingredients.reduce((s,r)=>s+Number(r.volume),sf),total=recipeTotal*(separate?2:1);
 if(!Number.isFinite(total)||total<=0)return fail();
 let a=num(m?.applied);
 if(split){const right=num(m.right),left=num(m.left);if(right===null||left===null||right<=0||left<=0)return fail(total,recipeTotal,null,'sides');a=right+left;if(separate&&(right>recipeTotal||left>recipeTotal))return fail(total,recipeTotal,a,'per-side');}
 if(a===null||a<=0||a>total)return fail(total,recipeTotal,a,'volume');
 return {valid:true,total,recipeTotal,appliedTotal:a,actual:ingredients.map(r=>({drug:r.drug,concentration:r.concentration,volume:Number(r.volume)*a/recipeTotal}))};
}
export function syncMixture(b){if(b.mix)b.meds=mixture(b.mix).actual;return b;}
export function doseReferences(blocks,weight,age){const t=blockTotals(blocks),w=num(weight),adult=age!==null&&age>=18,known=t.items.map(x=>{const lim=referenceLimits[activeDrug(x.drug)],max=lim&&adult&&w>0?Math.min(lim[0]*w,lim[1]):null;return {...x,lim,max,fraction:max?x.mg/max:null}});return {...t,items:known,fraction:known.length&&known.every(x=>x.fraction!==null)&&!t.incomplete?known.reduce((s,x)=>s+x.fraction,0):null};}

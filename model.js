export const techniques=['Genel','Spinal','Epidural','KSE','Rejyonel','Sedasyon'];
export const defaults={blocks:['Adduktor kanal (ACB)','İPACK','Femoral','Popliteal','İnterskalen','Supraklaviküler','İnfraklaviküler','Aksiller','TAP','ESP','PECS','PENG','Fasya iliaka','Quadratus lumborum','Serratus anterior'],drugs:['Bupivakain','Hiperbarik bupivakain','İzobarik bupivakain','Lidokain','Ropivakain','Prilokain','Fentanil','Morfin','Propofol','Midazolam','Ketamin','Deksmedetomidin'],branches:['Ortopedi','Genel cerrahi','Beyin cerrahisi','Kadın doğum','Üroloji','KBB','Göz','Çocuk cerrahisi','Plastik cerrahi','Göğüs cerrahisi','Kalp damar cerrahisi','Gastroenteroloji','Girişimsel radyoloji'],procedures:['Arter kateteri','SVK','Videolaringoskopi','Fiberoptik entübasyon','Periferik blok kateteri','Epidural kateter','NG sonda','Üriner kateter','Derin trakeal aspirasyon','BIS monitorizasyonu','Çift lümenli tüp','İntraarteriyel basınç ölçümü','Subklavyen kateter','Anestezi öncesi muayene','LMA','Ameliyathane dışı endotrakeal entübasyon','Ameliyathane dışı nazal entübasyon','Endotrakeal tüp / trakeostomi kanül değişimi','Hasta kontrollü analjezi','İnvaziv kardiyak debi ölçümü','Noninvaziv kardiyak debi ölçümü'],events:['Hipotansiyon','Zor entübasyon','Yetersiz blok','Genel anesteziye geçiş','Desatürasyon','PONV','Alerjik reaksiyon'],hospitals:['Gaziantep Şehir Hastanesi'],operations:[]};
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const clock=()=>new Date().toTimeString().slice(0,5);
export const id=()=>crypto.randomUUID();
export const fresh=()=>({schema:1,cases:[],templates:[],operationCatalog:[],hiddenOperations:[],workDraft:null,lists:structuredClone(defaults),settings:{theme:'system',identity:false,lockMinutes:3,hidden:[],quickDefault:false,entryModeDefault:"basic",saveLabelPhotos:false,backupReminderDays:7},backupReminderSince:new Date().toISOString(),lastBackup:null});
export function blank(){return {id:id(),date:today(),time:clock(),name:'',patientCode:'',age:'',ageUnit:'yıl',branch:'',service:'',doctor:'',hospital:'',room:'',operation:'',asa:'',urgency:'',shift:'',role:'',techniques:[],general:{airway:'',maintenance:'',difficult:false},neuraxial:{},blocks:[],sedation:'',procedures:[],events:[],destination:'',duration:'',weight:'',height:'',favorite:false,draft:false,gilEntered:false,note:'',learning:'',created:new Date().toISOString(),updated:''}}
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
// Live Text can flatten all labelled fields into one line. Reintroduce only explicit label boundaries.
export function parseLiveLabel(text,identity=false){
 const source=String(text??'').slice(0,24000).normalize('NFC').replace(/\r\n?/g,'\n').replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g,'').replace(/^[ \t]*[:：=][ \t]*/gm,'');
 // Normal reading order, including separate label/value lines and explicit inline boundaries.
 const raw=source.replace(/[^\S\r\n]+(?=(?:hasta(?:[ \t]+(?:ad[ıiİI](?:[ \t]+soyad[ıiİI])?|ad[ \t]+soyad))?|ad[ \t]+soyad|serv[ıiİI]s(?:[ \t]+ad[ıiİI])?|[iİIı][şs]lem[ \t]*(?:no(?:su)?|numaras[ıiİI])|ya[şs]|doktor|hekim|yat[ıiİI][şs]|oda(?:[ \t]*\/[ \t]*yatak)?|t\.?[ \t]*c\.?[ \t]*(?:kimlik[ \t]*)?(?:no(?:su)?|numaras[ıiİI])?|d\.?[ \t]*tarih[ıiİI]|do[ğg]um[ \t]+tarih[ıiİI])[ \t]*[:：=])/giu,'\n').replace(/(İşlem|Islem|Işlem|işlem)[ \t]*\n[ \t]*(No|NO|no|Numarası)\b/g,'$1 $2');
 const primary=parseLabel(raw,identity);
 const fields=['patientCode','name','age','service'];
 // For a column-wise Live Text selection, map only a complete run of explicit labels to an equally long run of values. Never search for a free-floating ID.
 const labelKind=line=>{const k=norm(line).replace(/[.:：=]/g,'').replace(/\s+/g,' ').trim();if(/^(hasta(?: adi(?: soyadi)?| ad soyad)?|ad soyad|adi soyadi)$/.test(k))return 'name';if(/^servis(?: adi)?$/.test(k))return 'service';if(/^islem ?(?:no(?:su)?|numarasi)$/.test(k))return 'patientCode';if(/^yas$/.test(k))return 'age';if(/^(doktor|hekim|yatis|oda\s*\/\s*yatak|oda|yatak|t ?c ?(?:kimlik ?)?(?:no(?:su)?|numarasi)?|kimlik no|d ?tarihi|dogum tarihi)$/.test(k))return 'ignore';return '';};
 const lines=source.split('\n').map(x=>x.trim()).filter(Boolean), candidates=[];
 for(let i=0;i<lines.length;){let j=i;while(j<lines.length&&labelKind(lines[j]))j++;const n=j-i;if(n>=2){let end=j;while(end<lines.length&&!labelKind(lines[end])&& !/^(?:hasta|servis|doktor|hekim|islem ?no|yas|yatis|oda|t\.?\s*c\.?|d\.?\s*tarihi|dogum tarihi)\s*[:：=]/.test(norm(lines[end])))end++;if(end-j===n){const obj={};for(let k=0;k<n;k++){const f=labelKind(lines[i+k]),v=lines[j+k].replace(/^[:：=]+\s*/,'');if(f==='ignore'||(f==='name'&&!identity))continue;const val=parseSelectedValue(v,f);if(val)obj[f]=val;}candidates.push(obj);}i=Math.max(j,end);}else i=Math.max(i+1,j);}
 for(const f of fields){if(primary[f])continue;const vals=candidates.map(x=>x[f]).filter(Boolean);if(vals.length&&new Set(vals.map(norm)).size===1)primary[f]=vals[0];}
 // Accept explicit numeric labels without a colon, even if iOS put them on a single line. Reject ambiguous values and 11-digit identity numbers.
 if(!primary.patientCode){const matches=[...norm(source).matchAll(/(?:^|[\s;])islem\s*(?:no(?:su)?|numarasi)\s*[:：=]?\s*(\d{8})(?!\d)(?=$|[\s;,.])/g)].map(m=>m[1]);if(matches.length&&new Set(matches).size===1)primary.patientCode=matches[0];}
 if(!primary.age){const matches=[...norm(source).matchAll(/(?:^|[\s;])yas\s*[:：=]?\s*(\d{1,3})(?!\d)(?:[ \t]*(gun|ay|yil))?(?=$|[\s;,.])/g)].filter(m=>Number(m[1])<=(m[2]&&m[2]!=='yil'?999:125));if(matches.length&&new Set(matches.map(m=>m[1]+'|'+(m[2]||'yil'))).size===1){primary.age=matches[0][1];primary.ageUnit=matches[0][2]==='gun'?'gün':matches[0][2]==='ay'?'ay':'yıl';}}
 // Some Live Text selections flatten the label without punctuation; use explicit neighboring labels only.
 const bounded=(re,field)=>{const vals=[...source.matchAll(re)].map(m=>parseSelectedValue(m[1],field)).filter(Boolean);return vals.length&&new Set(vals.map(norm)).size===1?vals[0]:'';};
 if(identity&&!primary.name)primary.name=bounded(/(?:^|[\s;])(?:hasta(?:[ \t]+ad[ıiİI](?:[ \t]+soyad[ıiİI])?)?|ad[ \t]+soyad)\s*[:：=]?\s*([\p{L} .’'\-]{2,100}?)\s+(?=serv[ıiİI]s\b|doktor\b|hekim\b|[iİIı][şs]lem\s*no\b)/giu,'name');
 if(!primary.service)primary.service=bounded(/(?:^|[\s;])serv[ıiİI]s(?:[ \t]+ad[ıiİI])?\s*[:：=]?\s*([^\n;]{2,150}?)\s+(?=doktor\b|hekim\b|[iİIı][şs]lem\s*no\b)/giu,'service');
 primary.branch=primary.service.replace(/\s*serv[İIıi]s[İIıi].*$/i,'').trim();return primary;
}
// Explicit pasted values take priority; missing fields never erase reviewed values.
export function mergeLiveLabel(current,incoming,identity=false){
 const result={...current},changed=[],conflicts=[];for(const field of ['patientCode','name','age','service']){
   if(field==='name'&&!identity){result.name='';continue;}
   const value=incoming[field];if(!value)continue;
   const different=String(current[field]??'').trim()!==String(value).trim()||(field==='age'&&current.ageUnit!==incoming.ageUnit);
   if(different){changed.push(field);if(current[field])conflicts.push(field);}
   result[field]=value;if(field==='age')result.ageUnit=incoming.ageUnit||'yıl';
 }
 return {result,changed,conflicts};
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
// Full-frame JPEG, no masking. Bound archive growth while the vault is a single encrypted document.
export const PHOTO_MAX_BYTES=96*1024, PHOTO_BUDGET=20*1024*1024;
export function photoBytes(photo){if(typeof photo!=='string'||!/^data:image\/jpeg;base64,/.test(photo))return 0;const b=photo.slice(23);return Math.floor(b.length*3/4)-(b.endsWith('==')?2:b.endsWith('=')?1:0)}
export function validPhoto(photo){if(typeof photo!=='string'||photo.length>PHOTO_MAX_BYTES*4/3+32||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo))return false;const b=photo.slice(23);if(b.length%4||photoBytes(photo)>PHOTO_MAX_BYTES)return false;try{const v=atob(b);return v.length>=4&&v.charCodeAt(0)===255&&v.charCodeAt(1)===216&&v.charCodeAt(v.length-2)===255&&v.charCodeAt(v.length-1)===217}catch{return false}}
export function photoUsage(d){const ps=[...d.cases,...(d.workDraft?[d.workDraft]:[])].map(c=>c.labelPhoto).filter(Boolean);return {count:ps.length,bytes:ps.reduce((n,p)=>n+photoBytes(p),0)}}
export function photoFits(d,photo){return validPhoto(photo)&&photoUsage(d).bytes+2*photoBytes(photo)<=PHOTO_BUDGET}
export function validData(d){const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),strings=x=>Array.isArray(x)&&x.every(v=>typeof v==='string');const fail=()=>{throw Error('Geçersiz vaka yapısı')};if(d?.schema!==1||!Array.isArray(d.cases)||!Array.isArray(d.templates)||!obj(d.lists)||!obj(d.settings))throw Error('Desteklenmeyen kayıt yapısı');for(const k of Object.keys(defaults))if(!strings(d.lists[k]))throw Error('Desteklenmeyen kayıt yapısı');const check=c=>{if(!obj(c)||typeof c.id!=='string'||!strings(c.techniques)||!Array.isArray(c.blocks)||!strings(c.procedures)||!strings(c.events)||typeof c.date!=='string'||!obj(c.general)||!obj(c.neuraxial))fail();for(const k of ['name','operation','branch','time','hospital','note','learning'])if(c[k]!=null&&typeof c[k]!=='string')fail();for(const k of ['gilMode','gilTotal','gilMax'])if(c[k]!=null&&(typeof c[k]!=='string'||c[k].length>100))fail();if(c.gilEntered!=null&&typeof c.gilEntered!=='boolean')fail();if(c.entryMode!=null&&!['basic','quick','detail'].includes(c.entryMode))fail();if(c.labelPhoto!=null&&!validPhoto(c.labelPhoto))fail();for(const b of c.blocks){if(!obj(b)||typeof b.name!=='string'||!Array.isArray(b.meds)||!b.meds.every(obj))fail();if(b.mix!=null&&(!obj(b.mix)||!Array.isArray(b.mix.meds)||!b.mix.meds.every(obj)))fail();}};for(const c of d.cases)check(c);for(const t of d.templates){if(!obj(t)||typeof t.id!=='string'||typeof t.title!=='string')fail();check(t.case);if(t.case.labelPhoto!=null)fail()}if(d.workDraft!=null)check(d.workDraft);if(d.settings.entryModeDefault!=null&&!['basic','quick','detail'].includes(d.settings.entryModeDefault))fail();if(d.settings.saveLabelPhotos!=null&&typeof d.settings.saveLabelPhotos!=='boolean')fail();if(d.batchOperations!=null&&(!strings(d.batchOperations)||d.batchOperations.some(x=>!x.trim()||x.length>100)))fail();if(d.settings.backupReminderDays!=null&&![1,7,30].includes(Number(d.settings.backupReminderDays)))fail();if(d.backupReminderSince!=null&&!validTimestamp(d.backupReminderSince))fail();if(d.operationCatalog!=null&&(!Array.isArray(d.operationCatalog)||!d.operationCatalog.every(x=>obj(x)&&typeof x.branch==='string'&&typeof x.operation==='string')))fail();if(d.hiddenOperations!=null&&!strings(d.hiddenOperations))fail();if(d.blockPresets!=null&&(!Array.isArray(d.blockPresets)||!d.blockPresets.every(x=>obj(x)&&typeof x.title==='string'&&typeof x.blockName==='string'&&Array.isArray(x.meds)&&x.meds.every(obj)&&(!x.mix||obj(x.mix)&&Array.isArray(x.mix.meds)&&x.mix.meds.every(obj)))))fail();return d}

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
export const entryModes=['basic','quick','detail'];
export function defaultEntryMode(d){return entryModes.includes(d?.settings?.entryModeDefault)?d.settings.entryModeDefault:'basic'}
export function draftEntryMode(c,d){return entryModes.includes(c?.entryMode)?c.entryMode:typeof c?.quickMode==='boolean'?(c.quickMode?'quick':'detail'):defaultEntryMode(d)}
export const backupReminderDays=d=>[1,7,30].includes(Number(d.settings?.backupReminderDays))?Number(d.settings.backupReminderDays):7;
const validTimestamp=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
export function backupReminder(d,now=Date.now()){
 const backed=validTimestamp(d.lastBackup),anchor=backed?d.lastBackup:d.backupReminderSince;
 const days=validTimestamp(anchor)?Math.max(0,Math.floor((now-Date.parse(anchor))/86400000)):0;
 return {days,backed,due:days>=(backed?backupReminderDays(d):7)};
}
export function dailyBranch(d,date=today(),localDay=today()){
 if(date!==localDay)return '';
 const completed=d.cases.filter(c=>!c.draft&&c.date===date&&typeof c.branch==='string'&&c.branch.trim());
 completed.sort((a,b)=>String(b.updated||b.created||`${b.date}T${b.time}`).localeCompare(String(a.updated||a.created||`${a.date}T${a.time}`)));
 return completed.length?canonicalBranch(d,completed[0].branch):'';
}
export function migrateCatalog(d){
 if(!d.settings.gilProceduresV171){d.lists.procedures=uniqueNames([...d.lists.procedures,'NG sonda','Derin trakeal aspirasyon','BIS monitorizasyonu','Çift lümenli tüp','İntraarteriyel basınç ölçümü','Subklavyen kateter']);d.settings.gilProceduresV171=true;}
 if(!d.settings.gilProceduresV172){d.lists.procedures=uniqueNames([...d.lists.procedures,'Anestezi öncesi muayene','LMA','Ameliyathane dışı endotrakeal entübasyon','Ameliyathane dışı nazal entübasyon','Endotrakeal tüp / trakeostomi kanül değişimi','Hasta kontrollü analjezi','İnvaziv kardiyak debi ölçümü','Noninvaziv kardiyak debi ölçümü']);d.settings.gilProceduresV172=true;}
 d.settings.backupReminderDays=backupReminderDays(d);
 if(!validTimestamp(d.backupReminderSince)){
   const dates=[...d.cases,d.workDraft].filter(Boolean).map(c=>c.created).filter(validTimestamp).sort((a,b)=>Date.parse(a)-Date.parse(b));
   d.backupReminderSince=dates[0]||new Date().toISOString();
 }
if(!entryModes.includes(d.settings.entryModeDefault)){d.settings.entryModeDefault='basic';d.lists.procedures=uniqueNames([...d.lists.procedures,'NG sonda','Üriner kateter']);}d.operationCatalog??=[];d.hiddenOperations??=[];d.workDraft??=null;const names=new Map(branchNames(d).map(b=>[norm(b),b]));const key=(b,o)=>JSON.stringify([norm(b),norm(o)]);const seen=new Set(d.operationCatalog.map(x=>key(x.branch,x.operation)));for(const c of d.cases){if(!c.branch?.trim()||!c.operation?.trim())continue;const k=key(c.branch,c.operation);if(!seen.has(k)){d.operationCatalog.push({branch:names.get(norm(c.branch))||c.branch,operation:c.operation.trim()});seen.add(k)}}return d}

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

// v1.5: local, aggregate-only clinical portfolio. No case-level identity fields.
const reportDictionary={
 techniques:[['Genel','General anesthesia'],['Spinal','Spinal anesthesia'],['Epidural','Epidural anesthesia'],['KSE','Combined spinal–epidural'],['Rejyonel','Regional anesthesia'],['Sedasyon','Sedation']],
 blocks:[['Adduktor kanal (ACB)','Adductor canal block (ACB)'],['İPACK','IPACK'],['Femoral','Femoral nerve block'],['Popliteal','Popliteal block'],['İnterskalen','Interscalene block'],['Supraklaviküler','Supraclavicular block'],['İnfraklaviküler','Infraclavicular block'],['Aksiller','Axillary block'],['TAP','TAP block'],['ESP','Erector spinae plane block'],['PECS','PECS block'],['PENG','PENG block'],['Fasya iliaka','Fascia iliaca block'],['Quadratus lumborum','Quadratus lumborum block'],['Serratus anterior','Serratus anterior plane block']],
 branches:[['Ortopedi','Orthopedics'],['Genel cerrahi','General surgery'],['Beyin cerrahisi','Neurosurgery'],['Kadın doğum','Obstetrics and gynecology'],['Üroloji','Urology'],['KBB','ENT'],['Göz','Ophthalmology'],['Çocuk cerrahisi','Pediatric surgery'],['Plastik cerrahi','Plastic surgery'],['Göğüs cerrahisi','Thoracic surgery'],['Kalp damar cerrahisi','Cardiovascular surgery'],['Gastroenteroloji','Gastroenterology'],['Girişimsel radyoloji','Interventional radiology']],
 procedures:[['Arter kateteri','Arterial catheter'],['SVK','Central venous catheter'],['Videolaringoskopi','Videolaryngoscopy'],['Fiberoptik entübasyon','Fiberoptic intubation'],['Periferik blok kateteri','Peripheral nerve catheter'],['Epidural kateter','Epidural catheter'],['NG sonda','Nasogastric tube'],['Üriner kateter','Urinary catheter'],['Derin trakeal aspirasyon','Deep tracheal suction'],['BIS monitorizasyonu','BIS monitoring'],['Çift lümenli tüp','Double-lumen tube'],['İntraarteriyel basınç ölçümü','Intra-arterial pressure measurement'],['Subklavyen kateter','Subclavian catheter']],
 events:[['Hipotansiyon','Hypotension'],['Zor entübasyon','Difficult intubation'],['Yetersiz blok','Inadequate block'],['Genel anesteziye geçiş','Conversion to general anesthesia'],['Desatürasyon','Desaturation'],['PONV','PONV'],['Alerjik reaksiyon','Allergic reaction']],
 asa:['I','II','III','IV','V','VI'].map(x=>[x,x]), urgency:[['Elektif','Elective'],['Acil','Emergency']], shift:[['Mesai','Regular hours'],['Nöbet','On-call']], destination:[['PACU','PACU'],['Servis','Ward'],['YBÜ','ICU'],['Diğer','Other destination']],
 airway:[['ETT','Endotracheal tube'],['LMA','Supraglottic airway (LMA)'],['Maske','Face mask'],['Trakeostomi','Tracheostomy'],['Diğer','Other airway']],
 age:[['0–17','0–17'],['18–64','18–64'],['65+','65+']]
};
export function portfolioRange(mode,now=today()){
 const y=Number(now.slice(0,4)),m=Number(now.slice(5,7));
 if(mode==='month')return {from:now.slice(0,7)+'-01',to:now};
 if(mode==='year')return {from:`${y}-01-01`,to:now};
 if(mode==='12months'){const d=new Date(y,m-12,1);return {from:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-01`,to:now};}
 return {from:'',to:''};
}
const reportDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
export function portfolio(cases,{from='',to='',lang='tr',safe=false}={}){
 const en=lang==='en',t=(tr,eng)=>en?eng:tr;
 const invalid=(from&&!reportDate(from))||(to&&!reportDate(to))||(from&&to&&from>to);
 const cs=invalid?[]:cases.filter(c=>!c.draft&&reportDate(c.date)&&(!from||c.date>=from)&&(!to||c.date<=to));
 const dictLabel=(kind,value)=>{const v=String(value??'').trim();if(!v)return t('Belirtilmemiş','Not recorded');const pair=reportDictionary[kind]?.find(([x])=>norm(x)===norm(v));return pair?pair[en?1:0]:safe?t('Diğer (özel kayıt)','Other (custom)'):v};
 const group=(kind,values)=>{const map=new Map();for(const v of values){const n=dictLabel(kind,v);map.set(n,(map.get(n)||0)+1)}return [...map].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],lang))};
 const multi=(kind,fn)=>group(kind,cs.flatMap(c=>{const raw=fn(c);if(!safe)return [...new Set(raw)];const names=new Map();for(const x of raw)names.set(dictLabel(kind,x),x);return [...names.values()]}));
 const blocks=cs.flatMap(c=>c.blocks||[]),months=new Map();for(const c of cs){const m=c.date.slice(0,7);months.set(m,(months.get(m)||0)+1)}
 // A bilateral block entry is one documented block record but two documented sides.
 const age=c=>{const a=ageYears(c);return a===null||a>125?'':a<18?'0–17':a<65?'18–64':'65+'};
 const sections=[
 ['techniques',t('Anestezi yöntemleri','Anesthesia techniques'),multi('techniques',c=>c.techniques||[]),t('Vaka sayısı; bir vakada birden fazla yöntem olabilir.','Case counts; multiple techniques per case are possible.')],
 ['blocks',t('Periferik bloklar','Peripheral blocks'),group('blocks',blocks.map(b=>b.name)),t('Blok kaydı sayısı; bilateral kayıt bir blok kaydıdır.','Block entries; a bilateral entry counts as one block entry.')],
 ['branches',t('Cerrahi branşlar','Surgical specialties'),group('branches',cs.map(c=>c.branch))],
 ['asa',t('ASA sınıflaması','ASA physical status'),group('asa',cs.map(c=>c.asa))],
 ['age',t('Yaş grupları','Age groups (years)'),group('age',cs.map(age))],
 ['urgency',t('Aciliyet','Urgency'),group('urgency',cs.map(c=>c.urgency))],
 ['shift',t('Çalışma türü','Work setting'),group('shift',cs.map(c=>c.shift))],
 ['airway',t('Genel anestezide havayolu','Airway in general anesthesia'),group('airway',cs.filter(c=>c.techniques?.includes('Genel')).map(c=>c.general?.airway))],
 ['procedures',t('Ek girişimler','Additional procedures'),multi('procedures',c=>c.procedures||[]),t('Girişim etiketli vaka sayısı.','Number of cases tagged with each procedure.')],
 ['events',t('Kayıtlı olaylar','Recorded events'),multi('events',c=>c.events||[]),t('Etiket sayısı; olay görülme sıklığı veya komplikasyon oranı değildir.','Tagged cases; not an incidence or complication rate.')],
 ['destination',t('Postoperatif takip','Postoperative destination'),group('destination',cs.map(c=>c.destination))],
 ['months',t('Aylık vaka sayısı','Monthly case volume'),[...months].sort((a,b)=>a[0].localeCompare(b[0]))]
 ];
 const dates=cs.map(c=>c.date).sort();return {invalid:!!invalid,from,to,first:dates[0]||'',last:dates.at(-1)||'',total:cs.length,blocks:blocks.length,bilateral:blocks.filter(b=>b.side==='Bilateral').length,documentedSides:blocks.reduce((n,b)=>n+(b.side==='Bilateral'?2:['Sağ','Sol'].includes(b.side)?1:0),0),unspecifiedSides:blocks.filter(b=>!['Bilateral','Sağ','Sol'].includes(b.side)).length,pediatric:cs.filter(c=>age(c)==='0–17').length,emergency:cs.filter(c=>norm(c.urgency)==='acil').length,days:new Set(cs.map(c=>c.date)).size,sections};
}
export function portfolioRows(p,lang='tr'){
 const en=lang==='en',t=(a,b)=>en?b:a;return [
 [t('Anestezi klinik deneyim raporu','Anesthesia clinical experience report')],
 [t('Başlangıç','Period start'),p.from||t('Sınırsız','Unbounded')],[t('Bitiş','Period end'),p.to||t('Sınırsız','Unbounded')],
 [t('Tamamlanmış vaka','Completed cases'),p.total],[t('Vaka kaydı olan gün','Days with cases'),p.days],[t('Blok kaydı','Block entries'),p.blocks],[t('Bilateral blok kaydı','Bilateral block entries'),p.bilateral],[t('Tarafı kayıtlı uygulama sayısı','Documented block sides'),p.documentedSides],[t('Tarafı belirsiz blok kaydı','Block entries without side'),p.unspecifiedSides],[t('Pediatrik vaka','Pediatric cases'),p.pediatric],[t('Acil vaka','Emergency cases'),p.emergency],
 [t('Not','Note'),t('Kişisel beyana dayalı; resmi onay değildir. Taslaklar hariçtir. Özel etiketler diğer kategorisinde birleştirilir.','Self-reported; not official certification. Drafts excluded. Custom labels grouped as Other.')],
 [t('Gizlilik','Privacy'),t('Yalnızca toplu sayılar; nadir kategorilerde yeniden tanımlama riski olabilir. Dosya şifresizdir.','Aggregates only; rare categories may permit re-identification. File is not encrypted.')]];
}
// Minimal standards-based XLSX (uncompressed ZIP; UTF-8 inline strings, numeric cells, no formulas).
export function portfolioXlsx(p,lang='tr'){
 const en=lang==='en',t=(a,b)=>en?b:a,enc=new TextEncoder(),xml=s=>String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const head='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pkg='http://schemas.openxmlformats.org/package/2006/relationships';
 const sheet=(rows,widths)=>head+`<worksheet xmlns="${ns}"><cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((row,i)=>`<row r="${i+1}"${i>10&&rows[0].length===1?' ht="38" customHeight="1"':''}>${row.map((v,j)=>{const r=String.fromCharCode(65+j)+(i+1),s=i===0?' s="1"':i>10&&rows[0].length===1?' s="2"':'';return typeof v==='number'&&Number.isFinite(v)?`<c r="${r}"${s}><v>${v}</v></c>`:`<c r="${r}" t="inlineStr"${s}><is><t xml:space="preserve">${xml(v)}</t></is></c>`}).join('')}</row>`).join('')}</sheetData></worksheet>`;
 const files={
 '[Content_Types].xml':head+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+[1,2].map(i=>`<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')+'</Types>',
 '_rels/.rels':head+`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
 'xl/workbook.xml':head+`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="${t('Özet','Summary')}" sheetId="1" r:id="rId1"/><sheet name="${t('Dağılımlar','Breakdowns')}" sheetId="2" r:id="rId2"/></sheets></workbook>`,
 'xl/_rels/workbook.xml.rels':head+`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
 'xl/styles.xml':head+`<styleSheet xmlns="${ns}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF143B46"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
 'xl/worksheets/sheet1.xml':sheet(portfolioRows(p,lang),[39,95]),
 'xl/worksheets/sheet2.xml':sheet([[t('Kategori','Category'),t('Kayıt türü','Item'),t('Sayı','Count')],...p.sections.flatMap(([,title,items])=>items.map(([name,n])=>[title,name,n]))],[35,45,14])};
 const crc=b=>{let c=0xffffffff;for(const x of b){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0};
 const chunks=[],central=[];let offset=0,centralSize=0;for(const [name,contents] of Object.entries(files)){const n=enc.encode(name),b=enc.encode(contents),sum=crc(b),l=new Uint8Array(30+n.length),v=new DataView(l.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);v.setUint32(14,sum,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,n.length,true);l.set(n,30);chunks.push(l,b);const h=new Uint8Array(46+n.length),w=new DataView(h.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint16(14,33,true);w.setUint32(16,sum,true);w.setUint32(20,b.length,true);w.setUint32(24,b.length,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);h.set(n,46);central.push(h);centralSize+=h.length;offset+=l.length+b.length;}
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,central.length,true);e.setUint16(10,central.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);const out=new Uint8Array(offset+centralSize+22);let pos=0;for(const part of [...chunks,...central,end]){out.set(part,pos);pos+=part.length}return out;
}

export function csvEscape(value){let s=String(value??'');if(/^[\s\uFEFF]*[=+@\-＝＋＠－]|^[\t\r\n]/u.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}

// Batch entry accepts only candidate names, never retains source text or numeric identifiers.
export const batchOperations=['MR çekimi','Endoskopi','Kolonoskopi','Yanık pansumanı','EKT','BT çekimi','Bronkoskopi'];
// A batch list can be pasted straight from iOS Live Text. No numeric IDs are returned.
export function parseBatchNames(raw){
 const names=[],seen=new Set();let skipped=0,duplicates=0,ignored=0,overflow=0;
 const source=String(raw??'');const truncated=source.length>80000;
 const valid=s=>s.length<=100&&/^[\p{L}\p{M}][\p{L}\p{M} .’'\-]*$/u.test(s)&&s.split(/\s+/).length>=2&&s.split(/\s+/).every(w=>w.replace(/[^\p{L}]/gu,'').length>=2&&!/^(\p{L})\1+$/iu.test(w.replace(/[^\p{L}]/gu,'')))&&s.split(/\s+/).some(w=>w.replace(/[^\p{L}]/gu,'').length>=3)&&! /\b(?:poliklinik|hasta|adi|soyadi|ad|soyad|doktor|hekim|servis|klinik|tarih|barkod|liste|listesi|islem|kimlik|yas|sira|protokol|numara|toplam|randevu|sayfa|cinsiyet|endoskopi|kolonoskopi|mr|ekt|yanik|sedasyon|genel|anestezi|adiyla|saat|durum)\b/.test(norm(s));
 const time=/\b(?:[01]?\d|2[0-3])[:.]\d{2}(?::\d{2})?\b/g;
 for(let line of source.slice(0,80000).normalize('NFC').split(/\r\n|[\n\r\u2028\u2029]/)){
  line=line.replace(/[\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g,'').trim();if(!line)continue;
  line=line.replace(/^(?:[•*–-]\s*|\d{1,3}[.)\-:]\s*)(?=\p{L})/u,'').replace(/^(?:hasta(?:\s+ad[ıi]\s+soyad[ıi])?|ad\s+soyad)\s*[:：]\s*/iu,'');
  // Preserve columns until after numbers and clock times have been removed.
  const cols=line.split(/\t+| {2,}|[;|]/).map(x=>x.replace(time,' ').replace(/\b\d{1,2}[./-]\d{1,2}[./-]\d{2,4}\b/g,' ').replace(/\b\d+\b/g,' ').trim().replace(/^[\s,:;–—-]+|[\s,:;–—-]+$/g,'').replace(/\s+/g,' ')).filter(Boolean);
  if(!cols.length||cols.every(x=>! /\p{L}/u.test(x))){ignored++;continue;}
  let candidates=cols.filter(valid);
  if(!candidates.length&&!/[\t;|]/.test(line)&&cols.every(x=>/^[\p{L}\p{M}.’'\-]+$/u.test(x))&&valid(cols.join(' ')))candidates=[cols.join(' ')];
  if(candidates.length!==1){skipped++;continue;}
  const name=candidates[0],k=name.toLocaleUpperCase('tr').replace(/İ/g,'I').normalize('NFC');
  if(seen.has(k)){duplicates++;continue;}seen.add(k);
  if(names.length>=300){overflow++;continue;}names.push(name);
 }
 return {names,skipped,duplicates,ignored,overflow,truncated};
}
export function makeBatchCases(names,operation,date,methods,procedures,hospital=''){
 if(!Array.isArray(names)||!names.length||names.length>300||!operation.trim()||operation.length>100||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date||!methods.length||methods.some(x=>!techniques.includes(x)))throw Error('Toplu vaka bilgileri geçersiz.');
 if(names.some(n=>{const p=parseBatchNames(n);return p.names.length!==1||p.names[0]!==n||p.skipped;}))throw Error('Hasta isimlerini kontrol et.');
 const now=new Date().toISOString();return names.map(name=>({...blank(),name,operation:operation.trim(),date,techniques:[...new Set(methods)],procedures:[...new Set(procedures)],hospital,entryMode:'basic',quickMode:true,updated:now}));
}

// Local GİL reference, transcribed from 07.12.2026 HBYS and supplied worksheet.
// Not a billing engine: actual services, reductions, eligibility and combination rules require review.
export const gilVersion='07.12.2026 / Gaziantep HBYS';
export const gilModes=['Tek ameliyat','Birden fazla ameliyat','Ameliyathane dışı tek işlem','Ameliyathane dışı çoklu işlem','MR muayene anestezisi'];
const gilSingle=[[3000,'550130',1500,'A1'],[2000,'550140',750,'A2'],[900,'550150',450,'A3'],[500,'550160',210,'B'],[300,'550170',120,'C'],[150,'550180',75,'D'],[0,'550190',50,'E']];
const gilMulti=[[3000,'550200',1800],[2000,'550210',900],[900,'550220',540],[500,'550230',252],[300,'550240',144],[150,'550250',90],[0,'550260',60]];
const gilSpecial=[[3000,'550270',2160,'A1'],[2000,'550280',1350,'A2'],[900,'550290',810,'A3'],[500,'550300',378,'B'],[300,'550310',216,'C'],[150,'550320',135,'D'],[0,'550330',90,'E']];
// HBYS on-screen thresholds differ from the printed worksheet; use the screen only as a conditional reference.
const gilSpecialMulti=[[12001,'550339',2500],[5201,'550341',1600],[2351,'550342',970],[1451,'550343',450],[751,'550344',260],[301,'550345',null],[0,'550346',110]];
const gilNum=v=>{const s=String(v??'').trim().replace(',','.');return /^\d{1,7}(?:\.\d{1,2})?$/.test(s)&&Number(s)>0?Number(s):null};
export function gilSuggestions(c){
 const rows=[],warnings=[],notes=[],reminders=[],review=[];let main=null;const t=c.techniques||[],p=c.procedures||[],op=norm(c.operation),age=ageYears(c),asa=String(c.asa||'');
 const add=(code,label,points,conditional=false,note='')=>{if(!rows.some(r=>r.code===code))rows.push({code,label,points,conditional,note});else warnings.push('Aynı kod birden fazla işleme karşılık geliyor; adet ve birlikte kodlama HBYS’de doğrulanmalı.');};
 const actualMode=gilModes.includes(c.gilMode)?c.gilMode:'';
 const inferred= /^(mr|mrg)( |$)|manyetik rezonans/.test(op)?'MR muayene anestezisi':/endoskopi|kolonoskopi|gastroskopi|ercp|ekt|yanik/.test(op)?'': '';
 const mode=actualMode||inferred, outside=mode.startsWith('Ameliyathane dışı')||mode==='MR muayene anestezisi',multi=mode.includes('fazla')||mode.includes('çoklu');
 const total=gilNum(c.gilTotal),max=multi?gilNum(c.gilMax):total;
 const neonatal=c.ageUnit==='gün'&&c.age!==''&&Number(c.age)>=0&&Number(c.age)<=28;
 const newbornUnclear=age!==null&&age<1/12&&!neonatal&&c.ageUnit!=='gün';
 const elderly=age!==null&&age>=76;
 const special=neonatal||(elderly&&['III','IV'].includes(asa));
 const unresolved=age===null||newbornUnclear||(elderly&&!asa)||(age!==null&&age>75&&age<76)||(elderly&&['V','VI'].includes(asa));
 if(unresolved)warnings.push('Yaş/ASA bilgisi eksik veya özel grup sınırında; ana kodun yaş uygunluğunu doğrula. Yenidoğan için yaşı gün olarak gir.');
 const setMain=(r,label,conditional=false,note='')=>{main={code:r[1],label,points:r[2],conditional,note};add(r[1],label,r[2],conditional,note)};
 if(mode==='MR muayene anestezisi'){
   if(age===null||age===6)warnings.push('MR muayene anestezisi için yaş grubunu HBYS’den doğrula (6 yaş sınırı).');
   else setMain(age<6?[0,'550091',100]:[0,'550090',75],'MR muayene anestezisi',true,'Yalnızca bu kodun koşulları sağlanıyorsa; diğer anestezi ana koduyla otomatik birleştirilmez.');
 }else if(mode&&total!==null){
   if(multi&&!outside&&!special&&total>5000)warnings.push('Normal çoklu işlemde 5000 üzeri için kaynakta doğrulanmış aralık yok; ana kodu HBYS’den kontrol et.');
   else if(outside&&special)warnings.push('Yenidoğan/geriatrik ameliyathane dışı ana kodu bu kaynakta kesin değil; HBYS’den kontrol et.');
   else {const table=special?(multi?gilSpecialMulti:gilSpecial):(multi?gilMulti:gilSingle);const r=table.find(x=>total>=x[0]);if(r){const label=(special?'Yenidoğan/geriatrik ':'')+(outside?'Ameliyathane dışı ': '')+(multi?'Çoklu anestezi':'Anestezi '+r[3]+' grubu');const code=outside?r[1].slice(0,-1)+'1':r[1];setMain([r[0],code,r[2]],label,unresolved||(special&&multi),special&&multi?'HBYS aralıkları kâğıtla farklı; 550345 puanı da çelişkili. Kurumdan doğrula.':unresolved?'Yaş/ASA uygunluğunu doğrula.':'Girilen cerrahi GİL puanına göre.');}}
 }else if(/^(sezaryen|cs|c\/s)$/.test(op)&&!mode){const r=special?gilSpecial[4]:gilSingle[4];setMain(r,'Anestezi C grubu (sezaryen şablonu)',true,'HBYS spinal gebe şablonu örneği; gerçek cerrahi puanı ve grup doğrulanmadan kullanılmaz.');}
 else warnings.push('Ana anestezi kodu için işlem türünü ve cerrahi GİL puanını gir.');
 if(!mode||!total){const r=/ercp/.test(op)?['550231','ERCP (yerel kâğıt eşlemesi)',252]:/endo.*kolon|kolon.*endo/.test(op)?['550241','Endoskopi + kolonoskopi (yerel eşleme)',144]:/endoskopi|kolonoskopi|gastroskopi/.test(op)?['550181','Endoskopi / kolonoskopi (yerel eşleme)',75]:null;if(r&&!main)setMain([0,r[0],r[2]],r[1],true,'İşlem sayısı, indirimli cerrahi GİL toplamı ve uygunluk doğrulanmalı.');}
 if(t.length&&!p.some(x=>norm(x)==='anestezi oncesi muayene'))reminders.push({code:'550010',label:'Anestezi öncesi muayene',points:21});
 if(t.includes('KSE'))add('550770','Kombine spinal epidural (kontinu)',175,true,'Kontinu uygulama koşulunu doğrula; spinal/epidural ayrıca otomatik eklenmez.');
 else if(t.includes('Spinal')&&t.includes('Epidural'))warnings.push('Spinal ve epidural birlikte seçili: KSE mi, ayrı işlemler mi? Kodları HBYS’den doğrula.');
 else {if(t.includes('Spinal'))add('550810','Spinal anestezi',75);if(t.includes('Epidural'))add('551260','Kontinu epidural blok',200,true,'Kontinu uygulama doğrulanmalı.');}
 if(t.includes('Sedasyon'))add('551340','SEDO-analjezi',50,true,'Gerçek sedo-analjezi ve ana kodla birlikte kullanım koşulunu doğrula.');
 const procs={ 'anestezi oncesi muayene':['550010','Anestezi öncesi muayene',21], 'lma':['550080','LMA',20], 'ameliyathane disi endotrakeal entubasyon':['550030','Ameliyathane dışı endotrakeal entübasyon',25], 'ameliyathane disi nazal entubasyon':['550110','Ameliyathane dışı nazal entübasyon',30], 'endotrakeal tup / trakeostomi kanul degisimi':['550040','Endotrakeal tüp veya trakeostomi kanül değişimi',20], 'hasta kontrollu analjezi':['550050','Hasta kontrollü analjezi',20], 'invaziv kardiyak debi olcumu':['550060','İnvaziv kardiyak debi ve indeks ölçümü',30], 'noninvaziv kardiyak debi olcumu':['550120','Noninvaziv kardiyak debi ve indeks ölçümü',13], 'arter kateteri':['530590','Arter kateterizasyonu',90], 'ng sonda':['530340','Nazogastrik sonda',15], 'uriner kateter':['530310','Mesane sonda uygulaması',10], 'derin trakeal aspirasyon':['551251','Derin trakeal aspirasyon',5], 'trakeal aspirasyon':['551251','Derin trakeal aspirasyon',5], 'bis monitorizasyonu':['551250','BIS monitorizasyonu',20], 'cift lumenli tup':['550045','Çift lümenli tüp yerleştirilmesi',50], 'periferik blok kateteri':['550831','Perinöral kateterizasyon',170]};
 for(const name of p){const n=norm(name);if(n==='arter kateteri'&&p.some(x=>norm(x)==='intraarteriyel basinc olcumu')){review.push({code:'530590',label:'Arter kateterizasyonu (alternatif)',points:90,note:'530625 ile birlikte toplamaya uygunluğu doğrulanmadığından ayrı tutulur.'});}else if(procs[n]){if(n.startsWith('ameliyathane disi ')&&!outside){review.push({code:procs[n][0],label:procs[n][1],points:procs[n][2],note:'Ameliyathane dışı işlem türü doğrulanmalı; ana işlemle birlikte puanlama kontrolü gerekir.'});continue;}if(n==='lma'&&rows.some(x=>x.code==='550080'))continue;add(...procs[n],true,n==='anestezi oncesi muayene'?'HBYS 21; kâğıt 15. Gerçek uygulamayı ve birlikte puanlamayı doğrula.':'Uygulayan hekim ve birlikte kodlama doğrulanmalı.');}else if(n==='svk'&&!p.some(x=>norm(x)==='subklavyen kateter'))add('530750','Juguler/subklavyen perkütan SVK (aday)',100,true,'Giriş yeri ve teknik doğrulanmalı; 530770 ile otomatik çift kodlama yok.');else if(n==='intraarteriyel basinc olcumu')add('530625','İntraarteriyel kanülasyon ve basınç ölçümü',100,true,'Arter kateteri ile birlikte kodlama koşulu doğrulanmalı.');else if(n==='subklavyen kateter')add('530770','Subklavyen kateter',158,true,'530750 ile birlikte otomatik eklenmez; tekniği doğrula.');else if(n==='epidural kateter'){if(!t.includes('Epidural')&&!t.includes('KSE'))notes.push('Epidural kateter: teknik ve süre bilgisine göre uygun kodu doğrula.');}else if(n!=='svk')notes.push('Eşleşmeyen girişim: '+name);}
 if(p.some(x=>norm(x)==='arter kateteri')&&!rows.some(r=>r.code==='530625'))review.push({code:'530625',label:'İntraarteriyel kanülasyon ve basınç ölçümü (alternatif)',points:100,note:'Yalnızca gerçekten ölçüm yapıldıysa ilgili girişimi seç. 530590 ile otomatik toplanmaz.'});
 if(t.includes('Genel'))for(const n of ['derin trakeal aspirasyon','ng sonda']){const [code,label,points]=procs[n];if(!rows.some(r=>r.code===code))reminders.push({code,label,points});}
 if(t.includes('Genel')&&!rows.some(x=>x.code==='550080')&&/lma|laringeal maske/.test(norm(c.general?.airway)))add('550080','LMA',20,true,'Birlikte kodlama koşulu doğrulanmalı.');
 const blocks={'tap':['550520','TAP (yerel kâğıt eşlemesi)',75],'aksiller':['550410','Aksiller pleksus bloğu',100],'interskalen':['550550','İnterskalen blok',100],'femoral':['550460','Femoral sinir bloğu, üçlü',75],'siyatik':['550660','Siyatik sinir bloğu',75],'supraskapuler':['550680','Supraskapüler sinir bloğu',50],'paravertebral':['550710','Paravertebral/psoas bloğu',75],'pudendal':['550610','Pudendal sinir bloğu',50],'interkostal':['550530','İnterkostal sinir bloğu, tek seviye',30],'oksipital':['550490','Oksipital sinir bloğu',50],'supraorbital':['550670','Supraorbital/infraorbital/troklear blok',50],'maksiller':['550580','Maksiller/mandibüler blok',50],'lateral femoral kutanoz':['550570','Lateral femoral kutanöz/obturator sinir bloğu',50],'obturator':['550570','Lateral femoral kutanöz/obturator sinir bloğu',50],'peroneal':['550600','Peroneal/tibiyal/sural sinir bloğu',50],'tibiyal':['550600','Peroneal/tibiyal/sural sinir bloğu',50],'sural':['550600','Peroneal/tibiyal/sural sinir bloğu',50],'radial':['550620','Radial/ulnar/medial sinir bloğu',50],'ulnar':['550620','Radial/ulnar/medial sinir bloğu',50],'penil':['550611','Penil blok',20],'paraservikal':['550590','Paraservikal sinir bloğu',40],'ilioinguinal':['550520','İlioinguinal/genitofemoral/iliohipogastrik sinir bloğu',75],'iliohipogastrik':['550520','İlioinguinal/genitofemoral/iliohipogastrik sinir bloğu',75],'genitofemoral':['550520','İlioinguinal/genitofemoral/iliohipogastrik sinir bloğu',75]};
 const uncertainBlocks={'adduktor kanal (acb)':['550420','Diğer periferik alt ekstremite sinir blokları',30],'ipack':['550420','Diğer periferik alt ekstremite sinir blokları',30],'peng':['550420','Diğer periferik alt ekstremite sinir blokları',30],'fasya iliaka':['550420','Diğer periferik alt ekstremite sinir blokları',30],'popliteal':['550660','Siyatik sinir bloğu',75],'supraklavikuler':['550650','Servikal/brakiyal pleksus sinir bloğu',100],'infraklavikuler':['550650','Servikal/brakiyal pleksus sinir bloğu',100]};
 for(const b of c.blocks||[]){const n=norm(b.name);const k=Object.keys(blocks).find(x=>n===x||n.startsWith(x+' ')||n.startsWith(x+'('));if(k)add(...blocks[k],true,k==='tap'?'Kâğıtta TAP ile eşleştirilmiş; HBYS adı ilioinguinal/genitofemoral/iliohipogastrik. Yerel uygunluğu doğrula.':'Teknik ve birlikte kodlama doğrulanmalı.');else if(uncertainBlocks[n]){const [code,label,points]=uncertainBlocks[n];review.push({code,label:b.name+' — '+label,points,note:'Olası anatomik eşleşme; birebir HBYS kodu ve uygulama tekniği doğrulanmadan kullanılmaz.'});}else notes.push('Blok için doğrudan kod doğrulanmadı: '+b.name);if(b.catheter&&!rows.some(r=>r.code==='550831')&&!review.some(r=>r.code==='550831'))review.push({code:'550831',label:'Perinöral kateterizasyon',points:170,note:'Kateter uygulaması ve birlikte kodlama koşulu uygunsa girişim olarak kaydet.'});if(b.side==='Bilateral')warnings.push('Bilateral blok: adet/ilave kod koşulları doğrulanmadan puan ikiyle çarpılmaz.');}
 if(p.some(x=>['videolaringoskopi','fiberoptik entubasyon'].includes(norm(x))))warnings.push('Videolaringoskopi/fiberoptik entübasyon için bağımsız kod doğrulanmadı; rutin genel anestezi entübasyonu ameliyathane dışı entübasyon kodu değildir.');
 if(t.includes('Rejyonel')&&!(c.blocks||[]).length)warnings.push('Rejyonel seçili ancak blok adı girilmemiş.');
 const second=!!(!outside&&mode&&total!==null&&((max!==null&&max>=1500)||total>3000));
 if(multi&&max===null&&total!==null&&total>=1500&&total<=3000)warnings.push('İkinci hekim koşulu için en yüksek tek cerrahi işlem puanı gerekli.');
 if(max!==null&&total!==null&&max>total){warnings.push('En yüksek tek işlem puanı toplamı aşıyor; girişleri doğrula.');return {rows:rows.filter(r=>r!==main&&r.code!==main?.code),main:null,warnings:[...new Set(warnings)],notes,reminders,review,second:false,subtotal:null};}
 if(second)warnings.push('Yerel bildirilen eşik sağlanıyor: ikinci anestezi uzmanı gerçekten görev aldıysa yalnızca ana kod için uygunluk kontrolü yap. Otomatik ikinci puan eklenmez.');
 const subtotal=main&&!main.conditional&&main.points!==null?rows.filter(r=>!r.conditional&&r.points!==null).reduce((s,r)=>s+r.points,0):null;
 return {rows,main,warnings:[...new Set(warnings)],notes:[...new Set(notes)],reminders,review,second,subtotal};
}

// Manual HBYS entry tracking; legacy records have no mark. Drafts are excluded from pending/done.
export const gilEntered=c=>!c?.draft&&c?.gilEntered===true;
export function gilMatches(c,filter){return filter==='done'?gilEntered(c):filter==='pending'?!c.draft&&!gilEntered(c):true;}
export function gilCounts(cs){return {all:cs.length,pending:cs.filter(c=>gilMatches(c,'pending')).length,done:cs.filter(c=>gilMatches(c,'done')).length};}
export function setGilEntered(c,value){if(!c||c.draft||typeof value!=='boolean')return false;c.gilEntered=value;return true;}

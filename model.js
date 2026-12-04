export const techniques=['Genel','Spinal','Epidural','KSE','Rejyonel','Sedasyon'];
export const defaults={blocks:['Adduktor kanal (ACB)','İPACK','Femoral','Popliteal','İnterskalen','Supraklaviküler','İnfraklaviküler','Aksiller','TAP','ESP','PECS','PENG','Fasya iliaka','Quadratus lumborum','Serratus anterior'],drugs:['Bupivakain','Hiperbarik bupivakain','İzobarik bupivakain','Lidokain','Ropivakain','Prilokain','Fentanil','Morfin','Propofol','Midazolam','Ketamin','Deksmedetomidin'],branches:['Ortopedi','Genel cerrahi','Beyin cerrahisi','Kadın doğum','Üroloji','KBB','Göz','Çocuk cerrahisi','Plastik cerrahi','Göğüs cerrahisi','Kalp damar cerrahisi','Gastroenteroloji','Girişimsel radyoloji'],procedures:['Arter kateteri','SVK','Videolaringoskopi','Fiberoptik entübasyon','Periferik blok kateteri','Epidural kateter'],events:['Hipotansiyon','Zor entübasyon','Yetersiz blok','Genel anesteziye geçiş','Desatürasyon','PONV','Alerjik reaksiyon'],hospitals:['Gaziantep Şehir Hastanesi'],operations:[]};
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const clock=()=>new Date().toTimeString().slice(0,5);
export const id=()=>crypto.randomUUID();
export const fresh=()=>({schema:1,cases:[],templates:[],operationCatalog:[],hiddenOperations:[],workDraft:null,lists:structuredClone(defaults),settings:{theme:'system',identity:false,lockMinutes:3,hidden:[]},lastBackup:null});
export function blank(){return {id:id(),date:today(),time:clock(),name:'',patientCode:'',age:'',ageUnit:'yıl',branch:'',doctor:'',hospital:'',room:'',operation:'',asa:'',urgency:'',shift:'',role:'',techniques:[],general:{airway:'',maintenance:'',difficult:false},neuraxial:{},blocks:[],sedation:'',procedures:[],events:[],destination:'',duration:'',weight:'',height:'',favorite:false,draft:false,note:'',learning:'',created:new Date().toISOString(),updated:''}}
export const block=name=>({id:id(),name,side:'',usg:false,catheter:false,result:'',meds:[{drug:'',concentration:'',volume:''}]});
export const norm=s=>String(s??'').toLocaleLowerCase('tr').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/ı/g,'i');
export function parseLabel(text,identity=false){const lines=text.split(/\r?\n/).map(x=>x.trim());const find=(re)=>{for(const l of lines){const m=l.match(re);if(m)return m[1].trim()}return ''};const age=text.match(/ya[şs]\s*[:：]?\s*(\d{1,3})\b/i)?.[1]||'';const patientCode=find(/(?:[İIıi]şlem|islem|[İI]slem)\s*(?:no|numaras[ıi])\s*[:：]?\s*(\d{4,20})/i);let branch=find(/^(?:servis|klinik)\s*[:：]?\s*(.+)/i).replace(/\s*serv[İIıi]s[İIıi].*$/i,'').trim();return {patientCode,age,branch,doctor:find(/^doktor\s*[:：]?\s*(.+)/i),name:identity?find(/^hasta\s*[:：]?\s*(.+)/i):''}}
export function mg(m){if(m.concentration===''||m.volume==='')return null;const a=Number(m.concentration),b=Number(m.volume);return Number.isFinite(a)&&Number.isFinite(b)&&a>=0&&b>=0?Math.round(a*b*10000)/1000:null}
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

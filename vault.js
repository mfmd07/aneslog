const enc=new TextEncoder(),dec=new TextDecoder();
const b64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const random=n=>crypto.getRandomValues(new Uint8Array(n));
export async function derive(pass,salt){const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
export async function seal(data,key,salt){const iv=random(12);const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('AnesLog:v1')},key,enc.encode(JSON.stringify(data)));return {format:'AnesLog-encrypted',version:1,kdf:'PBKDF2-SHA256',iterations:600000,salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ct))}}
export function validatePack(pack){if(pack?.format!=='AnesLog-encrypted'||pack.version!==1||pack.kdf!=='PBKDF2-SHA256'||pack.iterations!==600000)throw Error('Geçersiz yedek');for(const [k,len] of [['salt',24],['iv',16]])if(typeof pack[k]!=='string'||pack[k].length!==len||!/^[A-Za-z0-9+/]+={0,2}$/.test(pack[k]))throw Error('Geçersiz yedek');if(typeof pack.ciphertext!=='string'||pack.ciphertext.length<24||pack.ciphertext.length>70*1024*1024||! /^[A-Za-z0-9+/]+={0,2}$/.test(pack.ciphertext))throw Error('Geçersiz yedek');if(un64(pack.salt).length!==16||un64(pack.iv).length!==12)throw Error('Geçersiz yedek');return pack}
export async function unsealWithKey(pack,key){validatePack(pack);const salt=un64(pack.salt);if(salt.length!==16||un64(pack.iv).length!==12)throw Error('Geçersiz yedek');const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(pack.iv),additionalData:enc.encode('AnesLog:v1')},key,un64(pack.ciphertext));return {data:JSON.parse(dec.decode(raw)),key,salt}}
let db;
async function open(){if(db)return db;db=await new Promise((res,rej)=>{const r=indexedDB.open('aneslog-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('vault');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return db}
export async function load(){const d=await open();return new Promise((res,rej)=>{const r=d.transaction('vault').objectStore('vault').get('main');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
export async function store(p,clearBio=false){const d=await open();return new Promise((res,rej)=>{const t=d.transaction('vault','readwrite');t.objectStore('vault').put(p,'main');if(clearBio){t.objectStore('vault').delete('biometric-v1');t.objectStore('vault').delete('device-unlock-v1');}t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}

export async function unseal(pack,pass){
 validatePack(pack);
 const salt=un64(pack.salt);return unsealWithKey(pack,await derive(pass,salt));
}
// Separate, local credential record; never included in the password-encrypted backup.
export async function loadBio(){const d=await open();return new Promise((res,rej)=>{const r=d.transaction('vault').objectStore('vault').get('biometric-v1');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
export async function storeBio(record){const d=await open();return new Promise((res,rej)=>{const t=d.transaction('vault','readwrite'),o=t.objectStore('vault');if(record)o.put(record,'biometric-v1');else o.delete('biometric-v1');t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}
const aadBio=r=>enc.encode(JSON.stringify(['AnesLog:passkey:v1',r.credential,r.prfSalt,r.archiveSalt]));
async function bioKey(secret,r){if(!secret||secret.byteLength!==32)throw Error('Geçiş anahtarı PRF desteği yok.');const k=await crypto.subtle.importKey('raw',secret,'HKDF',false,['deriveKey']);return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:un64(r.archiveSalt),info:aadBio(r)},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
export async function wrapArchiveKey(pack,password,secret,credential,prfSalt){
 const verified=await unseal(pack,password);const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);const raw=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:verified.salt,iterations:600000},base,256));
 try{const r={version:1,credential:b64(new Uint8Array(credential)),prfSalt:b64(new Uint8Array(prfSalt)),archiveSalt:pack.salt,iv:b64(random(12))};const k=await bioKey(secret,r);r.wrapped=b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:un64(r.iv),additionalData:aadBio(r)},k,raw)));return r}finally{raw.fill(0)}
}
export async function openBio(pack,r,secret){if(r?.version!==1||r.archiveSalt!==pack?.salt)throw Error('Geçiş anahtarı bu arşive ait değil.');const k=await bioKey(secret,r);const raw=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(r.iv),additionalData:aadBio(r)},k,un64(r.wrapped)));try{const archiveKey=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);return await unsealWithKey(pack,archiveKey)}finally{raw.fill(0)}}
export const bioBytes=un64;

// Opt-in device key. Non-extractable but usable by scripts on this origin. Never exported in a backup.
export async function loadDeviceKey(){const d=await open();return new Promise((res,rej)=>{const r=d.transaction('vault').objectStore('vault').get('device-unlock-v1');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
export async function storeDeviceKey(record){const d=await open();return new Promise((res,rej)=>{const t=d.transaction('vault','readwrite'),o=t.objectStore('vault');if(record)o.put(record,'device-unlock-v1');else o.delete('device-unlock-v1');t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}
export async function openDeviceKey(pack,record){if(record?.version!==1||record.archiveSalt!==pack?.salt||record.key?.extractable!==false||record.key?.algorithm?.name!=='AES-GCM')throw Error('Cihaz anahtarı geçersiz.');return unsealWithKey(pack,record.key)}

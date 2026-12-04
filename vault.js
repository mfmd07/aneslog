const enc=new TextEncoder(),dec=new TextDecoder();
const b64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const random=n=>crypto.getRandomValues(new Uint8Array(n));
export async function derive(pass,salt){const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
export async function seal(data,key,salt){const iv=random(12);const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('AnesLog:v1')},key,enc.encode(JSON.stringify(data)));return {format:'AnesLog-encrypted',version:1,kdf:'PBKDF2-SHA256',iterations:600000,salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ct))}}
export async function unseal(pack,pass){if(pack?.format!=='AnesLog-encrypted'||pack.version!==1||pack.iterations!==600000)throw Error('Geçersiz yedek');const salt=un64(pack.salt);if(salt.length!==16||un64(pack.iv).length!==12)throw Error('Geçersiz yedek');const key=await derive(pass,salt);const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(pack.iv),additionalData:enc.encode('AnesLog:v1')},key,un64(pack.ciphertext));return {data:JSON.parse(dec.decode(raw)),key,salt}}
let db;
async function open(){if(db)return db;db=await new Promise((res,rej)=>{const r=indexedDB.open('aneslog-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('vault');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return db}
export async function load(){const d=await open();return new Promise((res,rej)=>{const r=d.transaction('vault').objectStore('vault').get('main');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
export async function store(p){const d=await open();return new Promise((res,rej)=>{const t=d.transaction('vault','readwrite');t.objectStore('vault').put(p,'main');t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}

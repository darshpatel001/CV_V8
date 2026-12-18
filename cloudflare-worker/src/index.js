const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4", ".webm", ".svg", ".pdf"]);
const enc = new TextEncoder();
const hex = bytes => [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, "0")).join("");
const unhex = value => new Uint8Array((value.match(/.{1,2}/g) || []).map(x => parseInt(x, 16)));
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
const fromB64url = value => Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/") + "===".slice((value.length+3)%4)), c => c.charCodeAt(0));
function response(data, status=200, origin=null) {
  const headers = new Headers(JSON_HEADERS);
  if (origin) { headers.set("access-control-allow-origin", origin); headers.set("vary", "Origin"); headers.set("access-control-allow-headers", "Content-Type, Authorization"); headers.set("access-control-allow-methods", "GET, POST, OPTIONS"); }
  return new Response(JSON.stringify(data), {status, headers});
}
function allowedOrigin(request, env) { return request.headers.get("Origin") === env.ALLOWED_ORIGIN; }
function verifyPasswordProof(proof, env) {
  const actual = String(proof || "").toLowerCase();
  const expected = String(env.ADMIN_PASSWORD_HASH || "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(actual) || !/^[0-9a-f]{64}$/.test(expected)) return false;
  let diff = 0; for (let i=0;i<64;i++) diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i); return diff === 0;
}

async function sign(payload, secret) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = b64url(await crypto.subtle.sign("HMAC", key, enc.encode(body)));
  return body + "." + sig;
}
async function validToken(request, env) {
  const header = request.headers.get("Authorization") || ""; if (!header.startsWith("Bearer ")) return false;
  const token = header.slice(7).split("."); if (token.length !== 2) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(env.SESSION_SECRET), {name:"HMAC",hash:"SHA-256"}, false, ["verify"]);
  let sig; try { sig = fromB64url(token[1]); } catch { return false; }
  const ok = await crypto.subtle.verify("HMAC", key, sig, enc.encode(token[0])); if (!ok) return false;
  try { const payload = JSON.parse(new TextDecoder().decode(fromB64url(token[0]))); return payload.exp > Math.floor(Date.now()/1000) && payload.sub === "portfolio-admin"; } catch { return false; }
}
async function github(env, path, options={}) {
  const url = `https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/contents/${path.split("/").map(encodeURIComponent).join("/")}`;
  const res = await fetch(url, { ...options, headers: {"Authorization":`Bearer ${env.GITHUB_TOKEN}`,"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"Darsh-Portfolio-Admin","Content-Type":"application/json",...(options.headers||{})} });
  const data = await res.json().catch(()=>({})); if (!res.ok) throw new Error(data.message || `GitHub API error ${res.status}`); return data;
}
async function putFile(env, path, content, message, encoding="utf-8") {
  let sha; try { sha = (await github(env,path)).sha; } catch (e) { if (!String(e.message).includes("Not Found")) throw e; }
  const body = {message,content,branch:env.GITHUB_BRANCH}; if (sha) body.sha=sha;
  return github(env,path,{method:"PUT",body:JSON.stringify(body)});
}
async function deleteFile(env,path,message) { const old=await github(env,path); return github(env,path,{method:"DELETE",body:JSON.stringify({message,sha:old.sha,branch:env.GITHUB_BRANCH})}); }
function decodeBase64(value) { const raw=atob(value); const out=new Uint8Array(raw.length); for(let i=0;i<raw.length;i++) out[i]=raw.charCodeAt(i); return out; }
function validSignature(ext, bytes) {
  const starts=(...a)=>a.every((v,i)=>bytes[i]===v);
  if ([".jpg",".jpeg"].includes(ext)) return starts(255,216,255);
  if (ext===".png") return starts(137,80,78,71,13,10,26,10);
  if (ext===".gif") return new TextDecoder().decode(bytes.slice(0,6)).startsWith("GIF8");
  if (ext===".webp") return new TextDecoder().decode(bytes.slice(0,4))==="RIFF" && new TextDecoder().decode(bytes.slice(8,12))==="WEBP";
  if (ext===".mp4") return new TextDecoder().decode(bytes.slice(4,8))==="ftyp";
  if (ext===".webm") return starts(26,69,223,163);
  if (ext===".pdf") return new TextDecoder().decode(bytes.slice(0,5))==="%PDF-";
  if (ext===".svg") { const t=new TextDecoder().decode(bytes).toLowerCase(); return t.includes("<svg") && !["<script","<foreignobject","javascript:","onload=","onerror=","href=\"http","xlink:href="].some(x=>t.includes(x)); }
  return false;
}
export default {
 async fetch(request, env) {
  const origin=request.headers.get("Origin");
  if (!allowedOrigin(request,env)) return response({error:"Origin not allowed"},403);
  if (request.method==="OPTIONS") return new Response(null,{status:204,headers:{"access-control-allow-origin":origin,"access-control-allow-methods":"GET, POST, OPTIONS","access-control-allow-headers":"Content-Type, Authorization","access-control-max-age":"86400","vary":"Origin"}});
  const url=new URL(request.url), path=url.pathname;
  try {
   if (path==="/api/login-config" && request.method==="GET") return response({salt:env.ADMIN_PASSWORD_SALT},200,origin);
   if (path==="/api/login" && request.method==="POST") {
    const body=await request.json(); const proof=String(body.proof||"");
    if (!verifyPasswordProof(proof,env)) return response({error:"Incorrect password."},401,origin);
    const token=await sign({sub:"portfolio-admin",iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+28800},env.SESSION_SECRET);
    return response({ok:true,token},200,origin);
   }
   if (path==="/api/auth-status" && request.method==="GET") return response({authenticated:await validToken(request,env)},200,origin);
   if (path==="/api/logout" && request.method==="POST") return response({ok:true},200,origin);
   if (!await validToken(request,env)) return response({error:"Admin login required. Please sign in again."},401,origin);
   if (path==="/api/portfolio" && request.method==="POST") {
    const raw=await request.text(); if(raw.length>2_000_000) return response({error:"Portfolio data is too large."},413,origin);
    const parsed=JSON.parse(raw); if(!parsed || typeof parsed!=="object" || !Array.isArray(parsed.projects)) return response({error:"Invalid portfolio JSON structure."},400,origin);
    const bytes=enc.encode(JSON.stringify(parsed,null,2)); let binary=""; for(let i=0;i<bytes.length;i+=0x8000) binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000)); const content=btoa(binary);
    await putFile(env,"data/portfolio.json",content,"Update portfolio content via Admin Panel","base64");
    return response({ok:true,projects:parsed.projects.length},200,origin);
   }
   if (path==="/api/media" && request.method==="POST") {
    const body=await request.json(); const filename=String(body.filename||"upload").split(/[\\/]/).pop(); const ext="."+(filename.split(".").pop()||"").toLowerCase();
    if(!ALLOWED_EXT.has(ext)) return response({error:"Unsupported media format."},400,origin);
    const bytes=decodeBase64(String(body.data||"")); if(!bytes.length||bytes.length>40*1024*1024) return response({error:"Media must be 40 MB or smaller."},413,origin);
    if(!validSignature(ext,bytes)) return response({error:"File content does not match its extension or contains unsafe SVG content."},400,origin);
    const safe=crypto.randomUUID().replace(/-/g,"").slice(0,16)+ext; await putFile(env,`media/${safe}`,body.data,`Upload portfolio media ${safe}`,"base64");
    const type=[".mp4",".webm"].includes(ext)?"video":ext===".pdf"?"document":ext===".svg"?"svg":ext===".gif"?"gif":"photo";
    return response({ok:true,path:`media/${safe}`,type,filename,bytes:bytes.length},200,origin);
   }
   if (path==="/api/resume" && request.method==="POST") {
    const body=await request.json(); const bytes=decodeBase64(String(body.data||"")); if(!bytes.length||bytes.length>10*1024*1024||!validSignature(".pdf",bytes)) return response({error:"Upload a valid PDF up to 10 MB."},400,origin);
    await putFile(env,"files/Darsh_Patel_Resume.pdf",body.data,"Update portfolio CV","base64"); return response({ok:true,path:"files/Darsh_Patel_Resume.pdf"},200,origin);
   }
   if (path==="/api/media/delete" && request.method==="POST") {
    const body=await request.json(); const target=String(body.path||""); if(!/^media\/[a-zA-Z0-9._-]+$/.test(target)) return response({error:"Invalid media path."},400,origin);
    await deleteFile(env,target,`Delete portfolio media ${target}`); return response({ok:true,deleted:target},200,origin);
   }
   return response({error:"Endpoint not found."},404,origin);
  } catch(error) { return response({error:error.message||"Request failed."},500,origin); }
 }
};

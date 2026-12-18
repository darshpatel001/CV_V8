(() => {
  'use strict';
  const form=document.getElementById('login'), password=document.getElementById('password');
  const button=document.getElementById('submit'), error=document.getElementById('error');
  const toHex=bytes=>[...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,'0')).join('');
  const fromHex=value=>new Uint8Array((value.match(/.{1,2}/g)||[]).map(x=>parseInt(x,16)));
  form.addEventListener('submit',async event=>{
    event.preventDefault(); error.textContent=''; button.disabled=true; button.textContent='Securing password…';
    try {
      const configResponse=await window.PORTFOLIO_API('/api/login-config');
      const config=await configResponse.json(); if(!configResponse.ok||!config.salt) throw new Error('Authentication service is not configured.');
      const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password.value),'PBKDF2',false,['deriveBits']);
      const proof=toHex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:fromHex(config.salt),iterations:600000,hash:'SHA-256'},material,256));
      const response=await window.PORTFOLIO_API('/api/login',{method:'POST',body:JSON.stringify({proof})});
      const result=await response.json().catch(()=>({})); if(!response.ok) throw new Error(result.error||`Login failed (${response.status})`);
      sessionStorage.setItem('darshAdminToken',result.token); location.replace('./index.html');
    } catch(failure) { error.textContent=failure.message; button.disabled=false; button.textContent='Sign in securely'; password.focus(); }
  });
})();

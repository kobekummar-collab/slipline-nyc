"use strict";
const releaseName = 'Slipline-NYC-Windows-v7.zip';
async function fetchRelease(progress, signal) {
  const length = 82254168, partSize = 4194304;
  const expectedHash = '328fe08ac15ca960e9ee98c800ded413463c15f2b7c91dc6a85d7a76e03470db';
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (let i=0; i < Math.ceil(length/partSize); i++) {
    const end=Math.min(length, (i+1)*partSize);
    const response=await fetch('game/windows-'+i+'.bin',{signal,cache:'no-cache'});
    if(!response.ok || !response.body) throw Error('Could not reach the download.');
    const reader=response.body.getReader();
    while (true) {
      const {value,done}=await reader.read();
      if(done) break;
      if(offset+value.byteLength>end) throw Error('Unexpected file size.');
      bytes.set(value,offset);
      offset+=value.byteLength;
      progress(Math.floor(100*offset/length));
    }
    if(offset!==end) throw Error('Incomplete download.');
  }
  if(!crypto.subtle) throw Error('Use HTTPS to verify the game.');
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
  if(hex!==expectedHash) throw Error('File verification failed.');
  return new Blob([bytes],{type:'application/zip'});
}

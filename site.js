"use strict";
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const dialog=$('dialog'), video=$('video'), art=$('.art img');
all('.watch').forEach(btn=>btn.onclick=()=>{
  dialog.showModal();
  video.currentTime=0;
  video.play().catch(()=>{video.controls=true});
});
$('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.onclose=()=>video.pause();
const shots=all('.photos button');
const mobile=matchMedia('(max-width: 680px)');
function choose(btn){
  shots.forEach(b=>{
    b.setAttribute('aria-pressed',String(b===btn));
    b.querySelector('img').src='media/'+(mobile.matches?b.dataset.mobile:b.dataset.view)+'.jpg';
  });
  $('.art source').srcset='media/'+btn.dataset.mobile+'.jpg';
  art.src='media/'+btn.dataset.view+'.jpg';
  const label=mobile.matches && btn===shots[0]?'West Chelsea':btn.dataset.place;
  shots[0].setAttribute('aria-label',mobile.matches?'West Chelsea':'Hudson Crossing');
  art.alt='Red Kestrel R7 at '+label;
  $('.caption span').textContent=label;
}
shots.forEach(btn=>btn.onclick=()=>choose(btn));
mobile.onchange=()=>choose($('.photos [aria-pressed=true]'));
choose(shots[0]);
const downloads=all('.download'), toast=$('.status'), message=$('.status span'), dismiss=$('.status button');
let timer;
dismiss.onclick=()=>{toast.hidden=true};
async function download(){
  clearTimeout(timer);
  if(location.protocol==='file:'){toast.hidden=false;dismiss.hidden=false;message.textContent='Open the published website to download the Windows game.';return;}
  const controller=new AbortController();
  const expiry=setTimeout(()=>controller.abort(), 600000);
  downloads.forEach(b=>{b.disabled=true;b.setAttribute('aria-busy','true')});
  toast.hidden=false;
  dismiss.hidden=false;
  dismiss.setAttribute('aria-label','Cancel download');
  dismiss.onclick=()=>controller.abort();
  let last=-1;
  function update(pct){
    if(last===pct) return;
    last=pct;
    message.textContent=pct===100?'Verifying the ZIP…':'Downloading Slipline NYC · '+pct+'%';
    downloads.forEach(b=>{b.querySelector('span').textContent=pct===100?'Verifying…':pct+'%'});
  }
  update(0);
  try{
    const file=await fetchRelease(update,controller.signal);
    if(controller.signal.aborted)throw Error();
    const link=document.createElement('a');
    link.href=URL.createObjectURL(file);
    link.download=releaseName;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),90000);
    message.textContent='ZIP verified. Check your downloads, then choose Extract All.';
    timer=setTimeout(()=>toast.hidden=true,10000);
  }catch(e){
    message.textContent=controller.signal.aborted?'Download cancelled.':'Download failed. Check your connection and try again.';
  }finally{
    clearTimeout(expiry);
    dismiss.setAttribute('aria-label','Dismiss');
    dismiss.onclick=()=>{toast.hidden=true};
    downloads.forEach(b=>{b.disabled=false;b.removeAttribute('aria-busy');b.querySelector('span').textContent=b.classList.contains('small')?'Download':'Download for Windows'});
  }
}
downloads.forEach(b=>b.onclick=download);

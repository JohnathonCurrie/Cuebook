(async()=>{
  const assert=(ok,what)=>{ if(!ok)throw Error(what) };
  const click=a=>{const b=document.querySelector('[data-a="'+a+'"]');assert(b,a);b.click()};
  const type=(id,value)=>{const input=document.querySelector(id);input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))};
  assert(document.querySelectorAll('.card').length===83,'83 techniques');
  assert(library.every(i=>i.title&&i.cue&&i.tip&&i.desc&&sources[i.source]&&groups[i.group]),'library entries');
  assert(new Set(library.map(t=>t.id)).size===83,'unique IDs');
  click('jump:solo');await new Promise(r=>setTimeout(r,320));
  assert(audio.currentTime>=20&&audio.duration===33,'audio seek');
  audio.pause();
  click('category:words');click('fav:call');click('category:saved');
  assert(document.querySelectorAll('.card').length===1,'saved');
  if(!window.skipClipboard)click('copy:call');
  click('add:call');
  assert($('#lyrics').value==='[Call and response]\nTake me home\n(Take me home)','multiline');
  type('#context','blues rock');
  click('tab:lib');click('category:all');
  type('#search','sax');assert($('.card'),'search');
  click('detail:solo');click('yes:solo');
  $('#noteForm').requestSubmit();
  click('tab:build');assert($('#suggest .card'),'match');
  type('#context','folk');assert(!$('#suggest .card'),'genre filtering');
  type('#context','blues');assert($('#suggest .card'),'genre return');
  click('new');click('deleteDraft');click('confirm');click('undoDraft');
  click('tab:taste');acceptInbox([{uid:'test',track:'A',context:'slow',field:'styles',cue:'restrained',note:'quiet'}]);
  click('review:test');click('use:prefer');$('#noteForm').requestSubmit();
  assert(taste.entries.length===2&&pending().length===0,'review');
  click('settings');click('scale');
  $('.wheel').dispatchEvent(new KeyboardEvent('keydown',{key:'End'}));
  $('.wheel').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
  assert(prefs.scale===100,'cancel scale');
  click('close');click('tab:lib');click('category:all');
  return 'PASS'
})().catch(err=>'FAIL '+err.stack)

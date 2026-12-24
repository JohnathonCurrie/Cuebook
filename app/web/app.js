'use strict';
const $=s=>document.querySelector(s);
const main=$('#main'), modal=$('#modal'), audio=$('#audio'), toast=$('#toast');
const send=(type,value,key)=>window.chrome.webview.postMessage({type,value,key});
const esc=(v='')=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[n]||icons.music}</svg>`;
function btn(action,name,label='',title='',cls='icon') {
  return `<button type="button" class="${cls}" data-a="${esc(action)}" title="${esc(title||label)}" aria-label="${esc(title||label)}">${name?icon(name):''}${label?'<span>'+esc(label)+'</span>':''}</button>`;
}
const styleLimit=1000;
const fresh=()=>({id:crypto.randomUUID(),name:'Untitled song',styles:'',lyrics:'',exclude:'',notes:'',context:'',cursor:{}});
const trialSettings='Style Influence 90% · Weirdness 31% · Variety off · Personalize off · Max Mode on · 3:00';
const trials={variation:trialSettings,evolving:trialSettings};
let prefs,ws,taste,draft,inbox=[],dataPath,version,cat='all',query='',current='lib',dialogMode='',timer,update={},wheel;
let lastFocus,originalForm='';
const fav=id=>ws.favs.includes(id);
const save=(key='workspace')=>send('save',key==='workspace'?ws:key==='taste'?taste:prefs,key);
const score=()=>recommend(taste.entries,draft.context+' '+draft.styles);
const fieldNames={styles:'Styles',lyrics:'Lyrics',exclude:'Exclude styles'};
const contextLabel=field=>fieldNames[field];
const chapters=[[0,'AM radio','radio'],[5,'Stereo','wide'],[10,'Build','build'],[14.375,'Stop','stop'],[18.8,'Sax fill','fill'],[20,'Solo','solo'],[25,'Return','exit']];
const featured=['evolving','guitarspot','repetition','verse','spoken','echo','fill','build','radio','stop','solo'];
const tabs=[['lib','library','Techniques'],['build','square-pen','Prompt builder'],['taste','heart','My taste']];
function notice(text,sticky=false){
  clearTimeout(timer);
  (modal.open?modal:document.body).append(toast);
  toast.textContent=text;toast.hidden=false;
  if(!sticky)timer=setTimeout(()=>toast.hidden=true,2200);
}
function closeModal(){
  cancelWheel();toast.hidden=true;document.body.append(toast);modal.close();dialogMode='';
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
}
function dismissModal(){
  const form=$('#noteForm');
  const changed=(dialogMode==='note'&&form&&noteSnapshot()!==originalForm)||
    (dialogMode==='settings'&&$('#link').value!==prefs.chat);
  if(changed&&!$('#discard')){
    modal.querySelector('.stack').insertAdjacentHTML('afterbegin','<div class="tip wrap" id="discard">Discard your unsaved changes?'+btn('discard','trash-2','Discard','','bordered')+btn('continue','','Keep editing','','bordered')+'</div>');
    modal.scrollTop=0;
    return;
  }
  if(!changed)closeModal();
}
function noteSnapshot(){
  return JSON.stringify([...new FormData($('#noteForm')), $('#use .active').dataset.a,$('#target .active').dataset.a]);
}
function show(title,html,mode='detail'){
  cancelWheel();
  if(!modal.open)lastFocus=document.activeElement;
  toast.hidden=true;document.body.append(toast);
  dialogMode=mode;
  modal.innerHTML=`<div class="stack"><div class="between"><h2 id="modalTitle">${esc(title)}</h2>${btn('close','x','','Close')}</div>${html}</div>`;
  modal.setAttribute('aria-labelledby','modalTitle');modal.showModal();modal.scrollTop=0;
}
function header(){
  $('#header').innerHTML=`<div class="brand"><img alt="" src="logo.png"><b>Cuebook</b></div>
  <nav>${tabs.map(([id,i,label])=>btn('tab:'+id,i,label,label,current===id?'active':'')).join('')}</nav>
  <div class="tools"><button id="updateLink" data-a="updates" hidden>Update Available</button>
  ${btn('chat','message-circle','Open chat','Open Codex chat','bordered')}${btn('settings','settings','','Settings')}</div>`;
  $('#header nav .active').setAttribute('aria-current','page');
  updateControls();
}
function render(keep=false){
  const scroll=keep?$('.page')?.scrollTop:0;
  const railScroll=keep?$('aside')?.scrollTop:0;
  header();
  if(current==='lib')libraryPage();
  if(current==='build')builder();
  if(current==='taste')tastePage();
  $('.page').scrollTop=scroll||0;
  if($('aside'))$('aside').scrollTop=railScroll||0;
  if(current==='build'&&ws.deleted)$('.content').insertAdjacentHTML('beforeend',btn('undoDraft','undo-2','Undo draft deletion','','bordered'));
  if(current==='taste'&&taste.deleted)$('.content').insertAdjacentHTML('beforeend',btn('undoNote','undo-2','Undo note deletion','','bordered'));
}
function go(tab){
  if(modal.open)closeModal();
  current=tab;ws.tab=tab;save();render();
}
function railItem(key,title,i,count){
  return `<button data-a="category:${key}" aria-label="${title}" title="${title}" aria-pressed="${cat===key}" class="${cat===key?'active':''}">${icon(i)}<span>${title}</span><small>${count}</small></button>`;
}
function libraryPage(){
  main.innerHTML=`<aside aria-label="Technique categories">
    ${railItem('all','All techniques','layout-grid',library.length)}
    ${railItem('saved','Saved','bookmark',ws.favs.length)}
    <div class="label">Categories</div>
    ${Object.entries(groups).map(([k,[t,i]])=>railItem(k,t,i,library.filter(x=>x.group===k).length)).join('')}
    <footer>${btn('guide','circle-help','Quick guide','Quick guide','')}</footer></aside>
    <div class="page"><div class="content">
      <div class="between heading"><h1>${groups[cat]?.[0]||({saved:'Saved',styles:'Styles',lyrics:'Lyrics & cues'}[cat]||'Techniques')}</h1>
      <label class="search">${icon('search')}<input id="search" type="search" placeholder="Search techniques or sounds" aria-label="Search techniques" value="${esc(query)}"><kbd>Ctrl K</kbd></label></div>
      <div id="results"></div>
    </div></div>`;
  results();
}
function player(){
  return `<section class="demo"><div class="row">${btn('play',audio.paused?'play':'pause','','Play or pause On the Dial','play')}
  <div class="demoInfo"><div class="label">Listening example</div><h2>On the Dial</h2></div>
  <div class="wave">${peaks.map((p,i)=>`<i style="height:${Math.max(5,p)}%;--color:hsl(${15-i*.17} 88% 73%)"></i>`).join('')}<input aria-label="Seek in seconds" id="seek" type="range" min="0" max="33" step=".01" value="${audio.currentTime}"></div><span class="time"></span></div>
  <div class="chapters">${chapters.map(([t,label,id])=>`<button data-a="jump:${id}" title="Play from ${t}s and see the cue"><small>${clock(t)}</small>${label}</button>`).join('')}</div><div id="sample"></div></section>`;
}
const clock=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
function syncTime(){
  if(!$('.time'))return;
  $('.time').textContent=clock(audio.currentTime)+' / 0:33';
  $('#seek').value=audio.currentTime;
  document.querySelectorAll('.wave i').forEach((el,i)=>el.classList.toggle('played',i/peaks.length<audio.currentTime/33));
  const active=chapters.findLast(c=>c[0]<=audio.currentTime);
  document.querySelectorAll('.chapters button').forEach(b=>b.classList.toggle('active',!audio.paused && b.dataset.a==='jump:'+active[2]));
}
audio.ontimeupdate=syncTime;
audio.onplay=audio.onpause=()=>{if($('.play'))$('.play').innerHTML=icon(audio.paused?'play':'pause');syncTime()};
const play=()=>audio.play().catch(()=>notice('The listening example could not play.'));
function snip(cue,key){
  return `<div class="snip"><button data-a="copy:${key}" title="Copy to clipboard"><code>${esc(cue)}</code>${icon('copy')}</button>${btn('add:'+key,'plus','','Insert in current draft')}</div>`;
}
function card(item,reason){
  const {id,title,group,desc,cue,field}=item;
  const [category,i,tint]=groups[group];
  const longPrompt=cue.length>220;
  return `<article class="card${longPrompt?' preview':''}" style="--tint:${tint}">
    <div class="top"><button class="title" data-a="detail:${id}" title="How to use ${esc(title)}"><span class="tile">${icon(i)}</span>${esc(title)}</button>
    ${reason?btn('why:'+id,'sparkle','','Recommended · '+reason,'icon rec'):''}
    ${btn('fav:'+id,'bookmark','',fav(id)?'Remove from saved':'Save technique','icon '+(fav(id)?'starred':''))}</div>
    <p>${esc(desc)}</p>${snip(cue,id)}
    <div class="between actions"><small>${category} · ${contextLabel(field)}</small>${btn('detail:'+id,'chevron-right',longPrompt?'Full prompt & tips':'How to use','','mini')}</div></article>`;
}
function empty(i,title,desc,action=''){
  return `<div class="empty">${icon(i)}<h2>${esc(title)}</h2><p>${esc(desc)}</p>${action}</div>`;
}
function results(){
  const q=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const related=starterIdeas(query);
  const matches=library.filter(x=>{
    if(cat==='saved'?!fav(x.id):cat!=='all'&&cat!==x.group&&cat!==x.field)return false;
    const text=[x.title,x.desc,x.cue,x.tip,groups[x.group][0],x.group==='form'?'square brackets':x.group==='words'?'round brackets lyrics formatting tricks':x.group==='voice'?'vocal instructions':''].join(' ').toLowerCase();
    return q.every(w=>text.includes(w))||related.includes(x.id);
  });
  const home=!q.length&&cat==='all';
  const recommended=score().filter(x=>x.score>0);
  const order=home||(!q.length&&fieldNames[cat])?[...new Set([...recommended.map(x=>x.note.id),...featured])]:related;
  const exact=q.length&&matches.find(x=>x.title.toLowerCase()===q.join(' '));
  if(exact)order.unshift(exact.id);
  if(order.length) matches.sort((a,b)=>(order.includes(a.id)?order.indexOf(a.id):999)-(order.includes(b.id)?order.indexOf(b.id):999));
  if(!home)audio.pause();
  $('#results').innerHTML=(home&&prefs.player?player():'')+
  `<div class="between sectionTitle"><h2>${q.length?'Search results':home?'Explore techniques':cat==='saved'?'Your bookmarks':'Techniques'}</h2><small>${matches.length} ${matches.length===1?'technique':'techniques'}</small></div>`+
  (matches.length?`<div class="grid">${matches.map(x=>card(x,recommended.find(r=>r.note.id===x.id)?.reasons.join(' · '))).join('')}</div>`:
  empty('search',q.length?'No matching techniques':'Save your first technique',q.length?'Try a shorter phrase or search all categories.':'Use the bookmark on a technique to keep it here.',btn('category:all','library','All techniques','','bordered')));
  syncTime();
}
function detail(x){
  const [group,i,tint]=groups[x.group],source=sources[x.source];
  const related=[...new Set(Object.values(techniqueSets).filter(ids=>ids.includes(x.id)).flat())].filter(id=>id!==x.id);
  const reason=score().find(r=>r.note.id===x.id&&r.score>0);
  show(x.title,`<div class="row muted">${icon(i)}${group} · Paste into ${contextLabel(x.field)}</div>
  <p>${esc(x.desc)}</p><div style="--tint:${tint}">${snip(x.cue,x.id)}</div>
  <div class="tip">${icon('lightbulb')}<div>${esc(x.tip)}</div></div>
  ${trials[x.id]?`<div class="trial"><h3>Settings to try · ${x.cue.length} / 1,000 characters</h3><p>${trials[x.id]}</p><small>Set these in Suno. Max Mode costs more credits. Style Influence guides the sound without guaranteeing exact timing.</small>${btn('trial:'+x.id,'plus','Start a new draft','','bordered')}</div>`:''}
  ${reason?`<p class="rec">Recommended because ${esc(reason.reasons.join(' · '))}</p>`:''}
  <small>Example wording to try. Timing and delivery vary across takes.</small>
  <div class="between wrap">${btn('source:'+x.source,'external-link',source[0],'','mini')}${btn('add:'+x.id,'plus','Add to draft','','primary')}</div>
  ${related.length?`<h3>Related techniques</h3><div class="row wrap">${related.map(id=>btn('detail:'+id,'',byId[id].title,'','chip')).join('')}</div>`:''}
  <hr><h3>How did this work in Suno?</h3>
  <div class="row wrap">${btn('yes:'+x.id,'check','Worked well','','bordered')}${btn('no:'+x.id,'x','Missed the mark','','bordered')}</div>`);
}
function updateDraftList(){
  return ws.songs.map(d=>`<button title="${esc(d.name)}" class="saved ${d.id===draft.id?'active':''}" data-a="song:${d.id}">${icon('file-text')}<span>${esc(d.name||'Untitled song')}</span></button>`).join('');
}
function startDraft(values={}){
  draft={...fresh(),...values};
  ws.songs.unshift(draft);ws.current=draft.id;audio.pause();go('build');$('#name').select();
}
function countStyles(){
  const size=draft.styles.length,extra=size-styleLimit;
  const count=$('#stylesCount'),copy=$('[data-a="field:styles"]');
  count.textContent=size.toLocaleString('en-US')+' / 1,000'+(extra>0?' · Trim '+extra:extra===0?' · Full':'');
  count.classList.toggle('over',extra>0);
  $('#styles').setAttribute('aria-invalid',extra>0);
  copy.disabled=extra>0;
  copy.title=extra>0?'Trim '+extra+' characters to fit Suno. Your full draft is saved.':'Copy Styles';
}
function savedLists(){
  const lists=[...taste.entries,...pending()].filter(n=>n.field==='exclude'&&n.cue&&!n.avoid);
  show('Exclusion lists',`<p>Choose a list to add to this draft. Existing exclusions stay in place. You can edit the result before copying.</p>
    ${lists.map(n=>`<h3>${esc(n.note)}</h3><small>${pending().includes(n)?'From chat · ':''}${esc(n.context||'All songs')}</small>${snip(n.cue,'@'+n.uid)}`).join('')}
    <h3>${byId.novocals.title}</h3>${snip(byId.novocals.cue,'novocals')}
    <small>Use Save list in the builder to keep your own exclusions in My taste.</small>`);
}
function builder(){
  main.innerHTML=`<aside>${btn('new','plus','New draft','','primary')}<div class="label">Your drafts</div><div id="songList">${updateDraftList()}</div><footer>${btn('handoff','messages-square','Discuss in chat','Copy draft and open Codex chat','')}</footer></aside>
  <div class="page"><div class="content stack"><div class="between wrap"><h1>Prompt builder</h1>
  <div class="row wrap">${btn('duplicate','copy','Duplicate','Make a separate draft for a new take','bordered')}${btn('tab:lib','plus','Browse techniques','','bordered')}</div></div>
  <div class="row wrap"><label class="field grow">Song title<input id="name" value="${esc(draft.name)}" maxlength="100"></label>
  <label class="field grow">Genre or feeling<input id="context" placeholder="e.g. nostalgic blues rock" value="${esc(draft.context)}"></label>
  ${btn('deleteDraft','trash-2','','Delete this draft')}</div>
  <div class="editor">${['styles','lyrics'].map(f=>`<section class="panel"><div class="between"><h2>${f==='styles'?'Styles':'Lyrics & cues'}</h2>${btn('field:'+f,'copy','Copy '+contextLabel(f),'','bordered')}</div>
  <textarea id="${f}" aria-label="${contextLabel(f)}" aria-describedby="${f}Count" placeholder="${f==='styles'?'Genre, mood, tempo, voice and overall sound…':'Leave blank for an instrumental, or add lyrics and section cues…'}">${esc(draft[f])}</textarea>
  <div class="between wrap"><small id="${f}Count">${draft[f].length} characters</small>${btn('browse:'+f,'plus',f==='styles'?'Find styles':'Find cues','','mini')}</div></section>`).join('')}</div>
  <section class="panel extras"><div class="between wrap"><h2>Exclude styles</h2><div class="row wrap">${btn('lists','bookmark','Saved lists','','mini')}${btn('saveList','plus','Save list','','mini')}${btn('field:exclude','copy','Copy exclusions','','bordered')}</div></div>
  <textarea id="exclude" aria-label="Exclude styles" placeholder="Sounds to leave out, separated by commas…">${esc(draft.exclude)}</textarea>
  <label class="field">Settings &amp; listening notes <small>Saved with this draft. Set the controls in Suno yourself.</small>
  <textarea id="notes" placeholder="Record slider values, what worked and what to change next…">${esc(draft.notes)}</textarea></label></section>
  <div id="suggest"></div></div></div>`;
  countStyles();
  showSuggestions();
}
function showSuggestions(){
  const scored=score();
  const suggestions=scored.filter(r=>r.score>0&&!draft[r.note.field].includes(r.note.cue));
  const mentioned=scored.filter(r=>r.score<0&&draft[r.note.field].toLowerCase().includes(r.note.cue.toLowerCase()));
  const ideas=starterIdeas(draft.context+' '+draft.styles)
    .map(k=>byId[k]).filter(x=>!scored.some(s=>s.note.cue===x.cue)&&!draft[x.field].includes(x.cue)).slice(0,6);
  $('#suggest').innerHTML=`<div class="between wrap"><h2>For this song</h2>${btn('tab:taste','heart','My taste','','mini')}</div>`+
    mentioned.map(r=>`<p class="tip">${icon('circle-alert')}Check “${esc(r.note.cue)}” · ${esc(r.reasons.join(' · '))}</p>`).join('')+
    (suggestions.length?`<div class="grid sectionTitle">${suggestions.map(r=>`<section class="card"><h3 class="row rec" title="Recommended" aria-label="Recommended">${icon('sparkle')} ${contextLabel(r.note.field)}</h3><p>${esc(r.reasons.join(' · '))}</p>${snip(r.note.cue,'@'+r.note.uid)}</section>`).join('')}</div>`:
    `<p style="margin-top:10px">${taste.entries.length?'Try a genre or mood from your listening notes to find more suggestions.':'Save a favorite moment in My taste to get suggestions for this draft.'}</p>`)+
    (ideas.length?`<div class="match-list stack"><h3>Explore related techniques</h3><div class="row wrap">${ideas.map(x=>btn('detail:'+x.id,groups[x.group][1],x.title,'','chip')).join('')}</div></div>`:'')+
    `<div class="row wrap sectionTitle">${btn('handoff','messages-square','Discuss in chat','Copy draft and open Codex chat','bordered')}${btn('note','plus','Save a preference','','bordered')}</div>`;
}
function insert(item){
  const f=item.field,old=draft[f],pos=Math.min(old.length,draft.cursor[f]??old.length);
  const left=old.slice(0,pos),right=old.slice(pos);
  const sep=f==='lyrics'?'\n':', ';
  const before=left&&!left.endsWith('\n')?(f!=='lyrics'&&/[, ]$/.test(left)?(left.endsWith(',')?' ':''):sep):'';
  const after=right&&!right.startsWith('\n')&&!right.startsWith(',')?sep:'';
  if(f==='exclude'){
    const items=new Map();
    for(const word of (old+','+item.cue).split(',').map(w=>w.trim()).filter(Boolean)){
      if(!items.has(word.toLowerCase()))items.set(word.toLowerCase(),word);
    }
    draft[f]=[...items.values()].join(', ');
    draft.cursor[f]=draft[f].length;
  }else{
    draft[f]=left+before+item.cue+after+right;
    draft.cursor[f]=pos+before.length+item.cue.length+after.length;
  }
  if(modal.open)closeModal();
  audio.pause();go('build');
  const field=$('#'+f);field.focus();field.setSelectionRange(draft.cursor[f],draft.cursor[f]);
  notice(f==='styles'&&draft.styles.length>styleLimit?'Full draft saved. Trim '+(draft.styles.length-styleLimit)+' characters before copying.':'Added to '+contextLabel(f));
}
function pending(){return inbox.filter(n=>!taste.reviewed.includes(n.uid))}
function noteCard(n,proposed=false){
  return `<article class="panel stack"><div class="between"><small class="tag">${proposed?'From chat':!n.confirmed?'Listening note':n.avoid?'Avoid':'Prefer'} · ${esc(n.context||'All songs')}</small>${btn((proposed?'skip:':'remove:')+n.uid,proposed?'x':'trash-2','',proposed?'Dismiss suggestion':'Remove note')}</div>
  <h3 class="saved">${esc(n.note)}</h3>${n.track?`<p class="saved">${esc(n.track)}</p>`:''}
  ${n.cue?`<small>Paste into ${contextLabel(n.field)}</small>${snip(n.cue,'@'+n.uid)}`:''}
  ${btn((proposed?'review:':'edit:')+n.uid,'pencil',proposed?'Review suggestion':'Edit note','','bordered')}</article>`;
}
function tastePage(){
  const proposals=pending();
  main.innerHTML=`<div class="page"><div class="content stack">
  <div class="between wrap"><h1>My taste</h1>${btn('note','plus','Add listening note','','primary')}</div>
  <section class="panel stack"><h2>From a song to a prompt</h2><p>Send a song or clip to your Codex chat and point out the part you replay. Review the suggested phrasing here, then choose which songs it suits.</p>
  <div class="row wrap">${btn('listen','messages-square','Analyze in chat','Copy a listening request and open chat','bordered')}${btn('reload','refresh-cw','Check for notes','','bordered')}${btn('explain','circle-help','How it learns','','mini')}</div></section>
  ${proposals.length?`<h2>Review from chat</h2><div class="grid">${proposals.map(n=>noteCard(n,true)).join('')}</div>`:''}
  <div class="between"><h2>Listening notes</h2><small>${taste.entries.filter(n=>n.confirmed).length} active preferences</small></div>
  ${taste.entries.length?`<div class="grid">${taste.entries.map(n=>noteCard(n)).join('')}</div>`:empty('headphones','What would you replay?','Keep the song, timestamp and what changed. Add a cue when you know how to describe the sound.',btn('note','plus','Add a moment','','bordered'))}
  </div></div>`;
}
function noteForm(n={},proposal=false){
  const edit=taste.entries.some(x=>x.uid===n.uid);
  show(proposal?'Review from chat':edit?'Edit listening note':'New listening note',`
  <form id="noteForm" class="stack">
  <label class="field">Song and timestamp<input name="track" placeholder="Song title · 1:34" value="${esc(n.track)}"></label>
  <label class="field">What stood out?<textarea required name="note" placeholder="I love the silence before the band comes back.">${esc(n.note)}</textarea></label>
  <label class="field">Genre or mood <small>Match any of these words in the draft’s genre or Styles. Leave blank for all songs.</small><input name="context" placeholder="blues, rock" value="${esc(n.context??draft.context)}"></label>
  <label class="field">Prompt wording<textarea name="cue" placeholder="[Full band stops for one beat]">${esc(n.cue)}</textarea></label>
  <div class="row wrap" id="target">${Object.entries(fieldNames).map(([v,l])=>btn('target:'+v,'',l,'','chip '+((n.field||'lyrics')===v?'active':''))).join('')}</div>
  <div class="row wrap" id="use">${[['save','Just remember'],['prefer','Recommend'],['avoid','Avoid']].map(([v,l])=>btn('use:'+v,'',l,'','chip '+((!n.confirmed?'save':n.avoid?'avoid':'prefer')===v?'active':''))).join('')}</div>
  <button class="primary" type="submit">Save note</button></form>`,'note');
  originalForm=noteSnapshot();
  $('#noteForm').onsubmit=e=>{
    e.preventDefault();
    const fields=Object.fromEntries(new FormData(e.target));
    for(const k in fields)fields[k]=fields[k].trim();
    const use=$('#use .active').dataset.a.split(':')[1];
    if(!fields.note||(!fields.cue&&use!=='save'))return notice('Add a listening note and prompt wording for active preferences.');
    const value={...fields,uid:edit?n.uid:crypto.randomUUID(),field:$('#target .active').dataset.a.split(':')[1],confirmed:use!=='save',avoid:use==='avoid'};
    value.id=library.find(t=>t.cue===value.cue)?.id||'';
    if(edit)taste.entries[taste.entries.indexOf(n)]=value;else taste.entries.unshift(value);
    if(proposal)taste.reviewed.push(n.uid);
    save('taste');closeModal();render(true);notice('Listening note saved');
  };
}
function chatRequest(listening){
  const format='Keep Styles within 1,000 characters. Return proposed listening notes for my review in Cuebook. Write a JSON array to '+dataPath+'\\suggestions.json. Preserve existing suggestions and append objects with unique uid (letters, numbers or hyphens), track (title and timestamp), note (what I liked), context (genre or mood words), field ("styles", "lyrics" or "exclude"), cue (paste-ready text), avoid (boolean). Use field "exclude" and avoid false for a list I want to reuse in Exclude styles. Ask about my reaction when unclear. Do not edit taste.json.';
  const text=listening?'Help me understand this track and describe the moment I keep replaying. I will attach the track or name it.': 'Help me refine this Suno draft.\nSong: '+draft.name+'\nMood: '+draft.context+'\nStyles: '+draft.styles+'\nExclude styles: '+draft.exclude+'\nSettings and notes: '+draft.notes+'\nLyrics:\n'+draft.lyrics;
  show('Discuss in Codex',`<p>Review the message, then copy it and open your linked chat. Paste with Ctrl+V${listening?' and attach the song or name the moment you love':''}.</p><textarea id="request" rows="10" aria-label="Message to copy">${esc(text+'\n\n'+format)}</textarea>${btn('launch','copy','Copy & open chat','','primary')}`);
}
function settings(updates=false){
  show('Settings',`<div class="between"><div><h3>App scale</h3><p>Resize text and controls together.</p></div>
    <div class="picker">${btn('scale','chevron-down',prefs.scale+'%','App scale','bordered')}</div></div>
    <div class="between"><div><h3>Reduce motion</h3><p>Skip animated transitions.</p></div>${toggle('motion')}</div>
    <div class="between"><div><h3>Listening example</h3><p>Show On the Dial above the library.</p></div>${toggle('player')}</div>
    <hr><label class="field">Codex chat link<small>In your chat, press Ctrl+Alt+L to copy its link. Paste it here to change the destination.</small><input id="link" value="${esc(prefs.chat)}"></label>
    <div class="between wrap">${btn('setLink','check','Save link','','bordered')}${btn('data','folder-open','Open local data','','bordered')}</div>
    <hr><div id="updates" class="stack"><div class="between"><h3>Launcher updates</h3><small>v${version}</small></div>
    <p>Checks GitHub at launch and every 4 hours. Install when ready to restart Cuebook.</p><div id="status" aria-live="polite"></div><div class="row wrap">${btn('check','refresh-cw','Check for updates','','bordered')}${btn('update','download','Install & restart','','primary')}</div></div>
    <hr><small>DM Sans · SIL Open Font License. Lucide icons · ISC and MIT licenses.</small>
    <div class="row">${btn('licenses','file-text','View licenses','','mini')}${btn('guide','circle-help','Quick guide','','mini')}</div>`,'settings');
  updateControls();
  if(updates)$('#updates').scrollIntoView({block:'center'});
}
function toggle(key){return `<button role="switch" class="chip ${prefs[key]?'active':''}" aria-checked="${prefs[key]}" aria-label="${key==='player'?'Listening example':'Reduce motion'}" data-a="toggle:${key}">${prefs[key]?'On':'Off'}</button>`}
function updateControls(){
  const busy=['checking','downloading'].includes(update.status);
  $('#updateLink').hidden=!update.version;
  if(!$('#status'))return;
  $('#status').textContent=({checking:'Checking GitHub…',available:'Version '+update.version+' is available.',current:'You’re up to date.',failed:'Could not finish the update. '+(update.text||''),downloading:'Downloading and verifying the new release…'})[update.status]||'';
  const install=$('#updates [data-a=update]');
  install.hidden=!update.version;
  install.disabled=busy;
  $('#updates [data-a=check]').disabled=busy;
}
function resize(){
  const z=prefs.scale/100;
  document.body.style.zoom=z;
  document.body.style.setProperty('--vh',window.innerHeight/z+'px');
  document.body.classList.toggle('compact',window.innerWidth/z<770);
  document.body.classList.toggle('tiny',window.innerWidth/z<580);
  document.body.classList.toggle('reduced',prefs.motion);
}
function cancelWheel(){
  if(!wheel)return;
  const {box,button}=wheel;
  wheel=null;box.remove();button.focus();
}
function scalePicker(){
  if(wheel)return cancelWheel();
  const values=[85,90,95,100,105,110,115,120,125,130,140,150];
  const button=$('.picker>button'), box=document.createElement('div');
  box.className='wheel';box.tabIndex=0;box.role='listbox';
  box.setAttribute('aria-label','App scale');
  box.innerHTML='<div class="options"><div>'+values.map(v=>'<span role="option" id="o'+v+'">'+v+'%</span>').join('')+'</div></div>';
  button.parentElement.append(box);wheel={box,button};
  let idx=values.indexOf(prefs.scale),start,prev,delta=0,scrolled=0;
  function move(to){
    idx=Math.max(0,Math.min(values.length-1,to));
    box.classList.toggle('moreTop',idx>0);box.classList.toggle('moreBottom',idx<values.length-1);
    box.querySelector('.options>div').style.transform='translateY('+(35-idx*40)+'px)';
    box.setAttribute('aria-activedescendant','o'+values[idx]);
    box.querySelectorAll('span').forEach((s,i)=>s.setAttribute('aria-selected',i===idx));
  }
  function commit(){
    prefs.scale=values[idx];save('preferences');cancelWheel();resize();button.querySelector('span').textContent=prefs.scale+'%';
  }
  box.onwheel=e=>{e.preventDefault();if(Date.now()-scrolled<100)return;scrolled=Date.now();move(idx+Math.sign(e.deltaY))};
  box.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();commit();return}
    if(e.key==='Tab'||e.key==='Escape'){e.preventDefault();e.stopPropagation();cancelWheel();return}
    const next={Home:0,End:values.length-1,ArrowUp:idx-1,ArrowDown:idx+1}[e.key];
    if(next!==undefined){e.preventDefault();move(next)}
  };
  box.onpointerdown=e=>{start=e.clientY;prev=idx;delta=0;box.setPointerCapture(e.pointerId)};
  box.onpointermove=e=>{if(!box.hasPointerCapture(e.pointerId))return;delta=start-e.clientY;move(prev+Math.round(delta/(40*prefs.scale/100)))};
  box.onpointerup=e=>{if(Math.abs(delta)<6){const r=box.getBoundingClientRect();move(idx+Math.round((e.clientY-r.top-r.height/2)/(40*prefs.scale/100)));commit()}};
  move(idx);box.focus();box.scrollIntoView({block:'nearest'});
}
function confirmRemove(title,action){
  show(title,`<p>You can undo this deletion until you remove another item of the same kind.</p>${btn('confirm','trash-2','Remove','','primary')}`);
  $('[data-a=confirm]').onclick=()=>{action();closeModal();render();notice('Removed · Undo from the bottom of this view')};
}
function quickGuide(){
  show('Quick guide',`<h3>1 · Hear it</h3><p>Click a timestamp on On the Dial to hear a musical change and reveal its cue. Press Ctrl+K to search the library.</p><h3>2 · Try it in Suno</h3><p>Click the wording to copy it. The plus adds it at your last cursor position in the draft. Put overall sound in Styles and section directions in Lyrics. Use parentheses for a possible backing reply.</p><h3>3 · Compare two takes</h3><p>Keep the model and words steady. Change one cue. Under How to use, record what worked or missed the mark. Use My taste to refine the suggestion.</p><h3>4 · Bring a song</h3><p>Choose Analyze in chat to copy a request and attach a track in Codex. Review incoming notes in My taste. Your drafts and preferences save automatically on this PC.</p>${btn('close','check','Got it','','primary')}`);
}
function findEntry(key){
  return key.startsWith('@')?[...taste.entries,...pending()].find(n=>n.uid===key.slice(1)):byId[key];
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');
  if(!b)return;
  const [act,key]=b.dataset.a.split(':');
  const item=key?findEntry(key):null;
  switch(act){
    case 'tab': if(key!=='lib')audio.pause();go(key);break;
    case 'guide':quickGuide();break;
    case 'close':dismissModal();break;
    case 'discard':closeModal();break;
    case 'continue':$('#discard').remove();break;
    case 'chat':send('chat',prefs.chat);break;
    case 'category':cat=key;ws.cat=cat;query='';save();render();break;
    case 'fav':
      ws.favs=fav(key)?ws.favs.filter(i=>i!==key):[key,...ws.favs];save();
      if(cat==='saved')render(true);else{
        b.classList.toggle('starred',fav(key));b.title=fav(key)?'Remove from saved':'Save technique';b.setAttribute('aria-label',b.title);
        $('[data-a="category:saved"] small').textContent=ws.favs.length;
      }
      notice(fav(key)?'Saved to bookmarks':'Removed from saved');break;
    case 'detail':case 'why':detail(item);break;
    case 'copy':send('copy',item.cue);break;
    case 'add':insert(item);break;
    case 'source':send('source',sources[key][1]);break;
    case 'play':if(audio.paused)play();else audio.pause();break;
    case 'jump':audio.currentTime=chapters.find(c=>c[2]===key)[0];play();
      $('#sample').innerHTML='<div style="margin-top:12px">'+snip(item.cue,key)+'</div>';break;
    case 'yes':case 'no':
      noteForm({track:draft.name==='Untitled song'?'':draft.name,note:item.title+(act==='yes'?' worked well':' missed the mark'),cue:item.cue,field:item.field,confirmed:true,avoid:act==='no'});break;
    case 'new':startDraft();break;
    case 'trial':startDraft({name:item.title,styles:item.cue,context:'EDM, hip-hop, hybrid trap, instrumental',notes:trials[key]});break;
    case 'duplicate':startDraft({name:(draft.name||'Untitled song').slice(0,93)+' · Copy',styles:draft.styles,lyrics:draft.lyrics,context:draft.context,exclude:draft.exclude,notes:draft.notes});break;
    case 'lists':savedLists();break;
    case 'saveList':
      if(!draft.exclude.trim())notice('Enter some exclusions first.');
      else noteForm({track:draft.name,note:'Exclusions for '+(draft.name||'this draft'),field:'exclude',cue:draft.exclude,confirmed:true});
      break;
    case 'song':draft=ws.songs.find(d=>d.id===key);ws.current=key;save();render();break;
    case 'field':if(draft[key].trim())send('copy',draft[key]);else notice('Write something in '+contextLabel(key)+' first.');break;
    case 'browse':cat=key;query='';go('lib');$('#search').focus();break;
    case 'deleteDraft':confirmRemove('Remove this draft?',()=>{
      ws.deleted=draft;ws.songs=ws.songs.filter(d=>d!==draft);if(!ws.songs.length)ws.songs.push(fresh());draft=ws.songs[0];ws.current=draft.id;save();
    });break;
    case 'undoDraft':draft=ws.deleted;delete ws.deleted;ws.songs.unshift(draft);ws.current=draft.id;save();render();break;
    case 'note':noteForm();break;
    case 'edit':noteForm(taste.entries.find(n=>n.uid===key));break;
    case 'remove':confirmRemove('Remove this note?',()=>{
      taste.deleted=taste.entries.find(n=>n.uid===key);taste.entries=taste.entries.filter(n=>n.uid!==key);save('taste');
    });break;
    case 'undoNote':taste.entries.unshift(taste.deleted);delete taste.deleted;save('taste');render();break;
    case 'review':noteForm(pending().find(n=>n.uid===key),true);break;
    case 'skip':taste.reviewed.push(key);save('taste');render(true);break;
    case 'reload':send('inbox');notice('Checked the local suggestions file');break;
    case 'target':case 'use':
      b.parentElement.querySelectorAll('button').forEach(el=>{el.classList.toggle('active',b===el);el.setAttribute('aria-pressed',b===el)});break;
    case 'explain':show('How it learns','<p>Just remember stores a moment for reference. Recommend and Avoid count as votes for the exact wording you saved.</p><p>Matching genre and mood words give a vote more weight. General preferences apply to all songs. Positive totals appear in Prompt builder. A negative total flags the wording if you use it.</p><p>Save both takes when you disagree with an earlier result, or edit the old note. You can review suggestions from chat before they count.</p>');break;
    case 'handoff':case 'listen':chatRequest(act==='listen');break;
    case 'launch':if($('#request').value.trim()){send('copy',$('#request').value);send('chat',prefs.chat);closeModal()}break;
    case 'settings':case 'updates':settings(act==='updates');break;
    case 'setLink':{
      const value=$('#link').value.trim();
      if(!/^codex:\/\/threads\/(?:new|[a-f\d-]{36})(?:\?.*)?$/i.test(value))return notice('Use a codex://threads/ link copied with Ctrl+Alt+L.');
      prefs.chat=value;save('preferences');notice('Chat link saved');break;
    }
    case 'toggle':prefs[key]=!prefs[key];save('preferences');resize();b.classList.toggle('active',prefs[key]);b.setAttribute('aria-checked',prefs[key]);b.textContent=prefs[key]?'On':'Off';if(key==='player'){audio.pause();render(true)}break;
    case 'scale':scalePicker();break;
    case 'update':case 'check':case 'data':case 'licenses':send(act);break;
  }
});
document.addEventListener('pointerdown',e=>{if(wheel&&!wheel.box.contains(e.target)&&!wheel.button.contains(e.target))cancelWheel()},true);
document.addEventListener('input',e=>{
  const el=e.target,k=el.id;
  if(k==='search'){query=el.value;results();$('.page').scrollTop=0}
  if(k==='seek')audio.currentTime=Number(el.value);
  if(['name','styles','lyrics','context','exclude','notes'].includes(k)){
    draft[k]=el.value;
    if(k==='name')$('#songList').innerHTML=updateDraftList();
    if(k==='lyrics'||k==='styles'){
      draft.cursor[k]=el.selectionStart;
      if(k==='styles')countStyles();
      else $('#lyricsCount').textContent=el.value.length+' characters';
    }
    save();if(k!=='notes'&&k!=='name')showSuggestions();
  }
});
document.addEventListener('focusout',e=>{
  const k=e.target.id;
  if(k==='lyrics'||k==='styles'){draft.cursor[k]=e.target.selectionStart;save()}
});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey&&e.key.toLowerCase()==='k'&&!modal.open){
    e.preventDefault();cat='all';query='';go('lib');$('#search').focus();
  }
});
modal.oncancel=e=>{e.preventDefault();dismissModal()};
window.onresize=()=>{if(prefs)resize()};
function acceptInbox(rows){
  if(!Array.isArray(rows))return notice('Suggestions must be a JSON list.');
  const valid=rows.filter(n=>n&&typeof n.uid==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(n.uid)&&['track','context','note','cue'].every(k=>typeof n[k]==='string')&&Object.hasOwn(fieldNames,n.field));
  const next=valid.map(n=>({...n,confirmed:true,avoid:n.avoid===true}));
  if(JSON.stringify(inbox)!==JSON.stringify(next)){
    inbox=next;
    if(current==='taste'&&!modal.open)render(true);
    if(pending().length)notice('Listening suggestions ready in My taste');
  }
  if(valid.length<rows.length)notice('Some notes need a valid ID, song, observation, context, field and cue.');
}
window.chrome.webview.addEventListener('message',({data:m})=>{
  if(m.type==='init'){
    version=m.version;dataPath=m.data;
    prefs={scale:100,player:true,motion:false,chat:'codex://threads/new',...m.prefs};
    ws={songs:[fresh()],favs:[],...m.workspace};
    for(const song of [...ws.songs,ws.deleted].filter(Boolean)){
      song.exclude??='';song.notes??='';song.cursor??={};
    }
    taste={entries:[],reviewed:[],...m.taste};
    draft=ws.songs.find(d=>d.id===ws.current)||ws.songs[0];
    cat=ws.cat||cat;current=ws.tab||current;
    resize();render();
  }
  if(m.type==='copied')notice('Copied to clipboard');
  if(m.type==='error')notice(m.text,true);
  if(m.type==='update'){update={...update,...m};if(m.status==='current')delete update.version;updateControls()}
  if(m.type==='inbox')acceptInbox(m.entries);
});
send('ready');


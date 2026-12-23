// Match confirmed listening notes against the draft's mood and genre.
// A blank context means the user explicitly chose a general preference.
function words(text) {
  return new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(w=>w.length>2 && !['the','and','for','with','that','from','this','into','over'].includes(w))||[]);
}
function recommend(notes, context) {
  const tokens=words(context);
  const results=new Map();
  for (const n of notes) {
    if(!n.confirmed || !n.cue) continue;
    const matches=[...words(n.context)].filter(w=>tokens.has(w));
    if(n.context.trim() && !matches.length && !context.toLowerCase().includes(n.context.trim().toLowerCase())) continue;
    const key=n.field+':'+n.cue.toLowerCase().trim();
    const record=results.get(key)||{score:0,reasons:[],note:n};
    const vote=(n.avoid?-1:1)*(1+Math.min(3,matches.length));
    record.score+=vote;
    if(vote>0) record.note=n;
    record.reasons.push((n.avoid?'Avoid · ':'')+n.note+(n.track?' — '+n.track:'')+(n.context?' ('+n.context+')':''));
    results.set(key,record);
  }
  return [...results.values()].sort((a,b)=>b.score-a.score);
}

// Starter ideas stay distinct from preferences the listener has confirmed.
const associations=[
  [/sax|horns?|brass/i,['fill','solo','counter','sax']],
  [/radio|lo.fi|old speaker|broadcast/i,['radio','wide','phone']],
  [/tape|retro|vintage|nostalg|vinyl/i,['cassette','vinyl','delay']],
  [/build|drums?|climax|explos|anthem/i,['build','stop','drop']],
  [/quiet|intimate|gentle|whisper/i,['breathy','whisper','room']],
  [/dark|cinema|haunt|sad|melanchol/i,['trip','swell','crescendo']],
  [/spoken|talk|narrat/i,['spoken','narrate']],
  [/backing|ad.lib|echo|duet/i,['echo','call','harmony']],
  [/blues/i,['blues','rasp','behind']],
  [/soul|r&b|gospel/i,['soul','harmony','runs']],
  [/rock|guitar|punk/i,['rock','width','build']],
  [/jazz|swing/i,['swing','bass','sax']],
  [/heavy|metal/i,['half','growl','breakdown']],
  [/funk|groove/i,['sync','behind','riff']],
  [/trip.hop|breakbeat/i,['trip','half','distance']]
];
function starterIdeas(text){
  return [...new Set(associations.filter(([pattern])=>pattern.test(text)).flatMap(([,ids])=>ids))];
}

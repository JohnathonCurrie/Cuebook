const groups = {
  form:['Song structure','list-music','#ff997e'],
  voice:['Vocal directions','mic-vocal','#c5a0ff'],
  words:['Lyric formatting','type','#92baff'],
  parts:['Instrument roles','guitar','#67d5bf'],
  flow:['Builds & transitions','audio-waveform','#ffbc78'],
  fx:['Sound & effects','radio','#ef96be'],
  style:['Genre & groove','disc-3','#a9cd7a'],
  fix:['Troubleshooting','wrench','#e8bc78']
};
const sources = {
  sliders:['Creative sliders · Suno','https://help.suno.com/en/articles/6141377'],
  variety:['Variety & Max Mode · Suno','https://help.suno.com/en/articles/13924481'],
  exclude:['Exclude styles · Suno','https://help.suno.com/en/articles/3161921'],
  cue:['Production cues · Suno','https://help.suno.com/en/articles/15140993'],
  words:['Creator technique · community','https://www.reddit.com/r/SunoAI/comments/1tulmvt/day_9_of_resharing_my_suno_ai_dirty_tricks/'],
  spoken:['Creator technique · community','https://www.reddit.com/r/SunoAI/comments/1qc65rw/best_ways_to_add_spoken_parts_to_songs/'],
  glossary:['Musical vocabulary · Suno','https://help.suno.com/en/articles/9010177'],
  rhythm:['Songwriting · Berklee','https://college.berklee.edu/news/2273/berklee-riffs-natural-music-in-language'],
  editor:['Editing · Suno','https://help.suno.com/en/articles/6141505'],
  audio:['Audio references · Suno','https://help.suno.com/en/articles/6141569']
};
// Each row has a stable key, name, purpose, clipboard text and placement advice.
const library=[];
function section(group,field,source,rows) {
  for (const row of rows.trim().split(/\n(?=[a-z]+\|)/)) {
    const [id,title,desc,cue,tip,ref]=row.split('|');
    library.push({id,group,field,title,desc,cue,tip,source:ref||source});
  }
}
section('form','lyrics','cue',`
intro|Intro|Set the scene before the first line.|[Intro]|Leave a blank line before the verse for an instrumental opening. Try adding a single instrument to the cue.
verse|Verse|Tell the story with a changing lyric.|[Verse 1]|Use a fresh verse number for new words. Keep a similar rhythm when you want the melody to repeat.
pre|Pre-chorus|Build anticipation just before the hook.|[Pre-Chorus]|Try two shorter lines that climb in pitch. Save the longest vowel for the chorus.
chorus|Chorus|Bring back the central idea and melody.|[Chorus]|Write the actual words again each time. Give your hook space by shortening the line before it.
post|Post-chorus|Let a short refrain follow the main hook.|[Post-Chorus]|Try a repeated phrase or a wordless melody. A post-chorus works well when the main chorus is dense.
bridge|Bridge|Introduce a contrast before the final return.|[Bridge]|Change the perspective, chords or vocal texture. Let the final chorus resolve the tension.
break|Instrumental break|Give the singer a rest while the band plays.|[Instrumental Break]|Place this between two sung sections in Lyrics. Keep the words before and after the break so the singer has a clear place to return.
interlude|Interlude|Connect two sections with a musical passage.|[Interlude - piano echoes the verse melody]|A familiar motif connects contrasting sections. Give the lead instrument one clear task.
breakdown|Breakdown|Strip the arrangement down to its pulse.|[Breakdown - bass and kick only]|Specify what remains. Use this to clear space for a quiet line before the last chorus.
final|Final chorus|Bring the hook back with extra intensity.|[Final Chorus - layered harmonies, full band]|Repeat the original hook. Change one layer to keep the melody familiar.
outro|Outro|Wind the song down after its last refrain.|[Outro - guitar alone, let the last chord ring]|For a definite ending, try a single final chord. For precise fades use the editor.|editor
end|Hard ending|Stop all instruments together.|[End - one final hit, hard stop]|Trim the tail in the editor if the model adds another section.|editor
`);
section('voice','lyrics','cue',`
spoken|Spoken word|Deliver a line as natural speech.|[Spoken Word]|Follow with a short, uneven sentence such as “Wait. Go back a little.” Rhyming couplets can pull the delivery back into song.|spoken
whisper|Whisper|Bring the voice close and quiet.|[Verse - whispered, close to the microphone]|Use a sparse backing for the words to stay intelligible. A whisper has less pitched tone than breathy singing.
breathy|Breathy lead|Add air to a softly sung melody.|[Verse - breathy lead, gentle sustained notes]|Ask for a soft pitched melody if the take becomes spoken.
rasp|Raspy delivery|Add a rough edge to an emotional phrase.|[Chorus - gritty, raspy lead vocal]|Limit it to the hook when you want clean verses. Try a slight grain for a gentler edge.
belt|Belting|Project a powerful, ringing high note.|[Chorus - powerful belt on the final word]|Choose a word with an open vowel and leave it space. A louder arrangement alone may bury the voice.
falsetto|Falsetto|Move into a light, airy upper register.|[Post-Chorus - delicate falsetto lead]|Try a short answering phrase above a lower chest-voice line.
growl|Growl|Give a heavy section a low guttural sound.|[Breakdown - deep growled vocals]|Keep words short for clarity. For less intensity ask for restrained grit.
scream|Screamed accent|Push one line into a shout or scream.|[Screamed vocal - one line]|Return to a clean vocal cue immediately after the line.
choir|Choir|Bring in a large group of blended voices.|[Final Chorus - full gospel choir behind the lead]|Use a small harmony stack for a more intimate sound.
gang|Gang vocals|Have a group shout the hook together.|[Chorus - gang vocals in unison]|Put a short chant below the cue. Unison follows one tune, harmony adds other pitches.
harmony|Vocal harmonies|Layer different notes around the lead.|[Chorus - soft three-part backing harmonies]|Ask for harmonies on the last line to keep the rest uncluttered.
duet|Duet|Hand a section to a different singer.|[Verse 2 - female lead answers the male lead]|Label both singers in their own sections. Keep each handoff at a clear phrase boundary.
acapella|A cappella|Leave voices exposed without the band.|[Bridge - a cappella, solo voice]|Reintroduce instruments explicitly in the next cue.
adlib|Improvised ad-libs|Invite spontaneous vocal interjections.|[Final Chorus - sparse improvised ad-libs]|Give the model freedom here. For specific words, try a parenthesized reply instead.|words
`);
section('words','lyrics','rhythm',`
echo|Parentheses|Write the exact words of a backing reply.|Leave it on (leave it on)|Round brackets can encourage an echo or a backing voice. The same singer may perform both parts. Put a direction in square brackets above the line.|words
call|Call and response|Leave room for a second voice to answer.|[Call and response]\nTake me home\n(Take me home)|Shorten the lead phrase so the reply has room. Try an instrumental answer instead of a second voice.|words
comma|Comma|Suggest a small breath inside a line.|I tried, I really tried|Say the line aloud. Put the comma where you naturally take a breath. Timing varies.
ellipsis|Ellipsis|Let the end of a thought linger.|I thought you knew…|A trailing thought may sound hesitant. Use an explicit rest cue when the band should also stop.
dash|Em dash|Create a break or sudden change of thought.|I wanted you — to stay|If you hear an awkward gap, try a line break or a comma.
question|Question|Give a phrase a questioning inflection.|Do you remember me?|Try a rising melodic cue if the punctuation makes little difference.
emphasis|Emphasis|Give one word extra emotional weight.|I said STAY!|Use capitals sparingly. If it sounds shouted, put the important word at the end of a shorter line.
repeat|Repetition|Turn a simple word into a rhythmic hook.|Stay, stay, stay|Write out the intended repetitions. Change the final phrase to resolve the rhythm.
hyphen|Hyphenation|Experiment with separating syllables.|Bro-ken|Test the troublesome word in a short section. Revert if it sounds chopped or changes the pronunciation.
vowel|Held vowel|Experiment with a longer sung note.|Staaay|Repeated letters can produce unusual pronunciation. A sustained-note direction above the normal spelling is another option.
line|Line breaks|Group the words into singable phrases.|I tried to let you go\nBut I still turn around|One phrase per line helps you see the breathing points. Compare the stressed beats in each verse.
breath|Blank line|Separate one thought from the next.|I held my breath\n\nThen I heard your voice|An empty line suggests space. Use the editor for an exact gap.
`);
section('parts','lyrics','glossary',`
fill|Saxophone fill|Slip a few notes between vocal lines.|[Verse 2 - short tenor sax fills between vocal lines]|A fill occupies a gap. If the sax plays throughout, remove it from Styles and introduce it here. Swap in guitar or piano for the same role.
riff|Riff|Repeat a recognizable rhythmic figure.|[Verse - short repeating electric guitar riff]|A riff can support the voice throughout a section. Ask for a fill if you only want an occasional reply.
hook|Instrumental hook|Give listeners a melody to remember.|[Post-Chorus - catchy repeating alto sax hook]|A hook is the memorable idea. A riff becomes a hook if it is the part people remember.
solo|Saxophone solo|Let the sax take the lead over the groove.|[Instrumental Break - two-bar tenor sax solo over bass and drums]|Place after the chorus. Follow with a vocal return and sax exit. Two bars of 4/4 last five seconds at 96 BPM. Exact length may need editing.
counter|Counter-melody|Weave a second tune around the singer.|[Chorus - quiet sax counter-melody beneath the lead vocal]|It plays alongside the singer. Use fills to keep the parts from overlapping.
answer|Instrumental response|Answer a vocal phrase with an instrument.|[Tenor sax answers the last sung line with three notes]|Mention the phrase it answers. A repeated response can turn into a hook.
swell|Instrument swell|Fade a sustained note up behind the band.|[Bridge - soft string swells under the vocal]|A swell changes loudness. A rising melody changes pitch.
exit|Instrument exit|Clear space when the singer returns.|[Final Chorus - sax drops out, lead vocal returns]|Specify what takes over. Try editing the affected region if the instrument lingers.
bass|Walking bass|Move between chords with steady steps.|[Verse - walking upright bass in quarter notes]|Try this with swing drums and sparse piano chords. For a more static feel, hold one bass note.
sax|Saxophone colors|Choose a sax tone for a brief passage.|[Interlude - warm, smoky tenor saxophone]|Try soprano for a high, clear line, alto for brightness, tenor for warmth or baritone for a low growl.
`);
section('flow','lyrics','cue',`
build|Drum & guitar build|Increase energy without speeding up.|[Pre-Chorus - rolling toms build as muted guitar opens into eighth-note strums]|Add more notes per beat while keeping the pulse steady. Save the crash cymbal for the chorus.
stop|One-beat stop|Create silence just before the band hits.|[Full band stops for one beat]|Put this between sections. A vocal pause leaves the band playing. Use a timeline edit for exact silence.|editor
drop|Full-band return|Land the chorus together on beat one.|[Chorus - full band hits together on the downbeat]|Make the preceding section sparse so the entrance feels bigger.
roll|Snare roll|Build tension with increasingly fast hits.|[Build - snare roll doubles in density]|Keep the bass steady. End with a brief rest or a crash.
crescendo|Crescendo|Gradually increase the volume.|[Bridge - gradual crescendo from soft to powerful]|Name the quiet start and loud destination. Add one layer at a time for a thicker sound.
riser|Cymbal swell|Wash into the next section.|[Rising cymbal swell into the chorus]|A reverse cymbal gives a sucking-in effect. A crash emphasizes the arrival.
half|Half-time switch|Make a section feel heavier and slower.|[Bridge - half-time drums, same tempo]|With a steady 4/4 pulse, move the main snare accent to beat three.
cut|Vocal pause|Let the instrumental carry a brief gap.|[Vocals pause, bass and drums continue]|Try this for a breath without losing the groove. For silence ask the full band to stop.
fade|Fade out|Let the last refrain recede.|[Outro - repeat the hook and gradually fade out]|For a precise fade length use the fade handle in the song editor.|editor
`);
section('fx','lyrics','cue',`
radio|AM radio intro|Start with a small, distant speaker sound.|[Intro - tiny mono AM radio, thin midrange, faint hiss]|Keep this local to the intro. Follow with a clear stereo reveal. Ask for only the vocal to be filtered if the band should stay clear.
wide|Stereo reveal|Open a thin intro into a full, wide mix.|[Verse 1 - radio filter clears, full bass and wide stereo return]|Repeat the opening phrase in the new texture so the change is easy to hear.
phone|Telephone voice|Thin out one voice while the band stays clear.|[Spoken Interlude - narrow telephone filter on the voice only]|Give the band its own clean direction. Filter a separate vocal track if it affects the whole mix.
distance|Through the wall|Make the band sound like it’s in another room.|[Intro - distant music through a wall, muffled highs and soft room reflections]|A wall dulls treble. For a small radio also remove the deep bass.
`);
section('fx','styles','glossary',`
cassette|Cassette tape|Give a track a worn, wavering texture.|Warm cassette saturation, gentle pitch wobble, soft tape hiss|Wow is slow pitch drift. Flutter is faster. Keep them subtle for stable singing.
vinyl|Vinyl warmth|Add the texture of an old record.|Soft vinyl crackle, rounded transients, warm analog tone|Ask for surface noise sparingly. Test whether the rounded attack alone gives the warmth you want.
room|Room reverb|Place the group in a small live space.|Short natural room reflections, clear close lead vocal|Use a long hall tail for grandeur. Short reflections help keep fast lyrics clear.
delay|Slapback echo|Put a single quick reflection behind a voice.|Dry lead vocal with a short slapback echo|Try this with rockabilly or vintage soul. Repeating delays can obscure dense lyrics.
width|Wide guitars|Spread rhythm guitars across the mix.|Double-tracked rhythm guitars panned wide, vocal centered|Use a single guitar in the verse for contrast. Keep the low end centered.
`);
section('style','styles','glossary',`
soul|Southern soul|Leave space for a grainy, relaxed lead.|Southern soul, warm organ, clean guitar replies, laid-back backbeat, grainy low vocal|Try 96 BPM. Listen to whether the organ or the relaxed vocal is doing more for the feeling.
rock|Indie rock|Set tight verses against wide choruses.|Indie rock, straight eighth-note bass, dry snare, muted verses and wide overdriven choruses|Keep the same lyrics when comparing genres. Listen for how the snare and vocal attack change.
trip|Trip-hop|Build a dark, spacious, slow-moving groove.|Trip-hop, dusty breakbeat, deep sustained bass, muted electric piano, close breathy vocal|At the same tempo as a rock track, a half-time feel can sound much slower.
blues|Blues rock|Combine expressive bends with a live backbeat.|Late-night blues rock, 92 BPM, clean guitar bends, warm bass, raw baritone vocal|Move from clean to overdriven guitar only in the chorus to create lift.
swing|Swing|Give pairs of notes a long-short pulse.|Relaxed swing feel, brushed drums, walking bass|Compare with straight eighth notes at the same BPM. A shuffle emphasizes a rolling triplet feel.
sync|Syncopation|Shift accents away from the strong beats.|Syncopated bass and clipped offbeat guitar over a steady kick|Keep one part predictable so the offbeat accents stand out.
behind|Behind the beat|Let a voice lean back against the drums.|Relaxed vocal phrasing slightly behind the beat|Ask for phrasing ahead of the beat to introduce urgency.
runs|Melisma|Sing several pitches on a single vowel.|Soulful vocal runs on the last vowel of each refrain|A sustained note stays on one pitch. Melisma travels through several.
legato|Legato|Connect notes into a smooth phrase.|Flowing legato melody with gentle slides between notes|For short separated notes ask for staccato. A smooth pitch slide is portamento.
vibrato|Vibrato|Let a held note gently waver.|Steady sustained notes with subtle vibrato near the ends|Delay the vibrato for a straighter opening tone.
`);
section('fix','styles','editor',`
simple|Too many vocal runs|Keep the melody direct and intelligible.|Mostly syllabic singing, one note per syllable, minimal ornamentation|Shorten dense lines first. Compare the same chorus before and after changing this direction.|rhythm
rush|Rushed words|Make space around the stressed syllables.|Measured vocal phrases with clear breathing space between lines|Speak the line to a steady beat. Remove filler words where the singer rushes. Match the stress pattern of the best verse.|rhythm
tune|Wrong melody|Give Suno the tune you already hear.|Follow the hummed melody and phrasing in the attached recording|Record a clean voice memo of your own hook. Attach it as audio in Suno and use this phrase with your style description.|audio
flat|Flat chorus|Make the arrival feel larger.|Restrained sparse verses, rising pre-chorus, wide full-band hook|Remove a layer from the preceding verse before adding more to the chorus. Compare the transition.
sheen|Too polished|Ask for a more human performance.|Live room take, natural dynamics, slight timing variations, restrained processing|Try changing the room and delivery before adding noise or distortion.
`);
section('fix','lyrics','editor',`
leak|Sax plays everywhere|Confine a lead part to one gap.|[Instrumental Break - brief sax solo, then return to guitar alone]|Leave sax out of the global Styles field. If it still appears early, add a separate part over selected bars in Studio where available.
narrate|Speech turns melodic|Break the rhythm of the words.|[Spoken Interlude - dry conversational narration]\nWait. Did you hear that?|Use uneven sentences, avoid rhyming pairs and thin out the backing. Replace just this section if the take is close.|spoken
`);
section('parts','styles','glossary',`
deepguitar|Deep raspy guitar|Give distorted rhythm guitar a deep growl with real weight behind it.|Deep, low-tuned high-gain electric rhythm guitar, thick saturated distortion, rich low-midrange body, deep raspy growling texture, heavy sustained power chords, tightly articulated palm-muted riffs, reinforced by a powerful bass guitar doubling the main riff. Dense, aggressive and full-bodied tone.|High gain gives the guitar its rasp. Low tuning and bass playing the same riff give it weight. If the guitar sounds gritty but thin, keep the bass doubling and let the chords ring between muted hits.
shortguitar|Deep raspy guitar · short|Add the same guitar tone to a Styles prompt you already like.|Deep low-tuned distorted electric guitar, thick raspy growl, heavy low-midrange saturation, bass-doubled riffs.|Use this version when the genre and groove are already set. Choose one guitar description. Stacking both can give guitar too much space.
`);
section('parts','lyrics','cue',`
guitarentry|Growling guitar entrance|Bring in the guitar and bass together after a quieter passage.|[Deep distorted guitar enters with a thick, low-register growling riff, reinforced by heavy bass]|Place this above the first section that needs weight. For a late entrance, leave guitar out of the opening description.
guitarbuild|Palm-muted guitar build|Make short, gritty guitar hits build alongside the drums.|[Build-up - aggressive palm-muted guitar chugs, deep raspy distortion, progressively heavier drums]|Palm muting cuts each hit short. Let the chords ring out at the drop so the change feels bigger without speeding up.
guitardrop|Heavy guitar drop|Open the muted riff into a wall of sustained chords.|[Explosive entrance - massive low-tuned distorted guitars, thick sustained power chords, growling bass locked tightly with the guitar riff]|Place this at the payoff. Keep the preceding bar sparse so the bass and open chords land together.
guitarbreak|Low guitar break|Give the rhythm guitar a featured passage between sections.|[Instrumental break - heavy melodic rhythm guitar riff, deep saturated distortion, powerful raspy low-end growl, driving bass and drums]|A featured rhythm riff can carry the melody while staying low. Asking for a solo can send the guitar up into a much higher register.
`);
section('flow','styles','cue',`
variation|Instrumental variation|Try a full instrumental prompt with a changing intro and a beat switch under the lead.|150 BPM aggressive electronic hip-hop and hybrid trap instrumental. Open with a dry, looping mouth-like synth chop. Every two bars, change the focus. Filter the chop, punch in a gritty 808, then pull it back for a short, low sax-like synth reply. Build tension on one repeated note. Deep, raspy low-tuned electric guitar takes the lead in short, punchy phrases with breathing space. Hold back the full hip-hop drums and bass until the guitar has had a turn. A low horn fill answers the guitar. Switch the kick and snare pattern while the last guitar note is still ringing. Ride that new groove for eight bars, then bring back the opening chop over heavier bass.|Paste this into Styles and leave Lyrics empty. If you see an Instrumental switch, turn it on. At 150 BPM in 4/4, two bars last about three seconds. The timing is a target. Listen for each sound giving way to the next, then for the guitar carrying across the beat switch.
onebuild|One-note build|Raise tension while the tempo stays steady.|Repeat one clipped synth note with increasing intensity, opening the filter and building drum rolls, then cut to a sparse lead|The pitch stays fixed while the sound gets brighter and the drums get busier. A sudden thin section can make the lead feel exposed and close.
beatswitch|Beat switch under a held note|Connect two grooves without stopping the lead.|Switch the kick and snare pattern beneath the last ringing guitar note, keeping the tempo steady and the sustain unbroken|Name what carries on and what changes. With vocals, try switching the drums while the singer holds the last word. Keep the new groove long enough to settle in.
`);
section('fx','styles','glossary',`
mouthchop|Mouth-like synth chop|Open with a repeating sound that resembles mouth percussion.|Dry, percussive synth chops with a vowel-shaped formant filter, looping alone before the filter shifts|A formant filter gives a synth a mouth-like shape. For an instrumental, describe the synth instead of spelling out syllables that could be sung.
basspunch|Gritty 808 entrance|Give the bass a short spotlight and leave room for a reply.|A deep saturated 808 punches through the sparse intro, then drops out for a brief instrumental reply|The saturation adds a rough edge to the low bass. Pull it away again so its next hit has weight.
`);
section('parts','styles','glossary',`
lowreply|Low sax-like reply|Slip a short, reedy fill into a gap in the lead.|A brief, low baritone sax-like synth fill answers the lead, then falls silent before the beat changes|A fill fits in a gap. A solo takes over the section. For an acoustic sound, swap the synth for a baritone saxophone.
`);
section('parts','styles','glossary',`
guitarspot|Occasional deep guitar|Bring in a heavy guitar for a few phrases and give the lead back to the synth.|Occasional bursts of deep low-tuned distorted electric guitar with a thick raspy growl, heavy low-midrange saturation and bass-doubled riffs, appearing briefly before disappearing completely|Separate tone from role. Keep the low tuning and bass doubling for depth. Specify when the guitar leaves so it can return with impact. For a single entrance, use a section cue instead.
`);
section('flow','styles','cue',`
evolving|Evolving instrumentation|Try a full instrumental with changing lead instruments and short bursts of guitar.|High-velocity aggressive EDM and hip-hop fusion at 150 BPM. Dynamic, constantly evolving instrumental arrangement with contrasting sections. Punchy electronic kicks, rapid trap hi-hat rolls, explosive snare cracks and deeply saturated 808 sub-bass. Rhythmic synth chops, snarling electronic bass, deep brass-like stabs and gritty digital textures alternate as featured instruments. Occasional bursts of deep low-tuned distorted electric guitar with a thick raspy growl, heavy low-midrange saturation and bass-doubled riffs, appearing briefly before disappearing completely. Unexpected beat switches, rhythmic variations, stripped-back breakdowns, dramatic pauses and explosive returns. Introduce fresh musical ideas throughout the entire track. Each returning section features a different lead instrument, altered rhythm or new melodic variation. Cohesive but unpredictable progression. Entirely instrumental.|Leave Lyrics blank and Vocal Gender unset. Use the Instrumental switch if available. Compare the middle and last sections. Does the guitar step aside? Does the beat change when the lead returns?|sliders
rotate|Trade the lead|Keep a familiar idea while different instruments take turns playing it.|Trade the hook between clipped synths, low brass and short bursts of guitar. Let each lead drop out completely when the next takes over.|Name the sound that leaves as well as the one that enters. Try this when a good guitar tone has taken over the whole song.
returnchange|Vary the return|Make the later sections develop beyond the intro.|Each time the hook returns, keep its identity but change the drum pattern, featured instrument or melodic phrasing.|Pick the source of repetition first. If the melody is fine, change only the drums. If the rhythm works, pass the hook to another instrument.
`);
section('fix','styles','variety',`
repetition|Too repetitive|Keep the tone you like and vary the arrangement across the whole track.|Contrasting sections with alternating leads, sparse breakdowns, unexpected beat switches and a transformed final return|Change the prompt first and hold the sliders steady. Style Influence guides how closely Suno follows Styles. If the next take still loops, keep the wording and try Weirdness at 50%. Variety can change your style prompt between takes. Leave it off during this comparison.
`);
section('fix','exclude','exclude',`
novocals|Unwanted vocals|Keep the instrumental free of singing and spoken lines.|Vocals, singing, rapping, spoken word, vocal chops, vocal samples, chanting, choir|Use Exclude styles and leave Lyrics blank. A mouth-like synth can give a percussive effect without a singer. Remove these exclusions when you want vocals or background voices.
`);
const techniqueSets={
  guitar:['deepguitar','shortguitar','guitarspot','guitarentry','guitarbuild','guitardrop','guitarbreak'],
  arrangement:['variation','mouthchop','basspunch','lowreply','onebuild','beatswitch','evolving'],
  development:['evolving','guitarspot','rotate','returnchange','repetition','novocals']
};
const byId=Object.fromEntries(library.map(item=>[item.id,item]));

// ===== Notebros JS =====
const notesInput = document.getElementById('notesInput');
const summaryOut = document.getElementById('summaryOut');
const bulletsOut = document.getElementById('bulletsOut');
const cardsOut = document.getElementById('cardsOut');
const kwList = document.getElementById('kwList');
const downloadBtn = document.getElementById('downloadBtn');
const themeBtn = document.getElementById('themeBtn');
const listenBtn = document.getElementById('listenBtn');
const genSummaryBtn = document.getElementById('genSummary');
const genBulletsBtn = document.getElementById('genBullets');
const genCardsBtn = document.getElementById('genCards');
const manualKeywordsEl = document.getElementById('manualKeywords');
const extraStopEl = document.getElementById('extraStopwords');
const topKEl = document.getElementById('topK');
const summaryLenEl = document.getElementById('summaryLen');
const minSentLenEl = document.getElementById('minSentLen');
const cardCountEl = document.getElementById('cardCount');
const applySettingsBtn = document.getElementById('applySettings');
const resetBtn = document.getElementById('resetBtn');

let settings = { manualKeywords: [], extraStopwords: [], topK: parseInt(topKEl.value,10)||8 };
const defaultStop = new Set(['the','and','a','to','of','in','is','it','that','we','for','you','with','on','are','this','as','be','or','by','an','if','at','from','they','not','but','have','has','was','will','can','i','me','my']);

function getStopwords(){const s=new Set(defaultStop);(settings.extraStopwords||[]).forEach(x=>s.add(x.toLowerCase()));return s;}
function tokenize(text){return text.toLowerCase().replace(/[^\w\s']/g,' ').split(/\s+/).filter(Boolean);}
function topKeywords(text,n){if(!text)return[];const tok=tokenize(text);const freq={};const stop=getStopwords();tok.forEach(t=>{if(t.length<3)return;if(stop.has(t))return;freq[t]=(freq[t]||0)+1;});(settings.manualKeywords||[]).forEach(m=>{if(!m)return;freq[m]=(freq[m]||0)+5;});return Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);}
function shortSentences(text){return (text.match(/[^.!?]+[.!?]*/g)||[]).map(s=>s.trim()).filter(Boolean);}
function makeSummary(text,sentences=3){if(!text)return'';const sents=shortSentences(text);if(sents.length<=sentences)return sents.join(' ');const top=topKeywords(text,Math.max(6,sentences*3));const scores=sents.map(s=>{const t=tokenize(s);let sc=0;t.forEach(w=>{if(top.includes(w))sc+=1;});sc+=Math.min(1,s.length/140);return{s,sc};}).sort((a,b)=>b.sc-a.sc);const chosen=scores.slice(0,sentences).sort((a,b)=>text.indexOf(a.s)-text.indexOf(b.s));return chosen.map(c=>c.s).join(' ');}
function makeBullets(text,minLen=20){if(!text)return'';const sents=shortSentences(text);return sents.filter(s=>s.length>=minLen).map(s=>'• '+s).join('\n');}
function makeCards(text,count=5){if(!text)return[];const sents=shortSentences(text);const top=topKeywords(text,Math.max(8,count*3));const scored=sents.map(s=>{const t=tokenize(s);let sc=0;t.forEach(w=>{if(top.includes(w))sc+=1;});return{s,sc};}).sort((a,b)=>b.sc-a.sc);const selected=scored.slice(0,count).map(x=>x.s);return selected.map((s,i)=>{const title=s.split(/[,:-]/)[0].split(' ').slice(0,6).map(cap).join(' ');const keyPoints=s.split(/,| and | which | that /).slice(0,3).map(x=>x.trim());const question=`Explain in your own words: "${keyPoints[0]||s.slice(0,40)}"`;const example=`Example: ${s}`;return{title,keyPoints,question,example};});}
function cap(w){return w.charAt(0).toUpperCase()+w.slice(1);}
function renderKeywords(text){const top=topKeywords(text,settings.topK||8);kwList.innerHTML='';top.forEach(k=>{const el=document.createElement('span');el.className='kw';el.textContent=k;el.addEventListener('click',()=>{manualKeywordsEl.value=manualKeywordsEl.value?manualKeywordsEl.value+', '+k:k;alert(`Added manual keyword: ${k}`);});kwList.appendChild(el);});}
function renderSummary(text){summaryOut.textContent=makeSummary(text,parseInt(summaryLenEl.value,10));}
function renderBullets(text){bulletsOut.textContent=makeBullets(text,parseInt(minSentLenEl.value,10));}
function renderCards(text){const cards=makeCards(text,parseInt(cardCountEl.value,10));cardsOut.innerHTML='';if(!cards.length){cardsOut.textContent='No cards yet.';return;}cards.forEach((c,i)=>{const div=document.createElement('div');div.className='card';div.innerHTML=`<h4>Card ${i+1}: ${escape(c.title)}</h4><strong>Key Points:</strong><ul>${c.keyPoints.map(p=>`<li>${escape(p)}</li>`).join('')}</ul><strong>Quiz:</strong><p>${escape(c.question)}</p><strong>Example:</strong><p>${escape(c.example)}</p>`;cardsOut.appendChild(div);});}
function escape(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function buildExport(){let out='Notebros Export\n\n';out+='Notes:\n'+notesInput.value+'\n\n';out+='Top Keywords: '+(topKeywords(notesInput.value,15).join(', '))+'\n\n';out+='Summary:\n'+makeSummary(notesInput.value,parseInt(summaryLenEl.value,10))+'\n\n';const cards=makeCards(notesInput.value,parseInt(cardCountEl.value,10));out+='Cards:\n';cards.forEach((c,i)=>{out+=`Card ${i+1}: ${c.title}\nKey Points:\n- ${c.keyPoints.join('\n- ')}\nQuiz: ${c.question}\nExample: ${c.example}\n\n`;});return out;}
const DKEY='notebros_draft_v1';
function saveDraft(){const payload={notes:notesInput.value,settings:settings};localStorage.setItem(DKEY,JSON.stringify(payload));}
function loadDraft(){try{const raw=localStorage.getItem(DKEY);if(!raw)return;const parsed=JSON.parse(raw);notesInput.value=parsed.notes||'';settings=parsed.settings||settings;manualKeywordsEl.value=(settings.manualKeywords||[]).join(',');extraStopEl.value=(settings.extraStopwords||[]).join(',');topKEl.value=settings.topK||topKEl.value;renderKeywords(notesInput.value);}catch(e){console.warn('loadDraft',e);}}
notesInput.addEventListener('input',()=>{setTimeout(saveDraft,500);});
genSummaryBtn.addEventListener('click',()=>{renderSummary(notesInput.value);saveDraft();});
genBulletsBtn.addEventListener('click',()=>{renderBullets(notesInput.value);saveDraft();});
genCardsBtn.addEventListener('click',()=>{renderCards(notesInput.value);saveDraft();});
downloadBtn.addEventListener('click',()=>{const txt=buildExport();const blob=new Blob([txt],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='notebros_notes.txt';a.click();URL.revokeObjectURL(url);});
themeBtn.addEventListener('click',()=>{document.documentElement.classList.toggle('dark');themeBtn.textContent=document.documentElement.classList.contains('dark')?'☀️':'🌙';});
applySettingsBtn.addEventListener('click',()=>{settings.manualKeywords=manualKeywordsEl.value.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);settings.extraStopwords=extraStopEl.value.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);settings.topK=parseInt(topKEl.value,10)||8;renderKeywords(notesInput.value);alert('Settings applied.');saveDraft();});
resetBtn.addEventListener('click',()=>{if(!confirm('Reset local settings?'))return;manualKeywordsEl.value='';extraStopEl.value='';topKEl.value=8;settings={manualKeywords:[],extraStopwords:[],topK:8};renderKeywords(notesInput.value);saveDraft();});

// ===== Speech Recognition =====
let recognition=null;let listening=false;
if('webkitSpeechRecognition' in window || 'SpeechRecognition' in window){
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  recognition=new SpeechRecognition();
  recognition.continuous=true;
  recognition.interimResults=true;
  recognition.lang='en-US';
  recognition.onresult=(event)=>{
    let transcript='';
    for(let i=event.resultIndex;i<event.results.length;i++){
      transcript+=event.results[i][0].transcript+' ';
    }
    notesInput.value=notesInput.value+' '+transcript;
    renderKeywords(notesInput.value);
    renderSummary(notesInput.value);
    renderBullets(notesInput.value);
    renderCards(notesInput.value);
    saveDraft();
  };
  recognition.onerror=(e)=>{console.warn('SpeechRecognition error',e);}
  listenBtn.addEventListener('click',()=>{
    if(!listening){recognition.start();listening=true;listenBtn.textContent='🔴 Listening';}else{recognition.stop();listening=false;listenBtn.textContent='🎤 Listen';}
  });
}else{
  listenBtn.disabled=true;
  listenBtn.textContent='❌ Not supported';
}

// ===== Tabs =====
document.querySelectorAll('.tab').forEach(tab=>{
  tab.addEventListener('click',()=>{
    document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
    tab.classList.add('active');
    document.querySelectorAll('.panel').forEach(p=>p.classList.add('hidden'));
    const target=document.getElementById(tab.dataset.target);
    if(target) target.classList.remove('hidden');
  });
});

// ===== Load Draft =====
loadDraft();
render

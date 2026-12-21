// Only published card identifiers and the app version arrive in the fragment.
// The report itself stays in the form until the user opens mail or copies it.
const panel=document.getElementById('card-report');
const form=document.getElementById('report-fields');
const address=panel.querySelector('.report-address').textContent;
const status=document.getElementById('report-status');
const fallback=document.getElementById('report-text');
const field=name=>form.elements.namedItem(name);
const params=new URLSearchParams(location.hash.startsWith('#card-report?')?location.hash.slice('#card-report?'.length):'');
const version=params.get('version');
const fromApp=/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(version);
for(const name of ['card','number']){
  const input=field(name);
  const value=(params.get(name)||'').slice(0,input.maxLength);
  if(!input.value)input.value=name==='number'?value.toUpperCase():value;
}
if(fromApp){
  const note=document.getElementById('report-version');
  note.textContent='対戦アプリのバージョン　v'+version;
  note.hidden=false;
}
function updateSummary(){
  const problem=field('problem');
  document.getElementById('report-length').textContent=problem.value.length+' / '+problem.maxLength;
  const parts=[field('number').value.trim(),field('scene').value];
  if(field('expected').value.trim())parts.push('再現手順あり');
  document.getElementById('report-summary').textContent=parts.filter(Boolean).join(' ・ ')||'収録番号・発生した場面・再現手順';
}
updateSummary();
function report(){
  const value=name=>field(name).value.trim();
  const lines=['カード名：'+value('card')];
  if(value('number'))lines.push('収録番号：'+value('number'));
  if(value('scene'))lines.push('発生した場面：'+value('scene'));
  if(fromApp)lines.push('対戦アプリ：v'+version);
  lines.push('','【起きたこと】',value('problem'));
  if(value('expected'))lines.push('','【本来の動き・再現手順】',value('expected'));
  return lines.join('\n').replace(/\r?\n/g,'\r\n');
}
function valid(){
  for(const name of ['card','problem']){
    const input=field(name);
    input.setCustomValidity(input.value.trim()?'':'空白以外の文字を入力してください。');
  }
  return form.reportValidity();
}
form.addEventListener('input',event=>{
  event.target.setCustomValidity('');
  updateSummary();
  status.textContent='';
  fallback.value='';
  fallback.hidden=true;
});
form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!valid())return;
  const subject='【カード不具合】'+field('card').value.trim();
  status.textContent='送信はメールアプリで行ってください。';
  location.href='mailto:'+address+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(report());
});
document.getElementById('copy-report').addEventListener('click',async()=>{
  if(!valid())return;
  const text=report();
  try{
    await navigator.clipboard.writeText(text);
    status.textContent='報告文をコピーしました。メール本文に貼り付けてください。';
  }catch{
    fallback.value=text;
    fallback.hidden=false;
    fallback.focus();
    fallback.select();
    status.textContent='下の報告文を選択してコピーしてください。';
  }
});
form.hidden=false;
if(location.hash.startsWith('#card-report'))panel.scrollIntoView({block:'start'});

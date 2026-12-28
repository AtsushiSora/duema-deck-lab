// The fragment may carry public card details, an app version and a one-use channel ID.
// User input, private battle data and logs never belong in the URL.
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
const fromFriend=fromApp&&params.get('scene')==='friend';
const rules=fromFriend&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(params.get('rules'))?params.get('rules'):'';
if(fromFriend&&!field('scene').value)field('scene').value='友達対戦';
let battleContext='',battleScene='';
function contextLine(){
  if(rules&&field('scene').value==='友達対戦')return '友達対戦のカード処理　v'+rules;
  return field('scene').value===battleScene?battleContext:'';
}
function receiveDraft(key){
  history.replaceState(history.state,'','#card-report?version='+version);
  const expired='入力内容を受け取れませんでした。元の画面からもう一度開くか、こちらに直接入力してください。';
  let channel;
  try{channel=new BroadcastChannel('card-report-'+key);}
  catch{status.textContent=expired;return;}
  status.textContent='対戦アプリから入力内容を受け取っています…';
  const timer=setTimeout(()=>{close();status.textContent=expired;},10000);
  function close(){
    clearTimeout(timer);
    channel.onmessage=null;
    channel.close();
    form.removeEventListener('input',close);
    window.removeEventListener('pagehide',close);
  }
  // Never overwrite a manually edited form, including an edit that clears a field.
  form.addEventListener('input',close);
  window.addEventListener('pagehide',close);
  channel.onmessage=({data})=>{
    close();
    const names=['card','number','problem','scene'];
    if(names.some(name=>field(name).value)||field('expected').value){
      status.textContent='入力済みの内容を残しました。';
      return;
    }
    if(!data||names.some(name=>typeof data[name]!=='string')||
       ['card','number','problem'].some(name=>data[name].length>field(name).maxLength)||
       !['CPU対戦','大会・自動対戦','友達対戦'].includes(data.scene)||
       typeof data.context!=='string'||data.context.length>100||/[\r\n]/.test(data.context)){
      status.textContent=expired;
      return;
    }
    for(const name of names)field(name).value=name==='number'?data[name].toUpperCase():data[name];
    battleContext=data.context;
    battleScene=data.scene;
    updateSummary();
    status.textContent='入力内容を引き継ぎました。対戦ログは含まれません。送信前に内容をご確認ください。';
  };
  channel.postMessage('ready');
}
function updateSummary(){
  if(fromApp){
    const note=document.getElementById('report-version');
    note.textContent=['対戦アプリのバージョン　v'+version,contextLine()].filter(Boolean).join('　');
    note.hidden=false;
  }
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
  if(contextLine())lines.push('対戦状況：'+contextLine());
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
const transfer=params.get('transfer');
if(fromApp&&!fromFriend&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(transfer))receiveDraft(transfer);
if(location.hash.startsWith('#card-report'))panel.scrollIntoView({block:'start'});

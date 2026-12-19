import {escapeHTML as e,cardPath} from './assets/shared.js';
import {origin} from './layout.mjs';

export function weeklyRows(week,decks){
  const {from,to,total,source,counts}=week;
  const validDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s);
  if(!validDate(from)||!validDate(to)||Date.parse(to)-Date.parse(from)!==6*86400000||
     !Number.isSafeInteger(total)||!/^https:\/\/supersolenoid\.jp\/blog-entry-\d+\.html$/.test(source))throw Error('週間集計の期間・母数・出典を確認してください');
  const rows=Object.entries(counts).sort((a,b)=>b[1]-a[1]);
  if(rows.length<10||rows.reduce((sum,[,n])=>sum+n,0)>total)throw Error('入賞件数または系統数を確認してください');
  let rank=0;
  return rows.map(([slug,count],i)=>{
    if(!Object.hasOwn(decks,slug)||!Number.isSafeInteger(count)||count<1||!/^[-a-z0-9]+$/.test(slug))throw Error('構築例か件数が不明 '+slug);
    if(!i||count!==rows[i-1][1])rank=i+1;
    return {slug,count,rank,deck:decks[slug]};
  });
}

export function renderMeta(week,decks,byID){
  const weekly=weeklyRows(week,decks);
  const placed=weekly.reduce((sum,d)=>sum+d.count,0);
  const date=s=>s.replace(/^(\d+)-0?(\d+)-0?(\d+)$/,'$1年$2月$3日');
  const parts=weekly.map(({slug,rank,count,deck:d})=>{
    const rows=Object.entries(d.cards).map(([id,n])=>{
      const card=byID.get(id);
      if(!card||!Number.isInteger(n)||n<1)throw Error('環境デッキ収録内容を確認 '+slug+' '+id);
      return {id,count:n,card,print:card.photos?.[0]||id};
    });
    if(rows.reduce((n,r)=>n+r.count,0)!==40||![d.photo,...d.focus].every(id=>Object.hasOwn(d.cards,id))||
       !/^https:\/\/(?:dm\.takaratomy\.co\.jp\/coverage\/|supersolenoid\.jp\/blog-entry-)/.test(d.url))throw Error('環境デッキの構築例を確認 '+slug);
    const list=rows.map(r=>encodeURIComponent(r.print)+':'+r.count).join(',');
    const game=encodeURIComponent(JSON.stringify({name:d.name,cards:rows.map(({id,count})=>({id,count}))}));
    const photo=byID.get(d.photo).photos?.[0];
    const keyLinks=d.focus.map(id=>'<a href="'+cardPath(id)+'">'+e(byID.get(id).name)+'</a>').join('');
    const recipe=rows.map(({id,card,print,count:n})=>`<li data-print="${e(print)}" data-count="${n}" data-product="${e(card.products?.[print]||'')}"><a href="${cardPath(id)}?print=${encodeURIComponent(print)}">${e(id==='dmrp19-s05'?'キャンベロ ＜レッゾ.Star＞':card.name)}</a><b>${n}枚</b></li>`).join('');
    return `<details class="meta-deck" id="meta-${slug}">
      <summary><b>${rank}位</b><span>${e(d.name)}<small>${e(d.style)}</small></span><strong>${count}件</strong></summary>
      <div class="meta-body">
        <div class="meta-key">${photo?'<div class="list-photo" data-photo="'+e(photo)+'"><span>楽天広告 ↗</span></div>':''}
        <div><b>キーカード</b>${keyLinks}</div></div>
        <dl><dt>強みと回し方</dt><dd>${e(d.plan)}</dd><dt>弱点</dt><dd>${e(d.weak)}</dd><dt>対策</dt><dd>${e(d.counter)}</dd></dl>
        <a class="btn try-deck" href="${origin}/#try=${game}">対戦アプリで試す ↗</a>
        <a class="btn" href="/decks/list/#${list}">不足分と購入金額を調べる</a>
        <small>アプリで編集・保存すると対戦で使えます。</small>
        <details class="meta-cost" hidden>
          <summary>40枚の予算を試算する</summary>
          <label>価格が未確認のカードの平均単価（円／枚）
            <input inputmode="numeric" maxlength="8" placeholder="例　200" aria-label="${e(d.name)}の価格未確認カードの平均単価（円）">
          </label>
          <output aria-live="polite"></output>
        </details>
        <h3>構築例<span>40枚</span></h3>
        <ul class="meta-list">${recipe}</ul>
      </div>
    </details>`;
  });
  return `<section id="meta-week">
    <div class="meta-week"><b>オリジナルCS　入賞件数順</b><small>${date(week.from)} 〜 ${date(week.to)}</small></div>
    ${parts.join('')}
    <details class="meta-sources">
      <summary>集計方法とレシピの出典</summary>
      <p><a href="${e(week.source)}">田園補完計画の週間集計 ↗</a>をもとに、同じ系統のデッキをまとめて入賞件数順に掲載しています。同数は同順位です。</p>
      <p>入賞${week.total}件のうち、上位${weekly.length}系統で${placed}件（約${Math.round(placed/week.total*100)}％）。使用率や勝率とは異なります。</p>
      <p>40枚の構築例には、集計週以外の大会や公式解説のレシピも含みます。購入リストの絵柄は大会使用版と異なる場合があります。</p>
      <ul>${weekly.map(({deck:d})=>`<li><b>${e(d.name)}</b><a href="${e(d.url)}">${e(d.source)} ↗</a></li>`).join('')}</ul>
    </details>
    ${parts.some(p=>p.includes('data-photo='))?'<small>広告　商品画像は楽天市場へのリンクです。購入により当サイトが報酬を受け取る場合があります。</small>':''}
  </section>`;
}

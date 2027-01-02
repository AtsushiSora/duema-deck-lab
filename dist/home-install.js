const preference = 'duema-hide-home-install-v1';

export function installPlatform(nav) {
  const ua = nav.userAgent || '';
  if (/iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && nav.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)) return 'mac';
  return 'desktop';
}

const paths = {
  share: 'M12 15V2m-5 5 5-5 5 5M7 10H4v12h16V10h-3',
  plus: 'M9 12h6m-3-3v6M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3Z',
  check: 'M4 12l5 5L20 6',
  menu: 'M12 4v.2m0 7.7v.2m0 7.7v.2',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  close: 'M6 6l12 12M6 18 18 6',
  arrow: 'm9 5 7 7-7 7'
};
function symbol(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="${name==='menu'?3.6:2}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
const guides = {
  ios: ['iPhone・iPad の Safari', [
    ['share', '「共有」をタップ', '見当たらないときは「…」から開きます。'],
    ['plus', '「ホーム画面に追加」', '共有メニューを下にスクロールします。'],
    ['check', '「追加」をタップ', '「ウェブアプリとして開く」があればオンに。']
  ]],
  android: ['Android の Chrome', [
    ['menu', '右上の「︙」をタップ', 'アプリ内で見ている場合は、先にChromeで開きます。'],
    ['plus', '「ホーム画面に追加」を選ぶ', '「アプリをインストール」と表示される場合もあります。'],
    ['check', '「インストール」または「追加」', '画面の案内に沿って確定します。']
  ]],
  mac: ['Mac の Safari', [
    ['share', '「ファイル」メニューを開く', 'Safariの共有ボタンからも選べます。'],
    ['plus', '「Dockに追加」を選ぶ', '名前を確認して「追加」を押します。']
  ]],
  desktop: ['パソコンの Chrome・Edge', [
    ['download', 'アドレスバーのインストールを選ぶ', '表示されない場合は、右上のメニューで「アプリ」や「保存と共有」を確認します。'],
    ['check', '「インストール」で確定', '対応していないブラウザでは、ブックマークに保存しておくと便利です。']
  ]]
};

export function createHomeInstall(win) {
  const nav = win.navigator;
  const platform = installPlatform(nav);
  const display = win.matchMedia('(display-mode: standalone)');
  const standalone = () => nav.standalone === true || display.matches;
  let hidden = false, installed = false, pending = null, busy = false;
  try { hidden = win.localStorage.getItem(preference) === '1'; } catch {}
  const visible = () => !hidden && !installed && !standalone();
  const canPrompt = () => !installed && !standalone() && platform !== 'ios' &&
    (pending || typeof nav.install === 'function');
  function sync() {
    const banner = win.document.querySelector('.home-install');
    if (banner) banner.hidden = !visible();
    const button = win.document.querySelector('.install-guide [data-action="install-start"]');
    if (button) button.hidden = !canPrompt();
  }
  win.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pending = event;
    installed = false;
    sync();
  });
  win.addEventListener('appinstalled', () => { installed = true; pending = null; sync(); });
  display.addEventListener?.('change', sync);
  win.addEventListener('storage', e => {
    if (e.key === preference || e.key === null) { hidden = e.newValue === '1'; sync(); }
  });
  function setHidden(value) {
    hidden = value;
    sync();
    try {
      if (value) win.localStorage.setItem(preference, '1');
      else win.localStorage.removeItem(preference);
      return true;
    } catch { return false; }
  }
  function banner() {
    return `<div class="home-install"${visible()?'':' hidden'}>
      <button type="button" data-action="install-start">
        <img src="assets/decklab-180.png" width="44" height="44" alt="">
        <span><strong>ホーム画面に追加</strong><small>アプリのようにすぐ遊べます</small></span>${symbol('arrow')}
      </button>
      <button type="button" data-action="install-hide" aria-label="ホーム画面への追加案内を今後表示しない" title="今後表示しない">${symbol('close')}</button>
    </div>`;
  }
  function guide() {
    const [heading, steps] = guides[platform];
    const active = installed || standalone();
    return `<section class="install-guide">
      <div class="install-identity"><img src="assets/decklab-180.png" width="48" height="48" alt="">
        <div><strong>デッキラボ</strong><small>${standalone()?'アプリで利用中':installed?'インストール済み':heading}</small></div>
      </div>
      <button type="button" class="btn primary full" data-action="install-start"${canPrompt()?'':' hidden'}>インストールする</button>
      <ol>${steps.map(([image,title,detail])=>`<li><span>${symbol(image)}</span><div><strong>${title}</strong><p>${detail}</p></div></li>`).join('')}</ol>
      ${platform==='ios'?'<p class="install-tip">「ホーム画面に追加」がない場合は、共有メニューの一番下にある「アクションを編集」を確認してください。</p>':''}
      <p class="install-note">起動方法によって保存データが分かれる場合があります。追加前に「デッキ管理」でバックアップを取ってください。対戦には通信環境が必要です。</p>
      ${active?'':`<button type="button" class="details-link" data-action="install-${hidden?'show':'hide'}">${hidden?'トップの案内を再表示':'トップの案内を今後表示しない'}</button>`}
    </section>`;
  }
  async function start() {
    if (busy) return 'busy';
    if (!canPrompt()) return 'guide';
    const event = pending;
    pending = null;
    busy = true;
    try {
      if (event) {
        const choice = await event.prompt() || await event.userChoice;
        if (choice?.outcome !== 'accepted') return 'dismissed';
      } else {
        await nav.install();
      }
      installed = true;
      return 'accepted';
    } catch (error) {
      return error.name === 'AbortError' ? 'dismissed' : 'guide';
    } finally {
      busy = false;
      sync();
    }
  }
  return {banner,guide,start,setHidden};
}

// Listen before the rest of the application finishes loading its card data.
export const homeInstall = typeof window !== 'undefined' ? createHomeInstall(window) : null;

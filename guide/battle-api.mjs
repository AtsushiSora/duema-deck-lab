// The custom domain owns the browser session. Only the two game APIs use
// the existing room server. Never forward cookies, redirects or arbitrary URLs.
const app = 'https://duema-deck-lab.com';
const server = 'https://duema-deck-lab.netlify.app';
export const battlePaths = ['/api/duel', '/api/qr-ability'];
const privateHeaders = {'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff'};
const fail = (status,error,message) => Response.json({error,message},{status,headers:privateHeaders});

// Older room servers can include a private physical card ID even when the
// label is hidden. The browser only needs display order and the undo action.
function publicSelection(data) {
  // Legacy private invitations returned Google display names even before joining.
  const room=data?.room;
  if(room&&!room.arena&&room.publicNames!==true){
    for(const players of [room.players,room.game?.players]){
      players?.forEach(p=>{if(p)p.name='プレイヤー';});
    }
    if(room.game?.reason?.endsWith('が投了しました'))room.game.reason='投了しました';
  }
  const progress=room?.game?.selectionProgress;
  if(progress){
    progress.selected=progress.selected.map(({label,removeAction},index)=>({
      uid:'slot-'+index, label,
      ...(Number.isSafeInteger(removeAction)?{removeAction}:{})
    }));
  }
  return data;
}

export function withBattleApi(site, send = fetch) {
  return {
    ...site,
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      if (!battlePaths.includes(url.pathname)) return site.fetch(request,env,ctx);
      const duel = url.pathname === '/api/duel';
      const post = request.method === 'POST';
      if (request.method !== 'GET' && !(duel && post))
        return fail(405,'method','この操作は利用できません。');

      // Browser GETs can omit Origin. Check the browser origin here before
      // making the server-to-server request with its own limited header set.
      const origin = request.headers.get('Origin');
      const siteHeader = request.headers.get('Sec-Fetch-Site');
      if (url.origin !== app || ((post || origin !== null) && origin !== app) ||
          (siteHeader && siteHeader !== 'same-origin' && siteHeader !== 'none'))
        return fail(403,'origin','アプリの公開URLから操作してください。');

      const target = new URL(url.pathname,server);
      const headers = new Headers({Accept:'application/json'});
      if (duel) {
        if (!post && url.searchParams.has('code')) target.searchParams.set('code',url.searchParams.get('code'));
        for (const name of ['Authorization','X-Duema-Rules']) {
          if (request.headers.has(name)) headers.set(name,request.headers.get(name));
        }
        if (post) {
          if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
            return fail(415,'request/type','送信形式を確認してください。');
          headers.set('Content-Type','application/json');
        }
      }
      try {
        const upstream = await send(new Request(target,{
          method:request.method,headers,redirect:'manual',cache:'no-store',
          ...(post ? {body:request.body,duplex:'half'} : {})
        }));
        if (!upstream.headers.get('Content-Type')?.toLowerCase().startsWith('application/json') ||
            (upstream.status >= 300 && upstream.status < 400)) {
          if (upstream.status === 429) return fail(429,'room/busy','しばらく待ってから再接続してください。');
          throw Error('Unexpected game server response');
        }
        const output = new Headers({...privateHeaders,'Content-Type':'application/json'});
        for (const name of ['X-Duema-Rules','Retry-After']) {
          if (upstream.headers.has(name)) output.set(name,upstream.headers.get(name));
        }
        if(duel)return Response.json(publicSelection(await upstream.json()),{status:upstream.status,headers:output});
        return new Response(upstream.body,{status:upstream.status,headers:output});
      } catch {
        return fail(502,'room/unavailable','通信を完了できませんでした。再接続して状態を確認してください。');
      }
    }
  };
}

export default withBattleApi({fetch:(request,env)=>env.ASSETS.fetch(request)});

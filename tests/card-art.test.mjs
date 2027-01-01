import{REVIEWED_PREVIEW_IMAGES}from'../dist/reviewed-preview-images.js';
import test from'node:test';import assert from'node:assert/strict';import fs from'node:fs';
import{createCardArt}from'../dist/card-art.js';import{CARD_IMAGES}from'../dist/card-images.js';
const base='https://dm.takaratomy.co.jp/wp-content/card/',card={id:'dmbd08-b-001',name:'卍 ギ・ルーギリン 卍 / 卍獄ブレイン',cost:8,civ:'水'};
test('every supported card uses the image URL verified on its own official page, including Twinpact filenames',()=>{const cards=JSON.parse(fs.readFileSync(new URL('../dist/cards.json',import.meta.url))).cards;assert.equal(Object.keys(CARD_IMAGES).length,cards.length);for(const c of cards)assert.ok(/^https:\/\/dm\.takaratomy\.co\.jp\/wp-content\/card\/cardimage\/[A-Za-z0-9_.+$-]+\.(jpg|png|webp)$/.test(CARD_IMAGES[c.id])||REVIEWED_PREVIEW_IMAGES[c.id]===CARD_IMAGES[c.id],c.id);assert.equal(CARD_IMAGES[card.id],base+'cardimage/dmbd08-b-001a.jpg');assert.equal(CARD_IMAGES['dm26ex4-013'],base+'cardimage/dm26ex4-013a.jpg');});
test('cards without a verified image mapping can still display a real thumbnail, while hidden cards never request an image',()=>{const art=createCardArt({images:{}});assert.deepEqual(art.sources({id:'dm26rp3-S001'}),[base+'cardthumb/dm26rp3-S001.jpg',base+'cardimage/dm26rp3-S001.jpg']);for(const c of[{...card,hidden:true},{...card,faceDown:true},{id:'face-down-mana'},null]){assert.deepEqual(art.sources(c),[]);assert.equal(art.html(c),'');}for(const id of['../secret','https://attacker.invalid/a','x" onerror="bad','ability-copy:a:b'])assert.deepEqual(art.sources({id}),[]);});
test('the visual keeps a fixed frame, readable escaped fallback metadata and lazy real images without inline script',()=>{const html=createCardArt().html({...card,name:'<img onerror="bad">',faces:[{cost:0}]});assert.ok(html.includes('cardimage/dmbd08-b-001a.jpg'));assert.ok(html.includes('loading="lazy"'));assert.ok(html.includes('referrerpolicy="no-referrer"'));assert.ok(html.includes('&lt;img onerror=&quot;bad&quot;&gt;'));assert.ok(html.includes('official-card-cost">0<'));assert.ok(!html.includes('<img onerror='));assert.ok(!html.includes('assets/civilizations.png'));});
test('an untrusted image mapping cannot introduce external requests or executable URL schemes',()=>{for(const url of['https://attacker.invalid/a.jpg','javascript:bad','https://dm.takaratomy.co.jp.attacker.invalid/a.jpg',base+'cardimage/../../evil.jpg',base+'cardimage/a.jpg?redirect=https://attacker.invalid'])assert.deepEqual(createCardArt({images:{[card.id]:url}}).sources(card),[base+'cardthumb/'+card.id+'.jpg',base+'cardimage/'+card.id+'.jpg']);});
test('a failed full image falls back once to its matching thumbnail, then a name card, without repeated broken requests',()=>{const art=createCardArt(),listeners={},removed=[];const target={addEventListener:(k,f,capture)=>{assert.equal(capture,true);listeners[k]=f;},removeEventListener:(k,f,capture)=>removed.push([k,f,capture])},classes=new Set(['is-loading']);let src=CARD_IMAGES[card.id];const img={matches:s=>s==='img[data-card-image]',get currentSrc(){return this.src;},get src(){return src;},set src(v){src=v;},dataset:{imageFallbacks:base+'cardthumb/'+card.id+'.jpg'},closest:()=>({classList:{remove:(...args)=>args.forEach(x=>classes.delete(x)),add:x=>classes.add(x)}})};
const cleanup=art.bind(target);art.bind(target);listeners.error({target:img});assert.equal(img.src,base+'cardthumb/'+card.id+'.jpg');assert.deepEqual(art.sources(card),[img.src]);listeners.load({target:img});assert.ok(classes.has('image-loaded'));assert.ok(!classes.has('is-loading'));listeners.error({target:img});assert.equal(img.hidden,true);assert.ok(classes.has('image-unavailable'));assert.deepEqual(art.sources(card),[]);assert.ok(!art.html(card).includes('<img '));assert.ok(art.sources({id:'dm01-075'}).length);cleanup();assert.equal(removed.length,2);});

test('an unimplemented Twinpact can use its actual a-suffix filename after the generic thumbnail',()=>{const c={id:'dmrp08-s08',faces:[{},{}]},urls=createCardArt({images:{}}).sources(c);assert.ok(urls.includes(base+'cardthumb/dmrp08-s08a.jpg'));assert.ok(urls.includes(base+'cardimage/dmrp08-s08a.jpg'));assert.equal(urls[0],base+'cardthumb/dmrp08-s08.jpg');});
test('official plus-sign print identifiers keep the verified image and matching thumbnail',()=>{const c={id:'dm34+1s-001',name:'蒼神龍ボルバルザーク・紫電・ドラゴン'},art=createCardArt();assert.deepEqual(art.sources(c),[base+'cardimage/dm34+1s-001.jpg',base+'cardthumb/dm34+1s-001.jpg']);assert.ok(art.html(c).includes('src="'+base+'cardimage/dm34+1s-001.jpg"'));for(const id of ['dm34+../secret','dm34%2B1s-001','dm34+1s-001?x=bad'])assert.deepEqual(art.sources({id}),[]);});

test('reviewed publisher and locally captured official video card images render; nearby unpinned paths fail closed',()=>{const art=createCardArt();for(const [id,image]of Object.entries(REVIEWED_PREVIEW_IMAGES)){assert.equal(art.sources({id})[0],image,id);assert.ok(art.html({id}).includes('src=\"'+image+'\"'));}for(const image of['assets/card-previews/unreviewed.jpg','assets/card-previews/../secret.jpg','https://corocoro-news.jp/wp-content/uploads/2026/12/unreviewed.png'])assert.ok(!createCardArt({images:{[card.id]:image}}).sources(card).includes(image));});

test('verified dollar-sign physical print keeps its image and hidden card protections',()=>{const id='dmrp07-s06$',art=createCardArt();assert.equal(art.sources({id})[0],CARD_IMAGES[id]);assert.deepEqual(art.sources({id,faceDown:true}),[]);});

test('failed art is retried after two minutes and the failure cache is bounded',t=>{
 t.mock.timers.enable({apis:['Date'],now:1000});
 const art=createCardArt(),listeners={},target={addEventListener:(k,v)=>listeners[k]=v};
 art.bind(target);
 const fail=src=>listeners.error({target:{matches:()=>true,src,dataset:{},closest:()=>null}});
 const url=art.sources(card)[0];
 assert.ok(url);
 fail(url);
 assert.ok(!art.sources(card).includes(url));
 t.mock.timers.tick(120001);
 assert.ok(art.sources(card).includes(url));
 fail(url);
 for(let i=0;i<512;i++)fail(base+'cardimage/'+i+'.jpg');
 assert.ok(art.sources(card).includes(url));
});

test('only visible hand requests opt into high priority, hidden cards stay private',()=>{
 const art=createCardArt();
 assert.match(art.html(card,{handPriority:true}),/loading="eager" fetchpriority="high"/);
 assert.doesNotMatch(art.html(card),/fetchpriority="high"/);
 assert.equal(art.html({...card,faceDown:true},{handPriority:true}),'');
});

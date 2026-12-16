import test from 'node:test';
import assert from 'node:assert/strict';
import {MANA_ORIENTATION_KEY,readManaOrientation,saveManaOrientation,applyManaOrientation,manaOrientationSettingsHTML} from '../dist/battle-mana-orientation.js';

test('mana2877 device preference round-trips without changing other stored settings and defaults to the existing orientation',()=>{
 const data=new Map([['decks','unchanged']]),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 assert.equal(readManaOrientation(storage),'upright');
 for(const mode of ['inverted','upright']){assert.equal(saveManaOrientation(mode,storage),true);assert.equal(readManaOrientation(storage),mode);assert.equal(data.get('decks'),'unchanged');}
 assert.equal(data.get(MANA_ORIENTATION_KEY),'"upright"');assert.equal(saveManaOrientation('rotate90',storage),false);
});
test('mana2877 unavailable storage and corrupt values do not prevent rendering or invent another orientation',()=>{
 const denied={getItem(){throw Error('blocked')},setItem(){throw Error('quota')}};
 assert.equal(readManaOrientation(denied),'upright');assert.equal(saveManaOrientation('inverted',denied),false);
 for(const text of ['invalid','"rotate90"','null','{}'])assert.equal(readManaOrientation({getItem:()=>text}),'upright');
 const attrs={},document={documentElement:{setAttribute:(k,v)=>attrs[k]=v}};applyManaOrientation(document,'inverted');assert.equal(attrs['data-mana-orientation'],'inverted');applyManaOrientation(document,'bad');assert.equal(attrs['data-mana-orientation'],'upright');
});
test('mana2877 menu exposes two independent accessible controls and treats invalid labels as data',()=>{
 for(const mode of ['upright','inverted']){const html=manaOrientationSettingsHTML(mode);assert.match(html,new RegExp('data-orientation="'+mode+'" aria-pressed="true"'));assert.equal((html.match(/data-action="battle-mana-orientation"/g)||[]).length,2);assert.match(html,/カード一覧・支払い選択は正面/);}
 assert.doesNotMatch(manaOrientationSettingsHTML('<script>bad()</script>'),/<script>/);
});

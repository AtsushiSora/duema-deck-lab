// Created by npm run guide:affiliate, kept outside public/.
import catalog from '../tmp/launch/guide-affiliate/ranking-catalog.json' with {type:'json'};
import {rankingWorker} from './sales.mjs';
import {withBattleApi} from './battle-api.mjs';
export default withBattleApi(rankingWorker(catalog));

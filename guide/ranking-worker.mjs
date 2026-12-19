// Created by npm run guide:affiliate, kept outside public/.
import catalog from '../tmp/launch/guide-affiliate/ranking-catalog.json' with {type:'json'};
import {rankingWorker} from './sales.mjs';
export default rankingWorker(catalog);

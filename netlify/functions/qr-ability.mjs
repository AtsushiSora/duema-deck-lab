import {createQrAbilityHandler2713} from '../../server/official-qr-ability.mjs';
export default createQrAbilityHandler2713();
export const config={path:'/api/qr-ability',rateLimit:{action:'rate_limit',aggregateBy:'ip',windowSize:60,windowLimit:12}};

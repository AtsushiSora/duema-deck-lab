// Included only by the combined domain when anonymous reporting is configured.
import {siteActivity} from './growth.js?v=reach1';
const activity=siteActivity();
function visible(){
 if(document.visibilityState==='visible')void activity?.guide();
}
visible();
document.addEventListener('visibilitychange',visible);
window.addEventListener('pageshow',visible);

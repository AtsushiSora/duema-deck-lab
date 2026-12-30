// Included only by the combined domain when anonymous reporting is configured.
import {siteActivity,fromGuide} from './growth.js?v=reach4';
import {setupGuide} from './insights.js?v=1';
setupGuide();
const activity=siteActivity();
function visible(){
 if(document.visibilityState==='visible'&&activity){
  activity.rememberPost(fromGuide(document.referrer,location.origin));
  void activity.guide();
  void activity.journey('guide');
 }
}
visible();
document.addEventListener('visibilitychange',visible);
window.addEventListener('pageshow',visible);

import {profiles} from './profiles.js?v=12.0';
import {plan} from './plan15.js';
export {profiles};
for(const [j,[id,,,group,k]] of plan.entries()){
 const n=121+j,kit=k.split(' '),flat=[125,126,127,128,129,133,140,141,142,143,145].includes(n);
 const follow=({122:'Forearm',129:'Chest',133:'Chest',140:'Chest',141:['Foot','UpperArm'],142:'Hand',143:'Hand',144:'Pelvis',145:'Foot',148:'Pelvis',150:null})[n];
 profiles['GYM15_'+id]={i:n,kit,follow:follow===undefined?'grip':follow,hand:0,bells:kit.includes('db')?([128,144].includes(n)?1:2):0,
 camera:n===132?[47,14,2.49,109,95,.24]:n===121?[48,8,2.36,112,97,.36]:flat?[n<=128?36:25,0,1.12,98,136,.33]:[124,151,152].includes(n)?[58,4,.39,109,106,.55]:[121,135,146,149].includes(n)?[48,5,1.16,114,114,.24]:[51,1,.74,120,105,.16]}
}

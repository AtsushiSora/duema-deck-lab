// Bounded, independently reported groups. Does not invoke the full npm test suite.
import fs from 'node:fs';import path from 'node:path';import {spawn} from 'node:child_process';
const groups={
 matchups:['tests/popular-deck-regression.test.mjs'],
 mechanics:['tests/prehand-consent2772.test.mjs','tests/standard2770-soul.test.mjs','tests/app-rules2770-edges.test.mjs','tests/qr-ability-online2713.test.mjs'],
 network:['tests/online-client.test.mjs','tests/online-feedback.test.mjs','tests/online-live.test.mjs','tests/deck-history.test.mjs']
};
const args=process.argv.slice(2),group=args.find(x=>x.startsWith('--group='))?.slice(8)||'all',out=args.find(x=>x.startsWith('--report='))?.slice(9)||'tmp/deck-verification/latest.json';
if(args.some(x=>!x.startsWith('--group=')&&!x.startsWith('--report='))||group!=='all'&&!groups[group])throw Error('Use --group=all|matchups|mechanics|network and --report=path.json');
const selected=group==='all'?Object.keys(groups):[group],report={format:'duema-deck-verification',version:1,startedAt:new Date().toISOString(),scope:'Four curated deck pair openings (32 actions each), explicit mechanics and network/storage regression. This does not certify every possible card combination or complete match.',groups:[]};
fs.mkdirSync(path.dirname(out),{recursive:true});let failed=false;
for(const name of selected){
 const start=performance.now(),log=out.replace(/\.json$/,'')+'-'+name+'.log';let timedOut=false;
 const result=await new Promise(resolve=>{const file=fs.openSync(log,'w'),child=spawn(process.execPath,['--test',...groups[name]],{stdio:['ignore',file,file],detached:process.platform!=='win32'});const timer=setTimeout(()=>{timedOut=true;try{process.kill(process.platform==='win32'?child.pid:-child.pid,'SIGKILL');}catch{}},150000);child.once('error',error=>{clearTimeout(timer);fs.closeSync(file);resolve({code:null,error:String(error.message)});});child.once('exit',(code,signal)=>{clearTimeout(timer);fs.closeSync(file);resolve({code,signal});});});
 const row={name,files:groups[name],...result,timedOut,seconds:Math.round((performance.now()-start)/10)/100,log,passed:result.code===0&&!timedOut};report.groups.push(row);console.log((row.passed?'PASS ':'FAIL ')+name+' '+row.seconds+'s');if(!row.passed)failed=true;fs.writeFileSync(out,JSON.stringify({...report,passed:!failed},null,2)+'\n');
}
report.completedAt=new Date().toISOString();report.passed=!failed;fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log('Report: '+out);process.exitCode=failed?1:0;

// Offline adjudication. Only a reviewer can assign a verdict. No files are uploaded.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {adjudicate} from '../dist/duel-accuracy.js';
export {adjudicate};
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [file,...paths]=process.argv.slice(2);
 const decisions=!file||file==='-'?[]:readFileSync(file,'utf8').split(/\r?\n/).filter(x=>x.trim()).map(x=>JSON.parse(x));
 const {summary,rows}=adjudicate(paths.map(path=>JSON.parse(readFileSync(path,'utf8'))),decisions);
 for(const row of rows)console.log(JSON.stringify(row));
 console.error(JSON.stringify(summary));
}

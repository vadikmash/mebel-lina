import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {playableApartmentNumber} from './apartment-numbers.js';

const output=resolve(process.argv[2]??'dist/index.html');
const template=(await readFile(new URL('./room-template.html',import.meta.url),'utf8'))
  .replaceAll('{{apartmentNumber}}',String(playableApartmentNumber));
const entry=/<script data-room-entry>[\s\S]*?<\/script>/;
if(!entry.test(template))throw new Error('Room template is missing its entry script.');
// Apply the page language before the browser parses the larger 3D bundle.
const pageLanguage=await build({
  entryPoints:[fileURLToPath(new URL('./page-language.js',import.meta.url))],
  bundle:true,minify:true,write:false
});
const result=await build({
  entryPoints:[fileURLToPath(new URL('./room-viewer.js',import.meta.url))],
  bundle:true,
  minify:true,
  loader:{'.mp3':'binary','.jpg':'dataurl'},
  write:false
});
const bundle=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
await mkdir(dirname(output),{recursive:true});
await writeFile(output,template.replace(entry,()=>'<script>'+pageLanguage.outputFiles[0].text+'</script><script>'+bundle+'</script>'));
console.log(output);

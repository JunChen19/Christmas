// Rebuild the offline copy from the editable page and local assets.
import {readFileSync,writeFileSync} from 'node:fs';

const local = file => new URL(file,import.meta.url);
const read = file => readFileSync(local(file),'utf8');
const css = read('assets/night.css').replace(/url\(([\w.-]+\.(webp|ttf))\)/g,(_,name,format)=>{
  const mime = format==='ttf'?'font/ttf':'image/webp';
  return 'url(data:'+mime+';base64,'+readFileSync(local('assets/'+name)).toString('base64')+')';
});
const page = read('index.html')
  .replace('<link rel="stylesheet" href="assets/night.css">',()=>'<style>'+css+'</style>')
  .replace(/<script src="(assets\/[\w.-]+)"><\/script>/g,(_,name)=>'<script>'+read(name)+'</script>');
const license = read('assets/OFL.txt').replaceAll('--','');
writeFileSync(local('圣诞夜.html'),page+'<!--'+license+'-->');

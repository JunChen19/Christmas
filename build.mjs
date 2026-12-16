// Inline the interface and small previews. Only the offline build embeds full scenes.
import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';

const local = file => new URL(file,import.meta.url);
const read = file => readFileSync(local(file),'utf8');
const pages = process.argv.includes('--pages');
const external = new Set(['lake.webp','chalet.webp','hearth.webp','woodfire.webp']);
if(pages) mkdirSync(local('dist/x/assets/'),{recursive:true});
const css = read('assets/night.css').replace(/url\(([\w.-]+\.(webp|ttf))\)/g,(_,name,format)=>{
  if(pages && external.has(name)){
    copyFileSync(local('assets/'+name),local('dist/x/assets/'+name));
    return 'url(assets/'+name+')';
  }
  const mime = format==='ttf'?'font/ttf':'image/webp';
  return 'url(data:'+mime+';base64,'+readFileSync(local('assets/'+name)).toString('base64')+')';
});
const page = read('index.html')
  .replace('class="night-fire"', mark => pages?
    mark+' data-layers="assets/woodfire.webp assets/hearth.webp"':mark)
  .replace('<link rel="stylesheet" href="assets/night.css">',()=>'<style>'+css+'</style>')
  .replace(/<script src="(assets\/[\w.-]+)"><\/script>/g,(_,name)=>'<script>'+read(name)+'</script>');
const license = read('assets/OFL.txt').replaceAll('--','');
writeFileSync(local(pages?'dist/x/index.html':'圣诞夜.html'),page+'<!--'+license+'-->');

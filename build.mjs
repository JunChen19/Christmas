// Inline the interface and small previews. Only the offline build embeds full scenes.
import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';

const local = file => new URL(file,import.meta.url);
const read = file => readFileSync(local(file),'utf8');
const pages = process.argv.includes('--pages');
const external = new Set(['lake.webp','chalet.webp','maextro.webp','hearth.webp','woodfire.webp']);
if(pages) mkdirSync(local('dist/x/assets/'),{recursive:true});
// The same artwork is used by the stage and the picker. Embed each file once.
const files = new Map();
const source = read('assets/night.css').replace(/url\(([\w.-]+)\.(webp|svg)\)/g,(_,stem,format)=>{
  const name=stem+'.'+format,key='--file-'+stem;
  if(pages && external.has(name)){
    copyFileSync(local('assets/'+name),local('dist/x/assets/'+name));
    files.set(key,'url(assets/'+name+')');
  }else if(!files.has(key)){
    const mime=format==='svg'?'image/svg+xml':'image/webp';
    files.set(key,'url(data:'+mime+';base64,'+readFileSync(local('assets/'+name)).toString('base64')+')');
  }
  return 'var('+key+')';
});
// Both standalone builds fill the viewport. Older in-car browsers can use
// media queries in place of size containers, sharing exactly the same CSS.
const font=source.match(/@font-face\{[^}]+\}/)[0];
const rules=source.replace(font,'');
const legacy=rules.replace(/@container\s*([^{}]+)\{/g,(_,condition)=>{
  const media=condition.replace(/ or /g,', ').replace(/\(aspect-ratio\s*([<>]=?)\s*(\d+)\s*\/\s*(\d+)\)/g,(_,op,w,h)=>{
    const min=op[0]==='>',delta=op.length===2?0:(min?1:-1);
    return '('+(min?'min':'max')+'-aspect-ratio: '+(w*1000+delta)+'/'+h*1000+')';
  });
  return '@media '+media+'{';
}).replace(/cq(w|h|min)\b/g,'v$1');
const css=font.replace('url(greeting.ttf)','url(data:font/ttf;base64,'+readFileSync(local('assets/greeting.ttf')).toString('base64')+')')
  +'\n#winter-night{'+[...files].map(([key,url])=>key+':'+url).join(';')+'}\n'
  +rules+'\n@supports not (container-type:size){'+legacy+'}';
const page = read('index.html')
  .replace('<link rel="stylesheet" href="assets/night.css">',()=>'<style>'+css+'</style>')
  .replace(/<script src="(assets\/[\w.-]+)"><\/script>/g,(_,name)=>'<script>'+read(name)+'</script>');
const license = read('assets/OFL.txt').replaceAll('--','');
writeFileSync(local(pages?'dist/x/index.html':'圣诞夜.html'),page+'<!--'+license+'-->');

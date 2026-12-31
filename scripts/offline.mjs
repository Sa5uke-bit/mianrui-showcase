import {build} from 'vite'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {extname} from 'node:path'

/** 将本地静态资源转换成自包含的媒体索引，双击版不要求启动服务。 */
function bundleFiles(){
 const types={'.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.bin':'application/octet-stream','.mp4':'video/mp4','.mp3':'audio/mpeg'}
 const files={}
 for(const f of readdirSync('public/media'))files[f]='data:'+types[extname(f)]+';base64,'+readFileSync('public/media/'+f).toString('base64')
 return files
}
const files=bundleFiles()
const result=await build({logLevel:'error',build:{write:false,cssCodeSplit:false,modulePreload:false,rolldownOptions:{output:{codeSplitting:false}}}})
const output=(Array.isArray(result)?result[0]:result).output
const js=output.find(a=>a.type==='chunk').code
const css=String(output.find(a=>a.fileName.endsWith('.css')).source).replace(/(\.\.\/|\.\/|\/)media\/(\w+\.webp)/g,(_,prefix,key)=>files[key])
const page=readFileSync('index.html','utf8')
 .replace(/<link rel="preload".*?>/,'')
 .replace('<script src="/config.js"></script>',()=>'<style>'+css+'</style><script>'+readFileSync('public/config.js','utf8')+'\nwindow.MR_FILES='+JSON.stringify(files)+'</script>')
 .replace('<script type="module" src="/src/main.ts"></script>',()=>'<script type="module">'+js.replaceAll('</script','<\\/script')+'</script>')
writeFileSync('dist/冕锐科技产品展示.html',page)
console.log('生成离线版',Buffer.byteLength(page),'字节')

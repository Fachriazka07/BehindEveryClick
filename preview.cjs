const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const files = ['index.html','font.css','style.css','three.min.js','map.js','model.js','app.js']
const read = name => fs.readFileSync(path.join(__dirname,name),'utf8')
function version(){
  return files.map(name=>fs.statSync(path.join(__dirname,name)).mtimeMs).join('-')
}
const live = `<script>
let baseline='VERSION'
setInterval(async()=>{
  if(document.hidden)return
  try{
    const response=await fetch('/version',{cache:'no-store'})
    if(response.ok && (await response.text())!==baseline)location.reload()
  }catch{}
},900)
</script>`
http.createServer((req,res)=>{
  const f=req.url.split('?')[0].slice(1)||'index.html'
  res.setHeader('Cache-Control','no-store')
  try{
    if(f==='version')return res.end(version())
    if(!files.includes(f)){res.writeHead(404);return res.end()}
    res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',html:'text/html'})[f.split('.').pop()]+'; charset=utf-8')
    const tag=version()
    const data=read(f)
    res.end(f==='index.html'?data.replace('</body>',live.replace('VERSION',tag)+'</body>'):data)
  }catch{res.writeHead(503);res.end()}
}).listen(0,'127.0.0.1',async function(){
  const url='http://127.0.0.1:'+this.address().port+'/'
  console.log(url)
  for(const name of [...files,'version']){
    const r=await fetch(url+name)
    console.log(name,r.status,(await r.text()).length)
  }
  if(process.argv.includes('--open')){
    console.log('Biarkan jendela ini terbuka. Tekan Ctrl+C untuk berhenti.')
    require('node:child_process').execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],err=>{
      if(err)console.log('Buka di browser: '+url)
    })
  }
})

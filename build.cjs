const fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8')
const html=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>'+read(file).replace(/<\/script/gi,'<\\/script')+'</script>')
fs.writeFileSync(process.argv[2]||'破晓战队.html',html+'\n<!--\n'+read('node_modules/phaser/LICENSE.md')+'\n-->')

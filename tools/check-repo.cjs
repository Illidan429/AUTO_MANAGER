const fs = require('node:fs')
const path = require('node:path').posix
const {execFileSync} = require('node:child_process')
process.chdir(require('node:path').resolve(__dirname, '..'))
const git = (...args) => execFileSync('git', args, {encoding:'utf8'})
const files = new Set(git('ls-files','-z').split('\0').filter(Boolean))
const errors = []
for(const file of files){
 if(/^[^/]+\.c?js$/.test(file))errors.push('Place scripts in src, tests or tools: '+file)
}
for(const [,script] of fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(!script.startsWith('node_modules/')&&!files.has(script))errors.push('Missing entry script '+script)
}
const index = 'docs/README.md'
const required = ['AGENTS.md','README.md',index,'docs/STATUS.md','docs/ROADMAP.md',
 'docs/ARCHITECTURE.md','docs/DECISIONS.md','docs/REPOSITORY.md','docs/CHANGELOG.md','docs/DISPATCH.md']
for(const name of required) if(!files.has(name)) errors.push('Missing tracked document '+name)
const linked = new Set()
let links=0
for(const file of files){
 if(/(^|\/)(node_modules|output|\.qa|dist|\.env[^/]*)(\/|$)|\.(dpapi|pem|key|log|bundle)$|^破晓战队\.html$/i.test(file)){
  errors.push('Private or generated path tracked: '+file)
  continue
 }
 if(!fs.existsSync(file)){errors.push('Missing working file: '+file);continue}
 if(!file.endsWith('.md'))continue
 const body=fs.readFileSync(file,'utf8')
 if(!body.trim())errors.push('Empty document: '+file)
 for(const [,url] of body.matchAll(/\]\(([^)]+)\)/g)){
  if(/^(https?:|mailto:|#)/i.test(url))continue
  const ref=path.join(path.dirname(file),decodeURIComponent(url.split('#')[0]))
  if(!files.has(ref))errors.push(file+' links to missing or untracked '+ref)
  if(file===index)linked.add(ref)
  links++
 }
 if(file==='docs/CHANGELOG.md'){
  for(const [,hash] of body.matchAll(/^\|[^|]+\|\s*([a-f0-9]{7,40})\s*\|/gm)){
   try {git('rev-parse','--verify','--quiet',hash+'^{commit}')}
   catch {errors.push('Unknown release commit '+hash+' (requires full history)')}
  }
 }
}
for(const file of files){
 if(file.startsWith('docs/')&&file.endsWith('.md')&&file!==index&&!linked.has(file))
  errors.push('Add to docs/README.md: '+file)
}
// Keep unresolved observations visible across releases, including when STATUS is replaced.
const ledger='docs/FEEDBACK.md'
if(!files.has(ledger)||!fs.existsSync(ledger))errors.push('Missing feedback ledger')
else {
 const rows=body=>body.split(/\r?\n/).filter(line=>/^\|\s*[A-Z]/.test(line))
  .map(line=>line.split('|').slice(1,-1).map(cell=>cell.trim()))
 const items=new Map(),due=[]
 const versions=fs.readFileSync('docs/CHANGELOG.md','utf8').matchAll(/^\| (\d+)\.(\d+)/gm)
 const rank=v=>{const [major,minor]=v.split('.').map(Number);return major*10000+minor}
 const current=Math.max(...Array.from(versions, v=>rank(v[1]+'.'+v[2])))
 const body=fs.readFileSync(ledger,'utf8')
 for(const row of rows(body)){
  const [id,,state,version]=row
  if(row.length!==7||row.some(x=>!x)||! /^[A-Z]+\d+$/.test(id)||!/^\d+\.\d+$/.test(version)
     ||!['已排期','进行中','待验证','已解决','已替代'].includes(state)||items.has(id)){
   errors.push('Invalid or duplicate feedback row: '+id);continue
  }
  items.set(id,version)
  if(!['已解决','已替代'].includes(state)&&rank(version)<=current)due.push(id)
 }
 if(!items.size||!Number.isFinite(current))errors.push('Cannot determine feedback review scope')
 if(git('ls-tree','--name-only','HEAD','--',ledger).trim()){
  for(const [id,,,version] of rows(git('show','HEAD:'+ledger))){
   if(!items.has(id))errors.push('Feedback removed: '+id)
   else if(rank(items.get(id))>rank(version)&&!body.includes(id+' '+version+' → '+items.get(id)))
    errors.push('Record deferral with reason: '+id+' '+version+' → '+items.get(id))
  }
 }
 if(due.length)console.log('Feedback to review before handoff: '+due.join(', '))
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
else console.log('Repository checks passed: '+files.size+' tracked files, '+links+' local links')

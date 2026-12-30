window.addEventListener('load',async()=>{
const errors=[],clicked=new Set,labels=new Set
let count=0,checks=0
window.addEventListener('error',e=>errors.push(current+' '+e.message+' line '+e.lineno))
window.addEventListener('unhandledrejection',e=>errors.push(String(e.reason)))
const check=(t,msg)=>{checks++;if(!t)errors.push(msg)}
try{
render('Dashboard')
check($$('[data-act="new-project"]').length===1,'single new novel')
$('[data-act="demo"]').click();let p=project(),c=chapter()
p.layers=[{name:'Example',id:uid(),features:[]}]
p.maps=[{id:uid(),name:'Map',layers:[],pins:[]}]
data.projects.push({...structuredClone(p),id:uid(),archived:true})
data.trash=[{id:uid(),projectId:p.id,note:{id:uid(),title:'Test',body:''}}]
p.undoBatch=[];p.records.Ledger[0].kind='Capital'
data.projects.push({...structuredClone(p),id:uid(),title:'Second book',demo:false})
render('Dashboard')
check($$('.hero').length===1&&$$('.project').length===1,'one card per active novel')
check(!/goal|this week|words today|manuscript words|today.s words/i.test(view.textContent),'dashboard cleanup')
let seed=JSON.stringify(data)
function reset(page){if(modal.open)modal.close();data=JSON.parse(seed);render(page)}
for(let page of groups.flatMap(g=>g.pages)){
 reset(page)
 check(!/writing goal|word target|today.s words|daily goal/i.test(view.textContent),page+' removed labels')
 let controls=()=>$$('button').filter(b=>!b.closest('dialog')&&!b.disabled)
 let list=controls().map((b,i)=>[i,b.dataset.act||b.dataset.cmd||b.dataset.go||b.id||b.textContent])
 for(let [i,key] of list){
 if(clicked.has(key)&&!['chapter','choose-theme','mode','shape','entry','move-chapter','editRecord','remove'].includes(key))continue
 try{
 reset(page);let b=controls()[i]
 if(!b)continue
 if($('#find-text')){$('#find-text').value='ferry';$('#replace-text').value='boat'}
 if($('#paper'))$('#paper').focus()
 b.click();count++;clicked.add(key)
 if(modal.open){
 for(let f of modalForm.elements)if(!f.value&&f.required)f.value=f.type==='number'?'12':f.type==='date'?'2025-05-04':'Example'
 if(key==='owner'){modalForm.elements.from.value='Mina';modalForm.elements.name.value='Samir'}
 if(key==='journal'){modalForm.elements.v0.value='10';modalForm.elements.v1.value='10'}
 if(key==='entry'&&page==='Ledger')modalForm.elements.amount.value='10'
 if(key==='budget')modalForm.elements.value.value='100'
 if(modalForm.checkValidity()){$('#modal-submit').click();clicked.add('Submit')}
 else modal.close()
 }
 }catch(err){errors.push(page+' '+key+' '+err.message)}
 }
}
reset('Ledger')
let b=books([{kind:'Capital',amount:100000},{kind:'Loan',amount:50000},{kind:'Income',amount:30000},{kind:'Expense',amount:-20000}])
check(b.assets===160000&&b.debt===50000&&b.equity===110000,'journal totals')
let refused=false;try{books([{lines:[['Asset / Cash',1]]}])}catch{refused=true}check(refused,'unbalanced')
reset('Search');$('#find-text').value='ferry';$('#replace-text').value='ship';$('#whole').checked=true;$('#sensitive').checked=false
$('[data-act="find"]').click();$('#selectedReplace').click();check(chapter().content.includes('ship'),'replace');$('[data-act="undoBatch"]').click();check(chapter().content.includes('ferry'),'undo')
reset('Comments');p=project();c=chapter();let anchor={start:4,quote:'ferry'};p.records.Comments[0].anchor=anchor;let old=c.content;c.content='<p>Once</p>'+old;remap(p,c,old);check(anchor.start===8,'anchor');old=c.content;c.content='';remap(p,c,old);check(anchor.lost,'orphan')
reset('Writing Editor');check(safeContent('<style>td{}</style><table><tr><td>Text</td></tr></table>').includes('<td>Text</td>'),'table')
p=project();while(p.chapters.length<14)p.chapters.push({...chapter(),id:uid(),title:'Chapter '+p.chapters.length});render(current);$('#pick').click();check($('#chapters').scrollHeight>$('#chapters').clientHeight,'scroll');$('#chapters').lastElementChild.click();check(chapter().title==='Chapter 13','switch')
reset('Writing Editor')
let blob=wordBytes(project())
await docxImport(new File([blob],'Test.docx'));modalForm.elements.target.value='';modalForm.requestSubmit();check(plain(chapter().content).includes('brass key'),'DOCX round trip')
reset('Writing Editor');$('#paper').textContent='twenty five thousand and three dollars';execute('digits');check($('#paper').textContent==='25003 dollars','numbers')
reset('Writing Editor')
let target=document.createTextNode('Selected line');$('#paper').replaceChildren(target)
let sel=getSelection();sel.setBaseAndExtent(target,0,target,8)
execute('comment');modalForm.elements.body.value='Check';modalForm.requestSubmit()
check(project().records.Comments.at(-1).anchor?.quote==='Selected','selected comment')
reset('Writing Editor')
target=document.createTextNode('Selected line');$('#paper').replaceChildren(target);sel.setBaseAndExtent(target,0,target,8)
execute('selectionReplace');modalForm.elements.replacement.value='New';modalForm.requestSubmit()
check($('#paper').textContent==='New line','selected replace')
let rawBackup=JSON.stringify(data)
check(await backupText(new File([zipBytes([['workspace.json',rawBackup]])],'test.zip'))===rawBackup,'ZIP restore')
reset('Dashboard')
const batch=chapterMarkdown('next.md','# Chapter 44: First\n\nOne.\n# **Chapter 45: Next (Updated)**\n\nTwo.')
const total=data.projects.length,oldCount=project().chapters.length
importChapters(batch);modalForm.requestSubmit()
check(data.projects.length===total&&project().chapters.length===oldCount+2,'append batch')
importChapters(batch);modalForm.requestSubmit()
check(project().chapters.length===oldCount+2,'skip duplicates')
importSingle('Another','<p>Chapter 46</p><p>Three.</p>');modalForm.elements.target.value='';modalForm.requestSubmit()
check(data.projects.length===total+1&&project().chapters.length===1,'separate project')
reset('Dashboard')
const importSample='# Chapter 44: Opening\n\nMonday, January 1, 2007\n\nVance Wood hired Elena Brooks as manager. Elena Brooks bought a Canon camera for $700. Vance Wood purchased the Sunset Warehouse for $90,000. Vance paid $125 in cash for repairs. Vance received $850 in cash from ticket sales. He estimated $350 for signage.'
const beforeBatch=project().chapters.length
importChapters(chapterMarkdown('incoming.md',importSample+'\n'+importSample));modalForm.requestSubmit()
const novel=project(),added=novel.chapters.at(-1)
check(novel.chapters.length===beforeBatch+1,'same-file duplicate')
check(novel.summaries?.[added.id]?.includes('Elena Brooks'),'summary')
check(novel.records.Timeline.some(x=>x.chapter===added.id&&x.date==='2007-01-01'),'import date')
check(novel.cast.includes('Elena Brooks')&&novel.records.Connections.some(x=>x.other==='Elena Brooks'),'import cast')
check(novel.records.Assets.some(x=>x.name==='Canon camera'&&x.owner==='Elena Brooks'),'asset')
check(novel.records.Properties.some(x=>x.name==='Sunset Warehouse'),'property')
const imported=novel.records.Ledger.filter(x=>x.importKey)
check(imported.length===2&&books(imported).cash===72500,'posted amounts')
check(novel.moneyReview.length===3,'unconfirmed amounts')
const unchanged=JSON.stringify(novel)
importChapters(chapterMarkdown('changed.md',importSample.replace('Opening','A different title')));modalForm.requestSubmit()
check(JSON.stringify(project())===unchanged,'renamed duplicate')
render('Ledger');execute('reviewMoney',{dataset:{id:novel.moneyReview[0].id}})
check(modalForm.elements.amount.value==='700.00','review amount')
modalForm.requestSubmit();check(novel.moneyReview[0].hidden&&novel.records.Ledger.filter(x=>x.importKey).length===3,'approve draft once')
const follow=chapterMarkdown('more.md','# Chapter 45: Another day\n\nMonday, January 1, 2007\n\nElena Brooks bought a Canon camera for $700. Vance Wood purchased the Sunset Warehouse for $90,000. Vance paid $125 in cash for repairs. Vance met Jules.')
importChapters(follow);modalForm.requestSubmit()
check(novel.cast.filter(n=>n==='Elena Brooks').length===1&&novel.cast.includes('Jules'),'reuse person')
check(novel.records.Assets.filter(x=>x.name==='Canon camera').length===1&&novel.records.Properties.filter(x=>x.name==='Sunset Warehouse').length===1,'reuse inventory')
check(novel.records.Ledger.filter(x=>x.importKey).length===3&&novel.moneyReview.length===3,'repeated money across chapters')
reset('World');check(!!$('#realMap'),'real map')
reset('Dashboard');$('[data-act=new-project]').click();$('[data-act=close-dialog]').click();check(!modal.open,'cancel')
}catch(e){errors.push(e.stack)}
await new Promise(f=>setTimeout(f,400))
document.body.innerHTML='<pre style="white-space:pre-wrap">'+esc(JSON.stringify({count,checks,errors,clicked:[...clicked]}))+'</pre>'
})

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
reset('Search');await spelling({content:'<p>writing qzzzzb</p>'});check($('#checkResult').textContent.includes('qzzzzb')&&!$('#checkResult').textContent.includes('writing'),'spell');if($('[data-act=learn]'))$('[data-act=learn]').click()
reset('Writing Editor')
let blob,original=download;download=(name,b)=>blob=b;wordFile(project());download=original
await docxImport(new File([blob],'Test.docx'));check(plain(chapter().content).includes('brass key'),'DOCX round trip')
reset('World');let transfer=new DataTransfer();transfer.items.add(new File([JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',geometry:{type:'Point',coordinates:[74,31]}}]})],'map.geojson'));let picker=$('#geoFile');picker.files=transfer.files;picker.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(f=>setTimeout(f,100));check(project().layers.length===2,'geojson')
reset('Dashboard');$('[data-act=new-project]').click();$('[data-act=close-dialog]').click();check(!modal.open,'cancel')
}catch(e){errors.push(e.stack)}
await new Promise(f=>setTimeout(f,400))
document.body.innerHTML='<pre style="white-space:pre-wrap">'+esc(JSON.stringify({count,checks,errors,clicked:[...clicked]}))+'</pre>'
})

from pathlib import Path
s=Path('index.html').read_text()
s=s.replace("const $=s=>", """const cache=new Map(),localStorage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},confirm=()=>true,alert=()=>{}
window.print=()=>{};HTMLInputElement.prototype.click=function(){if(this.type!=='file')HTMLElement.prototype.click.call(this)}
HTMLAnchorElement.prototype.click=()=>{}
const $=s=>""").replace('function go(page){','function go(page){render(page);return;').replace('})();\n</script>',Path('qa.js').read_text()+'\n})();\n</script>')
assert 'let count=0' in s
Path('qa.html').write_text(s)

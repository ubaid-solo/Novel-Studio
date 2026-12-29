"""Local edition. Run with Python 3.10+ beside index.html."""
import json, secrets, sqlite3, webbrowser, os, pathlib
from http.server import BaseHTTPRequestHandler, HTTPServer
root=pathlib.Path(os.environ.get("LOCALAPPDATA",pathlib.Path.home()))/"NovelStudio"
root.mkdir(exist_ok=True)
db=sqlite3.connect(root/"studio.sqlite")
db.execute("CREATE TABLE IF NOT EXISTS revisions(id INTEGER PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP, body TEXT NOT NULL)")
token=secrets.token_hex(32)
host="127.0.0.1:37421"
maps=root/'maps'
maps.mkdir(exist_ok=True)
def tileset(path):
 con=sqlite3.connect(path.resolve().as_uri()+'?mode=ro&immutable=1',uri=True)
 con.execute('PRAGMA trusted_schema=OFF')
 con.execute('PRAGMA query_only=ON')
 con.setlimit(sqlite3.SQLITE_LIMIT_LENGTH,10000000) if hasattr(con,'setlimit') else None
 return con
def catalog():
 result=[]
 for f in sorted(maps.glob('*.mbtiles')):
  if f.is_symlink() or not f.is_file():continue
  try:
   from contextlib import closing
   with closing(tileset(f)) as con:
    meta=dict(con.execute('SELECT name,value FROM metadata LIMIT 100'))
    z,x,y=con.execute('SELECT zoom_level,tile_column,tile_row FROM tiles ORDER BY zoom_level LIMIT 1').fetchone()
    if meta.get('format') not in ('jpg','jpeg','png','webp') or not 0<=z<=24:continue
    result.append(dict(file=f.name,label=meta.get('name',f.name),z=z,x=x,y=2**z-1-y,source=meta.get('attribution','Attribution missing. Check the dataset license.')))
  except (ValueError,TypeError,sqlite3.Error):continue
 return result

def latest():
 return db.execute("SELECT id,body FROM revisions ORDER BY id DESC LIMIT 1").fetchone() or (0,"null")
class Handler(BaseHTTPRequestHandler):
 def respond(self,s,status=200,mime='application/json'):
  b=s.encode();self.send_response(status);self.send_header('Content-Type',mime+'; charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(b)));self.send_header('X-Frame-Options','DENY');self.end_headers();self.wfile.write(b)
 def log_message(self,*args):pass
 def do_GET(self):
  if self.headers.get('Host')==host and self.path.startswith('/tiles/'):
   try:
    from contextlib import closing
    from urllib.parse import unquote
    _,_,secret,filename,z,x,y=self.path.split('/')
    f=maps/unquote(filename)
    z,x,y=map(int,(z,x,y))
    if secret!=token or f.parent!=maps or f.is_symlink() or f.suffix!='.mbtiles' or not f.is_file() or not (0<=z<=24 and 0<=x<2**z and 0<=y<2**z):raise ValueError()
    with closing(tileset(f)) as con:
     b=con.execute('SELECT tile_data FROM tiles WHERE zoom_level=? AND tile_column=? AND tile_row=? AND length(tile_data)<=9000000',(z,x,2**z-1-y)).fetchone()[0]
    mime='image/png' if b.startswith(b'\x89PNG') else 'image/jpeg' if b.startswith(b'\xff\xd8') else 'image/webp' if b[8:12]==b'WEBP' else None
    if not mime:raise ValueError()
    self.send_response(200);self.send_header('Content-Type',mime);self.send_header('X-Content-Type-Options','nosniff');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b);return
   except (IndexError,ValueError,TypeError,sqlite3.Error):return self.send_error(404)

  if self.headers.get("Host")==host and self.path=="/english.js":
   return self.respond(pathlib.Path(__file__).with_name("english.js").read_text(encoding="utf8"),mime="application/javascript")
  if self.headers.get("Host")!=host or self.path!='/':return self.send_error(404)
  i,body=latest()
  page=pathlib.Path(__file__).with_name('index.html').read_text(encoding='utf8')
  init=json.dumps(dict(key=token,maps=catalog(),rev=i,body=json.loads(body)),ensure_ascii=True).replace('<',r'\u003c')
  self.respond(page.replace('<script>','<script>window.studioDB='+init+';',1),mime='text/html')
 def do_POST(self):
  if self.path!='/save' or self.headers.get('Host')!=host or self.headers.get('Origin')!='http://'+host or self.headers.get('X-Studio')!=token:return self.send_error(403)
  try:
   n=int(self.headers['Content-Length'])
   if not 0<n<=64000000:return self.send_error(413)
   data=json.loads(self.rfile.read(n))
   if not isinstance(data['body']['projects'],list):raise ValueError()
   with db:
    db.execute('BEGIN IMMEDIATE')
    if data['rev']!=latest()[0]:return self.respond('{}',409)
    i=db.execute("INSERT INTO revisions(body) VALUES (?)",(json.dumps(data['body'],ensure_ascii=False),)).lastrowid
    db.execute('DELETE FROM revisions WHERE id<=?',(i-30,))
   self.respond(json.dumps({'rev':i}))
  except Exception:self.send_error(400)
if __name__=='__main__':
 server=HTTPServer(('127.0.0.1',37421),Handler)
 print('Novel Studio at http://'+host+'  |  Ctrl+C to stop')
 webbrowser.open('http://'+host)
 try:server.serve_forever()
 except KeyboardInterrupt:pass
 finally:server.server_close();db.close()

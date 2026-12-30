"""Local edition. Run with Python 3.10+ beside index.html."""
import json, secrets, sqlite3, webbrowser, os, pathlib
from http.server import BaseHTTPRequestHandler, HTTPServer
root=pathlib.Path(os.environ.get("LOCALAPPDATA",pathlib.Path.home()))/"NovelStudio"
root.mkdir(exist_ok=True)
db=sqlite3.connect(root/"studio.sqlite")
db.execute("CREATE TABLE IF NOT EXISTS revisions(id INTEGER PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP, body TEXT NOT NULL)")
token=secrets.token_hex(32)
host="127.0.0.1:37421"
def latest():
 return db.execute("SELECT id,body FROM revisions ORDER BY id DESC LIMIT 1").fetchone() or (0,"null")
class Handler(BaseHTTPRequestHandler):
 timeout=5
 def respond(self,s,status=200,mime='application/json'):
  b=s.encode();self.send_response(status);self.send_header('Content-Type',mime+'; charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(b)));self.send_header('X-Frame-Options','DENY');self.end_headers();self.wfile.write(b)
 def log_message(self,*args):pass
 def do_GET(self):
  if self.headers.get('Host')==host and self.path in ('/leaflet.js','/leaflet.css'):
   return self.respond(pathlib.Path(__file__).with_name(self.path[1:]).read_text(encoding='utf8'),mime='text/css' if self.path.endswith('css') else 'application/javascript')
  if self.headers.get("Host")==host and self.path=="/english.js":
   return self.respond(pathlib.Path(__file__).with_name("english.js").read_text(encoding="utf8"),mime="application/javascript")
  if self.headers.get("Host")!=host or self.path!='/':return self.send_error(404)
  i,body=latest()
  page=pathlib.Path(__file__).with_name('index.html').read_text(encoding='utf8')
  init=json.dumps(dict(key=token,rev=i,body=json.loads(body)),ensure_ascii=True).replace('<',r'\u003c')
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

from pathlib import Path
import tempfile,os,sqlite3,subprocess,sys,urllib.request as u,re,json,time
with tempfile.TemporaryDirectory() as t:
 d=Path(t)/'NovelStudio/maps';d.mkdir(parents=True)
 con=sqlite3.connect(d/'test.mbtiles');con.executescript("create table metadata(name,value);insert into metadata values('format','png');create table tiles(zoom_level,tile_column,tile_row,tile_data);insert into tiles values(1,0,1,x'89504E47');");con.close()
 proc=subprocess.Popen([sys.executable,'studio.py'],env={**os.environ,'BROWSER':'true','LOCALAPPDATA':t})
 try:
  time.sleep(.4);url='http://127.0.0.1:37421';page=u.urlopen(url).read().decode();init=json.loads(re.search('window.studioDB=(.*?);',page)[1]);assert init['maps'][0]['y']==0
  assert u.urlopen(url+'/tiles/'+init['key']+'/test.mbtiles/1/0/0').read()==b'\x89PNG'
  assert len(u.urlopen(url+'/english.js').read())>500000
  req=u.Request(url+'/save',b'{"rev":0,"body":{"projects":[]}}',{'Origin':url,'X-Studio':init['key']})
  assert u.urlopen(req).status==200
  try:u.urlopen(req);raise Exception()
  except u.HTTPError as e:assert e.code==409
  print('PASS TMS tile lookup, dictionary, SQLite save, stale rejection')
 finally:proc.terminate();proc.wait()

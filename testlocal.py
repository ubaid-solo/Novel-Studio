from pathlib import Path
import tempfile,os,sqlite3,subprocess,sys,urllib.request as u,re,json,time
with tempfile.TemporaryDirectory() as t:
 proc=subprocess.Popen([sys.executable,'studio.py'],env={**os.environ,'BROWSER':'true','LOCALAPPDATA':t})
 try:
  time.sleep(.4);url='http://127.0.0.1:37421';page=u.urlopen(url).read().decode();init=json.loads(re.search('window.studioDB=(.*?);',page)[1])
  assert u.urlopen(url+'/leaflet.js').status==200
  assert len(u.urlopen(url+'/english.js').read())>500000
  req=u.Request(url+'/save',b'{"rev":0,"body":{"projects":[]}}',{'Origin':url,'X-Studio':init['key']})
  assert u.urlopen(req).status==200
  try:u.urlopen(req);raise Exception()
  except u.HTTPError as e:assert e.code==409
  print('PASS map library, dictionary, SQLite save, stale rejection')
 finally:proc.terminate();proc.wait()

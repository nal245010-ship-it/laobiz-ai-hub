import os,subprocess as sp,requests,time,tempfile,secrets
with tempfile.TemporaryDirectory() as db:
 url='http://127.0.0.1:8794'
 env=dict(os.environ,DB_PATH=db,PORT='8794',ORIGIN=url,NEW_PASSWORD=secrets.token_hex(12),KIOSK_ID='LA-1',DEVICE_KEY=secrets.token_hex(32))
 for role in ['user','admin','vendor']:
  sp.run(['node','server.mjs','create',role+'@eco.la',role],env=env,check=True)
 proc=sp.Popen(['node','server.mjs'],env=env)
 try:
  def login(role):
   c=requests.Session();c.trust_env=False;c.headers.update({'Origin':url})
   for _ in range(80):
    try:
     r=c.get(url);assert 'window.ECO_SERVER=true' in r.text;break
    except requests.ConnectionError:time.sleep(.2)
   r=c.post(url+'/login',json={'email':role+'@eco.la','password':env['NEW_PASSWORD']})
   assert r.ok,r.text;return c
  user=login('user');admin=login('admin');vendor=login('vendor')
  def post(c,a,ok=True):
   r=c.post(url+'/action',json=a);assert r.ok==ok,r.text[:250];return r.json()
  post(user,dict(type='list',key='f'),False)
  post(user,dict(type='join',name='Demo',detail='cotton',key='join'))
  post(user,dict(type='join',name='Demo',detail='cotton',key='join2'),False)
  post(admin,dict(type='reviewVendor',id='user@eco.la',ok=True,key='review'))
  event=dict(material='PET',owner_id='user@eco.la',kiosk_id='LA-1',fill_pct=80,weight_kg=.02,idempotency_key='demo-012345678')
  assert not user.post(url+'/telemetry',json=event).ok
  for _ in range(2):assert user.post(url+'/telemetry',json=event,headers={'Authorization':'Bearer '+env['DEVICE_KEY']}).ok
  assert user.post(url+'/state',json={}).json()['points']==5
  assert vendor.post(url+'/state',json={}).json()['points']==0
  from concurrent.futures import ThreadPoolExecutor
  def order(i):return user.post(url+'/action',json=dict(type='buy',key='o'+str(i),lines=[dict(id='p0',qty=12)],pay=0,to='a'))
  with ThreadPoolExecutor(2) as pool:assert sum(r.ok for r in pool.map(order,[0,1]))==1
  assert len(admin.post(url+'/state',json={}).json()['market']['orders'])==1
  print('server tests passed')
 finally:proc.terminate();proc.wait()

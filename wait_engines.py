import urllib.request,time,sys
n=int(sys.argv[1]);t=time.time();ok=0
while time.time()-t<90:
    ok=0
    for p in range(50021,50021+n):
        try:
            urllib.request.urlopen("http://127.0.0.1:%d/version"%p,timeout=2);ok+=1
        except Exception: pass
    if ok==n: break
    time.sleep(2)
print("engines ready: %d / %d"%(ok,n))

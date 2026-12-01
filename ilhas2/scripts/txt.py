import re,sys,html
t=open(sys.argv[1],'rb').read().decode('utf-8','replace')
t=re.sub(r'(?is)<(script|style|noscript).*?</\1>','',t)
t=re.sub(r'(?is)<a [^>]*href="([^"]+)"[^>]*>(.*?)</a>',lambda m:' ['+re.sub('<[^>]+>','',m.group(2)).strip()+' -> '+m.group(1)+'] ',t)
t=re.sub(r'(?i)<(br|/p|/li|/tr|/h\d|/div)[^>]*>','\n',t)
t=html.unescape(re.sub('<[^>]+>',' ',t))
lines=[re.sub(r'[ \t\xa0]+',' ',l).strip() for l in t.split('\n')]
print('\n'.join(l for l in lines if l))

import re,os
T=os.path.dirname(os.path.abspath(__file__))+'/tpl/'
P='/Users/chi/Coding/Private/learn-web/src/projects/runner/'
for v in ('starter','finished'):
  for li,l in enumerate(('de','en')):
    os.makedirs(P+f'{v}/{l}',exist_ok=True)
    for f in ('index.html','style.css','script.js'):
      s=open(T+f+'.txt').read(); fin=v=='finished'
      s=re.sub(r'<<(.*?)\|\|(.*?)>>',lambda m:m[2 if fin else 1],s,flags=re.S)
      s=re.sub(r'\[\[(.*?)\]\]',lambda m:m[1] if fin else '',s,flags=re.S)
      s=re.sub(r'\{\{(.*?)\|(.*?)\}\}',lambda m:m[li+1],s,flags=re.S)
      s=s.replace('background: ##;','background: %s;'%('#8fd0c8' if fin else '#f98e5c'))
      open(P+f'{v}/{l}/{f}','w').write(s.rstrip()+'\n')
      if l=='de': print(v,f,s.count('\n'))

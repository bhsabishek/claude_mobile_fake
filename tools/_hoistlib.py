import re,sys
p=sys.argv[1];s=open(p).read()
defs=re.findall(r"LIB\['([^']+)'\]=(\[[^\]]+\]);",s)
s=re.sub(r"LIB\['[^']+'\]=\[[^\]]+\];","",s)
objs=re.findall(r"\nObject\.assign\(LIB,\{(.*?)\}\);",s[200:])
add=",".join("'%s':%s"%(k,v) for k,v in defs)
i=s.index("Object.assign(LIB,{")+len("Object.assign(LIB,{")
s=s[:i]+add+(',' if add else '')+s[i:]
open(p,'w').write(s);print(len(defs))

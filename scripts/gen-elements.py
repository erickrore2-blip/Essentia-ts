import json, re
d = json.load(open('scripts/PeriodicTableJSON.json'))['elements'][:118]
raw = open('/home/claude/essentia/tools/data.js').read()
names = re.search(r'RAW = "(.*?)"', raw).group(1).split('|')
def cat(z):
    L={'am':[3,11,19,37,55,87],'at':[4,12,20,38,56,88],'ng':[2,10,18,36,54,86,118],'hl':[9,17,35,53,85,117],'nm':[1,6,7,8,15,16,34],'md':[5,14,32,33,51,52],'mp':[13,31,49,50,81,82,83,84,113,114,115,116]}
    for k,v in L.items():
        if z in v: return k
    if 57<=z<=71: return 'ln'
    if 89<=z<=103: return 'ac'
    return 'mt'
PH={'Gas':'Gas','Liquid':'Líquido','Solid':'Sólido'}
out=[]
for e,n in zip(d,names):
    sym,name,mass=n.split(' ')
    assert sym==e['symbol'],(sym,e['symbol'])
    c2=lambda k: None if e.get(k) is None else round(e[k]-273.15,1)
    dens=e.get('density')
    out.append(dict(z=e['number'],s=sym,n=name,m=mass,c=cat(e['number']),
      x=e['xpos'],y=e['ypos'],p=e['period'],g=e.get('group') if e['xpos']<=18 and e['ypos']<=7 else None,
      b=e.get('block'),ph=PH.get(e.get('phase'),e.get('phase')),
      mp=c2('melt'),bp=c2('boil'),d=dens,du=e.get('density_unit') or ('g/L' if e.get('phase')=='Gas' else 'g/cm³'),
      en=e.get('electronegativity_pauling'),sh=e.get('shells'),cf=e.get('electron_configuration'),cs=e.get('electron_configuration_semantic'),
      by=e.get('discovered_by'),cpk=e.get('cpk-hex')))
open('src/data/elements.json','w').write(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print(len(out), out[7])

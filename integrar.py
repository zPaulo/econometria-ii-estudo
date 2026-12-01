import json
from pathlib import Path
root=Path('..')
paths=[root/'questoes-1va.json',*sorted((root/'data').glob('questoes*.json'))]
q=[]
for p in paths:
 for item in json.loads(p.read_text(encoding='utf-8-sig')):
  assert len(item['alternativas'])==4 and 0<=item['correta']<4
  q.append(item)
assert len({x['id'] for x in q})==len(q)
Path('data/questoes.json').write_text(json.dumps(q,ensure_ascii=False,indent=2),encoding='utf-8')
print(len(q))

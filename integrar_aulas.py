import json
from pathlib import Path

data = Path(__file__).resolve().parent / 'data'
sources = data / 'fontes-aulas'
lessons = []
for name in ('aulas_fundamentos.json', 'aulas_modelos.json', 'aulas_diagnosticos.json'):
    for lesson in json.loads((sources / name).read_text(encoding='utf-8-sig')):
        review = lesson['revisao']
        assert review['ideia'] and review['alerta']
        assert len(review['conceitos']) == 3 and all(c['titulo'] and c['texto'] for c in review['conceitos'])
        assert review['caso']['pergunta'] and review['caso']['resposta']
        assert lesson['tempo'] > 0 and lesson['secoes']
        lessons.append(lesson)
assert len(lessons) == len({lesson['id'] for lesson in lessons}) == 16
(data / 'aulas.json').write_text(json.dumps(lessons, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(len(lessons), 'aulas com revisão conceitual')

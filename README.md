# Econometria II

Caderno local de estudo em Next.js para a 3ª VA. O plano distribui 16 aulas em sete blocos de duas horas. Cada aula começa com revisão conceitual, caso aplicado, leitura de gráfico e questões comentadas. Teoria detalhada, fórmulas, exemplos numéricos e exercícios de cálculo ficam na consulta técnica opcional.

O Simulado da 3ª VA traz 20 questões conceituais dos sete módulos. Três pedem leitura de gráficos. O gabarito comentado é liberado após a entrega. Cada acerto vale 0,50 ponto. Erros e respostas em branco valem zero. A nota máxima é 10.

O Simulado Final traz 10 questões conceituais com valor de 1 ponto por acerto. Cada par de erros anula um acerto, até a nota chegar a zero. Um erro sem par e respostas em branco valem zero. O cartão de respostas e o gabarito da Final são separados dos da 3ª VA.

## Iniciar

Com Node.js 22 ou superior, abra o PowerShell nesta pasta. Execute `npm ci` se precisar instalar as dependências e depois `npm run dev`. Abra http://localhost:3000. Para encerrar, pressione Ctrl+C no terminal.

O progresso, os exercícios e o cartão da prova ficam salvos no navegador. Os materiais da disciplina estão em `public/materiais`.

## Verificar e atualizar

Execute `npm test` e `npm run build`. As fontes das aulas ficam em `data/fontes-aulas` e são integradas por `python integrar_aulas.py`. A seleção de treino fica em `app/curriculum.ts`. A prova e suas resoluções ficam em `app/exam-questions.ts`.

As notas e observações por aula estão em [AVALIACAO_DAS_AULAS.md](AVALIACAO_DAS_AULAS.md).

## GitHub Pages

O GitHub Pages publica o build estático versionado na raiz da `main`. O arquivo `_config.yml` permite apenas os arquivos do site. Depois de alterar o caderno, gere a exportação e atualize os arquivos do build na raiz antes de enviar o commit.

Para publicar diretamente de `out/`, selecione **GitHub Actions** em **Settings → Pages → Source** e execute o workflow **Publicar no GitHub Pages**.

Execute `npm run build:pages` para gerar a versão pública em `out/`. A biblioteca de referência e seus arquivos ficam disponíveis no projeto local. O site público inclui as aulas e o simulado, com o progresso salvo no navegador de cada visitante.

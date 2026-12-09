# Econometria II

Caderno local de estudo em Next.js para a 3ª VA. O plano distribui 16 aulas em sete blocos de duas horas. Cada aula começa com revisão conceitual, caso aplicado, leitura de gráfico e questões comentadas. Teoria detalhada, fórmulas, exemplos numéricos e exercícios de cálculo ficam na consulta técnica opcional.

A Revisão 3ª V.A. reúne as 20 questões da prova de 02/12/2026, com os gráficos e as saídas do RStudio. Cada questão tem correção comentada individual, e as respostas ficam salvas neste navegador. O arquivo autônomo está em `public/revisao-3va.html`.

O Simulado Final sorteia 10 questões de um banco de 40 itens inéditos, no estilo da 3ª V.A., com gráficos e saídas ilustrativas. Cada tentativa combina três questões diretas, quatro aplicadas e três desafios. A rotação cobre todo o banco em quatro tentativas, sem repetir questões da prova anterior nem na transição para um novo ciclo. A ordem e as alternativas são embaralhadas, e o cartão e a rotação ficam salvos neste navegador. Cada acerto vale 1 ponto, cada par de erros anula um acerto e a nota mínima é zero. Um erro sem par e respostas em branco valem zero. Questões de múltipla marcação exigem o conjunto completo. O gabarito comentado aparece após a entrega.

## Iniciar

Com Node.js 22 ou superior, abra o PowerShell nesta pasta. Execute `npm ci` se precisar instalar as dependências e depois `npm run dev`. Abra http://localhost:3000. Para encerrar, pressione Ctrl+C no terminal.

O progresso, os exercícios e o cartão da prova ficam salvos no navegador. Os materiais da disciplina estão em `public/materiais`.

## Verificar e atualizar

Execute `npm test` e `npm run build`. As fontes das aulas ficam em `data/fontes-aulas` e são integradas por `python integrar_aulas.py`. A seleção de treino fica em `app/curriculum.ts`. O banco em rotação do Simulado Final fica em `app/final-rotation-bank.ts`.

As notas e observações por aula estão em [AVALIACAO_DAS_AULAS.md](AVALIACAO_DAS_AULAS.md).

## GitHub Pages

O GitHub Pages publica o build estático versionado na raiz da `main`. O arquivo `_config.yml` permite apenas os arquivos do site. Depois de alterar o caderno, gere a exportação e atualize os arquivos do build na raiz antes de enviar o commit.

Para publicar diretamente de `out/`, selecione **GitHub Actions** em **Settings → Pages → Source** e execute o workflow **Publicar no GitHub Pages**.

Execute `npm run build:pages` para gerar a versão pública em `out/`. A biblioteca de referência e seus arquivos ficam disponíveis no projeto local. O site público inclui as aulas e o simulado, com o progresso salvo no navegador de cada visitante.

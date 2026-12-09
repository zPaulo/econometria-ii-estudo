import { question } from './question.ts';
import type { Question } from './question';

type Exhibit = Pick<Question, 'figure' | 'output'>;
const source = 'Simulado Final · questão inédita inspirada no formato da 3ª V.A. de 02/12/2026';

const mc = (id: string, lesson: string, topic: string, prompt: string, answer: string,
  distractors: string[], why: string, exhibit: Exhibit = {}): Question =>
  ({ ...question('final26-' + id, lesson, topic, prompt, answer, distractors, why, source), ...exhibit });

const vf = (id: string, lesson: string, topic: string, prompt: string, answer: boolean, why: string): Question =>
  mc(id, lesson, topic, '(V ou F) ' + prompt, answer ? 'Verdadeiro' : 'Falso', [answer ? 'Falso' : 'Verdadeiro'], why);

const multi = (id: string, lesson: string, topic: string, pergunta: string, alternativas: string[],
  correct: number[], explicacao: string, exhibit: Exhibit = {}): Question =>
  ({ id: 'final26-' + id, lesson, tema: topic, pergunta, alternativas, correta: -1, explicacao, fonte: source,
    response: { kind: 'multiple', correct }, ...exhibit });

const output = (title: string, headers: string[], rows: string[][]): Exhibit => ({ output: { title, headers, rows } });

const code = (id: string, lesson: string, tema: string, pergunta: string, correct: string,
  explicacao: string, exhibit: Exhibit): Question =>
  ({ id: 'final26-' + id, lesson, tema, pergunta, alternativas: [], correta: -1, explicacao, fonte: source,
    response: { kind: 'code', correct }, ...exhibit });

// Uma questão por grupo. Grupos da mesma capacidade permitem percorrer
// todo o banco mantendo os assuntos e os formatos a cada prova.
export const finalPracticeGroups = [
  // Tendência e extrapolação
  { questions: [
    mc('01', 'fund-tendencia', 'Resíduo da reta', 'O gráfico mostra as importações observadas e a reta ajustada. Em qual dos três meses observados o resíduo é positivo?',
      'No segundo mês.', ['No primeiro mês.', 'No terceiro mês.', 'Em todos os três meses.'],
      'No segundo mês a observação é 15 e o ajuste é 13. O resíduo é observado menos ajustado, ou +2.', { figure: 'practice-trend' }),
    mc('02', 'fund-tendencia', 'Projeção fora da amostra', 'O gráfico compara a reta estimada com os valores observados. Que informação o último ponto da reta traz?',
      'Uma projeção de 22 unidades, ainda sem realização observada.', ['Uma observação efetiva de 22 unidades.', 'Um resíduo igual a zero no quinto mês.', 'Uma previsão de 19 unidades no quinto mês.'],
      'A reta chega a 22 no quinto ponto, mas a série observada termina no terceiro. Para calcular o resíduo do quinto mês, falta o valor realizado.', { figure: 'practice-trend' }),
    multi('03', 'fund-tendencia', 'Validade da leitura gráfica', 'Uma gráfica projeta compras de papel a partir da reta do gráfico. Marque as conclusões sustentadas pelo que está desenhado.',
      ['A trajetória ajustada sobe à taxa de 3 unidades por período.', 'As três realizações apresentadas coincidem com a reta.', 'O quarto ponto da reta é uma projeção.', 'O gráfico prova que não houve mudança de regime.'], [0, 2],
      'A reta cresce de 10 para 13, 16 e 19. A série observada termina antes do quarto ponto, e o gráfico sozinho não comprova estabilidade estrutural.', { figure: 'practice-trend' }),
    mc('04', 'fund-tendencia', 'Ajuste e crescimento observado', 'Entre o segundo e o terceiro mês, como se comparam a variação observada e a variação ajustada no gráfico?',
      'A observada fica estável e a ajustada cresce 3 unidades.', ['As duas crescem 3 unidades.', 'A observada cresce 3 unidades e a ajustada fica estável.', 'A observada cai 2 unidades e a ajustada cresce 6.'],
      'Os dois pontos observados são iguais a 15. A reta ajustada sobe de 13 para 16.', { figure: 'practice-trend' }),
  ] },
  // Variáveis binárias
  { questions: [
    mc('05', 'fund-dummies', 'Dummies trimestrais', 'Uma regressão com intercepto compara vendas dos quatro trimestres. O terceiro trimestre foi omitido. O coeficiente do primeiro é −18. Qual interpretação cabe?',
      'O primeiro trimestre tem nível ajustado 18 unidades menor que o terceiro.', ['O primeiro trimestre tem nível ajustado igual a −18.', 'O primeiro trimestre fica 18 unidades abaixo do segundo.', 'As vendas caem 18 unidades a cada trimestre.'],
      'Uma dummy compara a categoria representada à categoria omitida, mantendo os demais regressores fixos.'),
    mc('06', 'fund-dummies', 'Identificação de um pulso', 'Uma enchente afetou a produção só em maio de um ano. O restante da trajetória permaneceu como antes. Que especificação representa diretamente o evento?',
      'Uma dummy que vale 1 somente no mês da enchente.', ['Uma dummy igual a 1 em todo mês de maio.', 'Uma dummy igual a 1 da enchente em diante.', 'Uma interação pós-enchente que cresce com o tempo.'],
      'O pulso separa um efeito de uma única data. Uma dummy de calendário repetiria o choque em todos os meses de maio.'),
    vf('07', 'fund-dummies', 'Colinearidade no calendário', 'Com intercepto, é possível estimar coeficientes identificados para as doze dummies mensais juntas, sem impor restrição.', false,
      'As doze dummies somam 1 em cada linha, reproduzindo o intercepto. É preciso omitir uma categoria ou impor uma restrição equivalente.'),
    mc('08', 'fund-dummies', 'Nível e inclinação', 'A partir de abril, o preço ajustado passa a subir mais rápido, mas a trajetória nova coincide com a anterior no próprio abril. Qual termo permite esse padrão?',
      'Tempo contado desde abril multiplicado por uma dummy pós-abril.', ['Apenas um pulso em abril.', 'Apenas uma dummy de degrau.', 'Uma dummy para todo mês de abril, em todos os anos.'],
      'O tempo centrado vale zero em abril e cresce daí em diante. A interação altera a inclinação sem provocar um salto na data.'),
  ] },
  // Leitura de decomposição
  { questions: [
    mc('09', 'fund-decomposicao', 'Decomposição aditiva', 'Leia a série do gráfico no segundo trimestre observado. Qual par contém o efeito sazonal e o irregular, nessa ordem?',
      '+2 e +1.', ['+3 e +2.', '−2 e +1.', '+1 e −2.'],
      'A observada é 51, a ajustada 49 e a tendência 48. Logo o sazonal é 51 − 49 = 2 e o irregular é 49 − 48 = 1.', { figure: 'rotation-decomp-a' }),
    mc('10', 'fund-decomposicao', 'Mudança do efeito trimestral', 'No gráfico, compare os terceiros trimestres dos dois anos. Em qual deles a sazonalidade aditiva elevou mais a série observada?',
      'Elevou igualmente nos dois anos.', ['No terceiro trimestre do primeiro ano.', 'No terceiro trimestre do segundo ano.', 'O efeito foi negativo nos dois anos.'],
      'No primeiro ano, 68 − 60 = 8. No segundo, 81 − 73 = 8. Os dois efeitos são iguais.',
      { figure: 'rotation-decomp-b' }),
    multi('11', 'fund-decomposicao', 'Reconstrução de componentes', 'Considere o primeiro trimestre do segundo ano da decomposição aditiva exibida. Marque as leituras corretas.',
      ['O fator sazonal é −4.', 'O irregular é −2.', 'O nível observado é maior que o ajustado.', 'A tendência é menor que a linha ajustada.'], [0, 1],
      'A observada vale 54, a ajustada vale 58 e a tendência vale 60. As diferenças são −4 e −2.', { figure: 'rotation-decomp-a' }),
    mc('12', 'fund-decomposicao', 'Observada acima da tendência', 'No segundo trimestre do segundo ano, a observada chega a 74 e a tendência a 72. Como essa diferença de duas unidades se decompõe no gráfico?',
      'Uma unidade sazonal e uma unidade irregular.', ['Duas unidades sazonais e irregular nulo.', 'Duas unidades irregulares e sazonal nulo.', 'Três unidades sazonais e irregular de −1.'],
      'A linha ajustada passa por 73. A sazonalidade é 74 − 73 = 1 e o irregular é 73 − 72 = 1.', { figure: 'rotation-decomp-b' }),
  ] },
  // Ajuste sazonal e saída de previsão
  { questions: [
    mc('13', 'fund-decomposicao', 'X-11 e SEATS', 'A equipe encontra o mesmo ajuste para janeiro com X-11 e SEATS. Qual passo ajuda a decidir se a escolha do método importa para o estudo?',
      'Comparar as séries ajustadas e os diagnósticos ao longo da amostra.', ['Assumir que os métodos são idênticos, pois concordaram em janeiro.', 'Comparar somente os nomes das opções do programa.', 'Somar os dois componentes sazonais e aplicar a soma.'],
      'X-11 usa filtros e SEATS extrai componentes de um modelo. Um ponto em comum não representa a série inteira.'),
    mc('14', 'previsao-avaliacao', 'Previsão central e cenário pessimista', 'A saída foi produzida antes de um atraso logístico. Se a equipe usar o limite inferior apenas como cenário pessimista para março, qual valor deve apresentar?',
      '82.', ['101.', '120.', '92.'],
      'O cenário pedido usa a coluna lowerci em março, que vale 82. O número não mede separadamente o impacto do atraso.',
      output('Previsões de embarques', ['Mês', 'forecast', 'lowerci', 'upperci'], [['Março', '101', '82', '120'], ['Abril', '111', '92', '130']])),
    vf('15', 'previsao-avaliacao', 'Interpretação de intervalos', 'A coluna upperci da saída de previsão mede, por si só, o efeito esperado de uma redução de tarifas anunciada depois da estimação.', false,
      'O limite superior descreve a incerteza sob o modelo adotado. Uma mudança posterior exige cenário ou modelo de intervenção próprio.'),
    multi('16', 'fund-decomposicao', 'Dessazonalização instrumental', 'Uma série mensal apresenta picos estáveis a cada dezembro. A analista quer estudar mudanças de curto prazo sem o calendário recorrente. Marque as afirmações defensáveis.',
      ['A série dessazonalizada pode ser útil para comparar meses consecutivos.', 'O ajuste sazonal garante resíduos sem autocorrelação.', 'A recorrência em dezembro justifica investigar efeitos de calendário.', 'A tendência desaparece por definição quando se retira a sazonalidade.'], [0, 2],
      'Retirar sazonalidade ajuda a isolar movimentos que não se repetem pelo calendário. Tendência e autocorrelação são questões distintas.'),
  ] },
  // Suavização simples e Holt
  { questions: [
    mc('17', 'fund-simples-holt', 'Atualização do nível', 'Com α = 0,25, o nível anterior era 80 e a nova observação é 100. Qual é o nível atualizado na suavização exponencial simples?',
      '85.', ['80.', '95.', '100.'], 'O nível vira 0,25 × 100 + 0,75 × 80 = 85.'),
    vf('18', 'fund-simples-holt', 'Horizontes da suavização simples', 'Na suavização exponencial simples, o mesmo nível atualizado serve para prever um e quatro passos a partir da mesma data.', true,
      'O modelo SES usa somente o nível. As previsões feitas na mesma origem são constantes em todos os horizontes.'),
    mc('19', 'fund-simples-holt', 'Holt e tendência decrescente', 'Um ajuste de Holt sem amortecimento termina com nível 210 e tendência de −7 unidades por mês. Qual é a previsão para três meses à frente?',
      '189.', ['203.', '217.', '231.'], 'A projeção é ℓ + hb, ou 210 + 3 × (−7) = 189.'),
    mc('20', 'fund-simples-holt', 'Reação a uma mudança de nível', 'Dois modelos SES têm a mesma previsão antes de um salto. O primeiro usa α = 0,15 e o segundo α = 0,70. Qual reage mais à observação do salto?',
      'O segundo, por dar mais peso à observação recente.', ['O primeiro, por dar mais peso à observação recente.', 'Ambos reagem igualmente se a observação for positiva.', 'Nenhum muda antes de atualizar uma inclinação.'],
      'O nível atualizado responde ao novo erro em proporção a α. O segundo incorpora 70% do erro e o primeiro, 15%.'),
  ] },
  // Sazonalidade aditiva e multiplicativa
  { questions: [
    mc('21', 'fund-winters-ets', 'Projeção aditiva', 'O nível terminal é 160, a inclinação é +5 por trimestre e o índice sazonal aditivo do trimestre-alvo é −9. Qual a previsão a três passos?',
      '166.', ['175.', '151.', '184.'], 'Some nível, três períodos de tendência e o efeito sazonal: 160 + 15 − 9 = 166.'),
    mc('22', 'fund-winters-ets', 'Projeção multiplicativa', 'A projeção de nível e tendência de uma série positiva ficou em 250 unidades para junho. O índice multiplicativo de junho é 0,88. Qual é a previsão?',
      '220.', ['249,12.', '250,88.', '280.'], 'O índice de 0,88 reduz a projeção em 12%. O valor é 250 × 0,88 = 220.'),
    mc('23', 'fund-winters-ets', 'Escolha pela SQE', 'Todos os ajustes usam a mesma amostra e a mesma inicialização. Exige-se atualização de tendência, com β positivo. Qual é o menor SQE entre os candidatos elegíveis?',
      '118, do modelo C.', ['111, do modelo A.', '122, do modelo B.', '120, do modelo D.'],
      'O modelo A tem β = 0 e está fora do critério. Entre B, C e D, 118 é o menor valor.',
      output('Ajustes Holt–Winters', ['Modelo', 'β', 'SQE'], [['A', '0', '111'], ['B', '0,08', '122'], ['C', '0,12', '118'], ['D', '0,05', '120']])),
    multi('24', 'fund-winters-ets', 'Escolha da forma sazonal', 'O consumo de energia tem picos de inverno 20 unidades acima do nível em anos de demanda tanto baixa quanto alta. Marque as afirmações defensáveis.',
      ['Uma forma aditiva é uma candidata natural.', 'O acréscimo absoluto se manteve aproximadamente constante.', 'Um mesmo percentual descreve necessariamente todos os picos.', 'O componente sazonal deve ser retirado por diferenciação em qualquer modelo.'], [0, 1],
      'Uma diferença estável em unidades favorece uma forma aditiva. Se o nível muda, a mesma diferença absoluta corresponde a percentuais diferentes.'),
  ] },
  // Leitura de correlogramas sazonais
  { questions: [
    mc('25', 'sarima', 'Sazonalidade trimestral no gráfico', 'Esta é a FAC residual de um modelo para dados trimestrais. Qual pista orienta o próximo diagnóstico?',
      'Picos nos lags 4, 8 e 12 indicam dependência residual em múltiplos de um ano.', ['Picos nos lags 1, 2 e 3 identificam um MA(3).', 'A escala da FAC obriga usar D = 2.', 'O padrão prova que a série é normal.'],
      'Quatro trimestres correspondem a um ano. Os múltiplos de 4 apontam uma dinâmica que o modelo ainda não capturou.', { figure: 'rotation-sarima-a' }),
    mc('26', 'sarima', 'Contraste entre lags regulares e sazonais', 'Na FAC residual mensal, a maior parte dos lags curtos fica perto de zero. O que torna o ajuste suspeito?',
      'Ainda aparecem picos nos lags 12 e 24.', ['As barras mostram picos nos lags 4 e 8.', 'O lag zero não apareceu entre as barras.', 'Um gráfico mensal deve ter somente 12 barras.'],
      'Os lags 12 e 24 correspondem a um e dois anos. Resíduos com esse padrão pedem diagnóstico de dependência sazonal.', { figure: 'rotation-sarima-b' }),
    mc('27', 'sarima', 'Padrão regular na FAC', 'O correlograma é de resíduos trimestrais. Qual decisão faz sentido ao comparar os primeiros lags com os lags sazonais?',
      'Investigar primeiro a dependência de curto prazo, concentrada no lag 1.', ['Forçar duas diferenças sazonais, por serem dados trimestrais.', 'Interpretar a barra do lag 1 como um quarto de ponto de significância.', 'Concluir que a maior barra está no lag 4.'],
      'A barra do lag 1 é a mais forte; os lags 4, 8 e 12 não formam um padrão de picos nesse gráfico.', { figure: 'rotation-sarima-c' }),
    multi('28', 'sarima', 'Sinal de uma barra sazonal', 'Observe a FAC residual da série mensal. Marque as leituras defensáveis.',
      ['O lag 12 tem uma associação negativa forte.', 'A barra do lag 12 aponta para investigação da dinâmica anual.', 'A barra do lag 12 é positiva.', 'Uma barra isolada determina todas as ordens do SARIMA.'], [0, 1],
      'O maior pico em valor absoluto está abaixo de zero no lag anual. Sua presença alerta para dependência, sem identificar sozinha as ordens.', { figure: 'rotation-sarima-d' }),
  ] },
  // Processos estocásticos
  { questions: [
    mc('29', 'processos-estocasticos', 'Previsão com deriva', 'Um passeio aleatório satisfaz yₜ = yₜ₋₁ + 2 + εₜ. O último valor foi 35. Qual é a previsão a quatro passos, com E[εₜ] = 0?',
      '43.', ['35.', '37.', '45.'], 'A deriva esperada se acumula por quatro períodos: 35 + 4 × 2 = 43.'),
    mc('30', 'processos-estocasticos', 'Variância da previsão', 'Em um passeio aleatório com inovações independentes de variância 9, qual é a variância do erro de previsão a cinco passos?',
      '45.', ['9.', '15.', '225.'], 'O erro soma cinco inovações independentes, portanto a variância é 5 × 9 = 45.'),
    vf('31', 'processos-estocasticos', 'Média constante e estacionariedade', 'Um passeio aleatório sem deriva e com nível inicial fixo tem esperança constante, mas sua variância cresce com o tempo.', true,
      'A média é o nível inicial. A variância aumenta pela soma das variâncias dos choques acumulados.'),
    mc('32', 'processos-estocasticos', 'Componente determinístico', 'A série satisfaz yₜ = 70 + 1,5t + uₜ, com uₜ estacionário. Qual transformação recupera diretamente uₜ?',
      'Subtrair 70 + 1,5t de yₜ.', ['Subtrair só a constante 70.', 'Subtrair a observação inicial de cada período.', 'Multiplicar yₜ pelo índice t.'],
      'A tendência do enunciado é determinística. Tirar toda a reta deixa exatamente uₜ.'),
  ] },
  // Dickey–Fuller
  { questions: [
    mc('33', 'raiz-unitaria', 'Dickey–Fuller em níveis', 'Considere yₜ = ρyₜ₋₁ + εₜ. Que valor de ρ corresponde à hipótese nula de raiz unitária?',
      'ρ = 1.', ['ρ = 0.', 'ρ = −0,5.', 'ρ = 0,5.'],
      'Com ρ = 1, um choque se incorpora ao nível e não se dissipa como num AR(1) estacionário.'),
    mc('34', 'raiz-unitaria', 'ADF na equação em diferenças', 'Na equação Δyₜ = μ + γyₜ₋₁ + φΔyₜ₋₁ + εₜ, o programa oferece testes para γ e φ. Qual hipótese representa raiz unitária?',
      'γ = 0.', ['φ = 0.', 'μ = 1.', 'γ = 1.'],
      'O termo de nível carrega o teste de raiz unitária. O termo defasado em diferenças modela dependência de curto prazo.'),
    vf('35', 'raiz-unitaria', 'Não rejeição no ADF', 'Um ADF com p = 0,14 permite afirmar que a série tem raiz unitária com certeza.', false,
      'O teste não rejeita a nula a 5%, mas não a prova. A potência e a especificação do teste afetam a conclusão.'),
    mc('36', 'raiz-unitaria', 'Termos determinísticos do teste', 'O gráfico sugere crescimento sistemático em torno de uma reta. O objetivo é investigar estacionariedade em torno dessa reta. Qual especificação de ADF corresponde à pergunta?',
      'ADF com constante e tendência.', ['ADF sem constante e sem tendência.', 'ADF com apenas um intercepto e sem tendência.', 'Uma regressão sem o nível defasado.'],
      'Incluir a tendência permite testar raiz unitária contra a alternativa de estacionariedade em torno de tendência, sob a especificação escolhida.'),
  ] },
  // Dupla checagem entre ADF e KPSS
  { questions: [
    mc('37', 'raiz-unitaria', 'ADF e KPSS em tabela', 'Considere os dois testes a 5%. Qual ordem de diferença regular recebe apoio conjunto da tabela?',
      'Uma diferença regular.', ['Nenhuma diferença regular.', 'Duas diferenças regulares.', 'Uma diferença à frequência sazonal, necessariamente.'],
      'Em nível, o ADF não rejeita raiz unitária e o KPSS rejeita estacionariedade. A combinação se inverte após uma diferença.',
      output('Testes de raiz unitária e estacionariedade', ['Série', 'ADF · valor-p', 'KPSS · valor-p'], [['Nível', '0,31', '0,02'], ['Primeira diferença', '0,01', '0,17']])),
    mc('38', 'raiz-unitaria', 'Resultados em tensão', 'Em nível, o ADF dá p = 0,02 e o KPSS dá p = 0,01, ambos a 5%. Qual é a leitura mais cuidadosa?',
      'Os resultados ficam em tensão e justificam examinar termos determinísticos, quebras e lags.', ['Os dois testes confirmam estacionariedade em nível.', 'Os dois testes confirmam raiz unitária.', 'Os valores-p determinam d = 2 imediatamente.'],
      'O ADF rejeita raiz unitária e o KPSS rejeita estacionariedade sob suas especificações. A evidência não deve ser resumida por um voto único.'),
    vf('39', 'raiz-unitaria', 'Hipótese do KPSS', 'No KPSS em nível, rejeitar a hipótese nula a 5% conta como evidência contra estacionariedade em torno de um nível.', true,
      'Estacionariedade é a hipótese nula desse KPSS. A rejeição não identifica, por si só, a causa da não estacionariedade.'),
    multi('40', 'raiz-unitaria', 'Leitura de dois valores-p', 'O ADF em nível tem p = 0,009 e o KPSS em nível tem p = 0,20. Marque as conclusões defensáveis a 5%.',
      ['O ADF rejeita a hipótese de raiz unitária.', 'O KPSS não rejeita estacionariedade de nível.', 'A combinação prova que os resíduos são normais.', 'É obrigatória uma diferença regular.'], [0, 1],
      'Os valores-p sustentam estacionariedade sob o conjunto avaliado. Normalidade de resíduos é outra hipótese.'),
  ] },
  // Identificação de AR e MA
  { questions: [
    mc('41', 'ar-ma', 'Corte da FACP', 'Uma série estacionária tem FACP teórica não nula até o lag 2 e nula depois dele. A FAC decai aos poucos. Qual modelo puro merece ser estimado primeiro?',
      'AR(2).', ['MA(2).', 'AR(0).', 'MA(1).'], 'Em um AR puro, a FACP corta na ordem autorregressiva. A FAC tende a apresentar cauda.'),
    mc('42', 'ar-ma', 'Sobreposição de inovações', 'No modelo xₜ = εₜ + 0,6εₜ₋₁, as inovações são ruído branco. Qual é o primeiro lag positivo a partir do qual a FAC teórica zera?',
      'Lag 2.', ['Lag 1.', 'Lag 3.', 'Ela não zera em nenhum lag positivo.'],
      'No lag 1 há uma inovação compartilhada. No lag 2 e nos seguintes, os termos de inovação não se sobrepõem.'),
    vf('43', 'ar-ma', 'FAC de um AR negativo', 'Um AR(1) estacionário com φ = −0,4 tem FAC teórica alternando de sinal à medida que a defasagem aumenta.', true,
      'A FAC de um AR(1) é φ elevado ao lag. Com φ negativo, as potências alternam o sinal e encolhem em módulo.'),
    mc('44', 'ar-ma', 'Estacionariedade do AR(1)', 'Dois candidatos do tipo xₜ = φxₜ₋₁ + εₜ têm φ de −0,75 e de 1,08. Qual passa na condição de estacionariedade causal do AR(1)?',
      'Apenas o candidato com φ = −0,75.', ['Apenas o candidato com φ = 1,08.', 'Ambos, pois nenhum coeficiente é exatamente 1.', 'Nenhum, pois um coeficiente estacionário precisa ser positivo.'],
      'A condição é |φ| < 1. O sinal negativo de −0,75 é compatível com estacionariedade.'),
  ] },
  // Especificação e previsão de ARMA e ARIMA
  { questions: [
    vf('45', 'arma-arima', 'FACP de um modelo misto', 'Todo ARMA(1,1), com termos AR e MA efetivamente presentes, tem FACP teórica exatamente nula a partir do segundo lag.', false,
      'O corte exato da FACP é propriedade diagnóstica dos AR puros. Em geral, um ARMA misto apresenta cauda na FAC e na FACP.'),
    mc('46', 'arma-arima', 'Volta à escala original', 'O estoque mais recente é 450 unidades. Um modelo prevê diferenças regulares de +12, −7 e +3 para os próximos três meses. Qual é a previsão do nível no terceiro mês?',
      '458.', ['453.', '442.', '472.'],
      'Partindo da mesma origem, acumule as três diferenças: 450 + 12 − 7 + 3 = 458.'),
    mc('47', 'arma-arima', 'Interpretação das ordens', 'No ajuste ARIMA(2,1,1), qual descrição está correta?',
      'A primeira diferença é modelada com dois termos AR e um termo MA.', ['A série em nível é modelada com um termo AR e dois termos MA.', 'A série selecionada foi diferenciada duas vezes.', 'O número 1 no meio indica período sazonal mensal.'],
      'Em ARIMA(p,d,q), d é o número de diferenças regulares. As ordens da parte modelada são p = 2 e q = 1.'),
    mc('48', 'arma-arima', 'Redução de ordem', 'Na notação de defasagens, um ajuste ficou (1 − 0,4B)zₜ = (1 − 0,4B)εₜ. Assumindo a representação causal e invertível, que simplificação é apropriada?',
      'Cancelar o fator comum e tratar zₜ como ruído branco.', ['Aplicar uma diferença regular adicional a zₜ.', 'Tratar a parte MA como sazonal sem estimar o período.', 'Somar os dois coeficientes e usar zₜ = 0,8zₜ₋₁.'],
      'O mesmo fator invertível aparece nos dois lados. Cancelá-lo produz zₜ = εₜ, evitando um ajuste redundante.'),
  ] },
  // Especificação sazonal
  { questions: [
    mc('49', 'sarima', 'Leitura da notação SARIMA', 'Um ajuste é SARIMA(1,0,1)(0,1,1)₁₂. Qual operação trabalha diretamente com a integração sazonal?',
      'Subtrair yₜ₋₁₂ de yₜ.', ['Subtrair yₜ₋₁ de yₜ.', 'Subtrair duas primeiras diferenças sucessivas.', 'Subtrair a média de apenas janeiro.'],
      'O D igual a 1 indica uma diferença sazonal. Com período 12, ela é yₜ − yₜ₋₁₂.'),
    mc('50', 'sarima', 'Periodicidade trimestral', 'Uma série trimestral tem ciclo regular de calendário a cada ano. Qual período sazonal deve orientar o candidato SARIMA?',
      '4 observações.', ['12 observações.', '3 observações.', '1 observação.'],
      'Cada ano compreende quatro observações trimestrais. O período mede observações, não meses do calendário.'),
    vf('51', 'sarima', 'Diferença e parâmetro sazonal', 'Em um SARIMA mensal, D = 0 impede incluir um termo MA sazonal.', false,
      'D controla diferenciação, enquanto Q é a ordem MA sazonal. Um modelo pode ter D = 0 e Q positivo.'),
    mc('52', 'sarima', 'Diferenças regular e sazonal', 'Para uma série mensal, aplica-se uma diferença regular e uma sazonal. Qual expressão representa (1 − B)(1 − B¹²)yₜ?',
      'yₜ − yₜ₋₁ − yₜ₋₁₂ + yₜ₋₁₃.', ['yₜ − yₜ₋₁₃.', 'yₜ − yₜ₋₁ + yₜ₋₁₂.', 'yₜ − yₜ₋₁ − yₜ₋₁₂ − yₜ₋₁₃.'],
      'O produto dos operadores é 1 − B − B¹² + B¹³. O último termo tem sinal positivo.'),
  ] },
  // Significância e estabilidade
  { questions: [
    mc('53', 'diagnosticos-parametros', 'Interpretação da saída de regressão', 'A 5%, examine as estimativas para uma série de frete mensal. Qual conclusão decorre da tabela?',
      'Há evidência de inclinação positiva; o intercepto não é significativo a 5%.', ['Ambos são significativos a 5%.', 'Só o intercepto é significativo a 5%.', 'A tendência é negativa a 5%.'],
      'O valor-p da inclinação é 0,008 e a estimativa é positiva. O valor-p do intercepto é 0,18. Sua não significância, isoladamente, não implica descartar toda a especificação.',
      output('Extrapolação simples · saída ilustrativa', ['Parâmetro', 'Estimativa', 'Valor-p'], [['Intercepto', '4,1', '0,18'], ['Tempo', '2,3', '0,008']])),
    mc('54', 'diagnosticos-parametros', 'Restrição de estabilidade', 'Um teste compara uma regressão com intercepto e inclinação comuns nos dois períodos a outra que estima ambos separadamente. O que a hipótese nula impõe?',
      'Intercepto e inclinação iguais entre os períodos.', ['Todos os coeficientes iguais a zero nos dois períodos.', 'Erros com distribuição normal.', 'Erro de previsão menor no primeiro período.'],
      'O modelo restrito impõe igualdade conjunta entre os regimes. Ele pode conter coeficientes diferentes de zero.'),
    mc('55', 'diagnosticos-parametros', 'Intervalo de confiança', 'Um intervalo de 95% para o coeficiente de tendência vai de −0,62 a −0,07. Qual leitura é justificável?',
      'Há evidência de coeficiente negativo a 5%, sob as condições do teste.', ['O coeficiente é positivo porque a largura do intervalo é positiva.', 'O coeficiente precisa ser constante ao longo do tempo.', 'A hipótese de coeficiente zero está dentro do intervalo.'],
      'Os limites são negativos e excluem zero. O intervalo trata do sinal e da incerteza da estimativa, sem testar estabilidade temporal.'),
    multi('56', 'diagnosticos-parametros', 'Significância versus estabilidade', 'A tendência do modelo agregado tem p = 0,004 e o teste de igualdade antes e depois de uma mudança tem p = 0,02. Marque as conclusões a 5%.',
      ['Rejeita-se coeficiente de tendência igual a zero no ajuste agregado.', 'Rejeita-se a igualdade testada entre os períodos.', 'O teste global mostra qual parâmetro variou e quanto.', 'Os dois resultados se contradizem necessariamente.'], [0, 1],
      'Os testes usam hipóteses diferentes. Significância no ajuste agregado e evidência de instabilidade entre períodos podem coexistir.'),
  ] },
  // Autocorrelação residual e Ljung–Box
  { questions: [
    mc('57', 'diagnosticos-residuos', 'Ljung–Box a partir da saída', 'A saída é de um teste conjunto até o lag 16. A 5%, o que o valor-p indica?',
      'Há evidência de autocorrelação em pelo menos um dos lags avaliados.', ['Os resíduos têm média diferente de zero.', 'Todos os 16 lags são individualmente significativos.', 'A variância dos resíduos é obrigatoriamente constante.'],
      'O valor-p de 0,018 rejeita a nula conjunta de ausência de autocorrelação até o lag 16. O teste não identifica todos os lags nem testa média ou variância.',
      output('Ljung–Box · resíduos do ajuste', ['Lag máximo', 'Q', 'Valor-p'], [['16', '27,10', '0,018']])),
    mc('58', 'diagnosticos-residuos', 'Graus de liberdade no diagnóstico', 'Use a correção usual do Ljung–Box que subtrai p + q dos graus de liberdade para resíduos de ARIMA não sazonal. Para ARIMA(2,1,1) e 18 lags, quantos graus de liberdade ficam?',
      '15.', ['14.', '16.', '18.'],
      'Com a convenção explicitada, são 18 − (2 + 1) = 15. A ordem de diferenciação não entra nessa subtração.'),
    vf('59', 'diagnosticos-residuos', 'Escopo do teste conjunto', 'Um Ljung–Box não significativo, sozinho, prova que os resíduos são independentes e gaussianos.', false,
      'O teste procura autocorrelações lineares até os lags escolhidos. Ele não demonstra independência nem testa normalidade.'),
    mc('60', 'diagnosticos-residuos', 'Barra fora da banda', 'Na FAC residual da figura, o lag 3 cruza a banda inferior de referência. Qual encaminhamento é mais adequado?',
      'Investigar o lag 3 e usar um teste conjunto para os lags relevantes.', ['Concluir que a autocorrelação do lag 3 é positiva.', 'Usar a barra para decretar um MA(3).', 'Concluir que Jarque–Bera rejeita normalidade.'],
      'Uma barra negativa além da banda sinaliza associação naquele lag. O Ljung–Box responde à questão conjunta.', { figure: 'diagnosticos-residuos' }),
  ] },
  // Normalidade e outros diagnósticos
  { questions: [
    mc('61', 'diagnosticos-residuos', 'Jarque–Bera em R', 'Considerando a saída a 5%, qual interpretação é adequada?',
      'Rejeita-se a hipótese nula de normalidade dos resíduos.', ['Aceita-se simetria e curtose normal com certeza.', 'Rejeita-se ausência de autocorrelação até o lag 12.', 'A saída prova que a previsão média é viesada.'],
      'O valor-p de 0,012 é menor que 0,05. Jarque–Bera avalia desvios de assimetria e curtose em relação à normal.',
      output('Jarque–Bera · resíduos', ['Estatística', 'Valor-p'], [['8,85', '0,012']])),
    vf('62', 'diagnosticos-residuos', 'Não rejeição de normalidade', 'Um Jarque–Bera com p = 0,38 não dá, a 5%, evidência suficiente para rejeitar normalidade.', true,
      'O valor-p fica acima de 0,05. Isso é não rejeição sob as condições do teste.'),
    mc('63', 'diagnosticos-residuos', 'Testes complementares', 'Ljung–Box dá p = 0,41 e Jarque–Bera p = 0,004. Como interpretar a combinação a 5%?',
      'O teste conjunto não detecta autocorrelação nos lags examinados e há evidência contra normalidade.', ['Normalidade e ausência de autocorrelação foram rejeitadas.', 'Jarque–Bera prova que os resíduos têm autocorrelação.', 'Não há nenhuma evidência contra normalidade ou ausência de autocorrelação.'],
      'Ljung–Box e Jarque–Bera respondem a hipóteses diferentes. O primeiro não rejeita a nula; o segundo rejeita.'),
    mc('64', 'diagnosticos-residuos', 'Mudança de variância', 'Em um gráfico dos resíduos, a amplitude em torno de zero é muito maior na segunda metade da amostra. Qual problema merece investigação específica?',
      'Variância residual que muda no tempo.', ['Raiz unitária confirmada na média.', 'Erro sistemático positivo em todas as datas.', 'Cointegração entre os resíduos e o calendário.'],
      'A dispersão muda enquanto os resíduos seguem em torno de zero. O padrão sugere estudar heterocedasticidade ou quebra na variância.'),
  ] },
  // Avaliação de previsão
  { questions: [
    mc('65', 'previsao-avaliacao', 'U₂ de Theil', 'Para a mesma janela, origem e horizonte, um modelo tem U₂ = 0,74 frente à previsão ingênua. O que significa?',
      'O modelo obteve menor erro quadrático relativo que a previsão ingênua.', ['O modelo perdeu para a previsão ingênua.', 'O modelo explicou 74% da variância da série.', 'Exatamente 74% dos erros ficaram abaixo de zero.'],
      'Para o U₂ relativo à previsão ingênua, 1 indica empate e valores menores que 1 favorecem o modelo avaliado.'),
    mc('66', 'previsao-avaliacao', 'Previsão e validação', 'O modelo A tem RMSE de 4 na amostra de ajuste e 12 na validação. O B tem 6 e 8, respectivamente. O interesse é prever e as validações são comparáveis. Qual candidato se saiu melhor?',
      'B, pois o RMSE fora da amostra é menor.', ['A, pois o RMSE dentro da amostra é menor.', 'A, pois erra 12 unidades em todo período futuro.', 'Os dois empatam porque cada um vence numa amostra.'],
      'Para avaliar previsão o relevante é o desempenho sobre dados reservados. Nessa janela, 8 é menor que 12.'),
    vf('67', 'previsao-avaliacao', 'Informação disponível na origem', 'Para avaliar previsões a dois meses, usar como referência o valor observado um mês antes do alvo dá ao método de referência acesso a informação posterior à origem de dois passos.', true,
      'A origem de dois passos é dois meses antes do alvo. O valor observado um mês antes ainda não existia nessa origem.'),
    mc('68', 'previsao-avaliacao', 'Ordem das etapas', 'Uma cooperativa quer prever a demanda mensal. Qual sequência permite avaliar a escolha em condições realistas?',
      'Definir alvo e horizonte, examinar a série, estimar candidatos com dados disponíveis na origem e comparar previsões em uma janela reservada.',
      ['Escolher o modelo com maior R², então definir o horizonte.', 'Ajustar todos os candidatos inclusive na janela reservada e usar seus resíduos como erros futuros.', 'Observar toda a validação, escolher o melhor modelo para ela e chamar os mesmos resultados de teste independente.'],
      'Definir o objetivo e respeitar a ordem temporal evita comparar alvos diferentes e evita usar informação futura na avaliação.'),
  ] },
  // Causalidade de Granger
  { questions: [
    mc('69', 'causalidade-granger', 'Hipótese de não causalidade', 'Em um VAR, a equação de produção inclui produção e crédito defasados. Para testar se crédito Granger causa produção, o que se testa?',
      'Se os coeficientes dos lags de crédito na equação de produção são conjuntamente nulos.',
      ['Se os lags de produção na equação de crédito são conjuntamente nulos.', 'Se as médias de produção e crédito são iguais.', 'Se os resíduos das duas equações têm o mesmo sinal.'],
      'O teste avalia se os lags da variável candidata acrescentam poder preditivo na equação da variável alvo.'),
    mc('70', 'causalidade-granger', 'Direção preditiva', 'Os resultados a 5% são p = 0,03 para a hipótese de que frete não Granger causa exportações e p = 0,47 para a hipótese inversa. Qual direção tem evidência?',
      'De frete para exportações.', ['De exportações para frete.', 'As duas direções.', 'Nenhuma, pois 0,47 é maior que 0,05.'],
      'Rejeita-se a primeira nula a 5%. Para a direção inversa, não há rejeição ao mesmo nível.'),
    vf('71', 'causalidade-granger', 'Causalidade e intervenção', 'Se os lags do câmbio melhoram a previsão das exportações num VAR, isso prova que uma intervenção no câmbio causará a mudança prevista nas exportações.', false,
      'Granger descreve conteúdo preditivo sob a informação e o modelo adotados. Uma intervenção causal exige hipóteses de identificação adicionais.'),
    mc('72', 'causalidade-granger', 'Limite dos ajustes univariados', 'O volume de vendas foi ajustado por um ARIMA e o preço de energia por outro. O que é preciso para verificar se energia ajuda a prever vendas?',
      'Estimar uma equação conjunta adequada, incluindo lags de energia e testando sua contribuição.', ['Comparar os dois valores de d do ARIMA.', 'Escolher qual variável apresenta o maior AICc.', 'Considerar que ARIMAs diferentes já provam efeito de energia.'],
      'As ordens individuais não testam o ganho preditivo trazido por uma segunda série. A questão exige uma hipótese conjunta na equação de vendas.'),
  ] },
  // Cointegração e correção de erros
  { questions: [
    mc('73', 'cointegracao', 'Combinação em nível', 'Aluguéis e renda são I(1). O resíduo de uma relação estimada em níveis é I(0) sob um teste apropriado. Qual é a interpretação?',
      'Há evidência de cointegração, pois o desvio da relação de longo prazo é estacionário.', ['As duas séries agora são I(0) isoladamente.', 'A combinação só conta se o resíduo for zero em todas as datas.', 'As séries só podem ser modeladas por regressões independentes.'],
      'Uma combinação estacionária de séries I(1) pode representar desvios transitórios de um equilíbrio de longo prazo.'),
    mc('74', 'cointegracao', 'Engle–Granger e valor crítico', 'No segundo passo de Engle–Granger, por que a referência de um ADF comum pode ser inadequada para testar os resíduos?',
      'Os resíduos foram estimados numa regressão anterior, o que altera a distribuição do teste.', ['Os resíduos são exatamente nulos quando se usa intercepto.', 'O ADF comum foi feito exclusivamente para erros normais.', 'A regressão em nível elimina sempre a raiz unitária.'],
      'Testa-se uma série construída após estimar a relação cointegrante. Os valores críticos devem ser apropriados ao teste residual de cointegração.'),
    mc('75', 'cointegracao', 'Sinal do ajuste', 'Um modelo usa o desvio eₜ₋₁ = consumoₜ₋₁ − consumo de equilíbrio e inclui −0,25eₜ₋₁ na equação de Δconsumo. Qual contribuição vem do ajuste se eₜ₋₁ = +8?',
      '−2 unidades na variação do consumo.', ['+2 unidades na variação do consumo.', '−8 unidades no nível do equilíbrio.', '+8 unidades na variação do consumo.'],
      'Mantidos os demais termos, −0,25 × 8 = −2. Um desvio positivo gera uma correção no sentido de reduzi-lo.'),
    vf('76', 'cointegracao', 'Equilíbrio de longo prazo', 'Se duas séries são cointegradas, um modelo que usa somente suas primeiras diferenças, sem termo de correção, já representa explicitamente o desvio de longo prazo.', false,
      'O desvio em nível entra no termo de correção de erros. Diferenças sozinhas representam a dinâmica de curto prazo.'),
  ] },
  // Saídas de seleção de modelos
  { questions: [
    code('77', 'box-jenkins', 'Escolha de modelo pelo AICc', 'As quatro estimativas usam a mesma amostra e passaram pelos diagnósticos exigidos. Digite o código do modelo com menor AICc.',
      'm21', 'O AICc mínimo é 297,1 e corresponde ao modelo m21. O AIC não é o critério pedido.',
      output('Candidatos ARMA', ['Código', 'AIC', 'AICc'], [['m10', '300,2', '301,0'], ['m11', '296,1', '298,0'], ['m21', '295,4', '297,1'], ['m22', '294,8', '299,3']])),
    code('78', 'box-jenkins', 'Seleção com diagnóstico residual', 'Elimine os candidatos cujo Ljung–Box tem p < 0,05. Entre os restantes, digite o código com menor AICc.',
      'm12', 'm11 é eliminado pelo diagnóstico mesmo com AICc baixo. Entre m10, m12 e m22, o menor AICc é 232,4, do m12.',
      output('Ajustes de expedição mensal', ['Código', 'AICc', 'Ljung–Box · valor-p'], [['m10', '234,1', '0,17'], ['m11', '229,7', '0,015'], ['m12', '232,4', '0,29'], ['m22', '233,8', '0,32']])),
    code('79', 'box-jenkins', 'Comparação na mesma amostra', 'O objetivo é selecionar um modelo para a amostra completa de 240 períodos. Escolha o menor AICc entre ajustes com essa amostra e digite seu código.',
      'm20', 'O m21 foi ajustado em uma amostra menor. Entre os candidatos de 240 períodos, o menor AICc é 409,8, do m20.',
      output('Critérios de modelos comparáveis', ['Código', 'Observações', 'AICc'], [['m10', '240', '413,6'], ['m20', '240', '409,8'], ['m21', '210', '384,2'], ['m22', '240', '410,4']])),
    code('80', 'box-jenkins', 'Parcimônia em caso de empate', 'A regra é minimizar o AICc e, no empate exato mostrado na tabela, escolher menos parâmetros estimados. Todos os resíduos passaram nos diagnósticos. Digite o código escolhido.',
      'm11', 'm11 e m22 empatam no menor AICc. A regra de desempate favorece m11, com 3 parâmetros em vez de 5.',
      output('Seleção em amostra comum', ['Código', 'Parâmetros', 'AICc'], [['m10', '2', '176,4'], ['m11', '3', '173,2'], ['m22', '5', '173,2'], ['m31', '5', '176,8']])),
  ] },
] as const;

export const finalPracticeBankSize = finalPracticeGroups.reduce((size, group) => size + group.questions.length, 0);

import type { FormulaNote } from './theory-notes';

const math = String.raw;

export const notes: Record<string, FormulaNote> = {
  'fund-tendencia': {
    section: 'Reta ajustada por mínimos quadrados',
    replace: true,
    intro: 'Uma reta de tendência responde a duas perguntas: qual é o nível de partida e quanto a série muda a cada período? As observações raramente caem na reta. O método dos mínimos quadrados escolhe a trajetória que deixa menor a soma dos desvios verticais ao quadrado.',
    formulas: [
      { label: 'Modelo, ajuste e resíduo', tex: math`\begin{aligned}y_t&=a+bt+u_t\\ \widehat y_t&=\widehat a+\widehat b\,t\\ e_t&=y_t-\widehat y_t\end{aligned}`, note: 'Observe as três quantidades: yₜ é a realização, ŷₜ é o valor ajustado e eₜ é a diferença entre eles.' },
      { label: 'O que a reta minimiza', tex: math`\min_{a,b}\;\sum_{t=1}^{n}\bigl[y_t-(a+bt)\bigr]^2`, note: 'Elevar ao quadrado impede o cancelamento entre desvios positivos e negativos. Um erro grande pesa mais.' },
      { label: 'Como calcular os coeficientes à mão', tex: math`\begin{aligned}\widehat b&=\frac{\sum_{t=1}^{n}(t-\bar t)(y_t-\bar y)}{\sum_{t=1}^{n}(t-\bar t)^2}\\ \widehat a&=\bar y-\widehat b\,\bar t\end{aligned}`, note: 'A inclinação mede a associação entre os desvios de tempo e de volume. O intercepto coloca a reta no ponto médio da amostra.' },
    ],
    terms: [
      [math`\widehat a`, 'Valor ajustado quando t = 0. Ao mudar a origem do calendário, o intercepto muda.'],
      [math`\widehat b`, 'Variação estimada de y por unidade de t. Com trimestres, a unidade é volume por trimestre.'],
      [math`e_t`, 'Resíduo observado. É positivo se o ponto real estiver acima da reta.'],
    ],
    example: 'Nos trimestres 1, 2 e 3, os volumes são 10, 13 e 14. A média do tempo é 2. Os produtos dos desvios da primeira e da terceira observação somam 4. Os desvios de tempo ao quadrado somam 2. A inclinação, portanto, é 2 unidades por trimestre. A seção seguinte usa essa reta para prever o quarto trimestre.',
    exampleTex: math`\begin{aligned}\widehat b&=\frac{4}{2}=2\\ \widehat a&=\frac{37}{3}-2\cdot2=\frac{25}{3}\end{aligned}`,
    check: 'Se um trimestre estiver ausente, mantenha sua posição no calendário. A distância entre os trimestres 1 e 3 continua sendo de dois períodos.',
  },
  'fund-dummies': {
    section: 'Quebra de inclinação e continuidade',
    intro: 'A dummy de quebra permite comparar duas trajetórias na mesma data. Centralize a interação na data da mudança para separar o salto imediato do novo ritmo de crescimento.',
    formulas: [
      { label: 'Modelo com quebra em T', tex: math`\widehat y_t=a+bt+cD_t+d(t-T)D_t,\qquad D_t=\mathbf{1}(t\ge T)` },
      { label: 'Diferença para a trajetória anterior', tex: math`\widehat y_t^{\text{nova}}-\widehat y_t^{\text{anterior}}=c+d(t-T),\quad t\ge T` },
    ],
    terms: [[math`c`, 'Salto estimado em T, com as duas retas avaliadas na mesma data.'], [math`b+d`, 'Inclinação depois da mudança. Se c for zero, as retas se encontram em T.']],
    example: 'Se a mudança começou em T = 8, com salto −5 e acréscimo de inclinação 2, a trajetória fica 1 unidade acima da anterior no período 11, embora tenha partido de um nível mais baixo.',
    exampleTex: math`-5+2(11-8)=1`,
    check: 'Para medir um salto, compare as duas retas na data da quebra. Subtrair observações de datas consecutivas mistura a quebra com a evolução normal da série.',
  },
  'fund-decomposicao': {
    section: 'Da tendência ao componente sazonal',
    intro: 'A decomposição transforma o gráfico em uma conta verificável. Primeiro retire o efeito sazonal. Depois compare a série ajustada com a tendência para descobrir o irregular.',
    formulas: [
      { label: 'Forma aditiva', tex: math`Y_t=T_t+S_t+I_t,\qquad Y_t^{\text{aj}}=Y_t-S_t`, note: 'Use como ponto de partida quando o tamanho dos picos sazonais é aproximadamente constante em unidades.' },
      { label: 'Forma multiplicativa', tex: math`Y_t=T_t S_t I_t,\qquad Y_t^{\text{aj}}=\frac{Y_t}{S_t}`, note: 'Com índices positivos, um índice 1,15 representa um efeito sazonal de 15% acima do nível dessazonalizado.' },
    ],
    terms: [[math`T_t`, 'Movimento de tendência e ciclo.'], [math`S_t`, 'Componente sazonal associado à posição no calendário.'], [math`I_t`, 'Componente irregular que sobra após remover tendência e sazonalidade.']],
    example: 'Em um trimestre, o observado foi 52, o fator sazonal aditivo foi +6 e a tendência estimada foi 48. Tire primeiro a sazonalidade. O irregular fica negativo, embora a série observada esteja acima da tendência.',
    exampleTex: math`Y_t^{\text{aj}}=52-6=46,\qquad I_t=46-48=-2`,
    check: 'Para ressazonalizar uma previsão aditiva, some o fator. Na forma multiplicativa, multiplique pelo índice da estação certa.',
  },
  'fund-simples-holt': {
    section: 'Holt para séries com tendência',
    intro: 'A previsão simples mantém o nível atual em todos os horizontes. Em Holt, o ponto de partida ainda é o nível, mas cada avanço de um período acrescenta a tendência estimada.',
    formulas: [
      { label: 'Suavização simples', tex: math`\ell_t=\alpha y_t+(1-\alpha)\ell_{t-1},\qquad \widehat y_{t+h\mid t}=\ell_t` },
      { label: 'Atualização e previsão de Holt', tex: math`\begin{aligned}\ell_t&=\alpha y_t+(1-\alpha)(\ell_{t-1}+b_{t-1})\\ b_t&=\beta(\ell_t-\ell_{t-1})+(1-\beta)b_{t-1}\\ \widehat y_{t+h\mid t}&=\ell_t+h b_t\end{aligned}` },
    ],
    terms: [[math`\ell_t,\ b_t`, 'Nível e tendência atualizados depois de observar yₜ.'], [math`h`, 'Quantidade de períodos entre a origem da previsão e o alvo.']],
    example: 'Com nível 80 e tendência de −3 por mês, a trajetória de Holt cai três unidades em cada um dos próximos meses. Em quatro meses, a projeção é 68.',
    exampleTex: math`\widehat y_{t+4\mid t}=80+4(-3)=68`,
    check: 'Para calcular o erro no período atual, use a previsão feita no período anterior. O estado atualizado já incorpora o valor realizado.',
  },
  'fund-winters-ets': {
    section: 'Atualização com sazonalidade aditiva',
    intro: 'Holt–Winters separa nível, ritmo e efeito de calendário. Preveja primeiro o nível com tendência e, depois, aplique o fator da posição sazonal correspondente ao período que você quer prever.',
    formulas: [
      { label: 'Previsão dentro de um ciclo sazonal', tex: math`\begin{aligned}\widehat y_{t+h\mid t}^{\text{aditiva}}&=\ell_t+h b_t+s_{t-m+h}\\ \widehat y_{t+h\mid t}^{\text{multiplicativa}}&=(\ell_t+h b_t)s_{t-m+h}\end{aligned}\qquad 1\le h\le m`, note: 'Para horizontes maiores que um ciclo, retome a posição sazonal correspondente no último ciclo disponível.' },
    ],
    terms: [[math`m`, 'Duração do ciclo, como 4 para trimestres ou 12 para meses.'], [math`s_{t-m+h}`, 'Fator da posição sazonal a h passos da origem.']],
    example: 'No fim do quarto trimestre, o nível é 200 e a tendência cresce 4 por trimestre. A previsão do segundo trimestre seguinte tem horizonte 2. Com fator aditivo −6 nesse trimestre, a projeção é 202.',
    exampleTex: math`200+2\cdot4-6=202`,
    check: 'O tipo de erro do ETS e a forma de aplicar o fator sazonal descrevem componentes diferentes. Leia separadamente E, T e S na saída do modelo.',
  },
  'processos-estocasticos': {
    section: 'Média, variância e dependência',
    intro: 'Estacionariedade fraca é uma propriedade do processo. Compare a distribuição em datas diferentes e, para a dependência, compare pares que tenham a mesma distância no tempo.',
    formulas: [
      { label: 'Condições de estacionariedade fraca', tex: math`\mathbb E(Y_t)=\mu,\qquad \operatorname{Var}(Y_t)=\gamma(0),\qquad \operatorname{Cov}(Y_t,Y_{t-k})=\gamma(k)` },
      { label: 'Variância e covariância de um passeio aleatório', tex: math`\operatorname{Var}(Y_t)=t\sigma^2,\qquad \operatorname{Cov}(Y_t,Y_s)=\min(t,s)\,\sigma^2`, note: 'Vale com valor inicial fixo e inovações de ruído branco com variância σ².' },
    ],
    example: 'Retroceda até o último choque compartilhado. Com variância 3 por choque, Y₄ e Y₇ compartilham quatro choques. A covariância é 12, enquanto as variâncias nessas datas são 12 e 21.',
    exampleTex: math`\operatorname{Cov}(Y_4,Y_7)=4\cdot 3=12`,
    check: 'Média constante não basta. O passeio aleatório sem deriva falha porque a variância depende da data.',
  },
  'raiz-unitaria': {
    section: 'Como funciona Dickey–Fuller aumentado',
    intro: 'O ADF trabalha com a variação da série, tentando descobrir se o nível passado ajuda a puxá-la de volta. As defasagens da própria variação ajudam a modelar a dinâmica de curto prazo.',
    formulas: [
      { label: 'Regressão ADF com intercepto e tendência', tex: math`\Delta y_t=c+\lambda t+\delta y_{t-1}+\sum_{j=1}^{k}\psi_j\Delta y_{t-j}+\varepsilon_t` },
    ],
    terms: [[math`\delta=0`, 'Hipótese nula de raiz unitária. Use valores críticos próprios do ADF e da especificação.'], [math`k`, 'Número de defasagens da diferença, escolhido para evitar que a autocorrelação permaneça nos resíduos.']],
    example: 'Num ADF hipotético com tendência, a estatística é −3,20 e o crítico de 5% é −3,43. A estatística não é mais negativa que o crítico. Se o KPSS compatível rejeitar a estacionariedade, o conjunto de evidências favorece investigar a primeira diferença.',
    exampleTex: math`-3{,}20>-3{,}43\quad\Longrightarrow\quad \text{ADF: não rejeitar }H_0`,
    check: 'ADF parte da hipótese de raiz unitária. KPSS parte da hipótese de estacionariedade, em nível ou em torno da tendência definida no teste.',
  },
  'ar-ma': {
    section: 'Computar FAC e FACP',
    intro: 'Antes de decorar o padrão do correlograma, entenda a pergunta de cada gráfico. A FAC mede a associação total entre dois valores separados por k períodos. A FACP de ordem k retira o efeito linear dos lags intermediários.',
    formulas: [
      { label: 'Da autocovariância à autocorrelação', tex: math`\rho(k)=\frac{\gamma(k)}{\gamma(0)},\qquad \gamma(0)>0` },
      { label: 'FAC dos casos AR(1) causal e MA(1)', tex: math`\begin{aligned}\rho_{\mathrm{AR}}(k)&=\phi^k\\\rho_{\mathrm{MA}}(1)&=\frac{\theta}{1+\theta^2}\\\rho_{\mathrm{MA}}(k)&=0\quad(k>1)\end{aligned}`, note: 'A convenção MA aqui é yₜ = εₜ + θεₜ₋₁. Trocar o sinal na equação muda o sinal da autocorrelação de ordem 1.' },
    ],
    example: 'Um AR(1) com φ = −0,6 tem correlações de sinais alternados. As primeiras barras da FAC são −0,6, +0,36 e −0,216. O módulo cai progressivamente.',
    exampleTex: math`\rho(2)=(-0{,}6)^2=0{,}36,\qquad \rho(3)=(-0{,}6)^3=-0{,}216`,
    check: 'No AR puro, a FACP teórica corta. No MA puro, a FAC teórica corta. Em uma amostra real, uma barra isolada não determina a ordem.',
  },
  'arma-arima': {
    section: 'Como ler a ordem ARIMA',
    intro: 'Leia primeiro a transformação da série. Depois leia a dinâmica ajustada à série transformada. Para voltar à escala original, desfaça a diferença usando o último nível conhecido.',
    formulas: [
      { label: 'Estrutura ARIMA', tex: math`\Phi(B)(1-B)^d y_t=c+\Theta(B)\varepsilon_t`, note: 'B desloca a série um período para trás. Os graus de Φ e Θ dão p e q. O expoente d indica quantas diferenças regulares foram aplicadas.' },
      { label: 'Reconstrução com uma diferença', tex: math`\widehat y_{t+h\mid t}=y_t+\sum_{j=1}^h\widehat{\Delta y}_{t+j\mid t}` },
    ],
    example: 'Se o último nível é 50 e as previsões de variação são 3 e 1,5, a previsão a dois passos é 54,5. Somar apenas a segunda diferença descartaria o resultado esperado para o primeiro período.',
    exampleTex: math`50+3+1{,}5=54{,}5`,
    check: 'Nos cálculos de previsão, use valores observados e resíduos estimados quando já conhecidos. Para inovações futuras, use sua esperança condicional.',
  },
  'sarima': {
    section: 'Ler a notação SARIMA',
    intro: 'Leia as ordens em dois grupos. As ordens minúsculas descrevem a dinâmica regular. As maiúsculas descrevem o que se repete em múltiplos da frequência sazonal.',
    formulas: [
      { label: 'Estrutura regular e sazonal', tex: math`\begin{aligned}\phi(B)\Phi(B^m)(1-B)^d(1-B^m)^D y_t&=\theta(B)\Theta(B^m)\varepsilon_t\\(1-B^m)y_t&=y_t-y_{t-m}\end{aligned}`, note: 'Na aplicação, pode haver termos determinísticos adicionais, dependendo da especificação.' },
    ],
    example: 'Para dados trimestrais, a primeira diferença sazonal compara o mesmo trimestre de dois anos. Se as duas observações são 150 e 132, ela vale 18. Isso retira uma diferença sazonal. Os lags 4 e 8 da FAC por si só não fixam o valor de D.',
    exampleTex: math`(1-B^4)y_t=150-132=18`,
    check: 'Depois de ajustar um modelo para a série mensal, inspecione também os lags 12, 24 e 36 nos resíduos.',
  },
  'box-jenkins': {
    section: 'Estimar quando há MA',
    intro: 'Um termo AR usa um valor passado conhecido. Um termo MA usa um choque passado que precisa ser inferido. Por isso, ao mudar o coeficiente MA, recalcule a sequência inteira de resíduos.',
    formulas: [
      { label: 'Recursão de resíduos para um MA(1)', tex: math`e_t(\theta)=y_t-\mu-\theta e_{t-1}(\theta)`, note: 'Na soma de quadrados condicional, defina o tratamento inicial antes de iniciar a recursão.' },
    ],
    example: 'Fixe média zero, e₀ = 0 e θ = 0,5. Para a sequência 4, 3 e 2, o primeiro resíduo é 4 e o segundo é 1. O terceiro usa 1, que é o resíduo anterior, em vez de 3, que é a observação anterior.',
    exampleTex: math`e_1=4,\quad e_2=3-0{,}5\cdot4=1,\quad e_3=2-0{,}5\cdot1=1{,}5`,
    check: 'Separe três decisões: quais observações serão condicionadas, como iniciar os resíduos e quais coeficientes servirão como ponto inicial do otimizador.',
  },
  'diagnosticos-parametros': {
    section: 'Significância individual e cálculo da 3ª VA',
    intro: 'Comece pela hipótese nula e pelo erro padrão. O sinal mostra a direção estimada, enquanto a distância de zero, em unidades de erro padrão, orienta o teste bilateral.',
    formulas: [
      { label: 'Estatística para um coeficiente', tex: math`z=\frac{\widehat\theta-\theta_0}{\operatorname{EP}(\widehat\theta)},\qquad H_0:\theta=\theta_0`, note: 'Com aproximação normal e nível de 5% no teste bilateral, compare o valor absoluto a 1,96.' },
      { label: 'Critérios que penalizam complexidade', tex: math`\mathrm{AIC}=-2\ell+2k,\qquad \mathrm{BIC}=-2\ell+k\log n`, note: 'Compare modelos estimados em dados equivalentes. O termo corretivo usual de AICc requer n > k + 1.' },
    ],
    example: 'Na questão da 3ª VA, a estimativa é −0,4655 e o erro padrão é 0,05. O sinal negativo continua na estatística. É o módulo que você compara com 1,96.',
    exampleTex: math`z=\frac{-0{,}4655}{0{,}05}=-9{,}31,\qquad \lvert z\rvert=9{,}31>1{,}96`,
    check: 'Significância e estabilidade respondem a perguntas diferentes. Um coeficiente pode ser diferente de zero e variar entre períodos.',
  },
  'diagnosticos-residuos': {
    section: 'Box–Pierce e Ljung–Box, com conta',
    intro: 'Um pico no correlograma sugere investigar determinado lag. Box–Pierce e Ljung–Box perguntam se o conjunto de autocorrelações até uma ordem escolhida ainda carrega informação.',
    formulas: [
      { label: 'Estatísticas portmanteau', tex: math`\begin{aligned}Q_{\mathrm{BP}}&=n\sum_{k=1}^{K}r_k^2\\ Q_{\mathrm{LB}}&=n(n+2)\sum_{k=1}^{K}\frac{r_k^2}{n-k}\end{aligned}`, note: 'Para resíduos de um ARMA(p,q), uma referência usual é χ² com K − p − q graus de liberdade, com K > p + q.' },
    ],
    example: 'Com n = 50, r₁ = 0,20 e r₂ = 0,10, ambas as autocorrelações entram ao quadrado. Ljung–Box ainda aplica o fator de correção e usa um denominador para cada lag.',
    exampleTex: math`\begin{aligned}Q_{\mathrm{BP}}&=50(0{,}20^2+0{,}10^2)=2{,}50\\ Q_{\mathrm{LB}}&=50\cdot52\left(\frac{0{,}20^2}{49}+\frac{0{,}10^2}{48}\right)\approx2{,}66\end{aligned}`,
    check: 'A hipótese nula é ausência de autocorrelação até K. Normalidade é outra propriedade, examinada por testes como Jarque–Bera.',
  },
  'previsao-avaliacao': {
    section: 'U de Theil comparado à previsão ingênua',
    intro: 'O erro de um modelo ganha significado quando existe uma referência. Na forma usual do U₂ de Theil, o modelo concorre com a previsão ingênua de manter o último nível observado.',
    formulas: [
      { label: 'U₂ para previsões de um passo', tex: math`U_2=\sqrt{\frac{\sum_t\left[(y_{t+1}-\widehat y_{t+1\mid t})/y_t\right]^2}{\sum_t\left[(y_{t+1}-y_t)/y_t\right]^2}}`, note: 'Use as mesmas origens para o modelo e a referência. É preciso que os níveis usados na divisão e o erro agregado da referência permitam calcular a razão.' },
    ],
    example: 'Se a soma dos erros relativos ao quadrado do modelo for 0,02 e a da referência for 0,08, a razão é 0,25 e o índice é 0,50. Na amostra de teste, o modelo ficou abaixo da referência em erro quadrático relativo.',
    exampleTex: math`U_2=\sqrt{0{,}02/0{,}08}=0{,}50<1`,
    check: 'U₂ menor que 1 favorece o modelo naquela comparação. Antes de comparar, iguale a janela, o horizonte e a escala do erro.',
  },
  'cointegracao': {
    section: 'Correção de erro e interpretação econômica',
    intro: 'A relação de longo prazo define uma distância até o equilíbrio. A dinâmica de curto prazo diz como uma variável reage a essa distância e a mudanças recentes nas demais variáveis.',
    formulas: [
      { label: 'Desvio e modelo de correção de erro', tex: math`\begin{aligned}u_t&=y_t-\beta_0-\beta_1x_t\\ \Delta y_t&=c+\alpha u_{t-1}+\psi\Delta x_t+\varepsilon_t\end{aligned}`, note: 'Na relação cointegrada, uₜ é estacionário mesmo que os níveis de y e x sejam I(1).' },
    ],
    example: 'Se y está 4 unidades acima da relação de equilíbrio e α = −0,25, o termo de correção contribui com −1 para a próxima variação. Essa é a contribuição do desequilíbrio, antes dos outros termos da equação.',
    exampleTex: math`\alpha u_{t-1}=-0{,}25\cdot4=-1`,
    check: 'Se a definição do desvio tiver o sinal invertido, o coeficiente do ajuste também muda de sinal. Interprete sempre o produto.',
  },
  'causalidade-granger': {
    section: 'Como aplicar um teste conjunto',
    intro: 'Na equação da variável que você quer prever, localize as defasagens de X. Compare um modelo que inclui esse bloco com uma versão que impõe todos esses coeficientes iguais a zero.',
    formulas: [
      { label: 'Equação e hipótese de não causalidade', tex: math`\begin{aligned}y_t&=c+\sum_{j=1}^p a_j y_{t-j}+\sum_{j=1}^p b_j x_{t-j}+u_t\\ H_0&:b_1=\dots=b_p=0\end{aligned}` },
    ],
    example: 'No teste do bloco de defasagens de X na equação de Y, o valor-p é 0,03. Na direção inversa, é 0,27. A 5%, há evidência de contribuição preditiva de X para Y, dadas as variáveis do modelo.',
    exampleTex: math`0{,}03<0{,}05<0{,}27`,
    check: 'Cada direção usa uma equação. Um teste conjunto de defasagens responde a uma pergunta diferente da correlação contemporânea entre inovações.',
  },
};
export const referenceFormulas: Record<string, Record<string, FormulaNote['formulas'][number]>> = {
  'fund-tendencia': {
    'Tendência de crescimento percentual': {
      label: 'Taxa exata de crescimento por período',
      tex: math`g=100(e^b-1)\%,\qquad g\approx100b\%\;\text{se }b\approx0`,
      note: 'A unidade do tempo define o período da taxa. Para b anual e frequência mensal, use b/12 dentro da exponencial.',
    },
  },
  'fund-dummies': {
    'Sazonalidade com categorias': {
      label: 'Dummies trimestrais com o primeiro trimestre como referência',
      tex: math`\widehat y_t=a+bt+\delta_2D_{2t}+\delta_3D_{3t}+\delta_4D_{4t}`,
      note: 'Ao comparar o quarto trimestre com o primeiro no mesmo t, a diferença estimada é δ₄. A comparação do quarto com o segundo é δ₄ − δ₂.',
    },
  },
  'fund-decomposicao': {
    'Como uma média móvel centrada funciona': {
      label: 'Pesos do filtro centrado para dados trimestrais',
      tex: math`\widehat T_t=\frac{y_{t-2}+2y_{t-1}+2y_t+2y_{t+1}+y_{t+2}}{8}`,
      note: 'Na média de duas janelas adjacentes de quatro termos, os extremos aparecem uma vez e os três pontos centrais aparecem duas vezes.',
    },
  },
  'fund-simples-holt': {
    'Pegadinhas e revisão ativa': {
      label: 'Previsão de Holt com amortecimento',
      tex: math`\widehat y_{t+h\mid t}=\ell_t+b_t\sum_{j=1}^h\phi^j,\quad 0<\phi<1`,
      note: 'Cada passo acrescenta uma fração menor da tendência. A contribuição total se aproxima de φbₜ/(1 − φ).',
    },
  },
  'fund-winters-ets': {
    'Versão multiplicativa e tipos de erro': {
      label: 'A sazonalidade e o erro entram em etapas diferentes',
      tex: math`\begin{aligned}\widehat y_{t\mid t-1}&=(\ell_{t-1}+b_{t-1})s_{t-m}\\ y_t&=\widehat y_{t\mid t-1}(1+\varepsilon_t)\end{aligned}`,
      note: 'A primeira linha aplica o fator sazonal multiplicativo. A segunda mostra uma inovação multiplicativa em torno da previsão obtida.',
    },
  },
  'processos-estocasticos': {
    'Cálculos de variância e autocovariância': {
      label: 'Variância de uma combinação linear',
      tex: math`\begin{aligned}\operatorname{Var}(aX+bZ)={}&a^2\operatorname{Var}(X)\\&+b^2\operatorname{Var}(Z)+2ab\operatorname{Cov}(X,Z)\end{aligned}`,
      note: 'Se X e Z são independentes, o último termo é zero. Quando há dependência, o sinal dos pesos afeta o termo de covariância.',
    },
  },
  'raiz-unitaria': {
    'Como o KPSS complementa o ADF': {
      label: 'O ponto de partida de cada teste',
      tex: math`\begin{aligned}\text{ADF: } H_0&:\ \text{raiz unitária}\\\text{KPSS: } H_0&:\ \text{estacionariedade}\end{aligned}`,
      note: 'Para confrontar as decisões, use especificações com termos determinísticos compatíveis.',
    },
  },
  'ar-ma': {
    'Checagens da FAC e equações de Yule–Walker': {
      label: 'FACP de ordem dois a partir da FAC',
      tex: math`\phi_{22}=\frac{\rho(2)-\rho(1)^2}{1-\rho(1)^2}`,
      note: 'O termo ρ(1)² retira a contribuição linear do primeiro lag. Para estimar da amostra, substitua ρ por r, desde que o denominador seja positivo.',
    },
  },
  'arma-arima': {
    'Exemplo resolvido de cauda da FAC num ARMA(1,1)': {
      label: 'A cauda da FAC segue a dinâmica AR',
      tex: math`\rho(k)=\phi\,\rho(k-1),\qquad k\ge 2`,
      note: 'No ARMA(1,1) causal, a primeira autocorrelação depende dos termos AR e MA. A cauda pode decair sem cortar no segundo lag.',
    },
  },
  'sarima': {
    'Armadilha de combinar diferenças': {
      label: 'Expanda os dois operadores antes de calcular',
      tex: math`\begin{aligned}(1-B)(1-B^m)y_t&=y_t-y_{t-1}\\&\phantom{{}={}}-y_{t-m}+y_{t-m-1}\end{aligned}`,
      note: 'O último termo entra com sinal positivo. Na reconstrução, mantenha cada observação no seu calendário original.',
    },
  },
  'box-jenkins': {
    'Estimar um AR por mínimos quadrados condicionais': {
      label: 'Função objetivo de um AR(p) condicional',
      tex: math`\min_{c,\phi_1,\ldots,\phi_p}\sum_{t=p+1}^{n}\left(y_t-c-\sum_{j=1}^p\phi_jy_{t-j}\right)^2`,
      note: 'Para um AR puro sem lacunas, os p primeiros valores entram como condições iniciais. O primeiro resíduo é computado em t = p + 1.',
    },
  },
  'diagnosticos-parametros': {
    'Estabilidade e razão de verossimilhança': {
      label: 'Compare os ajustes com e sem a restrição de estabilidade',
      tex: math`\mathrm{LR}=2\bigl(\ell_{\text{irrestrito}}-\ell_{\text{restrito}}\bigr)`,
      note: 'Para uma quebra conhecida, sob condições regulares, a distribuição de referência tem graus de liberdade iguais ao número de restrições.',
    },
  },
  'diagnosticos-residuos': {
    'Jarque–Bera, Shapiro–Wilk e distribuição': {
      label: 'Jarque–Bera combina assimetria e curtose',
      tex: math`\mathrm{JB}=\frac n6\left[S^2+\frac{(C-3)^2}{4}\right]`,
      note: 'C é a curtose que vale 3 para uma normal. Se a saída reporta excesso de curtose, use esse excesso no segundo termo.',
    },
  },
  'previsao-avaliacao': {
    'Amostra de teste e métricas': {
      label: 'Métricas para uma sequência de erros fora da amostra',
      tex: math`\begin{aligned}\mathrm{MAE}&=\frac1n\sum_{i=1}^n|e_i|\\\mathrm{RMSE}&=\sqrt{\frac1n\sum_{i=1}^n e_i^2}\end{aligned}`,
      note: 'Ambas ficam na unidade original. O RMSE penaliza mais os desvios grandes. Use as mesmas origens e o mesmo horizonte para comparar.',
    },
  },
  'cointegracao': {
    'VAR em diferenças ou VECM?': {
      label: 'O termo de longo prazo no VECM',
      tex: math`\begin{aligned}\Delta z_t&=\underbrace{\alpha\beta^\top}_{\Pi}z_{t-1}\\&\phantom{{}={}}+\sum_{j=1}^{p-1}\Gamma_j\Delta z_{t-j}+u_t\end{aligned}`,
      note: 'As colunas de β definem as relações de cointegração. α indica como cada equação ajusta os desvios. Os termos determinísticos ficam omitidos nesta fórmula.',
    },
  },
  'causalidade-granger': {
    'Prever num VAR e interpretar a inclusão de controles': {
      label: 'Previsão de um passo em um VAR(1)',
      tex: math`\widehat z_{t+1\mid t}=c+A_1z_t`,
      note: 'Mantenha a ordem das variáveis igual à do vetor zₜ. Cada linha de A₁ pertence à equação de uma variável prevista.',
    },
  },
};

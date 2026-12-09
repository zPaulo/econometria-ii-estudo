'use client';

import { useEffect, useRef } from 'react';
import { StudyText } from './study-math';

type Series = { label: string; values: (number | null)[] };
type Illustration = {
  title: string;
  x: string;
  y: string;
  series: Series[];
  bands?: number;
  stems?: boolean;
  split?: number;
  splitLabel?: string;
  xStart?: number;
  showZero?: boolean;
  task: string;
  steps: string[];
};

const range = (length: number, fn: (i: number) => number) =>
  Array.from({ length }, (_, i) => fn(i));
const trend = range(12, i => 30 + 2 * i);
const seasonal = [-5, 1, 7, -3];
const noise = [1, -2, 1, 2, -1, 0, -2, 2, 0, -1, 1, 0];
const observed = [12, 13, 12, 13, 24, 23, 25, 24, 24, 26];
const smooth = (alpha: number) => {
  let last = observed[0];
  return observed.map(value => last += alpha * (value - last));
};
const illustrations: Record<string, Illustration> = {
  'fund-tendencia': {
    title: 'Ajuste e extrapolação de uma reta', x: 'Período', y: 'Volume',
    series: [{ label: 'Observado', values: [10, 13, 14, null, null] }, { label: 'Reta ajustada', values: [10.33, 12.33, 14.33, 16.33, 18.33] }], split: 2.5, splitLabel: 'Fim da amostra',
    task: 'Projete o volume no quarto período e interprete a distância entre a reta e o observado no segundo.',
    steps: ['A reta de mínimos quadrados é ŷₜ = 8,33 + 2t. A inclinação é de 2 unidades por período.', 'No período 2, o resíduo é 13 − 12,33 ≈ 0,67. No período 4, a previsão é 16,33.', 'A linha tracejada marca o fim da amostra. Os valores à direita pressupõem que a tendência estimada continue.'],
  },
  'fund-dummies': {
    title: 'Quebra de nível e mudança de inclinação', x: 'Período', y: 'Volume',
    series: [{ label: 'Trajetória anterior prolongada', values: range(10, i => 40 + 3 * (i + 1)) }, { label: 'Com intervenção', values: range(10, i => 40 + 3 * (i + 1) + (i >= 4 ? -5 + 2 * (i - 4) : 0)) }], split: 4, splitLabel: 'Início da intervenção (t = 5)',
    task: 'A intervenção começa em t = 5. Separe a queda imediata do crescimento posterior.',
    steps: ['Use Dₜ = 1 a partir de t = 5 e zero antes. No instante da intervenção, compare 50 com a trajetória anterior de 55 na mesma data. O termo −5Dₜ mede essa diferença de nível.', 'O termo 2(t − 5)Dₜ é zero na data da quebra e acrescenta 2 à inclinação posterior.', 'Em t = 7, a série está −5 + 2(7 − 5) = −1 unidade em relação à reta anterior.'],
  },
  'fund-decomposicao': {
    title: 'O efeito de remover a sazonalidade', x: 'Trimestre', y: 'Volume',
    series: [{ label: 'Série original', values: trend.map((v, i) => v + seasonal[i % 4] + noise[i]) }, { label: 'Série ajustada', values: trend.map((v, i) => v + noise[i]) }, { label: 'Tendência simulada', values: trend }],
    task: 'No terceiro trimestre, a série bruta vale 42 e o fator aditivo é +7. Recupere a série ajustada e o irregular.',
    steps: ['Na forma aditiva, Y = T + S + I. O valor ajustado por sazonalidade é Y − S = 35.', 'Nesse trimestre a tendência é 34, então I = 35 − 34 = 1.', 'Os fatores (−5, 1, 7, −3) somam zero. Numa aplicação real, estime a tendência e calcule os fatores por estação.'],
  },
  'fund-simples-holt': {
    title: 'Resposta da suavização simples a um salto', x: 'Período', y: 'Nível',
    series: [{ label: 'Observado', values: observed }, { label: 'Nível com α = 0,2', values: smooth(0.2) }, { label: 'Nível com α = 0,8', values: smooth(0.8) }],
    task: 'Quando a série salta para 24 no período 5, qual ajuste reage mais rápido?',
    steps: ['A atualização é ℓₜ = αyₜ + (1 − α)ℓₜ₋₁. O nível anterior é a previsão de um passo para o período atual.', 'Antes do salto, os níveis são 12,328 e 12,832 para α = 0,2 e 0,8. Com y₅ = 24 passam a 14,6624 e 21,7664. Os estados anteriores eram as previsões de t = 5.', 'Quando há tendência sustentada, Holt acrescenta uma taxa de crescimento. Com ℓ = 25 e b = 2, a previsão a três passos é 31.'],
  },
  'fund-winters-ets': {
    title: 'Amplitude fixa e amplitude proporcional ao nível', x: 'Trimestre', y: 'Volume',
    series: [{ label: 'Sazonalidade aditiva', values: range(12, i => 80 + i * 5 + [-8, -2, 4, 6][i % 4]) }, { label: 'Sazonalidade multiplicativa', values: range(12, i => (80 + i * 5) * [0.8, 0.95, 1.05, 1.2][i % 4]) }],
    task: 'No fim do segundo ano, o nível é 115, a tendência é 5 por trimestre e o índice do primeiro trimestre é 0,8. Use a origem no oitavo trimestre da figura.',
    steps: ['A previsão sem efeito sazonal é 115 + 5 = 120.', 'No modelo multiplicativo, aplique o índice ao nível projetado: 120 × 0,8 = 96 em h = 1. Em h = 5, o mesmo índice produz (115 + 25) × 0,8 = 112.', 'No modelo aditivo, um fator de −8 produziria 112 em h = 1. Compare amplitude no início e no fim antes de escolher a forma.'],
  },
  'processos-estocasticos': {
    title: 'A variância depende do tempo?', x: 'Período', y: 'Variância por data',
    series: [{ label: 'Passeio aleatório', values: range(12, i => 4 * (i + 1)) }, { label: 'Primeira diferença', values: range(12, () => 4) }],
    task: 'Um passeio aleatório parte de zero e suas inovações independentes têm variância 4. Calcule a variância no período 8.',
    steps: ['Numa comparação entre trajetórias na mesma data, o nível acumula oito inovações, então Var(Y₈) = 8 × 4 = 32.', 'A primeira diferença recupera uma inovação, cuja variância é sempre 4.', 'A média do nível pode permanecer zero e ainda assim o processo ser não estacionário.'],
  },
  'raiz-unitaria': {
    title: 'Nível e primeira diferença da mesma série', x: 'Período', y: 'Valor',
    series: [{ label: 'Nível', values: [0, 2, 1, 4, 5, 3, 6, 8, 7, 9, 10, 8] }, { label: 'Primeira diferença', values: [null, 2, -1, 3, 1, -2, 3, 2, -1, 2, 1, -2] }],
    task: 'Resultados hipotéticos: ADF em nível p = 0,42 e KPSS de nível p = 0,02. Na diferença, ADF p = 0,01 e KPSS p = 0,10. Leia a 5%.',
    steps: ['Em nível, o ADF não rejeita raiz unitária e o KPSS rejeita estacionariedade.', 'Em diferença, o ADF rejeita raiz unitária e o KPSS não rejeita estacionariedade.', 'Isso sustenta d = 1 sob as especificações adotadas. O gráfico ilustra a transformação, enquanto os testes dão suporte à decisão.'],
  },
  'ar-ma': {
    title: 'FAC teórica de um AR(1) e de um MA(1)', x: 'Defasagem', y: 'Correlação', stems: true,
    series: [{ label: 'AR(1), φ = 0,7', values: range(10, i => 0.7 ** (i + 1)) }, { label: 'MA(1), θ = 0,5', values: range(10, i => i === 0 ? 0.4 : 0) }],
    task: 'Compare o terceiro lag dos dois modelos. Em qual deles a FAC corta depois de k = 1?',
    steps: ['Para o AR(1), ρ(3) = 0,7³ = 0,343. A FAC decai e a FACP corta após o primeiro lag.', 'Para o MA(1), ρ(1) = 0,5/(1 + 0,5²) = 0,4 e a FAC teórica zera a partir do segundo lag.', 'Em amostras, os cortes aparecem como barras pequenas e devem ser interpretados com os demais diagnósticos.'],
  },
  'arma-arima': {
    title: 'Da previsão da diferença ao nível', x: 'Horizonte', y: 'Valor', xStart: 0,
    series: [{ label: 'Previsão em nível', values: [50, 53, 54.5, 55.25, 55.625] }],
    task: 'O nível atual é 50. No modelo Δyₜ = 0,5Δyₜ₋₁ + εₜ + 0,4εₜ₋₁, o último Δy é 4 e o resíduo é 2,5. Preveja t + 2.',
    steps: ['No primeiro passo, Δŷ = 0,5 × 4 + 0,4 × 2,5 = 3, assumindo inovações futuras com média condicional zero.', 'No segundo passo, o termo MA futuro tem esperança zero e Δŷ = 0,5 × 3 = 1,5.', 'Some os incrementos ao nível conhecido: 50 + 3 + 1,5 = 54,5.'],
  },
  'sarima': {
    title: 'FAC ilustrativa de uma série mensal', x: 'Defasagem', y: 'Autocorrelação', stems: true, bands: 0.18,
    series: [{ label: 'FAC amostral simulada', values: range(27, i => i === 11 ? 0.68 : i === 23 ? 0.51 : 0.14 * Math.exp(-i / 10) * Math.cos(i * 0.72)) }],
    task: 'Os maiores picos aparecem em 12 e 24. O que essa evidência permite propor?',
    steps: ['12 e 24 são múltiplos do período anual de uma série mensal. Investigue a parte sazonal de um SARIMA.', 'Picos sazonais isolados não determinam D. Avalie persistência sazonal, diferenças e FACP.', 'Após ajustar o candidato, verifique se os picos reaparecem nos resíduos.'],
  },
  'box-jenkins': {
    title: 'Comparação dos resíduos de dois candidatos', x: 'Período', y: 'Resíduo', showZero: true,
    series: [{ label: 'Modelo A', values: [3, 3.8, 3, 2, -1, -3.4, -3, -2, 1, 3, 3.4, 2] }, { label: 'Modelo B', values: [-0.9, 1, -0.7, -1.1, -0.2, 0.3, 0.2, -0.8, 0.4, 0.1, 1.2, 1.2] }],
    task: 'Qual candidato merece revisão antes de ser usado para prever?',
    steps: ['No modelo A, os resíduos formam sequências com o mesmo sinal e r₁ é aproximadamente 0,75. No B, r₁ ≈ 0,11. Com 12 dados, ambos os resultados pedem cautela.', 'Retorne à identificação, examine a FAC residual e teste conjuntamente lags com Ljung–Box.', 'Use os diagnósticos e o desempenho fora da amostra para decidir entre candidatos.'],
  },
  'diagnosticos-parametros': {
    title: 'CUSUM de resíduos recursivos e bandas ilustrativas', x: 'Período', y: 'CUSUM',
    series: [{ label: 'CUSUM', values: [0, 0.4, 0.7, 1.2, 1.6, 2.1, 3.3, 4.2, 5, 5.8] }, { label: 'Banda superior', values: range(10, i => 1.9 + i * 0.27) }, { label: 'Banda inferior', values: range(10, i => -1.9 - i * 0.27) }],
    task: 'A trajetória cruza a banda superior. Como isso se distingue de testar um coeficiente individual?',
    steps: ['Em t = 8, a trajetória de 4,2 ultrapassa a banda de 3,79. Com bandas próprias do teste, isso é evidência contra estabilidade. O primeiro cruzamento, por si só, não data a quebra.', 'Significância individual pergunta se um parâmetro é zero. Para −0,4655 com EP = 0,05, z = −9,31 e |z| > 1,96.', 'Um coeficiente significativo pode pertencer a um modelo instável. As duas decisões respondem a perguntas diferentes.'],
  },
  'diagnosticos-residuos': {
    title: 'FAC dos resíduos de um modelo candidato', x: 'Defasagem', y: 'Autocorrelação', stems: true, bands: 0.196,
    series: [{ label: 'FAC residual ilustrativa, n = 100', values: [0.31, 0.15, 0.12, -0.06, 0.07, -0.04, 0.03, -0.1, 0.03, 0.06, -0.08, 0.09] }],
    task: 'A barra do primeiro lag é 0,31. Compare-a à banda e indique o teste conjunto.',
    steps: ['Com n = 100, a aproximação pontual é ±1,96/√100 = ±0,196. A primeira barra ultrapassa a banda.', 'Use Ljung–Box para testar conjuntamente as autocorrelações até K, com ajuste de graus de liberdade quando aplicável.', 'Para os 12 lags da figura, Q̃ ≈ 18,23. Sob um ARMA(1,1) com K = 12 definido previamente, são 10 gl e o crítico de 5% é 18,31. O teste conjunto não rejeita, embora um lag tenha cruzado a banda pontual.'],
  },
  'previsao-avaliacao': {
    title: 'Avaliação fora da amostra com uma origem fixa', x: 'Período', y: 'Vendas',
    series: [{ label: 'Observado', values: [96, 98, 99, 100, 104, 107, 110] }, { label: 'Previsão a partir de t = 4', values: [null, null, null, 100, 103, 106, 109] }, { label: 'Referência ingênua', values: [null, null, null, 100, 100, 100, 100] }], split: 3.5, splitLabel: 'Depois de t = 4 inicia a avaliação fora da amostra',
    task: 'Compare os erros a três passos usando apenas a informação disponível no fim de t = 4.',
    steps: ['A realização é 110. O modelo prevê 109, logo e = 1. A referência prevê 100, logo e = 10.', 'Para comparar RMSE ou U₂, use a mesma janela, horizonte e referência para os candidatos.', 'As realizações à direita da linha entram na avaliação. Elas não podem entrar no ajuste da previsão na origem.'],
  },
  'cointegracao': {
    title: 'Tendência comum e desvio de equilíbrio', x: 'Período', y: 'Índice',
    series: [{ label: 'Y', values: [22, 29, 27, 31, 35, 36, 32, 38, 43, 40] }, { label: '2X', values: [24, 28, 26, 32, 34, 38, 34, 38, 42, 40] }, { label: 'Y − 2X', values: [-2, 1, 1, -1, 1, -2, -2, 0, 1, 0] }],
    task: 'Se Y − 2X é estacionário, interprete a combinação e calcule o ajuste com coeficiente −0,3 e desvio do período 9.',
    steps: ['Se X e Y são I(1), a combinação estacionária com vetor não nulo é evidência de uma relação de cointegração.', 'O termo de correção contribui com −0,3 × 1 = −0,30 para ΔY no próximo período, mantendo os demais termos fixos.', 'O gráfico mostra a ideia. Em dados reais, teste a estacionariedade do resíduo com valores críticos apropriados.'],
  },
  'causalidade-granger': {
    title: 'Testes de não causalidade nas duas direções', x: 'Teste, na ordem da legenda', y: 'Valor-p', stems: true, bands: 0.05,
    series: [{ label: '1: juros → inflação · 2: inflação → juros', values: [0.02, 0.41] }],
    task: 'Num VAR estacionário, decida os dois testes a 5%.',
    steps: ['No teste 1, 0,02 < 0,05. Rejeite a hipótese de que defasagens dos juros não acrescentam informação à equação da inflação.', 'No teste 2, 0,41 > 0,05. Não rejeite a ausência de contribuição preditiva na direção inversa.', 'A interpretação é condicional às variáveis e defasagens do modelo. Uma relação estrutural exige hipóteses adicionais.'],
  },
};

const examFigures: Record<string, Illustration> = {
  'exam-decomp': { ...illustrations['fund-decomposicao'],
    title: 'Série trimestral observada, ajustada e tendência',
    series: [
      { label: 'Série observada', values: [31, 37, 44, 40, 38, 45, 54, 49] },
      { label: 'Série ajustada', values: [33, 37, 39, 43, 40, 45, 49, 52] },
      { label: 'Tendência', values: [34, 37, 40, 43, 45, 47, 49, 51] },
    ],
  },
  sarima: { ...illustrations.sarima, series: [{ label: 'FAC amostral', values: range(27, i =>
    i === 11 ? .56 : i === 23 ? .43 : .13 * Math.sin(i * 1.2)) }] },
  'diagnosticos-residuos': { ...illustrations['diagnosticos-residuos'], series: [{
    label: 'FAC residual, n = 100', values: [.05, -.08, -.26, .04, .08, -.12, .1, .03, -.06, .1, -.04, .03],
  }] },
  'rotation-decomp-a': { ...illustrations['fund-decomposicao'], title: 'Série trimestral · cenário A',
    series: [
      { label: 'Observada', values: [42, 51, 60, 53, 54, 63, 71, 64] },
      { label: 'Ajustada', values: [46, 49, 53, 58, 58, 61, 64, 69] },
      { label: 'Tendência', values: [44, 48, 52, 56, 60, 62, 66, 68] },
    ],
  },
  'rotation-decomp-b': { ...illustrations['fund-decomposicao'], title: 'Série trimestral · cenário B',
    series: [
      { label: 'Observada', values: [52, 59, 68, 61, 64, 74, 81, 75] },
      { label: 'Ajustada', values: [56, 58, 60, 66, 68, 73, 73, 80] },
      { label: 'Tendência', values: [55, 59, 63, 66, 69, 72, 76, 79] },
    ],
  },
  'rotation-sarima-a': { ...illustrations.sarima, title: 'FAC residual · dados trimestrais',
    series: [{ label: 'FAC simulada', values: [.09, -.05, .07, .59, .14, -.03, -.05, .43, .08, -.01, .09, .32] }],
  },
  'rotation-sarima-b': { ...illustrations.sarima, title: 'FAC residual · dados mensais',
    series: [{ label: 'FAC simulada', values: range(24, i => i === 11 ? .53 : i === 23 ? .39 : .12 * Math.cos(i * 1.4)) }],
  },
  'rotation-sarima-c': { ...illustrations.sarima, title: 'FAC residual · dados trimestrais',
    series: [{ label: 'FAC simulada', values: [.45, .12, .02, -.04, .08, .03, -.1, -.02, .01, -.07, -.09, .06] }],
  },
  'rotation-sarima-d': { ...illustrations.sarima, title: 'FAC residual · dados mensais',
    series: [{ label: 'FAC simulada', values: range(24, i => i === 11 ? -.49 : .1 * Math.sin(i * 1.6)) }],
  },
};
const practiceFigures: Record<string, Illustration> = {
  'practice-sarima': { ...illustrations.sarima, title: 'FAC da série trimestral', series: [{
    label: 'FAC amostral ilustrativa', values: [.04, -.08, .05, .55, -.03, .12, -.03, .43, .12, -.02, .14, .34],
  }] },
  'practice-residual': { ...illustrations['diagnosticos-residuos'], series: [{
    label: 'FAC residual ilustrativa, n = 100', values: [.04, .05, -.11, .29, -.09, .03, .08, -.02],
  }] },
  'practice-trend': { ...illustrations['fund-tendencia'], series: [
    { label: 'Observado', values: [9, 15, 15, null, null] },
    { label: 'Reta ajustada', values: [10, 13, 16, 19, 22] },
  ] },
};
const colors = ['#126451', '#9c4c1d', '#415ba8'];

export function Figure({ id, exam = false }: { id: string; exam?: boolean }) {
  const original = illustrations[id] ?? practiceFigures[id];
  const figure = exam ? examFigures[id] ?? practiceFigures[id] : original;
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element || !figure) return;
    function draw() {
      if (!element || !figure) return;
      const ctx = element.getContext('2d');
      if (!ctx) return;
      const width = element.clientWidth;
      if (!width) return;
      const height = 248;
      const ratio = window.devicePixelRatio || 1;
      element.width = width * ratio;
      element.height = height * ratio;
      ctx.scale(ratio, ratio);
      const left = 58, top = 18, right = width - 18, bottom = height - 43;
      const values = figure.series.flatMap(s => s.values.filter(v => v !== null));
      const negativeBand = id === 'causalidade-granger' ? 0 : -(figure.bands ?? 0);
      const min = Math.min(...values, ...(figure.stems ? [negativeBand, 0] : []));
      const max = Math.max(...values, figure.bands ?? min);
      const span = max - min || 1;
      const lower = min - span * .08, upper = max + span * .08;
      const count = Math.max(...figure.series.map(s => s.values.length));
      const x = (i: number) => left + (i + .5) * (right - left) / count;
      const y = (v: number) => bottom - (v - lower) * (bottom - top) / (upper - lower);
      const format = (v: number) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(v);
      ctx.font = '12px system-ui';
      ctx.textAlign = 'right';
      for (let i = 0; i <= 4; i++) {
        const value = min + span * i / 4;
        ctx.strokeStyle = '#dce6e1';
        ctx.beginPath(); ctx.moveTo(left, y(value)); ctx.lineTo(right, y(value)); ctx.stroke();
        ctx.fillStyle = '#456258'; ctx.fillText(format(value), left - 8, y(value) + 4);
      }
      ctx.textAlign = 'center';
      const tick = width < 480 ? Math.ceil(count / 7) : Math.ceil(count / 13);
      for (let i = 0; i < count; i++) {
        const seasonalMonthly = ['sarima', 'rotation-sarima-b', 'rotation-sarima-d'].includes(id);
        const seasonalQuarterly = ['practice-sarima', 'rotation-sarima-a', 'rotation-sarima-c'].includes(id);
        if (seasonalMonthly ? [0, 5, 11, 17, 23].includes(i) : seasonalQuarterly ? [0, 3, 7, 11].includes(i) : i % tick === 0) {
          ctx.fillText(String(i + (figure.xStart ?? 1)), x(i), bottom + 19);
        }
      }
      ctx.fillText(figure.x, (left + right) / 2, height - 5);
      ctx.save(); ctx.translate(13, (top + bottom) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(figure.y, 0, 0); ctx.restore();
      ctx.strokeStyle = '#6c877e';
      ctx.setLineDash([5, 4]);
      if (figure.bands !== undefined) {
        for (const v of id === 'causalidade-granger' ? [figure.bands] : [figure.bands, -figure.bands]) {
          ctx.beginPath(); ctx.moveTo(left, y(v)); ctx.lineTo(right, y(v)); ctx.stroke();
        }
      }
      if (figure.split !== undefined) {
        ctx.beginPath(); ctx.moveTo(x(figure.split), top); ctx.lineTo(x(figure.split), bottom); ctx.stroke();
      }
      ctx.setLineDash([]);
      if (figure.showZero || figure.stems) { ctx.beginPath(); ctx.moveTo(left, y(0)); ctx.lineTo(right, y(0)); ctx.stroke(); }
      figure.series.forEach((series, j) => {
        ctx.strokeStyle = colors[j]; ctx.fillStyle = colors[j]; ctx.lineWidth = 2;
        if (!figure.stems) {
          ctx.setLineDash(j === 1 ? [7, 4] : j === 2 ? [2, 3] : []);
          ctx.beginPath();
          let open = false;
          series.values.forEach((v, i) => {
            if (v === null) { open = false; return; }
            if (!open) ctx.moveTo(x(i), y(v)); else ctx.lineTo(x(i), y(v));
            open = true;
          });
          ctx.stroke();
          ctx.setLineDash([]);
        }
        series.values.forEach((v, i) => {
          if (v === null) return;
          const px = x(i) + (figure.stems && figure.series.length > 1 ? (j - .5) * 7 : 0);
          if (figure.stems) { ctx.beginPath(); ctx.moveTo(px, y(0)); ctx.lineTo(px, y(v)); ctx.stroke(); }
          ctx.beginPath(); ctx.arc(px, y(v), 2.6, 0, Math.PI * 2); ctx.fill();
        });
      });
    }
    const observer = new ResizeObserver(draw);
    observer.observe(element);
    draw();
    return () => observer.disconnect();
  }, [figure, id]);

  if (!figure) return null;
  return <figure className="study-figure">
    <figcaption>{figure.title}</figcaption>
    <canvas ref={canvas} role="img" aria-label={figure.title + '. Valores disponíveis na tabela abaixo.'} />
    <ul className="chart-legend" aria-label="Legenda">{figure.series.map((s, i) => <li key={s.label}><span style={{ background: colors[i] }} />{s.label}</li>)}</ul>
    {figure.bands !== undefined && <p className="chart-note">{id === 'causalidade-granger' ? 'Linha tracejada: limiar de 5%.' : 'Linhas tracejadas: bandas pontuais ilustrativas.'}</p>}
    {figure.splitLabel && <p className="chart-note">Linha vertical: {figure.splitLabel}.</p>}
    <details className="chart-data"><summary>Ver dados do gráfico</summary>
      <div className="table-scroll"><table>
        <thead><tr><th scope="col">{figure.x}</th>{figure.series.map(s => <th scope="col" key={s.label}>{s.label}</th>)}</tr></thead>
        <tbody>{figure.series[0].values.map((_, i) => <tr key={i}><th scope="row">{i + (figure.xStart ?? 1)}</th>{figure.series.map(s => <td key={s.label}>{s.values[i]?.toLocaleString('pt-BR', { maximumFractionDigits: 4 }) ?? '—'}</td>)}</tr>)}</tbody>
      </table></div>
    </details>
    {!exam && <p className="chart-note">Dados didáticos para visualizar o conceito.</p>}
  </figure>;
}

export function WorkedExample({ id }: { id: string }) {
  const example = illustrations[id];
  if (!example) return null;
  return <section className="worked">
    <h3>Exemplo resolvido</h3>
    <p><StudyText text={example.task} /></p>
    <details><summary>Ver resolução passo a passo</summary><ol>{example.steps.map(step => <li key={step}><StudyText text={step} /></li>)}</ol></details>
  </section>;
}

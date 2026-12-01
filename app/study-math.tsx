import katex from 'katex';
import { Fragment } from 'react';

const upper: Record<string, string> = { '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁺':'+','⁻':'−','⁽':'(','⁾':')','ⁿ':'n','ᵗ':'t','ⁱ':'i' };
const lower: Record<string, string> = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','₊':'+','₋':'−','₍':'(','₎':')','ₐ':'a','ₑ':'e','ₕ':'h','ᵢ':'i','ⱼ':'j','ₖ':'k','ₗ':'l','ₘ':'m','ₙ':'n','ₒ':'o','ₚ':'p','ᵣ':'r','ₛ':'s','ₜ':'t','ᵤ':'u','ᵥ':'v','ₓ':'x' };
const scripts = /([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿᵗⁱ]+|[₀₁₂₃₄₅₆₇₈₉₊₋₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ]+)/u;
const delimited = /(\\\([\s\S]+?\\\))/u;

export function Equation({ tex, display = false }: { tex: string; display?: boolean }) {
  const markup = katex.renderToString(tex, {
    displayMode: display, throwOnError: false, trust: false, output: 'htmlAndMathml',
  });
  return <span className={display ? 'typeset-display' : 'typeset-inline'} dangerouslySetInnerHTML={{ __html: markup }} />;
}

export function StudyText({ text }: { text: string }) {
  return text.split(delimited).map((part, index) => {
    if (part.startsWith('\\(') && part.endsWith('\\)')) return <Equation key={index} tex={part.slice(2, -2)} />;
    return <Fragment key={index}>{part.split(scripts).map((piece, position) => {
      const map = upper[piece[0]] ? upper : lower[piece[0]] ? lower : null;
      if (!map) return piece;
      const Tag = map === upper ? 'sup' : 'sub';
      return <Tag className="study-script" key={position}>{Array.from(piece, char => map[char]).join('')}</Tag>;
    })}</Fragment>;
  });
}

export function Formula({ label, tex, note }: { label: string; tex: string; note?: string }) {
  return <figure className="formula-card">
    <figcaption>{label}</figcaption>
    <div className="formula-scroll" tabIndex={0} aria-label={label}><Equation tex={tex} display /></div>
    {note && <p><StudyText text={note} /></p>}
  </figure>;
}

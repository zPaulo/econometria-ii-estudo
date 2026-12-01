import type { Metadata } from 'next';
import 'katex/dist/katex.min.css';
import './reference.css';
import './site.css';
export const metadata: Metadata = {title:'Econometria II | Caderno de estudos', description:'Plano de estudo, aulas e simulados de Econometria II.', referrer:'no-referrer'};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="pt-BR"><body>{children}</body></html>}

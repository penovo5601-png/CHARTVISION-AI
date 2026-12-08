"use client";

import type { ExternalContext } from "@/lib/external-context";
import type { NewsItem } from "@/lib/news";

export interface GuideResearchData {
  asOf: string;
  lastCandle: string;
  news: { freshCount: number; staleCount: number; label: string; articles: NewsItem[] };
  external: ExternalContext;
  limitations: string[];
}

export function ResearchLayers({ data, symbol, source }: { data: GuideResearchData; symbol: string; source: string }) {
  const { external, news } = data;
  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 space-y-5 text-slate-200">
      <div><div className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">Pesquisa em camadas · {symbol}</div><h2 className="mt-1 text-xl font-black text-white">Verificação de fontes e riscos</h2><p className="mt-1 text-xs text-slate-400">Consulta {new Date(data.asOf).toLocaleString("pt-PT")}; última vela real {data.lastCandle}, fonte {source}. São fontes diferentes, mas não votos independentes que garantam retorno.</p></div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2"><div className="text-sm font-bold text-white">Notícias da ação · últimas 72 horas</div><p className="text-xs text-slate-400">{news.label} · {news.freshCount} recentes · {news.staleCount} antigas sem impacto. Classificação lexical da manchete; ler o artigo antes de concluir.</p>{news.articles.length ? news.articles.map((n,i)=><a key={i} target="_blank" rel="noopener noreferrer" href={n.link} className="block rounded-lg border border-slate-800 p-2 text-xs text-blue-300 hover:underline">{n.title} ↗ <span className="text-slate-500">· {n.source} · {n.publishedAt.slice(0,10)}</span></a>) : <p className="text-xs text-amber-300">Sem notícias recentes verificáveis nesta consulta. Isto não significa ausência de riscos.</p>}</div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2"><div className="text-sm font-bold text-white">Informação oficial da emitente</div><p className="text-xs text-slate-400">SEC/EDGAR: {external.primaryStatus}{external.issuer ? ` · ${external.issuer}` : ""}. Filings são documentos para ler, não sinais automáticos de compra.</p>{external.filings.length ? external.filings.slice(0,5).map((f,i)=><a key={i} target="_blank" rel="noopener noreferrer" href={f.documentUrl} className="block text-xs text-blue-300 hover:underline">{f.form} · {f.filedAt} · documento original ↗</a>) : <p className="text-xs text-amber-300">{external.primaryStatus === "NÃO APLICÁVEL" ? "Esta empresa não foi associada automaticamente a um ficheiro SEC. Consulta o relatório de contas e os comunicados da emitente/bolsa." : "Sem documentos confirmados nesta consulta."}</p>}</div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4"><div className="text-sm font-bold text-white">Contexto macro oficial</div>{external.macro ? <p className="mt-2 text-xs text-slate-300"><a target="_blank" rel="noopener noreferrer" href={external.macro.url} className="text-blue-300 underline">{external.macro.source} ↗</a> · {external.macro.label}: <b>{external.macro.value.toFixed(2)}{external.macro.unit}</b> em {external.macro.asOf}. Uma taxa isolada não prevê se a ação sobe/desce.</p> : <p className="mt-2 text-xs text-amber-300">Não disponível para esta moeda nesta consulta.</p>}</div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4"><div className="text-sm font-bold text-white">Perspetivas institucionais: como usá-las</div><p className="mt-2 text-xs text-slate-300">Investiga hipóteses e horizontes em research público de <a href="https://www.goldmansachs.com/disclaimer/sales-and-trading-invest-rec-disclosures" target="_blank" rel="noopener noreferrer" className="text-blue-300 underline">Goldman Sachs</a>, <a href="https://am.jpmorgan.com/us/en/asset-management/institutional/insights/portfolio-insights/ltcma/" target="_blank" rel="noopener noreferrer" className="text-blue-300 underline">J.P. Morgan</a>, <a href="https://www.cfainstitute.org/insights/professional-learning/refresher-readings" target="_blank" rel="noopener noreferrer" className="text-blue-300 underline">CFA Institute</a>. Não se atribui a estas entidades uma opinião sobre {symbol} sem relatório específico.</p></div>
      </div>
      <div className="rounded-xl border border-amber-800/50 bg-amber-950/20 p-3 text-xs text-amber-100"><b>O que continua por confirmar:</b><ul className="mt-1 list-disc pl-4 space-y-1">{[...external.warnings, ...data.limitations].map((x,i)=><li key={i}>{x}</li>)}</ul></div>
    </section>
  );
}

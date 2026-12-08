import { NextRequest, NextResponse } from "next/server";
import { getCandles } from "@/lib/candles";
import { fetchTradingViewFundamentals } from "@/lib/tradingview";
import { fetchPeers } from "@/lib/peers";
import { buildGuideAnalysis } from "@/lib/guide";
import { fetchExternalContext } from "@/lib/external-context";
import { fetchStockNews } from "@/lib/news";
export const maxDuration = 60;
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
export async function GET(_req: NextRequest, { params }: { params: Promise<{ symbol: string }> }) {
  const { symbol: raw } = await params; const symbol = decodeURIComponent(raw).trim().toUpperCase();
  const [cr, tv] = await Promise.all([getCandles(symbol, "2y"), fetchTradingViewFundamentals(symbol).catch(() => null)]);
  if (!cr.candles.length) return NextResponse.json({ error: "Sem velas disponíveis para este símbolo. Usa o sufixo da bolsa (EDP.LS, SAP.DE, PETR4.SA)." }, { status: 404 });
  const price = num(tv?.close) ?? cr.candles[cr.candles.length - 1].c;
  const currency = String(tv?.currency ?? cr.meta?.currency ?? "EUR");
  const name = String(tv?.description ?? cr.meta?.longName ?? cr.meta?.shortName ?? symbol);
  const [peers, news, external] = await Promise.all([
    fetchPeers(tv?.__tv ?? null, tv?.industry ? String(tv.industry) : null, tv?.sector ? String(tv.sector) : null, tv?.country ? String(tv.country) : null).catch(() => []),
    fetchStockNews(symbol, name).catch(() => null),
    fetchExternalContext(symbol, currency),
  ]);
  const guide = buildGuideAnalysis({ symbol, name: String(tv?.description ?? cr.meta?.longName ?? cr.meta?.shortName ?? symbol), price, currency, candles: cr.candles,
    fundamentals: { per: num(tv?.price_earnings_ttm), pbv: num(tv?.price_book_fq), roe: num(tv?.return_on_equity), dy: num(tv?.dividends_yield), payout: num(tv?.dividend_payout_ratio_ttm) }, peers, sector: tv?.sector ? String(tv.sector) : null });
  return NextResponse.json({ symbol, name, price, currency, candleSource: cr.source, candles: cr.candles.length, guide,
    research: {
      asOf: new Date().toISOString(), lastCandle: new Date(cr.candles[cr.candles.length - 1].t).toISOString().slice(0, 10),
      news: news ? { freshCount: news.freshCount, staleCount: news.staleCount, label: news.label, articles: news.items.filter(x => !x.isStale).slice(0, 6) } : { freshCount: 0, staleCount: 0, label: "Notícias indisponíveis", articles: [] },
      external,
      limitations: ["Os rácios do scanner e do peer group precisam de confirmação no relatório da emitente.", "Uma manchete não substitui o artigo nem um comunicado oficial.", "A taxa oficial contextualiza o custo do capital, não prevê o preço da ação.", "Nenhum research proprietário foi consultado; não se atribui uma recomendação a bancos sem documento específico."],
    }
  });
}

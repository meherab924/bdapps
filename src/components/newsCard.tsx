import { useEffect, useState } from "react";
import { Lightbulb, ChevronUp, ExternalLink, Zap } from "lucide-react";
import { type ArticleSummary, getArticleSummary } from "../lib/ai";
import type { NewsArticle } from "../lib/news";

const CATEGORY_LABELS: Record<string, string> = {
	technology: "টেক",
	business: "বিজনেস",
	politics: "রাজনীতি",
	sports: "খেলাধুলা",
	entertainment: "বিনোদন",
	top: "সাধারণ",
};

function categoryLabel(article: NewsArticle) {
	const raw = article.category?.[0] ?? "top";
	return CATEGORY_LABELS[raw] ?? "নিউজ";
}

export function NewsCard({ article }: { article: NewsArticle }) {
	const [expanded, setExpanded] = useState(false);
	const [aiSummary, setAiSummary] = useState<ArticleSummary | null>(null);
	const [aiLoading, setAiLoading] = useState(false);

	useEffect(() => {
		if (!expanded || aiSummary) return;
		let cancelled = false;
		Promise.resolve().then(() => {
			if (!cancelled) setAiLoading(true);
		});
		getArticleSummary(article)
			.then((res) => {
				if (!cancelled) setAiSummary(res);
			})
			.catch(() => {})
			.finally(() => {
				if (!cancelled) setAiLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, [expanded, aiSummary, article]);

	const summaryText = article.description || null;

	return (
		<div
			className="relative flex h-full w-full flex-col overflow-hidden rounded-3xl justify-between"
			style={{
				touchAction: "none",
				border: "1px solid rgba(255,255,255,0.22)",
				boxShadow:
					"0 8px 40px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.3)",
			}}>
			{/* ── Image hero — the "glass" part: transparent border/frame ── */}
			<div className="relative h-56 w-full shrink-0 overflow-hidden bg-muted">
				{article.image_url ? (
					<img
						src={article.image_url}
						alt={article.title}
						draggable={false}
						className="h-full w-full object-cover"
					/>
				) : (
					<div className="flex h-full w-full items-center justify-center text-5xl opacity-30">
						📰
					</div>
				)}

				{/* Deep gradient for legibility */}
				<div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

				{/* Top row: category badge only */}
				<div className="absolute inset-x-0 top-0 px-4 pt-4">
					<span className="rounded-full bg-primary px-3 py-1 font-display text-xs font-semibold text-white">
						{categoryLabel(article)}
					</span>
				</div>

				{/* Title pinned to bottom of image */}
				<h2 className="absolute inset-x-0 bottom-0 px-5 pb-5 font-display text-[1.15rem] font-bold leading-snug text-white drop-shadow-lg">
					{article.title}
				</h2>
			</div>

			{/* ── Body — one solid, fully-opaque reading pane. No gap of raw
			    glass is left between elements, so nothing behind the card
			    (glow, background image, etc.) can bleed through and muddy
			    the text the way a semi-transparent panel would. ── */}
			<div
				className="relative flex flex-1 flex-col overflow-y-auto bg-black"
				style={{ touchAction: "none" }}>
				{/* Subtle self-contained sheen, independent of whatever's behind
				    the card — purely decorative, never affects contrast. */}
				<div
					aria-hidden
					className="pointer-events-none absolute inset-x-0 top-0 h-14 "
					
				/>

				{summaryText && (
					<div className="px-5 pt-5 pb-2 ">
						<p className="text-sm font-medium leading-relaxed text-white">
							{summaryText}
						</p>
					</div>
				)}

				<div className="flex-1" />

				{/* Footer: source + read more */}
				<div className="flex items-center justify-between border-t border-black/[0.08] px-5 py-4">
					<span className="text-xs font-semibold text-neutral-600">
						{article.source_name || article.source_id}
					</span>
					<a
						href={article.link}
						target="_blank"
						rel="noreferrer"
						className="flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90">
						মূল খবর
						<ExternalLink className="h-3 w-3" />
					</a>
				</div>
			</div>
		</div>
	);
}

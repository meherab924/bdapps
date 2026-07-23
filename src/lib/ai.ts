// Talks to our own backend (see /backend) instead of Groq directly, so the
// AI API key never has to live in frontend code.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;

export interface ArticleSummary {
	summary: string;
	whyImportant: string;
}

interface SummarizeInput {
	article_id: string;
	title: string;
	description?: string | null;
	content?: string | null;
}

const cache = new Map<string, ArticleSummary>();

/**
 * Returns the AI summary for an article, caching per article_id on the
 * client (the backend also caches, so repeat users hit neither AI call).
 */
export async function getArticleSummary(
	article: SummarizeInput,
): Promise<ArticleSummary> {
	const cached = cache.get(article.article_id);
	if (cached) return cached;

	if (!API_BASE_URL) {
		throw new Error(
			"Backend URL missing. Set VITE_API_BASE_URL in your .env file.",
		);
	}

	const res = await fetch(`${API_BASE_URL}/api/summary`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			article_id: article.article_id,
			title: article.title,
			description: article.description,
			content: article.content,
		}),
	});

	const data = await res.json();
	if (!res.ok) {
		throw new Error(
			data?.error || `AI সারমর্ম তৈরি করা যায়নি (${res.status})`,
		);
	}

	const result: ArticleSummary = {
		summary: data.summary || "",
		whyImportant: data.whyImportant || "",
	};
	cache.set(article.article_id, result);
	return result;
}

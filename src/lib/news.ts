// Talks to our own backend (see /backend) instead of newsdata.io directly,
// so the newsdata.io API key never has to live in frontend code.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;

export type Paper =
	| "all"
	| "prothomalo"
	| "kalerkantho"
	| "jagonews24"
	| "tbsnews"
	| "jugantor"
	| "bdpratidin"
	| "banglatribune"
	| "nayadiganta"
	| "inqilab"
	| "newage";

export interface NewsArticle {
	article_id: string;
	title: string;
	link: string;
	description: string | null;
	content: string | null;
	image_url: string | null;
	pubDate: string;
	source_id: string;
	source_name?: string;
	category?: string[];
}

interface NewsdataResponse {
	status: string;
	totalResults: number;
	results: NewsArticle[];
	nextPage?: string | null;
}

export async function fetchNews(
	paper: Paper = "all",
	page?: string,
): Promise<NewsdataResponse> {
	if (!API_BASE_URL) {
		throw new Error(
			"Backend URL missing. Set VITE_API_BASE_URL in your .env file.",
		);
	}

	const params = new URLSearchParams({ paper });
	if (page) params.set("page", page);

	const res = await fetch(`${API_BASE_URL}/api/news?${params.toString()}`);
	const data = await res.json();

	if (!res.ok) {
		throw new Error(data?.error || `খবর লোড করা যায়নি (${res.status})`);
	}

	return data as NewsdataResponse;
}

// lib/contentModules/outfitMatching.ts
import type { ContentModule, ContentResult } from "./types";

const STYLES = [
	"আরামদায়ক সুতির পোশাক",
	"স্মার্ট-ক্যাজুয়াল লুক",
	"মনোক্রোম স্টাইল",
	"হালকা লেয়ারড আউটফিট",
	"উজ্জ্বল রঙের পোশাক",
	"ফরমাল-ক্যাজুয়াল মিক্স",
	"মিনিমাল বেসিক লুক",
	"প্যাটার্ন প্রিন্টের পোশাক",
	"ডেনিম-বেজড আউটফিট",
	"ট্র্যাডিশনাল লুক",
];

const ACCENTS = [
	"হালকা রঙের সাথে মিলিয়ে",
	"একটা গাঢ় রঙের সাথে কনট্রাস্ট করে",
	"একরঙা (monochrome) প্যালেটে",
	"প্যাস্টেল শেডে",
	"একটা বোল্ড অ্যাকসেন্ট রঙ যোগ করে",
];

function dayOfYear(date: Date): number {
	const start = new Date(date.getFullYear(), 0, 0);
	return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

export const outfitMatchingModule: ContentModule = {
	id: "outfit-matching",
	appTitle: "আজকের পোশাক",
	getContent(date: Date): ContentResult {
		// 10 styles × 5 accents = 50 unique combinations before the cycle repeats
		const cycleIndex = dayOfYear(date) % 50;
		const styleIdx = cycleIndex % STYLES.length;
		const accentIdx = Math.floor(cycleIndex / STYLES.length) % ACCENTS.length;

		return {
			heading: "আজ কী পরবেন",
			subheading: date.toLocaleDateString("bn-BD", {
				weekday: "long",
				day: "numeric",
				month: "long",
			}),
			variationLabel: `${cycleIndex + 1} নম্বর · ৫০টির মধ্যে`,
			cards: [
				{
					label: "পোশাকের ধরন",
					icon: "shirt",
					text: `${STYLES[styleIdx]} বেছে নিন, ${ACCENTS[accentIdx]}।`,
				},
			],
		};
	},
};

// lib/contentModules/weatherMatching.ts
import type { ContentModule, ContentResult } from "./types";

// Set this per app deployment — the city/coordinates this app gives advice for.
const LOCATION = { lat: 23.685, lon: 90.3563, name: "ঢাকা" };

// 10 condition groups, mapped from Open-Meteo's weathercode
const CONDITION_GROUPS: { codes: number[]; label: string; advice: string }[] = [
	{
		codes: [0],
		label: "পরিষ্কার আকাশ",
		advice: "আজ আকাশ পরিষ্কার থাকবে, বাইরে বের হওয়ার জন্য চমৎকার দিন।",
	},
	{
		codes: [1, 2],
		label: "আংশিক মেঘলা",
		advice: "আজ আংশিক মেঘলা থাকবে, রোদ-ছায়া দুটোই পাবেন।",
	},
	{
		codes: [3],
		label: "মেঘলা আকাশ",
		advice: "আজ পুরো আকাশ মেঘলা থাকবে, একটু গুমোট লাগতে পারে।",
	},
	{
		codes: [45, 48],
		label: "কুয়াশা",
		advice: "আজ সকালে কুয়াশা থাকতে পারে, রাস্তায় সাবধানে চলাচল করুন।",
	},
	{
		codes: [51, 53, 55, 56, 57],
		label: "গুঁড়ি গুঁড়ি বৃষ্টি",
		advice: "আজ হালকা গুঁড়ি বৃষ্টি হতে পারে, ছাতা সাথে রাখুন।",
	},
	{
		codes: [61, 63, 65, 66, 67],
		label: "বৃষ্টি",
		advice: "আজ বৃষ্টি হবে, ছাতা বা রেইনকোট সাথে রাখুন।",
	},
	{
		codes: [71, 73, 75, 77],
		label: "অস্বাভাবিক ঠান্ডা আবহাওয়া",
		advice: "আজ আবহাওয়া অস্বাভাবিক ঠান্ডা, গরম কাপড় নিশ্চিত করুন।",
	},
	{
		codes: [80, 81, 82],
		label: "ঝোড়ো বৃষ্টি",
		advice:
			"আজ হঠাৎ ঝোড়ো বৃষ্টি হতে পারে, ছাতা সাথে রাখুন এবং প্রয়োজন ছাড়া বের হওয়া এড়িয়ে চলুন।",
	},
	{
		codes: [85, 86],
		label: "ঝড়ো আবহাওয়া",
		advice:
			"আজ আবহাওয়া বেশ খারাপ থাকতে পারে, প্রয়োজন ছাড়া বাইরে বের হবেন না।",
	},
	{
		codes: [95, 96, 99],
		label: "বজ্রঝড়",
		advice: "আজ বজ্রসহ ঝড় হতে পারে, ঘরের ভেতরে থাকাই নিরাপদ।",
	},
];

// 5 temperature bands
function tempAdvice(tempC: number): { label: string; text: string } {
	if (tempC < 15) return { label: "ঠান্ডা", text: "গরম কাপড় ও জ্যাকেট পরুন।" };
	if (tempC < 22)
		return {
			label: "মৃদু ঠান্ডা",
			text: "হালকা গরম কাপড় বা লাইট জ্যাকেট পরুন।",
		};
	if (tempC < 28)
		return { label: "আরামদায়ক", text: "আরামদায়ক সুতির পোশাক পরলেই যথেষ্ট।" };
	if (tempC < 33) return { label: "গরম", text: "হালকা ও ঢিলেঢালা পোশাক পরুন।" };
	return {
		label: "প্রচণ্ড গরম",
		text: "খুব হালকা, হালকা রঙের সুতির পোশাক পরুন এবং সাথে পানি রাখুন।",
	};
}

function matchCondition(code: number) {
	return (
		CONDITION_GROUPS.find((g) => g.codes.includes(code)) ?? CONDITION_GROUPS[1]
	);
}

export const weatherMatchingModule: ContentModule = {
	id: "weather-matching",
	appTitle: "আজকের আবহাওয়া পরামর্শ",
	async getContent(date: Date): Promise<ContentResult> {
		// 10 conditions × 5 temperature bands = up to 50 distinct advice combinations,
		// picked live from the actual forecast rather than a fixed day-cycle.
		const url = `https://api.open-meteo.com/v1/forecast?latitude=${LOCATION.lat}&longitude=${LOCATION.lon}&current_weather=true`;

		const res = await fetch(url);
		if (!res.ok) throw new Error("আবহাওয়ার তথ্য আনা যায়নি");
		const data = await res.json();

		const tempC: number = data.current_weather?.temperature ?? 28;
		const code: number = data.current_weather?.weathercode ?? 1;

		const condition = matchCondition(code);
		const temp = tempAdvice(tempC);

		return {
			heading: `আজ ${LOCATION.name}-এর আবহাওয়া`,
			subheading: date.toLocaleDateString("bn-BD", {
				weekday: "long",
				day: "numeric",
				month: "long",
			}),
			variationLabel: `${condition.label} · ${temp.label} (${Math.round(tempC)}°সে)`,
			cards: [
				{ label: "আবহাওয়ার অবস্থা", icon: "cloud", text: condition.advice },
				{ label: "কী পরবেন", icon: "shirt", text: temp.text },
			],
		};
	},
};

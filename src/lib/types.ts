// lib/contentModules/types.ts

export type ContentIcon =
	"sun" | "shirt" | "cloud" | "umbrella" | "wind" | "thermometer";

export interface ContentCard {
	label: string;
	icon: ContentIcon;
	text: string;
}

export interface ContentResult {
	heading: string;
	subheading?: string;
	variationLabel?: string;
	cards: ContentCard[];
}

export interface ContentModule {
	id: string;
	appTitle: string;
	/** Can return sync or async — weather-type modules will fetch live data */
	getContent: (date: Date) => ContentResult | Promise<ContentResult>;
}

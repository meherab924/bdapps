const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBengaliNumber(input: number | string): string {
	return String(input).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

export function timeAgoBn(dateInput: string | number | Date): string {
	const date = new Date(dateInput);
	const diffMs = Date.now() - date.getTime();
	const diffMinutes = Math.floor(diffMs / 60000);

	if (diffMinutes < 1) return "এইমাত্র";
	if (diffMinutes < 60) return `${toBengaliNumber(diffMinutes)} মিনিট আগে`;

	const diffHours = Math.floor(diffMinutes / 60);
	if (diffHours < 24) return `${toBengaliNumber(diffHours)} ঘণ্টা আগে`;

	const diffDays = Math.floor(diffHours / 24);
	if (diffDays === 1) return "গতকাল";
	if (diffDays < 7) return `${toBengaliNumber(diffDays)} দিন আগে`;

	return date.toLocaleDateString("bn-BD", { day: "numeric", month: "short" });
}

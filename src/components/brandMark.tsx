export function BrandMark({ size = "lg" }: { size?: "sm" | "lg" }) {
	const dimension = size === "lg" ? "h-14 w-14 text-2xl" : "h-9 w-9 text-lg";
	return (
		<span
			className={`flex ${dimension} items-center justify-center rounded-2xl bg-primary font-display font-bold text-primary-foreground`}>
			<img src="/logo.png" alt="" />
		</span>
	);
}

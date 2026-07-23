import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
	Sun,
	Shirt,
	Cloud,
	Umbrella,
	Wind,
	Thermometer,
	User as UserIcon,
} from "lucide-react";
import { BrandMark } from "../components/brandMark";
import { getStoredAuthSession } from "../lib/auth";
import { activeModule } from "../../app.config";
import type { ContentIcon, ContentResult } from "../lib/types";

export const Route = createFileRoute("/today")({
	head: () => ({
		meta: [{ title: activeModule.appTitle }],
	}),
	component: TodayPage,
});

const ICONS: Record<ContentIcon, typeof Sun> = {
	sun: Sun,
	shirt: Shirt,
	cloud: Cloud,
	umbrella: Umbrella,
	wind: Wind,
	thermometer: Thermometer,
};

function TodayPage() {
	const navigate = useNavigate();
	const session = getStoredAuthSession();
	const [content, setContent] = useState<ContentResult | null>(null);
	const [error, setError] = useState("");

	useEffect(() => {
		if (!session) {
			navigate({ to: "/" });
		}
	}, [session, navigate]);

	useEffect(() => {
		if (!session) return;
		Promise.resolve(activeModule.getContent(new Date()))
			.then(setContent)
			.catch((err) =>
				setError(err instanceof Error ? err.message : "পরামর্শ লোড করা যায়নি"),
			);
	}, [session]);

	if (!session) return null;

	return (
		<div className="min-h-screen overflow-x-hidden bg-background pb-16 sm:pb-0">
			{/* Mobile top bar */}
			<div className="flex items-center gap-2 border-b border-border px-4 py-3 sm:hidden">
				<BrandMark size="sm" />
				<span className="font-display text-lg font-semibold text-foreground">
					{activeModule.appTitle}
				</span>
			</div>

			<div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
				{error && (
					<p className="text-center text-sm text-muted-foreground">{error}</p>
				)}

				{!error && !content && (
					<div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
						লোড হচ্ছে...
					</div>
				)}

				{content && (
					<>
						<div className="text-center">
							{content.subheading && (
								<span className="inline-flex items-center gap-1.5 rounded-full bg-crimson-soft/50 px-3 py-1 text-xs font-medium text-primary">
									{content.subheading}
								</span>
							)}
							<h1 className="mt-4 font-display text-3xl font-bold text-foreground">
								{content.heading}
							</h1>
							{content.variationLabel && (
								<p className="mt-2 text-sm text-muted-foreground">
									{content.variationLabel}
								</p>
							)}
						</div>

						<div className="grid gap-4 sm:grid-cols-2">
							{content.cards.map((card) => {
								const Icon = ICONS[card.icon];
								return (
									<div
										key={card.label}
										className="rounded-3xl border border-border bg-panel p-6">
										<div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-crimson-soft/60">
											<Icon className="h-5 w-5 text-primary" />
										</div>
										<h2 className="font-display text-base font-semibold text-foreground">
											{card.label}
										</h2>
										<p className="mt-2 text-sm leading-relaxed text-muted-foreground">
											{card.text}
										</p>
									</div>
								);
							})}
						</div>
					</>
				)}
			</div>

			{/* Mobile bottom nav */}
			<nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border bg-panel py-2 sm:hidden">
				<button className="flex flex-col items-center gap-0.5 px-4 py-1 text-xs font-medium text-foreground">
					<Sun className="h-5 w-5" />
					আজকের পরামর্শ
				</button>
				<button
					onClick={() => navigate({ to: "/profile" })}
					className="flex flex-col items-center gap-0.5 px-4 py-1 text-xs text-muted-foreground">
					<UserIcon className="h-5 w-5" />
					প্রোফাইল
				</button>
			</nav>
		</div>
	);
}

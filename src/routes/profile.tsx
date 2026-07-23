import { useRef, useState, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ShieldOff, CheckCircle2, LogOut, Home } from "lucide-react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { BrandMark } from "../components/brandMark";
import { getStoredAuthSession, clearStoredAuthSession } from "../lib/auth";

const BENEFITS = [
	"প্রিমিয়াম নিউজ ফিড",
	"এআই সারমর্ম ও ইনসাইট",
	"বিজ্ঞাপনমুক্ত অভিজ্ঞতা",
	"অগ্রাধিকার আপডেট",
];

export const Route = createFileRoute("/profile")({
	head: () => ({
		meta: [{ title: "প্রোফাইল — NewsQuickyAI" }],
	}),
	component: ProfilePage,
});

const pageVariants: Variants = {
	hidden: {},
	show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const cardFadeUp: Variants = {
	hidden: { opacity: 0, y: 28 },
	show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

const benefitVariants: Variants = {
	hidden: {},
	show: { transition: { staggerChildren: 0.07 } },
};

const benefitItem: Variants = {
	hidden: { opacity: 0, x: -12 },
	show: { opacity: 1, x: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

/**
 * Dummy "unsubscribe" call — no backend involved yet. Simulates network
 * latency so the loading/error UI states stay reachable during development.
 */
function dummyUnsubscribe(_phone: string): Promise<void> {
	return new Promise((resolve) => {
		window.setTimeout(resolve, 900);
	});
}

function ProfilePage() {
	const navigate = useNavigate();
	const initRef = useRef(false);

	const [phone, setPhone] = useState<string | null>(null);
	const [confirmOpen, setConfirmOpen] = useState(false);
	const [unsubLoading, setUnsubLoading] = useState(false);
	const [unsubError, setUnsubError] = useState<string | null>(null);
	const [unsubDone, setUnsubDone] = useState(false);

	useEffect(() => {
		if (initRef.current) return;
		initRef.current = true;

		const session = getStoredAuthSession();
		if (!session) {
			navigate({ to: "/", replace: true });
			return;
		}

		setPhone(session.user.phone);
	}, [navigate]);

	const handleUnsubscribe = async () => {
		if (!phone) return;
		setUnsubLoading(true);
		setUnsubError(null);
		try {
			await dummyUnsubscribe(phone);
			clearStoredAuthSession();
			setUnsubDone(true);
			setTimeout(() => navigate({ to: "/", replace: true }), 1200);
		} catch (err) {
			setUnsubError(
				err instanceof Error ? err.message : "সাবস্ক্রিপশন বাতিল করা যায়নি।",
			);
		} finally {
			setUnsubLoading(false);
		}
	};

	if (!phone) return null;

	return (
		<div className="relative min-h-screen overflow-x-hidden bg-background">
			{/* ── Background: Unsplash photo, blurred + colour-graded ── */}
			<div
				aria-hidden
				className="pointer-events-none fixed inset-0 z-0"
				style={{
					backgroundImage: `url("https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1800&q=80&auto=format&fit=crop")`,
					backgroundSize: "cover",
					backgroundPosition: "center top",
					filter: "blur(2px) brightness(0.18) saturate(1.4)",
					transform: "scale(1.04)",
				}}
			/>
			{/* Crimson + dark colour grade */}
			<div
				aria-hidden
				className="pointer-events-none fixed inset-0 z-0"
				style={{
					background: [
						"linear-gradient(180deg, rgba(8,3,5,0.55) 0%, rgba(8,3,5,0.3) 40%, rgba(8,3,5,0.75) 100%)",
						"radial-gradient(ellipse 75% 50% at 0% 0%, rgba(200,20,50,0.22) 0%, transparent 60%)",
						"radial-gradient(ellipse 55% 40% at 100% 100%, rgba(160,15,40,0.14) 0%, transparent 60%)",
						"radial-gradient(ellipse 40% 30% at 50% 55%, rgba(255,80,30,0.04) 0%, transparent 65%)",
					].join(", "),
				}}
			/>

			{/* ── Floating ambient orbs ── */}
			<div
				aria-hidden
				className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
				<motion.div
					className="absolute rounded-full"
					style={{
						width: 520,
						height: 520,
						top: -160,
						left: -120,
						background:
							"radial-gradient(circle, rgba(220,28,60,0.13) 0%, transparent 70%)",
						filter: "blur(40px)",
					}}
					animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
					transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
				/>
				<motion.div
					className="absolute rounded-full"
					style={{
						width: 400,
						height: 400,
						bottom: -100,
						right: -80,
						background:
							"radial-gradient(circle, rgba(180,20,50,0.11) 0%, transparent 70%)",
						filter: "blur(50px)",
					}}
					animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.85, 0.5] }}
					transition={{
						repeat: Infinity,
						duration: 9,
						ease: "easeInOut",
						delay: 2,
					}}
				/>
			</div>

			{/* Noise grain overlay */}
			<div
				aria-hidden
				className="pointer-events-none fixed inset-0 z-0 opacity-[0.032]"
				style={{
					backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
					backgroundRepeat: "repeat",
					backgroundSize: "128px",
				}}
			/>

			<div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
				<motion.div
					variants={pageVariants}
					initial="hidden"
					animate="show"
					className="w-full max-w-md">
					{/* ── Header ── */}
					<motion.div
						variants={cardFadeUp}
						className="mb-7 flex items-center justify-between">
						<div className="flex items-center gap-2.5">
							<BrandMark size="sm" />
							<div>
								<h1 className="font-display text-xl font-bold text-white leading-tight">
									প্রোফাইল
								</h1>
								<p className="text-xs text-white/40">আপনার অ্যাকাউন্ট সেটিংস</p>
							</div>
						</div>
						<motion.button
							whileHover={{ scale: 1.08, rotate: -5 }}
							whileTap={{ scale: 0.92 }}
							onClick={() => navigate({ to: "/feed" })}
							className="rounded-xl border border-white/[0.07] bg-white/[0.04] p-2.5 text-white/60 backdrop-blur-sm transition-colors hover:bg-white/10 hover:text-white"
							title="ফিডে ফিরে যান">
							<Home className="h-5 w-5" />
						</motion.button>
					</motion.div>

					{/* ── Avatar card ── */}
					<motion.div
						variants={cardFadeUp}
						className="relative overflow-hidden rounded-3xl border border-white/[0.07] p-8 text-center shadow-2xl mb-5"
						style={{
							background: "rgba(12,5,8,0.55)",
							backdropFilter: "blur(20px)",
							WebkitBackdropFilter: "blur(20px)",
						}}>
						{/* Card top accent line */}
						<div
							aria-hidden
							className="absolute -top-px left-1/2 h-px w-3/4 -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-primary/50 to-transparent"
						/>

						{/* Pulsing avatar ring */}
						<div className="relative mx-auto mb-3 w-fit">
							<motion.div
								className="absolute inset-0 rounded-full bg-primary/20"
								animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
								transition={{
									repeat: Infinity,
									duration: 2.5,
									ease: "easeInOut",
								}}
							/>
							<div className="relative h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center text-2xl font-bold text-primary ring-2 ring-primary/30">
								{phone.slice(-2)}
							</div>
						</div>

						<p className="text-sm text-white/60">৮৮{phone}</p>

						{/* Subtle background pattern */}
						<div
							aria-hidden
							className="pointer-events-none absolute inset-0 opacity-[0.045]"
							style={{
								backgroundImage:
									"radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
								backgroundSize: "22px 22px",
							}}
						/>
					</motion.div>

					{/* ── Subscription card ── */}
					<motion.div
						variants={cardFadeUp}
						className="relative overflow-hidden rounded-2xl border border-white/[0.07] px-4 py-4 mb-5"
						style={{
							background: "rgba(10,4,7,0.45)",
							backdropFilter: "blur(18px)",
							WebkitBackdropFilter: "blur(18px)",
						}}>
						{unsubDone ? (
							<motion.div
								initial={{ opacity: 0, scale: 0.95 }}
								animate={{ opacity: 1, scale: 1 }}
								className="flex items-center gap-2.5">
								<CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
								<p className="text-sm text-white">
									সাবস্ক্রিপশন বাতিল হয়েছে। পুনঃনির্দেশিত হচ্ছে…
								</p>
							</motion.div>
						) : (
							<>
								<div className="flex items-center gap-2.5 mb-3">
									<CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
									<p className="text-sm text-white font-medium">
										আপনার প্রিমিয়াম সাবস্ক্রিপশন সক্রিয় রয়েছে
									</p>
								</div>

								<motion.div
									variants={benefitVariants}
									initial="hidden"
									animate="show"
									className="space-y-2 mb-4">
									{BENEFITS.map((b) => (
										<motion.div
											key={b}
											variants={benefitItem}
											className="flex items-center gap-2.5">
											<CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
											<span className="text-sm text-white/70">{b}</span>
										</motion.div>
									))}
								</motion.div>

								<motion.button
									whileHover={{
										backgroundColor: "rgba(220,28,60,0.08)",
									}}
									whileTap={{ scale: 0.98 }}
									onClick={() => setConfirmOpen(true)}
									className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 py-2.5 text-xs text-destructive transition-colors">
									<ShieldOff className="h-3.5 w-3.5" />
									সাবস্ক্রিপশন বাতিল করুন
								</motion.button>
							</>
						)}
					</motion.div>

					{/* ── Sign out ── */}
					<motion.button
						variants={cardFadeUp}
						whileHover={{ x: 2 }}
						whileTap={{ scale: 0.98 }}
						onClick={() => {
							clearStoredAuthSession();
							navigate({ to: "/", replace: true });
						}}
						className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] py-3 text-sm text-white/50 backdrop-blur-sm transition-colors hover:bg-white/[0.06] hover:text-white">
						<LogOut className="h-4 w-4" />
						লগ আউট
					</motion.button>
				</motion.div>
			</div>

			{/* ── Confirm dialog ── */}
			<AnimatePresence>
				{confirmOpen && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.2 }}
						className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
						<motion.div
							initial={{ opacity: 0, scale: 0.88, y: 24 }}
							animate={{ opacity: 1, scale: 1, y: 0 }}
							exit={{ opacity: 0, scale: 0.92, y: 16 }}
							transition={{ type: "spring", stiffness: 320, damping: 28 }}
							className="relative w-full max-w-sm rounded-2xl border border-white/[0.08] bg-panel p-5 shadow-2xl overflow-hidden"
							style={{
								background: "rgba(14,6,9,0.85)",
								backdropFilter: "blur(20px)",
								WebkitBackdropFilter: "blur(20px)",
							}}>
							{/* Dialog top accent */}
							<div
								aria-hidden
								className="absolute -top-px left-1/2 h-px w-3/4 -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-destructive/40 to-transparent"
							/>

							<h2 className="font-display text-lg font-bold text-white mb-2">
								আপনি কি নিশ্চিত?
							</h2>
							<p className="text-sm text-white/50 mb-4">
								সাবস্ক্রিপশন বাতিল করলে আপনি প্রিমিয়াম কন্টেন্ট ও এআই সারমর্ম
								আর পাবেন না এবং দৈনিক চার্জ বন্ধ হয়ে যাবে।
							</p>

							<AnimatePresence>
								{unsubError && (
									<motion.p
										initial={{ opacity: 0, height: 0 }}
										animate={{ opacity: 1, height: "auto" }}
										exit={{ opacity: 0, height: 0 }}
										className="text-xs text-destructive mb-3">
										{unsubError}
									</motion.p>
								)}
							</AnimatePresence>

							<div className="flex gap-2 justify-end">
								<motion.button
									whileTap={{ scale: 0.96 }}
									onClick={() => {
										setConfirmOpen(false);
										setUnsubError(null);
									}}
									disabled={unsubLoading}
									className="rounded-xl border border-white/10 px-4 py-2 text-sm text-white hover:bg-white/5 transition-colors">
									না, রেখে দিন
								</motion.button>
								<motion.button
									whileTap={{ scale: 0.96 }}
									onClick={handleUnsubscribe}
									disabled={unsubLoading}
									className="rounded-xl bg-destructive px-4 py-2 text-sm font-semibold text-white hover:bg-destructive/90 transition-colors disabled:opacity-60">
									{unsubLoading ? (
										<span className="flex items-center gap-1.5">
											<motion.span
												animate={{ rotate: 360 }}
												transition={{
													repeat: Infinity,
													duration: 0.8,
													ease: "linear",
												}}
												className="inline-block h-3 w-3 rounded-full border-2 border-white/30 border-t-white"
											/>
											বাতিল হচ্ছে…
										</span>
									) : (
										"হ্যাঁ, বাতিল করুন"
									)}
								</motion.button>
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}

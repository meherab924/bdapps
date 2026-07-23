import { useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
	Phone,
	ShieldCheck,
	ArrowLeft,
	RotateCcw,
	CheckCircle2,
	Sparkles,
} from "lucide-react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { BrandMark } from "../components/brandMark";
import {
	getStoredAuthSession,
	loginWithPhone,
	verifyOtpAndLogin,
	DUMMY_OTP,
} from "../lib/auth";

const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

export const Route = createFileRoute("/")({
	head: () => ({
		meta: [{ title: "সাইন ইন — NewsQuickyAI" }],
	}),
	component: SignInPage,
});

const BENEFITS = [
	"প্রিমিয়াম নিউজ ফিড",
	"এআই সারমর্ম ও ইনসাইট",
	"বিজ্ঞাপনমুক্ত অভিজ্ঞতা",
	"অগ্রাধিকার আপডেট",
];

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

type Step = "phone" | "otp";

function SignInPage() {
	const navigate = useNavigate();
	const initRef = useRef(false);
	const otpInputRef = useRef<HTMLInputElement>(null);

	const [step, setStep] = useState<Step>("phone");
	const [phone, setPhone] = useState("");
	const [otp, setOtp] = useState("");
	const [referenceNo, setReferenceNo] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [cooldown, setCooldown] = useState(0);

	useEffect(() => {
		if (initRef.current) return;
		initRef.current = true;
		if (getStoredAuthSession()) {
			navigate({ to: "/feed", replace: true });
		}
	}, [navigate]);

	useEffect(() => {
		if (cooldown <= 0) return;
		const id = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
		return () => window.clearTimeout(id);
	}, [cooldown]);

	useEffect(() => {
		if (step === "otp") otpInputRef.current?.focus();
	}, [step]);

	const sendOtp = async () => {
		setLoading(true);
		setError(null);
		try {
			// Already-registered numbers resolve straight to a session (no OTP
			// step needed); new numbers throw UNREGISTERED_USER with a referenceNo.
			await loginWithPhone(phone);
			navigate({ to: "/feed", replace: true });
		} catch (err) {
			const refNo = (err as { referenceNo?: string })?.referenceNo;
			if (refNo) {
				setReferenceNo(refNo);
				setStep("otp");
				setOtp("");
				setCooldown(30);
			} else {
				setError(
					err instanceof Error
						? err.message
						: "OTP পাঠানো যায়নি। আবার চেষ্টা করুন।",
				);
			}
		} finally {
			setLoading(false);
		}
	};

	const handlePhoneSubmit = (e: FormEvent) => {
		e.preventDefault();
		if (!BD_PHONE_REGEX.test(phone)) {
			setError("সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)");
			return;
		}
		void sendOtp();
	};

	const handleOtpSubmit = async (e: FormEvent) => {
		e.preventDefault();
		if (otp.trim().length !== 6) {
			setError("৬ সংখ্যার কোডটি দিন");
			return;
		}
		if (!referenceNo) {
			setError("সেশনের মেয়াদ শেষ, আবার শুরু করুন");
			setStep("phone");
			return;
		}
		setLoading(true);
		setError(null);
		try {
			await verifyOtpAndLogin(phone, otp, referenceNo);
			navigate({ to: "/feed", replace: true });
		} catch (err) {
			setError(
				err instanceof Error
					? err.message
					: "কোডটি সঠিক নয়। আবার চেষ্টা করুন।",
			);
		} finally {
			setLoading(false);
		}
	};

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
				<motion.div
					className="absolute rounded-full"
					style={{
						width: 260,
						height: 260,
						top: "40%",
						left: "38%",
						background:
							"radial-gradient(circle, rgba(255,80,30,0.06) 0%, transparent 70%)",
						filter: "blur(60px)",
					}}
					animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
					transition={{
						repeat: Infinity,
						duration: 11,
						ease: "easeInOut",
						delay: 1,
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

			<div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-10">
				<motion.div
					variants={pageVariants}
					initial="hidden"
					animate="show"
					className="w-full max-w-md">
					{/* ── Brand ── */}
					<motion.div
						variants={cardFadeUp}
						className="mb-7 flex flex-col items-center text-center">
						<BrandMark size="sm" />
						<h1 className="font-display mt-3 text-2xl font-bold tracking-tight text-white">
							NewsQuickyAI
						</h1>
						<p className="mt-1.5 text-sm text-white/45">
							বাংলাদেশের শীর্ষ সংবাদপত্র থেকে সোয়াইপ করে পড়ুন
						</p>
					</motion.div>

					{/* ── Auth card ── */}
					<motion.div
						variants={cardFadeUp}
						className="relative overflow-hidden rounded-3xl border border-white/[0.07] p-6 shadow-2xl"
						style={{
							background: "rgba(12,5,8,0.55)",
							backdropFilter: "blur(20px)",
							WebkitBackdropFilter: "blur(20px)",
						}}>
						<div
							aria-hidden
							className="absolute -top-px left-1/2 h-px w-3/4 -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-primary/50 to-transparent"
						/>

						<AnimatePresence mode="wait">
							{step === "phone" ? (
								<motion.form
									key="phone"
									initial={{ opacity: 0, x: 12 }}
									animate={{ opacity: 1, x: 0 }}
									exit={{ opacity: 0, x: -12 }}
									transition={{ duration: 0.25, ease: "easeOut" }}
									onSubmit={handlePhoneSubmit}>
									<h2 className="font-display text-lg font-bold text-white mb-1">
										মোবাইল নম্বর দিয়ে সাইন ইন করুন
									</h2>
									<p className="text-xs text-white/40 mb-5">
										আমরা আপনাকে একটি যাচাইকরণ কোড পাঠাব
									</p>

									<label className="mb-1.5 block text-xs font-medium text-white/50">
										মোবাইল নম্বর
									</label>
									<div className="mb-1.5 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 transition-colors focus-within:border-primary/40">
										<span className="flex items-center gap-1 text-sm font-semibold text-white/60">
											<Phone className="h-4 w-4 text-primary/70" />
											+৮৮
										</span>
										<div className="h-4 w-px bg-white/10" />
										<input
											type="tel"
											inputMode="numeric"
											autoComplete="tel"
											placeholder="01XXXXXXXXX"
											value={phone}
											onChange={(e) => {
												setPhone(
													e.target.value.replace(/\D/g, "").slice(0, 11),
												);
												setError(null);
											}}
											className="w-full bg-transparent text-sm tracking-wide text-white placeholder:text-white/25 outline-none"
										/>
									</div>

									<AnimatePresence>
										{error && (
											<motion.p
												initial={{ opacity: 0, height: 0 }}
												animate={{ opacity: 1, height: "auto" }}
												exit={{ opacity: 0, height: 0 }}
												className="mb-2 text-xs text-destructive">
												{error}
											</motion.p>
										)}
									</AnimatePresence>

									<motion.button
										whileTap={{ scale: 0.98 }}
										type="submit"
										disabled={loading}
										className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-lg transition-opacity disabled:opacity-60"
										style={{
											background:
												"linear-gradient(135deg, rgba(220,28,60,0.95) 0%, rgba(180,40,20,0.9) 100%)",
											boxShadow: "0 8px 24px rgba(220,28,60,0.25)",
										}}>
										{loading ? (
											<>
												<motion.span
													animate={{ rotate: 360 }}
													transition={{
														repeat: Infinity,
														duration: 0.8,
														ease: "linear",
													}}
													className="inline-block h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white"
												/>
												পাঠানো হচ্ছে…
											</>
										) : (
											"OTP পাঠান"
										)}
									</motion.button>

									<p className="mt-4 text-center text-[11px] leading-relaxed text-white/25">
										সাইন ইন করলে আপনি আমাদের শর্তাবলী ও গোপনীয়তা নীতিতে সম্মত
										হচ্ছেন
									</p>
								</motion.form>
							) : (
								<motion.form
									key="otp"
									initial={{ opacity: 0, x: 12 }}
									animate={{ opacity: 1, x: 0 }}
									exit={{ opacity: 0, x: -12 }}
									transition={{ duration: 0.25, ease: "easeOut" }}
									onSubmit={handleOtpSubmit}>
									<button
										type="button"
										onClick={() => {
											setStep("phone");
											setOtp("");
											setReferenceNo(null);
											setError(null);
										}}
										className="mb-4 flex items-center gap-1.5 text-xs font-medium text-white/40 transition-colors hover:text-white/70">
										<ArrowLeft className="h-3.5 w-3.5" />
										নম্বর পরিবর্তন করুন
									</button>

									<h2 className="font-display text-lg font-bold text-white mb-1">
										যাচাইকরণ কোড দিন
									</h2>
									<p className="text-xs text-white/40 mb-5">
										৮৮{phone} নম্বরে একটি ৬-সংখ্যার কোড পাঠানো হয়েছে
									</p>

									<div className="mb-3 flex items-center gap-2 rounded-2xl border border-primary/20 bg-primary/[0.06] px-3.5 py-2.5">
										<Sparkles className="h-3.5 w-3.5 shrink-0 text-primary/80" />
										<p className="text-[11px] text-primary/80">
											ডেমো মোড: কোড হিসেবে{" "}
											<span className="font-bold tracking-wider">
												{DUMMY_OTP}
											</span>{" "}
											ব্যবহার করুন
										</p>
									</div>

									<label className="mb-1.5 block text-xs font-medium text-white/50">
										৬-সংখ্যার কোড
									</label>
									<input
										ref={otpInputRef}
										type="text"
										inputMode="numeric"
										autoComplete="one-time-code"
										placeholder="••••••"
										value={otp}
										onChange={(e) => {
											setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
											setError(null);
										}}
										className="mb-1.5 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-center text-xl font-bold tracking-[0.5em] text-white placeholder:text-white/20 outline-none transition-colors focus:border-primary/40"
									/>

									<AnimatePresence>
										{error && (
											<motion.p
												initial={{ opacity: 0, height: 0 }}
												animate={{ opacity: 1, height: "auto" }}
												exit={{ opacity: 0, height: 0 }}
												className="mb-2 text-xs text-destructive">
												{error}
											</motion.p>
										)}
									</AnimatePresence>

									<motion.button
										whileTap={{ scale: 0.98 }}
										type="submit"
										disabled={loading}
										className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-lg transition-opacity disabled:opacity-60"
										style={{
											background:
												"linear-gradient(135deg, rgba(220,28,60,0.95) 0%, rgba(180,40,20,0.9) 100%)",
											boxShadow: "0 8px 24px rgba(220,28,60,0.25)",
										}}>
										{loading ? (
											<>
												<motion.span
													animate={{ rotate: 360 }}
													transition={{
														repeat: Infinity,
														duration: 0.8,
														ease: "linear",
													}}
													className="inline-block h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white"
												/>
												যাচাই হচ্ছে…
											</>
										) : (
											<>
												<ShieldCheck className="h-4 w-4" />
												যাচাই করুন
											</>
										)}
									</motion.button>

									<button
										type="button"
										disabled={cooldown > 0}
										onClick={() => void sendOtp()}
										className="mt-3 flex w-full items-center justify-center gap-1.5 text-xs font-medium text-white/40 transition-colors hover:text-white/70 disabled:cursor-not-allowed disabled:opacity-40">
										<RotateCcw className="h-3 w-3" />
										{cooldown > 0
											? `আবার পাঠান (${cooldown}s)`
											: "কোড আবার পাঠান"}
									</button>
								</motion.form>
							)}
						</AnimatePresence>
					</motion.div>

					{/* ── Benefits ── */}
					<motion.div
						variants={cardFadeUp}
						className="mt-6 rounded-2xl border border-white/[0.06] bg-white/[0.03] px-4 py-4">
						<motion.div
							variants={benefitVariants}
							initial="hidden"
							animate="show"
							className="space-y-2">
							{BENEFITS.map((b) => (
								<motion.div
									key={b}
									variants={benefitItem}
									className="flex items-center gap-2.5">
									<CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
									<span className="text-sm text-white/70">{b}</span>
								</motion.div>
							))}
						</motion.div>
					</motion.div>
				</motion.div>
			</div>
		</div>
	);
}

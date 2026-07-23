import { bdAppsApi } from "./api";

export interface AuthUser {
	phone: string;
}

export interface AuthSession {
	user: AuthUser;
	createdAt: number;
}

const STORAGE_KEY = "NewsQuickyai_session";

export function getStoredAuthSession(): AuthSession | null {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as AuthSession;
		if (!parsed?.user?.phone) return null;
		return parsed;
	} catch {
		return null;
	}
}

function setStoredAuthSession(phone: string): AuthSession {
	const session: AuthSession = { user: { phone }, createdAt: Date.now() };
	localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
	return session;
}

export function clearStoredAuthSession() {
	localStorage.removeItem(STORAGE_KEY);
}

/**
 * ── DUMMY / LIVE SWITCH ────────────────────────────────────────────────
 * `loginWithPhone` and `verifyOtpAndLogin` below each just delegate to a
 * "Dummy" or "Live" implementation depending on this flag. Both
 * implementations return the same `AuthSession` shape and the real BDApps
 * logic (…Live) is untouched from before — so to go live, flip this to
 * `false`. Nothing else in the app needs to change.
 */
const DUMMY_AUTH = true;

/** Demo OTP accepted by the dummy flow. */
export const DUMMY_OTP = "123456";
const DUMMY_REFERENCE_NO = "dummy-reference";

/**
 * Starts login for a phone number.
 * - Already-registered BDApps subscribers (E1351) are logged in immediately.
 * - New numbers throw an "UNREGISTERED_USER" error carrying a referenceNo,
 *   which the caller uses to show the OTP step.
 */
export async function loginWithPhone(phone: string): Promise<AuthSession> {
	return DUMMY_AUTH ? loginWithPhoneDummy(phone) : loginWithPhoneLive(phone);
}

export async function verifyOtpAndLogin(
	phone: string,
	otp: string,
	referenceNo: string,
): Promise<AuthSession> {
	return DUMMY_AUTH
		? verifyOtpAndLoginDummy(phone, otp, referenceNo)
		: verifyOtpAndLoginLive(phone, otp, referenceNo);
}

// ── Dummy implementation — no network calls ─────────────────────────────
// Every phone number is treated as unregistered, so the full OTP step is
// always exercised. Only DUMMY_OTP is accepted, so the "wrong code" error
// state stays reachable too.

function delay(ms: number) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

async function loginWithPhoneDummy(_phone: string): Promise<AuthSession> {
	await delay(700);
	const err = new Error("UNREGISTERED_USER") as Error & {
		referenceNo: string;
	};
	err.referenceNo = DUMMY_REFERENCE_NO;
	throw err;
}

async function verifyOtpAndLoginDummy(
	phone: string,
	otp: string,
	_referenceNo: string,
): Promise<AuthSession> {
	await delay(600);
	if (otp.trim() !== DUMMY_OTP) {
		throw new Error("কোডটি সঠিক নয়। আবার চেষ্টা করুন।");
	}
	return setStoredAuthSession(phone);
}

// ── Live implementation — calls the real BDApps API ─────────────────────

async function loginWithPhoneLive(phone: string): Promise<AuthSession> {
	const res = await bdAppsApi.requestOtp(phone);

	if (!res.success) {
		if (res.statusCode === "E1351") {
			// Already registered on BDApps — treat as an existing subscriber login.
			return setStoredAuthSession(phone);
		}
		throw new Error(res.message || "লগইন করা যায়নি, আবার চেষ্টা করুন");
	}

	if (res.referenceNo) {
		const err = new Error("UNREGISTERED_USER") as Error & {
			referenceNo: string;
		};
		err.referenceNo = res.referenceNo;
		throw err;
	}

	throw new Error("লগইন করা যায়নি, আবার চেষ্টা করুন");
}

async function verifyOtpAndLoginLive(
	phone: string,
	otp: string,
	referenceNo: string,
): Promise<AuthSession> {
	await bdAppsApi.verifyOtp(referenceNo, otp);
	return setStoredAuthSession(phone);
}

// services/api.ts
const BACKEND_URL = "https://appsbackend.lokhalapps.com/api/v1";
const APP_NAME = "NewsQuickyai"; // confirm this matches the exact app slug registered on the lokhalapps backend

/**
 * Converts BD phone to correct BDApps subscriberId format: tel:8801XXXXXXXXX
 */
function toSubscriberId(phone: string): string {
	let digits = phone.replace(/\D/g, "");

	if (digits.startsWith("8801") && digits.length === 13) {
		digits = "0" + digits.slice(3);
	} else if (digits.startsWith("88") && digits.length === 12) {
		digits = "0" + digits.slice(2);
	} else if (digits.startsWith("0") && digits.length === 11) {
		// already good
	} else if (!digits.startsWith("0") && digits.length === 10) {
		digits = "0" + digits;
	}

	const tenDigits = digits.slice(1);
	return `tel:880${tenDigits}`;
}

/**
 * Base POST helper — injects appName into every request automatically.
 */
async function post(endpoint: string, body: Record<string, unknown>) {
	const res = await fetch(`${BACKEND_URL}${endpoint}`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ appName: APP_NAME, ...body }),
	});

	if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
	return res.json();
}

export const bdAppsApi = {
	/**
	 * Check subscription status (REGISTERED / UNREGISTERED)
	 */
	async checkSubscriptionStatus(userMobile: string): Promise<string> {
		const subscriberId = toSubscriberId(userMobile);
		console.log(`📤 [CHECK SUBSCRIPTION] Checking for: ${subscriberId}`);

		const data = await post("/subscription/status", { subscriberId });
		console.log(`✅ [CHECK SUBSCRIPTION] Response:`, data);

		if (data.statusCode === "E1951") {
			console.log("ℹ️ [CHECK SUBSCRIPTION] E1951 → treating as UNREGISTERED");
			return "UNREGISTERED";
		}

		if (data.statusCode !== "S1000") {
			console.error("❌ [CHECK SUBSCRIPTION] Failed:", data);
			throw new Error(
				data.statusDetail || "Failed to check subscription status",
			);
		}

		return data.subscriptionStatus || "UNREGISTERED";
	},

	/**
	 * Request OTP
	 */
	async requestOtp(userMobile: string): Promise<{
		success: boolean;
		message?: string;
		referenceNo?: string | null;
		statusCode?: string;
		statusDetail?: string;
	}> {
		let digits = userMobile.replace(/\D/g, "");

		if (digits.startsWith("8801") && digits.length === 13)
			digits = "0" + digits.slice(3);
		else if (digits.startsWith("88") && digits.length === 12)
			digits = "0" + digits.slice(2);
		else if (!digits.startsWith("0") && digits.length === 10)
			digits = "0" + digits;

		console.log(`📤 [REQUEST OTP] Sending to: ${digits}`);
		const data = await post("/otp/request", { userMobile: digits });
		console.log(`✅ [REQUEST OTP] Response:`, data);

		if (
			data.statusCode === "E1351" ||
			data.message?.toLowerCase().includes("already registered")
		) {
			console.log("ℹ️ [REQUEST OTP] User already registered on BDApps");
			return {
				success: false,
				message: data.message || "user already registered",
				referenceNo: null,
				statusCode: data.statusCode || "E1351",
			};
		}

		if (data.success && data.referenceNo) {
			return {
				success: true,
				referenceNo: data.referenceNo,
				statusCode: data.statusCode,
				statusDetail: data.statusDetail,
			};
		}

		console.error("❌ [REQUEST OTP] Failed:", data);
		throw new Error(
			data.message || data.statusDetail || "Failed to request OTP",
		);
	},

	/**
	 * Verify OTP
	 */
	async verifyOtp(referenceNo: string, otp: string): Promise<any> {
		console.log(`📤 [VERIFY OTP] ReferenceNo: ${referenceNo} | OTP: ${otp}`);
		const data = await post("/otp/verify", { referenceNo, otp });
		console.log(`✅ [VERIFY OTP] Response:`, data);

		if (data.statusCode !== "S1000") {
			throw new Error(data.statusDetail || data.message || "Invalid OTP");
		}
		return data;
	},

	/**
	 * Unsubscribe user
	 */
	async unsubscribe(userMobile: string): Promise<any> {
		const subscriberId = toSubscriberId(userMobile);
		console.log(`📤 [UNSUBSCRIBE] for: ${subscriberId}`);
		const data = await post("/subscription/unsubscribe", { subscriberId });
		console.log(`✅ [UNSUBSCRIBE] Response:`, data);
		return data;
	},
};

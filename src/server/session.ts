import "@tanstack/react-start/server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import {
	deleteCookie,
	getCookie,
	setCookie,
} from "@tanstack/react-start/server";
import { env } from "./env";

// A stateless session: the cookie holds an expiry and an HMAC over it.
// Rotating SESSION_SECRET signs every device out.
const COOKIE = "session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

function sign(payload: string): string {
	return createHmac("sha256", env().SESSION_SECRET)
		.update(payload)
		.digest("base64url");
}

export function createSession(): void {
	const expires = String(Date.now() + MAX_AGE_SECONDS * 1000);
	setCookie(COOKIE, `${expires}.${sign(expires)}`, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: MAX_AGE_SECONDS,
	});
}

export function hasValidSession(): boolean {
	const [expires, signature] = getCookie(COOKIE)?.split(".") ?? [];
	if (!expires || !signature) return false;

	const expected = Buffer.from(sign(expires));
	const actual = Buffer.from(signature);
	if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
		return false;
	}
	return Number(expires) > Date.now();
}

export function destroySession(): void {
	deleteCookie(COOKIE, { path: "/" });
}

import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { getAuthState, login } from "#/server/auth";

export const Route = createFileRoute("/login")({
	validateSearch: (search: Record<string, unknown>): { redirect?: string } =>
		typeof search.redirect === "string" ? { redirect: search.redirect } : {},
	beforeLoad: async () => {
		const { authenticated } = await getAuthState();
		if (authenticated) throw redirect({ to: "/" });
	},
	component: Login,
});

function Login() {
	const router = useRouter();
	const { redirect: redirectTo } = Route.useSearch();
	const [error, setError] = useState<string>();
	const [pending, setPending] = useState(false);

	async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setPending(true);
		setError(undefined);
		const password = String(new FormData(e.currentTarget).get("password"));
		const result = await login({ data: { password } });
		setPending(false);
		if (!result.ok) {
			setError(result.error);
			return;
		}
		// Only follow same-origin relative redirects.
		const target =
			redirectTo?.startsWith("/") && !redirectTo.startsWith("//")
				? redirectTo
				: "/";
		await router.invalidate();
		await router.navigate({ href: target });
	}

	return (
		<div className="flex min-h-screen items-center justify-center p-4">
			<form onSubmit={onSubmit} className="w-full max-w-xs space-y-4">
				<h1 className="text-2xl font-bold">Apartment Designer</h1>
				<input
					name="password"
					type="password"
					autoComplete="current-password"
					placeholder="Password"
					required
					className="w-full rounded border px-3 py-2"
				/>
				{error && <p className="text-sm text-red-600">{error}</p>}
				<button
					type="submit"
					disabled={pending}
					className="w-full rounded bg-black px-3 py-2 text-white disabled:opacity-50"
				>
					{pending ? "Checking…" : "Log in"}
				</button>
			</form>
		</div>
	);
}

import { createFileRoute, useRouter } from "@tanstack/react-router";
import { logout } from "#/server/auth";

export const Route = createFileRoute("/_authed/")({ component: Home });

function Home() {
	const router = useRouter();
	return (
		<div className="p-8">
			<div className="flex items-center justify-between">
				<h1 className="text-4xl font-bold">Apartment Designer</h1>
				<button
					type="button"
					className="rounded border px-3 py-1 text-sm"
					onClick={async () => {
						await logout();
						await router.invalidate();
					}}
				>
					Log out
				</button>
			</div>
			<p className="mt-4 text-lg">You're in. Floor plans coming soon.</p>
		</div>
	);
}

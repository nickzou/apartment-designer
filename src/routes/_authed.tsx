import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getAuthState } from "#/server/auth";

export const Route = createFileRoute("/_authed")({
	beforeLoad: async ({ location }) => {
		const { authenticated } = await getAuthState();
		if (!authenticated) {
			throw redirect({ to: "/login", search: { redirect: location.href } });
		}
	},
	component: Outlet,
});

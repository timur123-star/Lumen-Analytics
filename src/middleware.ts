import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

/**
 * Keep this list in sync with `src/app/(app)/` and `src/app/robots.ts` —
 * every route group rendered under the authenticated shell should be matched
 * here so the JWT check happens before the (app)/layout redirect.
 */
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/revenue/:path*",
    "/growth/:path*",
    "/customers/:path*",
    "/activity/:path*",
    "/insights/:path*",
    "/billing/:path*",
    "/settings/:path*",
    "/team/:path*",
    "/developers/:path*",
    "/webhooks/:path*",
    "/audit/:path*",
    "/help/:path*",
  ],
};

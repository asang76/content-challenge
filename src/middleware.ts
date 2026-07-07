import { withAuth } from "next-auth/middleware";

// Protects these routes at the edge; individual pages/server actions still
// re-check the session server-side as defense in depth.
export default withAuth({
  pages: {
    signIn: "/api/auth/signin",
  },
});

export const config = {
  matcher: ["/dashboard/:path*", "/history/:path*", "/favorites/:path*", "/challenge/:path*", "/quick/:path*"],
};

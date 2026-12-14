import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe Auth.js settings. The Netlify edge proxy imports this file and
 * must not pull in the database client, so keep providers and the JWT
 * upsert callback in `auth.ts`.
 */
export const authConfig = {
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [],
  callbacks: {
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.isDemo = Boolean(token.isDemo);
      return session;
    },
  },
} satisfies NextAuthConfig;

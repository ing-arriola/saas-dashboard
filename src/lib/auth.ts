import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";

import { seedDatabase } from "@/db/seed";
import { DEMO_USER_EMAIL, DEMO_USER_ID } from "@/db/ids";

import { upsertGithubUser } from "./github-user";

const githubEnabled = Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    ...(githubEnabled ? [GitHub] : []),
    Credentials({
      id: "demo",
      name: "Demo",
      credentials: {
        intent: { label: "Intent", type: "text" },
      },
      authorize: async (credentials) => {
        if (credentials?.intent !== "demo") return null;
        await seedDatabase();
        return {
          id: DEMO_USER_ID,
          name: "Avery Chen",
          email: DEMO_USER_EMAIL,
          image: null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account, profile }) {
      if (account?.provider === "github") {
        const email =
          user?.email ??
          (typeof profile?.email === "string" ? profile.email : undefined) ??
          `${account.providerAccountId}@users.noreply.github.com`;
        const dbUser = await upsertGithubUser({
          githubId: account.providerAccountId,
          email,
          name: user?.name ?? "GitHub user",
          image: user?.image ?? null,
        });
        token.sub = dbUser.id;
        token.email = dbUser.email;
        token.name = dbUser.name;
        token.picture = dbUser.image;
        token.isDemo = false;
      } else if (user) {
        token.sub = user.id;
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
        token.isDemo = true;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.isDemo = Boolean(token.isDemo);
      return session;
    },
  },
});

import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const DEMO_EMAIL = process.env.DEMO_EMAIL ?? "demo@lumenanalytics.io";
const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? "lumen-demo-2026";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials) return null;
        const { email, password } = credentials;
        if (
          email?.toLowerCase().trim() === DEMO_EMAIL.toLowerCase() &&
          password === DEMO_PASSWORD
        ) {
          return {
            id: "user_demo",
            name: "Mira Okafor",
            email: DEMO_EMAIL,
            image: null,
            role: "Founder",
            workspace: "Lumen Studio",
          };
        }
        return null;
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7,
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role ?? "Member";
        token.workspace =
          (user as { workspace?: string }).workspace ?? "Lumen Studio";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = (token.role as string) ?? "Member";
        session.user.workspace =
          (token.workspace as string) ?? "Lumen Studio";
      }
      return session;
    },
  },
};

export const DEMO_CREDENTIALS = {
  email: DEMO_EMAIL,
  password: DEMO_PASSWORD,
};

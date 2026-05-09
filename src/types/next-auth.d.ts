import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      role?: string;
      workspace?: string;
    };
  }
  interface User {
    role?: string;
    workspace?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
    workspace?: string;
  }
}

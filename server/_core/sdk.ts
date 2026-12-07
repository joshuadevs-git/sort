import type { Request } from "express";
import type { User } from "../../drizzle/schema";

const LOCAL_USER: User & { taskUid?: string; isCron?: boolean } = {
  id: 1,
  openId: "local",
  name: "Local User",
  email: null,
  loginMethod: null,
  role: "user",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

export type AuthenticatedUser = typeof LOCAL_USER;

export type SessionPayload = {
  openId: string;
  appId: string;
  name: string;
};

class SDKStub {
  async createSessionToken(): Promise<string> { return ""; }
  async signSession(): Promise<string> { return ""; }
  async verifySession(): Promise<null> { return null; }
  async authenticateRequest(_req: Request): Promise<AuthenticatedUser> { return LOCAL_USER; }
  async exchangeCodeForToken(): Promise<never> { throw new Error("OAuth disabled"); }
  async getUserInfo(): Promise<never> { throw new Error("OAuth disabled"); }
  async getUserInfoWithJwt(): Promise<never> { throw new Error("OAuth disabled"); }
}

export const sdk = new SDKStub();
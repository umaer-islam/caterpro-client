import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins/jwt";
import { dash } from "@better-auth/infra";
import { MongoClient } from "mongodb";

const mongoUri =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/caterpro";

const globalForMongo = globalThis as unknown as {
  __caterproMongoClient?: MongoClient;
};

const client =
  globalForMongo.__caterproMongoClient ??
  new MongoClient(mongoUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__caterproMongoClient = client;
}

const db = client.db();

const rawBaseUrl = (
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  ""
).replace(/\/+$/, "");

const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
const betterAuthSecret = process.env.BETTER_AUTH_SECRET;

if (!betterAuthSecret && process.env.NODE_ENV === "production" && !isBuildPhase) {
  throw new Error("BETTER_AUTH_SECRET must be configured in production");
}

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  secret:
    betterAuthSecret || "caterpro-dev-only-secret-do-not-use-in-production",
  baseURL: rawBaseUrl || undefined,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            prompt: "select_account" as const,
          },
        },
      }
    : {}),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      businessName: {
        type: "string",
        required: false,
        defaultValue: "",
      },
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  trustedOrigins: [
    "http://localhost:3000",
    ...(rawBaseUrl ? [rawBaseUrl] : []),
  ],
  plugins: [
    jwt({
      jwt: {
        issuer: rawBaseUrl || undefined,
        audience: rawBaseUrl || undefined,
        definePayload: ({ user, session }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role ?? "customer",
          sid: session.id,
        }),
      },
    }),
    dash(),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;

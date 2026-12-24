import { dash } from "@better-auth/infra";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins/jwt";
import { MongoClient } from "mongodb";

const mongoUri =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/caterpro";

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

function buildAuth(client: MongoClient) {
  const db = client.db();

  return betterAuth({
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
        disableSettingJwtHeader: true,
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
}

type AuthInstance = ReturnType<typeof buildAuth>;

interface CachedAuthState {
  client: MongoClient;
  connectPromise: Promise<MongoClient>;
  auth: AuthInstance;
}

const globalForAuth = globalThis as unknown as {
  __caterproAuthState?: CachedAuthState;
};

function isClientTopologyClosed(client: MongoClient): boolean {
  const topology = (
    client as unknown as {
      topology?: {
        isClosed?: () => boolean;
        isDestroyed?: () => boolean;
      };
    }
  ).topology;
  if (!topology) return false;
  return Boolean(topology.isClosed?.() || topology.isDestroyed?.());
}

export function resetAuthState() {
  const prev = globalForAuth.__caterproAuthState;
  globalForAuth.__caterproAuthState = undefined;
  if (prev && !isClientTopologyClosed(prev.client)) {
    prev.client.close().catch(() => {});
  }
}

export async function getAuth(): Promise<AuthInstance> {
  let state = globalForAuth.__caterproAuthState;

  if (!state || isClientTopologyClosed(state.client)) {
    const client = new MongoClient(mongoUri, {
      maxPoolSize: 5,
      minPoolSize: 0,
      maxIdleTimeMS: 30000,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      socketTimeoutMS: 15000,
      retryWrites: true,
    });

    const connectPromise = client.connect().catch((err) => {
      if (globalForAuth.__caterproAuthState?.client === client) {
        globalForAuth.__caterproAuthState = undefined;
      }
      client.close().catch(() => {});
      throw err;
    });

    state = {
      client,
      connectPromise,
      auth: buildAuth(client),
    };
    globalForAuth.__caterproAuthState = state;
  }

  await state.connectPromise;

  if (isClientTopologyClosed(state.client)) {
    resetAuthState();
    return getAuth();
  }

  return state.auth;
}

export type Session = AuthInstance["$Infer"]["Session"];

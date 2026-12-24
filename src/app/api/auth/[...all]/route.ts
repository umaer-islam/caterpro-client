import { toNextJsHandler } from "better-auth/next-js";
import { getAuth, resetAuthState } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function dispatch(req: Request, method: "GET" | "POST") {
  // Clone before invoking so we can safely retry once if a warm serverless
  // lambda hits a closed MongoDB topology mid-flight.
  const retryReq = method === "POST" ? req.clone() : req;

  const instance = await getAuth();
  const handler = toNextJsHandler(instance)[method];
  const res = await handler(req);

  if (res.status >= 500) {
    try {
      const fresh = await getAuth();
      if (fresh === instance) {
        // Only reset and retry if the underlying client topology closed.
        resetAuthState();
        const recovered = await getAuth();
        return await toNextJsHandler(recovered)[method](retryReq);
      }
    } catch {
      return res;
    }
  }

  return res;
}

export async function GET(req: Request) {
  return dispatch(req, "GET");
}

export async function POST(req: Request) {
  return dispatch(req, "POST");
}

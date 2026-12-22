import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import { dashClient } from "@better-auth/infra/client";

export const authClient = createAuthClient({
  plugins: [jwtClient(), dashClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

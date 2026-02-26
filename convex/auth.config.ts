import { AuthConfig } from "convex/server";

export default {
  providers: [
    {
      domain: "https://civil-tick-35.clerk.accounts.dev",
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;

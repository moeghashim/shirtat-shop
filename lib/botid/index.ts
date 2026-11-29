import { shopConfig } from "@/lib/config";

export const botIdProtectedRoutes = [
  ...(shopConfig.agent.isEnabled
    ? [
        {
          advancedOptions: { checkLevel: shopConfig.botid.checkLevel },
          method: "*",
          path: "/eve/v1/session",
        },
        {
          advancedOptions: { checkLevel: shopConfig.botid.checkLevel },
          method: "*",
          path: "/eve/v1/session/*",
        },
        // shirtat: voice mints a session token; BotID covers that POST
        {
          advancedOptions: { checkLevel: shopConfig.botid.checkLevel },
          method: "POST",
          path: "/api/agent/voice",
        },
        // end shirtat
      ]
    : []),
  // shirtat: designer sign-in, reset, and applications are public POSTs
  ...["/creators/apply", "/creators/forgot", "/creators/reset", "/creators/signin"].flatMap(
    (path) =>
      (["", "/ar"] as const).map((prefix) => ({
        advancedOptions: { checkLevel: shopConfig.botid.checkLevel },
        method: "POST" as const,
        path: `${prefix}${path}`,
      })),
  ),
  // end shirtat
];

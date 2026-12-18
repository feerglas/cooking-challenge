import intl from "next-intl/plugin";

export default intl("./src/i18n/request.ts")({
  agentRules: false,
  experimental: { agentUpgrade: false },
});

interface IntegrationStatusProps { provider: string; mode: "live" | "demo" | "unconfigured" }
export function IntegrationStatus({ provider, mode }: IntegrationStatusProps) {
  return <span className="border border-white/15 px-2 py-1 font-mono text-xs uppercase">{provider}: {mode}</span>;
}

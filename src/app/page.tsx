import { IntegrationStatus } from "@/components/integration-status/IntegrationStatus";
export default function Home() {
  return <main className="min-h-screen bg-[#090a0c] text-[#f2f0e9]">
    <nav className="mx-auto flex max-w-6xl items-center justify-between border-b border-white/10 px-6 py-5"><strong className="tracking-[0.22em]">KYVRANE</strong><span className="font-mono text-xs text-[#9b9d9f]">PRE-EXECUTION RISK INFRASTRUCTURE</span></nav>
    <section className="mx-auto grid max-w-6xl gap-14 px-6 py-24 md:grid-cols-[1.2fr_.8fr]">
      <div><p className="mb-6 font-mono text-xs uppercase tracking-[0.18em] text-[#ffb84d]">Every trade must prove itself.</p><h1 className="max-w-3xl text-5xl font-semibold leading-[1.02] tracking-[-0.045em] md:text-7xl">The pre-execution firewall for autonomous finance.</h1><p className="mt-8 max-w-2xl text-lg leading-8 text-[#a8aaad]">Kyvrane verifies evidence, execution conditions and deterministic risk policies before an AI-proposed trade can move capital.</p></div>
      <aside className="border border-white/10 bg-[#0f1114] p-6"><div className="mb-8 flex flex-wrap gap-2"><IntegrationStatus provider="SoSoValue" mode="unconfigured"/><IntegrationStatus provider="SoDEX" mode="unconfigured"/></div><p className="font-mono text-xs text-[#777b80]">FOUNDATION STATUS</p><p className="mt-3 text-2xl">Decision engine contract established.</p><div className="mt-8 border-l-2 border-[#cf3e3e] pl-4"><span className="font-mono text-sm text-[#ff6b62]">BLOCK</span><p className="mt-2 text-sm text-[#a8aaad]">No trade proceeds without deterministic policy checks.</p></div></aside>
    </section>
  </main>;
}

import { getProviderStatuses, getServiceStatus } from "@/lib/providers/status";

export const dynamic = "force-dynamic";

export function GET() {
  const providers = getProviderStatuses();
  return Response.json({
    service: "kyvrane",
    status: getServiceStatus(providers),
    policyVersion: "kyvrane-v1",
    providers,
    checkedAt: new Date().toISOString(),
  });
}

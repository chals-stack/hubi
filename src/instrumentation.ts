export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { ensureReady } = await import("./lib/ready");
  await ensureReady();
}

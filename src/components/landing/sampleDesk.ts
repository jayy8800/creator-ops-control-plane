// Fixed, fictional examples for the public demo. Never submit them to the workspace.
const devon = { name: "Devon", handle: "@devon.ugc", rail: "Wise", cents: 25000 };
const cleared = [
  { name: "Ari", handle: "@ari.ugc", rail: "Wise", cents: 74000 },
  { name: "Kai", handle: "@kai.creates", rail: "Dots", cents: 50000 },
];
export const held = { handle: "@maya.creates", cents: 22000 };
export const flagged = { handle: "@kyle.clips", cents: 15000 };
export const sampleClips = [
  { handle: devon.handle, src: "/demo/sample", file: "Hook.mp4" },
  { handle: flagged.handle, src: "/demo/clips/renamed", file: "Renamed.mp4" },
];

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const dollars = (cents: number) => usd.format(cents / 100);

export function sampleBatch(approved: boolean) {
  const ready = approved ? [devon, ...cleared] : cleared;
  return { ready, total: ready.reduce((sum, line) => sum + line.cents, 0) };
}

export function sampleCsv(rail: "Wise" | "Dots", approved: boolean) {
  const header = rail === "Wise"
    ? "name,recipientEmail,paymentReference,amountCurrency,amount,sourceCurrency,targetCurrency"
    : "email,amount,currency,idempotency_key";
  const rows = sampleBatch(approved).ready.filter(line => line.rail === rail).map(line => {
    const email = line.name.toLowerCase() + "@example.test";
    const amount = (line.cents / 100).toFixed(2);
    const reference = "sample-" + line.name;
    return rail === "Wise"
      ? [line.name, email, reference, "target", amount, "USD", "USD"].join(",")
      : [email, amount, "USD", reference].join(",");
  });
  return [header, ...rows, ""].join("\r\n");
}

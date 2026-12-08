export function formatMoney(cents: number, currency = "ZAR") {
  const symbol = currency === "ZAR" ? "R" : `${currency} `;
  return symbol + (cents / 100).toLocaleString("en-US", { maximumFractionDigits: 0 });
}

export function formatDate(value?: string | Date | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Johannesburg",
  });
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
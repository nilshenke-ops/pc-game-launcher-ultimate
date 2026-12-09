// Graphics-driver age hint. The PC only knows which driver is installed and its date – whether a newer one exists is not readable
// (the vendors offer no open query), so this only says how old it is and points to the vendor's own download page.
export interface DriverHint { vendor: string; url: string; months: number }

const VENDORS: { re: RegExp; vendor: string; url: string }[] = [
  { re: /nvidia|geforce|rtx|gtx/i, vendor: "NVIDIA", url: "https://www.nvidia.com/Download/index.aspx" },
  { re: /\bamd\b|radeon/i, vendor: "AMD", url: "https://www.amd.com/en/support/download/drivers.html" },
  { re: /intel|\barc\b|iris|uhd/i, vendor: "Intel", url: "https://www.intel.com/content/www/us/en/download-center/home.html" },
];

/** Windows keeps the driver date as "M-D-YYYY" (also "YYYY-MM-DD" or "DD.MM.YYYY" show up); anything unclear gives null. */
export function parseDriverDate(s: string | null | undefined): Date | null {
  if (!s) return null;
  const v = s.trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v);
  if (m) return valid(+m[1]!, +m[2]!, +m[3]!);
  m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(v);
  if (m) return valid(+m[3]!, +m[2]!, +m[1]!);
  m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/.exec(v);
  if (m) { const a = +m[1]!, b = +m[2]!; return a <= 12 ? valid(+m[3]!, a, b) : b <= 12 ? valid(+m[3]!, b, a) : null; }
  return null;
}
function valid(y: number, mo: number, d: number): Date | null {
  if (y < 2000 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return new Date(Date.UTC(y, mo - 1, d));
}

/** A hint only when the driver is older than `maxMonths` and the vendor is known. */
export function driverHint(name: string, date: string | null | undefined, now = new Date(), maxMonths = 6): DriverHint | null {
  const d = parseDriverDate(date); if (!d) return null;
  const v = VENDORS.find((x) => x.re.test(name)); if (!v) return null;
  const months = Math.floor((now.getTime() - d.getTime()) / (30.44 * 86_400_000));
  return months >= maxMonths ? { vendor: v.vendor, url: v.url, months } : null;
}

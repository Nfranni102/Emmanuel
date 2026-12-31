export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function mediaUrl(id: string | null | undefined) {
  return id ? `/api/media/${id}` : null;
}

/** "a, b , c" -> ["a","b","c"] */
export function splitList(value: string | null | undefined) {
  return (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Une entrée par ligne non vide. */
export function splitLines(value: string | null | undefined) {
  return (value ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** "valeur|libellé" par ligne -> [{ a, b }] */
export function splitPairs(value: string | null | undefined) {
  return splitLines(value).map((line) => {
    const [a, ...rest] = line.split("|");
    return { a: a.trim(), b: rest.join("|").trim() };
  });
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function isSafeUrl(url: string) {
  if (!url) return true;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

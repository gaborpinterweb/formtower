export function normalizeOriginDomain(value: string): string | null {
  const input = value.trim();
  if (!input) {
    return null;
  }

  try {
    const url = input.includes("://") ? new URL(input) : new URL(`https://${input}`);
    return url.hostname.toLowerCase().replace(/\.$/, "");
  } catch {
    return null;
  }
}

export function domainIsAllowed(
  originDomain: string,
  allowedDomains: string[],
): boolean {
  const normalizedOrigin = normalizeOriginDomain(originDomain);
  if (!normalizedOrigin) {
    return false;
  }

  const normalizedAllowed = new Set(
    allowedDomains
      .map((item) => normalizeOriginDomain(item))
      .filter((item): item is string => Boolean(item)),
  );

  return normalizedAllowed.has(normalizedOrigin);
}

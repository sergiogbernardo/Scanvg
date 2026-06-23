// Port string helpers, ported from the original portscan `expand_ports`.

const MAX_PORT = 65535;

/** Expand a port spec like "80,443,3000-4000" into a sorted, deduped list. */
export function expandPorts(spec: string): number[] {
  const out = new Set<number>();
  for (const rawPart of spec.split(',')) {
    const part = rawPart.trim();
    if (!part) continue;
    if (part.includes('-')) {
      const [a, b] = part.split('-', 2).map((n) => Number(n.trim()));
      if (!Number.isInteger(a) || !Number.isInteger(b)) continue;
      const start = Math.min(a, b);
      const end = Math.max(a, b);
      for (let p = start; p <= end; p += 1) {
        if (p >= 1 && p <= MAX_PORT) out.add(p);
      }
    } else {
      const p = Number(part);
      if (Number.isInteger(p) && p >= 1 && p <= MAX_PORT) out.add(p);
    }
  }
  return [...out].sort((a, b) => a - b);
}

/** Count the ports a spec resolves to (0 for nmap meta-specs like --top-ports). */
export function countPorts(spec: string): number {
  if (isMetaSpec(spec)) return 0;
  return expandPorts(spec).length;
}

/** True for specs that are nmap flags rather than literal port lists. */
export function isMetaSpec(spec: string): boolean {
  return spec.trim().startsWith('--');
}

/** Basic, non-authoritative validation for the target field. */
export function isLikelyValidTarget(target: string): boolean {
  const value = target.trim();
  if (!value) return false;
  // Reject spaces; accept hostnames, IPv4 and CIDR. We stay permissive on
  // purpose — this only guards obvious typos, not a full grammar.
  if (/\s/.test(value)) return false;
  return /^[a-zA-Z0-9.:_/-]+$/.test(value);
}

export function matchesSolveAnswer({ answer, decimals, alternate, exact }, value) {
  const expected = Number(answer);
  if (exact || !decimals) return value === expected;
  const scale = 10 ** decimals;
  const rounded = value * scale;
  const slack = Number.EPSILON * Math.max(1, Math.abs(rounded)) * 2;
  return Math.abs(rounded - Math.round(expected * scale)) <= 0.5 + slack ||
    (alternate !== undefined && Math.abs(rounded - Math.round(Number(alternate) * scale)) <= 0.5 + slack);
}

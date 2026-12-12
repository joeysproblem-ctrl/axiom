// Restricted polynomial grammar. Never evaluates JavaScript. Coefficients in increasing degree.
type Poly = number[];
function product(a: Poly, b: Poly) {
  if (a.length + b.length > 14) throw Error("degree");
  const out = Array(a.length + b.length - 1).fill(0) as number[];
  a.forEach((c, i) => b.forEach((d, j) => (out[i + j] += c * d)));
  return out;
}
export function equivalent(source: string, wanted: Poly) {
  if (source.length > 120) return false;
  const tokens = source.toLowerCase().match(/\d+(?:\.\d+)?|\S/g) || [];
  let i = 0;
  const eat = (s: string) => (tokens[i] === s ? !!++i : false);
  function factor(): Poly {
    const sign = eat("-") ? -1 : 1;
    let value: Poly;
    if (eat("(")) {
      value = sum();
      if (!eat(")")) throw Error("parenthesis");
    } else if (eat("x")) value = [0, 1];
    else if (/^\d/.test(tokens[i] || "")) value = [Number(tokens[i++])];
    else throw Error("operand");
    if (eat("^")) {
      const exponent = Number(tokens[i++]);
      if (!Number.isInteger(exponent) || exponent < 1 || exponent > 10)
        throw Error("exponent");
      const base = value;
      for (let j = 1; j < exponent; j++) value = product(value, base);
    }
    return value.map((c) => sign * c);
  }
  function term() {
    let a = factor();
    while (eat("*") || tokens[i] === "x" || tokens[i] === "(")
      a = product(a, factor());
    return a;
  }
  function sum() {
    let a = term();
    while (tokens[i] === "+" || tokens[i] === "-") {
      const sign = tokens[i++] === "+" ? 1 : -1,
        b = term();
      a = Array.from(
        { length: Math.max(a.length, b.length) },
        (_, k) => (a[k] ?? 0) + sign * (b[k] ?? 0),
      );
    }
    return a;
  }
  try {
    const a = sum();
    return (
      i === tokens.length &&
      Array.from(
        { length: Math.max(a.length, wanted.length) },
        (_, k) => Math.abs((a[k] ?? 0) - (wanted[k] ?? 0)) < 1e-8,
      ).every(Boolean)
    );
  } catch {
    return false;
  }
}

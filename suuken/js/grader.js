// Flexible math expression & answer grader for Suken Grade 3

function toHalfWidth(str) {
  return String(str || "")
    .replace(/[！-～]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/　/g, " ")
    .replace(/[−–—ー]/g, "-")
    .replace(/＋/g, "+")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/≦/g, "<=")
    .replace(/≧/g, ">=")
    .replace(/＜/g, "<")
    .replace(/＞/g, ">")
    .replace(/±/g, "±")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/°/g, "")
    .replace(/\s+/g, "");
}

function parseNumberOrFrac(s) {
  const norm = toHalfWidth(s);
  if (!norm) return null;
  if (/^[+-]?\d+(\.\d+)?$/.test(norm)) {
    return Number(norm);
  }
  const m = norm.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (m) {
    const den = Number(m[2]);
    if (den === 0) return null;
    return Number(m[1]) / den;
  }
  return null;
}

// Convert math expression string to JS evaluable expression
function toJsExpr(raw) {
  let s = toHalfWidth(raw);
  // Handle √(expr) or √num
  s = s.replace(/sqrt\(/gi, "Math.sqrt(");
  s = s.replace(/√\(([^)]+)\)/g, "Math.sqrt($1)");
  s = s.replace(/√(\d+)/g, "Math.sqrt($1)");
  s = s.replace(/\^/g, "**");
  // Insert implicit multiplication: 2x -> 2*x, 2( -> 2*(, )x -> )*x, )( -> )*(, x( -> x*(, xy -> x*y, 2Math -> 2*Math, xMath -> x*Math
  s = s.replace(/(\d)([a-zA-Z(])/g, "$1*$2");
  s = s.replace(/([a-zA-Z)])(\d)/g, "$1*$2");
  s = s.replace(/(\))([a-zA-Z(])/g, "$1*$2");
  s = s.replace(/([a-zA-Z])(\()/g, "$1*$2");
  // Split adjacent single-letter variables like xy -> x*y (avoid touching Math.sqrt)
  s = s.replace(/\b([a-zA-Z]{2,})\b/g, (m) => {
    if (m === "Math" || m === "sqrt") return m;
    return m.split("").join("*");
  });
  return s;
}

function evalExpr(exprStr, vars) {
  try {
    const js = toJsExpr(exprStr);
    const fn = new Function(...Object.keys(vars), `"use strict"; return (${js});`);
    const res = fn(...Object.values(vars));
    return typeof res === "number" && Number.isFinite(res) ? res : null;
  } catch {
    return null;
  }
}

function exprEquivalent(userRaw, expectedRaw) {
  const u = toHalfWidth(userRaw);
  const e = toHalfWidth(expectedRaw);
  if (!u) return false;
  if (u === e) return true;

  // Handle ± (plus-minus)
  if (e.includes("±") || u.includes("±")) {
    if (!e.includes("±") || !u.includes("±")) return false;
    const uPlus = u.replace(/±/g, "+");
    const uMinus = u.replace(/±/g, "-");
    const ePlus = e.replace(/±/g, "+");
    const eMinus = e.replace(/±/g, "-");
    return (
      (exprEquivalent(uPlus, ePlus) && exprEquivalent(uMinus, eMinus)) ||
      (exprEquivalent(uPlus, eMinus) && exprEquivalent(uMinus, ePlus))
    );
  }

  // Handle equations like y=36/x or b=2a-c
  if (e.includes("=") || u.includes("=")) {
    const eParts = e.split("=");
    const uParts = u.split("=");
    if (eParts.length !== 2 || uParts.length !== 2) return false;
    if (eParts[0] !== uParts[0]) return false;
    return exprEquivalent(uParts[1], eParts[1]);
  }

  // Evaluate at multiple random-ish test points
  const testPoints = [
    { x: 2.31, y: 1.73, a: 3.17, b: 1.91, c: 2.53, S: 4.11, h: 1.37 },
    { x: -1.43, y: 2.89, a: 2.13, b: -1.67, c: 3.41, S: 5.23, h: 2.71 },
    { x: 3.77, y: -2.11, a: -1.89, b: 2.47, c: -1.53, S: 2.89, h: 3.13 },
  ];

  for (const pt of testPoints) {
    const uv = evalExpr(u, pt);
    const ev = evalExpr(e, pt);
    if (uv === null || ev === null) return false;
    if (Math.abs(uv - ev) > 1e-6) return false;
  }
  return true;
}

export function gradeQuestion(q, userRaw) {
  const raw = (userRaw ?? "").trim();
  if (!raw) return false;

  switch (q.answerType) {
    case "choice-single":
      return toHalfWidth(raw) === toHalfWidth(q.answer);

    case "choice-multi": {
      const uSet = new Set(raw.split(",").map((s) => toHalfWidth(s)).filter(Boolean));
      const eSet = new Set(q.answer.split(",").map((s) => toHalfWidth(s)).filter(Boolean));
      if (uSet.size !== eSet.size) return false;
      for (const item of eSet) if (!uSet.has(item)) return false;
      return true;
    }

    case "number":
    case "fraction": {
      const uv = parseNumberOrFrac(raw);
      const ev = parseNumberOrFrac(q.answer);
      if (uv !== null && ev !== null) {
        return Math.abs(uv - ev) < 1e-6;
      }
      return exprEquivalent(raw, q.answer);
    }

    case "equation-x": {
      let cleaned = toHalfWidth(raw).replace(/^x=/i, "");
      const uv = parseNumberOrFrac(cleaned);
      const ev = parseNumberOrFrac(q.answer);
      return uv !== null && ev !== null && Math.abs(uv - ev) < 1e-6;
    }

    case "pair-xy":
    case "pair-coord": {
      const cleaned = toHalfWidth(raw)
        .replace(/^\(/, "")
        .replace(/\)$/, "")
        .replace(/x=/gi, "")
        .replace(/y=/gi, "");
      const uParts = cleaned.split(/[,、]/).map(parseNumberOrFrac);
      const eParts = q.answer.split(",").map(parseNumberOrFrac);
      if (uParts.length !== 2 || eParts.length !== 2) return false;
      if (uParts.some((v) => v === null) || eParts.some((v) => v === null)) return false;
      return Math.abs(uParts[0] - eParts[0]) < 1e-6 && Math.abs(uParts[1] - eParts[1]) < 1e-6;
    }

    case "ineq-y": {
      return toHalfWidth(raw) === toHalfWidth(q.answer);
    }

    case "expr": {
      // For factoring problems (Q15, Q16), require parentheses so unfactored input isn't accepted
      if (q.category && q.category.includes("因数分解") && !toHalfWidth(raw).includes("(")) {
        return false;
      }
      return exprEquivalent(raw, q.answer);
    }

    default:
      return toHalfWidth(raw) === toHalfWidth(q.answer);
  }
}

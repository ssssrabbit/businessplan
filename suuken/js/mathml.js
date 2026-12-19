// Native MathML builder helpers
const MATH_NS = "http://www.w3.org/1998/Math/MathML";

export function el(tag, attrs = {}, children = []) {
  const node = document.createElementNS(MATH_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, v);
  }
  for (const child of children) {
    if (typeof child === "string" || typeof child === "number") {
      node.appendChild(document.createTextNode(String(child)));
    } else if (child) {
      node.appendChild(child.parentNode ? child.cloneNode(true) : child);
    }
  }
  return node;
}

export function math(children, display = "inline") {
  const attrs = { xmlns: MATH_NS };
  if (display === "block") attrs.display = "block";
  return el("math", attrs, Array.isArray(children) ? children : [children]);
}

export function mrow(children) {
  return el("mrow", {}, children);
}

export function mn(val) {
  return el("mn", {}, [String(val)]);
}

export function mi(val) {
  return el("mi", {}, [String(val)]);
}

export function mo(val, attrs = {}) {
  return el("mo", attrs, [String(val)]);
}

export function mtext(val) {
  return el("mtext", {}, [String(val)]);
}

export function mfrac(num, den) {
  return el("mfrac", {}, [
    Array.isArray(num) ? mrow(num) : num,
    Array.isArray(den) ? mrow(den) : den,
  ]);
}

export function msqrt(inner) {
  return el("msqrt", {}, [Array.isArray(inner) ? mrow(inner) : inner]);
}

export function msup(base, exp) {
  return el("msup", {}, [
    Array.isArray(base) ? mrow(base) : base,
    Array.isArray(exp) ? mrow(exp) : exp,
  ]);
}

export function msub(base, sub) {
  return el("msub", {}, [
    Array.isArray(base) ? mrow(base) : base,
    Array.isArray(sub) ? mrow(sub) : sub,
  ]);
}

export function paren(inner) {
  const nodes = Array.isArray(inner) ? inner : [inner];
  return mrow([mo("("), ...nodes, mo(")")]);
}

// System of equations with left curly brace
export function systemOfEquations(rows) {
  const mtrs = rows.map((rowNodes) =>
    el("mtr", {}, [el("mtd", { columnalign: "left" }, Array.isArray(rowNodes) ? rowNodes : [rowNodes])])
  );
  return mrow([
    mo("{", { fence: "true", stretchy: "true", symmetric: "true" }),
    el("mtable", { rowspacing: "0.35em" }, mtrs),
  ]);
}

// Format signed integer as MathML nodes (with optional parens if negative)
export function signedNum(n, parensIfNegative = false) {
  if (n < 0) {
    const inner = [mo("−"), mn(Math.abs(n))];
    return parensIfNegative ? paren(inner) : mrow(inner);
  }
  return mn(n);
}

// Helper to build an html fragment containing text + inline MathML nodes
// Usage: richText(["関数 ", math([...]), " について"])
export function richText(parts) {
  const frag = document.createDocumentFragment();
  for (const p of parts) {
    if (typeof p === "string" || typeof p === "number") {
      frag.appendChild(document.createTextNode(String(p)));
    } else if (p instanceof Node) {
      frag.appendChild(p.parentNode ? p.cloneNode(true) : p);
    }
  }
  return frag;
}

// Format a linear/polynomial term list: [{ coeff, vars: [{name, exp}] }]
// Returns array of MathML nodes
export function polyNodes(terms) {
  const nodes = [];
  let first = true;
  for (const t of terms) {
    const c = t.coeff;
    if (c === 0) continue;
    const vars = t.vars || [];
    const hasVars = vars.length > 0;

    if (!first) {
      nodes.push(mo(c > 0 ? "+" : "−"));
    } else if (c < 0) {
      nodes.push(mo("−"));
    }

    const absC = Math.abs(c);
    if (!hasVars || absC !== 1) {
      nodes.push(mn(absC));
    }
    for (const v of vars) {
      if (v.exp === 1) {
        nodes.push(mi(v.name));
      } else {
        nodes.push(msup(mi(v.name), mn(v.exp)));
      }
    }
    first = false;
  }
  if (first) {
    nodes.push(mn(0));
  }
  return nodes;
}

// Format a reduced fraction or integer as MathML nodes
export function fracNodes(num, den = 1) {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  if (den === 1) {
    return num < 0 ? [mo("−"), mn(Math.abs(num))] : [mn(num)];
  }
  const nodes = [];
  if (num < 0) nodes.push(mo("−"));
  nodes.push(mfrac(mn(Math.abs(num)), mn(den)));
  return nodes;
}

// Format a coefficient * sqrt(rad) + const? No, simple a*sqrt(rad)
export function sqrtTermNodes(coeff, rad, showPlus = false) {
  const nodes = [];
  if (coeff === 0) return [mn(0)];
  if (coeff < 0) {
    nodes.push(mo("−"));
  } else if (showPlus) {
    nodes.push(mo("+"));
  }
  const absC = Math.abs(coeff);
  if (rad === 1) {
    nodes.push(mn(absC));
  } else {
    if (absC !== 1) nodes.push(mn(absC));
    nodes.push(msqrt(mn(rad)));
  }
  return nodes;
}

// Convert simple user text input (e.g. "3/4", "2√3", "x=2, y=-1", "-5x^2y") into MathML for live preview
export function parsePreviewToMathML(input) {
  const raw = input.trim();
  if (!raw) return null;
  try {
    // Handle comma-separated equations or values
    const parts = raw.split(/[,、]/).map((s) => s.trim()).filter(Boolean);
    const out = [];
    parts.forEach((part, idx) => {
      if (idx > 0) out.push(mo(","));
      out.push(...exprToNodes(part));
    });
    return math(out);
  } catch {
    return math([mtext(raw)]);
  }
}

function exprToNodes(s) {
  // Replace common ASCII shortcuts
  let str = s
    .replace(/sqrt\(([^)]+)\)/gi, "√($1)")
    .replace(/±/g, "±")
    .replace(/\+-/g, "±")
    .replace(/<=/g, "≦")
    .replace(/>=/g, "≧")
    .replace(/\*/g, "×");

  // Tokenize very simply for preview
  const tokens = [];
  let i = 0;
  while (i < str.length) {
    const ch = str[i];
    if (ch === " ") {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let num = "";
      while (i < str.length && /[0-9.]/.test(str[i])) num += str[i++];
      tokens.push({ type: "num", val: num });
    } else if (/[a-zA-Z]/.test(ch)) {
      tokens.push({ type: "id", val: ch });
      i++;
    } else if (ch === "√") {
      i++;
      if (str[i] === "(") {
        let depth = 1, inner = "";
        i++;
        while (i < str.length && depth > 0) {
          if (str[i] === "(") depth++;
          else if (str[i] === ")") depth--;
          if (depth > 0) inner += str[i];
          i++;
        }
        tokens.push({ type: "sqrt", val: inner });
      } else {
        let inner = "";
        while (i < str.length && /[0-9a-zA-Z]/.test(str[i])) inner += str[i++];
        tokens.push({ type: "sqrt", val: inner || "?" });
      }
    } else {
      tokens.push({ type: "op", val: ch });
      i++;
    }
  }

  // Convert ^ and /
  const nodes = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const t = tokens[idx];
    const next = tokens[idx + 1];

    const toNode = (tok) => {
      if (tok.type === "num") return mn(tok.val);
      if (tok.type === "id") return mi(tok.val);
      if (tok.type === "sqrt") return msqrt(exprToNodes(tok.val));
      return mo(tok.val === "-" ? "−" : tok.val);
    };

    if (next && next.type === "op" && next.val === "^" && tokens[idx + 2]) {
      const expTok = tokens[idx + 2];
      nodes.push(msup(toNode(t), toNode(expTok)));
      idx += 2;
    } else if (next && next.type === "op" && next.val === "/" && tokens[idx + 2]) {
      // Check if previous was msup or simple
      const denTok = tokens[idx + 2];
      let denNode = toNode(denTok);
      if (tokens[idx + 3]?.val === "^" && tokens[idx + 4]) {
        denNode = msup(denNode, toNode(tokens[idx + 4]));
        idx += 2;
      }
      nodes.push(mfrac(toNode(t), denNode));
      idx += 2;
    } else {
      nodes.push(toNode(t));
    }
  }
  return nodes;
}

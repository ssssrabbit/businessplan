import {
  math, mrow, mn, mi, mo, mfrac, msqrt, msup, paren, systemOfEquations,
  signedNum, richText, polyNodes, fracNodes, sqrtTermNodes
} from "../mathml.js";
import {
  drawParallelLinesDiagram, drawCircleAngleDiagram
} from "../svg.js";
import {
  randInt, randNonZero, pick, gcd, lcm, reduceFrac, fracStr, sqrtStr, polyXStr, linearXYStr
} from "../math_utils.js";

function signedTermNode(val) {
  return val < 0 ? paren([mo("−"), mn(Math.abs(val))]) : mn(val);
}

// Q1: 正負の数の加減  a - (-b) + (-c) など
function genQ1() {
  const a = randInt(3, 15);
  const b = randNonZero(-12, 12);
  const c = randNonZero(-12, 12);
  const op1 = pick(["+", "-"]);
  const op2 = pick(["+", "-"]);
  const ans = (op1 === "+" ? a + b : a - b) + (op2 === "+" ? c : -c);

  const promptMath = math([
    mn(a), mo(op1 === "+" ? "+" : "−"), signedTermNode(b),
    mo(op2 === "+" ? "+" : "−"), signedTermNode(c)
  ]);

  const step1 = (op1 === "+" ? a + b : a - b);
  const explanation = richText([
    "かっこを外して左から順に計算します。",
    math([
      mn(a),
      mo(op1 === "+" ? (b >= 0 ? "+" : "−") : (b >= 0 ? "−" : "+")), mn(Math.abs(b)),
      mo(op2 === "+" ? (c >= 0 ? "+" : "−") : (c >= 0 ? "−" : "+")), mn(Math.abs(c)),
      mo("="), mn(step1), mo(op2 === "+" ? (c >= 0 ? "+" : "−") : (c >= 0 ? "−" : "+")), mn(Math.abs(c)),
      mo("="), ...fracNodes(ans, 1)
    ])
  ]);

  return {
    num: 1, section: 1, category: "正負の数の計算",
    prompt: promptMath,
    answer: String(ans),
    answerMath: math(fracNodes(ans, 1)),
    answerType: "number",
    placeholder: "例: 6",
    explanation
  };
}

// Q2: 正負の数の四則混合  a - b ÷ (-c)
function genQ2() {
  const c = randNonZero(-8, 8);
  const q = randNonZero(-7, 7);
  const b = Math.abs(c * q);
  const a = randInt(10, 35);
  const isSub = pick([true, false]);
  const divRes = isSub ? -(b / c) : (b / c);
  const ans = a + divRes;

  const promptMath = math([
    mn(a), mo(isSub ? "−" : "+"), mn(b), mo("÷"), signedTermNode(c)
  ]);

  const quot = b / c;
  const explanation = richText([
    "わり算を先に計算します。",
    math([
      mn(a), mo(isSub ? "−" : "+"), signedTermNode(quot),
      mo("="), ...fracNodes(ans, 1)
    ])
  ]);

  return {
    num: 2, section: 1, category: "正負の数の四則",
    prompt: promptMath,
    answer: String(ans),
    answerMath: math(fracNodes(ans, 1)),
    answerType: "number",
    placeholder: "例: 28",
    explanation
  };
}

// Q3: 累乗を含む計算  a^3 + (-b)^2  or  (-a)^2 - b^3
function genQ3() {
  const a = randInt(2, 4);
  const b = randInt(2, 6);
  const e1 = pick([2, 3]);
  const e2 = 2;
  const v1 = Math.pow(a, e1);
  const v2 = Math.pow(-b, e2);
  const isAdd = pick([true, false]);
  const ans = isAdd ? v1 + v2 : v1 - v2;

  const promptMath = math([
    msup(mn(a), mn(e1)),
    mo(isAdd ? "+" : "−"),
    msup(paren([mo("−"), mn(b)]), mn(e2))
  ]);

  const explanation = richText([
    "累乗を先に計算します。",
    math([
      msup(mn(a), mn(e1)), mo("="), mn(v1), mo(","),
      msup(paren([mo("−"), mn(b)]), mn(e2)), mo("="), mn(v2),
      mo("より、"), mn(v1), mo(isAdd ? "+" : "−"), mn(v2), mo("="), ...fracNodes(ans, 1)
    ])
  ]);

  return {
    num: 3, section: 1, category: "累乗の計算",
    prompt: promptMath,
    answer: String(ans),
    answerMath: math(fracNodes(ans, 1)),
    answerType: "number",
    placeholder: "例: 17",
    explanation
  };
}

// Q4: 分数の乗除
function genQ4() {
  const dens = [4, 5, 6, 7, 8, 9, 12];
  const d1 = pick([12, 15, 18, 24, 36]);
  const n1 = randInt(5, d1 - 1);
  const [rn1, rd1] = reduceFrac(n1, d1);

  const d2 = pick(dens);
  const n2 = randInt(2, d2 - 1);
  const [rn2, rd2] = reduceFrac(n2, d2);

  const d3 = pick(dens);
  const n3 = randInt(2, d3 - 1);
  const [rn3, rd3] = reduceFrac(n3, d3);

  // (rn1/rd1) ÷ (-rn2/rd2) × (rn3/rd3)
  const rawNum = -rn1 * rd2 * rn3;
  const rawDen = rd1 * rn2 * rd3;
  const [ansN, ansD] = reduceFrac(rawNum, rawDen);

  const promptMath = math([
    mfrac(mn(rn1), mn(rd1)),
    mo("÷"),
    paren([mo("−"), mfrac(mn(rn2), mn(rd2))]),
    mo("×"),
    mfrac(mn(rn3), mn(rd3))
  ]);

  const explanation = richText([
    "わり算を逆数のかけ算に直して約分します。",
    math([
      mo("−"), mfrac(mn(rn1), mn(rd1)), mo("×"), mfrac(mn(rd2), mn(rn2)), mo("×"), mfrac(mn(rn3), mn(rd3)),
      mo("="), ...fracNodes(ansN, ansD)
    ])
  ]);

  return {
    num: 4, section: 1, category: "分数の乗除",
    prompt: promptMath,
    answer: fracStr(ansN, ansD),
    answerMath: math(fracNodes(ansN, ansD)),
    answerType: "fraction",
    placeholder: "例: -5/2",
    explanation
  };
}

// Q5: 平方根の加減  √(a^2 p) - √(b^2 p) + √(c^2 p)
function genQ5() {
  const p = pick([2, 3, 5, 6, 7]);
  const a = randInt(3, 6);
  let b = randInt(2, 5);
  while (b === a) b = randInt(2, 5);
  const c = randInt(2, 4);

  const op1 = pick(["+", "-"]);
  const op2 = pick(["+", "-"]);
  const coeff = a + (op1 === "+" ? b : -b) + (op2 === "+" ? c : -c);

  const promptMath = math([
    msqrt(mn(a * a * p)),
    mo(op1 === "+" ? "+" : "−"),
    msqrt(mn(b * b * p)),
    mo(op2 === "+" ? "+" : "−"),
    msqrt(mn(c * c * p))
  ]);

  const explanation = richText([
    "根号の中を簡単にしてまとめます。",
    math([
      ...sqrtTermNodes(a, p),
      ...sqrtTermNodes(op1 === "+" ? b : -b, p, true),
      ...sqrtTermNodes(op2 === "+" ? c : -c, p, true),
      mo("="), ...sqrtTermNodes(coeff, p)
    ])
  ]);

  return {
    num: 5, section: 1, category: "平方根の加減",
    prompt: promptMath,
    answer: sqrtStr(coeff, p),
    answerMath: math(sqrtTermNodes(coeff, p)),
    answerType: "expr",
    placeholder: "例: 4√5",
    explanation
  };
}

// Q6: 平方根の乗法公式と有理化  (√p + a)^2 - (p*b)/√p
function genQ6() {
  const p = pick([2, 3, 5]);
  const a = randInt(2, 5);
  const sign = pick([1, -1]);
  const b = randInt(2, 7);
  // (√p + sign*a)^2 - (p*b)/√p = p + 2*sign*a*√p + a^2 - b√p
  const constPart = p + a * a;
  const sqrtCoeff = 2 * sign * a - b;
  const numTop = p * b;

  const promptMath = math([
    msup(paren([msqrt(mn(p)), mo(sign > 0 ? "+" : "−"), mn(a)]), mn(2)),
    mo("−"),
    mfrac(mn(numTop), msqrt(mn(p)))
  ]);

  const ansNodes = [mn(constPart)];
  if (sqrtCoeff !== 0) {
    ansNodes.push(...sqrtTermNodes(sqrtCoeff, p, true));
  }
  const ansStr = sqrtCoeff === 0
    ? String(constPart)
    : `${constPart}${sqrtCoeff > 0 ? "+" : ""}${sqrtStr(sqrtCoeff, p)}`;

  const explanation = richText([
    "展開公式と分母の有理化を使います。",
    math([
      mn(p), mo(sign > 0 ? "+" : "−"), ...sqrtTermNodes(2 * a, p), mo("+"), mn(a * a),
      mo("−"), ...sqrtTermNodes(b, p),
      mo("="), ...ansNodes
    ])
  ]);

  return {
    num: 6, section: 1, category: "平方根の計算と有理化",
    prompt: promptMath,
    answer: ansStr,
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: 19",
    explanation
  };
}

// Q7: 1次式の加法・減法  a(bx + c) ± d(ex + f)
function genQ7() {
  const a = randInt(2, 5);
  const b = randInt(2, 5);
  const c = randNonZero(-6, 6);
  const d = randInt(2, 5);
  const e = randInt(2, 5);
  const f = randNonZero(-7, 7);
  const isAdd = pick([true, false]);

  const rx = a * b + (isAdd ? d * e : -d * e);
  const rc = a * c + (isAdd ? d * f : -d * f);

  const promptMath = math([
    mn(a), paren(polyNodes([{ coeff: b, vars: [{ name: "x", exp: 1 }] }, { coeff: c }])),
    mo(isAdd ? "+" : "−"),
    mn(d), paren(polyNodes([{ coeff: e, vars: [{ name: "x", exp: 1 }] }, { coeff: f }]))
  ]);

  const ansNodes = polyNodes([{ coeff: rx, vars: [{ name: "x", exp: 1 }] }, { coeff: rc }]);
  const explanation = richText([
    "分配法則でかっこを外し、同類項をまとめます。",
    math([
      ...polyNodes([{ coeff: a * b, vars: [{ name: "x", exp: 1 }] }, { coeff: a * c }]),
      mo(isAdd ? (d * e >= 0 ? "+" : "−") : (d * e >= 0 ? "−" : "+")),
      ...polyNodes([{ coeff: Math.abs(d * e), vars: [{ name: "x", exp: 1 }] }]),
      mo(isAdd ? (d * f >= 0 ? "+" : "−") : (d * f >= 0 ? "−" : "+")),
      mn(Math.abs(d * f)),
      mo("="), ...ansNodes
    ])
  ]);

  return {
    num: 7, section: 1, category: "1次式の計算",
    prompt: promptMath,
    answer: linearXYStr(rx, 0, rc),
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: 17x-13",
    explanation
  };
}

// Q8: 小数を含む1次式の計算  0.a(bx + c) - 0.d(ex + f) -> integer coefficients!
function genQ8() {
  const pair = pick([
    { k1: 0.5, b: 6, c: -1, k2: 0.8, e: 3, f: -4 },
    { k1: 0.5, b: 4, c: 2, k2: 0.4, e: 5, f: -10 },
    { k1: 0.2, b: 10, c: -5, k2: 0.5, e: 2, f: -6 },
    { k1: 0.4, b: 5, c: 10, k2: 0.5, e: 2, f: -4 },
    { k1: 0.6, b: 5, c: -5, k2: 0.2, e: 10, f: -15 }
  ]);
  const { k1, b, c, k2, e, f } = pair;
  const rx = Math.round((k1 * b - k2 * e) * 10) / 10;
  const rc = Math.round((k1 * c - k2 * f) * 10) / 10;

  const fmtCoeff = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
  const rxStr = Number.isInteger(rx) ? linearXYStr(rx, 0, rc) : `${rx}x${rc >= 0 ? "+" : ""}${rc}`;

  const promptMath = math([
    mn(k1), paren(polyNodes([{ coeff: b, vars: [{ name: "x", exp: 1 }] }, { coeff: c }])),
    mo("−"),
    mn(k2), paren(polyNodes([{ coeff: e, vars: [{ name: "x", exp: 1 }] }, { coeff: f }]))
  ]);

  const ansNodes = [];
  if (rx !== 0) {
    if (rx < 0) ansNodes.push(mo("−"));
    if (Math.abs(rx) !== 1) ansNodes.push(mn(fmtCoeff(Math.abs(rx))));
    ansNodes.push(mi("x"));
  }
  if (rc !== 0 || rx === 0) {
    if (rc > 0 && rx !== 0) ansNodes.push(mo("+"));
    if (rc < 0) ansNodes.push(mo("−"));
    ansNodes.push(mn(fmtCoeff(Math.abs(rc))));
  }

  const explanation = richText([
    "小数をかけてかっこを外します。",
    math([mo("="), ...ansNodes])
  ]);

  return {
    num: 8, section: 1, category: "小数の1次式",
    prompt: promptMath,
    answer: rxStr,
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: 0.6x+2.7",
    explanation
  };
}

// Q9: 2文字の1次式  a(bx + cy) - d(ex + fy)
function genQ9() {
  const a = randInt(2, 7);
  const b = randInt(2, 5);
  const c = randNonZero(-6, 6);
  const d = randInt(2, 5);
  const e = randInt(2, 9);
  const f = randNonZero(-5, 5);

  const rx = a * b - d * e;
  const ry = a * c - d * f;

  const promptMath = math([
    mn(a), paren(polyNodes([
      { coeff: b, vars: [{ name: "x", exp: 1 }] },
      { coeff: c, vars: [{ name: "y", exp: 1 }] }
    ])),
    mo("−"),
    mn(d), paren(polyNodes([
      { coeff: e, vars: [{ name: "x", exp: 1 }] },
      { coeff: f, vars: [{ name: "y", exp: 1 }] }
    ]))
  ]);

  const ansNodes = polyNodes([
    { coeff: rx, vars: [{ name: "x", exp: 1 }] },
    { coeff: ry, vars: [{ name: "y", exp: 1 }] }
  ]);

  const explanation = richText([
    "分配法則でかっこを外し、xとyの同類項をそれぞれまとめます。",
    math([mo("="), ...ansNodes])
  ]);

  return {
    num: 9, section: 1, category: "2文字の1次式",
    prompt: promptMath,
    answer: linearXYStr(rx, ry),
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: 10x-37y",
    explanation
  };
}

// Q10: 分数形の1次式の減法  (ax + by)/d1 - (cx + ey)/d2
function genQ10() {
  const pairs = [[6, 9], [8, 12], [4, 6], [6, 8], [9, 12]];
  const [d1, d2] = pick(pairs);
  const L = lcm(d1, d2);
  const m1 = L / d1;
  const m2 = L / d2;

  const a = randInt(1, 5);
  const b = randNonZero(-7, 7);
  const c = randInt(1, 5);
  const e = randNonZero(-7, 7);

  const rx = m1 * a - m2 * c;
  const ry = m1 * b - m2 * e;
  const g = gcd(gcd(Math.abs(rx), Math.abs(ry)), L);
  const finalDen = L / g;
  const fx = rx / g;
  const fy = ry / g;

  const promptMath = math([
    mfrac(
      polyNodes([{ coeff: a, vars: [{ name: "x", exp: 1 }] }, { coeff: b, vars: [{ name: "y", exp: 1 }] }]),
      mn(d1)
    ),
    mo("−"),
    mfrac(
      polyNodes([{ coeff: c, vars: [{ name: "x", exp: 1 }] }, { coeff: e, vars: [{ name: "y", exp: 1 }] }]),
      mn(d2)
    )
  ]);

  const numNodes = polyNodes([
    { coeff: fx, vars: [{ name: "x", exp: 1 }] },
    { coeff: fy, vars: [{ name: "y", exp: 1 }] }
  ]);
  const ansNodes = finalDen === 1 ? numNodes : [mfrac(numNodes, mn(finalDen))];
  const ansStr = finalDen === 1 ? linearXYStr(fx, fy) : `(${linearXYStr(fx, fy)})/${finalDen}`;

  const explanation = richText([
    `分母の最小公倍数 ${L} で通分して計算します。`,
    math([mo("="), ...ansNodes])
  ]);

  return {
    num: 10, section: 1, category: "分数形の文字式",
    prompt: promptMath,
    answer: ansStr,
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: (5x-4y)/24",
    explanation
  };
}

// Q11: 単項式の乗法  (-a x^2 y) * (b x^2 y^2)
function genQ11() {
  const a = randNonZero(-9, 9);
  const b = randNonZero(-9, 9);
  const ex1 = randInt(1, 3), ey1 = randInt(1, 2);
  const ex2 = randInt(1, 3), ey2 = randInt(1, 3);

  const coeff = a * b;
  const ex = ex1 + ex2;
  const ey = ey1 + ey2;

  const term1 = polyNodes([{ coeff: a, vars: [{ name: "x", exp: ex1 }, { name: "y", exp: ey1 }] }]);
  const term2 = polyNodes([{ coeff: b, vars: [{ name: "x", exp: ex2 }, { name: "y", exp: ey2 }] }]);

  const promptMath = math([
    ...(a < 0 ? [paren(term1)] : term1),
    mo("×"),
    ...(b < 0 ? [paren(term2)] : term2)
  ]);

  const ansNodes = polyNodes([{ coeff, vars: [{ name: "x", exp: ex }, { name: "y", exp: ey }] }]);
  const ansStr = `${coeff === 1 ? "" : coeff === -1 ? "-" : coeff}${ex === 1 ? "x" : `x^${ex}`}${ey === 1 ? "y" : `y^${ey}`}`;

  const explanation = richText([
    "係数どうし、同じ文字どうしをかけ合わせます。",
    math([mo("="), ...ansNodes])
  ]);

  return {
    num: 11, section: 1, category: "単項式の乗法",
    prompt: promptMath,
    answer: ansStr,
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: -45x^4y^3",
    explanation
  };
}

// Q12: 分数を含む単項式の乗除
function genQ12() {
  const n1 = pick([6, 8, 10, 13, 15]);
  const d1 = pick([3, 5, 7]);
  const [rn1, rd1] = reduceFrac(n1, d1);

  const n2 = pick([2, 4, 5, 6]);
  const d2 = d1;
  const [rn2, rd2] = reduceFrac(n2, d2);

  const n3 = pick([2, 3, 4]);
  const d3 = rn1;
  const [rn3, rd3] = reduceFrac(n3, d3);

  // (rn1/rd1) x^3 y^2 ÷ (-rn2/rd2 x^2 y) × (-rn3/rd3 x y^2)
  const [cN, cD] = reduceFrac(rn1 * rd2 * rn3, rd1 * rn2 * rd3);
  const ex = 3 - 2 + 1; // 2
  const ey = 2 - 1 + 2; // 3

  const promptMath = math([
    mfrac(mn(rn1), mn(rd1)), msup(mi("x"), mn(3)), msup(mi("y"), mn(2)),
    mo("÷"),
    paren([mo("−"), mfrac(mn(rn2), mn(rd2)), msup(mi("x"), mn(2)), mi("y")]),
    mo("×"),
    paren([mo("−"), mfrac(mn(rn3), mn(rd3)), mi("x"), msup(mi("y"), mn(2))])
  ]);

  const ansNodes = [...fracNodes(cN, cD), msup(mi("x"), mn(ex)), msup(mi("y"), mn(ey))];
  const ansStr = `${cD === 1 ? (cN === 1 ? "" : cN) : `${cN}/${cD}`}x^${ex}y^${ey}`;

  const explanation = richText([
    "わり算を逆数のかけ算に直して、係数と文字をそれぞれ整理します。",
    math([mo("="), ...ansNodes])
  ]);

  return {
    num: 12, section: 1, category: "単項式の乗除",
    prompt: promptMath,
    answer: ansStr,
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: 13/2 x^2y^3",
    explanation
  };
}

// Q13: 多項式の展開 (ax + b)(cx + d)
function genQ13() {
  const a = randInt(2, 4);
  const b = randNonZero(-6, 6);
  const c = randInt(1, 3);
  const d = randNonZero(-7, 7);

  const r2 = a * c;
  const r1 = a * d + b * c;
  const r0 = b * d;

  const promptMath = math([
    paren(polyNodes([{ coeff: a, vars: [{ name: "x", exp: 1 }] }, { coeff: b }])),
    paren(polyNodes([{ coeff: c, vars: [{ name: "x", exp: 1 }] }, { coeff: d }]))
  ]);

  const ansNodes = polyNodes([
    { coeff: r2, vars: [{ name: "x", exp: 2 }] },
    { coeff: r1, vars: [{ name: "x", exp: 1 }] },
    { coeff: r0 }
  ]);

  return {
    num: 13, section: 2, category: "式の展開",
    prompt: promptMath,
    answer: polyXStr(r2, r1, r0),
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: 2x^2+11x-6",
    explanation: richText(["分配法則で展開して整理します。", math([mo("="), ...ansNodes])])
  };
}

// Q14: 乗法公式を組み合わせた展開 (x - a)^2 - (x + b)(x - b)
function genQ14() {
  const a = randNonZero(-7, 7);
  const b = randInt(2, 8);
  // (x + a)^2 - (x + b)(x - b) = x^2 + 2ax + a^2 - (x^2 - b^2) = 2ax + (a^2 + b^2)
  const r1 = 2 * a;
  const r0 = a * a + b * b;

  const promptMath = math([
    msup(paren(polyNodes([{ coeff: 1, vars: [{ name: "x", exp: 1 }] }, { coeff: a }])), mn(2)),
    mo("−"),
    paren(polyNodes([{ coeff: 1, vars: [{ name: "x", exp: 1 }] }, { coeff: b }])),
    paren(polyNodes([{ coeff: 1, vars: [{ name: "x", exp: 1 }] }, { coeff: -b }]))
  ]);

  const ansNodes = polyNodes([
    { coeff: r1, vars: [{ name: "x", exp: 1 }] },
    { coeff: r0 }
  ]);

  return {
    num: 14, section: 2, category: "乗法公式と整理",
    prompt: promptMath,
    answer: polyXStr(0, r1, r0),
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: -6x+25",
    explanation: richText([
      "それぞれの乗法公式で展開し、同類項をまとめます。",
      math([
        ...polyNodes([{ coeff: 1, vars: [{ name: "x", exp: 2 }] }, { coeff: 2 * a, vars: [{ name: "x", exp: 1 }] }, { coeff: a * a }]),
        mo("−"), paren(polyNodes([{ coeff: 1, vars: [{ name: "x", exp: 2 }] }, { coeff: -b * b }])),
        mo("="), ...ansNodes
      ])
    ])
  };
}

// Q15: 因数分解 x^2 + bx + c = (x + p)(x + q)
function genQ15() {
  let p = randNonZero(-9, 9);
  let q = randNonZero(-9, 9);
  while (p + q === 0 || p === q) q = randNonZero(-9, 9);
  const b = p + q;
  const c = p * q;

  const promptMath = math(polyNodes([
    { coeff: 1, vars: [{ name: "x", exp: 2 }] },
    { coeff: b, vars: [{ name: "x", exp: 1 }] },
    { coeff: c }
  ]));

  const ansNodes = [
    paren(polyNodes([{ coeff: 1, vars: [{ name: "x", exp: 1 }] }, { coeff: p }])),
    paren(polyNodes([{ coeff: 1, vars: [{ name: "x", exp: 1 }] }, { coeff: q }]))
  ];
  const ansStr = `(x${p > 0 ? "+" : ""}${p})(x${q > 0 ? "+" : ""}${q})`;

  return {
    num: 15, section: 3, category: "因数分解",
    prompt: promptMath,
    answer: ansStr,
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: (x+7)(x-4)",
    explanation: richText([
      `かけて ${c}、たして ${b} になる2数は ${p} と ${q} です。`,
      math([mo("="), ...ansNodes])
    ])
  };
}

// Q16: 共通因数でくくる因数分解 ax^2 + 2apx + ap^2 = a(x + p)^2
function genQ16() {
  const p = randNonZero(-8, 8);
  const b = 2 * p;
  const c = p * p;

  const promptMath = math(polyNodes([
    { coeff: 1, vars: [{ name: "a", exp: 1 }, { name: "x", exp: 2 }] },
    { coeff: b, vars: [{ name: "a", exp: 1 }, { name: "x", exp: 1 }] },
    { coeff: c, vars: [{ name: "a", exp: 1 }] }
  ]));

  const ansNodes = [
    mi("a"),
    msup(paren(polyNodes([{ coeff: 1, vars: [{ name: "x", exp: 1 }] }, { coeff: p }])), mn(2))
  ];
  const ansStr = `a(x${p > 0 ? "+" : ""}${p})^2`;

  return {
    num: 16, section: 3, category: "共通因数と因数分解",
    prompt: promptMath,
    answer: ansStr,
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: a(x+6)^2",
    explanation: richText([
      "まず共通因数 a でくくり、次に公式を使います。",
      math([
        mi("a"), paren(polyNodes([{ coeff: 1, vars: [{ name: "x", exp: 2 }] }, { coeff: b, vars: [{ name: "x", exp: 1 }] }, { coeff: c }])),
        mo("="), ...ansNodes
      ])
    ])
  };
}

// Q17: 1次方程式 ax + b = cx + d
function genQ17() {
  const sol = randNonZero(-9, 9);
  const a = randInt(3, 9);
  let c = randInt(2, 10);
  while (c === a) c = randInt(2, 10);
  const b = randNonZero(-12, 12);
  const d = (a - c) * sol + b;

  const promptMath = math([
    ...polyNodes([{ coeff: a, vars: [{ name: "x", exp: 1 }] }, { coeff: b }]),
    mo("="),
    ...polyNodes([{ coeff: c, vars: [{ name: "x", exp: 1 }] }, { coeff: d }])
  ]);

  const ansNodes = [mi("x"), mo("="), ...fracNodes(sol, 1)];

  return {
    num: 17, section: 4, category: "1次方程式",
    prompt: promptMath,
    answer: String(sol),
    answerMath: math(ansNodes),
    answerType: "equation-x",
    placeholder: "例: 6 または x=6",
    explanation: richText([
      "移項して整理します。",
      math([
        ...polyNodes([{ coeff: a - c, vars: [{ name: "x", exp: 1 }] }]), mo("="), ...fracNodes(d - b, 1),
        mo("より、"), ...ansNodes
      ])
    ])
  };
}

// Q18: 分数係数の1次方程式
function genQ18() {
  const sol = randNonZero(-10, 10);
  const denL = pick([2, 3, 4]);
  let denR = pick([3, 4, 6]);
  while (denR === denL) denR = pick([3, 4, 6]);
  const L = lcm(denL, denR);
  // (1/denL)x + c1 = (1/denR)x + c2/denR2
  const c1 = randNonZero(-3, 3);
  const numDiff = (L / denL - L / denR) * sol + L * c1;
  if (numDiff === 0) return genQ18();
  const [rn, rd] = reduceFrac(numDiff, L);
  // Ensure clean fraction
  if (rd > 6) return genQ18();

  const promptMath = math([
    mfrac(mn(1), mn(denL)), mi("x"), mo(c1 > 0 ? "+" : "−"), mn(Math.abs(c1)),
    mo("="),
    mfrac(mn(1), mn(denR)), mi("x"),
    ...(rn >= 0 ? [mo("+")] : [mo("−")]),
    ...(rd === 1 ? [mn(Math.abs(rn))] : [mfrac(mn(Math.abs(rn)), mn(rd))])
  ]);

  const ansNodes = [mi("x"), mo("="), ...fracNodes(sol, 1)];

  return {
    num: 18, section: 4, category: "分数の1次方程式",
    prompt: promptMath,
    answer: String(sol),
    answerMath: math(ansNodes),
    answerType: "equation-x",
    placeholder: "例: -4",
    explanation: richText([
      `両辺に ${L} をかけて分母をはらいます。`,
      math([mi("x"), mo("="), ...fracNodes(sol, 1)])
    ])
  };
}

// Q19: 2次方程式 x^2 - k = 0 (k has square factor)
function genQ19() {
  const out = randInt(2, 6);
  const ins = pick([2, 3, 5, 7]);
  const k = out * out * ins;

  const promptMath = math([
    msup(mi("x"), mn(2)), mo("−"), mn(k), mo("="), mn(0)
  ]);

  const ansNodes = [mi("x"), mo("="), mo("±"), ...sqrtTermNodes(out, ins)];
  const ansStr = `±${sqrtStr(out, ins)}`;

  return {
    num: 19, section: 4, category: "2次方程式（平方根）",
    prompt: promptMath,
    answer: ansStr,
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: ±4√2",
    explanation: richText([
      "移項して平方根をとります。",
      math([msup(mi("x"), mn(2)), mo("="), mn(k), mo("より、"), ...ansNodes])
    ])
  };
}

// Q20: 2次方程式 ax^2 + bx + c = 0 (解の公式)
function genQ20() {
  const a = pick([1, 2, 3]);
  const b = randNonZero(-7, 7);
  let c = randNonZero(-5, 5);
  let disc = b * b - 4 * a * c;
  // Ensure disc > 0 and not a perfect square (so quadratic formula is needed)
  while (disc <= 0 || Number.isInteger(Math.sqrt(disc)) || disc > 80) {
    c = randNonZero(-5, 5);
    disc = b * b - 4 * a * c;
  }
  // Check if disc has square factor 4 when b is even
  let numLead = -b;
  let den = 2 * a;
  let sqrtOut = 1, sqrtIn = disc;
  for (let d = 2; d * d <= sqrtIn; d++) {
    while (sqrtIn % (d * d) === 0) {
      sqrtOut *= d;
      sqrtIn /= d * d;
    }
  }
  const g = gcd(gcd(Math.abs(numLead), sqrtOut), den);
  numLead /= g;
  sqrtOut /= g;
  den /= g;

  const promptMath = math([
    ...polyNodes([
      { coeff: a, vars: [{ name: "x", exp: 2 }] },
      { coeff: b, vars: [{ name: "x", exp: 1 }] },
      { coeff: c }
    ]),
    mo("="), mn(0)
  ]);

  const topNodes = [
    ...(numLead !== 0 ? fracNodes(numLead, 1) : []),
    mo("±"),
    ...sqrtTermNodes(sqrtOut, sqrtIn)
  ];
  const ansNodes = [
    mi("x"), mo("="),
    ...(den === 1 ? topNodes : [mfrac(topNodes, mn(den))])
  ];
  const sqrtPart = sqrtStr(sqrtOut, sqrtIn);
  const ansStr = den === 1 ? `${numLead}±${sqrtPart}` : `(${numLead}±${sqrtPart})/${den}`;

  return {
    num: 20, section: 4, category: "2次方程式（解の公式）",
    prompt: promptMath,
    answer: ansStr,
    answerMath: math(ansNodes),
    answerType: "expr",
    placeholder: "例: (7±√17)/4",
    explanation: richText([
      "2次方程式の解の公式を用います。",
      math(ansNodes)
    ])
  };
}

// Q21: 連立方程式 (代入法 y = ax + b, y = cx + d)
function genQ21() {
  const xSol = randNonZero(-6, 6);
  const ySol = randNonZero(-8, 8);
  const a = randInt(2, 5);
  let c = randInt(-4, -1);
  const b = ySol - a * xSol;
  const d = ySol - c * xSol;

  const promptMath = math([
    systemOfEquations([
      [mi("y"), mo("="), ...polyNodes([{ coeff: a, vars: [{ name: "x", exp: 1 }] }, { coeff: b }])],
      [mi("y"), mo("="), ...polyNodes([{ coeff: c, vars: [{ name: "x", exp: 1 }] }, { coeff: d }])]
    ])
  ]);

  const ansNodes = [mi("x"), mo("="), ...fracNodes(xSol, 1), mo(","), mi("y"), mo("="), ...fracNodes(ySol, 1)];

  return {
    num: 21, section: 5, category: "連立方程式（代入法）",
    prompt: promptMath,
    answer: `${xSol},${ySol}`,
    answerMath: math(ansNodes),
    answerType: "pair-xy",
    placeholder: "例: -3, 5",
    explanation: richText([
      "右辺どうしを等しいとおいてxを求め、yに代入します。",
      math(ansNodes)
    ])
  };
}

// Q22: 連立方程式 (小数を含む)
function genQ22() {
  const xSol = randNonZero(-5, 5);
  const ySol = randNonZero(-5, 5);
  const a1 = randInt(2, 5);
  const b1 = randNonZero(-4, 4);
  const c1 = a1 * xSol + b1 * ySol;

  const a2 = pick([-0.6, -0.4, 0.2, 0.4, 0.6, 0.8]);
  const b2 = 1;
  const c2 = Math.round((a2 * xSol + b2 * ySol) * 10) / 10;

  const promptMath = math([
    systemOfEquations([
      [...polyNodes([{ coeff: a1, vars: [{ name: "x", exp: 1 }] }, { coeff: b1, vars: [{ name: "y", exp: 1 }] }]), mo("="), ...fracNodes(c1, 1)],
      [...(a2 < 0 ? [mo("−")] : []), mn(Math.abs(a2)), mi("x"), mo("+"), mi("y"), mo("="), ...(c2 < 0 ? [mo("−")] : []), mn(Math.abs(c2))]
    ])
  ]);

  const ansNodes = [mi("x"), mo("="), ...fracNodes(xSol, 1), mo(","), mi("y"), mo("="), ...fracNodes(ySol, 1)];

  return {
    num: 22, section: 5, category: "連立方程式（小数）",
    prompt: promptMath,
    answer: `${xSol},${ySol}`,
    answerMath: math(ansNodes),
    answerType: "pair-xy",
    placeholder: "例: 2, -1",
    explanation: richText([
      "2つ目の式を10倍して整数係数にしてから解きます。",
      math(ansNodes)
    ])
  };
}

// Q23: 比例・反比例・1次関数の式
function genQ23() {
  const isInverse = pick([true, false]);
  if (isInverse) {
    const x0 = randNonZero(-6, 6);
    const y0 = randNonZero(-12, 12);
    const a = x0 * y0;
    const ansNodes = [mi("y"), mo("="), ...(a < 0 ? [mo("−")] : []), mfrac(mn(Math.abs(a)), mi("x"))];
    return {
      num: 23, section: 6, category: "反比例の式",
      prompt: richText([
        math([mi("y")]), " は ", math([mi("x")]), " に反比例し、",
        math([mi("x"), mo("="), ...fracNodes(x0, 1)]), " のとき ",
        math([mi("y"), mo("="), ...fracNodes(y0, 1)]), " です。",
        math([mi("y")]), " を ", math([mi("x")]), " を用いて表しなさい。"
      ]),
      answer: `y=${a}/x`,
      answerMath: math(ansNodes),
      answerType: "expr",
      placeholder: "例: y=36/x",
      explanation: richText([
        "反比例の式 ", math([mi("y"), mo("="), mfrac(mi("a"), mi("x"))]),
        " に代入して ", math([mi("a"), mo("="), ...fracNodes(a, 1)]), " より、", math(ansNodes)
      ])
    };
  } else {
    const a = randNonZero(-5, 5);
    const x0 = randNonZero(-5, 5);
    const y0 = a * x0;
    const ansNodes = [mi("y"), mo("="), ...polyNodes([{ coeff: a, vars: [{ name: "x", exp: 1 }] }])];
    return {
      num: 23, section: 6, category: "比例の式",
      prompt: richText([
        math([mi("y")]), " は ", math([mi("x")]), " に比例し、",
        math([mi("x"), mo("="), ...fracNodes(x0, 1)]), " のとき ",
        math([mi("y"), mo("="), ...fracNodes(y0, 1)]), " です。",
        math([mi("y")]), " を ", math([mi("x")]), " を用いて表しなさい。"
      ]),
      answer: `y=${a === 1 ? "" : a === -1 ? "-" : a}x`,
      answerMath: math(ansNodes),
      answerType: "expr",
      placeholder: "例: y=-3x",
      explanation: richText([
        "比例の式 ", math([mi("y"), mo("="), mi("ax")]),
        " に代入して ", math([mi("a"), mo("="), ...fracNodes(a, 1)]), " より、", math(ansNodes)
      ])
    };
  }
}

// Q24: 度数分布表（階級の幅・相対度数・中央値）
function genQ24() {
  const width = pick([4, 5, 10]);
  const start = pick([140, 150, 155, 160]);
  const freqs = [randInt(3, 7), randInt(6, 10), randInt(9, 14), randInt(5, 9), randInt(2, 5)];
  const total = freqs.reduce((s, v) => s + v, 0);

  const tableEl = document.createElement("table");
  tableEl.className = "freq-table";
  tableEl.innerHTML = `
    <thead><tr><th>階級 (cm)</th><th>度数 (人)</th></tr></thead>
    <tbody>
      ${freqs.map((f, i) => `<tr><td>${start + i * width}以上 〜 ${start + (i + 1) * width}未満</td><td>${f}</td></tr>`).join("")}
      <tr class="total-row"><td>合計</td><td>${total}</td></tr>
    </tbody>
  `;

  return {
    num: 24, section: 6, category: "資料の整理",
    prompt: richText(["右の度数分布表において、階級の幅は何 cm ですか。"]),
    extraElement: tableEl,
    answer: String(width),
    answerMath: math([mn(width), mo(" "), mi("cm")]),
    answerType: "number",
    placeholder: "例: 5",
    explanation: richText([
      "各階級の区間（上限−下限）を求めます。",
      math([mn(start + width), mo("−"), mn(start), mo("="), mn(width)])
    ])
  };
}

// Q25: 等式の変形
function genQ25() {
  const type = pick([1, 2, 3]);
  if (type === 1) {
    const d = pick([2, 3, 4]);
    // a = (1/d)(b + c) -> b = da - c
    const promptMath = math([mi("a"), mo("="), mfrac(mn(1), mn(d)), paren([mi("b"), mo("+"), mi("c")])]);
    const ansNodes = [mi("b"), mo("="), mn(d), mi("a"), mo("−"), mi("c")];
    return {
      num: 25, section: 6, category: "等式の変形",
      prompt: richText(["等式 ", promptMath, " を ", math([mi("b")]), " について解きなさい。"]),
      answer: `b=${d}a-c`,
      answerMath: math(ansNodes),
      answerType: "expr",
      placeholder: "例: b=2a-c",
      explanation: richText([`両辺に ${d} をかけて c を移項します。`, math(ansNodes)])
    };
  } else if (type === 2) {
    const k = pick([2, 3]);
    // S = (1/2)ah -> h = 2S/a
    const promptMath = math([mi("S"), mo("="), mfrac(mn(1), mn(k)), mi("a"), mi("h")]);
    const ansNodes = [mi("h"), mo("="), mfrac([mn(k), mi("S")], mi("a"))];
    return {
      num: 25, section: 6, category: "等式の変形",
      prompt: richText(["等式 ", promptMath, " を ", math([mi("h")]), " について解きなさい。"]),
      answer: `h=${k}S/a`,
      answerMath: math(ansNodes),
      answerType: "expr",
      placeholder: "例: h=2S/a",
      explanation: richText([`両辺に ${k} をかけて a でわります。`, math(ansNodes)])
    };
  } else {
    const c = pick([2, 3, 4]);
    // ax + cy = b -> y = (b - ax)/c  Wait: let's do 2x + y = 5 -> y = 5 - 2x or x = 3a + 2b -> a = (x-2b)/3
    const promptMath = math([mn(c), mi("a"), mo("+"), mi("b"), mo("="), mi("x")]);
    const ansNodes = [mi("a"), mo("="), mfrac([mi("x"), mo("−"), mi("b")], mn(c))];
    return {
      num: 25, section: 6, category: "等式の変形",
      prompt: richText(["等式 ", promptMath, " を ", math([mi("a")]), " について解きなさい。"]),
      answer: `a=(x-b)/${c}`,
      answerMath: math(ansNodes),
      answerType: "expr",
      placeholder: "例: a=(x-b)/3",
      explanation: richText([`b を移項して ${c} でわります。`, math(ansNodes)])
    };
  }
}

// Q26: 平行線と角 (SVG)
function genQ26() {
  const bottomAngle = randInt(48, 72);
  const xAngle = randInt(28, 52);
  // In the diagram: exterior angle at top-right = 180 - (bottomAngle - xAngle)
  const extTopAngle = 180 - (bottomAngle - xAngle);
  const svg = drawParallelLinesDiagram(extTopAngle, bottomAngle, "x");

  return {
    num: 26, section: 6, category: "平行線と角",
    prompt: richText(["右の図で、", math([mi("ℓ"), mo("⫽"), mi("m")]), " のとき、", math([mo("∠"), mi("x")]), " の大きさは何度ですか。"]),
    extraElement: svg,
    answer: String(xAngle),
    answerMath: math([mn(xAngle), mo("°")]),
    answerType: "number",
    placeholder: "例: 42",
    explanation: richText([
      "同位角より、下の直線と交わる角 ", math([mn(bottomAngle), mo("°")]),
      " が上の三角形の外角になり、もう1つの内角は ",
      math([mn(180), mo("−"), mn(extTopAngle), mo("="), mn(180 - extTopAngle), mo("°")]),
      " なので、",
      math([mo("∠"), mi("x"), mo("="), mn(bottomAngle), mo("−"), mn(180 - extTopAngle), mo("="), mn(xAngle), mo("°")])
    ])
  };
}

// Q27: 正多角形の内角・外角
function genQ27() {
  const n = pick([5, 6, 8, 9, 10, 12, 15]);
  const ext = 360 / n;
  const interior = 180 - ext;
  const names = { 5: "正五角形", 6: "正六角形", 8: "正八角形", 9: "正九角形", 10: "正十角形", 12: "正十二角形", 15: "正十五角形" };

  return {
    num: 27, section: 6, category: "多角形の角",
    prompt: richText([`${names[n]}の1つの内角の大きさは何度ですか。`]),
    answer: String(interior),
    answerMath: math([mn(interior), mo("°")]),
    answerType: "number",
    placeholder: "例: 140",
    explanation: richText([
      "外角の和は360°なので、1つの外角は ",
      math([mn(360), mo("÷"), mn(n), mo("="), mn(ext), mo("°")]),
      "。よって1つの内角は ",
      math([mn(180), mo("−"), mn(ext), mo("="), mn(interior), mo("°")])
    ])
  };
}

// Q28: 確率
function genQ28() {
  const variant = pick([1, 2, 3]);
  if (variant === 1) {
    // 3枚の硬貨
    const k = pick([0, 1, 2, 3]);
    const label = k === 0 ? "3枚とも表" : k === 3 ? "3枚とも裏" : `表が${k}枚、裏が${3 - k}枚`;
    const num = k === 0 || k === 3 ? 1 : 3;
    const [rn, rd] = reduceFrac(num, 8);
    return {
      num: 28, section: 6, category: "確率",
      prompt: richText([`3枚の硬貨を同時に投げるとき、${label}が出る確率を求めなさい。ただし、硬貨の表と裏の出方は、同様に確からしいものとします。`]),
      answer: fracStr(rn, rd),
      answerMath: math(fracNodes(rn, rd)),
      answerType: "fraction",
      placeholder: "例: 1/8",
      explanation: richText([
        "起こりうる場合は全部で ", math([msup(mn(2), mn(3)), mo("="), mn(8)]),
        ` 通り。条件にあう場合は ${num} 通りなので、確率は `, math(fracNodes(rn, rd))
      ])
    };
  } else if (variant === 2) {
    // 2個のさいころの和
    const target = pick([5, 6, 7, 8, 9]);
    let count = 0;
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === target) count++;
    const [rn, rd] = reduceFrac(count, 36);
    return {
      num: 28, section: 6, category: "確率",
      prompt: richText([`大小2つのさいころを同時に投げるとき、出る目の数の和が ${target} になる確率を求めなさい。`]),
      answer: fracStr(rn, rd),
      answerMath: math(fracNodes(rn, rd)),
      answerType: "fraction",
      placeholder: "例: 1/6",
      explanation: richText([
        "すべての出方は36通り。和が ", math([mn(target)]), ` になるのは ${count} 通りなので、`,
        math(fracNodes(rn, rd))
      ])
    };
  } else {
    // くじ引き
    const total = pick([8, 10, 12]);
    const win = pick([2, 3, 4]);
    const [rn, rd] = reduceFrac(win, total);
    return {
      num: 28, section: 6, category: "確率",
      prompt: richText([`${total}本のうち当たりが${win}本入ったくじを1本引くとき、当たりを引く確率を求めなさい。`]),
      answer: fracStr(rn, rd),
      answerMath: math(fracNodes(rn, rd)),
      answerType: "fraction",
      placeholder: "例: 1/4",
      explanation: richText([math([...fracNodes(win, total), mo("="), ...fracNodes(rn, rd)])])
    };
  }
}

// Q29: 関数 y = ax^2 の値
function genQ29() {
  const aDen = pick([1, 2, 3, 4]);
  const aNum = pick([1, -1, 2, -2]);
  const [raN, raD] = reduceFrac(aNum, aDen);
  const x1 = aDen * pick([-2, -3, 2, 3]);
  const y1 = (raN * x1 * x1) / raD;
  const x2 = aDen * pick([4, -4, 5]);
  const y2 = (raN * x2 * x2) / raD;

  return {
    num: 29, section: 6, category: "2乗に比例する関数",
    prompt: richText([
      math([mi("y")]), " は ", math([mi("x")]), " の2乗に比例し、",
      math([mi("x"), mo("="), ...fracNodes(x1, 1)]), " のとき ",
      math([mi("y"), mo("="), ...fracNodes(y1, 1)]), " です。",
      math([mi("x"), mo("="), ...fracNodes(x2, 1)]), " のときの ",
      math([mi("y")]), " の値を求めなさい。"
    ]),
    answer: String(y2),
    answerMath: math(fracNodes(y2, 1)),
    answerType: "number",
    placeholder: "例: 32",
    explanation: richText([
      math([mi("y"), mo("="), mi("a"), msup(mi("x"), mn(2))]),
      " に代入すると ", math([mi("a"), mo("="), ...fracNodes(raN, raD)]),
      "。よって ", math([mi("y"), mo("="), ...fracNodes(raN, raD), mo("×"), msup(mn(Math.abs(x2)), mn(2)), mo("="), ...fracNodes(y2, 1)])
    ])
  };
}

// Q30: 円周角の定理 (SVG)
function genQ30() {
  const ocb = randInt(20, 42);
  // Triangle OBC is isosceles (OB=OC), so ∠BOC = 180 - 2*ocb, and inscribed angle ∠BAC = 90 - ocb
  const xAngle = 90 - ocb;
  const svg = drawCircleAngleDiagram(ocb);

  return {
    num: 30, section: 6, category: "円周角の定理",
    prompt: richText([
      "右の図のように、3点 A, B, C が円 O の周上にあります。",
      math([mo("∠"), mi("OCB"), mo("="), mn(ocb), mo("°")]),
      " のとき、", math([mo("∠"), mi("x")]), " の大きさは何度ですか。"
    ]),
    extraElement: svg,
    answer: String(xAngle),
    answerMath: math([mn(xAngle), mo("°")]),
    answerType: "number",
    placeholder: "例: 62",
    explanation: richText([
      "OB = OC（半径）より△OBCは二等辺三角形なので、",
      math([mo("∠"), mi("BOC"), mo("="), mn(180), mo("−"), mn(2), mo("×"), mn(ocb), mo("="), mn(180 - 2 * ocb), mo("°")]),
      "。円周角は中心角の半分なので、",
      math([mo("∠"), mi("x"), mo("="), mn(180 - 2 * ocb), mo("÷"), mn(2), mo("="), mn(xAngle), mo("°")])
    ])
  };
}

export const STAGE1_SECTIONS = [
  { id: 1, title: "1 次の計算をしなさい。", range: [1, 12] },
  { id: 2, title: "2 次の式を展開して計算しなさい。", range: [13, 14] },
  { id: 3, title: "3 次の式を因数分解しなさい。", range: [15, 16] },
  { id: 4, title: "4 次の方程式を解きなさい。", range: [17, 20] },
  { id: 5, title: "5 次の連立方程式を解きなさい。", range: [21, 22] },
  { id: 6, title: "6 次の問いに答えなさい。", range: [23, 30] },
];

export function generateStage1Exam() {
  return [
    genQ1(), genQ2(), genQ3(), genQ4(), genQ5(), genQ6(),
    genQ7(), genQ8(), genQ9(), genQ10(), genQ11(), genQ12(),
    genQ13(), genQ14(),
    genQ15(), genQ16(),
    genQ17(), genQ18(), genQ19(), genQ20(),
    genQ21(), genQ22(),
    genQ23(), genQ24(), genQ25(), genQ26(), genQ27(), genQ28(), genQ29(), genQ30()
  ];
}

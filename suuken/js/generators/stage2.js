import {
  math, mrow, mn, mi, mo, mfrac, msqrt, msup, paren, richText, polyNodes, fracNodes, sqrtTermNodes
} from "../mathml.js";
import {
  drawRectAndSquareDiagram, drawOctahedronDiagram, drawParallelogramDiagram,
  drawParabolaDiagram, drawRightTriangleDiagram
} from "../svg.js";
import {
  randInt, pick, shuffle, gcd, reduceFrac, fracStr, sqrtStr
} from "../math_utils.js";

// 大問1: 長方形と正方形 (1), (2)
function genSection1() {
  const rectMult = pick([1, 2, 3]);
  const limit = pick([100, 120, 150, 180, 200]);
  const isLessThan = pick([true, false]); // 未満 (<) vs 以下 (≦)
  const ineqSymbol = isLessThan ? "＜" : "≦";
  const ineqWord = isLessThan ? "未満" : "以下";

  const q1 = {
    num: 1, section: 1, category: "文字式の表現",
    prompt: richText(["長方形の周の長さを、", math([mi("a")]), ", ", math([mi("b")]), " を用いて表しなさい。（cmは不要）"]),
    answer: "2a+2b",
    answerMath: math([mn(2), mi("a"), mo("+"), mn(2), mi("b"), mo(" ("), mn(2), paren([mi("a"), mo("+"), mi("b")]), mo(")")]),
    answerType: "expr",
    placeholder: "例: 2a+2b",
    explanation: richText(["縦2本、横2本の合計なので ", math([mn(2), mi("a"), mo("+"), mn(2), mi("b")]), " (cm) です。"])
  };

  // Choices for (2)
  const correctTerm = rectMult === 1 ? [mi("a"), mi("b")] : [mn(rectMult), mi("a"), mi("b")];
  const makeChoice = (lead, op, rhs) => math([...lead, mo("+"), msup(mi("c"), mn(2)), mo(op), mn(rhs)]);

  const choices = [
    { id: "1", labelMath: makeChoice(correctTerm, "＞", limit) },
    { id: "2", labelMath: makeChoice(correctTerm, "≧", limit) },
    { id: "3", labelMath: makeChoice(correctTerm, "＜", limit) },
    { id: "4", labelMath: makeChoice(correctTerm, "≦", limit) },
    { id: "5", labelMath: makeChoice([msup(mi("a"), mn(2)), msup(mi("b"), mn(2))], "＜", limit) },
    { id: "6", labelMath: makeChoice([msup(mi("a"), mn(2)), msup(mi("b"), mn(2))], "≦", limit) },
  ];
  const ansId = isLessThan ? "3" : "4";
  const multText = rectMult === 1 ? "" : `の${rectMult}倍`;

  const q2 = {
    num: 2, section: 1, category: "不等式の選択",
    prompt: richText([
      `長方形の面積${multText}と正方形の面積を合わせた面積は `,
      math([mn(limit), mo(" "), msup(mi("cm"), mn(2))]),
      ` ${ineqWord}です。この数量の関係を表した式を①〜⑥の中から1つ選びなさい。`
    ]),
    choices,
    answer: ansId,
    answerMath: choices[Number(ansId) - 1].labelMath,
    answerType: "choice-single",
    explanation: richText([
      "長方形の面積は ", math([mi("ab")]), "、正方形の面積は ", math([msup(mi("c"), mn(2))]),
      ` であり、「${ineqWord}」は「${ineqSymbol}」で表します。`
    ])
  };

  return {
    lead: richText([
      "右の図は、縦の長さが ", math([mi("a"), mo(" cm")]), "、横の長さが ", math([mi("b"), mo(" cm")]),
      " の長方形と、1辺の長さが ", math([mi("c"), mo(" cm")]), " の正方形です。次の問いに答えなさい。"
    ]),
    diagram: drawRectAndSquareDiagram("a", "b", "c"),
    questions: [q1, q2]
  };
}

// 大問2: 正八面体ABCDEF (3), (4)
function genSection2() {
  const baseSide = pick([6, 8, 9, 10, 12]);
  const height = pick([3, 4, 5, 6, 9]);
  // Ensure volume = 2 * (1/3 * baseSide^2 * height) is an integer
  const vol = (2 * baseSide * baseSide * height) / 3;
  if (!Number.isInteger(vol)) return genSection2();

  // Pick a base edge for skew edges question
  const edgeCases = [
    { edge: "CD", skew: ["AB", "AE", "FB", "FE"] },
    { edge: "BC", skew: ["AD", "AE", "FD", "FE"] },
    { edge: "AD", skew: ["BC", "BE", "FC", "FE"] },
    { edge: "AB", skew: ["CD", "CE", "FD", "FE"] }
  ];
  const ec = pick(edgeCases);
  const allEdges = ["AB", "AC", "AD", "AE", "BC", "CD", "DE", "BE", "FB", "FC", "FD", "FE"];

  const q3 = {
    num: 3, section: 2, category: "空間図形（ねじれの位置）",
    prompt: richText([`辺 ${ec.edge} とねじれの位置にある辺をすべて選びなさい。`]),
    choices: allEdges.map((e) => ({ id: e, labelText: `辺 ${e}` })),
    answer: ec.skew.join(","),
    answerMath: richText([ec.skew.map((e) => `辺${e}`).join("、")]),
    answerType: "choice-multi",
    explanation: richText([
      `辺 ${ec.edge} と交わらず、平行でもない辺を選びます。正解は ${ec.skew.map((e) => `辺${e}`).join("、")} です。`
    ])
  };

  const q4 = {
    num: 4, section: 2, category: "空間図形の体積",
    prompt: richText(["この八面体の体積は何 ", math([msup(mi("cm"), mn(3))]), " ですか。（数値のみ入力）"]),
    answer: String(vol),
    answerMath: math([mn(vol), mo(" "), msup(mi("cm"), mn(3))]),
    answerType: "number",
    placeholder: "例: 256",
    explanation: richText([
      "正四角錐2つ分なので、",
      math([mn(2), mo("×"), mfrac(mn(1), mn(3)), mo("×"), msup(mn(baseSide), mn(2)), mo("×"), mn(height), mo("="), mn(vol)]),
      " ", math([msup(mi("cm"), mn(3))])
    ])
  };

  return {
    lead: richText([
      `底面が1辺 ${baseSide} cm の正方形で、高さが ${height} cm の2つの正四角錐があります。右の図の八面体ABCDEFは、この2つの正四角錐の底面をぴったり合わせたものです。次の問いに答えなさい。`
    ]),
    diagram: drawOctahedronDiagram(baseSide, height),
    questions: [q3, q4]
  };
}

// 大問3: 比例・反比例のグラフと式 (5), (6)
function genSection3() {
  const k = pick([2, 3, 4, 5, 6]);
  const ptX = pick([-1, 1]);
  const ptY = pick([k, -k]);
  // Functions:
  // 1: y = kx, 2: y = -kx, 3: y = (1/k)x, 4: y = -(1/k)x, 5: y = k/x, 6: y = -k/x
  const funcs = [
    { id: "1", math: math([mi("y"), mo("="), mn(k), mi("x")]), valAtPt: k * ptX, type: "line" },
    { id: "2", math: math([mi("y"), mo("="), mo("−"), mn(k), mi("x")]), valAtPt: -k * ptX, type: "line" },
    { id: "3", math: math([mi("y"), mo("="), mfrac(mn(1), mn(k)), mi("x")]), valAtPt: ptX / k, type: "line" },
    { id: "4", math: math([mi("y"), mo("="), mo("−"), mfrac(mn(1), mn(k)), mi("x")]), valAtPt: -ptX / k, type: "line" },
    { id: "5", math: math([mi("y"), mo("="), mfrac(mn(k), mi("x"))]), valAtPt: k / ptX, type: "hyperbola" },
    { id: "6", math: math([mi("y"), mo("="), mo("−"), mfrac(mn(k), mi("x"))]), valAtPt: -k / ptX, type: "hyperbola" },
  ];

  const passIds = funcs.filter((f) => Math.abs(f.valAtPt - ptY) < 1e-9).map((f) => f.id);
  const askHyperbola = pick([true, false]);
  const graphIds = funcs.filter((f) => f.type === (askHyperbola ? "hyperbola" : "line")).map((f) => f.id);

  const q5 = {
    num: 5, section: 3, category: "関数のグラフ（通る点）",
    prompt: richText(["グラフが点 ", math([paren([mn(ptX), mo(","), mn(ptY)])]), " を通る関数を、①〜⑥の中からすべて選びなさい。"]),
    choices: funcs.map((f) => ({ id: f.id, labelMath: f.math })),
    answer: passIds.join(","),
    answerMath: richText(passIds.map((id) => `①②③④⑤⑥`[Number(id) - 1]).join("、")),
    answerType: "choice-multi",
    explanation: richText([
      math([mi("x"), mo("="), mn(ptX), mo(","), mi("y"), mo("="), mn(ptY)]),
      " を代入して成り立つものを選びます。"
    ])
  };

  const q6 = {
    num: 6, section: 3, category: "関数のグラフの概形",
    prompt: richText([
      askHyperbola
        ? "グラフが双曲線である関数を、①〜⑥の中からすべて選びなさい。"
        : "グラフが原点を通る直線である関数を、①〜⑥の中からすべて選びなさい。"
    ]),
    choices: funcs.map((f) => ({ id: f.id, labelMath: f.math })),
    answer: graphIds.join(","),
    answerMath: richText(graphIds.map((id) => `①②③④⑤⑥`[Number(id) - 1]).join("、")),
    answerType: "choice-multi",
    explanation: richText([
      askHyperbola
        ? "反比例の式（y = a/x）のグラフが双曲線になります。"
        : "比例の式（y = ax）のグラフが原点を通る直線になります。"
    ])
  };

  return {
    lead: richText(["次の①〜⑥の式で表される関数のグラフについて、問いに答えなさい。"]),
    questions: [q5, q6]
  };
}

// 大問4: 確率の応用 (7), (8), (9)
function genSection4() {
  const red = randInt(2, 4);
  const white = randInt(2, 3);
  const black = randInt(1, 2);
  const total = red + white + black;

  // (7) 1個取り出すとき、白球
  const [n7, d7] = reduceFrac(white, total);
  const q7 = {
    num: 7, section: 4, category: "確率（1個取り出す）",
    prompt: richText(["球を1個取り出すとき、取り出した球が白球である確率を求めなさい。"]),
    answer: fracStr(n7, d7),
    answerMath: math(fracNodes(n7, d7)),
    answerType: "fraction",
    placeholder: "例: 1/3",
    explanation: richText([`全部で ${total} 個のうち白球は ${white} 個なので、`, math(fracNodes(n7, d7))])
  };

  // (8) 同時に2個取り出すとき、2個とも赤球
  const combTotal = (total * (total - 1)) / 2;
  const combRed = (red * (red - 1)) / 2;
  const [n8, d8] = reduceFrac(combRed, combTotal);
  const q8 = {
    num: 8, section: 4, category: "確率（2個・同じ色）",
    prompt: richText(["同時に2個の球を取り出すとき、取り出した球が2個とも赤球である確率を求めなさい。"]),
    answer: fracStr(n8, d8),
    answerMath: math(fracNodes(n8, d8)),
    answerType: "fraction",
    placeholder: "例: 1/5",
    explanation: richText([
      `2個の取り出し方は全部で ${combTotal} 通り、2個とも赤球は ${combRed} 通りなので、`,
      math(fracNodes(n8, d8))
    ])
  };

  // (9) 同時に2個取り出すとき、異なる色
  const combWhite = (white * (white - 1)) / 2;
  const combBlack = (black * (black - 1)) / 2;
  const combSame = combRed + combWhite + combBlack;
  const combDiff = combTotal - combSame;
  const [n9, d9] = reduceFrac(combDiff, combTotal);
  const q9 = {
    num: 9, section: 4, category: "確率（2個・異なる色）",
    prompt: richText(["同時に2個の球を取り出すとき、取り出した球が異なる色である確率を求めなさい。"]),
    answer: fracStr(n9, d9),
    answerMath: math(fracNodes(n9, d9)),
    answerType: "fraction",
    placeholder: "例: 11/15",
    explanation: richText([
      `同じ色になるのは ${combSame} 通りなので、異なる色になるのは ${combTotal} − ${combSame} = ${combDiff} 通り。よって `,
      math(fracNodes(n9, d9))
    ])
  };

  return {
    lead: richText([`箱の中に、赤球が ${red} 個、白球が ${white} 個、黒球が ${black} 個入っています。この箱の中から球を取り出すとき、次の問いに答えなさい。`]),
    questions: [q7, q8, q9]
  };
}

// 大問5: 平行四辺形と合同証明＋面積 (10), (11), (12)
function genSection5() {
  const areaABE = randInt(8, 18);
  // AE = EF = FC (1:1:1), so △ABC = 3 * △ABE, and △ACD = △ABC = 3 * △ABE
  const areaACD = areaABE * 3;

  const reasonChoices = [
    { id: "あ", labelText: "平行四辺形の向かい合う辺は等しい" },
    { id: "い", labelText: "平行四辺形の向かい合う角は等しい" },
    { id: "う", labelText: "平行四辺形の対角線はそれぞれの中点で交わる" },
    { id: "え", labelText: "平行線の同位角は等しい" },
    { id: "お", labelText: "平行線の錯角は等しい" }
  ];

  const condChoices = [
    { id: "か", labelText: "3組の辺がそれぞれ等しい" },
    { id: "き", labelText: "2組の辺とその間の角がそれぞれ等しい" },
    { id: "く", labelText: "1組の辺とその両端の角がそれぞれ等しい" },
    { id: "け", labelText: "直角三角形の斜辺と1つの鋭角がそれぞれ等しい" },
    { id: "こ", labelText: "直角三角形の斜辺と他の1辺がそれぞれ等しい" }
  ];

  const q10 = {
    num: 10, section: 5, category: "証明の根拠",
    prompt: richText(["証明の [ア] と [イ] にあてはまる言葉をそれぞれ1つずつ（計2つ）選びなさい。"]),
    choices: reasonChoices,
    answer: "あ,お",
    answerMath: richText(["ア: あ（向かい合う辺は等しい）、イ: お（平行線の錯角は等しい）"]),
    answerType: "choice-multi",
    explanation: richText(["AB=CDは「平行四辺形の向かい合う辺は等しい」、∠BAE=∠DCFは「平行線の錯角は等しい」が根拠です。"])
  };

  const q11 = {
    num: 11, section: 5, category: "三角形の合同条件",
    prompt: richText(["証明の [ウ] にあてはまる合同条件を1つ選びなさい。"]),
    choices: condChoices,
    answer: "き",
    answerMath: richText(["き：2組の辺とその間の角がそれぞれ等しい"]),
    answerType: "choice-single",
    explanation: richText(["AE=CF、AB=CD、∠BAE=∠DCF より「2組の辺とその間の角がそれぞれ等しい」となります。"])
  };

  const q12 = {
    num: 12, section: 5, category: "三角形の面積比",
    prompt: richText([
      "△ABE の面積が ", math([mn(areaABE), mo(" "), msup(mi("cm"), mn(2))]),
      " であるとき、△ACD の面積は何 ", math([msup(mi("cm"), mn(2))]), " ですか。（数値のみ入力）"
    ]),
    answer: String(areaACD),
    answerMath: math([mn(areaACD), mo(" "), msup(mi("cm"), mn(2))]),
    answerType: "number",
    placeholder: "例: 36",
    explanation: richText([
      "AE = EF = FC より、△ABCの面積は △ABE の3倍です。平行四辺形の対角線で分けられる △ACD と △ABC の面積は等しいので、",
      math([mn(areaABE), mo("×"), mn(3), mo("="), mn(areaACD)]), " ", math([msup(mi("cm"), mn(2))])
    ])
  };

  const proofBox = document.createElement("div");
  proofBox.className = "proof-box";
  proofBox.innerHTML = `
    <div class="proof-title">［証明］</div>
    <p>△ABE と △CDF において</p>
    <p>仮定より、AE = CF …①</p>
    <p><strong>[ ア ]</strong> から、AB = CD …②</p>
    <p>AB // DC より、<strong>[ イ ]</strong> から、∠BAE = ∠DCF …③</p>
    <p>①，②，③ より、<strong>[ ウ ]</strong> から、△ABE ≡ △CDF</p>
    <p>合同な図形の対応する辺は等しいから、BE = DF</p>
  `;

  return {
    lead: richText([
      "右の図のように、平行四辺形ABCDの対角線AC上に AE = EF = FC となるように、点E, Fを点Aに近いほうからこの順にとり、点BとE、点DとFをそれぞれ線分で結びます。このとき、BE = DF となることは、下の証明で示せます。"
    ]),
    diagram: drawParallelogramDiagram(),
    extraBox: proofBox,
    questions: [q10, q11, q12]
  };
}

// 大問6: 平方根の応用・式の値 (13), (14)
function genSection6() {
  const sq = pick([4, 9, 16, 25]);
  const rem = pick([15, 21, 30, 35, 42]);
  const k = sq * rem; // e.g., 4 * 30 = 120

  const q13 = {
    num: 13, section: 6, category: "平方根と自然数",
    prompt: richText([
      math([mi("n")]), " を正の整数とします。",
      math([msqrt([mn(k), mi("n")])]),
      " が正の整数となるような ", math([mi("n")]), " の最小値を求めなさい。"
    ]),
    answer: String(rem),
    answerMath: math([mn(rem)]),
    answerType: "number",
    placeholder: "例: 30",
    explanation: richText([
      math([mn(k), mo("="), msup(mn(Math.sqrt(sq)), mn(2)), mo("×"), mn(rem)]),
      ` なので、指数が奇数である因数 ${rem} をかけるとすべて2乗になります。`
    ])
  };

  // (14) x = √p + √q, y = √p - √q -> find x^2 - y^2 or x^2 + y^2
  const p = pick([5, 6, 7, 10, 11]);
  const q = pick([2, 3]);
  const askDiff = pick([true, false]);
  const ans14Nodes = askDiff
    ? [mn(4), msqrt(mn(p * q))]
    : [mn(2 * (p + q))];
  const ans14Str = askDiff ? `4√${p * q}` : String(2 * (p + q));

  const q14 = {
    num: 14, section: 6, category: "乗法公式と式の値",
    prompt: richText([
      math([mi("x"), mo("="), msqrt(mn(p)), mo("+"), msqrt(mn(q))]), "、",
      math([mi("y"), mo("="), msqrt(mn(p)), mo("−"), msqrt(mn(q))]), " のとき、",
      math([msup(mi("x"), mn(2)), mo(askDiff ? "−" : "+"), msup(mi("y"), mn(2))]),
      " の値を求めなさい。"
    ]),
    answer: ans14Str,
    answerMath: math(ans14Nodes),
    answerType: "expr",
    placeholder: askDiff ? "例: 4√12" : "例: 16",
    explanation: richText([
      askDiff
        ? richText([math([msup(mi("x"), mn(2)), mo("−"), msup(mi("y"), mn(2)), mo("="), paren([mi("x"), mo("+"), mi("y")]), paren([mi("x"), mo("−"), mi("y")]), mo("="), mn(2), msqrt(mn(p)), mo("×"), mn(2), msqrt(mn(q)), mo("="), ...ans14Nodes])])
        : richText([math([msup(mi("x"), mn(2)), mo("+"), msup(mi("y"), mn(2)), mo("="), paren([mn(p), mo("+"), mn(2), msqrt(mn(p * q)), mo("+"), mn(q)]), mo("+"), paren([mn(p), mo("−"), mn(2), msqrt(mn(p * q)), mo("+"), mn(q)]), mo("="), ...ans14Nodes])])
    ])
  };

  return {
    lead: richText(["次の問いに答えなさい。"]),
    questions: [q13, q14]
  };
}

// 大問7: 二次関数 y = ax^2 のグラフと変域 (15), (16), (17)
function genSection7() {
  const isUpward = pick([true, false]);
  const aDen = pick([2, 3, 4]);
  const aNum = isUpward ? 1 : -1;
  const xA = aDen * pick([2, 3]);
  const yA = (aNum * xA * xA) / aDen;
  const xB = -aDen;
  const yB = (aNum * xB * xB) / aDen;

  // For range: x from xB to xA (crosses 0!)
  const yMin = isUpward ? 0 : Math.min(yA, yB);
  const yMax = isUpward ? Math.max(yA, yB) : 0;

  const q15 = {
    num: 15, section: 7, category: "二次関数の比例定数",
    prompt: richText([math([mi("a")]), " の値を求めなさい。"]),
    answer: fracStr(aNum, aDen),
    answerMath: math(fracNodes(aNum, aDen)),
    answerType: "fraction",
    placeholder: "例: 1/2",
    explanation: richText([
      "点Aの座標を代入します：",
      math([...fracNodes(yA, 1), mo("="), mi("a"), mo("×"), msup(mn(xA), mn(2)), mo("⇒"), mi("a"), mo("="), ...fracNodes(aNum, aDen)])
    ])
  };

  const q16 = {
    num: 16, section: 7, category: "放物線上の点の座標",
    prompt: richText(["点Bの座標を求めなさい。"]),
    answer: `${xB},${yB}`,
    answerMath: math([paren([mn(xB), mo(","), ...fracNodes(yB, 1)])]),
    answerType: "pair-coord",
    placeholder: "例: (-3, 4) または -3, 4",
    explanation: richText([
      math([mi("x"), mo("="), mn(xB)]), " を代入すると ",
      math([mi("y"), mo("="), ...fracNodes(aNum, aDen), mo("×"), msup(paren([mn(xB)]), mn(2)), mo("="), ...fracNodes(yB, 1)])
    ])
  };

  const q17 = {
    num: 17, section: 7, category: "二次関数の変域",
    prompt: richText([
      math([mi("x")]), " の変域が ", math([mn(xB), mo("≦"), mi("x"), mo("≦"), mn(xA)]),
      " のときの ", math([mi("y")]), " の変域を求めなさい。"
    ]),
    answer: `${yMin}<=y<=${yMax}`,
    answerMath: math([mn(yMin), mo("≦"), mi("y"), mo("≦"), mn(yMax)]),
    answerType: "ineq-y",
    placeholder: `例: ${yMin}<=y<=${yMax}`,
    explanation: richText([
      math([mi("x")]), " の変域に 0 が含まれるため、",
      isUpward ? "最小値は 0" : "最大値は 0",
      " になります。よって ",
      math([mn(yMin), mo("≦"), mi("y"), mo("≦"), mn(yMax)])
    ])
  };

  return {
    lead: richText([
      "右の図のように、関数 ", math([mi("y"), mo("="), mi("a"), msup(mi("x"), mn(2))]),
      " のグラフ上に、2点A, Bをとります。点Aの座標は ", math([paren([mn(xA), mo(","), mn(yA)])]),
      " で、点Bの ", math([mi("x")]), " 座標は ", math([mn(xB)]), " です。次の問いに答えなさい。"
    ]),
    diagram: drawParabolaDiagram(isUpward, xA, yA, xB),
    questions: [q15, q16, q17]
  };
}

// 大問8: 直角三角形の相似・作図の考え方 (18)
function genSection8() {
  const variant = pick([1, 2]);
  if (variant === 1) {
    // 作図手順の選択（過去問のWeb再現）
    const choices = [
      { id: "1", labelText: "点Aから辺BCに垂線をひき、辺BCとの交点をPとする。" },
      { id: "2", labelText: "辺BCの垂直二等分線をひき、辺BCとの交点をPとする。" },
      { id: "3", labelText: "∠BACの二等分線をひき、辺BCとの交点をPとする。" },
      { id: "4", labelText: "∠ABCの二等分線をひき、辺ACとの交点を通る垂線からPを決める。" }
    ];
    return {
      lead: richText([
        "右の図のような、", math([mo("∠"), mi("A"), mo("="), mn(90), mo("°")]),
        " の直角三角形ABCについて、次の問いに答えなさい。"
      ]),
      diagram: drawRightTriangleDiagram(null, null),
      questions: [{
        num: 18, section: 8, category: "相似と作図",
        prompt: richText([
          "辺BC上にあり、", math([mo("△"), mi("ABC"), mo("∽"), mo("△"), mi("PBA")]),
          " となる点Pの正しい作図方法を1つ選びなさい。"
        ]),
        choices,
        answer: "1",
        answerMath: richText(["① 点Aから辺BCに垂線をひき、辺BCとの交点をPとする。"]),
        answerType: "choice-single",
        explanation: richText([
          "∠Bが共通なので、∠BPA = ∠BAC = 90° となるように点Aから辺BCに垂線をひけば、2組の角がそれぞれ等しくなり △ABC∽△PBA となります。"
        ])
      }]
    };
  } else {
    // 三平方の定理＋相似（垂線の長さ）
    const triples = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [5, 12, 13]];
    const [ab, ac, bc] = pick(triples);
    // AP = (ab * ac) / bc
    const [n, d] = reduceFrac(ab * ac, bc);
    return {
      lead: richText([
        "右の図のような、", math([mo("∠"), mi("A"), mo("="), mn(90), mo("°")]),
        `、AB = ${ab} cm、AC = ${ac} cm の直角三角形ABCについて、次の問いに答えなさい。`
      ]),
      diagram: drawRightTriangleDiagram(ab, ac),
      questions: [{
        num: 18, section: 8, category: "三平方の定理と相似",
        prompt: richText(["頂点Aから辺BCに垂線APをひくとき、線分APの長さを求めなさい。（cmは不要）"]),
        answer: fracStr(n, d),
        answerMath: math([...fracNodes(n, d), mo(" cm")]),
        answerType: "fraction",
        placeholder: "例: 12/5",
        explanation: richText([
          "三平方の定理より ", math([mi("BC"), mo("="), msqrt([msup(mn(ab), mn(2)), mo("+"), msup(mn(ac), mn(2))]), mo("="), mn(bc)]),
          "。面積を2通りで表すと ", math([mn(ab), mo("×"), mn(ac), mo("="), mn(bc), mo("×"), mi("AP")]),
          " より ", math([mi("AP"), mo("="), ...fracNodes(n, d)])
        ])
      }]
    };
  }
}

// 大問9: データの整理技能 (19), (20)
function genSection9() {
  // (19) 加重平均（3学年）
  const n1 = pick([15, 18, 20, 24]);
  const n2 = pick([20, 25, 27, 30]);
  const n3 = pick([15, 20, 25]);
  const totalN = n1 + n2 + n3;
  // Choose averages so total average is clean (1 decimal or integer)
  const m1 = pick([14.0, 15.5, 16.0, 18.0]);
  const m2 = pick([24.0, 28.0, 30.0, 32.0]);
  const m3 = pick([20.0, 21.5, 22.0, 25.0]);
  const sum = n1 * m1 + n2 * m2 + n3 * m3;
  const avg = sum / totalN;
  if (Math.round(avg * 10) !== avg * 10) return genSection9();

  const q19 = {
    num: 19, section: 9, category: "全体の平均値",
    prompt: richText([
      `ある中学校の1年生の生徒数は ${n1} 人、2年生の生徒数は ${n2} 人、3年生の生徒数は ${n3} 人です。それぞれの学年で通学時間を調べて平均を求めると、1年生は ${m1.toFixed(1)} 分、2年生は ${m2.toFixed(1)} 分、3年生は ${m3.toFixed(1)} 分でした。生徒全体の通学時間の平均は何分ですか。（数値のみ）`
    ]),
    answer: String(avg),
    answerMath: math([mn(avg), mo(" 分")]),
    answerType: "number",
    placeholder: "例: 24.2",
    explanation: richText([
      "全体の合計時間を全体の人数でわります。",
      math([mfrac([mn(sum)], [mn(totalN)]), mo("="), mn(avg), mo(" 分")])
    ])
  };

  // (20) 5つの正の整数の平均がMのとき、最大値
  const count = pick([4, 5, 6]);
  const mean = randInt(1000, 2026);
  const maxVal = count * mean - (count - 1);

  const q20 = {
    num: 20, section: 9, category: "平均値と最大値",
    prompt: richText([
      `Aさんは ${count} つの正の整数を思い浮かべました。これらの数の平均値は ${mean} です。このとき、Aさんが思い浮かべた可能性がある数の最大値を求めなさい。ただし、${count} つの数に同じ数があってもよいものとします。`
    ]),
    answer: String(maxVal),
    answerMath: math([mn(maxVal)]),
    answerType: "number",
    placeholder: "例: 10101",
    explanation: richText([
      `${count} つの数の合計は `, math([mn(mean), mo("×"), mn(count), mo("="), mn(mean * count)]),
      `。1つの数を最大にするには、残りの ${count - 1} 個を最小の正の整数 1 にすればよいので、`,
      math([mn(mean * count), mo("−"), mn(count - 1), mo("="), mn(maxVal)])
    ])
  };

  return {
    lead: richText(["次の問いに答えなさい。（整理技能）"]),
    questions: [q19, q20]
  };
}

export function generateStage2Exam() {
  const sections = [
    genSection1(),
    genSection2(),
    genSection3(),
    genSection4(),
    genSection5(),
    genSection6(),
    genSection7(),
    genSection8(),
    genSection9()
  ];
  return sections;
}

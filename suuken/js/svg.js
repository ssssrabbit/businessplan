// Dynamic SVG diagram generators for Suken Grade 3 problems
const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}, children = []) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, v);
  }
  for (const c of children) {
    if (typeof c === "string" || typeof c === "number") {
      node.appendChild(document.createTextNode(String(c)));
    } else if (c) {
      node.appendChild(c);
    }
  }
  return node;
}

// 1次 (26): Parallel lines l // m with transversal and triangle/angle
export function drawParallelLinesDiagram(extTopAngle, bottomAngle, unknownLabel = "x") {
  const w = 280, h = 175;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, class: "problem-svg", role: "img", "aria-label": "平行線と角の図" });

  // Parallel lines l and m
  svg.appendChild(svgEl("line", { x1: 30, y1: 68, x2: 260, y2: 68, stroke: "#1e293b", "stroke-width": 2 }));
  svg.appendChild(svgEl("line", { x1: 30, y1: 128, x2: 260, y2: 128, stroke: "#1e293b", "stroke-width": 2 }));
  svg.appendChild(svgEl("text", { x: 14, y: 72, class: "svg-italic" }, ["ℓ"]));
  svg.appendChild(svgEl("text", { x: 12, y: 132, class: "svg-italic" }, ["m"]));

  // Transversal line going from top-left (70, 22) through (98, 68) and (135, 128) to (152, 156)
  svg.appendChild(svgEl("line", { x1: 65, y1: 20, x2: 158, y2: 162, stroke: "#1e293b", "stroke-width": 2 }));
  // Second line forming triangle on line l: from (70, 28) to (205, 68) extended to (232, 76)
  svg.appendChild(svgEl("line", { x1: 64, y1: 26, x2: 225, y2: 74, stroke: "#1e293b", "stroke-width": 2 }));

  // Angle arcs & labels
  // Top vertex approx (72, 28) -> x
  svg.appendChild(svgEl("path", { d: "M 82 36 A 14 14 0 0 1 78 44", fill: "none", stroke: "#2563eb", "stroke-width": 1.6 }));
  svg.appendChild(svgEl("text", { x: 88, y: 44, class: "svg-label-blue" }, [unknownLabel]));

  // Exterior obtuse angle on line l at (205, 68)
  svg.appendChild(svgEl("path", { d: "M 190 63 A 16 16 0 0 1 221 68", fill: "none", stroke: "#dc2626", "stroke-width": 1.6 }));
  svg.appendChild(svgEl("text", { x: 196, y: 46, class: "svg-label" }, [`${extTopAngle}°`]));

  // Bottom acute angle on line m at (135, 128)
  svg.appendChild(svgEl("path", { d: "M 152 128 A 17 17 0 0 1 144 142", fill: "none", stroke: "#dc2626", "stroke-width": 1.6 }));
  svg.appendChild(svgEl("text", { x: 155, y: 147, class: "svg-label" }, [`${bottomAngle}°`]));

  return svg;
}

// 1次 (30): Circle O with inscribed triangle ABC and angle OCB (or OAB)
export function drawCircleAngleDiagram(givenAngle, givenLabel = "∠OCB") {
  const w = 220, h = 190;
  const cx = 110, cy = 98, r = 74;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, class: "problem-svg", role: "img", "aria-label": "円周角の図" });

  // Circle
  svg.appendChild(svgEl("circle", { cx, cy, r, fill: "none", stroke: "#1e293b", "stroke-width": 2 }));
  // Center O
  svg.appendChild(svgEl("circle", { cx, cy, r: 2.5, fill: "#1e293b" }));
  svg.appendChild(svgEl("text", { x: cx - 5, y: cy - 8, class: "svg-label" }, ["O"]));

  // Points A (top-right), B (bottom-left), C (bottom-right)
  const rad = (deg) => (deg * Math.PI) / 180;
  const pt = (deg) => ({ x: cx + r * Math.cos(rad(deg)), y: cy + r * Math.sin(rad(deg)) });
  const A = pt(-62);
  const B = pt(152);
  const C = pt(28);

  // Triangle ABC & radii OB, OC
  svg.appendChild(svgEl("polygon", {
    points: `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`,
    fill: "none", stroke: "#1e293b", "stroke-width": 2
  }));
  svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: B.x, y2: B.y, stroke: "#1e293b", "stroke-width": 1.7 }));
  svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: C.x, y2: C.y, stroke: "#1e293b", "stroke-width": 1.7 }));

  // Labels A, B, C
  svg.appendChild(svgEl("text", { x: A.x + 5, y: A.y - 6, class: "svg-label" }, ["A"]));
  svg.appendChild(svgEl("text", { x: B.x - 16, y: B.y + 8, class: "svg-label" }, ["B"]));
  svg.appendChild(svgEl("text", { x: C.x + 8, y: C.y + 8, class: "svg-label" }, ["C"]));

  // Angle x at A
  svg.appendChild(svgEl("text", { x: A.x - 11, y: A.y + 22, class: "svg-label-blue" }, ["x"]));

  // Given angle at C (between OC and BC)
  svg.appendChild(svgEl("text", { x: C.x - 42, y: C.y - 8, class: "svg-label" }, [`${givenAngle}°`]));

  return svg;
}

// 2次 (1)-(2): Rectangle a x b and Square c x c
export function drawRectAndSquareDiagram(v1 = "a", v2 = "b", v3 = "c") {
  const w = 290, h = 130;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, class: "problem-svg", role: "img", "aria-label": "長方形と正方形の図" });

  // Rectangle
  svg.appendChild(svgEl("rect", { x: 45, y: 38, width: 92, height: 64, fill: "#f8fafc", stroke: "#1e293b", "stroke-width": 2 }));
  svg.appendChild(svgEl("text", { x: 8, y: 74, class: "svg-label" }, [`${v1} cm`]));
  svg.appendChild(svgEl("text", { x: 76, y: 26, class: "svg-label" }, [`${v2} cm`]));

  // Square
  svg.appendChild(svgEl("rect", { x: 175, y: 30, width: 72, height: 72, fill: "#f8fafc", stroke: "#1e293b", "stroke-width": 2 }));
  svg.appendChild(svgEl("text", { x: 196, y: 20, class: "svg-label" }, [`${v3} cm`]));

  return svg;
}

// 2次 (3)-(4): Regular Octahedron ABCDEF (two square pyramids)
export function drawOctahedronDiagram(baseSide, height) {
  const w = 240, h = 230;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, class: "problem-svg", role: "img", "aria-label": "正八面体ABCDEFの図" });

  const A = { x: 120, y: 22 };
  const F = { x: 120, y: 208 };
  const B = { x: 44, y: 120 };
  const C = { x: 142, y: 138 };
  const D = { x: 196, y: 108 };
  const E = { x: 98, y: 92 };
  const O = { x: 120, y: 115 };

  const line = (p, q, dashed = false) =>
    svgEl("line", {
      x1: p.x, y1: p.y, x2: q.x, y2: q.y,
      stroke: "#1e293b", "stroke-width": 1.8,
      ...(dashed ? { "stroke-dasharray": "4,3" } : {})
    });

  // Back dashed edges
  svg.appendChild(line(A, E, true));
  svg.appendChild(line(F, E, true));
  svg.appendChild(line(B, E, true));
  svg.appendChild(line(E, D, true));
  svg.appendChild(line(B, D, true));
  svg.appendChild(line(A, O, true));

  // Front solid edges
  svg.appendChild(line(A, B));
  svg.appendChild(line(A, C));
  svg.appendChild(line(A, D));
  svg.appendChild(line(F, B));
  svg.appendChild(line(F, C));
  svg.appendChild(line(F, D));
  svg.appendChild(line(B, C));
  svg.appendChild(line(C, D));

  // Right angle mark at O
  svg.appendChild(svgEl("polyline", { points: `${O.x},${O.y - 8} ${O.x + 8},${O.y - 8} ${O.x + 8},${O.y}`, fill: "none", stroke: "#475569", "stroke-width": 1.2 }));

  // Vertex labels
  svg.appendChild(svgEl("text", { x: A.x - 4, y: A.y - 6, class: "svg-label" }, ["A"]));
  svg.appendChild(svgEl("text", { x: B.x - 14, y: B.y + 4, class: "svg-label" }, ["B"]));
  svg.appendChild(svgEl("text", { x: C.x - 2, y: C.y + 16, class: "svg-label" }, ["C"]));
  svg.appendChild(svgEl("text", { x: D.x + 6, y: D.y + 4, class: "svg-label" }, ["D"]));
  svg.appendChild(svgEl("text", { x: E.x - 12, y: E.y - 4, class: "svg-label" }, ["E"]));
  svg.appendChild(svgEl("text", { x: F.x - 4, y: F.y + 16, class: "svg-label" }, ["F"]));

  // Dimensions
  svg.appendChild(svgEl("text", { x: 52, y: 66, class: "svg-label-blue" }, [`高さ ${height}cm`]));
  svg.appendChild(svgEl("text", { x: 164, y: 136, class: "svg-label-blue" }, [`${baseSide}cm`]));

  return svg;
}

// 2次 (10)-(12): Parallelogram ABCD with diagonal AC and points E, F
export function drawParallelogramDiagram() {
  const w = 260, h = 150;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, class: "problem-svg", role: "img", "aria-label": "平行四辺形ABCDの図" });

  const A = { x: 64, y: 26 };
  const D = { x: 224, y: 26 };
  const C = { x: 184, y: 120 };
  const B = { x: 24, y: 120 };
  const E = { x: A.x + (C.x - A.x) / 3, y: A.y + (C.y - A.y) / 3 };
  const F = { x: A.x + (2 * (C.x - A.x)) / 3, y: A.y + (2 * (C.y - A.y)) / 3 };

  svg.appendChild(svgEl("polygon", {
    points: `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y} ${D.x},${D.y}`,
    fill: "#f8fafc", stroke: "#1e293b", "stroke-width": 2
  }));
  svg.appendChild(svgEl("line", { x1: A.x, y1: A.y, x2: C.x, y2: C.y, stroke: "#1e293b", "stroke-width": 1.6 }));
  svg.appendChild(svgEl("line", { x1: B.x, y1: B.y, x2: E.x, y2: E.y, stroke: "#2563eb", "stroke-width": 1.8 }));
  svg.appendChild(svgEl("line", { x1: D.x, y1: D.y, x2: F.x, y2: F.y, stroke: "#2563eb", "stroke-width": 1.8 }));

  svg.appendChild(svgEl("text", { x: A.x - 12, y: A.y - 4, class: "svg-label" }, ["A"]));
  svg.appendChild(svgEl("text", { x: B.x - 14, y: B.y + 12, class: "svg-label" }, ["B"]));
  svg.appendChild(svgEl("text", { x: C.x + 6, y: C.y + 12, class: "svg-label" }, ["C"]));
  svg.appendChild(svgEl("text", { x: D.x + 6, y: D.y - 4, class: "svg-label" }, ["D"]));
  svg.appendChild(svgEl("text", { x: E.x + 6, y: E.y - 4, class: "svg-label" }, ["E"]));
  svg.appendChild(svgEl("text", { x: F.x - 14, y: F.y + 14, class: "svg-label" }, ["F"]));

  return svg;
}

// 2次 (15)-(17): Parabola y = ax^2 with points A(xA, yA) and B(xB, ?)
export function drawParabolaDiagram(isUpward, xA, yA, xB) {
  const w = 230, h = 200;
  const ox = 115, oy = isUpward ? 165 : 35;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, class: "problem-svg", role: "img", "aria-label": "二次関数のグラフ" });

  // Axes
  svg.appendChild(svgEl("line", { x1: 20, y1: oy, x2: 210, y2: oy, stroke: "#475569", "stroke-width": 1.5 }));
  svg.appendChild(svgEl("line", { x1: ox, y1: 15, x2: ox, y2: 185, stroke: "#475569", "stroke-width": 1.5 }));
  svg.appendChild(svgEl("text", { x: 206, y: oy + 14, class: "svg-italic" }, ["x"]));
  svg.appendChild(svgEl("text", { x: ox - 14, y: 22, class: "svg-italic" }, ["y"]));
  svg.appendChild(svgEl("text", { x: ox - 14, y: oy + (isUpward ? 15 : -6), class: "svg-label" }, ["O"]));

  // Curve
  const maxAbsX = Math.max(Math.abs(xA), Math.abs(xB)) + 1.2;
  const sx = 75 / maxAbsX;
  const a = yA / (xA * xA);
  const maxAbsY = Math.abs(a) * maxAbsX * maxAbsX;
  const sy = 125 / maxAbsY;

  let pathD = "";
  for (let i = -30; i <= 30; i++) {
    const xv = (i / 30) * maxAbsX;
    const yv = a * xv * xv;
    const px = ox + xv * sx;
    const py = oy - yv * sy;
    pathD += (i === -30 ? "M" : "L") + ` ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  svg.appendChild(svgEl("path", { d: pathD, fill: "none", stroke: "#1e293b", "stroke-width": 2 }));

  // Point A
  const pAx = ox + xA * sx;
  const pAy = oy - yA * sy;
  svg.appendChild(svgEl("line", { x1: pAx, y1: oy, x2: pAx, y2: pAy, stroke: "#94a3b8", "stroke-dasharray": "3,3" }));
  svg.appendChild(svgEl("line", { x1: ox, y1: pAy, x2: pAx, y2: pAy, stroke: "#94a3b8", "stroke-dasharray": "3,3" }));
  svg.appendChild(svgEl("circle", { cx: pAx, cy: pAy, r: 3.5, fill: "#2563eb" }));
  svg.appendChild(svgEl("text", { x: pAx + (xA > 0 ? 6 : -16), y: pAy, class: "svg-label-blue" }, ["A"]));
  svg.appendChild(svgEl("text", { x: pAx - 6, y: oy + (isUpward ? 15 : -6), class: "svg-label" }, [String(xA)]));
  svg.appendChild(svgEl("text", { x: ox + (xA > 0 ? -24 : 6), y: pAy + 4, class: "svg-label" }, [String(yA)]));

  // Point B
  const yB = a * xB * xB;
  const pBx = ox + xB * sx;
  const pBy = oy - yB * sy;
  svg.appendChild(svgEl("line", { x1: pBx, y1: oy, x2: pBx, y2: pBy, stroke: "#94a3b8", "stroke-dasharray": "3,3" }));
  svg.appendChild(svgEl("circle", { cx: pBx, cy: pBy, r: 3.5, fill: "#dc2626" }));
  svg.appendChild(svgEl("text", { x: pBx + (xB > 0 ? 6 : -16), y: pBy, class: "svg-label" }, ["B"]));
  svg.appendChild(svgEl("text", { x: pBx - 8, y: oy + (isUpward ? 15 : -6), class: "svg-label" }, [String(xB)]));

  return svg;
}

// 2次 (18): Right triangle ABC with angle A = 90 deg
export function drawRightTriangleDiagram(ab, ac) {
  const w = 240, h = 140;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, class: "problem-svg", role: "img", "aria-label": "直角三角形ABCの図" });

  const A = { x: 100, y: 26 };
  const B = { x: 36, y: 112 };
  const C = { x: 204, y: 112 };

  svg.appendChild(svgEl("polygon", {
    points: `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`,
    fill: "#f8fafc", stroke: "#1e293b", "stroke-width": 2
  }));

  // Right angle marker at A (rotated)
  svg.appendChild(svgEl("polyline", { points: "93,35 102,42 109,33", fill: "none", stroke: "#1e293b", "stroke-width": 1.4 }));

  svg.appendChild(svgEl("text", { x: A.x - 4, y: A.y - 8, class: "svg-label" }, ["A"]));
  svg.appendChild(svgEl("text", { x: B.x - 14, y: B.y + 8, class: "svg-label" }, ["B"]));
  svg.appendChild(svgEl("text", { x: C.x + 6, y: C.y + 8, class: "svg-label" }, ["C"]));

  if (ab && ac) {
    svg.appendChild(svgEl("text", { x: 46, y: 66, class: "svg-label-blue" }, [`${ab}cm`]));
    svg.appendChild(svgEl("text", { x: 158, y: 66, class: "svg-label-blue" }, [`${ac}cm`]));
  }

  return svg;
}

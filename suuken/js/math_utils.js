// Shared math utilities for random problem generation (with deterministic seeded PRNG)

let _rngState = Date.now() >>> 0;

export function setRandomSeed(seed) {
  _rngState = (Number(seed) >>> 0) || 1;
}

export function createRandomSeed() {
  return Math.floor(100000 + Math.random() * 900000);
}

function nextRand() {
  // mulberry32 PRNG
  let t = (_rngState += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randInt(min, max) {
  return Math.floor(nextRand() * (max - min + 1)) + min;
}

export function randNonZero(min, max) {
  let v = 0;
  while (v === 0) v = randInt(min, max);
  return v;
}

export function pick(arr) {
  return arr[Math.floor(nextRand() * arr.length)];
}

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a || 1;
}

export function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

export function reduceFrac(num, den) {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  return [num / g, den / g];
}

// Returns [outside, inside] such that sqrt(n) = outside * sqrt(inside)
export function simplifySqrt(n) {
  let outside = 1;
  let inside = n;
  for (let d = 2; d * d <= inside; d++) {
    while (inside % (d * d) === 0) {
      outside *= d;
      inside /= d * d;
    }
  }
  return [outside, inside];
}

// Format fraction string for grading
export function fracStr(num, den) {
  const [n, d] = reduceFrac(num, den);
  return d === 1 ? String(n) : `${n}/${d}`;
}

// Format sqrt term string for grading (e.g. 2√3, -√5, 4)
export function sqrtStr(coeff, rad) {
  if (coeff === 0) return "0";
  if (rad === 1) return String(coeff);
  if (coeff === 1) return `√${rad}`;
  if (coeff === -1) return `-√${rad}`;
  return `${coeff}√${rad}`;
}

// Format polynomial string in x (descending degree) for grading
export function polyXStr(a2, a1, a0) {
  const parts = [];
  if (a2 !== 0) {
    parts.push(a2 === 1 ? "x^2" : a2 === -1 ? "-x^2" : `${a2}x^2`);
  }
  if (a1 !== 0) {
    const sign = a1 > 0 && parts.length > 0 ? "+" : "";
    const body = a1 === 1 ? "x" : a1 === -1 ? "-x" : `${a1}x`;
    parts.push(`${sign}${body}`);
  }
  if (a0 !== 0 || parts.length === 0) {
    const sign = a0 > 0 && parts.length > 0 ? "+" : "";
    parts.push(`${sign}${a0}`);
  }
  return parts.join("");
}

// Format linear expression ax + by + c for grading
export function linearXYStr(a, b, c = 0) {
  const parts = [];
  if (a !== 0) {
    parts.push(a === 1 ? "x" : a === -1 ? "-x" : `${a}x`);
  }
  if (b !== 0) {
    const sign = b > 0 && parts.length > 0 ? "+" : "";
    const body = b === 1 ? "y" : b === -1 ? "-y" : `${b}y`;
    parts.push(`${sign}${body}`);
  }
  if (c !== 0 || parts.length === 0) {
    const sign = c > 0 && parts.length > 0 ? "+" : "";
    parts.push(`${sign}${c}`);
  }
  return parts.join("");
}

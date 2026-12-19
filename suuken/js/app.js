import { parsePreviewToMathML } from "./mathml.js";
import { STAGE1_SECTIONS, generateStage1Exam } from "./generators/stage1.js";
import { generateStage2Exam } from "./generators/stage2.js";
import { gradeQuestion } from "./grader.js";
import { setRandomSeed, createRandomSeed } from "./math_utils.js";

const STAGE_META = {
  1: {
    name: "1次：計算技能検定",
    total: 30,
    minutes: 50,
    passRate: 0.7,
    passCount: 21,
    calcAllowed: false,
    specsText: "1次：全30問 / 検定時間 50分 / 合格基準 70%程度（21問以上） / 電卓不可"
  },
  2: {
    name: "2次：数理技能検定",
    total: 20,
    minutes: 60,
    passRate: 0.6,
    passCount: 12,
    calcAllowed: true,
    specsText: "2次：全20問 / 検定時間 60分 / 合格基準 60%程度（12問以上） / 電卓使用可"
  }
};

let currentStage = 1;
let currentSeed = createRandomSeed();
let currentQuestions = []; // flat list of question objects
let currentSections = [];  // for stage 2 sections or stage 1 groups
let userAnswers = {};      // { [qNum]: string }
let isGraded = false;

let timerInterval = null;
let remainingSeconds = 50 * 60;
let timerRunning = false;

const examContainer = document.getElementById("exam-container");
const examSpecsEl = document.getElementById("exam-specs");
const progressPillEl = document.getElementById("progress-pill");
const sharePanelEl = document.getElementById("share-panel");
const resultPanelEl = document.getElementById("result-panel");
const timerDisplayEl = document.getElementById("timer-display");
const timerToggleBtn = document.getElementById("btn-timer-toggle");

function encodeBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeBase64Url(b64) {
  const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
  const norm = b64.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const bin = atob(norm);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function buildShareUrl() {
  const compactAns = {};
  for (const [k, v] of Object.entries(userAnswers)) {
    if (String(v).trim() !== "") compactAns[k] = v;
  }
  const params = new URLSearchParams();
  params.set("stage", String(currentStage));
  params.set("seed", String(currentSeed));
  params.set("rem", String(remainingSeconds));
  if (isGraded) params.set("graded", "1");
  if (Object.keys(compactAns).length > 0) {
    params.set("ans", encodeBase64Url(JSON.stringify(compactAns)));
  }
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}?${params.toString()}`;
}

function readSharedStateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const seedRaw = params.get("seed");
  if (!seedRaw) return null;
  const stage = params.get("stage") === "2" ? 2 : 1;
  const seed = Number(seedRaw) || createRandomSeed();
  const remParam = params.get("rem");
  const rem = remParam !== null && !Number.isNaN(Number(remParam)) ? Number(remParam) : null;
  const graded = params.get("graded") === "1";
  let answers = {};
  const ansParam = params.get("ans");
  if (ansParam) {
    try {
      answers = JSON.parse(decodeBase64Url(ansParam)) || {};
    } catch {
      answers = {};
    }
  }
  return { stage, seed, rem, graded, answers };
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerRunning = false;
  timerToggleBtn.textContent = "開始";
}

function resetTimer(minutes) {
  stopTimer();
  remainingSeconds = minutes * 60;
  timerDisplayEl.textContent = formatTime(remainingSeconds);
  timerDisplayEl.classList.remove("warning");
}

function toggleTimer() {
  if (timerRunning) {
    stopTimer();
    return;
  }
  timerRunning = true;
  timerToggleBtn.textContent = "一時停止";
  timerInterval = setInterval(() => {
    if (remainingSeconds > 0) {
      remainingSeconds--;
      timerDisplayEl.textContent = formatTime(remainingSeconds);
      if (remainingSeconds <= 300) {
        timerDisplayEl.classList.add("warning");
      }
    } else {
      stopTimer();
      alert("検定時間が終了しました。採点を行います。");
      gradeExam();
    }
  }, 1000);
}

function updateProgress() {
  const total = STAGE_META[currentStage].total;
  const answered = currentQuestions.filter((q) => (userAnswers[q.num] || "").trim() !== "").length;
  progressPillEl.textContent = `解答: ${answered} / ${total}`;
}

function buildQuestionCard(q) {
  const card = document.createElement("div");
  card.className = "question-card";
  card.id = `q-card-${q.num}`;

  const top = document.createElement("div");
  top.className = "q-top";
  top.innerHTML = `<span class="q-num">(${q.num})</span><span class="q-cat">${q.category}</span>`;
  card.appendChild(top);

  const body = document.createElement("div");
  body.className = "q-body";

  const promptWrap = document.createElement("div");
  promptWrap.className = "q-prompt";
  promptWrap.appendChild(q.prompt);
  body.appendChild(promptWrap);

  if (q.extraElement) {
    const extraWrap = document.createElement("div");
    extraWrap.className = "q-extra";
    extraWrap.appendChild(q.extraElement);
    body.appendChild(extraWrap);
  }
  card.appendChild(body);

  const answerArea = document.createElement("div");
  answerArea.className = "answer-area";

  if (q.answerType === "choice-single" || q.answerType === "choice-multi") {
    const grid = document.createElement("div");
    grid.className = "choices-grid";
    const inputType = q.answerType === "choice-single" ? "radio" : "checkbox";
    const circled = ["①", "②", "③", "④", "⑤", "⑥"];

    q.choices.forEach((ch, idx) => {
      const label = document.createElement("label");
      label.className = "choice-item";

      const input = document.createElement("input");
      input.type = inputType;
      input.name = `q-${q.num}`;
      input.value = ch.id;
      const savedVal = userAnswers[q.num] || "";
      if (inputType === "radio" && savedVal === ch.id) {
        input.checked = true;
      } else if (inputType === "checkbox" && savedVal.split(",").includes(ch.id)) {
        input.checked = true;
      }
      input.addEventListener("change", () => {
        if (inputType === "radio") {
          userAnswers[q.num] = ch.id;
        } else {
          const checked = Array.from(grid.querySelectorAll("input:checked")).map((el) => el.value);
          userAnswers[q.num] = checked.join(",");
        }
        updateProgress();
      });

      label.appendChild(input);
      if (/^[1-6]$/.test(ch.id)) {
        const prefix = document.createElement("span");
        prefix.textContent = circled[idx] || ch.id;
        prefix.style.fontWeight = "700";
        label.appendChild(prefix);
      } else if (/^[あ-こ]$/.test(ch.id)) {
        const prefix = document.createElement("span");
        prefix.textContent = `${ch.id}`;
        prefix.style.fontWeight = "700";
        label.appendChild(prefix);
      }

      if (ch.labelMath) {
        label.appendChild(ch.labelMath.cloneNode(true));
      } else if (ch.labelText) {
        const span = document.createElement("span");
        span.textContent = ch.labelText;
        label.appendChild(span);
      }
      grid.appendChild(label);
    });
    answerArea.appendChild(grid);
  } else {
    const row = document.createElement("div");
    row.className = "input-row";

    const input = document.createElement("input");
    input.type = "text";
    input.className = "answer-input";
    input.placeholder = q.placeholder || "解答を入力";
    input.setAttribute("aria-label", `問題 ${q.num} の解答`);

    const preview = document.createElement("div");
    preview.className = "preview-line";

    const updateInput = () => {
      userAnswers[q.num] = input.value;
      updateProgress();
      preview.innerHTML = "";
      if (input.value.trim()) {
        const lbl = document.createElement("span");
        lbl.textContent = "プレビュー:";
        preview.appendChild(lbl);
        const mml = parsePreviewToMathML(input.value);
        if (mml) preview.appendChild(mml);
      }
    };

    input.addEventListener("input", updateInput);
    row.appendChild(input);

    if (userAnswers[q.num]) {
      input.value = userAnswers[q.num];
      const mml = parsePreviewToMathML(input.value);
      if (mml) {
        const lbl = document.createElement("span");
        lbl.textContent = "プレビュー:";
        preview.appendChild(lbl);
        preview.appendChild(mml);
      }
    }

    // Quick math symbol buttons
    const symBar = document.createElement("div");
    symBar.className = "symbol-bar";
    const syms = ["√", "±", "^2", "/", "<="];
    syms.forEach((sym) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sym-btn";
      btn.textContent = sym === "<=" ? "≦" : sym;
      btn.addEventListener("click", () => {
        const start = input.selectionStart ?? input.value.length;
        const end = input.selectionEnd ?? input.value.length;
        input.value = input.value.slice(0, start) + sym + input.value.slice(end);
        input.focus();
        input.setSelectionRange(start + sym.length, start + sym.length);
        updateInput();
      });
      symBar.appendChild(btn);
    });
    row.appendChild(symBar);

    answerArea.appendChild(row);
    answerArea.appendChild(preview);
  }

  card.appendChild(answerArea);

  const fb = document.createElement("div");
  fb.className = "q-feedback hidden";
  fb.id = `q-fb-${q.num}`;
  card.appendChild(fb);

  return card;
}

function renderExam() {
  examContainer.innerHTML = "";
  resultPanelEl.classList.add("hidden");
  resultPanelEl.className = "result-panel hidden";
  isGraded = false;

  const meta = STAGE_META[currentStage];
  examSpecsEl.textContent = meta.specsText;

  if (currentStage === 1) {
    STAGE1_SECTIONS.forEach((sec) => {
      const secBlock = document.createElement("section");
      secBlock.className = "section-block";

      const header = document.createElement("div");
      header.className = "section-header";
      const h2 = document.createElement("h2");
      h2.className = "section-title";
      const box = document.createElement("span");
      box.className = "section-box-num";
      box.textContent = sec.id;
      h2.appendChild(box);
      h2.appendChild(document.createTextNode(sec.title.replace(/^\d+\s*/, "")));
      header.appendChild(h2);
      secBlock.appendChild(header);

      const qs = currentQuestions.filter((q) => q.num >= sec.range[0] && q.num <= sec.range[1]);
      qs.forEach((q) => secBlock.appendChild(buildQuestionCard(q)));
      examContainer.appendChild(secBlock);
    });
  } else {
    currentSections.forEach((sec, idx) => {
      const secBlock = document.createElement("section");
      secBlock.className = "section-block";

      const header = document.createElement("div");
      header.className = "section-header";

      const titleWrap = document.createElement("div");
      titleWrap.className = "section-title";
      const box = document.createElement("span");
      box.className = "section-box-num";
      box.textContent = idx + 1;
      titleWrap.appendChild(box);
      titleWrap.appendChild(sec.lead);
      header.appendChild(titleWrap);

      if (sec.diagram) {
        header.appendChild(sec.diagram);
      }
      secBlock.appendChild(header);

      if (sec.extraBox) {
        secBlock.appendChild(sec.extraBox);
      }

      sec.questions.forEach((q) => secBlock.appendChild(buildQuestionCard(q)));
      examContainer.appendChild(secBlock);
    });
  }

  updateProgress();
}

function generateNewExam(stage = currentStage, options = {}) {
  currentStage = stage;
  currentSeed = options.seed || createRandomSeed();
  userAnswers = options.answers ? { ...options.answers } : {};
  const meta = STAGE_META[currentStage];
  resetTimer(meta.minutes);
  if (typeof options.rem === "number") {
    remainingSeconds = Math.max(0, options.rem);
    timerDisplayEl.textContent = formatTime(remainingSeconds);
    if (remainingSeconds <= 300) timerDisplayEl.classList.add("warning");
  }
  sharePanelEl.classList.add("hidden");

  setRandomSeed(currentSeed);
  if (currentStage === 1) {
    currentQuestions = generateStage1Exam();
    currentSections = [];
  } else {
    currentSections = generateStage2Exam();
    currentQuestions = currentSections.flatMap((s) => s.questions);
  }
  renderExam();
  if (!options.keepUrl && window.location.search) {
    window.history.replaceState(null, "", window.location.pathname);
  }
}

async function shareProgress() {
  const url = buildShareUrl();
  window.history.replaceState(null, "", url);

  const meta = STAGE_META[currentStage];
  const answered = currentQuestions.filter((q) => (userAnswers[q.num] || "").trim() !== "").length;
  let summary = `【数学検定3級 想定問題】${meta.name}（問題ID: ${currentSeed}） 解答: ${answered}/${meta.total}問`;
  if (isGraded) {
    const correctCount = currentQuestions.filter((q) => gradeQuestion(q, userAnswers[q.num] || "")).length;
    summary = `【数学検定3級 想定問題】${meta.name}（問題ID: ${currentSeed}） 結果: ${correctCount}/${meta.total}問正解`;
  }

  let copied = false;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
    } catch {
      copied = false;
    }
  }

  sharePanelEl.classList.remove("hidden");
  sharePanelEl.innerHTML = "";

  const msg = document.createElement("div");
  msg.innerHTML = `<strong>${copied ? "共有URLをクリップボードにコピーしました！" : "共有URLを生成しました："}</strong> ${summary}`;
  sharePanelEl.appendChild(msg);

  const row = document.createElement("div");
  row.className = "share-panel-row";

  const urlInput = document.createElement("input");
  urlInput.type = "text";
  urlInput.readOnly = true;
  urlInput.className = "share-url-input";
  urlInput.value = url;
  urlInput.addEventListener("click", () => urlInput.select());
  row.appendChild(urlInput);

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "btn btn-sm btn-outline";
  copyBtn.textContent = "URLをコピー";
  copyBtn.addEventListener("click", async () => {
    urlInput.select();
    try {
      await navigator.clipboard.writeText(url);
      copyBtn.textContent = "コピー済み";
    } catch {
      document.execCommand("copy");
      copyBtn.textContent = "コピー済み";
    }
  });
  row.appendChild(copyBtn);

  if (navigator.share) {
    const nativeBtn = document.createElement("button");
    nativeBtn.type = "button";
    nativeBtn.className = "btn btn-sm btn-share";
    nativeBtn.textContent = "アプリで共有";
    nativeBtn.addEventListener("click", () => {
      navigator.share({ title: "数学検定3級 想定問題", text: summary, url }).catch(() => {});
    });
    row.appendChild(nativeBtn);
  }

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "btn btn-sm btn-outline";
  closeBtn.textContent = "閉じる";
  closeBtn.addEventListener("click", () => sharePanelEl.classList.add("hidden"));
  row.appendChild(closeBtn);

  sharePanelEl.appendChild(row);
  sharePanelEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function gradeExam() {
  stopTimer();
  isGraded = true;
  const meta = STAGE_META[currentStage];
  let correctCount = 0;

  currentQuestions.forEach((q) => {
    const userVal = userAnswers[q.num] || "";
    const ok = gradeQuestion(q, userVal);
    if (ok) correctCount++;

    const card = document.getElementById(`q-card-${q.num}`);
    const fb = document.getElementById(`q-fb-${q.num}`);
    card.classList.remove("is-correct", "is-wrong");
    card.classList.add(ok ? "is-correct" : "is-wrong");

    fb.classList.remove("hidden");
    fb.innerHTML = "";

    const statusLine = document.createElement("div");
    const badge = document.createElement("span");
    badge.className = `fb-status ${ok ? "ok" : "ng"}`;
    badge.textContent = ok ? "○ 正解" : "× 不正解";
    statusLine.appendChild(badge);

    if (!ok) {
      const yourSpan = document.createElement("span");
      yourSpan.textContent = `あなたの解答: ${userVal.trim() ? userVal : "（未解答）"}`;
      statusLine.appendChild(yourSpan);
    }
    fb.appendChild(statusLine);

    const ansLine = document.createElement("div");
    ansLine.className = "fb-answer";
    const ansLabel = document.createElement("strong");
    ansLabel.textContent = "模範解答：";
    ansLine.appendChild(ansLabel);
    ansLine.appendChild(q.answerMath.cloneNode(true));
    fb.appendChild(ansLine);

    if (q.explanation) {
      const expLine = document.createElement("div");
      expLine.className = "fb-exp";
      const expLabel = document.createElement("strong");
      expLabel.textContent = "解説：";
      expLine.appendChild(expLabel);
      expLine.appendChild(q.explanation.cloneNode(true));
      fb.appendChild(expLine);
    }
  });

  const rate = Math.round((correctCount / meta.total) * 1000) / 10;
  const passed = correctCount >= meta.passCount;
  const elapsed = meta.minutes * 60 - remainingSeconds;

  resultPanelEl.className = `result-panel ${passed ? "passed" : "failed"}`;
  resultPanelEl.innerHTML = `
    <div class="result-header">
      <div>
        <span class="result-badge">${passed ? "合格ライン到達！" : "もう一歩（不合格ライン）"}</span>
        <span class="result-meta" style="margin-left:10px;">${meta.name}</span>
      </div>
      <div class="result-score">${correctCount} / ${meta.total} 問（${rate}%）</div>
    </div>
    <div class="result-meta">
      合格基準：${meta.passCount}問以上（${Math.round(meta.passRate * 100)}%程度） ／ 所要時間：${formatTime(elapsed)}
    </div>
  `;
  resultPanelEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Event listeners
document.getElementById("tab-stage1").addEventListener("click", (e) => {
  document.getElementById("tab-stage1").classList.add("active");
  document.getElementById("tab-stage2").classList.remove("active");
  generateNewExam(1);
});

document.getElementById("tab-stage2").addEventListener("click", (e) => {
  document.getElementById("tab-stage2").classList.add("active");
  document.getElementById("tab-stage1").classList.remove("active");
  generateNewExam(2);
});

timerToggleBtn.addEventListener("click", toggleTimer);
document.getElementById("btn-new-exam").addEventListener("click", () => generateNewExam(currentStage));
document.getElementById("btn-new-exam-bottom").addEventListener("click", () => {
  generateNewExam(currentStage);
  window.scrollTo({ top: 0, behavior: "smooth" });
});
document.getElementById("btn-share").addEventListener("click", shareProgress);
document.getElementById("btn-share-bottom").addEventListener("click", shareProgress);
document.getElementById("btn-grade").addEventListener("click", gradeExam);
document.getElementById("btn-grade-bottom").addEventListener("click", gradeExam);

// Initial load (restore shared state if present in URL)
const shared = readSharedStateFromUrl();
if (shared) {
  if (shared.stage === 2) {
    document.getElementById("tab-stage2").classList.add("active");
    document.getElementById("tab-stage1").classList.remove("active");
  }
  generateNewExam(shared.stage, {
    seed: shared.seed,
    answers: shared.answers,
    rem: shared.rem,
    keepUrl: true
  });
  if (shared.graded) {
    gradeExam();
  }
} else {
  generateNewExam(1);
}

// Register Service Worker for PWA offline support
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.warn("ServiceWorker registration failed:", err);
    });
  });
}

(function () {
  const { CATEGORIES, CATEGORY_MAP, EXAM_OVERVIEW, FORMULA_CARDS, INITIAL_QUESTIONS } =
    window.EXAM_DATA;
  const PAST_EXAM_QUESTIONS = window.PAST_EXAM_QUESTIONS || [];
  const PAST_EXAM_YEARS = window.PAST_EXAM_YEARS || [];
  const RELATED_LAWS = window.RELATED_LAWS || [];
  let GLOSSARY_CARDS = window.GLOSSARY_CARDS || [];
  const Storage = window.ExamStorage;

  const FONT_SCALE_KEY = 'lhinvestigator_font_scale_v1';
  const FONT_SCALES = [
    { label: '小', value: 0.85 },
    { label: '中', value: 1 },
    { label: '大', value: 1.15 },
    { label: '特大', value: 1.3 },
  ];

  function loadFontScale() {
    try {
      const v = parseFloat(localStorage.getItem(FONT_SCALE_KEY) || '1');
      if (FONT_SCALES.some((s) => s.value === v)) return v;
    } catch (_) {}
    return 1;
  }

  function applyFontScale(val) {
    document.documentElement.style.fontSize = (16 * val) + 'px';
    document.documentElement.style.setProperty('--font-scale', String(val));
    try {
      localStorage.setItem(FONT_SCALE_KEY, String(val));
    } catch (_) {}
  }

  const state = {
    store: Storage.loadStore(),
    fontScale: loadFontScale(),
    activeTab: 'dashboard', // 'dashboard' | 'study' | 'reference' | 'manage'
    // Study launcher filters
    studySource: 'all', // 'all' | 'past' | 'predicted'
    studyShuffle: true,
    // Reference filter
    refCategory: 'all',
    lawFilter: 'all',
    lawSearch: '',
    glossaryFilter: 'all',
    glossarySearch: '',
    // Manager state
    mgrSearch: '',
    mgrCategory: 'all',
    mgrShowForm: false,
    mgrToast: '',
    // Active quiz session: null or { mode: 'study' | 'weakness' | 'mock', title, questions, index, selected, submitted, results, mockAnswers, completed, expandedReviewIds, startTs, qStartTs }
    quiz: null,
    // Calc pad
    calcOpen: false,
    calcExpr: '',
    calcResult: '',
    calcMemo: '',
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightLawKeywords(text, keywords) {
    let html = escapeHtml(text);
    if (!Array.isArray(keywords) || keywords.length === 0) return html;
    // Sort longest first so longer phrases match before shorter substrings
    const sorted = keywords
      .slice()
      .filter((k) => k && k.trim())
      .sort((a, b) => b.length - a.length)
      .map((k) => escapeHtml(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (sorted.length === 0) return html;
    const re = new RegExp('(' + sorted.join('|') + ')', 'g');
    return html.replace(re, '<strong class="law-kw">$1</strong>');
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function findMatchingLawArticles(text) {
    if (!text || !RELATED_LAWS || RELATED_LAWS.length === 0) return [];
    const norm = String(text).replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0));
    const lawById = {};
    RELATED_LAWS.forEach((l) => { lawById[l.lawId] = l; });

    function resolveLawId(prefix, currentId) {
      if (!prefix) return currentId;
      if (prefix.indexOf('施行令') !== -1) return '324CO0000000322';
      if (prefix.indexOf('測量法') !== -1) return '324AC0000000188';
      if (prefix.indexOf('地理空間') !== -1) return '419AC1000000063';
      if (prefix.indexOf('調査士法') !== -1) return '325AC1000000228';
      if (prefix.indexOf('規則') !== -1) return '417M60000010018';
      if (prefix.indexOf('民法') !== -1) return '129AC0000000089';
      if (prefix.indexOf('区分所有') !== -1) return '337AC0000000069';
      if (prefix.indexOf('不動産登記法') !== -1) return '416AC0000000123';
      if (prefix === '法') return '416AC0000000123';
      return currentId;
    }

    const re = /(測量法施行令|測量法|地理空間情報活用推進基本法|土地家屋調査士法|調査士法|不動産登記規則|規則|不動産登記法|民法|建物の区分所有等に関する法律|区分所有法|法)?\s*第?\s*(\d+)\s*条(?:\s*の\s*(\d+))?/g;
    let currentLawId = '416AC0000000123';
    const seen = new Set();
    const results = [];
    let m;
    while ((m = re.exec(norm)) !== null) {
      if (m[1]) currentLawId = resolveLawId(m[1], currentLawId);
      const artNum = m[3] ? m[2] + '_' + m[3] : m[2];
      const law = lawById[currentLawId] || lawById['416AC0000000123'];
      if (!law) continue;
      const art = law.articles.find((a) => a.num === artNum);
      if (art) {
        const uid = law.lawId + ':' + art.num;
        if (!seen.has(uid)) {
          seen.add(uid);
          results.push({ uid: uid, law: law, article: art });
        }
      }
    }
    return results;
  }

  function getSortedGlossaryMatchers() {
    if (!GLOSSARY_CARDS || GLOSSARY_CARDS.length === 0) return [];
    const list = [];
    GLOSSARY_CARDS.forEach((g) => {
      const terms = [g.term].concat(Array.isArray(g.aliases) ? g.aliases : []);
      terms.forEach((t) => {
        if (t && t.length >= 2) {
          list.push({ needle: t, card: g });
        }
      });
    });
    list.sort((a, b) => b.needle.length - a.needle.length);
    return list;
  }

  function findLawMatchSpans(text) {
    if (!text || !RELATED_LAWS || RELATED_LAWS.length === 0) return [];
    const norm = String(text).replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0));
    const lawById = {};
    RELATED_LAWS.forEach((l) => { lawById[l.lawId] = l; });

    function resolveLawId(prefix, currentId) {
      if (!prefix) return currentId;
      if (prefix.indexOf('施行令') !== -1) return '324CO0000000322';
      if (prefix.indexOf('測量法') !== -1) return '324AC0000000188';
      if (prefix.indexOf('地理空間') !== -1) return '419AC1000000063';
      if (prefix.indexOf('調査士法') !== -1) return '325AC1000000228';
      if (prefix.indexOf('規則') !== -1) return '417M60000010018';
      if (prefix.indexOf('民法') !== -1) return '129AC0000000089';
      if (prefix.indexOf('区分所有') !== -1) return '337AC0000000069';
      if (prefix.indexOf('不動産登記法') !== -1) return '416AC0000000123';
      if (prefix === '法') return '416AC0000000123';
      return currentId;
    }

    const re = /(測量法施行令|測量法|地理空間情報活用推進基本法|土地家屋調査士法|調査士法|不動産登記規則|規則|不動産登記法|民法|建物の区分所有等に関する法律|区分所有法|法)?\s*第?\s*(\d+)\s*条(?:\s*の\s*(\d+))?/g;
    let currentLawId = '416AC0000000123';
    const spans = [];
    let m;
    while ((m = re.exec(norm)) !== null) {
      if (m[1]) currentLawId = resolveLawId(m[1], currentLawId);
      if (!m[1] && m[0].indexOf('第') === -1) continue;
      const artNum = m[3] ? m[2] + '_' + m[3] : m[2];
      const law = lawById[currentLawId] || lawById['416AC0000000123'];
      if (!law) continue;
      const art = law.articles.find((a) => a.num === artNum);
      if (art) {
        spans.push({
          start: m.index,
          end: m.index + m[0].length,
          type: 'law',
          uid: law.lawId + ':' + art.num,
        });
      }
    }
    return spans;
  }

  function renderRichTextSegment(text, keyPrefix, enableLinks) {
    if (!text) return '';
    if (!enableLinks) return escapeHtml(text);

    const str = String(text);
    const spans = findLawMatchSpans(str);
    const matchers = getSortedGlossaryMatchers();

    function overlaps(s, e) {
      for (let i = 0; i < spans.length; i++) {
        if (s < spans[i].end && e > spans[i].start) return true;
      }
      return false;
    }

    for (let i = 0; i < matchers.length; i++) {
      const m = matchers[i];
      let from = 0;
      while (from < str.length) {
        const idx = str.indexOf(m.needle, from);
        if (idx === -1) break;
        const end = idx + m.needle.length;
        if (!overlaps(idx, end)) {
          spans.push({
            start: idx,
            end: end,
            type: 'term',
            uid: m.card.id,
          });
        }
        from = end;
      }
    }

    if (spans.length === 0) return escapeHtml(str);
    spans.sort((a, b) => a.start - b.start);

    const activeLawKey = (state.quiz && state.quiz.activeLawKey) || null;
    const activeGlossaryKey = (state.quiz && state.quiz.activeGlossaryKey) || null;
    let out = '';
    let pos = 0;
    for (let i = 0; i < spans.length; i++) {
      const sp = spans[i];
      if (sp.start > pos) {
        out += escapeHtml(str.slice(pos, sp.start));
      }
      const rawSlice = str.slice(sp.start, sp.end);
      const k = keyPrefix + '::' + sp.uid;
      if (sp.type === 'law') {
        const isOpen = activeLawKey === k;
        out +=
          '<span role="button" tabindex="0" class="inline-law-text' + (isOpen ? ' is-open' : '') + '" data-toggle-inline-law="' + escapeHtml(k) + '">' +
          escapeHtml(rawSlice) +
          '</span>';
      } else {
        const isOpen = activeGlossaryKey === k;
        out +=
          '<span role="button" tabindex="0" class="inline-term-text' + (isOpen ? ' is-open' : '') + '" data-toggle-inline-glossary="' + escapeHtml(k) + '">' +
          escapeHtml(rawSlice) +
          '</span>';
      }
      pos = sp.end;
    }
    if (pos < str.length) {
      out += escapeHtml(str.slice(pos));
    }
    return out;
  }

  function renderRichText(text, keyPrefix, enableLinks) {
    if (!text) return '';
    const raw = String(text);
    if (raw.indexOf('<math') === -1) {
      return renderRichTextSegment(raw, keyPrefix, enableLinks);
    }
    return raw
      .split(/(<math[\s\S]*?<\/math>)/gi)
      .map((part) => (/^<math[\s>]/i.test(part) ? part : renderRichTextSegment(part, keyPrefix, enableLinks)))
      .join('');
  }

  function renderOpenInlineDrawers(keyPrefix) {
    if (!state.quiz) return '';
    const prefix = keyPrefix + '::';
    const parts = [];

    const lawKey = state.quiz.activeLawKey;
    if (lawKey && lawKey.indexOf(prefix) === 0) {
      const uid = lawKey.slice(prefix.length);
      const sep = uid.indexOf(':');
      if (sep !== -1) {
        const lawId = uid.slice(0, sep);
        const artNum = uid.slice(sep + 1);
        const law = RELATED_LAWS.find((l) => l.lawId === lawId);
        const art = law && law.articles.find((a) => a.num === artNum);
        if (law && art) {
          let prevArtHtml = '';
          if (art.text && art.text.indexOf('前条') !== -1) {
            const s = String(art.num);
            let prevNum = null;
            if (s.indexOf('_') !== -1) {
              const p = s.split('_');
              const b = Number(p[0]);
              const sub = Number(p[1]);
              prevNum = sub > 2 ? b + '_' + (sub - 1) : String(b);
            } else {
              prevNum = String(Number(s) - 1);
            }
            const prevArt = prevNum && law.articles.find((a) => String(a.num) === prevNum);
            if (prevArt) {
              prevArtHtml =
                '<div style="margin-bottom:10px;padding-bottom:10px;border-bottom:1px dashed #cbd5e1;">' +
                '<div style="font-size:0.78rem;font-weight:700;color:#475569;margin-bottom:4px;">【前条】' +
                escapeHtml(prevArt.articleTitle + (prevArt.caption ? ' ' + prevArt.caption : '')) +
                '</div>' +
                '<p class="inline-law-drawer-body">' + highlightLawKeywords(prevArt.text, law.keywords) + '</p>' +
                '</div>';
            }
          }
          parts.push(
            '<div class="inline-law-drawer">' +
            '<div class="inline-law-drawer-head">' +
            '<span>' + escapeHtml(law.lawName + ' ' + art.articleTitle + (art.caption ? ' ' + art.caption : '')) + '</span>' +
            '<div style="display:flex;gap:8px;align-items:center;">' +
            '<a class="law-egov-link" href="' + escapeHtml(law.eGovUrl) + '" target="_blank" rel="noopener noreferrer">e-Gov ↗</a>' +
            '<button type="button" class="icon-btn" data-close-inline-law="1">✕</button>' +
            '</div>' +
            '</div>' +
            prevArtHtml +
            '<p class="inline-law-drawer-body">' + highlightLawKeywords(art.text, law.keywords) + '</p>' +
            '</div>'
          );
        }
      }
    }

    const glKey = state.quiz.activeGlossaryKey;
    if (glKey && glKey.indexOf(prefix) === 0) {
      const termId = glKey.slice(prefix.length);
      const g = GLOSSARY_CARDS.find((item) => item.id === termId);
      if (g) {
        const hasBody = (g.text && g.text.trim()) || (g.image && g.image.trim());
        parts.push(
          '<div class="inline-glossary-drawer">' +
          '<div class="inline-law-drawer-head">' +
          '<span>' + escapeHtml(g.term) + '</span>' +
          '<div style="display:flex;gap:8px;align-items:center;">' +
          '<span class="glossary-reading">出現 ' + g.count + '回</span>' +
          '<button type="button" class="icon-btn" data-close-inline-glossary="1">✕</button>' +
          '</div>' +
          '</div>' +
          (hasBody
            ? (g.text && g.text.trim() ? '<p class="inline-law-drawer-body">' + escapeHtml(g.text) + '</p>' : '') +
              (g.image && g.image.trim() ? '<div class="glossary-img-wrap"><img class="glossary-card-img" src="' + escapeHtml(g.image) + '" alt="' + escapeHtml(g.term) + '" /></div>' : '')
            : '<div class="glossary-empty-note"></div>') +
          '</div>'
        );
      }
    }

    if (parts.length === 0) return '';
    return '<div class="inline-cards-stack">' + parts.join('') + '</div>';
  }

  function getAllQuestions() {
    return INITIAL_QUESTIONS.concat(PAST_EXAM_QUESTIONS, state.store.customQuestions || []);
  }

  function getWeakQuestions() {
    const all = getAllQuestions();
    return all.filter((q) => {
      const st = state.store.questionStats[q.id];
      if (!st) return false;
      return st.bookmarked || st.wrongStreak > 0 || (st.attempts > 0 && !st.lastCorrect);
    });
  }

  function safeEvalMath(expr) {
    try {
      const normalized = expr
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/π/g, 'Math.PI')
        .replace(/√\(/g, 'Math.sqrt(')
        .replace(/sin\(/g, 'Math.sin((Math.PI/180)*')
        .replace(/cos\(/g, 'Math.cos((Math.PI/180)*')
        .replace(/tan\(/g, 'Math.tan((Math.PI/180)*')
        .replace(/\^/g, '**');
      if (/[^0-9+\-*/().,\sMathPIRQsqrtincotaeE]/.test(normalized)) return 'Error';
      const val = new Function('"use strict"; return (' + normalized + ');')();
      if (typeof val !== 'number' || !Number.isFinite(val)) return 'Error';
      return String(Number(val.toFixed(6)));
    } catch (e) {
      return 'Error';
    }
  }

  function getChoiceIdsForQuestion(q) {
    if (Array.isArray(q.choiceIds) && q.choiceIds.length === q.choices.length) {
      return q.choiceIds;
    }
    return q.choices.map((_, idx) => q.id + '-c' + idx);
  }

  function remapExplanationNumbers(exp, oldToNew) {
    if (!exp) return exp;
    function toHalf(ch) {
      const code = ch.charCodeAt(0);
      return code >= 0xFF11 && code <= 0xFF15 ? String.fromCharCode(code - 0xFEE0) : ch;
    }
    let out = String(exp);

    // 1. Remap and reorder contiguous line-start choice explanations (e.g. "1. 正しい。...")
    const lines = out.split('\n');
    const reordered = [];
    let buf = [];
    function flushBuf() {
      if (buf.length === 0) return;
      buf.sort((a, b) => a.newNum - b.newNum);
      buf.forEach((item) => reordered.push(item.line));
      buf = [];
    }
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^\s*([1-5１-５])([\.．](?:\s+.*|$))/);
      if (m) {
        const oldNum = Number(toHalf(m[1]));
        const newNum = oldToNew[oldNum] || oldNum;
        buf.push({ newNum: newNum, line: newNum + m[2] });
      } else {
        flushBuf();
        reordered.push(lines[i]);
      }
    }
    flushBuf();
    out = reordered.join('\n');

    // 2. Remap inline choice references (both half-width and full-width digits)
    out = out.replace(/(選択肢|肢)([1-5１-５])(?:([・,、])([1-5１-５]))?/g, function (_, p0, a, sep, b) {
      let res = p0 + (oldToNew[Number(toHalf(a))] || toHalf(a));
      if (sep && b) res += sep + (oldToNew[Number(toHalf(b))] || toHalf(b));
      return res;
    });
    out = out.replace(/(法務省公式正解[：:]\s*)([1-5１-５])(\s*番)/g, function (_, p1, n, p3) {
      return p1 + (oldToNew[Number(toHalf(n))] || toHalf(n)) + p3;
    });
    out = out.replace(/((?:解答|正答)[：:は]\s*)([1-5１-５])/g, function (_, p1, n) {
      return p1 + (oldToNew[Number(toHalf(n))] || toHalf(n));
    });
    out = out.replace(/(正解は\s*)([1-5１-５])(\s*番)/g, function (_, p1, n, p3) {
      return p1 + (oldToNew[Number(toHalf(n))] || toHalf(n)) + p3;
    });
    out = out.replace(/(組合せは[、,\s]*)([1-5１-５])([\.．]?\s*となる)/g, function (_, p1, n, p3) {
      return p1 + (oldToNew[Number(toHalf(n))] || toHalf(n)) + p3;
    });
    return out;
  }

  function shuffleChoicesForQuestion(q) {
    const cIds = getChoiceIdsForQuestion(q);
    const indexed = q.choices.map((text, idx) => ({
      text: text,
      cid: cIds[idx],
      oldIdx: idx,
      isCorrect: idx === q.correctIndex,
    }));
    const shuffled = shuffleArray(indexed);
    const newCorrectIndex = shuffled.findIndex((item) => item.isCorrect);
    const oldToNew = {};
    shuffled.forEach((item, newIdx) => {
      oldToNew[item.oldIdx + 1] = newIdx + 1;
    });
    return Object.assign({}, q, {
      choices: shuffled.map((item) => item.text),
      choiceIds: shuffled.map((item) => item.cid),
      correctIndex: newCorrectIndex,
      explanation: remapExplanationNumbers(q.explanation, oldToNew),
    });
  }

  // 1回の学習・1回の模擬試験で同じ選択肢ID（choiceIds）が重複しないように抽出
  function selectNonOverlappingQuestions(candidates, targetCount, usedChoiceIds) {
    const usedCids = usedChoiceIds || new Set();
    const selected = [];
    const shuffled = shuffleArray(candidates);

    for (let i = 0; i < shuffled.length && selected.length < targetCount; i++) {
      const q = shuffled[i];
      const cIds = getChoiceIdsForQuestion(q);
      const hasOverlap = cIds.some((cid) => usedCids.has(cid));
      if (!hasOverlap) {
        selected.push(q);
        cIds.forEach((cid) => usedCids.add(cid));
      }
    }
    return selected;
  }

  // ---- Start Quiz Sessions ----
  function startStudyMode(categoryId) {
    const all = getAllQuestions();
    const filtered = all.filter((q) => {
      if (categoryId !== 'all' && q.category !== categoryId) return false;
      if (state.studySource !== 'all' && q.sourceType !== state.studySource) return false;
      return true;
    });
    // すきま時間学習：選択肢ID重複なしでランダムに5問抽出し、選択肢順もシャッフル
    const pool = selectNonOverlappingQuestions(filtered, 5).map(shuffleChoicesForQuestion);
    const title =
      categoryId === 'all'
        ? '学習モード：全分野（ランダム5問）'
        : '学習モード：' + CATEGORY_MAP[categoryId].name + '（5問）';

    state.quiz = {
      mode: 'study',
      categoryId: categoryId,
      title: title,
      questions: pool,
      index: 0,
      selected: null,
      submitted: false,
      results: [],
      mockAnswers: {},
      completed: false,
      expandedReviewIds: {},
      startTs: Date.now(),
      qStartTs: Date.now(),
    };
    render();
  }

  function startWeaknessMode() {
    const pool = selectNonOverlappingQuestions(getWeakQuestions(), 5).map(shuffleChoicesForQuestion);
    state.quiz = {
      mode: 'weakness',
      categoryId: 'weakness',
      title: '学習モード：苦手・要復習集中（ランダム5問）',
      questions: pool,
      index: 0,
      selected: null,
      submitted: false,
      results: [],
      mockAnswers: {},
      completed: false,
      expandedReviewIds: {},
      startTs: Date.now(),
      qStartTs: Date.now(),
    };
    render();
  }

  function startMockExamMode() {
    // 実際の土地家屋調査士 午後の部 択一式と同じ「20問」を、選択肢ID重複なしでランダム出題
    const all = getAllQuestions();
    const targetCount = Math.min(20, all.length);
    const quotas = {
      civil: 3,
      fudousan_gen: 4,
      fudousan_land: 5,
      fudousan_bldg: 4,
      kubun_hikkai: 3,
      survey_calc: 1,
    };
    const picked = [];
    const usedQIds = new Set();
    const usedChoiceIds = new Set();

    CATEGORIES.forEach((cat) => {
      const qCount = quotas[cat.id] || 3;
      const catCandidates = all.filter((q) => q.category === cat.id);
      const chosen = selectNonOverlappingQuestions(catCandidates, qCount, usedChoiceIds);
      chosen.forEach((q) => {
        if (picked.length < targetCount && !usedQIds.has(q.id)) {
          picked.push(q);
          usedQIds.add(q.id);
        }
      });
    });

    const remainingPool = all.filter((q) => !usedQIds.has(q.id));
    const extra = selectNonOverlappingQuestions(
      remainingPool,
      targetCount - picked.length,
      usedChoiceIds
    );
    extra.forEach((q) => picked.push(q));

    state.quiz = {
      mode: 'mock',
      categoryId: 'mock',
      title: '模擬試験モード（本番準拠・全' + picked.length + '問）',
      questions: shuffleArray(picked).map(shuffleChoicesForQuestion),
      index: 0,
      selected: null,
      submitted: false,
      results: [],
      mockAnswers: {}, // questionId -> selectedIndex
      completed: false,
      expandedReviewIds: {},
      startTs: Date.now(),
      qStartTs: Date.now(),
    };
    render();
  }

  function startPastExamYear(yearCode, asMock) {
    const qs = PAST_EXAM_QUESTIONS
      .filter((q) => q.yearCode === yearCode)
      .slice()
      .sort((a, b) => (a.qNum || 0) - (b.qNum || 0));
    const yrMeta = PAST_EXAM_YEARS.find((y) => y.code === yearCode);
    const label = yrMeta ? yrMeta.label : yearCode;
    state.quiz = {
      mode: asMock ? 'mock' : 'study',
      categoryId: 'past_' + yearCode,
      title: '過去問（' + label + '・' + (asMock ? '試験形式' : '順番に即時解説') + '）',
      questions: qs,
      index: 0,
      selected: null,
      submitted: false,
      results: [],
      mockAnswers: {},
      completed: false,
      expandedReviewIds: {},
      startTs: Date.now(),
      qStartTs: Date.now(),
    };
    render();
  }

  function startPastExamRandom5() {
    const pool = selectNonOverlappingQuestions(PAST_EXAM_QUESTIONS, 5).map(shuffleChoicesForQuestion);
    state.quiz = {
      mode: 'study',
      categoryId: 'past_random5',
      title: '過去問（全年度からランダム5問）',
      questions: pool,
      index: 0,
      selected: null,
      submitted: false,
      results: [],
      mockAnswers: {},
      completed: false,
      expandedReviewIds: {},
      startTs: Date.now(),
      qStartTs: Date.now(),
    };
    render();
  }

  // ---- SVG Chart Builder ----
  function renderDailyTrendSvg(dailyStats) {
    const width = 680;
    const height = 220;
    const padL = 38;
    const padR = 38;
    const padT = 20;
    const padB = 30;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;
    const maxAttempts = Math.max(5, ...dailyStats.map((d) => d.attempts));
    const stepX = innerW / Math.max(1, dailyStats.length);
    const passY = padT + innerH * (1 - 0.65);

    const gridLines = [0, 25, 50, 75, 100]
      .map((pct) => {
        const y = padT + innerH * (1 - pct / 100);
        return (
          '<line x1="' + padL + '" y1="' + y + '" x2="' + (width - padR) + '" y2="' + y + '" stroke="#e2e8f0" stroke-width="1" />' +
          '<text x="' + (padL - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="#64748b">' + pct + '%</text>'
        );
      })
      .join('');

    const bars = dailyStats
      .map((d, i) => {
        const barW = Math.max(8, stepX * 0.52);
        const x = padL + i * stepX + (stepX - barW) / 2;
        const barH = (d.attempts / maxAttempts) * innerH;
        const y = padT + innerH - barH;
        const label =
          i % 2 === 0 || dailyStats.length <= 10
            ? '<text x="' + (padL + i * stepX + stepX / 2) + '" y="' + (height - 8) + '" text-anchor="middle" font-size="10" fill="#64748b">' + escapeHtml(d.label) + '</text>'
            : '';
        return (
          '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + barH.toFixed(1) + '" rx="3" fill="#cbd5e1" opacity="0.7">' +
          '<title>' + escapeHtml(d.date + ': ' + d.attempts + '問解答 (' + d.correct + '問正解)') + '</title></rect>' +
          label
        );
      })
      .join('');

    const cumPoints = [];
    const dailyPoints = [];
    dailyStats.forEach((d, i) => {
      const x = padL + i * stepX + stepX / 2;
      if (d.cumulativeAccuracy !== null) {
        cumPoints.push({
          x: x,
          y: padT + innerH * (1 - d.cumulativeAccuracy / 100),
          val: d.cumulativeAccuracy,
        });
      }
      if (d.accuracy !== null) {
        dailyPoints.push({
          x: x,
          y: padT + innerH * (1 - d.accuracy / 100),
          val: d.accuracy,
        });
      }
    });

    const cumPath =
      cumPoints.length > 0
        ? '<path d="' +
          cumPoints.map((p, idx) => (idx === 0 ? 'M ' : 'L ') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ') +
          '" fill="none" stroke="#059669" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />'
        : '';

    const cumDots = cumPoints
      .map(
        (p) =>
          '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.5" fill="#059669" stroke="#fff" stroke-width="1.5"><title>通算正答率: ' + p.val + '%</title></circle>'
      )
      .join('');

    const dayDots = dailyPoints
      .map(
        (p) =>
          '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4" fill="#10b981" stroke="#fff" stroke-width="1.5"><title>当日正答率: ' + p.val + '%</title></circle>'
      )
      .join('');

    return (
      '<div class="chart-container">' +
      '<div class="chart-legend">' +
      '<span class="legend-item"><span class="legend-dot bar"></span> 日別解答数 (右軸)</span>' +
      '<span class="legend-item"><span class="legend-dot line-cum"></span> 通算正答率推移 (%)</span>' +
      '<span class="legend-item"><span class="legend-dot line-daily"></span> 当日正答率 (%)</span>' +
      '<span class="legend-item"><span class="legend-dot pass"></span> 合格目安 (65%)</span>' +
      '</div>' +
      '<svg viewBox="0 0 ' + width + ' ' + height + '" class="trend-svg" role="img" aria-label="学習推移グラフ">' +
      gridLines +
      '<line x1="' + padL + '" y1="' + passY + '" x2="' + (width - padR) + '" y2="' + passY + '" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="5 4" />' +
      bars +
      cumPath +
      cumDots +
      dayDots +
      '<text x="' + (width - padR + 6) + '" y="' + (padT + 4) + '" font-size="10" fill="#64748b">' + maxAttempts + '問</text>' +
      '<text x="' + (width - padR + 6) + '" y="' + (padT + innerH + 4) + '" font-size="10" fill="#64748b">0問</text>' +
      '</svg>' +
      '</div>'
    );
  }

  // ---- View Renderers ----
  function renderHeader() {
    const navHtml = state.quiz
      ? ''
      : '<nav class="main-nav">' +
        '<button type="button" class="nav-btn ' + (state.activeTab === 'dashboard' ? 'active' : '') + '" data-nav="dashboard">成長・変化</button>' +
        '<button type="button" class="nav-btn ' + (state.activeTab === 'study' ? 'active' : '') + '" data-nav="study">学習モード</button>' +
        '<button type="button" class="nav-btn ' + (state.activeTab === 'past_exams' ? 'active' : '') + '" data-nav="past_exams">過去問</button>' +
        '<button type="button" class="nav-btn ' + (state.activeTab === 'laws' ? 'active' : '') + '" data-nav="laws">関連法律</button>' +
        '<button type="button" class="nav-btn ' + (state.activeTab === 'glossary' ? 'active' : '') + '" data-nav="glossary">用語集</button>' +
        '<button type="button" class="nav-btn ' + (state.activeTab === 'reference' ? 'active' : '') + '" data-nav="reference">範囲・公式</button>' +
        '<button type="button" class="nav-btn ' + (state.activeTab === 'manage' ? 'active' : '') + '" data-nav="manage">問題管理</button>' +
        '</nav>';

    const fontScaleHtml =
      '<div class="font-size-controls" aria-label="文字・図のサイズ">' +
      FONT_SCALES.map(
        (s) =>
          '<button type="button" class="font-size-btn ' + (state.fontScale === s.value ? 'active' : '') + '" data-font-scale="' + s.value + '">' +
          escapeHtml(s.label) +
          '</button>'
      ).join('') +
      '</div>';

    return (
      '<header class="app-header"><div class="header-inner">' +
      '<div class="header-brand-row">' +
      '<div class="brand" id="brand-home">' +
      '<div class="brand-icon">調</div>' +
      '<div><h1>土地家屋調査士試験 対策トレーナー</h1><p>学習モード（即時解説）・模擬試験（20問）・localStorage成長記録</p></div>' +
      '</div>' +
      fontScaleHtml +
      '</div>' +
      navHtml +
      '</div></header>'
    );
  }

  function renderDashboard() {
    const all = getAllQuestions();
    const todayStr = Storage.getLocalDateString();
    const todayAttempts = state.store.attempts.filter((a) => a.date === todayStr);
    const totalAttempts = state.store.attempts.length;
    const totalCorrect = state.store.attempts.filter((a) => a.isCorrect).length;
    const overallAcc = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

    const recent10 = state.store.attempts.slice(-10);
    const recent10Acc =
      recent10.length > 0
        ? Math.round((recent10.filter((a) => a.isCorrect).length / recent10.length) * 100)
        : null;
    const delta = overallAcc !== null && recent10Acc !== null ? recent10Acc - overallAcc : null;

    const streak = Storage.getStudyStreak(state.store.attempts);
    const dailyStats = Storage.getDailyStats(state.store.attempts, 14);
    const catProgress = Storage.getCategoryProgress(state.store, all, CATEGORIES);
    const weakList = getWeakQuestions();
    const bestMock =
      state.store.mockExams.length > 0
        ? Math.max.apply(
            null,
            state.store.mockExams.map((m) => m.score50)
          )
        : null;
    const goalPct = Math.min(100, Math.round((todayAttempts.length / state.store.dailyGoal) * 100));

    const goalOptions = [5, 10, 15, 20]
      .map(
        (n) =>
          '<option value="' + n + '"' + (state.store.dailyGoal === n ? ' selected' : '') + '>目標 ' + n + '問/日</option>'
      )
      .join('');

    const catCards = catProgress
      .map((item) => {
        const meta = CATEGORY_MAP[item.categoryId];
        const trendHtml =
          item.trend !== 'none'
            ? '<span class="trend-pill trend-' + item.trend + '">' +
              (item.trend === 'up' ? '↑ ' : item.trend === 'down' ? '↓ ' : '→ ') +
              (item.deltaFromPrevious > 0 ? '+' : '') +
              item.deltaFromPrevious +
              '%</span>'
            : '';
        return (
          '<div class="cat-progress-card">' +
          '<div class="cat-progress-header">' +
          '<span class="cat-badge" style="background:' + meta.bgTint + ';color:' + meta.color + ';border-color:' + meta.borderTint + '">' + escapeHtml(meta.name) + '</span>' +
          trendHtml +
          '</div>' +
          '<div class="cat-progress-metrics">' +
          '<div><div class="metric-label">通算正答率</div><div class="metric-value">' + (item.accuracy !== null ? item.accuracy + '%' : '—') + '</div></div>' +
          '<div><div class="metric-label">直近5問</div><div class="metric-value">' + (item.recentAccuracy !== null ? item.recentAccuracy + '%' : '—') + '</div></div>' +
          '<div><div class="metric-label">網羅率</div><div class="metric-value">' + item.coveredQuestions + '/' + item.totalQuestions + '問</div></div>' +
          '</div>' +
          '<div class="progress-bar-track">' +
          '<div class="progress-bar-fill" style="width:' + (item.accuracy || 0) + '%;background:' + meta.color + '"></div>' +
          '<div class="progress-pass-marker" title="合格目安 65%"></div>' +
          '</div>' +
          '<div class="cat-progress-footer">' +
          '<span class="attempts-sub">累計 ' + item.attempts + '回演習</span>' +
          '<button type="button" class="btn-link" data-start-cat="' + item.categoryId + '">学習モードで解く →</button>' +
          '</div></div>'
        );
      })
      .join('');

    const mockHistoryHtml =
      state.store.mockExams.length > 0
        ? '<section class="panel"><h2>模擬試験スコア履歴</h2><div class="mock-history-list">' +
          state.store.mockExams
            .slice()
            .reverse()
            .map((m, idx, arr) => {
              const prev = arr[idx + 1];
              const diff = prev ? m.score50 - prev.score50 : null;
              const diffHtml =
                diff !== null
                  ? '<span class="kpi-delta ' + (diff >= 0 ? 'up' : 'down') + '">前回比 ' + (diff >= 0 ? '+' : '') + diff + '点</span>'
                  : '';
              return (
                '<div class="mock-history-row">' +
                '<div><strong>' + escapeHtml(m.date) + '</strong><span class="mock-meta">（' + m.correctCount + '/' + m.totalQuestions + '問正解・所要 ' + Math.max(1, Math.round(m.durationMs / 60000)) + '分）</span></div>' +
                '<div class="mock-score-right">' + diffHtml + '<span class="mock-score-badge ' + (m.score50 >= 450 ? 'pass' : 'warn') + '">' + m.score50 + ' / 50点</span></div>' +
                '</div>'
              );
            })
            .join('') +
          '</div></section>'
        : '';

    return (
      '<section class="hero-actions-panel">' +
      '<div class="daily-goal-block">' +
      '<div class="goal-label-row">' +
      '<span>本日の学習目標：<strong>' + todayAttempts.length + ' / ' + state.store.dailyGoal + ' 問</strong></span>' +
      '<select id="daily-goal-select" class="goal-select">' + goalOptions + '</select>' +
      '</div>' +
      '<div class="goal-bar-track"><div class="goal-bar-fill" style="width:' + goalPct + '%"></div></div>' +
      '</div>' +
      '<div class="hero-cta-group">' +
      '<button type="button" class="btn-primary" id="btn-start-mock">模擬試験（全20問・50点満点）</button>' +
      '<button type="button" class="btn-secondary" id="btn-start-weak" ' + (weakList.length === 0 ? 'disabled' : '') + '>苦手・要復習 (' + weakList.length + '問)</button>' +
      '</div>' +
      '</section>' +
      '<section class="kpi-grid">' +
      '<div class="kpi-card"><div class="kpi-label">通算正答率</div><div class="kpi-value-row"><span class="kpi-value">' +
      (overallAcc !== null ? overallAcc + '%' : '—') +
      '</span>' +
      (delta !== null
        ? '<span class="kpi-delta ' + (delta >= 0 ? 'up' : 'down') + '">直近10問 ' + (delta >= 0 ? '+' : '') + delta + '%</span>'
        : '') +
      '</div><div class="kpi-sub">択一基準点目安：75%前後（37.5点/50点）</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">累計解答数</div><div class="kpi-value-row"><span class="kpi-value">' + totalAttempts + ' 問</span><span class="kpi-badge-neutral">本日 +' + todayAttempts.length + '</span></div><div class="kpi-sub">正解数 ' + totalCorrect + ' 問</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">連続学習日数</div><div class="kpi-value-row"><span class="kpi-value">' + streak + ' 日</span></div><div class="kpi-sub">localStorage に毎日自動記録</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">模擬試験最高点</div><div class="kpi-value-row"><span class="kpi-value">' + (bestMock !== null ? bestMock + ' 点' : '未受験') + '</span></div><div class="kpi-sub">午後の部 択一50点満点（基準点目安37.5点）</div></div>' +
      '</section>' +
      '<section class="panel"><div class="panel-header-between"><div><h2>正答率・学習量の推移（直近14日間）</h2><p class="panel-sub">日々の演習量と通算正答率の変化を追跡します</p></div></div>' +
      renderDailyTrendSvg(dailyStats) +
      '</section>' +
      '<section class="panel"><div class="panel-header-between"><div><h2>分野別の習熟度と直近の変化</h2><p class="panel-sub">通算正答率と直近5問の比較から、伸びている分野・弱点分野を可視化します</p></div></div>' +
      '<div class="cat-progress-grid">' + catCards + '</div></section>' +
      mockHistoryHtml
    );
  }

  function renderStudyLauncher() {
    const all = getAllQuestions();
    const filterCount = (catId) =>
      all.filter(
        (q) =>
          (catId === 'all' || q.category === catId) &&
          (state.studySource === 'all' || q.sourceType === state.studySource)
      ).length;

    const sourcePills = [
      ['all', 'すべて（過去問＋予想）'],
      ['past', '過去問ベースのみ'],
      ['predicted', '予想問題（最新傾向）のみ'],
    ]
      .map(
        ([val, label]) =>
          '<button type="button" class="filter-pill ' + (state.studySource === val ? 'active' : '') + '" data-study-source="' + val + '">' + label + '</button>'
      )
      .join('');

    const catCards = CATEGORIES.map((cat) => {
      const cnt = filterCount(cat.id);
      return (
        '<div class="select-cat-card">' +
        '<div class="select-cat-top">' +
        '<span class="cat-badge" style="background:' + cat.bgTint + ';color:' + cat.color + ';border-color:' + cat.borderTint + '">' + escapeHtml(cat.name) + '</span>' +
        '<span class="count-pill">' + cnt + '問</span>' +
        '</div>' +
        '<p>' + escapeHtml(cat.description) + '</p>' +
        '<button type="button" class="btn-secondary btn-sm" data-start-cat="' + cat.id + '" ' + (cnt === 0 ? 'disabled' : '') + '>この分野を開始</button>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="panel">' +
      '<h2>学習モード（ランダム5問・即時判定＋解説表示）</h2>' +
      '<p class="panel-sub">すきま時間向けに毎回ランダムで5問出題します。選択肢の順番も毎回シャッフルされ、回答すると即時に判定と解説が出ます。</p>' +
      '<div class="launcher-controls">' +
      '<div class="control-group"><span class="control-label">出題タイプ：</span><div class="filter-pills">' + sourcePills + '</div></div>' +
      '</div>' +
      '<div class="category-cards-grid">' +
      '<div class="select-cat-card selected">' +
      '<div class="select-cat-top"><strong>全6分野まとめて学習</strong><span class="count-pill">' + filterCount('all') + '問</span></div>' +
      '<p>民法・不動産登記法（総論/土地/建物/区分）・筆界特定・調査士法・求積計算を横断</p>' +
      '<button type="button" class="btn-primary btn-sm" data-start-cat="all">全分野を開始</button>' +
      '</div>' +
      catCards +
      '</div></section>' +
      '<section class="panel">' +
      '<div class="panel-header-between">' +
      '<div><h2>模擬試験モード（本番同様・全20問ランダム出題）</h2>' +
      '<p class="panel-sub">試験中は解説を出さず、終了後に一括採点（700点満点）と全問の解説を確認できます。</p></div>' +
      '<button type="button" class="btn-primary" id="btn-start-mock-2">模擬試験を開始する（20問）</button>' +
      '</div></section>'
    );
  }

  function renderPastExams() {
    const cards = PAST_EXAM_YEARS.map((yr) => {
      const qs = PAST_EXAM_QUESTIONS.filter((q) => q.yearCode === yr.code);
      let answered = 0;
      let correct = 0;
      qs.forEach((q) => {
        const st = state.store.questionStats[q.id];
        if (st && st.attempts > 0) {
          answered += 1;
          if (st.lastCorrect) correct += 1;
        }
      });
      const pct = answered > 0 ? Math.round((correct / answered) * 100) + '%' : '—';
      return (
        '<div class="past-year-card">' +
        '<div class="past-year-top">' +
        '<h3>' + escapeHtml(yr.label) + ' 本試験</h3>' +
        '<span class="count-pill">' + qs.length + '問収録</span>' +
        '</div>' +
        '<div class="past-year-stats">' +
        '<span>解答済: <strong>' + answered + '/' + qs.length + '問</strong></span>' +
        '<span>直近正答率: <strong>' + pct + '</strong></span>' +
        '</div>' +
        '<div class="past-year-actions">' +
        '<button type="button" class="btn-secondary btn-sm" data-past-study="' + yr.code + '">1問ずつ即時解説</button>' +
        '<button type="button" class="btn-primary btn-sm" data-past-mock="' + yr.code + '">試験形式で解く</button>' +
        '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="panel">' +
      '<div class="panel-header-between">' +
      '<div><h2>過去問セクション（本試験PDF取り込み：計 ' + PAST_EXAM_QUESTIONS.length + ' 問）</h2>' +
      '<p class="panel-sub">公開されている本試験PDF・公式正解から取り込んだ過去問を年度別・ランダムで演習できます。</p></div>' +
      '<button type="button" class="btn-primary" id="btn-past-random5">本試験過去問からランダム5問</button>' +
      '</div>' +
      '<div class="past-year-grid">' + cards + '</div>' +
      '</section>'
    );
  }

  function renderLaws() {
    const filterPills =
      '<button type="button" class="filter-pill ' + (state.lawFilter === 'all' ? 'active' : '') + '" data-law-filter="all">すべて</button>' +
      RELATED_LAWS.map(
        (law) =>
          '<button type="button" class="filter-pill ' +
          (state.lawFilter === law.lawId ? 'active' : '') +
          '" data-law-filter="' +
          law.lawId +
          '">' +
          escapeHtml(law.lawName) +
          '</button>'
      ).join('');

    const q = state.lawSearch.trim().toLowerCase();

    const groupsHtml = RELATED_LAWS.filter(
      (law) => state.lawFilter === 'all' || law.lawId === state.lawFilter
    )
      .map((law) => {
        const arts = law.articles.filter((a) => {
          if (!q) return true;
          return (
            a.articleTitle.toLowerCase().includes(q) ||
            a.caption.toLowerCase().includes(q) ||
            a.text.toLowerCase().includes(q)
          );
        });
        if (arts.length === 0) return '';

        const artsHtml = arts
          .map(
            (a) =>
              '<div class="law-article-card">' +
              '<div class="law-article-head">' +
              '<span class="law-article-title">' + escapeHtml(a.articleTitle) + '</span>' +
              (a.caption ? '<span class="law-article-caption">' + escapeHtml(a.caption) + '</span>' : '') +
              '</div>' +
              '<p class="law-article-body">' + highlightLawKeywords(a.text, law.keywords) + '</p>' +
              '</div>'
          )
          .join('');

        return (
          '<section class="panel">' +
          '<div class="law-group-header">' +
          '<div class="law-group-title">' +
          '<h3>' + escapeHtml(law.lawName) + '</h3>' +
          '<span class="law-num-badge">（' + escapeHtml(law.lawNum) + '・' + arts.length + '条収録）</span>' +
          '</div>' +
          '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">' +
          '<button type="button" class="btn-link" data-start-cat="' + law.category + '">この分野を解く →</button>' +
          '<a class="law-egov-link" href="' + escapeHtml(law.eGovUrl) + '" target="_blank" rel="noopener noreferrer">e-Gov全文 ↗</a>' +
          '</div>' +
          '</div>' +
          '<div class="law-articles-list">' + artsHtml + '</div>' +
          '</section>'
        );
      })
      .join('');

    return (
      '<section class="panel">' +
      '<h2>関連法律（試験頻出条文・重要キーワード強調）</h2>' +
      '<p class="panel-sub">過去問・想定問題で問われる条文をe-Gov法令データから引用し、試験で狙われる重要語句を<strong class="law-kw">赤い太字</strong>で強調しています。</p>' +
      '<div class="manager-filters" style="margin-top:12px;">' +
      '<div class="search-box"><input type="text" id="law-search-input" value="' + escapeHtml(state.lawSearch) + '" placeholder="条文番号・キーワードで検索（例: 承認、1月、過料）..." /></div>' +
      '</div>' +
      '<div class="filter-pills">' + filterPills + '</div>' +
      '</section>' +
      (groupsHtml || '<section class="panel"><p class="panel-sub">検索条件に一致する条文はありませんでした。</p></section>')
    );
  }

  function renderGlossary() {
    const q = state.glossarySearch.trim().toLowerCase();
    const filtered = GLOSSARY_CARDS.filter((g) => {
      if (!q) return true;
      return (
        g.term.toLowerCase().includes(q) ||
        (g.text && g.text.toLowerCase().includes(q)) ||
        (Array.isArray(g.aliases) && g.aliases.some((a) => a.toLowerCase().includes(q)))
      );
    });

    const cards = filtered
      .map((g) => {
        const hasBody = (g.text && g.text.trim()) || (g.image && g.image.trim());
        return (
          '<div class="glossary-card">' +
          '<div class="glossary-card-top">' +
          '<div><h3>' + escapeHtml(g.term) + '</h3></div>' +
          '<span class="glossary-reading">出現 ' + g.count + '回</span>' +
          '</div>' +
          (hasBody
            ? (g.text && g.text.trim() ? '<p class="glossary-detail">' + escapeHtml(g.text) + '</p>' : '') +
              (g.image && g.image.trim() ? '<div class="glossary-img-wrap"><img class="glossary-card-img" src="' + escapeHtml(g.image) + '" alt="' + escapeHtml(g.term) + '" /></div>' : '')
            : '<div class="glossary-empty-note"></div>') +
          '</div>'
        );
      })
      .join('');

    return (
      '<section class="panel">' +
      '<h2>試験重要 用語カード（全 ' + GLOSSARY_CARDS.length + ' 語）</h2>' +
      '<p class="panel-sub">問題や解説で太字になっている用語をタップすると、下に用語カードが表示されます（<code>glossary_cards.json</code> でテキスト・画像を設定可能）。</p>' +
      '<div class="manager-filters" style="margin-top:12px;">' +
      '<div class="search-box"><input type="text" id="glossary-search-input" value="' + escapeHtml(state.glossarySearch) + '" placeholder="用語・キーワードで検索..." /></div>' +
      '</div>' +
      '<div class="glossary-grid">' + (cards || '<p class="panel-sub">一致する用語はありません。</p>') + '</div>' +
      '</section>'
    );
  }

  function renderReference() {
    const scopeCards = CATEGORIES.map(
      (cat) =>
        '<div class="scope-card">' +
        '<div class="scope-card-top">' +
        '<span class="cat-badge" style="background:' + cat.bgTint + ';color:' + cat.color + ';border-color:' + cat.borderTint + '">' + escapeHtml(cat.name) + '</span>' +
        '<span class="scope-approx">' + escapeHtml(cat.examQuestionsApprox) + '</span>' +
        '</div>' +
        '<p class="scope-desc">' + escapeHtml(cat.description) + '</p>' +
        '<ul class="scope-topics">' + cat.keyTopics.map((t) => '<li>' + escapeHtml(t) + '</li>').join('') + '</ul>' +
        '<button type="button" class="btn-link" data-start-cat="' + cat.id + '">この分野の問題を解く →</button>' +
        '</div>'
    ).join('');

    const pills =
      '<button type="button" class="filter-pill ' + (state.refCategory === 'all' ? 'active' : '') + '" data-ref-cat="all">すべて</button>' +
      CATEGORIES.map(
        (c) =>
          '<button type="button" class="filter-pill ' + (state.refCategory === c.id ? 'active' : '') + '" data-ref-cat="' + c.id + '">' + escapeHtml(c.shortName) + '</button>'
      ).join('');

    const formulas = FORMULA_CARDS.filter(
      (f) => state.refCategory === 'all' || f.category === state.refCategory
    )
      .map((f) => {
        const cat = CATEGORY_MAP[f.category];
        return (
          '<div class="formula-card">' +
          '<div class="formula-top"><span class="cat-pill-sm" style="background:' + cat.bgTint + ';color:' + cat.color + '">' + escapeHtml(cat.shortName) + '</span><h3>' + escapeHtml(f.title) + '</h3></div>' +
          '<div class="formula-box"><code>' + escapeHtml(f.formula) + '</code></div>' +
          '<p class="formula-notes">' + escapeHtml(f.notes) + '</p>' +
          '</div>'
        );
      })
      .join('');

    return (
      '<section class="panel"><h2>' + escapeHtml(EXAM_OVERVIEW.title) + '</h2>' +
      '<div class="overview-grid">' +
      '<div class="overview-card"><h3>' + escapeHtml(EXAM_OVERVIEW.morning.name) + '</h3><p class="overview-main">' + escapeHtml(EXAM_OVERVIEW.morning.questions) + '</p><p class="overview-sub">試験時間：' + escapeHtml(EXAM_OVERVIEW.morning.time) + '</p><p class="overview-note">' + escapeHtml(EXAM_OVERVIEW.morning.note) + '</p></div>' +
      '<div class="overview-card"><h3>' + escapeHtml(EXAM_OVERVIEW.afternoon.name) + '</h3><p class="overview-main">' + escapeHtml(EXAM_OVERVIEW.afternoon.questions) + '</p><p class="overview-sub">試験時間：' + escapeHtml(EXAM_OVERVIEW.afternoon.time) + '</p><p class="overview-note">' + escapeHtml(EXAM_OVERVIEW.afternoon.note) + '</p></div>' +
      '</div>' +
      '<div class="passing-banner"><strong>合格基準：</strong>' + escapeHtml(EXAM_OVERVIEW.passingScore) + '</div></section>' +
      '<section class="panel"><h2>分野別の出題範囲と重点テーマ</h2><div class="scope-grid">' + scopeCards + '</div></section>' +
      '<section class="panel"><h2>頻出公式・重要条文まとめ</h2><div class="filter-pills" style="margin:12px 0">' + pills + '</div><div class="formula-grid">' + formulas + '</div></section>'
    );
  }

  function renderManager() {
    const all = getAllQuestions();
    const filtered = all.filter((q) => {
      if (state.mgrCategory !== 'all' && q.category !== state.mgrCategory) return false;
      if (state.mgrSearch.trim()) {
        const s = state.mgrSearch.toLowerCase();
        return (
          q.title.toLowerCase().includes(s) ||
          q.question.toLowerCase().includes(s) ||
          q.tags.some((t) => t.toLowerCase().includes(s))
        );
      }
      return true;
    });

    const formHtml = state.mgrShowForm
      ? '<form id="custom-q-form" class="custom-q-form">' +
        '<div class="form-row-3">' +
        '<label>分野<select id="cq-cat">' +
        CATEGORIES.map((c) => '<option value="' + c.id + '">' + escapeHtml(c.name) + '</option>').join('') +
        '</select></label>' +
        '<label>区分<select id="cq-source"><option value="past">過去問</option><option value="predicted">予想問題</option></select></label>' +
        '<label>出典・年度ラベル<input type="text" id="cq-year" value="自作・過去問メモ" /></label>' +
        '</div>' +
        '<label>問題タイトル<input type="text" id="cq-title" placeholder="例: 平面直角座標系の縮尺係数" required /></label>' +
        '<label>問題文<textarea id="cq-body" rows="3" placeholder="問題文を入力..." required></textarea></label>' +
        '<div class="choices-form-grid">' +
        [0, 1, 2, 3, 4]
          .map(
            (i) =>
              '<div class="choice-input-row">' +
              '<input type="radio" name="cq-correct" value="' + i + '" ' + (i === 0 ? 'checked' : '') + ' />' +
              '<span class="choice-label-num">' + (i + 1) + '.</span>' +
              '<input type="text" id="cq-choice-' + i + '" placeholder="選択肢 ' + (i + 1) + '（左の丸で正解を選択）" required />' +
              '</div>'
          )
          .join('') +
        '</div>' +
        '<div class="form-row-2">' +
        '<label>解説<textarea id="cq-exp" rows="2" placeholder="解説・計算式を入力..."></textarea></label>' +
        '<label>根拠条文・公式<input type="text" id="cq-ref" placeholder="例: 測量法第33条" /></label>' +
        '</div>' +
        '<div class="form-actions"><button type="submit" class="btn-primary">この問題を保存する</button></div>' +
        '</form>'
      : '';

    const listHtml = filtered
      .map((q) => {
        const cat = CATEGORY_MAP[q.category];
        const st = state.store.questionStats[q.id];
        const statText = st && st.attempts > 0 ? st.correctCount + '/' + st.attempts + ' 正解' : '未解答';
        return (
          '<div class="q-bank-item">' +
          '<div class="q-bank-main">' +
          '<div class="q-bank-badges">' +
          '<span class="cat-pill-sm" style="background:' + cat.bgTint + ';color:' + cat.color + '">' + escapeHtml(cat.shortName) + '</span>' +
          '<span class="source-badge ' + q.sourceType + '">' + (q.sourceType === 'past' ? '過去問' : '予想') + '</span>' +
          '<span class="year-badge">' + escapeHtml(q.yearLabel) + '</span>' +
          (q.isCustom ? '<span class="custom-badge">追加問題</span>' : '') +
          '</div>' +
          '<h4>' + escapeHtml(q.title) + '</h4>' +
          '<p class="q-bank-excerpt">' + escapeHtml(q.question) + '</p>' +
          '</div>' +
          '<div class="q-bank-side">' +
          '<span class="q-bank-stat">' + statText + '</span>' +
          (q.isCustom
            ? '<button type="button" class="btn-danger-outline btn-sm" data-del-cq="' + q.id + '">削除</button>'
            : '') +
          '</div></div>'
        );
      })
      .join('');

    return (
      '<section class="panel"><div class="panel-header-between">' +
      '<div><h2>localStorage データ管理・バックアップ</h2>' +
      '<p class="panel-sub">学習履歴（' + state.store.attempts.length + '件）、模擬試験（' + state.store.mockExams.length + '回）、追加問題（' + state.store.customQuestions.length + '問）を自動保存しています。</p></div>' +
      '<div class="data-btn-group">' +
      '<button type="button" class="btn-secondary" id="btn-export-json">JSON書き出し</button>' +
      '<label class="btn-secondary">JSON読み込み<input type="file" id="input-import-json" accept="application/json" hidden /></label>' +
      '<button type="button" class="btn-danger-outline" id="btn-reset-store">データ初期化</button>' +
      '</div></div>' +
      (state.mgrToast ? '<div class="status-toast">' + escapeHtml(state.mgrToast) + '</div>' : '') +
      '</section>' +
      '<section class="panel"><div class="panel-header-between">' +
      '<h2>収録問題一覧（全 ' + all.length + ' 問）</h2>' +
      '<button type="button" class="btn-primary" id="btn-toggle-cq-form">' + (state.mgrShowForm ? 'フォームを閉じる' : '＋ 過去問・予想問題を追加') + '</button>' +
      '</div>' +
      formHtml +
      '<div class="manager-filters">' +
      '<div class="search-box"><input type="text" id="mgr-search-input" value="' + escapeHtml(state.mgrSearch) + '" placeholder="キーワード・タグで検索..." /></div>' +
      '<select id="mgr-cat-select"><option value="all">すべての分野</option>' +
      CATEGORIES.map(
        (c) => '<option value="' + c.id + '" ' + (state.mgrCategory === c.id ? 'selected' : '') + '>' + escapeHtml(c.name) + '</option>'
      ).join('') +
      '</select></div>' +
      '<div class="q-bank-list">' + listHtml + '</div></section>'
    );
  }

  // ---- Quiz / Mock Exam Renderer ----
  function renderQuiz() {
    const quiz = state.quiz;
    if (!quiz.questions || quiz.questions.length === 0) {
      return (
        '<div class="empty-state-card"><h3>対象の問題がありません</h3>' +
        '<p>条件に一致する問題が見つかりませんでした。</p>' +
        '<button type="button" class="btn-primary" id="btn-quiz-exit">戻る</button></div>'
      );
    }

    // Completed view
    if (quiz.completed) {
      const correctCount = quiz.results.filter((r) => r.isCorrect).length;
      const pct = Math.round((correctCount / quiz.questions.length) * 100);
      const score50 = Number(((correctCount / quiz.questions.length) * 50).toFixed(1));
      const passedMorning = score50 >= 37.5;

      // Category breakdown for mock exam
      let breakdownHtml = '';
      if (quiz.mode === 'mock') {
        const catRows = CATEGORIES.map((cat) => {
          const items = quiz.results.filter((r) => r.question.category === cat.id);
          if (items.length === 0) return '';
          const cor = items.filter((r) => r.isCorrect).length;
          return (
            '<div class="breakdown-chip">' +
            '<span class="cat-pill-sm" style="background:' + cat.bgTint + ';color:' + cat.color + '">' + escapeHtml(cat.shortName) + '</span>' +
            '<strong>' + cor + '/' + items.length + '</strong>' +
            '</div>'
          );
        }).join('');
        breakdownHtml =
          '<div class="mock-verdict ' + (passedMorning ? 'pass' : 'warn') + '">' +
          '<strong>午後の部 択一50点満点：' + score50 + ' 点（' + correctCount + ' / ' + quiz.questions.length + '問正解）</strong>' +
          '<span>' +
          (passedMorning
            ? '択一基準点目安 37.5点（15問/75%）をクリア！'
            : '択一基準点目安 37.5点まであと ' + (37.5 - score50).toFixed(1) + '点') +
          '</span></div>' +
          '<div class="breakdown-row">' + catRows + '</div>';
      }

      const listHtml = quiz.results
        .map((res, idx) => {
          const q = res.question;
          const cat = CATEGORY_MAP[q.category];
          const isExpanded = !!quiz.expandedReviewIds[q.id];
          const userAnsLabel = res.selectedIndex !== null ? (res.selectedIndex + 1) + '番' : '未解答';
          return (
            '<div class="review-item ' + (res.isCorrect ? 'ok' : 'ng') + '">' +
            '<div class="review-item-head" data-toggle-review="' + q.id + '">' +
            '<div class="summary-item-left">' +
            '<span class="status-dot ' + (res.isCorrect ? 'ok' : 'ng') + '">' + (res.isCorrect ? '○' : '×') + '</span>' +
            '<span class="summary-qnum">Q' + (idx + 1) + '</span>' +
            '<span class="cat-pill-sm" style="background:' + cat.bgTint + ';color:' + cat.color + '">' + escapeHtml(cat.shortName) + '</span>' +
            '<span class="summary-qtitle">' + escapeHtml(q.title) + '</span>' +
            '</div>' +
            '<div class="review-item-right">' +
            '<span class="summary-ans-tag">' + (res.isCorrect ? '正解' : '解答: ' + userAnsLabel + ' / 正解: ' + (q.correctIndex + 1) + '番') + '</span>' +
            '<span class="toggle-exp-btn">' + (isExpanded ? '解説を閉じる ▲' : '解説を見る ▼') + '</span>' +
            '</div></div>' +
            (isExpanded
              ? '<div class="review-item-body">' +
                '<p class="review-q-text">' + renderRichText(q.question, 'rev-' + q.id, true) + '</p>' +
                (q.image ? '<div class="glossary-img-wrap"><img class="glossary-card-img" src="' + escapeHtml(q.image) + '" alt="問題図表" /></div>' : '') +
                '<ul class="review-choices">' +
                q.choices
                  .map((ch, cIdx) => {
                    const cls =
                      cIdx === q.correctIndex
                        ? 'rev-ch correct'
                        : cIdx === res.selectedIndex
                          ? 'rev-ch wrong'
                          : 'rev-ch';
                    return '<li class="' + cls + '"><strong>' + (cIdx + 1) + '.</strong> ' + renderRichText(ch, 'rev-' + q.id, true) + '</li>';
                  })
                  .join('') +
                '</ul>' +
                '<div class="explanation-box">' +
                '<div class="explanation-header"><span>解説・ポイント</span><span class="ref-pill">' + escapeHtml(q.reference) + '</span></div>' +
                '<p class="explanation-body">' + renderRichText(q.explanation, 'rev-' + q.id, true) + '</p>' +
                renderOpenInlineDrawers('rev-' + q.id) +
                '</div></div>'
              : '') +
            '</div>'
          );
        })
        .join('');

      return (
        '<div class="quiz-summary-card">' +
        '<div class="summary-header">' +
        '<div><span class="summary-badge">' + escapeHtml(quiz.title) + ' 完了</span><h2>採点結果・解説レビュー</h2></div>' +
        '<div class="score-circle ' + (pct >= 65 ? 'pass' : 'fail') + '">' +
        '<span class="score-pct">' + pct + '%</span><span class="score-sub">' + correctCount + '/' + quiz.questions.length + '問</span>' +
        '</div></div>' +
        breakdownHtml +
        '<div class="review-controls">' +
        '<span class="panel-sub">各問題をクリックすると試験問題の解説を確認できます。</span>' +
        '<div class="review-btn-group">' +
        '<button type="button" class="btn-secondary btn-sm" id="btn-expand-wrong">不正解のみ解説を開く</button>' +
        '<button type="button" class="btn-secondary btn-sm" id="btn-expand-all">すべての解説を開く</button>' +
        '</div></div>' +
        '<div class="summary-list">' + listHtml + '</div>' +
        '<div class="summary-actions">' +
        '<button type="button" class="btn-secondary" id="btn-quiz-retry">' + (quiz.mode === 'mock' ? 'もう一度挑戦する' : '次の5問へ（ランダム出題）') + '</button>' +
        '<button type="button" class="btn-primary" id="btn-quiz-exit">ダッシュボードで変化を確認</button>' +
        '</div></div>'
      );
    }

    // Active question view
    const q = quiz.questions[quiz.index];
    const catMeta = CATEGORY_MAP[q.category];
    const stat = state.store.questionStats[q.id];
    const isBookmarked = stat ? stat.bookmarked : false;
    const isMock = quiz.mode === 'mock';
    const currentSelected = isMock ? (quiz.mockAnswers[q.id] !== undefined ? quiz.mockAnswers[q.id] : null) : quiz.selected;

    const progressPct = isMock
      ? Math.round((Object.keys(quiz.mockAnswers).length / quiz.questions.length) * 100)
      : Math.round(((quiz.index + (quiz.submitted ? 1 : 0)) / quiz.questions.length) * 100);

    const choicesHtml = q.choices
      .map((ch, idx) => {
        let cls = 'choice-btn';
        if (!isMock && quiz.submitted) {
          if (idx === q.correctIndex) cls += ' correct';
          else if (idx === currentSelected) cls += ' wrong';
          else cls += ' dimmed';
        } else if (idx === currentSelected) {
          cls += ' selected';
        }
        return (
          '<button type="button" class="' + cls + '" data-choice="' + idx + '" ' + (!isMock && quiz.submitted ? 'disabled' : '') + '>' +
          '<span class="choice-num">' + (idx + 1) + '</span>' +
          '<span class="choice-text">' + renderRichText(ch, 'choices-' + q.id, !isMock) + '</span>' +
          '</button>'
        );
      })
      .join('');

    // Mock exam question palette
    const paletteHtml = isMock
      ? '<div class="mock-palette">' +
        '<div class="mock-palette-head"><span>問題一覧（回答済 ' + Object.keys(quiz.mockAnswers).length + ' / ' + quiz.questions.length + '問）</span>' +
        '<button type="button" class="btn-primary btn-sm" id="btn-finish-mock">試験を終了して採点する</button></div>' +
        '<div class="mock-palette-grid">' +
        quiz.questions
          .map((mq, i) => {
            const answered = quiz.mockAnswers[mq.id] !== undefined;
            const current = i === quiz.index;
            return (
              '<button type="button" class="palette-num ' + (current ? 'current ' : '') + (answered ? 'answered' : '') + '" data-jump-q="' + i + '">' + (i + 1) + '</button>'
            );
          })
          .join('') +
        '</div></div>'
      : '';

    // Action bar differs between Study Mode (instant check + explanation) and Mock Mode (navigate + grade at end)
    let actionBarHtml = '';
    if (isMock) {
      actionBarHtml =
        '<div class="quiz-action-bar">' +
        '<button type="button" class="btn-secondary" id="btn-mock-prev" ' + (quiz.index === 0 ? 'disabled' : '') + '>← 前の問題</button>' +
        '<span class="kbd-hint">模擬試験中は解説を非表示にしています（終了後に閲覧可能）</span>' +
        (quiz.index + 1 < quiz.questions.length
          ? '<button type="button" class="btn-primary" id="btn-mock-next">次の問題 →</button>'
          : '<button type="button" class="btn-primary" id="btn-finish-mock-bottom">試験を終了して採点する</button>') +
        '</div>';
    } else if (!quiz.submitted) {
      actionBarHtml =
        '<div class="quiz-action-bar">' +
        '<span class="kbd-hint">ショートカット: [1-5]で選択 / [Enter]で確定</span>' +
        '<button type="button" class="btn-primary" id="btn-study-submit" ' + (currentSelected === null ? 'disabled' : '') + '>解答を確定して解説を見る</button>' +
        '</div>';
    } else {
      const ok = currentSelected === q.correctIndex;
      actionBarHtml =
        '<div class="quiz-action-bar">' +
        '<div class="result-banner">' +
        (ok
          ? '<span class="banner-ok">○ 正解です！</span>'
          : '<span class="banner-ng">× 不正解（正解は ' + (q.correctIndex + 1) + ' 番）</span>') +
        '</div>' +
        '<button type="button" class="btn-primary" id="btn-study-next">' +
        (quiz.index + 1 >= quiz.questions.length ? '結果を見る' : '次の問題へ →') +
        '</button></div>' +
        '<div class="explanation-box">' +
        '<div class="explanation-header"><span>解説・ポイント</span><span class="ref-pill">' + escapeHtml(q.reference) + '</span></div>' +
        '<p class="explanation-body">' + renderRichText(q.explanation, 'exp-' + q.id, true) + '</p>' +
        renderOpenInlineDrawers('exp-' + q.id) +
        '</div>';
    }

    return (
      '<div class="quiz-wrapper">' +
      '<div class="quiz-topbar">' +
      '<div class="quiz-topbar-left">' +
      '<button type="button" class="btn-ghost" id="btn-quiz-exit">← 終了して戻る</button>' +
      '<span class="quiz-mode-label">' + escapeHtml(quiz.title) + '</span>' +
      '</div>' +
      '<div class="quiz-topbar-right">' +
      '<span class="quiz-progress-text">第 ' + (quiz.index + 1) + ' 問 / 全 ' + quiz.questions.length + ' 問</span>' +
      '<button type="button" class="btn-calc-toggle ' + (state.calcOpen ? 'active' : '') + '" id="btn-toggle-calc">電卓・メモ</button>' +
      '</div></div>' +
      '<div class="quiz-progress-track"><div class="quiz-progress-fill" style="width:' + progressPct + '%"></div></div>' +
      paletteHtml +
      '<div class="quiz-card">' +
      '<div class="quiz-meta-row">' +
      '<div class="quiz-badges">' +
      '<span class="cat-badge" style="background:' + catMeta.bgTint + ';color:' + catMeta.color + ';border-color:' + catMeta.borderTint + '">' + escapeHtml(catMeta.name) + '</span>' +
      '<span class="source-badge ' + q.sourceType + '">' + (q.sourceType === 'past' ? '過去問系' : '予想問題') + '</span>' +
      '<span class="year-badge">' + escapeHtml(q.yearLabel) + '</span>' +
      '<span class="diff-badge">難易度 ' + '★'.repeat(q.difficulty) + '</span>' +
      '</div>' +
      '<div class="quiz-meta-actions">' +
      (stat && stat.attempts > 0 ? '<span class="prev-stat-pill">過去 ' + stat.correctCount + '/' + stat.attempts + ' 正解</span>' : '') +
      '<button type="button" class="bookmark-btn ' + (isBookmarked ? 'active' : '') + '" id="btn-bookmark-q">' +
      (isBookmarked ? '★ 復習リスト済' : '☆ 要復習') +
      '</button></div></div>' +
      '<h2 class="quiz-title">' + escapeHtml(q.title) + '</h2>' +
      '<p class="quiz-question-text">' + renderRichText(q.question, 'stem-' + q.id, !isMock) + '</p>' +
      (q.image ? '<div class="glossary-img-wrap"><img class="glossary-card-img" src="' + escapeHtml(q.image) + '" alt="問題図表" /></div>' : '') +
      renderOpenInlineDrawers('stem-' + q.id) +
      '<div class="choices-list">' + choicesHtml + '</div>' +
      renderOpenInlineDrawers('choices-' + q.id) +
      actionBarHtml +
      '</div></div>'
    );
  }

  function renderCalcPad() {
    if (!state.calcOpen) return '';
    const btns = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', '0', '.', '(', ')', '√(', 'sin(', 'cos(', '+', 'tan(', 'π', '^2', '='];
    return (
      '<div class="calc-drawer">' +
      '<div class="calc-header"><span class="calc-title">関数電卓（角度は度°）・計算メモ</span>' +
      '<button type="button" class="icon-btn" id="btn-close-calc">✕</button></div>' +
      '<div class="calc-display"><input type="text" id="calc-expr-input" class="calc-input" value="' + escapeHtml(state.calcExpr) + '" placeholder="例: √(3^2 + 4^2)" />' +
      '<div class="calc-result">' + (state.calcResult !== '' ? '= ' + escapeHtml(state.calcResult) : '&nbsp;') + '</div></div>' +
      '<div class="calc-actions-row">' +
      '<button type="button" class="calc-util-btn" id="calc-ac">AC</button>' +
      '<button type="button" class="calc-util-btn" id="calc-bs">1文字削除</button>' +
      '<button type="button" class="calc-util-btn" id="calc-ans">Ans引用</button>' +
      '</div>' +
      '<div class="calc-grid">' +
      btns.map((b) => '<button type="button" class="calc-btn ' + (b === '=' ? 'calc-btn-eq' : '') + '" data-calc-btn="' + b + '">' + b + '</button>').join('') +
      '</div>' +
      '<div class="calc-memo-box"><label for="calc-memo-ta">計算メモ（一時メモ）</label>' +
      '<textarea id="calc-memo-ta" rows="3" placeholder="残差や座標増分の途中計算メモに...">' + escapeHtml(state.calcMemo) + '</textarea></div>' +
      '</div>'
    );
  }

  // ---- Main Render & Event Binding ----
  function render() {
    const root = document.getElementById('app');
    let mainContent = '';
    if (state.quiz) {
      mainContent = renderQuiz();
    } else if (state.activeTab === 'dashboard') {
      mainContent = renderDashboard();
    } else if (state.activeTab === 'study') {
      mainContent = renderStudyLauncher();
    } else if (state.activeTab === 'past_exams') {
      mainContent = renderPastExams();
    } else if (state.activeTab === 'laws') {
      mainContent = renderLaws();
    } else if (state.activeTab === 'glossary') {
      mainContent = renderGlossary();
    } else if (state.activeTab === 'reference') {
      mainContent = renderReference();
    } else {
      mainContent = renderManager();
    }

    root.innerHTML =
      renderHeader() +
      '<main class="app-main">' +
      mainContent +
      '</main>' +
      renderCalcPad();

    bindEvents();
  }

  function finishMockExam() {
    const quiz = state.quiz;
    if (!quiz) return;

    const breakdown = {};
    CATEGORIES.forEach((c) => {
      breakdown[c.id] = { total: 0, correct: 0 };
    });

    const results = [];
    let nextStore = state.store;

    quiz.questions.forEach((q) => {
      const sel = quiz.mockAnswers[q.id] !== undefined ? quiz.mockAnswers[q.id] : null;
      const isCorrect = sel === q.correctIndex;
      breakdown[q.category].total += 1;
      if (isCorrect) breakdown[q.category].correct += 1;
      results.push({ question: q, selectedIndex: sel, isCorrect: isCorrect });

      if (sel !== null) {
        nextStore = Storage.recordAttempt(nextStore, {
          questionId: q.id,
          category: q.category,
          selectedIndex: sel,
          isCorrect: isCorrect,
          timeSpentMs: 0,
          mode: 'mock',
        });
      }
    });

    const correctCount = results.filter((r) => r.isCorrect).length;
    const score50 = Number(((correctCount / quiz.questions.length) * 50).toFixed(1));
    nextStore = Storage.recordMockExam(nextStore, {
      totalQuestions: quiz.questions.length,
      correctCount: correctCount,
      score50: score50,
      durationMs: Date.now() - quiz.startTs,
      categoryBreakdown: breakdown,
    });

    state.store = nextStore;
    quiz.results = results;
    quiz.completed = true;
    render();
  }

  function submitStudyAnswer() {
    const quiz = state.quiz;
    if (!quiz || quiz.submitted || quiz.selected === null) return;
    const q = quiz.questions[quiz.index];
    const isCorrect = quiz.selected === q.correctIndex;
    state.store = Storage.recordAttempt(state.store, {
      questionId: q.id,
      category: q.category,
      selectedIndex: quiz.selected,
      isCorrect: isCorrect,
      timeSpentMs: Date.now() - quiz.qStartTs,
      mode: quiz.mode === 'weakness' ? 'weakness' : 'study',
    });
    quiz.results.push({ question: q, selectedIndex: quiz.selected, isCorrect: isCorrect });
    quiz.submitted = true;
    render();
  }

  function nextStudyQuestion() {
    const quiz = state.quiz;
    if (!quiz) return;
    if (quiz.index + 1 >= quiz.questions.length) {
      quiz.completed = true;
    } else {
      quiz.index += 1;
      quiz.selected = null;
      quiz.submitted = false;
      quiz.qStartTs = Date.now();
    }
    render();
  }

  function bindEvents() {
    const brand = document.getElementById('brand-home');
    if (brand) {
      brand.onclick = () => {
        state.quiz = null;
        state.activeTab = 'dashboard';
        render();
      };
    }

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.onclick = () => {
        state.activeTab = btn.getAttribute('data-nav');
        render();
      };
    });

    const goalSel = document.getElementById('daily-goal-select');
    if (goalSel) {
      goalSel.onchange = () => {
        state.store = Storage.updateDailyGoal(state.store, Number(goalSel.value));
        render();
      };
    }

    const btnMock1 = document.getElementById('btn-start-mock');
    if (btnMock1) btnMock1.onclick = startMockExamMode;
    const btnMock2 = document.getElementById('btn-start-mock-2');
    if (btnMock2) btnMock2.onclick = startMockExamMode;

    const btnWeak = document.getElementById('btn-start-weak');
    if (btnWeak) btnWeak.onclick = startWeaknessMode;

    document.querySelectorAll('[data-start-cat]').forEach((btn) => {
      btn.onclick = () => startStudyMode(btn.getAttribute('data-start-cat'));
    });

    const btnPastRand5 = document.getElementById('btn-past-random5');
    if (btnPastRand5) btnPastRand5.onclick = startPastExamRandom5;
    document.querySelectorAll('[data-past-study]').forEach((btn) => {
      btn.onclick = () => startPastExamYear(btn.getAttribute('data-past-study'), false);
    });
    document.querySelectorAll('[data-past-mock]').forEach((btn) => {
      btn.onclick = () => startPastExamYear(btn.getAttribute('data-past-mock'), true);
    });

    document.querySelectorAll('[data-study-source]').forEach((btn) => {
      btn.onclick = () => {
        state.studySource = btn.getAttribute('data-study-source');
        render();
      };
    });

    const shuffleChk = document.getElementById('study-shuffle-chk');
    if (shuffleChk) {
      shuffleChk.onchange = () => {
        state.studyShuffle = shuffleChk.checked;
      };
    }

    document.querySelectorAll('[data-law-filter]').forEach((btn) => {
      btn.onclick = () => {
        state.lawFilter = btn.getAttribute('data-law-filter');
        render();
      };
    });

    const lawSearchInput = document.getElementById('law-search-input');
    if (lawSearchInput) {
      lawSearchInput.oninput = () => {
        state.lawSearch = lawSearchInput.value;
        render();
        const el = document.getElementById('law-search-input');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      };
    }

    document.querySelectorAll('[data-ref-cat]').forEach((btn) => {
      btn.onclick = () => {
        state.refCategory = btn.getAttribute('data-ref-cat');
        render();
      };
    });

    // Manager events
    const btnExport = document.getElementById('btn-export-json');
    if (btnExport) {
      btnExport.onclick = () => {
        const blob = new Blob([JSON.stringify(state.store, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'lhinvestigator-backup-' + Storage.getLocalDateString() + '.json';
        a.click();
        URL.revokeObjectURL(url);
      };
    }

    const inputImport = document.getElementById('input-import-json');
    if (inputImport) {
      inputImport.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(reader.result);
            if (!parsed || !Array.isArray(parsed.attempts)) throw new Error('invalid');
            state.store = {
              version: 1,
              attempts: parsed.attempts,
              questionStats: parsed.questionStats || {},
              mockExams: Array.isArray(parsed.mockExams) ? parsed.mockExams : [],
              customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
              dailyGoal: typeof parsed.dailyGoal === 'number' ? parsed.dailyGoal : 10,
            };
            Storage.saveStore(state.store);
            state.mgrToast = 'バックアップデータを復元しました。';
          } catch (err) {
            state.mgrToast = 'JSONの形式が正しくありません。';
          }
          render();
        };
        reader.readAsText(file);
      };
    }

    const btnReset = document.getElementById('btn-reset-store');
    if (btnReset) {
      btnReset.onclick = () => {
        if (window.confirm('学習履歴と追加問題をすべて初期化しますか？')) {
          state.store = Storage.createEmptyStore();
          Storage.saveStore(state.store);
          state.mgrToast = '学習データを初期化しました。';
          render();
        }
      };
    }

    const btnToggleCq = document.getElementById('btn-toggle-cq-form');
    if (btnToggleCq) {
      btnToggleCq.onclick = () => {
        state.mgrShowForm = !state.mgrShowForm;
        render();
      };
    }

    const cqForm = document.getElementById('custom-q-form');
    if (cqForm) {
      cqForm.onsubmit = (e) => {
        e.preventDefault();
        const title = document.getElementById('cq-title').value.trim();
        const body = document.getElementById('cq-body').value.trim();
        const choices = [0, 1, 2, 3, 4].map((i) =>
          document.getElementById('cq-choice-' + i).value.trim()
        );
        const correctRadio = document.querySelector('input[name="cq-correct"]:checked');
        const newQ = {
          id: 'custom-' + Date.now(),
          category: document.getElementById('cq-cat').value,
          sourceType: document.getElementById('cq-source').value,
          yearLabel: document.getElementById('cq-year').value.trim() || '個人追加問題',
          difficulty: 2,
          title: title,
          question: body,
          choices: choices,
          correctIndex: correctRadio ? Number(correctRadio.value) : 0,
          explanation: document.getElementById('cq-exp').value.trim() || '（解説未登録）',
          reference: document.getElementById('cq-ref').value.trim() || '個人ノート',
          tags: ['自作'],
          isCustom: true,
        };
        state.store = Storage.addCustomQuestion(state.store, newQ);
        state.mgrShowForm = false;
        state.mgrToast = '新しい問題を localStorage に追加しました。';
        render();
      };
    }

    document.querySelectorAll('[data-del-cq]').forEach((btn) => {
      btn.onclick = () => {
        state.store = Storage.deleteCustomQuestion(state.store, btn.getAttribute('data-del-cq'));
        render();
      };
    });

    const mgrSearch = document.getElementById('mgr-search-input');
    if (mgrSearch) {
      mgrSearch.oninput = () => {
        state.mgrSearch = mgrSearch.value;
        render();
        const el = document.getElementById('mgr-search-input');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      };
    }

    const mgrCat = document.getElementById('mgr-cat-select');
    if (mgrCat) {
      mgrCat.onchange = () => {
        state.mgrCategory = mgrCat.value;
        render();
      };
    }

    // Quiz events
    const btnExit = document.getElementById('btn-quiz-exit');
    if (btnExit) {
      btnExit.onclick = () => {
        state.quiz = null;
        render();
      };
    }

    const btnRetry = document.getElementById('btn-quiz-retry');
    if (btnRetry && state.quiz) {
      btnRetry.onclick = () => {
        if (state.quiz.categoryId === 'past_random5') startPastExamRandom5();
        else if (state.quiz.categoryId && state.quiz.categoryId.startsWith('past_')) {
          startPastExamYear(state.quiz.categoryId.slice(5), state.quiz.mode === 'mock');
        } else if (state.quiz.mode === 'mock') startMockExamMode();
        else if (state.quiz.mode === 'weakness') startWeaknessMode();
        else startStudyMode(state.quiz.categoryId || 'all');
      };
    }

    document.querySelectorAll('[data-choice]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-choice'));
        if (!state.quiz) return;
        const q = state.quiz.questions[state.quiz.index];
        if (state.quiz.mode === 'mock') {
          state.quiz.mockAnswers[q.id] = idx;
        } else {
          state.quiz.selected = idx;
        }
        render();
      };
    });

    const btnStudySubmit = document.getElementById('btn-study-submit');
    if (btnStudySubmit) btnStudySubmit.onclick = submitStudyAnswer;

    const btnStudyNext = document.getElementById('btn-study-next');
    if (btnStudyNext) btnStudyNext.onclick = nextStudyQuestion;

    const btnMockPrev = document.getElementById('btn-mock-prev');
    if (btnMockPrev) {
      btnMockPrev.onclick = () => {
        if (state.quiz && state.quiz.index > 0) {
          state.quiz.index -= 1;
          render();
        }
      };
    }

    const btnMockNext = document.getElementById('btn-mock-next');
    if (btnMockNext) {
      btnMockNext.onclick = () => {
        if (state.quiz && state.quiz.index + 1 < state.quiz.questions.length) {
          state.quiz.index += 1;
          render();
        }
      };
    }

    document.querySelectorAll('[data-jump-q]').forEach((btn) => {
      btn.onclick = () => {
        if (state.quiz) {
          state.quiz.index = Number(btn.getAttribute('data-jump-q'));
          render();
        }
      };
    });

    const btnFinish1 = document.getElementById('btn-finish-mock');
    const btnFinish2 = document.getElementById('btn-finish-mock-bottom');
    [btnFinish1, btnFinish2].forEach((b) => {
      if (b) {
        b.onclick = () => {
          const answeredCount = Object.keys(state.quiz.mockAnswers).length;
          const total = state.quiz.questions.length;
          if (answeredCount < total) {
            if (!window.confirm('未解答の問題が ' + (total - answeredCount) + ' 問あります。このまま採点しますか？')) {
              return;
            }
          }
          finishMockExam();
        };
      }
    });

    const btnBookmark = document.getElementById('btn-bookmark-q');
    if (btnBookmark && state.quiz) {
      btnBookmark.onclick = () => {
        const q = state.quiz.questions[state.quiz.index];
        state.store = Storage.toggleBookmark(state.store, q.id);
        render();
      };
    }

    // Review expanders
    document.querySelectorAll('[data-glossary-filter]').forEach((btn) => {
      btn.onclick = () => {
        state.glossaryFilter = btn.getAttribute('data-glossary-filter');
        render();
      };
    });

    const glossarySearchInput = document.getElementById('glossary-search-input');
    if (glossarySearchInput) {
      glossarySearchInput.oninput = () => {
        state.glossarySearch = glossarySearchInput.value;
        render();
        const el = document.getElementById('glossary-search-input');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      };
    }

    document.querySelectorAll('[data-font-scale]').forEach((btn) => {
      btn.onclick = () => {
        const val = parseFloat(btn.getAttribute('data-font-scale'));
        if (!Number.isFinite(val)) return;
        state.fontScale = val;
        applyFontScale(val);
        render();
      };
    });

    document.querySelectorAll('[data-toggle-inline-glossary]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!state.quiz) return;
        const k = btn.getAttribute('data-toggle-inline-glossary');
        state.quiz.activeGlossaryKey = k;
        render();
      };
    });

    document.querySelectorAll('[data-close-inline-glossary]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!state.quiz) return;
        state.quiz.activeGlossaryKey = null;
        render();
      };
    });

    document.querySelectorAll('[data-toggle-inline-law]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!state.quiz) return;
        const k = btn.getAttribute('data-toggle-inline-law');
        state.quiz.activeLawKey = k;
        render();
      };
    });

    document.querySelectorAll('[data-close-inline-law]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!state.quiz) return;
        state.quiz.activeLawKey = null;
        render();
      };
    });

    document.querySelectorAll('[data-toggle-review]').forEach((el) => {
      el.onclick = () => {
        const qId = el.getAttribute('data-toggle-review');
        state.quiz.expandedReviewIds[qId] = !state.quiz.expandedReviewIds[qId];
        render();
      };
    });

    const btnExpWrong = document.getElementById('btn-expand-wrong');
    if (btnExpWrong) {
      btnExpWrong.onclick = () => {
        state.quiz.expandedReviewIds = {};
        state.quiz.results.forEach((r) => {
          if (!r.isCorrect) state.quiz.expandedReviewIds[r.question.id] = true;
        });
        render();
      };
    }

    const btnExpAll = document.getElementById('btn-expand-all');
    if (btnExpAll) {
      btnExpAll.onclick = () => {
        state.quiz.results.forEach((r) => {
          state.quiz.expandedReviewIds[r.question.id] = true;
        });
        render();
      };
    }

    // Calc events
    const btnCalc = document.getElementById('btn-toggle-calc');
    if (btnCalc) {
      btnCalc.onclick = () => {
        state.calcOpen = !state.calcOpen;
        render();
      };
    }
    const btnCloseCalc = document.getElementById('btn-close-calc');
    if (btnCloseCalc) {
      btnCloseCalc.onclick = () => {
        state.calcOpen = false;
        render();
      };
    }
    const calcInput = document.getElementById('calc-expr-input');
    if (calcInput) {
      calcInput.oninput = () => {
        state.calcExpr = calcInput.value;
      };
      calcInput.onkeydown = (e) => {
        if (e.key === 'Enter') {
          state.calcResult = safeEvalMath(state.calcExpr);
          render();
        }
      };
    }
    const calcAc = document.getElementById('calc-ac');
    if (calcAc) {
      calcAc.onclick = () => {
        state.calcExpr = '';
        state.calcResult = '';
        render();
      };
    }
    const calcBs = document.getElementById('calc-bs');
    if (calcBs) {
      calcBs.onclick = () => {
        state.calcExpr = state.calcExpr.slice(0, -1);
        render();
      };
    }
    const calcAns = document.getElementById('calc-ans');
    if (calcAns) {
      calcAns.onclick = () => {
        if (state.calcResult && state.calcResult !== 'Error') {
          state.calcExpr = state.calcResult;
          render();
        }
      };
    }
    document.querySelectorAll('[data-calc-btn]').forEach((btn) => {
      btn.onclick = () => {
        const val = btn.getAttribute('data-calc-btn');
        if (val === '=') {
          state.calcResult = safeEvalMath(state.calcExpr);
        } else {
          state.calcExpr += val;
        }
        render();
      };
    });
    const calcMemo = document.getElementById('calc-memo-ta');
    if (calcMemo) {
      calcMemo.oninput = () => {
        state.calcMemo = calcMemo.value;
      };
    }
  }

  // Global keyboard shortcuts for Study Mode
  window.addEventListener('keydown', (e) => {
    if (!state.quiz || state.quiz.completed || state.calcOpen) return;
    if (state.quiz.mode === 'mock') return;
    if (['1', '2', '3', '4', '5'].includes(e.key) && !state.quiz.submitted) {
      const idx = Number(e.key) - 1;
      const q = state.quiz.questions[state.quiz.index];
      if (q && idx < q.choices.length) {
        state.quiz.selected = idx;
        render();
      }
    } else if (e.key === 'Enter') {
      if (!state.quiz.submitted && state.quiz.selected !== null) {
        submitStudyAnswer();
      } else if (state.quiz.submitted) {
        nextStudyQuestion();
      }
    }
  });

  applyFontScale(state.fontScale);
  render();

  fetch('./glossary_cards.json')
    .then((res) => (res.ok ? res.json() : null))
    .then((cards) => {
      if (Array.isArray(cards) && cards.length > 0) {
        GLOSSARY_CARDS = cards;
        render();
      }
    })
    .catch(() => {});
})();

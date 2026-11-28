(function () {
  const STORAGE_KEY = 'lhinvestigator_prep_store_v1';

  function getLocalDateString(ts) {
    const d = ts ? new Date(ts) : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function createEmptyStore() {
    return {
      version: 1,
      attempts: [],
      questionStats: {},
      mockExams: [],
      customQuestions: [],
      dailyGoal: 10,
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyStore();
      const parsed = JSON.parse(raw);
      return {
        version: 1,
        attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
        questionStats:
          parsed.questionStats && typeof parsed.questionStats === 'object'
            ? parsed.questionStats
            : {},
        mockExams: Array.isArray(parsed.mockExams) ? parsed.mockExams : [],
        customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
        dailyGoal: typeof parsed.dailyGoal === 'number' && parsed.dailyGoal > 0 ? parsed.dailyGoal : 10,
      };
    } catch (e) {
      return createEmptyStore();
    }
  }

  function saveStore(store) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      console.error('localStorageへの保存に失敗しました:', e);
    }
  }

  function recordAttempt(store, params) {
    const now = Date.now();
    const attempt = {
      id: now + '-' + Math.random().toString(36).slice(2, 7),
      timestamp: now,
      date: getLocalDateString(now),
      questionId: params.questionId,
      category: params.category,
      selectedIndex: params.selectedIndex,
      isCorrect: params.isCorrect,
      timeSpentMs: params.timeSpentMs || 0,
      mode: params.mode, // 'study' | 'weakness' | 'mock'
    };

    const prevStat = store.questionStats[params.questionId] || {
      attempts: 0,
      correctCount: 0,
      lastAnsweredAt: 0,
      lastCorrect: false,
      bookmarked: false,
      wrongStreak: 0,
    };

    const updatedStat = {
      attempts: prevStat.attempts + 1,
      correctCount: prevStat.correctCount + (params.isCorrect ? 1 : 0),
      lastAnsweredAt: now,
      lastCorrect: params.isCorrect,
      bookmarked: prevStat.bookmarked,
      wrongStreak: params.isCorrect ? 0 : prevStat.wrongStreak + 1,
    };

    const next = {
      version: 1,
      attempts: store.attempts.concat([attempt]),
      questionStats: Object.assign({}, store.questionStats, {
        [params.questionId]: updatedStat,
      }),
      mockExams: store.mockExams,
      customQuestions: store.customQuestions,
      dailyGoal: store.dailyGoal,
    };
    saveStore(next);
    return next;
  }

  function toggleBookmark(store, questionId) {
    const prevStat = store.questionStats[questionId] || {
      attempts: 0,
      correctCount: 0,
      lastAnsweredAt: 0,
      lastCorrect: false,
      bookmarked: false,
      wrongStreak: 0,
    };
    const nextStats = Object.assign({}, store.questionStats);
    nextStats[questionId] = Object.assign({}, prevStat, {
      bookmarked: !prevStat.bookmarked,
    });
    const next = Object.assign({}, store, { questionStats: nextStats });
    saveStore(next);
    return next;
  }

  function recordMockExam(store, exam) {
    const now = Date.now();
    const record = Object.assign(
      {
        id: 'mock-' + now,
        timestamp: now,
        date: getLocalDateString(now),
      },
      exam
    );
    const next = Object.assign({}, store, {
      mockExams: store.mockExams.concat([record]),
    });
    saveStore(next);
    return next;
  }

  function addCustomQuestion(store, q) {
    const next = Object.assign({}, store, {
      customQuestions: store.customQuestions.concat([Object.assign({}, q, { isCustom: true })]),
    });
    saveStore(next);
    return next;
  }

  function deleteCustomQuestion(store, id) {
    const next = Object.assign({}, store, {
      customQuestions: store.customQuestions.filter((q) => q.id !== id),
    });
    saveStore(next);
    return next;
  }

  function updateDailyGoal(store, goal) {
    const next = Object.assign({}, store, {
      dailyGoal: Math.max(1, Math.min(100, goal)),
    });
    saveStore(next);
    return next;
  }

  function getDailyStats(attempts, days) {
    const numDays = days || 14;
    const byDate = {};
    attempts.forEach((a) => {
      if (!byDate[a.date]) byDate[a.date] = { attempts: 0, correct: 0 };
      byDate[a.date].attempts += 1;
      if (a.isCorrect) byDate[a.date].correct += 1;
    });

    const today = new Date();
    const windowDates = [];
    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      windowDates.push(getLocalDateString(d.getTime()));
    }

    let runningTotal = 0;
    let runningCorrect = 0;
    const firstDate = windowDates[0];
    attempts.forEach((a) => {
      if (a.date < firstDate) {
        runningTotal += 1;
        if (a.isCorrect) runningCorrect += 1;
      }
    });

    return windowDates.map((date) => {
      const entry = byDate[date];
      const att = entry ? entry.attempts : 0;
      const cor = entry ? entry.correct : 0;
      runningTotal += att;
      runningCorrect += cor;
      const parts = date.split('-');
      return {
        date: date,
        label: Number(parts[1]) + '/' + Number(parts[2]),
        attempts: att,
        correct: cor,
        accuracy: att > 0 ? Math.round((cor / att) * 100) : null,
        cumulativeAccuracy: runningTotal > 0 ? Math.round((runningCorrect / runningTotal) * 100) : null,
      };
    });
  }

  function getCategoryProgress(store, allQuestions, categories) {
    return categories.map((cat) => {
      const catQuestions = allQuestions.filter((q) => q.category === cat.id);
      const covered = catQuestions.filter((q) => {
        const st = store.questionStats[q.id];
        return st && st.attempts > 0;
      }).length;

      const catAttempts = store.attempts.filter((a) => a.category === cat.id);
      const totalAtt = catAttempts.length;
      const totalCor = catAttempts.filter((a) => a.isCorrect).length;
      const accuracy = totalAtt > 0 ? Math.round((totalCor / totalAtt) * 100) : null;

      const recentSlice = catAttempts.slice(-5);
      const recentAccuracy =
        recentSlice.length > 0
          ? Math.round((recentSlice.filter((a) => a.isCorrect).length / recentSlice.length) * 100)
          : null;

      let delta = null;
      let trend = 'none';
      if (catAttempts.length >= 6 && recentAccuracy !== null) {
        const prevSlice = catAttempts.slice(-10, -5);
        const prevAcc = Math.round(
          (prevSlice.filter((a) => a.isCorrect).length / prevSlice.length) * 100
        );
        delta = recentAccuracy - prevAcc;
        trend = delta > 3 ? 'up' : delta < -3 ? 'down' : 'flat';
      } else if (recentAccuracy !== null && accuracy !== null) {
        delta = recentAccuracy - accuracy;
        trend = delta > 3 ? 'up' : delta < -3 ? 'down' : 'flat';
      }

      return {
        categoryId: cat.id,
        totalQuestions: catQuestions.length,
        coveredQuestions: covered,
        attempts: totalAtt,
        correct: totalCor,
        accuracy: accuracy,
        recentAccuracy: recentAccuracy,
        deltaFromPrevious: delta,
        trend: trend,
      };
    });
  }

  function getStudyStreak(attempts) {
    if (attempts.length === 0) return 0;
    const dateSet = new Set(attempts.map((a) => a.date));
    const today = new Date();
    const todayStr = getLocalDateString(today.getTime());
    let offset = dateSet.has(todayStr) ? 0 : 1;
    let streak = 0;

    while (true) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      const ds = getLocalDateString(d.getTime());
      if (dateSet.has(ds)) {
        streak += 1;
        offset += 1;
      } else {
        break;
      }
    }
    return streak;
  }

  window.ExamStorage = {
    getLocalDateString: getLocalDateString,
    createEmptyStore: createEmptyStore,
    loadStore: loadStore,
    saveStore: saveStore,
    recordAttempt: recordAttempt,
    toggleBookmark: toggleBookmark,
    recordMockExam: recordMockExam,
    addCustomQuestion: addCustomQuestion,
    deleteCustomQuestion: deleteCustomQuestion,
    updateDailyGoal: updateDailyGoal,
    getDailyStats: getDailyStats,
    getCategoryProgress: getCategoryProgress,
    getStudyStreak: getStudyStreak,
  };
})();

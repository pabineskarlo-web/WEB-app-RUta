const bank = window.RUTA_QUESTION_BANK || [];
const storageKey = "ruta-learning-progress-v1";
const themeStorageKey = "ruta-theme";
const legacySessionGapMs = 10 * 60 * 1000;
const examDoubleClickDelayMs = 500;
const assistantHistoryLimit = 21;
const assistantConversationLimit = 42;
const sentenceSegmenter = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter("en", { granularity: "sentence" })
  : null;
const categories = [...new Set(bank.map((item) => item.category))];
const lessonItems = bank.filter((item) => item.category !== "Road signs");
const signItems = bank.filter((item) => item.category === "Road signs");

const assistantTranslations = {
  en: {
    title: "RUTA learning assistant",
    status: "Here to help you learn",
    health: {
      checking: "Checking chat server...",
      ready: "Local AI assistant ready",
      ollamaUnavailable: "Ollama isn't running — start Ollama to chat",
      modelMissing: "Model missing — run ollama pull {model}",
      serverUnavailable: "Can't reach chat server — use the URL printed by python server.py",
    },
    launcher: "Open RUTA learning assistant",
    minimize: "Minimize chat",
    fullscreen: "Enter fullscreen chat",
    exitFullscreen: "Exit fullscreen chat",
    inputLabel: "Ask RUTA a question",
    placeholder: "Ask about lessons or RUTA...",
    send: "Send message",
    disclaimer: "Your messages and lesson progress are processed locally by Ollama on this computer. Learning guidance only; follow current official traffic guidance.",
    welcome: "Hi! I can help you choose a lesson, understand your progress, or find your way around RUTA. What would you like to learn?",
    suggestions: [
      ["Where should I start?", "Where should I start learning?"],
      ["What can I do here?", "What can I do in RUTA?"],
      ["Recommend a lesson", "Recommend a lesson based on my progress."],
    ],
    thinking: "Thinking...",
    failed: "I couldn't reach the learning assistant. Check your connection and try again.",
    serverUnavailable: "Can't reach the chat server. Open the same URL printed by python server.py and make sure its server window is still running.",
    invalidReply: "I couldn't read the assistant's reply. Please try again.",
  },
  tl: {
    title: "Katulong sa pag-aaral ng RUTA",
    status: "Handang tumulong sa pag-aaral",
    health: {
      checking: "Sinusuri ang chat server...",
      ready: "Handa na ang lokal na AI assistant",
      ollamaUnavailable: "Hindi tumatakbo ang Ollama — buksan ito para makipag-chat",
      modelMissing: "Wala ang model — patakbuhin ang ollama pull {model}",
      serverUnavailable: "Hindi maabot ang chat server — gamitin ang URL mula sa python server.py",
    },
    launcher: "Buksan ang katulong sa pag-aaral ng RUTA",
    minimize: "Isara ang chat",
    fullscreen: "I-fullscreen ang chat",
    exitFullscreen: "Isara ang fullscreen",
    inputLabel: "Magtanong sa RUTA",
    placeholder: "Magtanong tungkol sa aralin o RUTA...",
    send: "Ipadala ang mensahe",
    disclaimer: "Pinoproseso nang lokal ng Ollama sa computer na ito ang iyong mga mensahe at progreso. Gabay lamang; sundin ang kasalukuyang opisyal na gabay sa trapiko.",
    welcome: "Kumusta! Matutulungan kitang pumili ng aralin, unawain ang iyong progreso, o maglibot sa RUTA. Ano ang gusto mong matutuhan?",
    suggestions: [
      ["Saan ako magsisimula?", "Saan ako dapat magsimulang mag-aral?"],
      ["Ano ang laman ng RUTA?", "Ano ang maaari kong gawin sa RUTA?"],
      ["Magrekomenda ng aralin", "Magrekomenda ng aralin batay sa aking progreso."],
    ],
    thinking: "Nag-iisip...",
    failed: "Hindi maabot ang katulong sa pag-aaral. Suriin ang koneksyon at subukan muli.",
    serverUnavailable: "Hindi maabot ang chat server. Buksan ang parehong URL na inilabas ng python server.py at tiyaking tumatakbo pa ang server.",
    invalidReply: "Hindi mabasa ang sagot ng katulong. Pakisubukan muli.",
  },
};

const translations = {
  en: {
    navHome: "Home", navLearn: "Study guide", navSigns: "Road signs", navPractice: "Scenario practice", navExam: "Mock exam", navProgress: "My progress",
    offlineReady: "Ready offline", offlineDesc: "Your road guide, anywhere.", languageLabel: "Language", breadcrumb: "Road awareness", offline: "Offline ready",
    heroEyebrow: "YOUR EVERYDAY ROAD-SAFETY GUIDE", heroTitle: "Know the road.<br>Make it safer.", heroDescription: "A pocket guide to Philippine traffic rules, road signs, and safer journeys — in English and Filipino.",
    startLearning: "Start learning", tryScenario: "Try a scenario", heroNote: "Built for everyday awareness, not just exam day.", sharedRoad: "A safer shared road", smallSteps: "starts with small steps.",
    exploreKicker: "EXPLORE RUTA", exploreTitle: "Your guide to the road", signCardTitle: "Road sign library", signCardDesc: "Recognize signs and understand what they mean.",
    ruleCardTitle: "Rules & road etiquette", ruleCardDesc: "Practical lessons for sharing the road safely.", lawCardTitle: "Laws & penalties", lawCardDesc: "Quickly look up common Philippine traffic laws.",
    practiceCardTitle: "Practice by lesson", practiceCardDesc: "Answer lesson-based questions and get feedback right away.", quickPractice: "Quick practice",
    keepGoing: "KEEP GOING", welcomeProgress: "Your learning journey starts here.", welcomeProgressSub: "Explore a topic to build your road-safety knowledge.",
    reviewed: "reviewed", viewProgress: "View progress", disclaimer: "For education and awareness only. Always follow current official guidance and local traffic instructions.", examLink: "Prepare with a mock exam →",
    darkMode: "Dark mode", themeOn: "On", themeOff: "Off", stopExam: "Stop exam", stopExamConfirm: "Stop this exam now? Your answers will be discarded and no score will be saved.", examStopped: "Exam stopped. Your score was not saved.",
    learnKicker: "LEARN AT YOUR OWN PACE", learnTitle: "Study guide", learnDescription: "Browse practical rules, road etiquette, and important traffic laws.",
    searchLessons: "Search lessons...", filterCategory: "Filter by topic", allTopics: "All topics", noResults: "No items match your search.",
    signsKicker: "KNOW WHAT THE ROAD IS TELLING YOU", signsTitle: "Road sign library", signsDescription: "A visual reference for Philippine road signs, markings, and signals.",
    searchSigns: "Search road signs...", allSigns: "All sign types", regulatory: "Regulatory", warning: "Warning", informational: "Informational",
    practiceKicker: "PRACTICE BY TOPIC", practiceTitle: "Scenario practice", practiceDescription: "Choose a lesson and answer one question at a time. See the correct answer and explanation right away.",
    noTimer: "No timer · Learn as you go", practiceTipKicker: "A LITTLE PRACTICE GOES A LONG WAY", practiceTipTitle: "Understand the why.",
    practiceTipDesc: "Each answer includes an explanation and a learning note, so you can understand the rule behind the choice.",
    practiceTopic: "Choose a lesson", scenarioCountLabel: "Questions in this topic", reviewTopics: "Review study topics",
    practiceQuestionPrompt: "Which statement correctly describes", correct: "That's right.", incorrect: "Not quite. Review the correct answer and explanation.",
    explanation: "Explanation", learningNote: "ROAD-SAFETY NOTE", scenarioProgress: "Question", nextQuestion: "Next question",
    finishPractice: "Finish practice", practiceComplete: "Topic practice complete", practiceScore: "You answered correctly",
    restartPractice: "Practice this topic again", practiceQuestionLabel: "Question",
    examKicker: "TAKE YOUR TIME, THEN TEST YOURSELF", examTitle: "Mock exam", examDescription: "Choose an exam format and the number of questions you'd like to answer.",
    readyCheck: "READY WHEN YOU ARE", examReadyTitle: "Choose your exam format.",
    examReadyDesc: "Questions are drawn from all five RUTA study topics and shuffled each time. Double-click an answer or use Next to move on. Review your answers after submitting.",
    questionCountLabel: "Number of questions", questions: "questions", mockModeKicker: "MOCK EXAM", blitzModeKicker: "FAST-PACED EXAM",
    mockModeTitle: "Mock Exam", mockModeDescription: "A 60-minute overall timer gives you time to answer and review before submitting.",
    blitzModeTitle: "Blitz", blitzModeDescription: "Beat the clock: 20 seconds when the question and every answer are one sentence; 40 seconds when any are longer. Unanswered questions count as wrong and advance automatically.",
    mockTimerSummary: "60-minute overall timer", blitzTimerSummary: "20 or 40 seconds per question",
    startExam: "Start Mock Exam", startBlitz: "Start Blitz", examNote: "Practice tool only — not an official LTO examination.",
    question: "Question", of: "of", previous: "Previous", next: "Next", submitExam: "Submit exam", unanswered: "unanswered", examTimeUp: "Time is up. Your exam has been submitted.",
    examTimerLabel: "Exam time", questionTimerLabel: "Question time", blitzTimeout: "Time's up. Counted as wrong; moving to the next question.",
    examResultsTitle: "Practice complete", scoreLabel: "correct", reviewMistakes: "Review the questions you missed.", allCorrect: "Excellent work — you got every question right.",
    retryExam: "Try another exam", done: "Done", examReview: "ANSWER REVIEW", yourAnswer: "Your answer", correctAnswer: "Correct answer",
    progressKicker: "YOUR ROAD-SAFETY JOURNEY", progressTitle: "My progress", progressDescription: "A little learning today can make a difference on the road tomorrow.",
    resetProgress: "Reset progress", byTopic: "BY TOPIC", topicProgress: "Topic progress", recentActivity: "RECENT ACTIVITY", activityTitle: "Learning history",
    cardsReviewed: "Cards reviewed", practiceSessions: "Scenario sessions", mockExams: "Exam sessions", bestScore: "Best score",
    noActivity: "Your learning activity will appear here.", clearConfirm: "Reset all saved RUTA progress on this device?",
    lesson: "lesson", sign: "sign", signs: "signs", lawsAndPenalties: "Laws and penalties", trafficRules: "Traffic rules",
    roadSigns: "Road signs", rightOfWay: "Right of way", defensiveDriving: "Defensive driving",
    itemLabel: "LEARNING CARD", imageUnavailable: "Sign illustration", english: "English", filipino: "Filipino",
    ltoNote: "PRACTICAL NOTE", markReviewed: "Mark as reviewed", alreadyReviewed: "Reviewed", close: "Close",
    regulatory: "Regulatory", warning: "Warning", informational: "Informational",
    practiceSession: "Topic practice", examSession: "Mock exam", blitzSession: "Blitz", sessionScore: "Score", sessionPercent: "Percentage",
    questionResults: "Question results", sessionCorrect: "Correct", sessionIncorrect: "Incorrect", inProgress: "In progress",
    olderSessionDetails: "Individual answers aren't available for this older history entry.", reviewedToast: "Saved to your reviewed cards.",
    resetToast: "Your progress has been reset.", scoreToast: "Exam result saved to your progress.",
    bankError: "The study content could not be loaded. Check that the RUTA files are together in the same folder.",
    answerRequired: "Choose an answer before continuing.", submitConfirm: "Submit your exam now?", startOver: "Start a new exam",
  },
  tl: {
    navHome: "Home", navLearn: "Gabay sa pag-aaral", navSigns: "Mga senyas sa kalsada", navPractice: "Pagsasanay sa sitwasyon", navExam: "Pagsusulit", navProgress: "Aking progreso",
    offlineReady: "Handa kahit offline", offlineDesc: "Gabay sa kalsada, kahit saan.", languageLabel: "Wika", breadcrumb: "Kaalaman sa kalsada", offline: "Handa offline",
    heroEyebrow: "GABAY SA KALIGTASAN SA KALSADA", heroTitle: "Unawain ang daan.<br>Gawing mas ligtas.", heroDescription: "Gabay sa mga batas-trapiko, senyas sa kalsada, at ligtas na paglalakbay sa Pilipinas — sa Ingles at Filipino.",
    startLearning: "Magsimulang matuto", tryScenario: "Subukan ang sitwasyon", heroNote: "Para sa pang-araw-araw na kaalaman, hindi lang sa araw ng pagsusulit.", sharedRoad: "Mas ligtas na kalsada", smallSteps: "nagsisimula sa maliliit na hakbang.",
    exploreKicker: "TUKLASIN ANG RUTA", exploreTitle: "Gabay mo sa kalsada", signCardTitle: "Aklatan ng mga senyas", signCardDesc: "Kilalanin ang mga senyas at unawain ang kahulugan ng mga ito.",
    ruleCardTitle: "Mga tuntunin at asal", ruleCardDesc: "Mga praktikal na aralin sa ligtas na pakikibahagi sa kalsada.", lawCardTitle: "Mga batas at multa", lawCardDesc: "Mabilis na sanggunian sa mga batas-trapiko sa Pilipinas.",
    practiceCardTitle: "Magsanay ayon sa aralin", practiceCardDesc: "Sumagot ng mga tanong sa aralin at makita agad ang paliwanag.", quickPractice: "Maikling pagsasanay",
    keepGoing: "IPAGPATULOY", welcomeProgress: "Dito nagsisimula ang pagkatuto mo.", welcomeProgressSub: "Pumili ng paksa upang mapalawak ang kaalaman sa kaligtasan.",
    reviewed: "narepaso", viewProgress: "Tingnan ang progreso", disclaimer: "Para sa edukasyon at kaalaman lamang. Laging sundin ang opisyal na gabay at lokal na tagubilin sa trapiko.", examLink: "Maghanda sa pagsusulit →",
    darkMode: "Dark mode", themeOn: "Naka-on", themeOff: "Naka-off", stopExam: "Ihinto ang pagsusulit", stopExamConfirm: "Ihihinto na ba ang pagsusulit? Mabubura ang mga sagot at hindi mase-save ang iskor.", examStopped: "Itinigil ang pagsusulit. Hindi na-save ang iskor.",
    learnKicker: "MATUTO SA SARILI MONG BILIS", learnTitle: "Gabay sa pag-aaral", learnDescription: "Tuklasin ang mga tuntunin, wastong asal sa kalsada, at mahahalagang batas-trapiko.",
    searchLessons: "Maghanap ng aralin...", filterCategory: "Salain ayon sa paksa", allTopics: "Lahat ng paksa", noResults: "Walang katugmang resulta.",
    signsKicker: "UNAWAIN ANG MGA SENYAS SA KALSADA", signsTitle: "Aklatan ng mga senyas", signsDescription: "Biswal na sanggunian sa mga senyas, marka, at ilaw-trapiko sa Pilipinas.",
    searchSigns: "Maghanap ng senyas...", allSigns: "Lahat ng uri", allSigns: "Lahat ng uri", regulatory: "Nag-uutos", warning: "Babala", informational: "Pangkaalaman",
    practiceKicker: "MAGSANAY AYON SA PAKSA", practiceTitle: "Pagsasanay sa sitwasyon", practiceDescription: "Pumili ng aralin at sumagot ng tig-iisang tanong. Makikita agad ang tamang sagot at paliwanag.",
    noTimer: "Walang oras · Matuto habang nagsasanay", practiceTipKicker: "MAHALAGA ANG BAWAT PAGSASANAY", practiceTipTitle: "Unawain kung bakit.",
    practiceTipDesc: "May paliwanag at praktikal na tala ang bawat sagot upang maunawaan mo ang tuntunin.",
    practiceTopic: "Pumili ng aralin", scenarioCountLabel: "Mga tanong sa paksang ito", reviewTopics: "Balikan ang mga paksa",
    practiceQuestionPrompt: "Aling pahayag ang wastong naglalarawan sa", correct: "Tama.", incorrect: "Hindi ito ang tamang sagot. Repasuhin ang tamang sagot at paliwanag.",
    explanation: "Paliwanag", learningNote: "PAALALA SA KALIGTASAN", scenarioProgress: "Tanong", nextQuestion: "Susunod na tanong",
    finishPractice: "Tapusin ang pagsasanay", practiceComplete: "Tapos na ang pagsasanay sa paksa", practiceScore: "Mga tamang sagot mo",
    restartPractice: "Ulitin ang pagsasanay sa paksang ito", practiceQuestionLabel: "Tanong",
    examKicker: "MAGHANDA AT SUBUKAN ANG SARILI", examTitle: "Pagsusulit sa pagsasanay", examDescription: "Piliin ang uri ng pagsusulit at bilang ng mga tanong na sasagutan.",
    readyCheck: "KAPAG HANDA KA NA", examReadyTitle: "Piliin ang uri ng pagsusulit.",
    examReadyDesc: "Mula sa limang paksa ng RUTA ang mga tanong at iba-iba ang ayos sa bawat pagsubok. I-double-click ang sagot o gamitin ang Susunod. Maaari mong repasuhin ang mga sagot pagkatapos magsumite.",
    questionCountLabel: "Bilang ng mga tanong", questions: "tanong", mockModeKicker: "MOCK EXAM", blitzModeKicker: "MABILISANG PAGSUSULIT",
    mockModeTitle: "Mock Exam", mockModeDescription: "May 60 minutong takdang oras upang sumagot at repasuhin ang mga sagot bago magsumite.",
    blitzModeTitle: "Blitz", blitzModeDescription: "Sagutin sa oras: 20 segundo kung tig-iisang pangungusap ang tanong at bawat sagot; 40 segundo kung mas mahaba ang alinman. Ang mga tanong na walang sagot ay mabibilang na mali at awtomatikong lilipat sa susunod.",
    mockTimerSummary: "60 minutong takdang oras", blitzTimerSummary: "20 o 40 segundo bawat tanong",
    startExam: "Simulan ang Mock Exam", startBlitz: "Simulan ang Blitz", examNote: "Pagsasanay lamang — hindi ito opisyal na pagsusulit ng LTO.",
    question: "Tanong", of: "sa", previous: "Nakaraan", next: "Susunod", submitExam: "Ipasa ang pagsusulit", unanswered: "walang sagot", examTimeUp: "Ubos na ang oras. Naipasa na ang iyong pagsusulit.",
    examTimerLabel: "Oras ng pagsusulit", questionTimerLabel: "Oras sa tanong", blitzTimeout: "Naubos ang oras. Mali ang bilang; lilipat sa susunod na tanong.",
    examResultsTitle: "Tapos na ang pagsasanay", scoreLabel: "tama", reviewMistakes: "Repasuhin ang mga tanong na hindi nasagot nang tama.", allCorrect: "Napakahusay — lahat ng sagot mo ay tama.",
    retryExam: "Subukan muli", done: "Tapos na", examReview: "PAGSUSURI NG SAGOT", yourAnswer: "Sagot mo", correctAnswer: "Tamang sagot",
    progressKicker: "PAG-UNLAD SA KALIGTASAN SA KALSADA", progressTitle: "Aking progreso", progressDescription: "Ang kaalaman ngayon ay makatutulong sa mas ligtas na biyahe bukas.",
    resetProgress: "I-reset ang progreso", byTopic: "AYON SA PAKSA", topicProgress: "Progreso sa paksa", recentActivity: "KAMAKAILANG GAWAIN", activityTitle: "Kasaysayan ng pag-aaral",
    cardsReviewed: "Mga araling nirepaso", practiceSessions: "Mga sesyon ng sitwasyon", mockExams: "Mga sesyon ng pagsusulit", bestScore: "Pinakamataas na iskor",
    noActivity: "Lalabas dito ang mga aktibidad mo sa pag-aaral.", clearConfirm: "I-reset ang lahat ng progreso sa RUTA sa device na ito?",
    lesson: "aralin", sign: "senyas", signs: "senyas", lawsAndPenalties: "Mga batas at multa", trafficRules: "Mga tuntunin sa trapiko",
    roadSigns: "Mga senyas sa kalsada", rightOfWay: "Karapatang mauna", defensiveDriving: "Ligtas na pagmamaneho",
    itemLabel: "KARD NG KAALAMAN", imageUnavailable: "Guhit ng senyas", english: "Ingles", filipino: "Filipino",
    ltoNote: "PRAKTIKAL NA PAALALA", markReviewed: "Markahang nirepaso", alreadyReviewed: "Nirepaso na", close: "Isara",
    regulatory: "Nag-uutos", warning: "Babala", informational: "Pangkaalaman",
    practiceSession: "Pagsasanay ayon sa paksa", examSession: "Mock Exam", blitzSession: "Blitz", sessionScore: "Iskor", sessionPercent: "Porsiyento",
    questionResults: "Mga resulta ng tanong", sessionCorrect: "Tama", sessionIncorrect: "Mali", inProgress: "Isinasagawa",
    olderSessionDetails: "Hindi available ang mga indibidwal na sagot para sa mas lumang tala ng kasaysayan.", reviewedToast: "Nai-save na sa mga nirepaso mong aralin.",
    resetToast: "Na-reset na ang progreso mo.", scoreToast: "Nai-save na ang resulta sa progreso mo.",
    bankError: "Hindi mabuksan ang nilalaman ng pag-aaral. Tiyaking magkakasama sa iisang folder ang mga RUTA file.",
    answerRequired: "Pumili muna ng sagot bago magpatuloy.", submitConfirm: "Ipasa na ba ang pagsusulit?", startOver: "Magsimula ng bagong pagsusulit",
  },
};

const viewLabels = {
  home: { en: "Home", tl: "Home" },
  learn: { en: "Study guide", tl: "Gabay sa pag-aaral" },
  signs: { en: "Road signs", tl: "Mga senyas sa kalsada" },
  practice: { en: "Scenario practice", tl: "Pagsasanay sa sitwasyon" },
  exam: { en: "Mock exam", tl: "Pagsusulit" },
  progress: { en: "My progress", tl: "Aking progreso" },
};

const translationsByCategory = {
  "Traffic rules": "trafficRules",
  "Right of way": "rightOfWay",
  "Laws and penalties": "lawsAndPenalties",
  "Defensive driving": "defensiveDriving",
  "Road signs": "roadSigns",
};

let language = "en";
let darkMode = false;
let currentView = "home";
let currentCategory = "all";
let currentSignCategory = "all";
let currentDetail = null;
let detailLanguage = "en";
let toastTimer;
let practiceState = null;
let practiceCategory = "all";
let examState = null;
let examQuestionCount = 60;
let desktopNavigation = window.matchMedia("(min-width: 761px)").matches;
const assistantDesktop = window.matchMedia("(min-width: 1440px)");
let assistantConversation = [];
let assistantOpen = false;
let assistantFullscreen = false;
let assistantBusy = false;
let assistantHealthState = "checking";
let assistantModel = "qwen2.5:1.5b";

function readThemePreference() {
  try {
    return localStorage.getItem(themeStorageKey) === "dark";
  } catch (error) {
    console.error("Could not load the saved RUTA theme:", error);
    return false;
  }
}

function applyTheme() {
  document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  document.querySelector("#theme-switch").setAttribute("aria-pressed", String(darkMode));
  document.querySelector("#theme-value").textContent = t(darkMode ? "themeOn" : "themeOff");
  document.querySelector('meta[name="theme-color"]').content = darkMode ? "#111923" : "#f3f6fb";
}

// Earlier versions stored each practice answer separately without a session ID.
function normalizeHistorySessions(sessions) {
  const ordered = sessions
    .map((session, index) => ({ session, index }))
    .filter(({ session }) => session && typeof session === "object")
    .sort((left, right) => Number(left.session.date) - Number(right.session.date) || left.index - right.index);
  const normalized = [];
  let legacyPractice = null;
  const saveLegacyPractice = () => {
    if (!legacyPractice) return;
    const categories = [...legacyPractice.categories];
    normalized.push({
      id: `legacy-practice-${legacyPractice.startedAt}`,
      type: "practice",
      score: legacyPractice.score,
      total: legacyPractice.total,
      category: categories.length === 1 ? categories[0] : "All topics",
      date: legacyPractice.date,
      completed: true,
      legacy: true,
    });
    legacyPractice = null;
  };

  ordered.forEach(({ session }) => {
    const date = Number(session && session.date);
    const isLegacyAnswer = session
      && session.type === "practice"
      && !session.id
      && !Array.isArray(session.questions)
      && Number(session.total) === 1
      && Number.isFinite(date);
    if (!isLegacyAnswer) {
      saveLegacyPractice();
      normalized.push(session);
      return;
    }

    if (!legacyPractice || date - legacyPractice.date > legacySessionGapMs) {
      saveLegacyPractice();
      legacyPractice = {
        startedAt: date,
        date,
        score: 0,
        total: 0,
        categories: new Set(),
      };
    }
    legacyPractice.date = date;
    legacyPractice.score += Number(session.score) || 0;
    legacyPractice.total += Number(session.total) || 0;
    if (session.category) legacyPractice.categories.add(session.category);
  });
  saveLegacyPractice();
  return normalized;
}

function readProgress() {
  let saved;
  try {
    const stored = localStorage.getItem(storageKey);
    saved = stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error("Could not load saved RUTA progress:", error);
    return { reviewed: [], sessions: [] };
  }
  if (!saved || typeof saved !== "object") return { reviewed: [], sessions: [] };
  return {
    reviewed: Array.isArray(saved.reviewed) ? saved.reviewed : [],
    sessions: normalizeHistorySessions(Array.isArray(saved.sessions) ? saved.sessions : []),
  };
}

let progress = readProgress();

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
    updateDashboardProgress();
  } catch (error) {
    console.error("Could not save RUTA progress:", error);
    showToast("Progress could not be saved in this browser.");
  }
}

function t(key) {
  return translations[language][key] || translations.en[key] || key;
}

function textFor(item, field, selectedLanguage = language) {
  return selectedLanguage === "tl" && item.filipino ? item.filipino : item[field] || "";
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

function uniqueItems(items, count) {
  return shuffle(items).slice(0, count);
}

function createQuizQuestions(items, count = items.length) {
  return uniqueItems(items, count).map((item) => {
    const distractors = uniqueItems(bank.filter((candidate) => candidate.id !== item.id), 3);
    const options = shuffle([item, ...distractors]);
    return { item, options, correctIndex: options.findIndex((option) => option.id === item.id), selected: null };
  });
}

function questionPrompt(item) {
  return `${t("practiceQuestionPrompt")} “${item.title}”?`;
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

function applyTranslations() {
  document.documentElement.lang = language === "tl" ? "fil" : "en";
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const translation = t(element.dataset.i18n);
    if (element.dataset.i18nHtml === "true" || translation.includes("<br>")) {
      element.innerHTML = translation;
    } else {
      element.textContent = translation;
    }
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  renderAssistantLabels();
  document.querySelector("#language-value").textContent = language === "en" ? "English" : "Filipino";
  document.querySelector("#language-switch").setAttribute(
    "aria-label",
    language === "en" ? "Switch language to Filipino" : "Switch language to English",
  );
  applyTheme();
  document.querySelector("#breadcrumb-current").textContent = viewLabels[currentView][language];
  document.querySelector("#knowledge-count").textContent = `${bank.length} ${language === "en" ? "learning cards" : "kard ng kaalaman"}`;
  document.querySelector("#sign-count").textContent = `${signItems.length} ${t("signs")}`;
  document.querySelector("#lesson-count").textContent = `${lessonItems.length} ${t("lesson")}s`;
  document.querySelector("#law-count").textContent = `${bank.filter((item) => item.category === "Laws and penalties").length} ${language === "en" ? "references" : "sanggunian"}`;
  document.querySelector("#learn-total").textContent = `${lessonItems.length} ${t("lesson")}${language === "en" ? "s" : ""}`;
  document.querySelector("#signs-total").textContent = `${signItems.length} ${t("sign")}${language === "en" ? "s" : ""}`;
  renderTopicFilters();
  renderPracticeCategories();
  renderLessons();
  renderSigns();
  if (practiceState) renderPractice();
  if (examState && !examState.finished) renderExamQuestion();
  if (currentDetail) renderDetail();
  renderProgress();
}

function categoryName(category) {
  return t(translationsByCategory[category]);
}

function isNavigationOpen() {
  return desktopNavigation
    ? !document.querySelector(".app-shell").classList.contains("sidebar-collapsed")
    : document.querySelector("#sidebar").classList.contains("is-open");
}

function setNavigationOpen(open) {
  const appShell = document.querySelector(".app-shell");
  const sidebar = document.querySelector("#sidebar");
  const mobileOpen = !desktopNavigation && open;
  appShell.classList.toggle("sidebar-collapsed", desktopNavigation && !open);
  appShell.classList.toggle("navigation-open", mobileOpen);
  sidebar.classList.toggle("is-open", mobileOpen);
  document.querySelector("#sidebar-scrim").classList.toggle("is-visible", mobileOpen);
  const label = desktopNavigation
    ? open ? "Hide navigation" : "Show navigation"
    : open ? "Close navigation" : "Open navigation";
  document.querySelectorAll("[data-navigation-toggle]").forEach((button) => {
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", label);
  });
}

function setView(view) {
  if (!document.querySelector(`#view-${view}`)) return;
  currentView = view;
  document.querySelectorAll(".view").forEach((section) => section.classList.toggle("is-visible", section.id === `view-${view}`));
  document.querySelectorAll(".nav-link[data-view]").forEach((button) => button.classList.toggle("is-active", button.dataset.view === view));
  document.querySelector("#breadcrumb-current").textContent = viewLabels[view][language];
  if (!desktopNavigation) setNavigationOpen(false);
  if (view === "progress") renderProgress();
  if (view === "practice") renderPractice();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderPracticeCategories() {
  const filter = document.querySelector("#practice-category");
  if (!filter) return;
  filter.innerHTML = `<option value="all">${escapeHTML(t("allTopics"))}</option>${categories.map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(categoryName(category))}</option>`).join("")}`;
  filter.value = categories.includes(practiceCategory) ? practiceCategory : "all";
  practiceCategory = filter.value;
}

function renderTopicFilters() {
  const filter = document.querySelector("#learn-category");
  const currentValue = categories.includes(filter.value) ? filter.value : "all";
  filter.innerHTML = `<option value="all">${escapeHTML(t("allTopics"))}</option>${categories.map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(categoryName(category))}</option>`).join("")}`;
  filter.value = categories.includes(currentCategory) ? currentCategory : currentValue;
  currentCategory = filter.value;
  document.querySelector("#topic-shortcuts").innerHTML = [
    `<button class="topic-chip ${currentCategory === "all" ? "is-selected" : ""}" data-category="all">${escapeHTML(t("allTopics"))}</button>`,
    ...categories.map((category) => `<button class="topic-chip ${currentCategory === category ? "is-selected" : ""}" data-category="${escapeHTML(category)}">${escapeHTML(categoryName(category))}</button>`),
  ].join("");
  renderSignCategoryFilters();
}

function preview(item) {
  const sentence = textFor(item, "english");
  return sentence.length > 138 ? `${sentence.slice(0, 135).trim()}…` : sentence;
}

function renderLessons() {
  const search = document.querySelector("#learn-search").value.trim().toLocaleLowerCase();
  const visible = lessonItems.filter((item) => {
    const categoryMatches = currentCategory === "all" || item.category === currentCategory;
    const searchable = `${item.title} ${item.topic} ${item.english} ${item.filipino}`.toLocaleLowerCase();
    return categoryMatches && (!search || searchable.includes(search));
  });
  document.querySelector("#lesson-grid").innerHTML = visible.map((item) => {
    const reviewed = progress.reviewed.includes(item.id);
    const symbol = item.category === "Laws and penalties" ? "§" : item.category === "Right of way" ? "↗" : item.category === "Defensive driving" ? "✓" : "↗";
    return `<button class="lesson-card ${reviewed ? "is-reviewed" : ""}" data-item-id="${escapeHTML(item.id)}">
      <span class="lesson-icon" aria-hidden="true">${reviewed ? "✓" : symbol}</span>
      <span class="lesson-card-copy"><span class="lesson-meta">${escapeHTML(categoryName(item.category))} · ${escapeHTML(item.topic)}</span><strong>${escapeHTML(item.title)}</strong><span>${escapeHTML(preview(item))}</span></span>
    </button>`;
  }).join("");
  document.querySelector("#learn-empty").hidden = visible.length > 0;
  document.querySelector("#learn-total").textContent = `${visible.length} ${t("lesson")}${language === "en" ? "s" : ""}`;
}

function renderSignCategoryFilters() {
  const filters = [
    ["all", "allSigns"],
    ["Regulatory", "regulatory"],
    ["Warning", "warning"],
    ["Informational", "informational"],
  ];
  document.querySelector("#sign-categories").innerHTML = filters.map(([value, key]) => (
    `<button class="category-pill ${currentSignCategory === value ? "is-selected" : ""}" data-sign-category="${value}">${escapeHTML(t(key))}</button>`
  )).join("");
}

function signCategory(item) {
  const title = item.title.toLocaleLowerCase();
  if (/stop sign|give way|no entry|speed limit|no parking|no u-turn|double yellow|solid white|yellow box/.test(title)) return "Regulatory";
  if (/sharp curve|pedestrian crossing|road work|slippery|flashing|signal|light|curve/.test(title)) return "Warning";
  if (/line|crossing|sign/.test(title)) return "Regulatory";
  return "Informational";
}

function signType(item) {
  const title = item.title.toLocaleLowerCase();
  if (title.includes("stop sign")) return "stop";
  if (title.includes("give way")) return "yield";
  if (title.includes("no entry")) return "no-entry";
  if (/signal|light|beacon/.test(title)) return "signal";
  if (/line|junction|crossing/.test(title)) return "marking";
  if (/speed limit/.test(title)) return "regulatory";
  if (/stop|no parking|no u-turn/.test(title)) return "regulatory";
  if (/sign|curve|work|slippery|pedestrian/.test(title)) return "warning";
  return "info";
}

function signGlyph(item) {
  const title = item.title.toLocaleLowerCase();
  if (title.includes("stop sign")) return "STOP";
  if (title.includes("give way")) return "▼";
  if (title.includes("no entry")) return "−";
  if (title.includes("speed limit")) {
    const speedLimit = title.match(/\d+/);
    return speedLimit ? speedLimit[0] : "50";
  }
  if (/line|junction/.test(title)) return "╱";
  if (/pedestrian|work|curve|slippery/.test(title)) return "!";
  if (/signal|light/.test(title)) return "";
  if (title.includes("no parking")) return "P̸";
  if (title.includes("u-turn")) return "↶";
  return "i";
}

const SIGN_ILLUSTRATIONS = {
  "road-signs-11": '<span class="sign-illustration sign-illustration--road-surface sign-illustration--double-yellow"><span></span><span></span></span>',
  "road-signs-12": '<span class="sign-illustration sign-illustration--road-surface sign-illustration--solid-white"><span></span></span>',
  "road-signs-13": '<span class="sign-illustration sign-illustration--road-surface sign-illustration--broken-white"><span></span></span>',
  "road-signs-15": '<span class="sign-illustration sign-illustration--road-surface sign-illustration--zebra"><span></span><span></span><span></span><span></span><span></span></span>',
  "road-signs-17": '<span class="sign-illustration sign-illustration--flashing-yellow"><span></span></span>',
};

function renderSigns() {
  const search = document.querySelector("#sign-search").value.trim().toLocaleLowerCase();
  const visible = signItems.filter((item) => {
    const categoryMatches = currentSignCategory === "all" || signCategory(item) === currentSignCategory;
    const searchable = item.title.toLocaleLowerCase();
    return categoryMatches && (!search || searchable.includes(search));
  });
  document.querySelector("#sign-grid").innerHTML = visible.map((item) => {
    const type = signType(item);
    const signGroup = signCategory(item);
    const illustration = SIGN_ILLUSTRATIONS[item.id];
    const signArt = illustration
      ? illustration
      : item.image
        ? `<img class="sign-image" src="pics%20for%20Ruta%20Web%20App/transparent/${escapeHTML(encodeURIComponent(item.image))}" alt="" />`
        : `<span class="sign-shape">${escapeHTML(signGlyph(item))}</span>`;
    return `<button class="sign-card" data-item-id="${escapeHTML(item.id)}" data-sign-type="${type}">
      <span class="sign-art" aria-hidden="true">${signArt}</span>
      <strong>${escapeHTML(item.title)}</strong>
      <span>${escapeHTML(preview(item))}</span>
      <span class="sign-category-label">${escapeHTML(t(signGroup.toLocaleLowerCase()))}</span>
    </button>`;
  }).join("");
  document.querySelector("#sign-empty").hidden = visible.length > 0;
  document.querySelector("#signs-total").textContent = `${visible.length} ${t("sign")}${language === "en" ? "s" : ""}`;
}

function openDetail(item) {
  currentDetail = item;
  detailLanguage = language;
  const dialog = document.querySelector("#detail-dialog");
  dialog.classList.toggle("is-lesson-detail", item.category !== "Road signs");
  dialog.classList.remove("is-session-summary");
  renderDetail();
  if (!dialog.open) dialog.showModal();
}

function renderDetail() {
  if (!currentDetail) return;
  const item = currentDetail;
  const reviewed = progress.reviewed.includes(item.id);
  const detailText = textFor(item, "english", detailLanguage);
  document.querySelector("#detail-content").innerHTML = `
    <div class="detail-heading"><span class="lesson-meta">${escapeHTML(t("itemLabel"))} · ${escapeHTML(categoryName(item.category))} · ${escapeHTML(item.topic)}</span><h2 id="detail-title">${escapeHTML(item.title)}</h2></div>
    <div class="detail-language" role="group" aria-label="Content language">
      <button data-detail-language="en" class="${detailLanguage === "en" ? "is-selected" : ""}">${escapeHTML(t("english"))}</button>
      <button data-detail-language="tl" class="${detailLanguage === "tl" ? "is-selected" : ""}">${escapeHTML(t("filipino"))}</button>
    </div>
    <div class="detail-body" lang="${detailLanguage === "tl" ? "fil" : "en"}">${escapeHTML(detailText)}</div>
    ${item.note ? `<div class="detail-note"><strong>${escapeHTML(t("ltoNote"))}</strong>${escapeHTML(item.note)}</div>` : ""}
    <div class="detail-actions"><button class="button button-outline" id="detail-done">${escapeHTML(t("close"))}</button><button class="button ${reviewed ? "button-outline" : "button-primary"}" id="mark-reviewed" ${reviewed ? "disabled" : ""}>${escapeHTML(reviewed ? t("alreadyReviewed") : t("markReviewed"))}</button></div>`;
  document.querySelectorAll("[data-detail-language]").forEach((button) => {
    button.addEventListener("click", () => {
      detailLanguage = button.dataset.detailLanguage;
      renderDetail();
    });
  });
  document.querySelector("#detail-done").addEventListener("click", closeDetail);
  document.querySelector("#mark-reviewed").addEventListener("click", () => {
    if (!progress.reviewed.includes(item.id)) progress.reviewed.push(item.id);
    saveProgress();
    renderLessons();
    renderDetail();
    showToast(t("reviewedToast"));
  });
}

function closeDetail() {
  const dialog = document.querySelector("#detail-dialog");
  dialog.classList.remove("is-lesson-detail", "is-session-summary");
  dialog.close();
  currentDetail = null;
}

function openSessionSummary(session) {
  currentDetail = null;
  const isExam = session.type === "exam";
  const typeLabel = isExam
    ? session.mode === "blitz" ? t("blitzSession") : t("examSession")
    : t("practiceTitle");
  const score = Number.isFinite(Number(session.score)) ? Number(session.score) : 0;
  const total = Number.isFinite(Number(session.total)) ? Number(session.total) : 0;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const category = session.category === "All topics"
    ? t("allTopics")
    : categoryName(session.category) || session.category || t("allTopics");
  const timestamp = Number(session.date);
  const date = Number.isFinite(timestamp)
    ? new Intl.DateTimeFormat(language === "en" ? "en" : "fil", { dateStyle: "medium", timeStyle: "short" }).format(new Date(timestamp))
    : "";
  const questions = Array.isArray(session.questions) ? session.questions : [];
  const questionResults = questions.length
    ? `<ol class="session-question-list">${questions.map((question, index) => {
      const correct = question && question.correct === true;
      const title = question && typeof question.title === "string" ? question.title : `${t("question")} ${index + 1}`;
      return `<li class="session-question-row ${correct ? "is-correct" : "is-incorrect"}">
        <span aria-hidden="true">${correct ? "✓" : "!"}</span>
        <strong>${escapeHTML(title)}</strong>
        <small>${escapeHTML(t(correct ? "sessionCorrect" : "sessionIncorrect"))}</small>
      </li>`;
    }).join("")}</ol>`
    : `<p class="session-details-unavailable">${escapeHTML(t("olderSessionDetails"))}</p>`;
  const dialog = document.querySelector("#detail-dialog");
  dialog.classList.remove("is-lesson-detail");
  dialog.classList.add("is-session-summary");
  document.querySelector("#detail-content").innerHTML = `
    <div class="detail-heading"><span class="lesson-meta">${escapeHTML(typeLabel)}${session.completed === false ? ` · ${escapeHTML(t("inProgress"))}` : ""}</span><h2 id="detail-title">${escapeHTML(category)}</h2></div>
    <p class="session-summary-date">${escapeHTML(date)}</p>
    <div class="session-score-summary">
      <div><span>${escapeHTML(t("sessionScore"))}</span><strong>${score} / ${total}</strong></div>
      <div><span>${escapeHTML(t("sessionPercent"))}</span><strong>${percentage}%</strong></div>
    </div>
    <h3 class="session-question-heading">${escapeHTML(t("questionResults"))}</h3>
    ${questionResults}
    <div class="detail-actions"><button class="button button-outline" id="detail-done">${escapeHTML(t("close"))}</button></div>`;
  document.querySelector("#detail-done").addEventListener("click", closeDetail);
  if (!dialog.open) dialog.showModal();
}

function createPracticeState(category = practiceCategory) {
  const questions = createQuizQuestions(bank.filter((item) => category === "all" || item.category === category));
  return {
    category,
    questions,
    index: 0,
    score: 0,
    finished: false,
    sessionId: `practice-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  };
}

function savePracticeSession() {
  const answered = practiceState.questions.filter((question) => question.selected !== null);
  const session = {
    id: practiceState.sessionId,
    type: "practice",
    score: practiceState.score,
    total: answered.length,
    category: practiceState.category === "all" ? "All topics" : practiceState.category,
    date: Date.now(),
    completed: answered.length === practiceState.questions.length,
    questions: answered.map((question) => ({
      title: question.item.title,
      correct: question.selected === question.correctIndex,
    })),
  };
  const existingIndex = progress.sessions.findIndex((entry) => entry.id === session.id);
  if (existingIndex < 0) progress.sessions.push(session);
  else progress.sessions[existingIndex] = session;
  saveProgress();
}

function renderPractice() {
  if (!practiceState) practiceState = createPracticeState();
  const questionCount = practiceState.questions.length;
  document.querySelector("#scenario-count").textContent = questionCount;
  if (practiceState.finished || practiceState.index >= questionCount) {
    practiceState.finished = true;
    document.querySelector("#practice-card").innerHTML = `
      <div class="practice-completion">
        <span class="section-kicker">${escapeHTML(t("practiceComplete"))}</span>
        <h2>${escapeHTML(categoryName(practiceState.category) || t("allTopics"))}</h2>
        <p>${escapeHTML(t("practiceScore"))}</p>
        <strong class="practice-final-score">${practiceState.score} / ${questionCount}</strong>
        <button class="button button-primary" id="restart-practice">${escapeHTML(t("restartPractice"))}</button>
      </div>`;
    document.querySelector("#restart-practice").addEventListener("click", () => {
      practiceState = createPracticeState();
      renderPractice();
    });
    return;
  }
  const question = practiceState.questions[practiceState.index];
  const answered = question.selected !== null;
  const answerOptions = question.options.map((item, index) => {
    let stateClass = "";
    if (answered && index === question.correctIndex) stateClass = "is-correct";
    else if (answered && index === question.selected) stateClass = "is-incorrect";
    return `<button class="answer-option ${stateClass}" data-answer-index="${index}" aria-pressed="${question.selected === index}" ${answered ? "disabled" : ""}><span class="answer-letter">${String.fromCharCode(65 + index)}</span><span>${escapeHTML(textFor(item, "english"))}</span></button>`;
  }).join("");
  const feedback = answered
    ? `<div class="answer-feedback" role="status"><strong>${escapeHTML(t(question.selected === question.correctIndex ? "correct" : "incorrect"))} ${escapeHTML(t("explanation"))}</strong>${escapeHTML(textFor(question.item, "english"))}${question.item.note ? `<p><strong>${escapeHTML(t("learningNote"))}:</strong> ${escapeHTML(question.item.note)}</p>` : ""}</div>`
    : "";
  const advanceLabel = practiceState.index === questionCount - 1 ? t("finishPractice") : t("nextQuestion");
  document.querySelector("#practice-card").innerHTML = `
    <div class="practice-meta"><strong>${escapeHTML(categoryName(question.item.category))}</strong><span class="scenario-number">${escapeHTML(t("scenarioProgress"))} · ${practiceState.index + 1} / ${questionCount}</span></div>
    <div class="practice-question-box"><span>${escapeHTML(t("practiceQuestionLabel"))}</span><h2 lang="${language === "tl" ? "fil" : "en"}">${escapeHTML(questionPrompt(question.item))}</h2></div>
    <div class="answer-list">${answerOptions}</div>
    ${feedback}
    ${answered ? `<div class="practice-controls"><button class="button button-primary" id="advance-practice">${escapeHTML(advanceLabel)} <span aria-hidden="true">→</span></button></div>` : ""}`;
  document.querySelectorAll(".answer-option").forEach((button) => {
    button.addEventListener("click", () => {
      if (question.selected !== null) return;
      question.selected = Number(button.dataset.answerIndex);
      if (question.selected === question.correctIndex) practiceState.score += 1;
      savePracticeSession();
      renderPractice();
    });
  });
  const advanceButton = document.querySelector("#advance-practice");
  if (advanceButton) advanceButton.addEventListener("click", () => {
    practiceState.index += 1;
    renderPractice();
  });
}

function startExam(mode = "mock", questionCount = examQuestionCount) {
  const questions = createQuizQuestions(bank, questionCount);
  examState = {
    mode,
    questions,
    index: 0,
    secondsRemaining: mode === "mock" ? 60 * 60 : null,
    questionSecondsRemaining: null,
    questionDeadline: null,
    finished: false,
    timer: null,
    lastOptionClick: null,
  };
  if (mode === "blitz") startBlitzQuestionTimer(questions[0]);
  document.querySelector("#exam-intro").hidden = true;
  document.querySelector("#exam-results").hidden = true;
  document.querySelector("#exam-session").hidden = false;
  renderExamQuestion();
  examState.timer = window.setInterval(updateExamTimer, mode === "blitz" ? 250 : 1000);
}

function renderExamQuestionCount() {
  document.querySelectorAll("[data-exam-count]").forEach((button) => {
    const selected = Number(button.dataset.examCount) === examQuestionCount;
    button.setAttribute("aria-pressed", String(selected));
    button.classList.toggle("is-selected", selected);
  });
  document.querySelectorAll(".exam-count-value").forEach((element) => {
    element.textContent = String(examQuestionCount);
  });
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remaining = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remaining}`;
}

function countQuestionSentences(text) {
  const normalized = text.trim();
  if (!normalized) return 0;
  if (sentenceSegmenter) {
    return Array.from(sentenceSegmenter.segment(normalized))
      .filter((sentence) => sentence.segment.trim()).length;
  }
  const endings = normalized.match(/[.!?](?=\s|$)/g);
  return endings ? endings.length : 1;
}

function blitzQuestionDuration(question) {
  const text = [
    questionPrompt(question.item),
    ...question.options.map((option) => textFor(option, "english")),
  ];
  return text.every((value) => countQuestionSentences(value) === 1) ? 20 : 40;
}

function startBlitzQuestionTimer(question) {
  const duration = blitzQuestionDuration(question);
  examState.questionSecondsRemaining = duration;
  examState.questionDeadline = Date.now() + duration * 1000;
}

function updateExamTimer() {
  if (!examState || examState.finished) return;
  const timer = document.querySelector("#exam-timer");
  if (examState.mode === "blitz") {
    const remaining = Math.max(0, Math.ceil((examState.questionDeadline - Date.now()) / 1000));
    examState.questionSecondsRemaining = remaining;
    if (timer) {
      timer.textContent = formatTime(remaining);
      timer.classList.toggle("is-low", remaining <= 5);
    }
    if (remaining === 0) handleBlitzTimeout();
    return;
  }
  examState.secondsRemaining -= 1;
  if (timer) {
    timer.textContent = formatTime(examState.secondsRemaining);
    timer.classList.toggle("is-low", examState.secondsRemaining <= 300);
  }
  if (examState.secondsRemaining <= 0) finishExam(true);
}

function handleBlitzTimeout() {
  if (!examState || examState.finished || examState.mode !== "blitz") return;
  const question = examState.questions[examState.index];
  const unanswered = question.selected === null;
  const isLastQuestion = examState.index === examState.questions.length - 1;
  examState.lastOptionClick = null;
  if (unanswered && !isLastQuestion) showToast(t("blitzTimeout"));
  if (isLastQuestion) {
    finishExam(false);
    return;
  }
  examState.index += 1;
  startBlitzQuestionTimer(examState.questions[examState.index]);
  renderExamQuestion();
}

function renderExamQuestion() {
  if (!examState || examState.finished) return;
  const { questions, index, mode } = examState;
  const question = questions[index];
  const answered = questions.filter((item) => item.selected !== null).length;
  const timerLabel = t(mode === "blitz" ? "questionTimerLabel" : "examTimerLabel");
  const timerSeconds = mode === "blitz" ? examState.questionSecondsRemaining : examState.secondsRemaining;
  const timerIsLow = mode === "blitz" ? timerSeconds <= 5 : timerSeconds <= 300;
  document.querySelector("#exam-session").innerHTML = `
    <div class="exam-topline"><span class="exam-progress-label">${escapeHTML(t("question"))} <strong>${index + 1}</strong> ${escapeHTML(t("of"))} ${questions.length} · ${answered} ${language === "en" ? "answered" : "nasagot"}</span><div class="exam-session-actions">${mode === "blitz" ? `<span class="exam-mode-badge">${escapeHTML(t("blitzSession"))}</span>` : ""}<span class="exam-clock"><span class="exam-timer-label">${escapeHTML(timerLabel)}</span><span class="exam-timer ${timerIsLow ? "is-low" : ""}" id="exam-timer" aria-label="${escapeHTML(timerLabel)}">${formatTime(timerSeconds)}</span></span><button class="exam-stop-button" id="exam-stop" type="button">${escapeHTML(t("stopExam"))}</button></div></div>
    <div class="exam-progress-track"><i style="width:${((index + 1) / questions.length) * 100}%"></i></div>
    <p class="exam-question">${escapeHTML(questionPrompt(question.item))}</p>
    <div class="exam-choice-list">${question.options.map((option, optionIndex) => {
      const selected = question.selected === optionIndex;
      return `<button class="exam-choice ${selected ? "is-selected" : ""}" data-exam-option="${optionIndex}" aria-pressed="${selected}"><span class="answer-letter">${String.fromCharCode(65 + optionIndex)}</span><span>${escapeHTML(textFor(option, "english"))}</span><span class="exam-choice-indicator" aria-hidden="true">${selected ? "✓" : ""}</span></button>`;
    }).join("")}</div>
    <div class="exam-bottom"><span>${questions.length - answered} ${escapeHTML(t("unanswered"))}</span><div class="exam-bottom-actions">
      ${mode === "mock" ? `<button class="button button-outline" id="exam-previous" ${index === 0 ? "disabled" : ""}>← ${escapeHTML(t("previous"))}</button>` : ""}
      ${index < questions.length - 1
        ? `<button class="button button-primary" id="exam-next">${escapeHTML(t("next"))} →</button>`
        : `<button class="button button-primary" id="exam-submit">${escapeHTML(t("submitExam"))}</button>`}
    </div></div>`;
  document.querySelectorAll("[data-exam-option]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!examState || examState.finished) return;
      if (examState.mode === "blitz" && Date.now() >= examState.questionDeadline) {
        handleBlitzTimeout();
        return;
      }
      const optionIndex = Number(button.dataset.examOption);
      const now = Date.now();
      const previousClick = examState.lastOptionClick;
      const elapsed = previousClick ? now - previousClick.time : null;
      const isDoubleClick = previousClick
        && previousClick.optionIndex === optionIndex
        && elapsed >= 0
        && elapsed <= examDoubleClickDelayMs;
      question.selected = optionIndex;
      if (isDoubleClick) {
        advanceExamQuestion();
        return;
      }
      examState.lastOptionClick = { optionIndex, time: now };
      renderExamQuestion();
    });
  });
  const previousButton = document.querySelector("#exam-previous");
  if (previousButton) previousButton.addEventListener("click", () => {
    examState.lastOptionClick = null;
    if (examState.index > 0) examState.index -= 1;
    renderExamQuestion();
  });
  document.querySelector("#exam-stop").addEventListener("click", stopExam);
  const nextButton = document.querySelector("#exam-next");
  if (nextButton) nextButton.addEventListener("click", advanceExamQuestion);
  const submitButton = document.querySelector("#exam-submit");
  if (submitButton) submitButton.addEventListener("click", () => {
    if (window.confirm(t("submitConfirm"))) finishExam(false);
  });
}

function advanceExamQuestion() {
  if (!examState || examState.finished || examState.index >= examState.questions.length - 1) return;
  examState.lastOptionClick = null;
  examState.index += 1;
  if (examState.mode === "blitz") startBlitzQuestionTimer(examState.questions[examState.index]);
  renderExamQuestion();
}

function stopExam() {
  if (!examState || examState.finished || !window.confirm(t("stopExamConfirm"))) return;
  window.clearInterval(examState.timer);
  examState.finished = true;
  resetExamView();
  showToast(t("examStopped"));
}

function finishExam(timeUp) {
  if (!examState || examState.finished) return;
  examState.finished = true;
  window.clearInterval(examState.timer);
  const correctAnswers = examState.questions.filter((question) => question.selected === question.correctIndex).length;
  progress.sessions.push({
    type: "exam",
    mode: examState.mode,
    score: correctAnswers,
    total: examState.questions.length,
    category: "All topics",
    date: Date.now(),
    completed: true,
    questions: examState.questions.map((question) => ({
      title: question.item.title,
      correct: question.selected === question.correctIndex,
    })),
  });
  saveProgress();
  renderExamResults(correctAnswers, timeUp);
}

function renderExamResults(score, timeUp) {
  const percentage = Math.round((score / examState.questions.length) * 100);
  const missed = examState.questions.filter((question) => question.selected !== question.correctIndex);
  const examModeLabel = examState.mode === "blitz" ? t("blitzSession") : t("examSession");
  document.querySelector("#exam-session").hidden = true;
  document.querySelector("#exam-results").hidden = false;
  document.querySelector("#exam-results").innerHTML = `
    <div class="result-heading"><span class="exam-mode-badge">${escapeHTML(examModeLabel)}</span><span class="section-kicker">${escapeHTML(t("examResultsTitle").toLocaleUpperCase())}</span><h2>${timeUp ? escapeHTML(t("examTimeUp")) : percentage >= 80 ? escapeHTML(language === "en" ? "Strong road-safety knowledge." : "Mahusay ang kaalaman mo sa kaligtasan.") : escapeHTML(language === "en" ? "Keep building your road knowledge." : "Ipagpatuloy ang pag-aaral sa kaligtasan sa kalsada.")}</h2><p>${score} / ${examState.questions.length} ${escapeHTML(t("scoreLabel"))} · ${percentage}%</p><div class="result-score">${percentage}%<span>${score} / ${examState.questions.length}</span></div><p>${missed.length === 0 ? escapeHTML(t("allCorrect")) : escapeHTML(t("reviewMistakes"))}</p></div>
    ${missed.length ? `<div class="section-kicker">${escapeHTML(t("examReview"))}</div><div class="result-review">${missed.map((question) => `<article class="result-answer is-wrong"><strong>${escapeHTML(question.item.title)}</strong><span>${escapeHTML(t("yourAnswer"))}: ${escapeHTML(question.selected === null ? "—" : textFor(question.options[question.selected], "english"))}</span><span>${escapeHTML(t("correctAnswer"))}: ${escapeHTML(textFor(question.item, "english"))}</span></article>`).join("")}</div>` : ""}
    <div class="result-actions"><button class="button button-outline" id="exam-done">${escapeHTML(t("done"))}</button><button class="button button-primary" id="exam-retry">${escapeHTML(t("retryExam"))}</button></div>`;
  document.querySelector("#exam-done").addEventListener("click", resetExamView);
  document.querySelector("#exam-retry").addEventListener("click", () => startExam(examState.mode, examState.questions.length));
  showToast(t("scoreToast"));
}

function resetExamView() {
  if (examState && examState.timer) window.clearInterval(examState.timer);
  examState = null;
  document.querySelector("#exam-intro").hidden = false;
  document.querySelector("#exam-session").hidden = true;
  document.querySelector("#exam-results").hidden = true;
}

function updateDashboardProgress() {
  const ratio = bank.length ? Math.round((progress.reviewed.length / bank.length) * 100) : 0;
  document.querySelector("#progress-label").innerHTML = `${ratio}% <span>${escapeHTML(t("reviewed"))}</span>`;
  document.querySelector("#progress-bar").style.width = `${ratio}%`;
  const continueTitle = document.querySelector("#continue-title");
  const continueSubtitle = document.querySelector("#continue-subtitle");
  if (progress.reviewed.length) {
    continueTitle.textContent = language === "en" ? `You've reviewed ${progress.reviewed.length} of ${bank.length} learning cards.` : `Nirepaso mo na ang ${progress.reviewed.length} sa ${bank.length} kard ng kaalaman.`;
    continueSubtitle.textContent = language === "en" ? "Keep going — a few minutes of learning can make every trip safer." : "Ipagpatuloy — makatutulong sa kaligtasan ang ilang minutong pag-aaral.";
  } else {
    continueTitle.textContent = t("welcomeProgress");
    continueSubtitle.textContent = t("welcomeProgressSub");
  }
}

function renderProgress() {
  const examSessions = progress.sessions.filter((session) => session.type === "exam");
  const practiceSessions = progress.sessions.filter((session) => session.type === "practice");
  const best = examSessions.reduce((high, session) => Math.max(high, Math.round((session.score / session.total) * 100)), 0);
  document.querySelector("#progress-overview").innerHTML = `
    <article class="progress-stat"><span>${escapeHTML(t("cardsReviewed"))}</span><strong>${progress.reviewed.length}<small> / ${bank.length}</small></strong><span class="progress-track"><i style="width:${bank.length ? (progress.reviewed.length / bank.length) * 100 : 0}%"></i></span></article>
    <article class="progress-stat"><span>${escapeHTML(t("practiceSessions"))}</span><strong>${practiceSessions.length}</strong><small>${escapeHTML(t("practiceTitle"))}</small></article>
    <article class="progress-stat"><span>${escapeHTML(t("mockExams"))}</span><strong>${examSessions.length}</strong><small>${escapeHTML(t("bestScore"))}: ${best}%</small></article>`;
  document.querySelector("#topic-progress-list").innerHTML = categories.map((category) => {
    const items = bank.filter((item) => item.category === category);
    const reviewed = items.filter((item) => progress.reviewed.includes(item.id)).length;
    const percent = items.length ? Math.round((reviewed / items.length) * 100) : 0;
    return `<div class="topic-progress-row"><strong>${escapeHTML(categoryName(category))}</strong><span>${reviewed}/${items.length}</span><span class="progress-track"><i style="width:${percent}%"></i></span></div>`;
  }).join("");
  const recent = progress.sessions
    .map((session, index) => ({ session, index }))
    .sort((left, right) => Number(right.session.date) - Number(left.session.date))
    .slice(0, 7);
  document.querySelector("#activity-list").innerHTML = recent.length
    ? recent.map(({ session, index }) => {
      const isExam = session.type === "exam";
      const title = isExam
        ? session.mode === "blitz" ? t("blitzSession") : t("examSession")
        : t("practiceTitle");
      const date = new Intl.DateTimeFormat(language === "en" ? "en" : "fil", {
        month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
      }).format(new Date(session.date));
      const score = Number.isFinite(Number(session.score)) ? Number(session.score) : 0;
      const total = Number.isFinite(Number(session.total)) ? Number(session.total) : 0;
      const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
      const category = session.category === "All topics"
        ? t("allTopics")
        : categoryName(session.category) || session.category || t("allTopics");
      const status = session.completed === false ? ` · ${t("inProgress")}` : "";
      return `<button class="activity-row" type="button" data-session-index="${index}" aria-haspopup="dialog" aria-label="${escapeHTML(`${title}: ${score}/${total}, ${percentage}%`)}">
        <span class="activity-dot ${isExam ? "is-exam" : "is-practice"}" aria-hidden="true">${isExam ? "◷" : "✓"}</span>
        <span class="activity-copy"><strong>${escapeHTML(category)}</strong><small>${escapeHTML(date)}</small><span class="activity-type ${isExam ? "is-exam" : "is-practice"}">${escapeHTML(title)}${escapeHTML(status)}</span></span>
        <span class="activity-score"><strong>${score}/${total}</strong><small>${percentage}%</small></span>
      </button>`;
    }).join("")
    : `<p class="activity-empty">${escapeHTML(t("noActivity"))}</p>`;
}

function assistantCopy() {
  return assistantTranslations[language];
}

function renderAssistantLabels() {
  const copy = assistantCopy();
  document.querySelector("#assistant-title").textContent = copy.title;
  document.querySelector("#assistant-status").textContent = assistantHealthState === "checking" ? copy.health.checking
    : assistantHealthState === "ready" ? copy.health.ready
      : assistantHealthState === "ollamaUnavailable" ? copy.health.ollamaUnavailable
        : assistantHealthState === "modelMissing" ? copy.health.modelMissing.replace("{model}", assistantModel)
          : assistantHealthState === "serverUnavailable" ? copy.health.serverUnavailable : copy.status;
  document.querySelector("#assistant-input").placeholder = copy.placeholder;
  document.querySelector('label[for="assistant-input"]').textContent = copy.inputLabel;
  document.querySelector("#assistant-send").setAttribute("aria-label", copy.send);
  document.querySelector("#assistant-close").setAttribute("aria-label", copy.minimize);
  const fullscreenLabel = assistantFullscreen ? copy.exitFullscreen : copy.fullscreen;
  const fullscreenButton = document.querySelector("#assistant-fullscreen");
  if (fullscreenButton) {
    fullscreenButton.setAttribute("aria-label", fullscreenLabel);
    fullscreenButton.setAttribute("title", fullscreenLabel);
    fullscreenButton.setAttribute("aria-pressed", String(assistantFullscreen));
  }
  document.querySelector("#assistant-disclaimer").textContent = copy.disclaimer;
  document.querySelector("#assistant-launcher").setAttribute("aria-label", assistantOpen ? copy.minimize : copy.launcher);
  document.querySelectorAll("[data-chat-prompt-index]").forEach((button) => {
    const [label, prompt] = copy.suggestions[Number(button.dataset.chatPromptIndex)];
    button.textContent = label;
    button.dataset.chatPrompt = prompt;
  });
  const welcome = document.querySelector("[data-assistant-welcome]");
  if (welcome && assistantConversation.length === 0) welcome.textContent = copy.welcome;
}

function addAssistantMessage(role, text, isWelcome = false) {
  const message = document.createElement("article");
  message.className = `assistant-message ${role === "user" ? "is-user" : "is-assistant"}`;
  if (isWelcome) message.dataset.assistantWelcome = "true";
  const content = document.createElement("p");
  content.textContent = text;
  message.append(content);
  document.querySelector("#assistant-messages").append(message);
  document.querySelector("#assistant-messages").scrollTop = document.querySelector("#assistant-messages").scrollHeight;
  return message;
}

function setAssistantOpen(open, returnFocus = false, focusInput = true) {
  if (!open) setAssistantFullscreen(false);
  assistantOpen = open;
  document.querySelector("#assistant-panel").hidden = !open;
  document.querySelector("#assistant-launcher").setAttribute("aria-expanded", String(open));
  document.querySelector("#assistant-launcher").setAttribute("aria-label", open ? assistantCopy().minimize : assistantCopy().launcher);
  document.querySelector("#assistant-widget").classList.toggle("is-open", open);
  if (open) {
    if (focusInput) document.querySelector("#assistant-input").focus();
    document.querySelector("#assistant-messages").scrollTop = document.querySelector("#assistant-messages").scrollHeight;
  } else if (returnFocus) {
    document.querySelector("#assistant-launcher").focus();
  }
}

function setAssistantFullscreen(fullscreen) {
  assistantFullscreen = fullscreen;
  document.querySelector("#assistant-panel").classList.toggle("is-fullscreen", fullscreen);
  const button = document.querySelector("#assistant-fullscreen");
  if (!button) return;
  const label = fullscreen ? assistantCopy().exitFullscreen : assistantCopy().fullscreen;
  button.setAttribute("aria-label", label);
  button.setAttribute("title", label);
  button.setAttribute("aria-pressed", String(fullscreen));
}

function assistantContext() {
  return {
    language: language === "en" ? "English" : "Filipino",
    currentSection: viewLabels[currentView][language],
    appFeatures: [
      "Bilingual study guide with practical lessons and Philippine road-safety topics",
      "Road sign library with 17 sign references",
      "Scenario practice with immediate explanations",
      "60-question, 60-minute mock exam",
      "Local learning progress and topic history",
      "Offline-friendly reference content; AI chat requires an internet connection",
    ],
    progress: {
      reviewedCards: progress.reviewed.length,
      totalCards: bank.length,
      topics: categories.map((category) => {
        const items = bank.filter((item) => item.category === category);
        const reviewed = items.filter((item) => progress.reviewed.includes(item.id)).length;
        return { topic: categoryName(category), reviewed, total: items.length };
      }),
    },
    availableLessons: lessonItems.map((item) => ({
      title: item.title,
      topic: item.topic,
      category: categoryName(item.category),
      reviewed: progress.reviewed.includes(item.id),
    })),
  };
}

function setAssistantBusy(busy) {
  assistantBusy = busy;
  document.querySelector("#assistant-form").setAttribute("aria-busy", String(busy));
  document.querySelector("#assistant-input").disabled = busy;
  document.querySelector("#assistant-send").disabled = busy;
}

async function sendAssistantMessage(text) {
  const message = text.trim();
  if (!message || assistantBusy) return;

  assistantConversation.push({ role: "user", text: message });
  addAssistantMessage("user", message);
  document.querySelector("#assistant-suggestions").hidden = true;
  document.querySelector("#assistant-input").value = "";
  setAssistantBusy(true);
  const typing = addAssistantMessage("model", assistantCopy().thinking);
  typing.classList.add("is-typing");

  try {
    const messages = assistantConversation.slice(-assistantHistoryLimit);
    if (messages[0]?.role === "model") messages.shift();
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, context: assistantContext() }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || assistantCopy().failed);
    if (typeof result.reply !== "string" || !result.reply.trim()) throw new Error(assistantCopy().invalidReply);
    assistantConversation.push({ role: "model", text: result.reply });
    if (assistantConversation.length > assistantConversationLimit) {
      assistantConversation.splice(0, assistantConversation.length - assistantConversationLimit);
    }
    addAssistantMessage("model", result.reply);
  } catch (error) {
    console.error("RUTA learning assistant request failed:", error);
    assistantConversation.pop();
    addAssistantMessage("model", error instanceof TypeError ? assistantCopy().serverUnavailable : error.message || assistantCopy().failed);
  } finally {
    typing.remove();
    setAssistantBusy(false);
    document.querySelector("#assistant-input").focus();
  }
}

function initializeAssistant() {
  renderAssistantLabels();
  addAssistantMessage("model", assistantCopy().welcome, true);
  setAssistantOpen(assistantDesktop.matches, false, false);
  checkAssistantAvailability();
  assistantDesktop.addEventListener("change", (event) => {
    if (!event.matches && assistantOpen) setAssistantOpen(false);
  });
  window.addEventListener("resize", () => {
    if (!assistantDesktop.matches && assistantOpen) setAssistantOpen(false);
  });
}

async function checkAssistantAvailability() {
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    if (!response.ok) throw new Error("Chat server health check failed.");
    const health = await response.json();
    if (typeof health.model === "string") assistantModel = health.model;
    assistantHealthState = health.status === "ok"
      ? !health.ollamaAvailable ? "ollamaUnavailable"
        : health.modelInstalled ? "ready" : "modelMissing"
      : "serverUnavailable";
  } catch (error) {
    console.error("RUTA chat server health check failed:", error);
    assistantHealthState = "serverUnavailable";
  }
  renderAssistantLabels();
}

document.querySelector("#assistant-launcher").addEventListener("click", () => {
  setAssistantOpen(!assistantOpen);
});
const assistantFullscreenButton = document.querySelector("#assistant-fullscreen");
if (assistantFullscreenButton) {
  assistantFullscreenButton.addEventListener("click", () => {
    setAssistantFullscreen(!assistantFullscreen);
  });
}
document.querySelector("#assistant-close").addEventListener("click", () => setAssistantOpen(false, true));
document.querySelector("#assistant-form").addEventListener("submit", (event) => {
  event.preventDefault();
  sendAssistantMessage(document.querySelector("#assistant-input").value);
});
document.querySelector("#assistant-suggestions").addEventListener("click", (event) => {
  const button = event.target.closest("[data-chat-prompt]");
  if (button) sendAssistantMessage(button.dataset.chatPrompt);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !assistantOpen) return;
  if (assistantFullscreen) setAssistantFullscreen(false);
  else setAssistantOpen(false, true);
});

document.querySelectorAll(".nav-link[data-view]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

document.querySelectorAll("[data-action='view']").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.category) {
      currentCategory = button.dataset.category;
      renderTopicFilters();
      renderLessons();
    }
    setView(button.dataset.target);
  });
});

document.querySelector("#topic-shortcuts").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  currentCategory = button.dataset.category;
  document.querySelector("#learn-category").value = currentCategory;
  renderTopicFilters();
  renderLessons();
});

document.querySelector("#learn-category").addEventListener("change", (event) => {
  currentCategory = event.target.value;
  renderTopicFilters();
  renderLessons();
});
document.querySelector("#practice-category").addEventListener("change", (event) => {
  practiceCategory = event.target.value;
  practiceState = createPracticeState();
  renderPractice();
});
document.querySelector("#learn-search").addEventListener("input", renderLessons);
document.querySelector("#sign-search").addEventListener("input", renderSigns);
document.querySelector("#sign-categories").addEventListener("click", (event) => {
  const button = event.target.closest("[data-sign-category]");
  if (!button) return;
  currentSignCategory = button.dataset.signCategory;
  renderSignCategoryFilters();
  renderSigns();
});

document.querySelector("#lesson-grid").addEventListener("click", (event) => {
  const card = event.target.closest("[data-item-id]");
  if (card) openDetail(bank.find((item) => item.id === card.dataset.itemId));
});
document.querySelector("#sign-grid").addEventListener("click", (event) => {
  const card = event.target.closest("[data-item-id]");
  if (card) openDetail(bank.find((item) => item.id === card.dataset.itemId));
});
document.querySelector("#dialog-close").addEventListener("click", closeDetail);
document.querySelector("#detail-dialog").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeDetail();
});
document.querySelector("#activity-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-session-index]");
  if (!button) return;
  const session = progress.sessions[Number(button.dataset.sessionIndex)];
  if (session) openSessionSummary(session);
});

document.querySelector("#language-switch").addEventListener("click", () => {
  language = language === "en" ? "tl" : "en";
  applyTranslations();
});

document.querySelector("#theme-switch").addEventListener("click", () => {
  darkMode = !darkMode;
  applyTheme();
  try {
    localStorage.setItem(themeStorageKey, darkMode ? "dark" : "light");
  } catch (error) {
    console.error("Could not save the RUTA theme preference:", error);
    showToast("Your theme preference could not be saved.");
  }
});

document.querySelectorAll("[data-navigation-toggle]").forEach((button) => {
  button.addEventListener("click", () => setNavigationOpen(!isNavigationOpen()));
});
window.addEventListener("resize", () => {
  const nextDesktopNavigation = window.matchMedia("(min-width: 761px)").matches;
  if (nextDesktopNavigation === desktopNavigation) return;
  desktopNavigation = nextDesktopNavigation;
  setNavigationOpen(desktopNavigation);
});
document.querySelector("#sidebar-scrim").addEventListener("click", () => {
  setNavigationOpen(false);
});

document.querySelector("#exam-count-options").addEventListener("click", (event) => {
  const button = event.target.closest("[data-exam-count]");
  if (!button) return;
  examQuestionCount = Number(button.dataset.examCount);
  renderExamQuestionCount();
});
document.querySelector("#start-exam").addEventListener("click", () => startExam("mock"));
document.querySelector("#start-blitz").addEventListener("click", () => startExam("blitz"));
document.querySelector("#reset-progress").addEventListener("click", () => {
  if (!window.confirm(t("clearConfirm"))) return;
  progress = { reviewed: [], sessions: [] };
  saveProgress();
  renderLessons();
  renderProgress();
  showToast(t("resetToast"));
});

function initialize() {
  initializeAssistant();
  setNavigationOpen(desktopNavigation);
  if (!bank.length) {
    document.querySelector("#home-title").textContent = t("bankError");
    console.error("RUTA question bank is missing or empty.");
    return;
  }
  renderPracticeCategories();
  renderTopicFilters();
  renderLessons();
  renderSigns();
  renderProgress();
  updateDashboardProgress();
  document.querySelector("#learn-category").value = "all";
  document.querySelector("#learn-total").textContent = `${lessonItems.length} ${t("lesson")}s`;
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    if (navigator.serviceWorker.controller) {
      let reloadingForWorkerUpdate = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (reloadingForWorkerUpdate) return;
        reloadingForWorkerUpdate = true;
        location.reload();
      });
    }
    navigator.serviceWorker.register("./service-worker.js", { updateViaCache: "none" })
      .then((registration) => registration.update().catch((error) => {
        console.error("RUTA app update check failed:", error);
      }))
      .catch((error) => {
        console.error("RUTA offline cache could not be installed:", error);
        showToast("Offline caching could not be enabled. The app still works while this page is open.");
      });
  }
}

darkMode = readThemePreference();
applyTranslations();
initialize();

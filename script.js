const bank = window.RUTA_QUESTION_BANK || [];
const storageKey = "ruta-learning-progress-v1";
const themeStorageKey = "ruta-theme";
const navigationStorageKey = "ruta-navigation";
const languageStorageKey = "ruta-language";
const legacySessionGapMs = 10 * 60 * 1000;
const examDoubleClickDelayMs = 500;
const assistantHistoryLimit = 21;
const assistantConversationLimit = 42;
const usesLocalOllama = ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
const sentenceSegmenter = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter("en", { granularity: "sentence" })
  : null;
const categories = [...new Set(bank.map((item) => item.category))];
const lessonItems = bank.filter((item) => item.category !== "Road signs");
const signItems = bank.filter((item) => item.category === "Road signs");
const lessonCategories = categories.filter((category) => lessonItems.some((item) => item.category === category));

const assistantTranslations = {
  en: {
    title: "RUTA learning assistant",
    status: "Here to help you learn",
    health: {
      checking: "Checking AI assistant...",
      ready: "Local AI assistant ready",
      ollamaUnavailable: "Ollama isn't running — start Ollama to chat",
      modelMissing: "Model missing — run ollama pull {model}",
      serverUnavailable: "Can't reach chat server — use the URL printed by python server.py",
      firebaseReady: "Gemini AI configured",
      firebaseSetupNeeded: "Set up App Check to use online AI",
      firebaseUnavailable: "Gemini AI is unavailable — check your connection",
    },
    launcher: "Open RUTA learning assistant",
    minimize: "Minimize chat",
    fullscreen: "Enter fullscreen chat",
    exitFullscreen: "Exit fullscreen chat",
    inputLabel: "Ask RUTA a question",
    placeholder: "Ask about lessons or RUTA...",
    send: "Send message",
    disclaimerLocal: "Your messages and lesson progress are processed locally by Ollama on this computer. Learning guidance only; follow current official traffic guidance.",
    disclaimerFirebase: "Your chat, relevant RUTA lesson and road-sign content, and learning-progress context are sent to Google Gemini through Firebase AI Logic. Learning guidance only; follow current official traffic guidance.",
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
      checking: "Sinusuri ang AI assistant...",
      ready: "Handa na ang lokal na AI assistant",
      ollamaUnavailable: "Hindi tumatakbo ang Ollama — buksan ito para makipag-chat",
      modelMissing: "Wala ang model — patakbuhin ang ollama pull {model}",
      serverUnavailable: "Hindi maabot ang chat server — gamitin ang URL mula sa python server.py",
      firebaseReady: "Naka-configure ang Gemini AI",
      firebaseSetupNeeded: "I-set up ang App Check para magamit ang online AI",
      firebaseUnavailable: "Hindi maabot ang Gemini AI — suriin ang koneksyon",
    },
    launcher: "Buksan ang katulong sa pag-aaral ng RUTA",
    minimize: "Isara ang chat",
    fullscreen: "I-fullscreen ang chat",
    exitFullscreen: "Isara ang fullscreen",
    inputLabel: "Magtanong sa RUTA",
    placeholder: "Magtanong tungkol sa aralin o RUTA...",
    send: "Ipadala ang mensahe",
    disclaimerLocal: "Pinoproseso nang lokal ng Ollama sa computer na ito ang iyong mga mensahe at progreso. Gabay lamang; sundin ang kasalukuyang opisyal na gabay sa trapiko.",
    disclaimerFirebase: "Ipinapadala sa Google Gemini sa pamamagitan ng Firebase AI Logic ang chat, kaugnay na nilalaman ng aralin at senyas sa RUTA, at konteksto ng progreso mo. Gabay lamang; sundin ang kasalukuyang opisyal na gabay sa trapiko.",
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
    skipToContent: "Skip to content", brandHome: "RUTA home", learningSections: "Learning sections",
    navigation: "Main navigation", collapseNavigation: "Collapse navigation", expandNavigation: "Expand navigation",
    openNavigation: "Open navigation", closeNavigation: "Close navigation",
    nextLanguage: "Switch language to Filipino", themeSaveError: "Your theme preference could not be saved.",
    offlineChecking: "Checking offline access", offlineUnavailable: "Offline guide unavailable",
    connected: "Network connected", disconnected: "No network connection",
    searchLessonsLabel: "Search lessons", searchSignsLabel: "Search road signs", signCategories: "Sign categories",
    noLessons: "No lessons match these filters.", noSigns: "No road signs match these filters.", clearFilters: "Clear filters",
    closeDetails: "Close details", contentLanguage: "Content language", previousLesson: "Previous lesson", nextLesson: "Next lesson",
    previousSign: "Previous sign", nextSign: "Next sign",
    continueLearning: "Continue learning", nextUp: "Next up", allCardsReviewed: "You've reviewed every learning card.",
    practiceNextStep: "Try a scenario or review your assessment history.", progressSaveError: "Progress could not be saved in this browser.",
    progressStart: "Start a practice session", lessonsReviewed: "Lessons reviewed", signsReviewed: "Road signs reviewed", practiceCompleted: "Completed practice sessions",
    askRuta: "Ask RUTA", answerStatusCorrect: "Correct answer", answerStatusIncorrect: "Incorrect answer",
    unansweredResult: "Unanswered", reviewTopicsAction: "Review study guide",
    navHome: "Home", navLearn: "Study guide", navSigns: "Road signs", navPractice: "Scenario practice", navExam: "Mock exam", navProgress: "My progress",
    offlineReady: "Ready offline", offlineDesc: "Your road guide, anywhere.", languageLabel: "Language", breadcrumb: "Road awareness", offline: "Offline ready",
    heroEyebrow: "YOUR EVERYDAY ROAD-SAFETY GUIDE", heroTitle: "Know the road.<br>Make it safer.", heroDescription: "A pocket guide to Philippine traffic rules, road signs, and safer journeys — in English and Filipino.",
    startLearning: "Start learning", tryScenario: "Try a scenario", heroNote: "Built for everyday awareness, not just exam day.", sharedRoad: "A safer shared road", smallSteps: "starts with small steps.",
    exploreKicker: "Explore RUTA", signCardTitle: "Road sign library", signCardDesc: "Recognize signs and understand what they mean.",
    ruleCardTitle: "Rules & road etiquette", ruleCardDesc: "Practical lessons for sharing the road safely.", lawCardTitle: "Laws & penalties", lawCardDesc: "Quickly look up common Philippine traffic laws.",
    practiceCardTitle: "Practice by lesson", practiceCardDesc: "Answer lesson-based questions and get feedback right away.", quickPractice: "Quick practice",
    keepGoing: "KEEP GOING", welcomeProgress: "Your learning journey starts here.", welcomeProgressSub: "Explore a topic to build your road-safety knowledge.",
    reviewed: "reviewed", viewProgress: "View progress", disclaimer: "For education and awareness only. Always follow current official guidance and local traffic instructions.", examLink: "Prepare with a mock exam →",
    darkMode: "Dark mode", lightMode: "Light mode", themeOn: "On", themeOff: "Off", stopExam: "Stop exam", stopExamTitle: "Stop this exam?", stopExamMessage: "Your answers will be discarded, and no score will be saved.", keepExam: "Keep exam", confirmStopExam: "Yes, stop exam", examStopped: "Exam stopped. Your score was not saved.",
    learnKicker: "LEARN AT YOUR OWN PACE", learnTitle: "Study guide", learnDescription: "Browse practical rules, road etiquette, and important traffic laws.",
    searchLessons: "Search lessons...", filterCategory: "Filter by topic", allTopics: "All topics", noResults: "No items match your search.",
    signsKicker: "KNOW WHAT THE ROAD IS TELLING YOU", signsTitle: "Road sign library", signsDescription: "A visual reference for Philippine road signs, markings, and signals.",
    searchSigns: "Search road signs...", allSigns: "All sign types", regulatory: "Regulatory", warning: "Warning", informational: "Informational",
    practiceTitle: "Scenario practice", practiceDescription: "Choose a topic and answer one question at a time. See the correct answer and explanation right away.",
    noTimer: "Untimed practice", practiceTipKicker: "A LITTLE PRACTICE GOES A LONG WAY", practiceTipTitle: "Understand the why.",
    practiceTipDesc: "Each answer includes an explanation and a learning note, so you can understand the rule behind the choice.",
    practiceTopic: "Choose a topic", scenarioCountLabel: "Questions in this topic", reviewTopics: "Review study topics",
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
    progressTitle: "My progress", progressDescription: "See what you’ve reviewed and revisit your practice and exam results.",
    resetProgress: "Reset progress", byTopic: "BY TOPIC", topicProgress: "Topic progress", recentActivity: "RECENT ACTIVITY", activityTitle: "Learning history",
    cardsReviewed: "Cards reviewed", practiceSessions: "Scenario sessions", mockExams: "Exam sessions", bestScore: "Best score",
    reviewedItemsTitle: "Reviewed cards", reviewedItemsDescription: "Browse the lessons and road signs you have marked as reviewed.",
    reviewedItemsCount: "Reviewed cards: {count}", reviewedItemsFilterLabel: "Filter reviewed cards",
    reviewedItemsAll: "All", reviewedItemsLessons: "Lessons", reviewedItemsSigns: "Road signs",
    reviewedItemsSelect: "Select to unmark", reviewedItemsDoneSelecting: "Done selecting",
    reviewedItemsSelectionHint: "Select cards to unmark them.", reviewedItemsSelectedCount: "{count} selected",
    reviewedItemsNoItems: "You haven't reviewed any cards yet.",
    reviewedItemsNoMatch: "No reviewed cards match these filters.", reviewedItemsConfirm: "Unmark {count} selected cards?",
    reviewedItemsConfirmDescription: "The reviewed status will be removed from these selected cards.",
    reviewedItemsCancel: "Cancel", reviewedItemsUnmarkAction: "Unmark cards",
    reviewedItemsMore: "...and {count} more", reviewedItemsUnmarked: "Selected cards were unmarked.",
    openReviewedItems: "Open reviewed cards ({count})", viewReviewedCards: "View cards",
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
    skipToContent: "Lumaktaw sa nilalaman", brandHome: "Panimula ng RUTA", learningSections: "Mga seksyon ng pag-aaral",
    navigation: "Pangunahing nabigasyon", collapseNavigation: "Paliitin ang menu", expandNavigation: "Palawakin ang menu",
    openNavigation: "Buksan ang menu", closeNavigation: "Isara ang menu",
    nextLanguage: "Lumipat sa Ingles", themeSaveError: "Hindi nai-save ang piniling tema.",
    offlineChecking: "Sinusuri ang offline na gabay", offlineUnavailable: "Hindi handa ang offline na gabay",
    connected: "May koneksyon sa network", disconnected: "Walang koneksyon sa network",
    searchLessonsLabel: "Maghanap ng aralin", searchSignsLabel: "Maghanap ng karatula", signCategories: "Mga uri ng karatula",
    noLessons: "Walang araling tumutugma sa mga salaan.", noSigns: "Walang karatulang tumutugma sa mga salaan.", clearFilters: "Alisin ang mga salaan",
    closeDetails: "Isara ang detalye", contentLanguage: "Wika ng nilalaman", previousLesson: "Nakaraang aralin", nextLesson: "Susunod na aralin",
    previousSign: "Nakaraang senyas", nextSign: "Susunod na senyas",
    continueLearning: "Ipagpatuloy ang pag-aaral", nextUp: "Susunod", allCardsReviewed: "Nirepaso mo na ang lahat ng kard ng kaalaman.",
    practiceNextStep: "Subukan ang isang sitwasyon o balikan ang mga resulta mo.", progressSaveError: "Hindi nai-save ang progreso sa browser na ito.",
    progressStart: "Magsimula ng pagsasanay", lessonsReviewed: "Mga araling nirepaso", signsReviewed: "Mga karatulang nirepaso", practiceCompleted: "Mga natapos na pagsasanay",
    askRuta: "Magtanong sa RUTA", answerStatusCorrect: "Tamang sagot", answerStatusIncorrect: "Maling sagot",
    unansweredResult: "Hindi nasagutan", reviewTopicsAction: "Balikan ang gabay sa pag-aaral",
    navHome: "Home", navLearn: "Gabay sa pag-aaral", navSigns: "Mga senyas sa kalsada", navPractice: "Pagsasanay sa sitwasyon", navExam: "Pagsusulit", navProgress: "Aking progreso",
    offlineReady: "Handa kahit offline", offlineDesc: "Gabay sa kalsada, kahit saan.", languageLabel: "Wika", breadcrumb: "Kaalaman sa kalsada", offline: "Handa offline",
    heroEyebrow: "GABAY SA KALIGTASAN SA KALSADA", heroTitle: "Unawain ang daan.<br>Gawing mas ligtas.", heroDescription: "Gabay sa mga batas-trapiko, senyas sa kalsada, at ligtas na paglalakbay sa Pilipinas — sa Ingles at Filipino.",
    startLearning: "Magsimulang matuto", tryScenario: "Subukan ang sitwasyon", heroNote: "Para sa pang-araw-araw na kaalaman, hindi lang sa araw ng pagsusulit.", sharedRoad: "Mas ligtas na kalsada", smallSteps: "nagsisimula sa maliliit na hakbang.",
    exploreKicker: "TUKLASIN ANG RUTA", exploreTitle: "Gabay mo sa kalsada", signCardTitle: "Aklatan ng mga senyas", signCardDesc: "Kilalanin ang mga senyas at unawain ang kahulugan ng mga ito.",
    ruleCardTitle: "Mga tuntunin at asal", ruleCardDesc: "Mga praktikal na aralin sa ligtas na pakikibahagi sa kalsada.", lawCardTitle: "Mga batas at multa", lawCardDesc: "Mabilis na sanggunian sa mga batas-trapiko sa Pilipinas.",
    practiceCardTitle: "Magsanay ayon sa aralin", practiceCardDesc: "Sumagot ng mga tanong sa aralin at makita agad ang paliwanag.", quickPractice: "Maikling pagsasanay",
    keepGoing: "IPAGPATULOY", welcomeProgress: "Dito nagsisimula ang pagkatuto mo.", welcomeProgressSub: "Pumili ng paksa upang mapalawak ang kaalaman sa kaligtasan.",
    reviewed: "narepaso", viewProgress: "Tingnan ang progreso", disclaimer: "Para sa edukasyon at kaalaman lamang. Laging sundin ang opisyal na gabay at lokal na tagubilin sa trapiko.", examLink: "Maghanda sa pagsusulit →",
    darkMode: "Dark mode", lightMode: "Light mode", themeOn: "Naka-on", themeOff: "Naka-off", stopExam: "Ihinto ang pagsusulit", stopExamTitle: "Ihihinto ang pagsusulit?", stopExamMessage: "Mabubura ang mga sagot at hindi mase-save ang iskor.", keepExam: "Ipagpatuloy ang pagsusulit", confirmStopExam: "Oo, ihinto", examStopped: "Itinigil ang pagsusulit. Hindi na-save ang iskor.",
    learnKicker: "MATUTO SA SARILI MONG BILIS", learnTitle: "Gabay sa pag-aaral", learnDescription: "Tuklasin ang mga tuntunin, wastong asal sa kalsada, at mahahalagang batas-trapiko.",
    searchLessons: "Maghanap ng aralin...", filterCategory: "Salain ayon sa paksa", allTopics: "Lahat ng paksa", noResults: "Walang katugmang resulta.",
    signsKicker: "UNAWAIN ANG MGA SENYAS SA KALSADA", signsTitle: "Aklatan ng mga senyas", signsDescription: "Biswal na sanggunian sa mga senyas, marka, at ilaw-trapiko sa Pilipinas.",
    searchSigns: "Maghanap ng senyas...", allSigns: "Lahat ng uri", allSigns: "Lahat ng uri", regulatory: "Nag-uutos", warning: "Babala", informational: "Pangkaalaman",
    practiceTitle: "Pagsasanay sa sitwasyon", practiceDescription: "Pumili ng paksa at sumagot ng tig-iisang tanong. Makikita agad ang tamang sagot at paliwanag.",
    noTimer: "Walang takdang oras", practiceTipKicker: "MAHALAGA ANG BAWAT PAGSASANAY", practiceTipTitle: "Unawain kung bakit.",
    practiceTipDesc: "May paliwanag at praktikal na tala ang bawat sagot upang maunawaan mo ang tuntunin.",
    practiceTopic: "Pumili ng paksa", scenarioCountLabel: "Mga tanong sa paksang ito", reviewTopics: "Balikan ang mga paksa",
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
    progressTitle: "Aking progreso", progressDescription: "Tingnan ang mga nirepaso mo at balikan ang resulta ng iyong pagsasanay at pagsusulit.",
    resetProgress: "I-reset ang progreso", byTopic: "AYON SA PAKSA", topicProgress: "Progreso sa paksa", recentActivity: "KAMAKAILANG GAWAIN", activityTitle: "Kasaysayan ng pag-aaral",
    cardsReviewed: "Mga araling nirepaso", practiceSessions: "Mga sesyon ng sitwasyon", mockExams: "Mga sesyon ng pagsusulit", bestScore: "Pinakamataas na iskor",
    reviewedItemsTitle: "Mga nirepasong kard", reviewedItemsDescription: "Tingnan ang mga aralin at senyas sa kalsada na minarkahan mong nirepaso.",
    reviewedItemsCount: "Mga nirepasong kard: {count}", reviewedItemsFilterLabel: "Salain ang mga nirepasong kard",
    reviewedItemsAll: "Lahat", reviewedItemsLessons: "Mga aralin", reviewedItemsSigns: "Mga senyas sa kalsada",
    reviewedItemsSelect: "Pumili para alisin ang markang nirepaso", reviewedItemsDoneSelecting: "Tapos pumili",
    reviewedItemsSelectionHint: "Pumili ng mga kard upang alisin ang markang nirepaso.", reviewedItemsSelectedCount: "{count} napili",
    reviewedItemsNoItems: "Wala ka pang nirepasong kard.",
    reviewedItemsNoMatch: "Walang nirepasong kard na tumutugma sa mga salaan.", reviewedItemsConfirm: "Alisin ang markang nirepaso sa {count} napiling kard?",
    reviewedItemsConfirmDescription: "Aalisin ang markang nirepaso sa mga napiling kard na ito.",
    reviewedItemsCancel: "Kanselahin", reviewedItemsUnmarkAction: "Alisin ang marka",
    reviewedItemsMore: "...at {count} pa", reviewedItemsUnmarked: "Inalis ang marka sa mga napiling kard.",
    openReviewedItems: "Buksan ang mga nirepasong kard ({count})", viewReviewedCards: "Tingnan ang mga kard",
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

let language = readPreference(languageStorageKey) === "tl" ? "tl" : "en";
let darkMode = false;
let currentView = "home";
let currentCategory = "all";
let currentSignCategory = "all";
let currentDetail = null;
let detailTrigger = null;
let reviewedItemsTrigger = null;
let reviewedItemsFilter = "all";
let reviewedSelectionMode = false;
const selectedReviewedItems = new Set();
let pendingReviewedUnmarkIds = [];
let visibleLessons = [];
let visibleSigns = [];
let detailLanguage = "en";
let toastTimer;
let practiceState = null;
let practiceCategory = "all";
let examState = null;
let examQuestionCount = 60;
const desktopLayout = window.matchMedia("(min-width: 761px)");
let desktopNavigation = desktopLayout.matches;
const savedNavigation = readPreference(navigationStorageKey);
let desktopExpanded = savedNavigation ? savedNavigation === "expanded" : window.matchMedia("(min-width: 1121px)").matches;
let offlineState = "offlineChecking";
let assistantConversation = [];
let assistantOpen = false;
let assistantFullscreen = false;
let assistantFullscreenAnimation = null;
let assistantBusy = false;
let assistantHealthState = "checking";
let assistantModel = "qwen2.5:1.5b";

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readThemePreference() {
  return readPreference(themeStorageKey) === "dark";
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    if (key === themeStorageKey) showToast(t("themeSaveError"));
  }
}

function applyTheme() {
  document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  const themeSwitch = document.querySelector("#theme-switch");
  themeSwitch.setAttribute("aria-pressed", String(darkMode));
  themeSwitch.dataset.tooltip = t(darkMode ? "lightMode" : "darkMode");
  document.querySelector("#theme-value").textContent = t(darkMode ? "themeOn" : "themeOff");
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue("--page").trim();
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
  updateDashboardProgress();
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
    return true;
  } catch (error) {
    console.error("Could not save RUTA progress:", error);
    showToast(t("progressSaveError"));
    return false;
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
  document.querySelectorAll("[data-i18n-label]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nLabel));
  });
  renderAssistantLabels();
  document.querySelector("#language-value").textContent = language === "en" ? "English" : "Filipino";
  const languageSwitch = document.querySelector("#language-switch");
  languageSwitch.setAttribute("aria-label", t("nextLanguage"));
  languageSwitch.dataset.tooltip = t("nextLanguage");
  document.querySelectorAll(".nav-link[data-view]").forEach((button) => {
    const label = viewLabels[button.dataset.view][language];
    button.setAttribute("aria-label", label);
    button.dataset.tooltip = label;
  });
  updateNavigationLabels(isNavigationOpen());
  updateOfflineStatus();
  applyTheme();
  document.querySelector("#breadcrumb-current").textContent = viewLabels[currentView][language];
  document.querySelector("#knowledge-count").textContent = `${bank.length} ${language === "en" ? "learning cards" : "kard ng kaalaman"}`;
  document.querySelector("#sign-count").textContent = `${signItems.length} ${t("signs")}`;
  document.querySelector("#lesson-count").textContent = `${lessonItems.length} ${t("lesson")}${language === "en" ? "s" : ""}`;
  document.querySelector("#law-count").textContent = `${bank.filter((item) => item.category === "Laws and penalties").length} ${language === "en" ? "references" : "sanggunian"}`;
  renderTopicFilters();
  renderSignCategoryFilters();
  renderPracticeCategories();
  renderLessons();
  renderSigns();
  if (practiceState) renderPractice();
  if (examState?.finished) renderExamResults(examState.score, examState.timeUp);
  else if (examState) renderExamQuestion();
  if (currentDetail) renderDetail();
  renderProgress();
  updateDashboardProgress();
}

function categoryName(category) {
  return t(translationsByCategory[category]);
}

function isNavigationOpen() {
  return desktopNavigation
    ? !document.querySelector(".app-shell").classList.contains("sidebar-collapsed")
    : document.querySelector("#sidebar").classList.contains("is-open");
}

function updateNavigationLabels(open) {
  const label = t(desktopNavigation
    ? open ? "collapseNavigation" : "expandNavigation"
    : open ? "closeNavigation" : "openNavigation");
  document.querySelectorAll("[data-navigation-toggle]").forEach((button) => {
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", label);
    button.dataset.tooltip = label;
  });
}

function setNavigationOpen(open, moveFocus = false) {
  const appShell = document.querySelector(".app-shell");
  const sidebar = document.querySelector("#sidebar");
  const mobileOpen = !desktopNavigation && open;
  appShell.classList.toggle("sidebar-collapsed", desktopNavigation && !open);
  appShell.classList.toggle("navigation-open", mobileOpen);
  sidebar.classList.toggle("is-open", mobileOpen);
  sidebar.inert = !desktopNavigation && !mobileOpen;
  document.querySelector(".main-content").inert = mobileOpen;
  document.querySelector(".skip-link").inert = mobileOpen;
  document.querySelector("#assistant-widget").inert = mobileOpen;
  document.querySelector("#sidebar-scrim").classList.toggle("is-visible", mobileOpen);
  updateNavigationLabels(open);
  if (moveFocus && !desktopNavigation) {
    const control = document.querySelector(mobileOpen ? "#sidebar-menu-button" : "#menu-button");
    control.focus();
    if (document.activeElement !== control) {
      requestAnimationFrame(() => {
        if (!desktopNavigation && isNavigationOpen() === mobileOpen) control.focus();
      });
    }
  }
}

function focusHeading(heading) {
  if (!heading) return;
  heading.tabIndex = -1;
  heading.dataset.readingFocus = "";
  heading.focus();
}

function setView(view) {
  const section = document.getElementById(`view-${view}`);
  if (!section) return;
  const enteringPractice = view === "practice" && currentView !== "practice";
  const revealViews = {
    home: document.querySelector("#view-home"),
    learn: document.querySelector("#view-learn"),
    signs: document.querySelector("#view-signs"),
    practice: document.querySelector("#view-practice"),
    exam: document.querySelector("#view-exam"),
    progress: document.querySelector("#view-progress"),
  };
  Object.values(revealViews).forEach((revealView) => revealView.classList.remove("is-revealing"));
  const revealView = revealViews[view];
  if (revealView) {
    void revealView.offsetWidth;
    revealView.classList.add("is-revealing");
  }
  currentView = view;
  document.querySelectorAll(".view").forEach((section) => section.classList.toggle("is-visible", section.id === `view-${view}`));
  document.querySelectorAll(".nav-link[data-view]").forEach((button) => {
    const active = button.dataset.view === view;
    button.classList.toggle("is-active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  document.querySelector("#breadcrumb-current").textContent = viewLabels[view][language];
  if (!desktopNavigation) setNavigationOpen(false);
  if (view === "progress") renderProgress();
  if (view === "practice") renderPractice(enteringPractice ? "entry" : "");
  focusHeading(section.querySelector("h1"));
  window.scrollTo(0, 0);
  if (view === "learn") observeLessonCards(true);
  if (view === "signs") observeSignCards();
}

function renderPracticeCategories() {
  const filter = document.querySelector("#practice-category");
  if (!filter) return;
  filter.innerHTML = `<option value="all">${escapeHTML(t("allTopics"))}</option>${categories.map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(categoryName(category))}</option>`).join("")}`;
  filter.value = categories.includes(practiceCategory) ? practiceCategory : "all";
  practiceCategory = filter.value;
  document.querySelector("#practice-category-value").textContent = categoryName(practiceCategory) || t("allTopics");
  document.querySelector("#practice-category-menu").innerHTML = [
    ["all", t("allTopics")],
    ...categories.map((category) => [category, categoryName(category)]),
  ].map(([value, label]) => (
    `<div class="practice-topic-option ${practiceCategory === value ? "is-selected" : ""}" role="option" data-practice-category="${escapeHTML(value)}" aria-selected="${practiceCategory === value}" tabindex="-1">${escapeHTML(label)}</div>`
  )).join("");
}

function openPracticeCategoryMenu() {
  const menu = document.querySelector("#practice-category-menu");
  const toggle = document.querySelector("#practice-category-toggle");
  if (!menu.hidden) return;
  menu.hidden = false;
  toggle.setAttribute("aria-expanded", "true");
  toggle.classList.add("is-open");
  menu.querySelector('[aria-selected="true"]')?.focus();
}

function closePracticeCategoryMenu(returnFocus = false) {
  const menu = document.querySelector("#practice-category-menu");
  const toggle = document.querySelector("#practice-category-toggle");
  if (!menu || menu.hidden) return;
  menu.hidden = true;
  toggle.setAttribute("aria-expanded", "false");
  toggle.classList.remove("is-open");
  if (returnFocus) toggle.focus();
}

function movePracticeCategoryFocus(direction) {
  const options = [...document.querySelectorAll("#practice-category-menu [role='option']")];
  const currentIndex = options.indexOf(document.activeElement);
  const nextIndex = Math.max(0, Math.min(options.length - 1, currentIndex + direction));
  options[nextIndex]?.focus();
}

function selectPracticeCategory(option) {
  const category = option.dataset.practiceCategory;
  if (category !== "all" && !categories.includes(category)) return;
  closePracticeCategoryMenu(true);
  const filter = document.querySelector("#practice-category");
  if (filter.value === category) return;
  filter.value = category;
  filter.dispatchEvent(new Event("change", { bubbles: true }));
}

function renderTopicFilters() {
  const filter = document.querySelector("#learn-category");
  filter.innerHTML = `<option value="all">${escapeHTML(t("allTopics"))}</option>${lessonCategories.map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(categoryName(category))}</option>`).join("")}`;
  filter.value = currentCategory;
  document.querySelector("#topic-shortcuts").innerHTML = ["all", ...lessonCategories].map((category) =>
    `<button class="topic-chip ${currentCategory === category ? "is-selected" : ""}" data-category="${escapeHTML(category)}" aria-pressed="${currentCategory === category}">${escapeHTML(category === "all" ? t("allTopics") : categoryName(category))}</button>`,
  ).join("");
}

function preview(item) {
  const sentence = textFor(item, "english");
  return sentence.length > 138 ? `${sentence.slice(0, 135).trim()}…` : sentence;
}

function matchesSearch(item, search) {
  if (!search) return true;
  const fields = [item.title, item.topic, item.english, item.filipino];
  return fields.some((field) => field?.toLocaleLowerCase().includes(search));
}

let lessonRevealObserver = null;
let signRevealObserver = null;
let reviewedItemsRevealObserver = null;
let lastLessonScrollY = window.scrollY;
let lessonScrollDirection = "down";
let lastReviewedItemsScrollTop = 0;
let reviewedItemsScrollDirection = "down";

window.addEventListener("scroll", () => {
  const currentScrollY = window.scrollY;
  if (currentScrollY !== lastLessonScrollY) {
    lessonScrollDirection = currentScrollY < lastLessonScrollY ? "up" : "down";
    lastLessonScrollY = currentScrollY;
  }
}, { passive: true });

function observeLessonCards(staggerVisibleCards = false) {
  if (!("IntersectionObserver" in window)) return;
  if (!lessonRevealObserver) {
    lessonRevealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.setProperty(
            "--scroll-reveal-offset",
            lessonScrollDirection === "up" ? "-14px" : "14px",
          );
          entry.target.classList.add("is-scroll-visible");
        } else {
          entry.target.classList.remove("is-scroll-visible");
        }
      });
    }, { threshold: 0.12 });
    document.querySelector("#view-learn").classList.add("has-scroll-reveal");
  } else {
    lessonRevealObserver.disconnect();
  }
  let visibleCardIndex = 0;
  document.querySelectorAll("#lesson-grid > .lesson-card").forEach((card) => {
    card.classList.remove("is-scroll-visible");
    const bounds = card.getBoundingClientRect();
    const isInViewport = bounds.bottom > 0
      && bounds.top < window.innerHeight
      && bounds.right > 0
      && bounds.left < window.innerWidth;
    if (staggerVisibleCards && isInViewport) {
      card.classList.add("is-filter-reveal-pending");
      card.style.setProperty("--filter-reveal-delay", `${visibleCardIndex * 55}ms`);
      visibleCardIndex += 1;
    }
    lessonRevealObserver.observe(card);
  });
}

function observeSignCards() {
  if (!("IntersectionObserver" in window)) return;
  if (!signRevealObserver) {
    signRevealObserver = new IntersectionObserver((entries) => {
      entries.filter((entry) => !entry.isIntersecting).forEach((entry) => {
        entry.target.classList.remove("is-scroll-visible");
        entry.target.style.removeProperty("--sign-scroll-reveal-delay");
      });
      const entering = entries.filter((entry) => entry.isIntersecting).sort((left, right) => {
        const topOrder = left.boundingClientRect.top - right.boundingClientRect.top;
        if (topOrder) return topOrder;
        return left.boundingClientRect.left - right.boundingClientRect.left;
      });
      entering.forEach((entry, index) => {
        entry.target.style.setProperty(
          "--sign-scroll-reveal-offset",
          lessonScrollDirection === "up" ? "-14px" : "14px",
        );
        entry.target.style.setProperty("--sign-scroll-reveal-delay", `${index * 55}ms`);
        entry.target.classList.add("is-scroll-visible");
      });
    }, { threshold: 0.12 });
    document.querySelector("#view-signs").classList.add("has-scroll-reveal");
  } else {
    signRevealObserver.disconnect();
  }
  document.querySelectorAll("#sign-grid > .sign-card").forEach((card) => {
    card.classList.remove("is-scroll-visible");
    card.style.removeProperty("--sign-scroll-reveal-delay");
    signRevealObserver.observe(card);
  });
}

function renderLessons(staggerVisibleCards = false) {
  const search = document.querySelector("#learn-search").value.trim().toLocaleLowerCase();
  visibleLessons = lessonItems.filter((item) => {
    const categoryMatches = currentCategory === "all" || item.category === currentCategory;
    return categoryMatches && matchesSearch(item, search);
  });
  document.querySelector("#lesson-grid").innerHTML = visibleLessons.map((item) => {
    const reviewed = progress.reviewed.includes(item.id);
    const symbol = item.category === "Laws and penalties" ? "§" : item.category === "Right of way" ? "↗" : item.category === "Defensive driving" ? "✓" : "↗";
    return `<button class="lesson-card ${reviewed ? "is-reviewed" : ""}" data-item-id="${escapeHTML(item.id)}" aria-haspopup="dialog">
      <span class="lesson-icon" aria-hidden="true">${reviewed ? "✓" : symbol}</span>
      <span class="lesson-card-copy"><span class="lesson-meta">${escapeHTML(categoryName(item.category))} · ${escapeHTML(item.topic)}</span><strong>${escapeHTML(item.title)}</strong><span class="lesson-preview">${escapeHTML(preview(item))}</span>${reviewed ? `<span class="reviewed-tag">${escapeHTML(t("alreadyReviewed"))}</span>` : ""}</span>
    </button>`;
  }).join("");
  document.querySelector("#learn-empty").hidden = visibleLessons.length > 0;
  document.querySelector("#learn-total").textContent = `${visibleLessons.length} ${t("lesson")}${language === "en" && visibleLessons.length !== 1 ? "s" : ""}`;
  observeLessonCards(staggerVisibleCards);
}

function renderSignCategoryFilters() {
  const filters = [
    ["all", "allSigns"],
    ["Regulatory", "regulatory"],
    ["Warning", "warning"],
    ["Informational", "informational"],
  ];
  document.querySelector("#sign-categories").innerHTML = filters.filter(([value]) =>
    value === "all" || signItems.some((item) => signCategory(item) === value)
  ).map(([value, key]) => (
    `<button class="category-pill ${currentSignCategory === value ? "is-selected" : ""}" data-sign-category="${value}" aria-pressed="${currentSignCategory === value}">${escapeHTML(t(key))}</button>`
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

function signArt(item, large = false) {
  const illustration = SIGN_ILLUSTRATIONS[item.id];
  const size = large ? 144 : 80;
  const art = illustration || (item.image
    ? `<img class="sign-image" src="pics%20for%20Ruta%20Web%20App/transparent/${escapeHTML(encodeURIComponent(item.image))}" alt="" width="${size}" height="${size}" ${large ? "" : 'loading="lazy" decoding="async"'} />`
    : `<span class="sign-shape">${escapeHTML(signGlyph(item))}</span>`);
  return `<span class="sign-art${large ? " detail-art" : ""}" data-sign-type="${signType(item)}" aria-hidden="true">${art}</span>`;
}

function renderSigns() {
  const search = document.querySelector("#sign-search").value.trim().toLocaleLowerCase();
  visibleSigns = signItems.filter((item) => {
    const categoryMatches = currentSignCategory === "all" || signCategory(item) === currentSignCategory;
    return categoryMatches && matchesSearch(item, search);
  });
  if (search) visibleSigns.sort((left, right) => Number(right.title.toLocaleLowerCase().includes(search)) - Number(left.title.toLocaleLowerCase().includes(search)));
  document.querySelector("#sign-grid").innerHTML = visibleSigns.map((item) => {
    const signGroup = signCategory(item);
    return `<button class="sign-card" data-item-id="${escapeHTML(item.id)}" aria-haspopup="dialog">
      ${signArt(item)}
      <strong>${escapeHTML(item.title)}</strong>
      <span class="sign-meaning">${escapeHTML(preview(item))}</span>
      <span class="sign-category-label">${escapeHTML(t(signGroup.toLocaleLowerCase()))}</span>
      ${progress.reviewed.includes(item.id) ? `<span class="reviewed-tag">${escapeHTML(t("alreadyReviewed"))}</span>` : ""}
    </button>`;
  }).join("");
  document.querySelector("#sign-empty").hidden = visibleSigns.length > 0;
  document.querySelector("#reset-sign-filters").hidden = !search && currentSignCategory === "all";
  document.querySelector("#signs-total").textContent = `${visibleSigns.length} ${t("sign")}${language === "en" && visibleSigns.length !== 1 ? "s" : ""}`;
  observeSignCards();
}

function openDetail(item, trigger = document.activeElement) {
  if (!item) return;
  detailTrigger = trigger;
  currentDetail = item;
  detailLanguage = language;
  const dialog = document.querySelector("#detail-dialog");
  dialog.classList.toggle("is-lesson-detail", item.category !== "Road signs");
  dialog.classList.remove("is-session-summary", "is-closing");
  document.querySelector("#detail-content").classList.remove("is-slide-next", "is-slide-previous");
  renderDetail();
  if (!dialog.open) dialog.showModal();
}

function renderDetail() {
  if (!currentDetail) return;
  const item = currentDetail;
  const reviewed = progress.reviewed.includes(item.id);
  const detailText = textFor(item, "english", detailLanguage);
  const isSign = item.category === "Road signs";
  const adjacentItems = isSign ? visibleSigns : visibleLessons;
  const itemIndex = adjacentItems.findIndex((entry) => entry.id === item.id);
  const previous = itemIndex > 0 ? adjacentItems[itemIndex - 1] : null;
  const next = itemIndex >= 0 ? adjacentItems[itemIndex + 1] || null : null;
  document.querySelector("#detail-content").innerHTML = `
    <div class="detail-heading"><span class="lesson-meta">${escapeHTML(isSign ? t(signCategory(item).toLocaleLowerCase()) : categoryName(item.category))} · ${escapeHTML(item.topic)}</span><h2 id="detail-title">${escapeHTML(item.title)}</h2></div>
    ${isSign ? signArt(item, true) : ""}
    <div class="detail-language" role="group" aria-label="${escapeHTML(t("contentLanguage"))}">
      <button data-detail-language="en" aria-pressed="${detailLanguage === "en"}" class="${detailLanguage === "en" ? "is-selected" : ""}">${escapeHTML(t("english"))}</button>
      <button data-detail-language="tl" aria-pressed="${detailLanguage === "tl"}" class="${detailLanguage === "tl" ? "is-selected" : ""}">${escapeHTML(t("filipino"))}</button>
    </div>
    <div class="detail-body" lang="${detailLanguage === "tl" ? "fil" : "en"}">${escapeHTML(detailText)}</div>
    ${item.note ? `<div class="detail-note"><strong>${escapeHTML(t("ltoNote"))}</strong>${escapeHTML(item.note)}</div>` : ""}
    ${item.category === "Laws and penalties" ? `<p class="law-disclaimer">${escapeHTML(t("disclaimer"))}</p>` : ""}
    <div class="detail-actions"><button class="button ${reviewed ? "button-outline is-reviewed" : "button-primary"}" id="mark-reviewed" ${reviewed ? "disabled" : ""}>${escapeHTML(reviewed ? t("alreadyReviewed") : t("markReviewed"))}</button></div>
    ${previous || next ? `<div class="detail-pagination">${previous ? `<button class="button button-outline" id="detail-previous" type="button">${escapeHTML(t(isSign ? "previousSign" : "previousLesson"))}</button>` : ""}${next ? `<button class="button button-outline" id="detail-next" type="button">${escapeHTML(t(isSign ? "nextSign" : "nextLesson"))}</button>` : ""}</div>` : ""}`;
  document.querySelectorAll("[data-detail-language]").forEach((button) => {
    button.addEventListener("click", () => {
      detailLanguage = button.dataset.detailLanguage;
      renderDetail();
      document.querySelector(`[data-detail-language="${detailLanguage}"]`).focus();
    });
  });
  document.querySelector("#mark-reviewed").addEventListener("click", () => {
    if (!progress.reviewed.includes(item.id)) progress.reviewed.push(item.id);
    const saved = saveProgress();
    renderDetail();
    document.querySelector("#mark-reviewed").classList.add("is-review-flash");
    focusHeading(document.querySelector("#detail-title"));
    if (saved) showToast(t("reviewedToast"));
  });
  [[previous, "#detail-previous"], [next, "#detail-next"]].forEach(([adjacentItem, selector]) => {
    document.querySelector(selector)?.addEventListener("click", () => {
      const detailContent = document.querySelector("#detail-content");
      detailContent.classList.remove("is-slide-next", "is-slide-previous");
      void detailContent.offsetWidth;
      currentDetail = adjacentItem;
      renderDetail();
      document.querySelector("#detail-dialog").scrollTop = 0;
      detailContent.classList.add(selector === "#detail-next" ? "is-slide-next" : "is-slide-previous");
      focusHeading(document.querySelector("#detail-title"));
    });
  });
}

function closeDetail() {
  const dialog = document.querySelector("#detail-dialog");
  if (!dialog.open || dialog.classList.contains("is-closing")) return;
  dialog.classList.add("is-closing");
}

function openSessionSummary(session) {
  currentDetail = null;
  detailTrigger = document.activeElement;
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
  dialog.classList.remove("is-closing");
  document.querySelector("#detail-content").classList.remove("is-slide-next", "is-slide-previous");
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

function renderPractice(transition = "") {
  const practiceCard = document.querySelector("#practice-card");
  if (!practiceState) practiceState = createPracticeState();
  const questionCount = practiceState.questions.length;
  document.querySelector("#scenario-count").textContent = questionCount;
  if (practiceState.finished || practiceState.index >= questionCount) {
    practiceState.finished = true;
    practiceCard.innerHTML = `
      <div class="practice-completion ${transition === "next" ? "is-practice-slide-item" : transition === "entry" ? "is-practice-staggered-item" : ""}">
        <span class="section-kicker">${escapeHTML(t("practiceComplete"))}</span>
        <h2>${escapeHTML(categoryName(practiceState.category) || t("allTopics"))}</h2>
        <p>${escapeHTML(t("practiceScore"))}</p>
        <strong class="practice-final-score">${practiceState.score} / ${questionCount}</strong>
        <button class="button button-primary" id="restart-practice">${escapeHTML(t("restartPractice"))}</button>
      </div>`;
    document.querySelector("#restart-practice").addEventListener("click", () => {
      practiceState = createPracticeState();
      renderPractice();
      focusHeading(document.querySelector("#practice-card h2"));
    });
    return;
  }
  const question = practiceState.questions[practiceState.index];
  const answered = question.selected !== null;
  const answerOptions = question.options.map((item, index) => {
    let stateClass = "";
    if (answered && index === question.correctIndex) stateClass = "is-correct";
    else if (answered && index === question.selected) stateClass = "is-incorrect";
    const answerStatus = stateClass === "is-correct" ? t("answerStatusCorrect") : stateClass ? t("answerStatusIncorrect") : "";
    const revealClass = transition === "entry" || transition === "topic" ? "is-practice-answer-reveal" : "";
    const slideClass = transition === "next" ? "is-practice-slide-item" : "";
    return `<button class="answer-option ${stateClass} ${revealClass} ${slideClass}" style="--answer-index:${index}" data-answer-index="${index}" aria-pressed="${question.selected === index}" ${answered ? "disabled" : ""}><span class="answer-letter">${String.fromCharCode(65 + index)}</span><span>${escapeHTML(textFor(item, "english"))}${answerStatus ? `<strong class="answer-status">${escapeHTML(answerStatus)}</strong>` : ""}</span></button>`;
  }).join("");
  const feedback = answered
    ? `<h3 id="practice-feedback">${escapeHTML(t(question.selected === question.correctIndex ? "correct" : "incorrect"))}</h3>${escapeHTML(textFor(question.item, "english"))}${question.item.note ? `<p><strong>${escapeHTML(t("learningNote"))}:</strong> ${escapeHTML(question.item.note)}</p>` : ""}`
    : "";
  const advanceLabel = practiceState.index === questionCount - 1 ? t("finishPractice") : t("nextQuestion");
  const contentClass = transition === "next" ? "is-question-slide-next" : "";
  const revealClass = transition === "entry" || transition === "topic" ? "is-practice-staggered" : "";
  const itemMotionClass = revealClass ? "is-practice-staggered-item" : contentClass ? "is-practice-slide-item" : "";
  practiceCard.innerHTML = `
    <div class="practice-question-content ${contentClass} ${revealClass}">
      <div class="practice-meta ${itemMotionClass}"><strong>${escapeHTML(categoryName(question.item.category))}</strong><span class="scenario-number" id="practice-position">${escapeHTML(t("scenarioProgress"))} · ${practiceState.index + 1} / ${questionCount}</span></div>
      <progress class="practice-progress ${itemMotionClass}" max="${questionCount}" value="${practiceState.index + 1}" aria-labelledby="practice-position"></progress>
      <div class="practice-question-box ${itemMotionClass}"><h2>${escapeHTML(questionPrompt(question.item))}</h2></div>
      <div class="answer-list">${answerOptions}</div>
      ${feedback ? `<div class="answer-feedback ${itemMotionClass}">${feedback}</div>` : ""}
      ${answered ? `<div class="practice-controls ${itemMotionClass}"><button class="button button-primary" id="advance-practice">${escapeHTML(advanceLabel)} <span aria-hidden="true">→</span></button></div>` : ""}
    </div>`;
  document.querySelectorAll(".answer-option").forEach((button) => {
    button.addEventListener("click", () => {
      if (question.selected !== null) return;
      question.selected = Number(button.dataset.answerIndex);
      if (question.selected === question.correctIndex) practiceState.score += 1;
      savePracticeSession();
      renderPractice();
      focusHeading(document.querySelector("#practice-feedback"));
    });
  });
  const advanceButton = document.querySelector("#advance-practice");
  if (advanceButton) advanceButton.addEventListener("click", () => {
    practiceState.index += 1;
    renderPractice("next");
    focusHeading(document.querySelector("#practice-card h2"));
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
  document.querySelector("#exam-session-layout").hidden = false;
  renderExamQuestion("start");
  focusHeading(document.querySelector(".exam-question"));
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
  const focusWasInExam = document.querySelector("#exam-session-layout").contains(document.activeElement);
  renderExamQuestion("next");
  if (focusWasInExam) focusHeading(document.querySelector(".exam-question"));
}

function renderExamQuestion(transition = "") {
  if (!examState || examState.finished) return;
  const { questions, index, mode } = examState;
  const transitionClass = transition ? ` is-exam-slide-${transition}` : "";
  const choiceTransitionClass = transition ? ` is-exam-choice-slide-${transition}` : "";
  const question = questions[index];
  const answered = questions.filter((item) => item.selected !== null).length;
  const timerLabel = t(mode === "blitz" ? "questionTimerLabel" : "examTimerLabel");
  const timerSeconds = mode === "blitz" ? examState.questionSecondsRemaining : examState.secondsRemaining;
  const timerIsLow = mode === "blitz" ? timerSeconds <= 5 : timerSeconds <= 300;
  document.querySelector("#exam-session").innerHTML = `
    <div class="exam-question-content${transitionClass}">
    <div class="exam-topline"><span class="exam-progress-label" id="exam-position">${escapeHTML(t("question"))} <strong>${index + 1}</strong> ${escapeHTML(t("of"))} ${questions.length} · ${answered} ${language === "en" ? "answered" : "nasagot"}</span><div class="exam-session-actions">${mode === "blitz" ? `<span class="exam-mode-badge">${escapeHTML(t("blitzSession"))}</span>` : ""}<span class="exam-clock"><span class="exam-timer-label" id="exam-timer-label">${escapeHTML(timerLabel)}</span><span class="exam-timer ${timerIsLow ? "is-low" : ""}" id="exam-timer" role="timer" aria-labelledby="exam-timer-label">${formatTime(timerSeconds)}</span></span><button class="exam-stop-button" id="exam-stop" type="button">${escapeHTML(t("stopExam"))}</button></div></div>
    <progress class="exam-progress-track" max="${questions.length}" value="${index + 1}" aria-labelledby="exam-position"></progress>
    <h2 class="exam-question">${escapeHTML(questionPrompt(question.item))}</h2>
    <div class="exam-choice-list">${question.options.map((option, optionIndex) => {
      const selected = question.selected === optionIndex;
      return `<button class="exam-choice ${selected ? "is-selected" : ""}${choiceTransitionClass}" style="--exam-choice-index:${optionIndex}" data-exam-option="${optionIndex}" aria-pressed="${selected}"><span class="answer-letter">${String.fromCharCode(65 + optionIndex)}</span><span>${escapeHTML(textFor(option, "english"))}</span><span class="exam-choice-indicator" aria-hidden="true">${selected ? "✓" : ""}</span></button>`;
    }).join("")}</div>
    <div class="exam-bottom"><span>${questions.length - answered} ${escapeHTML(t("unanswered"))}</span></div></div>`;
  document.querySelector("#exam-navigation").innerHTML = `
    ${index < questions.length - 1
      ? `<button class="button button-primary" id="exam-next">${escapeHTML(t("next"))} →</button>`
      : `<button class="button button-primary" id="exam-submit">${escapeHTML(t("submitExam"))}</button>`}
    ${mode === "mock" ? `<button class="button button-outline" id="exam-previous" ${index === 0 ? "disabled" : ""}>← ${escapeHTML(t("previous"))}</button>` : ""}`;
  document.querySelectorAll("[data-exam-option]").forEach((button) => {
    button.addEventListener("click", (event) => {
      if (!examState || examState.finished) return;
      if (examState.mode === "blitz" && Date.now() >= examState.questionDeadline) {
        handleBlitzTimeout();
        return;
      }
      const optionIndex = Number(button.dataset.examOption);
      const now = Date.now();
      const previousClick = examState.lastOptionClick;
      const elapsed = previousClick ? now - previousClick.time : null;
      const isDoubleClick = event.detail > 0 && previousClick
        && previousClick.optionIndex === optionIndex
        && elapsed >= 0
        && elapsed <= examDoubleClickDelayMs;
      question.selected = optionIndex;
      if (isDoubleClick) {
        advanceExamQuestion();
        return;
      }
      examState.lastOptionClick = event.detail > 0 ? { optionIndex, time: now } : null;
      renderExamQuestion();
      document.querySelector(`[data-exam-option="${optionIndex}"]`).focus({ preventScroll: true });
    });
  });
  const previousButton = document.querySelector("#exam-previous");
  if (previousButton) previousButton.addEventListener("click", () => {
    examState.lastOptionClick = null;
    if (examState.index > 0) examState.index -= 1;
    renderExamQuestion("previous");
    focusHeading(document.querySelector(".exam-question"));
  });
  document.querySelector("#exam-stop").addEventListener("click", () => {
    if (!examState || examState.finished) return;
    const dialog = document.querySelector("#stop-exam-dialog");
    dialog.classList.remove("is-closing");
    dialog.returnValue = "";
    dialog.showModal();
  });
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
  renderExamQuestion("next");
  focusHeading(document.querySelector(".exam-question"));
}

function stopExam() {
  if (!examState || examState.finished) return;
  window.clearInterval(examState.timer);
  examState.finished = true;
  resetExamView();
  showToast(t("examStopped"));
}

function closeStopExamDialog(shouldStopExam) {
  const dialog = document.querySelector("#stop-exam-dialog");
  if (!dialog.open || dialog.classList.contains("is-closing")) return;
  dialog.returnValue = shouldStopExam ? "confirm" : "cancel";
  const finishClose = (event) => {
    if (event.target !== dialog || event.animationName !== "confirm-dialog-out") return;
    dialog.removeEventListener("animationend", finishClose);
    dialog.classList.remove("is-closing");
    dialog.close(dialog.returnValue);
  };
  dialog.addEventListener("animationend", finishClose);
  dialog.classList.add("is-closing");
}

const stopExamDialog = document.querySelector("#stop-exam-dialog");
stopExamDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeStopExamDialog(false);
});
document.querySelector("#keep-exam").addEventListener("click", () => closeStopExamDialog(false));
document.querySelector("#confirm-stop-exam").addEventListener("click", () => closeStopExamDialog(true));
stopExamDialog.addEventListener("close", (event) => {
  if (event.currentTarget.returnValue === "confirm") stopExam();
});

function finishExam(timeUp) {
  if (!examState || examState.finished) return;
  examState.finished = true;
  window.clearInterval(examState.timer);
  const correctAnswers = examState.questions.filter((question) => question.selected === question.correctIndex).length;
  examState.score = correctAnswers;
  examState.timeUp = timeUp;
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
  const saved = saveProgress();
  renderExamResults(correctAnswers, timeUp);
  if (currentView === "exam" && !assistantFullscreen && !document.querySelector("#sidebar").classList.contains("is-open")) {
    focusHeading(document.querySelector(".result-heading h2"));
  }
  if (saved) showToast(t("scoreToast"));
}

function renderExamResults(score, timeUp) {
  const percentage = Math.round((score / examState.questions.length) * 100);
  const missed = examState.questions.filter((question) => question.selected !== question.correctIndex);
  const unanswered = examState.questions.filter((question) => question.selected === null).length;
  const examModeLabel = examState.mode === "blitz" ? t("blitzSession") : t("examSession");
  document.querySelector("#exam-session-layout").hidden = true;
  document.querySelector("#exam-results").hidden = false;
  document.querySelector("#exam-results").innerHTML = `
    <div class="result-heading"><span class="exam-mode-badge">${escapeHTML(examModeLabel)}</span><h2>${escapeHTML(t(timeUp ? "examTimeUp" : "examResultsTitle"))}</h2><strong class="result-score">${percentage}%</strong><p>${score} / ${examState.questions.length} ${escapeHTML(t("scoreLabel"))} · ${missed.length - unanswered} ${escapeHTML(t("sessionIncorrect").toLocaleLowerCase())} · ${unanswered} ${escapeHTML(t("unanswered"))}</p><p>${missed.length === 0 ? escapeHTML(t("allCorrect")) : escapeHTML(t("reviewMistakes"))}</p></div>
    <div class="result-actions"><button class="button button-outline" id="exam-done">${escapeHTML(t("done"))}</button>${missed.length ? `<button class="button button-outline" data-action="view" data-target="learn">${escapeHTML(t("reviewTopicsAction"))}</button>` : ""}<button class="button button-primary" id="exam-retry">${escapeHTML(t("retryExam"))}</button></div>
    ${missed.length ? `<h3 class="result-review-title">${escapeHTML(t("examReview"))}</h3><div class="result-review">${missed.map((question) => `<article class="result-answer is-wrong"><strong>${escapeHTML(question.item.title)}</strong><span>${escapeHTML(t("yourAnswer"))}: ${escapeHTML(question.selected === null ? t("unansweredResult") : textFor(question.options[question.selected], "english"))}</span><span>${escapeHTML(t("correctAnswer"))}: ${escapeHTML(textFor(question.item, "english"))}</span>${question.item.note ? `<span>${escapeHTML(question.item.note)}</span>` : ""}</article>`).join("")}</div>` : ""}`;
  document.querySelector("#exam-done").addEventListener("click", resetExamView);
  document.querySelector("#exam-retry").addEventListener("click", () => startExam(examState.mode, examState.questions.length));
}

function resetExamView() {
  if (examState && examState.timer) window.clearInterval(examState.timer);
  examState = null;
  document.querySelector("#exam-intro").hidden = false;
  document.querySelector("#exam-session-layout").hidden = true;
  document.querySelector("#exam-results").hidden = true;
  focusHeading(document.querySelector("#exam-intro h2"));
}

function updateDashboardProgress() {
  const reviewedCount = bank.filter((item) => progress.reviewed.includes(item.id)).length;
  const ratio = bank.length ? Math.round((reviewedCount / bank.length) * 100) : 0;
  document.querySelector("#progress-label").innerHTML = `${ratio}% <span>${escapeHTML(t("reviewed"))}</span>`;
  document.querySelector("#progress-bar").value = ratio;
  document.querySelector("#continue-progress").hidden = reviewedCount === 0;
  const continueTitle = document.querySelector("#continue-title");
  const continueSubtitle = document.querySelector("#continue-subtitle");
  const continueButton = document.querySelector("#continue-learning");
  if (reviewedCount) {
    const next = nextLearningCard();
    continueTitle.textContent = next
      ? language === "en" ? `You've reviewed ${reviewedCount} of ${bank.length} learning cards.` : `Nirepaso mo na ang ${reviewedCount} sa ${bank.length} kard ng kaalaman.`
      : t("allCardsReviewed");
    continueSubtitle.textContent = next ? `${t("nextUp")} · ${next.title}` : t("practiceNextStep");
    continueButton.textContent = t(next ? "continueLearning" : "viewProgress");
  } else {
    continueTitle.textContent = t("welcomeProgress");
    continueSubtitle.textContent = t("welcomeProgressSub");
    continueButton.textContent = t("startLearning");
  }
}

function nextLearningCard() {
  return lessonItems.find((item) => !progress.reviewed.includes(item.id))
    || signItems.find((item) => !progress.reviewed.includes(item.id));
}

function renderProgress() {
  const examSessions = progress.sessions.filter((session) => session.type === "exam");
  const practiceSessions = progress.sessions.filter((session) => session.type === "practice");
  const scoredExams = examSessions.filter((session) => session.total > 0);
  const best = scoredExams.reduce((high, session) => Math.max(high, Math.round((session.score / session.total) * 100)), 0);
  const completedPractice = practiceSessions.filter((session) => session.completed !== false).length;
  const lessonsReviewed = lessonItems.filter((item) => progress.reviewed.includes(item.id)).length;
  const signsReviewed = signItems.filter((item) => progress.reviewed.includes(item.id)).length;
  document.querySelector("#progress-overview").innerHTML = `
    <button class="progress-stat progress-stat-button" id="open-reviewed-items" type="button" aria-haspopup="dialog" aria-controls="reviewed-items-dialog" aria-label="${escapeHTML(t("openReviewedItems").replace("{count}", String(lessonsReviewed + signsReviewed)))}"><span class="progress-stat-heading"><span id="cards-reviewed-label">${escapeHTML(t("cardsReviewed"))}</span><span class="progress-stat-action">${escapeHTML(t("viewReviewedCards"))}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-5-5 5 5-5 5"/></svg></span></span><strong>${lessonsReviewed + signsReviewed}<small> / ${bank.length}</small></strong><progress class="progress-track" max="${bank.length || 1}" value="${lessonsReviewed + signsReviewed}" aria-labelledby="cards-reviewed-label"></progress><small>${escapeHTML(t("lessonsReviewed"))} ${lessonsReviewed}/${lessonItems.length} · ${escapeHTML(t("signsReviewed"))} ${signsReviewed}/${signItems.length}</small></button>
    <article class="progress-stat"><span>${escapeHTML(t("practiceCompleted"))}</span><strong>${completedPractice}</strong></article>
    <article class="progress-stat"><span>${escapeHTML(t("mockExams"))}</span><strong>${examSessions.length}</strong>${scoredExams.length ? `<small>${escapeHTML(t("bestScore"))}: ${best}%</small>` : ""}</article>`;
  document.querySelector("#topic-progress-list").innerHTML = categories.map((category) => {
    const items = bank.filter((item) => item.category === category);
    const reviewed = items.filter((item) => progress.reviewed.includes(item.id)).length;
    return `<div class="topic-progress-row"><strong>${escapeHTML(categoryName(category))}</strong><span>${reviewed}/${items.length}</span><progress class="progress-track" max="${items.length || 1}" value="${reviewed}" aria-label="${escapeHTML(categoryName(category))}"></progress></div>`;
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
    : `<div class="progress-empty"><p class="activity-empty">${escapeHTML(t("noActivity"))}</p><button class="button button-outline" data-action="view" data-target="practice">${escapeHTML(t("progressStart"))}</button></div>`;
}

function renderReviewedItemsDialog() {
  const reviewedItems = bank.filter((item) => progress.reviewed.includes(item.id));
  const filterGroup = document.querySelector("#reviewed-type-filters");
  document.querySelector("#reviewed-items-title").textContent = t("reviewedItemsTitle");
  document.querySelector("#reviewed-items-description").textContent = t("reviewedItemsDescription");
  document.querySelector("#reviewed-items-count").textContent = t("reviewedItemsCount")
    .replace("{count}", String(reviewedItems.length));
  filterGroup.setAttribute("aria-label", t("reviewedItemsFilterLabel"));
  filterGroup.innerHTML = [
    ["all", "reviewedItemsAll"],
    ["lessons", "reviewedItemsLessons"],
    ["signs", "reviewedItemsSigns"],
  ].map(([filter, label]) => (
    `<button class="category-pill ${reviewedItemsFilter === filter ? "is-selected" : ""}" type="button" data-reviewed-filter="${filter}" aria-pressed="${reviewedItemsFilter === filter}">${escapeHTML(t(label))}</button>`
  )).join("");

  const selectionToggle = document.querySelector("#reviewed-selection-toggle");
  selectionToggle.textContent = t(reviewedSelectionMode ? "reviewedItemsDoneSelecting" : "reviewedItemsSelect");
  selectionToggle.setAttribute("aria-pressed", String(reviewedSelectionMode));
  document.querySelector("#reviewed-selection-hint").textContent = t("reviewedItemsSelectionHint");
  document.querySelector("#reviewed-selection-hint").hidden = !reviewedSelectionMode;
  const selectedCount = document.querySelector("#reviewed-selected-count");
  selectedCount.textContent = t("reviewedItemsSelectedCount")
    .replace("{count}", String(selectedReviewedItems.size));
  selectedCount.hidden = !reviewedSelectionMode;

  const visibleItems = reviewedItems.filter((item) => {
    if (reviewedItemsFilter === "lessons" && item.category === "Road signs") return false;
    if (reviewedItemsFilter === "signs" && item.category !== "Road signs") return false;
    return true;
  });
  const list = document.querySelector("#reviewed-items-list");
  if (!visibleItems.length) {
    list.innerHTML = `<p class="reviewed-items-empty">${escapeHTML(reviewedItems.length ? t("reviewedItemsNoMatch") : t("reviewedItemsNoItems"))}</p>`;
    observeReviewedItemCards();
    return;
  }
  list.innerHTML = visibleItems.map((item) => {
    const isSign = item.category === "Road signs";
    const selected = selectedReviewedItems.has(item.id);
    const selectionClass = reviewedSelectionMode ? "is-select-mode" : "";
    const selectedClass = selected ? "is-selected" : "";
    const cardLayout = isSign ? "is-road-sign" : "";
    const selectionAttributes = reviewedSelectionMode
      ? `role="checkbox" tabindex="0" aria-checked="${selected}" aria-label="${escapeHTML(`${item.title}, ${categoryName(item.category)}, ${item.topic}`)}"`
      : "";
    return `<article class="reviewed-item-card ${cardLayout} ${selectionClass} ${selectedClass}" data-reviewed-item-id="${escapeHTML(item.id)}" ${selectionAttributes}>
      ${isSign ? signArt(item) : ""}
      <span class="reviewed-item-meta">${escapeHTML(categoryName(item.category))} · ${escapeHTML(item.topic)}</span>
      <strong>${escapeHTML(item.title)}</strong>
      <span class="reviewed-item-preview">${escapeHTML(preview(item))}</span>
      ${reviewedSelectionMode ? `<span class="reviewed-item-selection-mark" aria-hidden="true">${selected ? "✓" : ""}</span>` : ""}
    </article>`;
  }).join("");
  observeReviewedItemCards();
}

function observeReviewedItemCards() {
  const dialog = document.querySelector("#reviewed-items-dialog");
  const list = document.querySelector("#reviewed-items-list");
  if (!dialog.open) return;
  const cards = list.querySelectorAll(".reviewed-item-card");
  if (!cards.length) {
    reviewedItemsRevealObserver?.disconnect();
    list.classList.remove("has-scroll-reveal");
    return;
  }
  if (!("IntersectionObserver" in window)) {
    list.classList.remove("has-scroll-reveal");
    return;
  }
  if (!reviewedItemsRevealObserver) {
    reviewedItemsRevealObserver = new IntersectionObserver((entries) => {
      entries.filter((entry) => !entry.isIntersecting).forEach((entry) => {
        entry.target.classList.remove("is-scroll-visible");
        entry.target.style.removeProperty("--reviewed-scroll-reveal-delay");
      });
      const entering = entries.filter((entry) => entry.isIntersecting).sort((left, right) => {
        const topOrder = left.boundingClientRect.top - right.boundingClientRect.top;
        if (topOrder) return topOrder;
        return left.boundingClientRect.left - right.boundingClientRect.left;
      });
      entering.forEach((entry, index) => {
        entry.target.style.setProperty(
          "--reviewed-scroll-reveal-offset",
          reviewedItemsScrollDirection === "up" ? "-14px" : "14px",
        );
        entry.target.style.setProperty("--reviewed-scroll-reveal-delay", `${index * 55}ms`);
        entry.target.classList.add("is-scroll-visible");
      });
    }, { root: dialog, threshold: 0.12 });
  }
  reviewedItemsRevealObserver.disconnect();
  list.classList.add("has-scroll-reveal");
  cards.forEach((card) => {
    card.classList.remove("is-scroll-visible");
    card.style.removeProperty("--reviewed-scroll-reveal-delay");
    reviewedItemsRevealObserver.observe(card);
  });
}

function openReviewedItemsDialog(trigger) {
  reviewedItemsTrigger = trigger;
  reviewedSelectionMode = false;
  selectedReviewedItems.clear();
  const dialog = document.querySelector("#reviewed-items-dialog");
  dialog.classList.remove("is-revealing");
  lastReviewedItemsScrollTop = dialog.scrollTop;
  reviewedItemsScrollDirection = "down";
  renderReviewedItemsDialog();
  dialog.showModal();
  void dialog.offsetWidth;
  dialog.classList.add("is-revealing");
  observeReviewedItemCards();
}

function unmarkSelectedReviewedItems() {
  const selectedItems = bank.filter((item) => (
    selectedReviewedItems.has(item.id) && progress.reviewed.includes(item.id)
  ));
  if (!selectedItems.length) return;

  pendingReviewedUnmarkIds = selectedItems.map((item) => item.id);
  const dialog = document.querySelector("#unmark-reviewed-dialog");
  dialog.returnValue = "";
  dialog.classList.remove("is-closing");
  document.querySelector("#reviewed-unmark-title").textContent = t("reviewedItemsConfirm")
    .replace("{count}", String(selectedItems.length));
  document.querySelector("#reviewed-unmark-message").textContent = t("reviewedItemsConfirmDescription");
  document.querySelector("#cancel-unmark-reviewed").textContent = t("reviewedItemsCancel");
  document.querySelector("#confirm-unmark-reviewed").textContent = t("reviewedItemsUnmarkAction");

  const titleList = document.querySelector("#reviewed-unmark-list");
  titleList.replaceChildren(...selectedItems.slice(0, 5).map((item) => {
    const listItem = document.createElement("li");
    listItem.textContent = item.title;
    return listItem;
  }));
  const hiddenCount = selectedItems.length - 5;
  if (hiddenCount > 0) {
    const moreItem = document.createElement("li");
    moreItem.textContent = t("reviewedItemsMore").replace("{count}", String(hiddenCount));
    titleList.append(moreItem);
  }
  dialog.showModal();
}

function applyReviewedItemsUnmark(ids) {
  const selectedIds = new Set(ids);
  const previousReviewed = progress.reviewed;
  progress.reviewed = previousReviewed.filter((id) => !selectedIds.has(id));
  if (!saveProgress()) {
    progress.reviewed = previousReviewed;
    updateDashboardProgress();
    return;
  }

  reviewedSelectionMode = false;
  selectedReviewedItems.clear();
  renderLessons();
  renderSigns();
  renderProgress();
  renderReviewedItemsDialog();
  showToast(t("reviewedItemsUnmarked"));
}

function closeUnmarkReviewedDialog(shouldUnmark) {
  const dialog = document.querySelector("#unmark-reviewed-dialog");
  if (!dialog.open || dialog.classList.contains("is-closing")) return;
  dialog.returnValue = shouldUnmark ? "confirm" : "cancel";
  const finishClose = (event) => {
    if (event.target !== dialog || event.animationName !== "confirm-dialog-out") return;
    dialog.removeEventListener("animationend", finishClose);
    dialog.classList.remove("is-closing");
    dialog.close(dialog.returnValue);
  };
  dialog.addEventListener("animationend", finishClose);
  dialog.classList.add("is-closing");
}

function toggleReviewedItemSelection(card) {
  if (!reviewedSelectionMode) return;
  const item = bank.find((entry) => entry.id === card.dataset.reviewedItemId);
  if (!item) return;
  if (selectedReviewedItems.has(item.id)) selectedReviewedItems.delete(item.id);
  else selectedReviewedItems.add(item.id);
  const isSelected = selectedReviewedItems.has(item.id);
  card.classList.toggle("is-selected", isSelected);
  card.setAttribute("aria-checked", String(isSelected));
  const selectionMark = card.querySelector(".reviewed-item-selection-mark");
  if (selectionMark) selectionMark.textContent = isSelected ? "✓" : "";
  document.querySelector("#reviewed-selected-count").textContent = t("reviewedItemsSelectedCount")
    .replace("{count}", String(selectedReviewedItems.size));
  card.classList.remove("is-selection-changing");
  void card.offsetWidth;
  card.classList.add("is-selection-changing");
}

function assistantCopy() {
  return assistantTranslations[language];
}

function renderAssistantLabels() {
  const copy = assistantCopy();
  document.querySelector("#assistant-title").textContent = copy.title;
  document.querySelector("#assistant-status").textContent = assistantHealthState === "checking" ? copy.health.checking
    : assistantHealthState === "ready" ? (usesLocalOllama ? copy.health.ready : copy.health.firebaseReady)
      : assistantHealthState === "ollamaUnavailable" ? copy.health.ollamaUnavailable
        : assistantHealthState === "modelMissing" ? copy.health.modelMissing.replace("{model}", assistantModel)
          : assistantHealthState === "firebaseSetupNeeded" ? copy.health.firebaseSetupNeeded
            : assistantHealthState === "firebaseUnavailable" ? copy.health.firebaseUnavailable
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
  document.querySelector("#assistant-disclaimer").textContent = usesLocalOllama
    ? copy.disclaimerLocal : copy.disclaimerFirebase;
  const launcher = document.querySelector("#assistant-launcher");
  launcher.setAttribute("aria-label", assistantOpen ? copy.minimize : copy.launcher);
  launcher.title = assistantOpen ? copy.minimize : t("askRuta");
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

function setAssistantOpen(open, returnFocus = false) {
  const panel = document.querySelector("#assistant-panel");
  const launcher = document.querySelector("#assistant-launcher");
  const closingFullscreen = !open && assistantFullscreen;
  if (closingFullscreen) setAssistantFullscreen(false, false);
  assistantOpen = open;
  launcher.setAttribute("aria-expanded", String(open));
  document.querySelector("#assistant-widget").classList.toggle("is-open", open);
  renderAssistantLabels();
  if (open) {
    panel.hidden = false;
    panel.inert = false;
    panel.classList.remove("is-closing", "is-closing-fullscreen");
    setAssistantPanelOrigin(panel, launcher);
    panel.classList.add("is-opening");
  } else {
    panel.inert = true;
    panel.classList.remove("is-opening");
    setAssistantPanelOrigin(panel, launcher);
    panel.classList.add(closingFullscreen ? "is-closing-fullscreen" : "is-closing");
  }
  if (open) {
    const focusTarget = desktopLayout.matches && !assistantBusy ? "#assistant-input" : "#assistant-close";
    document.querySelector(focusTarget).focus();
    document.querySelector("#assistant-messages").scrollTop = document.querySelector("#assistant-messages").scrollHeight;
    if (assistantHealthState !== "ready" && assistantHealthState !== "checking") checkAssistantAvailability();
  } else if (returnFocus) {
    document.querySelector("#assistant-launcher").focus();
  }
}

function setAssistantPanelOrigin(panel, launcher) {
  const panelBounds = panel.getBoundingClientRect();
  const launcherBounds = launcher.getBoundingClientRect();
  panel.style.setProperty("--assistant-origin-x", `${launcherBounds.left + launcherBounds.width / 2 - panelBounds.left}px`);
  panel.style.setProperty("--assistant-origin-y", `${launcherBounds.top + launcherBounds.height / 2 - panelBounds.top}px`);
}

document.querySelector("#assistant-panel").addEventListener("animationend", (event) => {
  const panel = event.currentTarget;
  if (event.target !== panel) return;
  if (event.animationName === "assistant-panel-expand" && assistantOpen) {
    panel.classList.remove("is-opening");
  } else if (
    ["assistant-panel-collapse", "assistant-fullscreen-collapse"].includes(event.animationName)
    && !assistantOpen
  ) {
    panel.hidden = true;
    panel.classList.remove("is-closing", "is-closing-fullscreen");
  }
});

function setAssistantFullscreen(fullscreen, animate = true) {
  const panel = document.querySelector("#assistant-panel");
  const startBounds = panel.getBoundingClientRect();
  const startRadius = getComputedStyle(panel).borderTopLeftRadius;
  if (assistantFullscreenAnimation) {
    assistantFullscreenAnimation.cancel();
    assistantFullscreenAnimation = null;
  }
  panel.style.removeProperty("transform-origin");
  panel.classList.remove("is-opening");
  assistantFullscreen = fullscreen;
  panel.classList.toggle("is-fullscreen", fullscreen);
  const endBounds = panel.getBoundingClientRect();
  const endRadius = getComputedStyle(panel).borderTopLeftRadius;
  if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && panel.animate) {
    panel.style.transformOrigin = "top left";
    const animation = panel.animate([
      {
        transform: `translate(${startBounds.left - endBounds.left}px, ${startBounds.top - endBounds.top}px) scale(${startBounds.width / endBounds.width}, ${startBounds.height / endBounds.height})`,
        borderRadius: startRadius,
      },
      { transform: "none", borderRadius: endRadius },
    ], {
      duration: 480,
      easing: "cubic-bezier(.2,.8,.2,1)",
      fill: "both",
    });
    assistantFullscreenAnimation = animation;
    animation.onfinish = () => {
      if (assistantFullscreenAnimation !== animation) return;
      animation.cancel();
      assistantFullscreenAnimation = null;
      panel.style.removeProperty("transform-origin");
    };
  }
  document.querySelector(".app-shell").inert = fullscreen;
  if (!document.querySelector("#sidebar").classList.contains("is-open")) document.querySelector(".skip-link").inert = fullscreen;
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

const assistantSearchStopWords = new Set([
  "a", "an", "and", "are", "about", "be", "can", "could", "did", "do", "does", "for",
  "how", "i", "in", "is", "it", "me", "my", "of", "on", "or", "please", "should", "tell",
  "that", "the", "this", "to", "was", "we", "were", "what", "when", "where", "which",
  "why", "with", "would", "you", "your", "ang", "ano", "at", "ba", "bakit", "ikaw",
  "ito", "iyon", "ko", "kumusta", "mga", "mo", "na", "ng", "niya", "para", "paano",
  "po", "sa", "saan", "tungkol",
]);

function assistantSearchTerms(value) {
  const normalized = value.toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const words = normalized.match(/[a-z0-9]+/g) || [];
  return new Set(words.filter((word) => word.length > 2 && !assistantSearchStopWords.has(word)));
}

function firebaseRelevantContent(query) {
  const queryTerms = assistantSearchTerms(query);
  if (!queryTerms.size) return [];

  return bank.map((item) => {
    const titleTerms = assistantSearchTerms(`${item.title} ${item.topic || ""}`);
    const categoryTerms = assistantSearchTerms(item.category);
    const detailTerms = assistantSearchTerms(`${item.english || ""} ${item.filipino || ""} ${item.note || ""}`);
    const score = [...queryTerms].reduce((total, term) => (
      total
      + (titleTerms.has(term) ? 5 : 0)
      + (categoryTerms.has(term) ? 2 : 0)
      + (detailTerms.has(term) ? 1 : 0)
    ), 0);
    return { item, score };
  })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ item }) => ({
      title: item.title,
      topic: item.topic,
      category: item.category,
      english: item.english,
      filipino: item.filipino,
      note: item.note || "",
    }));
}

function firebaseAssistantContext(query) {
  return {
    ...assistantContext(),
    availableRoadSigns: signItems.map((item) => ({
      title: item.title,
      topic: item.topic,
      category: categoryName(item.category),
      reviewed: progress.reviewed.includes(item.id),
    })),
    relevantContent: firebaseRelevantContent(query),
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
    let reply;
    if (usesLocalOllama) {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, context: assistantContext() }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || assistantCopy().failed);
      reply = result.reply;
    } else {
      const { hasFirebaseAIConfiguration } = await import("./firebase-ai-config.js?v=65");
      if (!hasFirebaseAIConfiguration()) throw new Error(assistantCopy().health.firebaseSetupNeeded);
      const { generateFirebaseReply } = await import("./firebase-ai.js?v=65");
      reply = await generateFirebaseReply(messages, firebaseAssistantContext(message));
    }
    if (typeof reply !== "string" || !reply.trim()) throw new Error(assistantCopy().invalidReply);
    assistantConversation.push({ role: "model", text: reply });
    if (assistantConversation.length > assistantConversationLimit) {
      assistantConversation.splice(0, assistantConversation.length - assistantConversationLimit);
    }
    addAssistantMessage("model", reply);
  } catch (error) {
    console.error("RUTA learning assistant request failed:", error);
    assistantConversation.pop();
    const connectionError = error instanceof TypeError
      ? (usesLocalOllama ? assistantCopy().health.serverUnavailable : assistantCopy().health.firebaseUnavailable)
      : error.message || assistantCopy().failed;
    addAssistantMessage("model", connectionError);
  } finally {
    typing.remove();
    setAssistantBusy(false);
    const focus = document.activeElement;
    if (assistantOpen && (focus === document.body || focus.id === "assistant-send")) document.querySelector("#assistant-input").focus();
  }
}

function initializeAssistant() {
  renderAssistantLabels();
  addAssistantMessage("model", assistantCopy().welcome, true);
  checkAssistantAvailability();
}

async function checkAssistantAvailability() {
  if (!usesLocalOllama) {
    try {
      if (!navigator.onLine) {
        assistantHealthState = "firebaseUnavailable";
      } else {
        const { hasFirebaseAIConfiguration } = await import("./firebase-ai-config.js?v=65");
        assistantHealthState = hasFirebaseAIConfiguration() ? "ready" : "firebaseSetupNeeded";
      }
    } catch (error) {
      console.error("RUTA Firebase AI configuration check failed:", error);
      assistantHealthState = "firebaseUnavailable";
    }
    renderAssistantLabels();
    return;
  }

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
    console.error("RUTA local assistant health check failed:", error);
    assistantHealthState = "serverUnavailable";
  }
  renderAssistantLabels();
}

document.querySelector("#assistant-launcher").addEventListener("click", () => {
  setAssistantOpen(!assistantOpen, true);
});
const heroVideo = document.querySelector("#hero-video");
if (heroVideo) {
  const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const updateHeroVideoPlayback = () => {
    if (reducedMotionPreference.matches) {
      heroVideo.pause();
      return;
    }
    heroVideo.play().catch((error) => console.error("RUTA hero video playback failed:", error));
  };
  updateHeroVideoPlayback();
  reducedMotionPreference.addEventListener("change", updateHeroVideoPlayback);
}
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
  if (event.key !== "Escape" || document.querySelector("#detail-dialog").open) return;
  if (!desktopNavigation && isNavigationOpen()) {
    setNavigationOpen(false, true);
  } else if (assistantFullscreen) {
    setAssistantFullscreen(false);
    document.querySelector("#assistant-fullscreen").focus();
  } else if (assistantOpen && document.querySelector("#assistant-widget").contains(document.activeElement)) {
    setAssistantOpen(false, true);
  }
});

document.querySelectorAll(".nav-link[data-view]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault();
  setView("home");
});

document.querySelector("#page-content").addEventListener("click", (event) => {
  const button = event.target.closest("[data-action='view']");
  if (!button) return;
  if (button.dataset.target === "learn" && button.dataset.category) {
    currentCategory = button.dataset.category;
    document.querySelector("#learn-category").value = currentCategory;
    document.querySelector("#learn-search").value = "";
    renderTopicFilters();
    renderLessons();
  }
  setView(button.dataset.target);
});

document.querySelector("#continue-learning").addEventListener("click", () => {
  if (!bank.some((item) => progress.reviewed.includes(item.id))) {
    currentCategory = "all";
    document.querySelector("#learn-search").value = "";
    renderTopicFilters();
    renderLessons();
    setView("learn");
    return;
  }
  const next = nextLearningCard();
  if (!next) {
    setView("progress");
    return;
  }
  const isSign = next.category === "Road signs";
  if (isSign) {
    currentSignCategory = "all";
    document.querySelector("#sign-search").value = "";
    renderSignCategoryFilters();
    renderSigns();
  } else {
    currentCategory = "all";
    document.querySelector("#learn-category").value = "all";
    document.querySelector("#learn-search").value = "";
    renderTopicFilters();
    renderLessons();
  }
  setView(isSign ? "signs" : "learn");
  openDetail(next, document.querySelector(`[data-item-id="${CSS.escape(next.id)}"]`));
});

document.querySelector("#topic-shortcuts").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  currentCategory = button.dataset.category;
  document.querySelector("#learn-category").value = currentCategory;
  renderTopicFilters();
  renderLessons(true);
  document.querySelector('#topic-shortcuts [aria-pressed="true"]').focus();
});

document.querySelector("#learn-category").addEventListener("change", (event) => {
  currentCategory = event.target.value;
  renderTopicFilters();
  renderLessons(true);
});
document.querySelector("#practice-category").addEventListener("change", (event) => {
  practiceCategory = event.target.value;
  renderPracticeCategories();
  practiceState = createPracticeState();
  renderPractice("topic");
});
const practiceTopicPicker = document.querySelector("#practice-topic-picker");
const practiceTopicToggle = document.querySelector("#practice-category-toggle");
const practiceTopicMenu = document.querySelector("#practice-category-menu");
practiceTopicToggle.addEventListener("click", () => {
  if (practiceTopicMenu.hidden) openPracticeCategoryMenu();
  else closePracticeCategoryMenu();
});
practiceTopicToggle.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  openPracticeCategoryMenu();
  if (event.key === "ArrowUp") movePracticeCategoryFocus(-1);
});
practiceTopicMenu.addEventListener("click", (event) => {
  const option = event.target.closest("[data-practice-category]");
  if (option) selectPracticeCategory(option);
});
practiceTopicMenu.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    closePracticeCategoryMenu(true);
  } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    movePracticeCategoryFocus(event.key === "ArrowDown" ? 1 : -1);
  } else if (event.key === "Home" || event.key === "End") {
    event.preventDefault();
    const options = practiceTopicMenu.querySelectorAll("[role='option']");
    options[event.key === "Home" ? 0 : options.length - 1]?.focus();
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    const option = document.activeElement.closest("[data-practice-category]");
    if (option) selectPracticeCategory(option);
  }
});
practiceTopicPicker.addEventListener("focusout", (event) => {
  if (!practiceTopicMenu.contains(event.relatedTarget)) closePracticeCategoryMenu();
});
document.addEventListener("pointerdown", (event) => {
  if (!practiceTopicPicker.contains(event.target)) closePracticeCategoryMenu();
});
document.querySelector("#practice-card").addEventListener("animationend", (event) => {
  event.target.classList.remove("is-practice-staggered-item", "is-practice-slide-item", "is-practice-answer-reveal");
});
document.querySelector("#learn-search").addEventListener("input", renderLessons);
document.querySelector("#sign-search").addEventListener("input", renderSigns);
document.querySelector("#reset-lesson-filters").addEventListener("click", () => {
  currentCategory = "all";
  document.querySelector("#learn-category").value = "all";
  document.querySelector("#learn-search").value = "";
  renderTopicFilters();
  renderLessons(true);
  document.querySelector("#learn-search").focus();
});
document.querySelector("#reset-sign-filters").addEventListener("click", () => {
  currentSignCategory = "all";
  document.querySelector("#sign-search").value = "";
  renderSignCategoryFilters();
  renderSigns();
  document.querySelector("#sign-search").focus();
});
document.querySelector("#sign-categories").addEventListener("click", (event) => {
  const button = event.target.closest("[data-sign-category]");
  if (!button) return;
  currentSignCategory = button.dataset.signCategory;
  renderSignCategoryFilters();
  renderSigns();
  document.querySelector('#sign-categories [aria-pressed="true"]').focus();
});

document.querySelector("#lesson-grid").addEventListener("click", (event) => {
  const card = event.target.closest("[data-item-id]");
  if (card) openDetail(bank.find((item) => item.id === card.dataset.itemId), card);
});
const clearLessonFilterRevealDelay = (event) => {
  const card = event.target.closest(".lesson-card.is-filter-reveal-pending");
  if (event.target !== card || event.propertyName !== "opacity") return;
  card.classList.remove("is-filter-reveal-pending");
  card.style.removeProperty("--filter-reveal-delay");
};
document.querySelector("#lesson-grid").addEventListener("transitionend", clearLessonFilterRevealDelay);
document.querySelector("#lesson-grid").addEventListener("transitioncancel", clearLessonFilterRevealDelay);
document.querySelector("#sign-grid").addEventListener("click", (event) => {
  const card = event.target.closest("[data-item-id]");
  if (card) openDetail(bank.find((item) => item.id === card.dataset.itemId), card);
});
const clearSignScrollRevealDelay = (event) => {
  const card = event.target.closest(".sign-card");
  if (event.target !== card || event.propertyName !== "opacity") return;
  card.style.removeProperty("--sign-scroll-reveal-delay");
};
document.querySelector("#sign-grid").addEventListener("transitionend", clearSignScrollRevealDelay);
document.querySelector("#sign-grid").addEventListener("transitioncancel", clearSignScrollRevealDelay);
const reviewedItemsDialog = document.querySelector("#reviewed-items-dialog");
const reviewedItemsList = document.querySelector("#reviewed-items-list");
const clearReviewedScrollRevealDelay = (event) => {
  const card = event.target.closest(".reviewed-item-card");
  if (event.target !== card || event.propertyName !== "opacity") return;
  card.style.removeProperty("--reviewed-scroll-reveal-delay");
};
reviewedItemsList.addEventListener("transitionend", clearReviewedScrollRevealDelay);
reviewedItemsList.addEventListener("transitioncancel", clearReviewedScrollRevealDelay);
reviewedItemsList.addEventListener("animationend", (event) => {
  if (event.target.matches(".reviewed-item-card") && event.animationName === "reviewed-item-selection-pulse") {
    event.target.classList.remove("is-selection-changing");
  }
});
document.querySelector("#dialog-close").addEventListener("click", closeDetail);
document.querySelector("#reviewed-items-close").addEventListener("click", () => reviewedItemsDialog.close());
reviewedItemsDialog.addEventListener("scroll", () => {
  const currentScrollTop = reviewedItemsDialog.scrollTop;
  if (currentScrollTop !== lastReviewedItemsScrollTop) {
    reviewedItemsScrollDirection = currentScrollTop < lastReviewedItemsScrollTop ? "up" : "down";
    lastReviewedItemsScrollTop = currentScrollTop;
  }
}, { passive: true });
reviewedItemsDialog.addEventListener("close", () => {
  reviewedItemsRevealObserver?.disconnect();
  reviewedItemsDialog.classList.remove("is-revealing");
  reviewedSelectionMode = false;
  selectedReviewedItems.clear();
  (document.querySelector("#open-reviewed-items") || reviewedItemsTrigger)?.focus();
  reviewedItemsTrigger = null;
});
const unmarkReviewedDialog = document.querySelector("#unmark-reviewed-dialog");
unmarkReviewedDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeUnmarkReviewedDialog(false);
});
document.querySelector("#cancel-unmark-reviewed").addEventListener("click", () => closeUnmarkReviewedDialog(false));
document.querySelector("#confirm-unmark-reviewed").addEventListener("click", () => closeUnmarkReviewedDialog(true));
unmarkReviewedDialog.addEventListener("close", () => {
  if (unmarkReviewedDialog.returnValue === "confirm") {
    applyReviewedItemsUnmark(pendingReviewedUnmarkIds);
  }
  pendingReviewedUnmarkIds = [];
});
const detailDialog = document.querySelector("#detail-dialog");
const detailContent = document.querySelector("#detail-content");
detailDialog.addEventListener("keydown", (event) => {
  if (!detailDialog.open || !currentDetail || detailDialog.classList.contains("is-closing")
    || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  const button = detailDialog.querySelector(event.key === "ArrowRight" ? "#detail-next" : "#detail-previous");
  if (!button) return;
  event.preventDefault();
  button.click();
});
detailDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeDetail();
});
detailDialog.addEventListener("animationend", (event) => {
  if (event.target === detailContent && event.animationName.startsWith("detail-content-slide-")) {
    detailContent.classList.remove("is-slide-next", "is-slide-previous");
  } else if (event.target === detailDialog && event.animationName === "detail-dialog-pop-out" && detailDialog.open) {
    detailDialog.close();
  }
});
detailDialog.addEventListener("click", (event) => {
  if (event.target !== event.currentTarget) return;
  const bounds = event.currentTarget.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDetail();
});
detailDialog.addEventListener("close", (event) => {
  event.currentTarget.classList.remove("is-lesson-detail", "is-session-summary", "is-closing");
  const itemId = detailTrigger?.dataset.itemId;
  if (currentDetail?.category === "Road signs") renderSigns();
  else if (currentDetail) renderLessons();
  if (itemId) document.querySelector(`[data-item-id="${CSS.escape(itemId)}"]`)?.focus();
  else detailTrigger?.focus();
  currentDetail = null;
  detailTrigger = null;
});
document.querySelector("#activity-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-session-index]");
  if (!button) return;
  const session = progress.sessions[Number(button.dataset.sessionIndex)];
  if (session) openSessionSummary(session);
});
document.querySelector("#progress-overview").addEventListener("click", (event) => {
  const trigger = event.target.closest("#open-reviewed-items");
  if (trigger) openReviewedItemsDialog(trigger);
});
document.querySelector("#reviewed-type-filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-reviewed-filter]");
  if (!button) return;
  reviewedItemsFilter = button.dataset.reviewedFilter;
  renderReviewedItemsDialog();
  document.querySelector(`#reviewed-type-filters [data-reviewed-filter="${reviewedItemsFilter}"]`)?.focus();
});
document.querySelector("#reviewed-selection-toggle").addEventListener("click", () => {
  if (reviewedSelectionMode && selectedReviewedItems.size) {
    unmarkSelectedReviewedItems();
    return;
  }
  reviewedSelectionMode = !reviewedSelectionMode;
  if (!reviewedSelectionMode) selectedReviewedItems.clear();
  renderReviewedItemsDialog();
});
document.querySelector("#reviewed-items-list").addEventListener("click", (event) => {
  const card = event.target.closest("[data-reviewed-item-id]");
  if (card) toggleReviewedItemSelection(card);
});
document.querySelector("#reviewed-items-list").addEventListener("keydown", (event) => {
  const card = event.target.closest("[data-reviewed-item-id]");
  if (!card || (event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  toggleReviewedItemSelection(card);
});

document.querySelector("#language-switch").addEventListener("click", () => {
  language = language === "en" ? "tl" : "en";
  savePreference(languageStorageKey, language);
  applyTranslations();
});

document.querySelector("#theme-switch").addEventListener("click", () => {
  darkMode = !darkMode;
  if (
    typeof document.startViewTransition === "function"
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.startViewTransition(applyTheme);
  } else {
    applyTheme();
  }
  savePreference(themeStorageKey, darkMode ? "dark" : "light");
});

document.querySelectorAll("[data-navigation-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const open = !isNavigationOpen();
    if (desktopNavigation) {
      desktopExpanded = open;
      savePreference(navigationStorageKey, open ? "expanded" : "collapsed");
    }
    setNavigationOpen(open, true);
  });
});
desktopLayout.addEventListener("change", (event) => {
  const wasInSidebar = document.querySelector("#sidebar").contains(document.activeElement);
  desktopNavigation = event.matches;
  setNavigationOpen(desktopNavigation && desktopExpanded, wasInSidebar);
});
document.querySelector("#sidebar-scrim").addEventListener("click", () => {
  setNavigationOpen(false, true);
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
  const saved = saveProgress();
  renderLessons();
  renderSigns();
  renderProgress();
  if (saved) showToast(t("resetToast"));
});

function updateOfflineStatus() {
  const offlineLabel = document.querySelector("#offline-label");
  const ready = Boolean(navigator.serviceWorker?.controller);
  offlineLabel.textContent = t(ready ? "offlineReady" : offlineState);
  offlineLabel.closest(".offline-card").classList.toggle("is-ready", ready);
  document.querySelector("#connection-label").textContent = t(navigator.onLine ? "connected" : "disconnected");
  offlineLabel.closest(".offline-card").dataset.tooltip = `${offlineLabel.textContent} · ${document.querySelector("#connection-label").textContent}`;
}

function initializeOffline() {
  window.addEventListener("online", () => {
    updateOfflineStatus();
    checkAssistantAvailability();
  });
  window.addEventListener("offline", updateOfflineStatus);
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    const wasControlled = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      updateOfflineStatus();
      if (wasControlled) location.reload();
    });
    navigator.serviceWorker.register("./service-worker.js", { updateViaCache: "none" })
      .then((registration) => {
        registration.installing?.addEventListener("statechange", (event) => {
          if (event.target.state === "redundant" && !navigator.serviceWorker.controller) {
            offlineState = "offlineUnavailable";
            updateOfflineStatus();
          }
        });
      })
      .catch(() => {
        offlineState = "offlineUnavailable";
        updateOfflineStatus();
      });
    return;
  }
  offlineState = "offlineUnavailable";
  updateOfflineStatus();
}

function initialize() {
  setNavigationOpen(desktopNavigation && desktopExpanded);
  applyTranslations();
  initializeAssistant();
  initializeOffline();
  if (!bank.length) {
    document.querySelector("#home-title").textContent = t("bankError");
    console.error("RUTA question bank is missing or empty.");
  }
}

darkMode = readThemePreference();
initialize();

/* =====================================
   LINGUA - STUDENT ONLINE PLACEMENT
===================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "onlinePlacementAttempts";

  const $ = (id) => document.getElementById(id);

  const questions = [
    // Vocabulary
    {
      category: "واژگان",
      question: "I usually _____ breakfast at 8 a.m.",
      options: ["have", "do", "make", "take"],
      answer: 0,
    },
    {
      category: "واژگان",
      question: "The opposite of 'expensive' is _____.",
      options: ["cheap", "large", "modern", "difficult"],
      answer: 0,
    },
    {
      category: "واژگان",
      question: "She is very _____; she always tells the truth.",
      options: ["honest", "lazy", "nervous", "careless"],
      answer: 0,
    },
    {
      category: "واژگان",
      question: "A person who designs buildings is an _____.",
      options: ["architect", "accountant", "engineer", "artist"],
      answer: 0,
    },
    {
      category: "واژگان",
      question: "The word 'purchase' means _____.",
      options: ["buy", "sell", "borrow", "repair"],
      answer: 0,
    },

    // Grammar
    {
      category: "گرامر",
      question: "She _____ to school every day.",
      options: ["go", "goes", "going", "gone"],
      answer: 1,
    },
    {
      category: "گرامر",
      question: "They _____ watching TV right now.",
      options: ["is", "am", "are", "be"],
      answer: 2,
    },
    {
      category: "گرامر",
      question: "I _____ my homework yesterday.",
      options: ["finish", "finished", "have finished", "finishing"],
      answer: 1,
    },
    {
      category: "گرامر",
      question: "If it rains, we _____ at home.",
      options: ["stay", "stayed", "will stay", "staying"],
      answer: 2,
    },
    {
      category: "گرامر",
      question: "She has lived here _____ 2020.",
      options: ["for", "since", "during", "from"],
      answer: 1,
    },
    {
      category: "گرامر",
      question: "This book is _____ than that one.",
      options: [
        "interesting",
        "more interesting",
        "most interesting",
        "the interesting",
      ],
      answer: 1,
    },
    {
      category: "گرامر",
      question: "The letter _____ yesterday.",
      options: ["sent", "was sent", "is sending", "has send"],
      answer: 1,
    },

    // Reading
    {
      category: "درک مطلب",
      passage:
        "Tom works in a small company. He usually starts work at nine and finishes at five. He enjoys his job because he works with friendly people.",
      question: "Where does Tom work?",
      options: [
        "At a school",
        "In a small company",
        "At a hospital",
        "In a restaurant",
      ],
      answer: 1,
    },
    {
      category: "درک مطلب",
      passage:
        "Tom works in a small company. He usually starts work at nine and finishes at five. He enjoys his job because he works with friendly people.",
      question: "When does he finish work?",
      options: ["At three", "At four", "At five", "At six"],
      answer: 2,
    },
    {
      category: "درک مطلب",
      passage:
        "Tom works in a small company. He usually starts work at nine and finishes at five. He enjoys his job because he works with friendly people.",
      question: "Why does Tom enjoy his job?",
      options: [
        "Because it is easy",
        "Because he earns a lot",
        "Because he works with friendly people",
        "Because he works from home",
      ],
      answer: 2,
    },
    {
      category: "درک مطلب",
      passage:
        "Emma decided to learn a new language because she wanted to study abroad. She practiced every evening and joined an online conversation group. After a year, she felt more confident speaking with others.",
      question: "Why did Emma learn a new language?",
      options: [
        "To get a new job",
        "To study abroad",
        "To travel with friends",
        "To teach children",
      ],
      answer: 1,
    },
    {
      category: "درک مطلب",
      passage:
        "Emma decided to learn a new language because she wanted to study abroad. She practiced every evening and joined an online conversation group. After a year, she felt more confident speaking with others.",
      question: "How did Emma practice speaking?",
      options: [
        "By watching movies",
        "By reading books",
        "By joining an online conversation group",
        "By writing essays",
      ],
      answer: 2,
    },
    {
      category: "درک مطلب",
      passage:
        "Emma decided to learn a new language because she wanted to study abroad. She practiced every evening and joined an online conversation group. After a year, she felt more confident speaking with others.",
      question: "How did she feel after a year?",
      options: ["More confident", "More worried", "Less interested", "Tired"],
      answer: 0,
    },

    // Language Use
    {
      category: "کاربرد زبان",
      question:
        "Choose the correct response: 'Would you mind opening the window?'",
      options: [
        "Not at all.",
        "Yes, I open.",
        "I don't mind to.",
        "No, I wouldn't.",
      ],
      answer: 0,
    },
    {
      category: "کاربرد زبان",
      question: "Which sentence is the most polite?",
      options: [
        "Give me your pen.",
        "I want your pen.",
        "Could I borrow your pen, please?",
        "You must give me your pen.",
      ],
      answer: 2,
    },
    {
      category: "کاربرد زبان",
      question:
        "Choose the best completion: 'I'm looking forward to _____ you.'",
      options: ["see", "seeing", "saw", "seen"],
      answer: 1,
    },
  ];

  let attempts = [];
  let student = null;

  function readStorage() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error("Could not read placement attempts:", error);
      return [];
    }
  }

  function saveStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
      return true;
    } catch (error) {
      console.error("Could not save placement attempts:", error);
      return false;
    }
  }

  function getCurrentStudent() {
    let currentUser;

    try {
      currentUser = JSON.parse(localStorage.getItem("currentUser"));
    } catch {
      return null;
    }

    if (
      !currentUser ||
      currentUser.role !== "student" ||
      !currentUser.studentId ||
      !currentUser.fileNumber
    ) {
      return null;
    }

    let students;

    try {
      students = JSON.parse(localStorage.getItem("students"));
    } catch {
      return null;
    }

    if (!Array.isArray(students)) return null;

    return (
      students.find(
        (item) =>
          String(item.id) === String(currentUser.studentId) &&
          String(item.fileNumber) === String(currentUser.fileNumber),
      ) || null
    );
  }

  function getMyAttempt() {
    if (!student) return null;

    return (
      attempts
        .filter(
          (item) =>
            String(item.studentId) === String(student.id) &&
            String(item.fileNumber) === String(student.fileNumber),
        )
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] ||
      null
    );
  }

  // نمایش وضعیت آزمون روی کارت داشبورد
  function updateDashboardStatus(attempt) {
    const dashboardStatus = $("dashboardPlacementStatus");
    const dashboardButton = $("dashboardPlacementBtn");

    if (!dashboardStatus || !dashboardButton) return;

    if (!attempt) {
      dashboardStatus.textContent = "وضعیت: شرکت نکرده‌اید";
      dashboardButton.textContent = "شروع آزمون تعیین سطح";
      dashboardButton.hidden = false;
      return;
    }

    if (attempt.status === "در انتظار بررسی") {
      dashboardStatus.textContent = "وضعیت: در انتظار بررسی مدیر آموزشی";
      dashboardButton.textContent = "مشاهده وضعیت آزمون";
      dashboardButton.hidden = false;
      return;
    }

    if (attempt.status === "تأییدشده") {
      dashboardStatus.textContent = `وضعیت: تعیین سطح انجام شد | سطح: ${attempt.finalLevel || "ثبت نشده"}`;
      dashboardButton.textContent = "مشاهده نتیجه آزمون";
      dashboardButton.hidden = false;
      return;
    }

    if (attempt.status === "نیازمند آزمون مجدد") {
      dashboardStatus.textContent = "وضعیت: نیازمند آزمون مجدد";
      dashboardButton.textContent = "شرکت مجدد در آزمون";
      dashboardButton.hidden = false;
    }
  }

  // رفتن از داشبورد به بخش آزمون

  function openPlacementSection() {
    const placementSection = $("placement");

    if (!placementSection) {
      console.error("Placement section not found!");
      return;
    }

    // استفاده از سیستم اصلی ناوبری پنل
    if (typeof window.showStudentSection === "function") {
      window.showStudentSection("placement");
    } else {
      console.error("Student navigation is not initialized.");
      return;
    }

    history.replaceState(null, "", "#placement");

    const attempt = getMyAttempt();

    if (!attempt || attempt.status === "نیازمند آزمون مجدد") {
      startTest();
    } else {
      showStatus();
    }

    placementSection.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function renderQuestions() {
    const container = $("placementQuestions");

    if (!container) return;

    container.innerHTML = "";

    let currentCategory = "";

    questions.forEach((question, index) => {
      if (question.category !== currentCategory) {
        currentCategory = question.category;

        const heading = document.createElement("h3");
        heading.textContent = currentCategory;
        container.appendChild(heading);
      }

      if (question.passage) {
        const passage = document.createElement("p");
        passage.className = "placement-passage";
        passage.textContent = question.passage;
        container.appendChild(passage);
      }

      const card = document.createElement("div");
      card.className = "placement-question";

      const title = document.createElement("p");
      title.textContent = `${index + 1}. ${question.question}`;
      card.appendChild(title);

      question.options.forEach((option, optionIndex) => {
        const label = document.createElement("label");
        label.className = "placement-option";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = `placement-question-${index}`;
        radio.value = optionIndex;

        const text = document.createElement("span");
        text.textContent = option;

        label.append(radio, text);
        card.appendChild(label);
      });

      container.appendChild(card);
    });
  }

  function showStatus() {
    const status = $("studentPlacementStatus");
    const description = $("studentPlacementDescription");
    const startButton = $("startPlacementBtn");
    const test = $("studentPlacementTest");
    const result = $("studentPlacementResult");
    const resultText = $("studentPlacementResultText");

    const attempt = getMyAttempt();

    updateDashboardStatus(attempt);

    if (!status || !startButton || !test || !result) return;

    test.hidden = true;
    result.hidden = true;

    if (!attempt) {
      status.textContent = "شرکت نکرده‌اید";
      startButton.hidden = false;
      startButton.disabled = false;

      if (description) {
        description.textContent =
          "آزمون شامل سؤالات واژگان، گرامر و درک مطلب است. پس از ارسال پاسخ‌ها، نتیجه برای بررسی مدیر آموزشی ثبت می‌شود.";
      }
      return;
    }

    if (attempt.status === "در انتظار بررسی") {
      status.textContent = "در انتظار بررسی مدیر آموزشی";
      startButton.hidden = true;

      if (description) {
        description.textContent =
          "پاسخ‌های شما ثبت شده‌اند و نتیجه پس از بررسی مدیر آموزشی اعلام می‌شود.";
      }
      return;
    }

    if (attempt.status === "تأییدشده") {
      status.textContent = "تعیین سطح انجام شد";
      startButton.hidden = true;
      result.hidden = false;

      if (resultText) {
        resultText.textContent = `سطح نهایی شما: ${attempt.finalLevel || "ثبت نشده"}`;
      }

      if (description) {
        description.textContent = "آزمون شما بررسی و سطح نهایی ثبت شده است.";
      }
      return;
    }

    if (attempt.status === "نیازمند آزمون مجدد") {
      status.textContent = "نیازمند آزمون مجدد";
      startButton.hidden = false;
      startButton.disabled = false;

      if (description) {
        description.textContent =
          "مدیر آموزشی درخواست شرکت مجدد در آزمون را ثبت کرده است.";
      }
    }
  }

  function startTest() {
    const test = $("studentPlacementTest");
    const startButton = $("startPlacementBtn");

    if (!test) return;

    renderQuestions();
    test.hidden = false;

    if (startButton) {
      startButton.hidden = true;
    }

    test.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function submitTest() {
    if (!student) return;

    const answers = [];

    for (let index = 0; index < questions.length; index++) {
      const selected = document.querySelector(
        `input[name="placement-question-${index}"]:checked`,
      );

      if (!selected) {
        alert(`لطفاً به سؤال ${index + 1} پاسخ دهید.`);
        return;
      }

      answers.push(Number(selected.value));
    }

    const score = answers.reduce(
      (total, answer, index) =>
        total + (answer === questions[index].answer ? 1 : 0),
      0,
    );

    // اطلاعات کامل پاسخ‌ها برای بررسی مدیر آموزشی
    const questionReview = questions.map((question, index) => ({
      number: index + 1,
      category: question.category,
      passage: question.passage || "",
      question: question.question,
      options: [...question.options],
      selectedAnswer: answers[index],
      selectedOption: question.options[answers[index]],
      correctAnswer: question.answer,
      correctOption: question.options[question.answer],
      isCorrect: answers[index] === question.answer,
    }));

    const attempt = {
      id: `placement-${student.id}-${Date.now()}`,
      studentId: student.id,
      fileNumber: student.fileNumber,
      studentName:
        `${student.firstName || ""} ${student.lastName || ""}`.trim(),

      answers,
      questionReview,

      score,
      totalQuestions: questions.length,
      percentage: Math.round((score / questions.length) * 100),
      status: "در انتظار بررسی",
      createdAt: new Date().toISOString(),
    };

    const previousAttempts = attempts;

    attempts = [
      ...attempts.filter(
        (item) =>
          !(
            String(item.studentId) === String(student.id) &&
            String(item.fileNumber) === String(student.fileNumber)
          ),
      ),
      attempt,
    ];

    if (!saveStorage()) {
      attempts = previousAttempts;
      alert("ذخیره پاسخ‌ها انجام نشد. لطفاً دوباره تلاش کنید.");
      return;
    }

    alert("پاسخ‌های شما با موفقیت ثبت شد.");

    showStatus();
  }
  function init() {
    attempts = readStorage();

    // اتصال دکمه‌ها قبل از بررسی اطلاعات زبان‌آموز
    $("dashboardPlacementBtn")?.addEventListener("click", openPlacementSection);

    $("startPlacementBtn")?.addEventListener("click", startTest);

    $("submitPlacementBtn")?.addEventListener("click", submitTest);

    student = getCurrentStudent();

    if (!student) {
      console.error("Current student not found for online placement.");
      return;
    }

    showStatus();
  }

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      attempts = readStorage();
      showStatus();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

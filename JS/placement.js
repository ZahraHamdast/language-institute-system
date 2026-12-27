/* =====================================
   LINGUA - PLACEMENT
===================================== */

// -------------------------------------
// 1. DOM Elements
// -------------------------------------

const studentSelect = document.getElementById("placementStudent");
const placementForm = document.getElementById("placementForm");
const placementTable = document.getElementById("placementTable");

const requestForm = document.getElementById("requestForm");
const requestStudent = document.getElementById("requestStudent");
const requestsTable = document.getElementById("requestsTable");

const requestSection = document.getElementById("requestSection");
const examSection = document.getElementById("examSection");

const onlineAttemptsSection = document.getElementById("onlineAttemptsSection");
const onlineAttemptsTable = document.getElementById("onlineAttemptsTable");

const waitingCount = document.getElementById("waitingCount");
const examCount = document.getElementById("examCount");
const levelCount = document.getElementById("levelCount");

// -------------------------------------
// 2. Current User And Permissions
// -------------------------------------

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("currentUser")) || {};
  } catch (error) {
    return {};
  }
}

const currentUser = getCurrentUser();
const role = currentUser.role;

const canManagePlacement = ["manager", "academic"].includes(role);
const canRequestPlacement = role === "reception";

if (requestSection) {
  requestSection.style.display = canRequestPlacement ? "" : "none";
}

if (examSection) {
  examSection.style.display = canManagePlacement ? "" : "none";
}

if (onlineAttemptsSection) {
  onlineAttemptsSection.style.display = canManagePlacement ? "" : "none";
}

// -------------------------------------
// 3. Storage Helpers
// -------------------------------------

function getStorageData(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error(`Error loading ${key}:`, error);
    return [];
  }
}

let students = getStorageData("students");
let placements = getStorageData("placements");
let placementRequests = getStorageData("placementRequests");
let onlineAttempts = getStorageData("onlinePlacementAttempts");

function saveData() {
  try {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("placements", JSON.stringify(placements));
    localStorage.setItem(
      "placementRequests",
      JSON.stringify(placementRequests),
    );
    return true;
  } catch (error) {
    console.error("Error saving placement data:", error);
    alert("ذخیره اطلاعات با مشکل مواجه شد.");
    return false;
  }
}

function saveOnlineAttempts() {
  try {
    localStorage.setItem(
      "onlinePlacementAttempts",
      JSON.stringify(onlineAttempts),
    );
    return true;
  } catch (error) {
    console.error("Error saving online attempts:", error);
    alert("ذخیره آزمون آنلاین با مشکل مواجه شد.");
    return false;
  }
}

// -------------------------------------
// 4. Helpers
// -------------------------------------

function getStudentName(student) {
  return (
    `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
    student.name ||
    "بدون نام"
  );
}

function getStudentByFileNumber(fileNumber) {
  return students.find(
    (student) => String(student.fileNumber) === String(fileNumber),
  );
}

function refreshStorageData() {
  students = getStorageData("students");
  placements = getStorageData("placements");
  placementRequests = getStorageData("placementRequests");
  onlineAttempts = getStorageData("onlinePlacementAttempts");
}

function createCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = value ?? "-";
  row.appendChild(cell);
  return cell;
}

function formatDate(date) {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("fa-IR");
}

// -------------------------------------
// 5. Load Students
// -------------------------------------

function fillStudentSelect(selectElement) {
  if (!selectElement) return;

  const previousValue = selectElement.value;

  selectElement.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "انتخاب کنید";
  selectElement.appendChild(defaultOption);

  students.forEach((student) => {
    const option = document.createElement("option");

    option.value = student.fileNumber;
    option.textContent = `${getStudentName(student)} - پرونده ${student.fileNumber}`;

    selectElement.appendChild(option);
  });

  if (
    previousValue &&
    [...selectElement.options].some((option) => option.value === previousValue)
  ) {
    selectElement.value = previousValue;
  }
}

function loadStudents() {
  refreshStorageData();

  fillStudentSelect(studentSelect);
  fillStudentSelect(requestStudent);
}

// -------------------------------------
// 6. Render Statistics
// -------------------------------------

function renderStatistics() {
  refreshStorageData();

  const waiting = placementRequests.filter(
    (request) => request.status === "در انتظار تعیین سطح",
  ).length;

  const placed = students.filter(
    (student) =>
      student.level &&
      student.level !== "تعیین‌نشده" &&
      student.status === "تعیین سطح شده",
  ).length;

  if (waitingCount) {
    waitingCount.textContent = waiting.toLocaleString("fa-IR");
  }

  if (examCount) {
    examCount.textContent = placements.length.toLocaleString("fa-IR");
  }

  if (levelCount) {
    levelCount.textContent = placed.toLocaleString("fa-IR");
  }
}

// -------------------------------------
// 7. Render Placement Requests
// -------------------------------------

function renderRequests() {
  if (!requestsTable) return;

  refreshStorageData();
  requestsTable.innerHTML = "";

  const sortedRequests = [...placementRequests].sort((a, b) =>
    String(b.createdAt || "").localeCompare(String(a.createdAt || "")),
  );

  if (sortedRequests.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 6;
    cell.textContent = "هنوز درخواستی ثبت نشده است.";
    row.appendChild(cell);
    requestsTable.appendChild(row);
    return;
  }

  sortedRequests.forEach((request) => {
    const row = document.createElement("tr");

    const values = [
      request.studentName,
      request.fileNumber,
      request.date,
      request.type,
      request.notes || "-",
      request.status,
    ];

    values.forEach((value) => createCell(row, value));

    requestsTable.appendChild(row);
  });
}

// -------------------------------------
// 8. Render Placement History
// -------------------------------------

function renderPlacements() {
  if (!placementTable) return;

  refreshStorageData();
  placementTable.innerHTML = "";

  const sortedPlacements = [...placements].sort((a, b) =>
    String(b.createdAt || b.date || "").localeCompare(
      String(a.createdAt || a.date || ""),
    ),
  );

  if (sortedPlacements.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 6;
    cell.textContent = "هنوز نتیجه آزمونی ثبت نشده است.";
    row.appendChild(cell);
    placementTable.appendChild(row);
  } else {
    sortedPlacements.forEach((placement) => {
      const row = document.createElement("tr");

      const values = [
        placement.studentName,
        placement.date,
        placement.type,
        placement.score,
        placement.level,
        placement.examiner,
      ];

      values.forEach((value) => createCell(row, value));

      placementTable.appendChild(row);
    });
  }

  renderStatistics();
}

// -------------------------------------
// 9. Submit Placement Request
// -------------------------------------

if (requestForm) {
  requestForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!canRequestPlacement) {
      alert("شما اجازه ثبت درخواست تعیین سطح را ندارید.");
      return;
    }

    refreshStorageData();

    const fileNumber = String(requestStudent.value || "");
    const student = getStudentByFileNumber(fileNumber);

    if (!student) {
      alert("لطفاً یک زبان‌آموز معتبر انتخاب کنید.");
      return;
    }

    const hasPendingRequest = placementRequests.some(
      (request) =>
        String(request.fileNumber) === String(student.fileNumber) &&
        request.status === "در انتظار تعیین سطح",
    );

    if (hasPendingRequest) {
      alert("برای این زبان‌آموز قبلاً درخواست تعیین سطح ثبت شده است.");
      return;
    }

    const request = {
      id: crypto.randomUUID ? crypto.randomUUID() : `request-${Date.now()}`,

      fileNumber: student.fileNumber,
      studentName: getStudentName(student),

      date: document.getElementById("requestDate").value,
      type: document.getElementById("requestType").value,
      notes: document.getElementById("requestNotes").value.trim(),

      status: "در انتظار تعیین سطح",

      createdAt: new Date().toISOString(),
      createdBy: currentUser.username || "reception",
    };

    if (!request.date || !request.type) {
      alert("لطفاً اطلاعات الزامی درخواست را وارد کنید.");
      return;
    }

    placementRequests.push(request);

    if (!saveData()) {
      placementRequests.pop();
      return;
    }

    requestForm.reset();

    renderRequests();
    renderStatistics();

    alert("درخواست تعیین سطح با موفقیت ثبت شد.");
  });
}

// -------------------------------------
// 10. Validate Exam Result
// -------------------------------------

function validatePlacement(placement) {
  if (!placement.fileNumber) {
    alert("لطفاً یک زبان‌آموز انتخاب کنید.");
    return false;
  }

  if (
    !placement.date ||
    !placement.type ||
    !placement.level ||
    !placement.examiner
  ) {
    alert("لطفاً تمام اطلاعات الزامی را وارد کنید.");
    return false;
  }

  if (
    !Number.isFinite(placement.score) ||
    placement.score < 0 ||
    placement.score > 100
  ) {
    alert("نمره باید عددی بین صفر تا صد باشد.");
    return false;
  }

  if (!getStudentByFileNumber(placement.fileNumber)) {
    alert("زبان‌آموز انتخاب‌شده در سیستم وجود ندارد.");
    return false;
  }

  return true;
}

// -------------------------------------
// 11. Submit Manual Exam Result
// -------------------------------------

if (placementForm) {
  placementForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!canManagePlacement) {
      alert("شما اجازه ثبت نتیجه تعیین سطح را ندارید.");
      return;
    }

    refreshStorageData();

    const fileNumber = String(studentSelect.value || "");
    const student = getStudentByFileNumber(fileNumber);

    if (!student) {
      alert("لطفاً یک زبان‌آموز معتبر انتخاب کنید.");
      return;
    }

    const placement = {
      id: Date.now(),
      fileNumber: student.fileNumber,
      studentName: getStudentName(student),

      date: document.getElementById("placementDate").value,
      type: document.getElementById("examType").value,
      score: Number(document.getElementById("examScore").value),
      level: document.getElementById("assignedLevel").value,

      examiner: document.getElementById("examiner").value.trim(),
      notes: document.getElementById("placementNotes").value.trim(),

      createdAt: new Date().toISOString(),
    };

    if (!validatePlacement(placement)) return;

    const oldStudents = JSON.stringify(students);
    const oldPlacements = JSON.stringify(placements);
    const oldRequests = JSON.stringify(placementRequests);

    placements.push(placement);

    student.level = placement.level;
    student.status = "تعیین سطح شده";

    placementRequests = placementRequests.map((request) => {
      if (
        String(request.fileNumber) === String(student.fileNumber) &&
        request.status === "در انتظار تعیین سطح"
      ) {
        return {
          ...request,
          status: "تعیین سطح انجام شد",
          completedAt: new Date().toISOString(),
        };
      }

      return request;
    });

    if (!saveData()) {
      students = JSON.parse(oldStudents);
      placements = JSON.parse(oldPlacements);
      placementRequests = JSON.parse(oldRequests);
      return;
    }

    placementForm.reset();

    loadStudents();
    renderPlacements();
    renderRequests();

    alert("نتیجه آزمون با موفقیت ثبت شد.");
  });
}

// -------------------------------------
// 12. Render Online Placement Attempts
// -------------------------------------

function renderOnlineAttempts() {
  if (!onlineAttemptsTable || !canManagePlacement) return;

  refreshStorageData();
  onlineAttemptsTable.innerHTML = "";

  const sortedAttempts = [...onlineAttempts].sort((a, b) =>
    String(b.createdAt || "").localeCompare(String(a.createdAt || "")),
  );

  if (sortedAttempts.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 6;
    cell.textContent = "هنوز آزمون آنلاینی ارسال نشده است.";

    row.appendChild(cell);
    onlineAttemptsTable.appendChild(row);
    return;
  }

  sortedAttempts.forEach((attempt) => {
    const row = document.createElement("tr");

    createCell(row, attempt.studentName);
    createCell(row, attempt.fileNumber);
    createCell(row, formatDate(attempt.createdAt));

    createCell(
      row,
      `${attempt.score ?? 0} از ${attempt.totalQuestions ?? 20} (${attempt.percentage ?? 0}٪)`,
    );

    createCell(row, attempt.status);

    const actionCell = document.createElement("td");

    const reviewButton = document.createElement("button");
    reviewButton.type = "button";
    reviewButton.className = "btn btn-primary";
    reviewButton.textContent = "بررسی پاسخ‌ها";

    reviewButton.addEventListener("click", () => {
      const existing = document.getElementById(`review-${attempt.id}`);

      if (existing) {
        existing.remove();
        return;
      }

      document
        .querySelectorAll(".online-review-row")
        .forEach((item) => item.remove());

      const reviewRow = document.createElement("tr");
      reviewRow.id = `review-${attempt.id}`;
      reviewRow.className = "online-review-row";

      const reviewCell = document.createElement("td");
      reviewCell.colSpan = 6;

      reviewCell.appendChild(createReviewPanel(attempt));

      reviewRow.appendChild(reviewCell);
      row.after(reviewRow);
    });

    actionCell.appendChild(reviewButton);
    row.appendChild(actionCell);

    onlineAttemptsTable.appendChild(row);
  });
}

// -------------------------------------
// 13. Create Review Panel
// -------------------------------------

function createReviewPanel(attempt) {
  const panel = document.createElement("div");
  panel.className = "online-review-panel";

  const heading = document.createElement("h3");
  heading.textContent = `بررسی آزمون ${attempt.studentName || ""}`;
  panel.appendChild(heading);

  const scoreInfo = document.createElement("p");
  scoreInfo.textContent = `نمره: ${attempt.score ?? 0} از ${attempt.totalQuestions ?? 20} - درصد: ${attempt.percentage ?? 0}٪`;
  panel.appendChild(scoreInfo);

  const questions = Array.isArray(attempt.questionReview)
    ? attempt.questionReview
    : [];

  if (questions.length === 0) {
    const warning = document.createElement("p");
    warning.textContent =
      "اطلاعات جزئی پاسخ‌های این آزمون موجود نیست. این آزمون با نسخه قدیمی ثبت شده است.";
    panel.appendChild(warning);
  } else {
    const questionContainer = document.createElement("div");
    questionContainer.className = "online-review-questions";

    questions.forEach((item) => {
      const card = document.createElement("div");
      card.className = "online-review-question";

      const category = document.createElement("strong");
      category.textContent = `${item.number}. ${item.category || "سؤال"}`;
      card.appendChild(category);

      if (item.passage) {
        const passage = document.createElement("p");
        passage.textContent = item.passage;
        card.appendChild(passage);
      }

      const questionText = document.createElement("p");
      questionText.textContent = item.question;
      card.appendChild(questionText);

      const selected = document.createElement("p");
      selected.textContent = `پاسخ زبان‌آموز: ${item.selectedOption ?? "بدون پاسخ"}`;
      card.appendChild(selected);

      const correct = document.createElement("p");
      correct.textContent = `پاسخ صحیح: ${item.correctOption ?? "نامشخص"}`;
      card.appendChild(correct);

      const result = document.createElement("p");
      result.textContent = item.isCorrect ? "پاسخ صحیح" : "پاسخ نادرست";
      result.className = item.isCorrect
        ? "review-answer-correct"
        : "review-answer-wrong";
      card.appendChild(result);

      questionContainer.appendChild(card);
    });

    panel.appendChild(questionContainer);
  }

  const divider = document.createElement("hr");
  panel.appendChild(divider);

  const levelLabel = document.createElement("label");
  levelLabel.textContent = "سطح نهایی زبان‌آموز";

  const levelSelect = document.createElement("select");
  levelSelect.className = "form-control";

  const defaultLevel = document.createElement("option");
  defaultLevel.value = "";
  defaultLevel.textContent = "انتخاب سطح";
  levelSelect.appendChild(defaultLevel);

  ["A1", "A2", "B1", "B2", "C1", "C2"].forEach((level) => {
    const option = document.createElement("option");
    option.value = level;
    option.textContent = level;
    levelSelect.appendChild(option);
  });

  levelLabel.appendChild(levelSelect);
  panel.appendChild(levelLabel);

  const examinerLabel = document.createElement("label");
  examinerLabel.textContent = "نام بررسی‌کننده";

  const examinerInput = document.createElement("input");
  examinerInput.type = "text";
  examinerInput.className = "form-control";
  examinerInput.value =
    currentUser.fullName || currentUser.name || currentUser.username || "";
  examinerLabel.appendChild(examinerInput);
  panel.appendChild(examinerLabel);

  const noteLabel = document.createElement("label");
  noteLabel.textContent = "توضیحات بررسی";

  const noteInput = document.createElement("textarea");
  noteInput.className = "form-control";
  noteInput.rows = 3;
  noteInput.placeholder = "توضیحات یا دلیل درخواست آزمون مجدد...";
  noteLabel.appendChild(noteInput);
  panel.appendChild(noteLabel);

  const actions = document.createElement("div");
  actions.className = "online-review-actions";

  const approveButton = document.createElement("button");
  approveButton.type = "button";
  approveButton.className = "btn btn-primary";
  approveButton.textContent = "تأیید سطح و ثبت نتیجه";

  approveButton.addEventListener("click", () => {
    approveOnlineAttempt(
      attempt.id,
      levelSelect.value,
      examinerInput.value.trim(),
      noteInput.value.trim(),
    );
  });

  const retestButton = document.createElement("button");
  retestButton.type = "button";
  retestButton.className = "btn btn-secondary";
  retestButton.textContent = "درخواست آزمون مجدد";

  retestButton.addEventListener("click", () => {
    requestRetest(attempt.id, noteInput.value.trim());
  });

  actions.append(approveButton, retestButton);
  panel.appendChild(actions);

  return panel;
}

// -------------------------------------
// 14. Approve Online Placement
// -------------------------------------

function approveOnlineAttempt(attemptId, level, examiner, notes) {
  if (!canManagePlacement) {
    alert("شما اجازه بررسی آزمون را ندارید.");
    return;
  }

  if (!level) {
    alert("لطفاً سطح نهایی زبان‌آموز را انتخاب کنید.");
    return;
  }

  if (!examiner) {
    alert("لطفاً نام بررسی‌کننده را وارد کنید.");
    return;
  }

  refreshStorageData();

  const attemptIndex = onlineAttempts.findIndex(
    (item) => String(item.id) === String(attemptId),
  );

  if (attemptIndex === -1) {
    alert("آزمون موردنظر پیدا نشد.");
    return;
  }

  const attempt = onlineAttempts[attemptIndex];

  if (attempt.status !== "در انتظار بررسی") {
    alert("این آزمون قبلاً بررسی شده است.");
    return;
  }

  const student = students.find(
    (item) =>
      String(item.id) === String(attempt.studentId) &&
      String(item.fileNumber) === String(attempt.fileNumber),
  );

  if (!student) {
    alert("زبان‌آموز مرتبط با این آزمون پیدا نشد.");
    return;
  }

  const oldStudents = JSON.stringify(students);
  const oldPlacements = JSON.stringify(placements);
  const oldRequests = JSON.stringify(placementRequests);
  const oldAttempts = JSON.stringify(onlineAttempts);

  const now = new Date().toISOString();

  const placement = {
    id: `online-${attempt.id}`,
    studentId: student.id,
    fileNumber: student.fileNumber,
    studentName: getStudentName(student),

    date: formatDate(attempt.createdAt),
    type: "آنلاین",
    score: Number(attempt.percentage) || 0,
    level,
    examiner,
    notes,

    createdAt: now,
    onlineAttemptId: attempt.id,
  };

  placements.push(placement);

  student.level = level;
  student.status = "تعیین سطح شده";

  onlineAttempts[attemptIndex] = {
    ...attempt,
    status: "تأییدشده",
    finalLevel: level,
    reviewedBy: examiner,
    reviewNotes: notes,
    reviewedAt: now,
  };

  placementRequests = placementRequests.map((request) => {
    if (
      String(request.fileNumber) === String(student.fileNumber) &&
      request.status === "در انتظار تعیین سطح"
    ) {
      return {
        ...request,
        status: "تعیین سطح انجام شد",
        completedAt: now,
      };
    }

    return request;
  });

  if (!saveData() || !saveOnlineAttempts()) {
    students = JSON.parse(oldStudents);
    placements = JSON.parse(oldPlacements);
    placementRequests = JSON.parse(oldRequests);
    onlineAttempts = JSON.parse(oldAttempts);

    saveData();
    saveOnlineAttempts();
    return;
  }

  loadStudents();
  renderPlacements();
  renderRequests();
  renderOnlineAttempts();
  renderStatistics();

  alert(`سطح ${level} با موفقیت برای زبان‌آموز ثبت شد.`);
}

// -------------------------------------
// 15. Request Retest
// -------------------------------------

function requestRetest(attemptId, notes) {
  if (!canManagePlacement) {
    alert("شما اجازه بررسی آزمون را ندارید.");
    return;
  }

  refreshStorageData();

  const attemptIndex = onlineAttempts.findIndex(
    (item) => String(item.id) === String(attemptId),
  );

  if (attemptIndex === -1) {
    alert("آزمون موردنظر پیدا نشد.");
    return;
  }

  const attempt = onlineAttempts[attemptIndex];

  if (attempt.status !== "در انتظار بررسی") {
    alert("این آزمون قبلاً بررسی شده است.");
    return;
  }

  if (!notes) {
    alert("لطفاً دلیل درخواست آزمون مجدد را در توضیحات بنویسید.");
    return;
  }

  const oldAttempts = JSON.stringify(onlineAttempts);

  onlineAttempts[attemptIndex] = {
    ...attempt,
    status: "نیازمند آزمون مجدد",
    reviewNotes: notes,
    reviewedBy:
      currentUser.fullName ||
      currentUser.name ||
      currentUser.username ||
      "مدیر آموزشی",
    reviewedAt: new Date().toISOString(),
  };

  if (!saveOnlineAttempts()) {
    onlineAttempts = JSON.parse(oldAttempts);
    return;
  }

  renderOnlineAttempts();

  alert("درخواست آزمون مجدد با موفقیت ثبت شد.");
}

// -------------------------------------
// 16. Storage Events
// -------------------------------------

window.addEventListener("storage", function (event) {
  if (
    event.key === "students" ||
    event.key === "placements" ||
    event.key === "placementRequests" ||
    event.key === "onlinePlacementAttempts" ||
    event.key === null
  ) {
    loadStudents();
    renderPlacements();
    renderRequests();
    renderOnlineAttempts();
    renderStatistics();
  }
});

// -------------------------------------
// 17. Initial Load
// -------------------------------------

loadStudents();
renderPlacements();
renderRequests();
renderOnlineAttempts();
renderStatistics();

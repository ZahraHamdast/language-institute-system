/* =====================================
   LINGUA - STUDENT GRADE APPEALS
===================================== */

(() => {
  const form = document.getElementById("gradeAppealForm");
  const gradeSelect = document.getElementById("appealGrade");
  const descriptionInput = document.getElementById("appealDescription");
  const message = document.getElementById("gradeAppealMessage");
  const appealsTable = document.getElementById("myGradeAppealsTable");

  if (!form || !gradeSelect || !appealsTable) return;

  function getData(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function getCurrentStudent() {
    try {
      const user = JSON.parse(localStorage.getItem("currentUser")) || {};
      const students = getData("students");

      return (
        students.find(
          (student) =>
            String(student.id) === String(user.studentId) &&
            String(student.fileNumber) === String(user.fileNumber),
        ) ||
        students.find(
          (student) => String(student.fileNumber) === String(user.fileNumber),
        )
      );
    } catch {
      return null;
    }
  }

  function getStudentName(student) {
    return (
      `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
      student.name ||
      ""
    );
  }

  function getStudentGrades(student) {
    const name = getStudentName(student);

    return getData("grades").filter((grade) => {
      const sameStudent =
        (student.id && String(grade.studentId) === String(student.id)) ||
        (student.fileNumber &&
          String(grade.fileNumber) === String(student.fileNumber)) ||
        (name && grade.studentName === name);

      return sameStudent && grade.approved === true;
    });
  }

  function getAppeals() {
    return getData("gradeAppeals");
  }

  function saveAppeals(appeals) {
    try {
      localStorage.setItem("gradeAppeals", JSON.stringify(appeals));
      return true;
    } catch {
      alert("ذخیره اعتراض انجام نشد.");
      return false;
    }
  }

  function loadGradeOptions() {
    const student = getCurrentStudent();

    gradeSelect.innerHTML = '<option value="">انتخاب کنید</option>';

    if (!student) return;

    const grades = getStudentGrades(student);
    const appeals = getAppeals();

    grades.forEach((grade) => {
      const alreadyPending = appeals.some(
        (appeal) =>
          String(appeal.gradeId) === String(grade.id) &&
          String(appeal.fileNumber) === String(student.fileNumber) &&
          appeal.status === "در انتظار بررسی",
      );

      const option = document.createElement("option");
      option.value = grade.id;

      option.textContent = `${grade.courseName || "درس"} - نمره ${grade.finalAverage ?? grade.average ?? "-"}`;

      option.disabled = alreadyPending;

      gradeSelect.appendChild(option);
    });
  }

  function renderAppeals() {
    const student = getCurrentStudent();
    appealsTable.innerHTML = "";

    if (!student) return;

    const appeals = getAppeals().filter(
      (appeal) => String(appeal.fileNumber) === String(student.fileNumber),
    );

    if (!appeals.length) {
      appealsTable.innerHTML =
        '<tr><td colspan="4">هنوز اعتراضی ثبت نشده است.</td></tr>';
      return;
    }

    appeals.forEach((appeal) => {
      const row = document.createElement("tr");

      [
        appeal.courseName,
        appeal.description,
        appeal.status,
        appeal.response || "در انتظار پاسخ استاد",
      ].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value || "-";
        row.appendChild(cell);
      });

      appealsTable.appendChild(row);
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const student = getCurrentStudent();

    if (!student) {
      alert("اطلاعات زبان‌آموز پیدا نشد.");
      return;
    }

    const gradeId = gradeSelect.value;
    const description = descriptionInput.value.trim();

    if (!gradeId || !description) {
      alert("لطفاً درس و توضیحات اعتراض را وارد کنید.");
      return;
    }

    const grade = getStudentGrades(student).find(
      (item) => String(item.id) === String(gradeId),
    );

    if (!grade) {
      alert("نمره انتخاب‌شده معتبر نیست.");
      return;
    }

    const appeals = getAppeals();

    const duplicate = appeals.some(
      (appeal) =>
        String(appeal.gradeId) === String(grade.id) &&
        String(appeal.fileNumber) === String(student.fileNumber) &&
        appeal.status === "در انتظار بررسی",
    );

    if (duplicate) {
      alert("برای این نمره قبلاً اعتراض ثبت شده است.");
      return;
    }

    appeals.push({
      id: crypto.randomUUID ? crypto.randomUUID() : `appeal-${Date.now()}`,

      gradeId: grade.id,
      studentId: student.id,
      fileNumber: student.fileNumber,
      studentName: getStudentName(student),
      courseName: grade.courseName,
      description,
      status: "در انتظار بررسی",
      response: "",
      createdAt: new Date().toISOString(),
    });

    if (!saveAppeals(appeals)) return;

    form.reset();
    loadGradeOptions();
    renderAppeals();

    message.textContent = "اعتراض شما با موفقیت ثبت شد.";
  });

  window.addEventListener("storage", (event) => {
    if (
      event.key === "gradeAppeals" ||
      event.key === "grades" ||
      event.key === "students"
    ) {
      loadGradeOptions();
      renderAppeals();
    }
  });

  loadGradeOptions();
  renderAppeals();
})();

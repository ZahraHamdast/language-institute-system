/* =====================================
   LINGUA - STUDENT PAYMENT
===================================== */

(() => {
  const form = document.getElementById("studentPaymentForm");

  if (!form) return;

  const tuitionSelect = document.getElementById("studentPaymentTuition");
  const amountInput = document.getElementById("studentPaymentAmount");
  const methodSelect = document.getElementById("studentPaymentMethod");
  const descriptionInput = document.getElementById("studentPaymentDescription");
  const message = document.getElementById("studentPaymentMessage");

  function getData(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function normalizeDigits(value) {
    const persian = "۰۱۲۳۴۵۶۷۸۹";
    const arabic = "٠١٢٣٤٥٦٧٨٩";

    return String(value ?? "")
      .replace(/[۰-۹]/g, (d) => persian.indexOf(d))
      .replace(/[٠-٩]/g, (d) => arabic.indexOf(d));
  }

  function parseAmount(value) {
    const normalized = normalizeDigits(value).replace(/,/g, "").trim();

    if (!/^\d+$/.test(normalized)) return NaN;

    const amount = Number(normalized);

    return Number.isSafeInteger(amount) ? amount : NaN;
  }

  function getCurrentStudent() {
    let user = {};

    try {
      user = JSON.parse(localStorage.getItem("currentUser")) || {};
    } catch {
      return null;
    }

    if (user.role !== "student") return null;

    const students = getData("students");

    return (
      students.find(
        (student) =>
          user.studentId &&
          String(student.id) === String(user.studentId) &&
          String(student.fileNumber) === String(user.fileNumber),
      ) ||
      students.find(
        (student) => String(student.fileNumber) === String(user.fileNumber),
      ) ||
      null
    );
  }

  function isMyTuition(tuition, student) {
    if (tuition.studentId && student.id) {
      return String(tuition.studentId) === String(student.id);
    }

    return String(tuition.fileNumber) === String(student.fileNumber);
  }

  function getPaidAmount(tuition, payments) {
    const recordedPayments = payments
      .filter((payment) => String(payment.tuitionId) === String(tuition.id))
      .reduce((sum, payment) => {
        const amount = Number(payment.amount);
        return sum + (Number.isFinite(amount) && amount > 0 ? amount : 0);
      }, 0);

    return Math.max(Number(tuition.paid) || 0, recordedPayments);
  }

  function formatMoney(value) {
    return Number(value).toLocaleString("fa-IR");
  }

  function generateId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function generateTrackingCode(payments) {
    let code;

    do {
      code = `LG-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    } while (payments.some((payment) => payment.trackingCode === code));

    return code;
  }

  function getTodayDate() {
    return new Intl.DateTimeFormat("fa-IR").format(new Date());
  }

  function loadTuitionOptions() {
    const student = getCurrentStudent();

    tuitionSelect.innerHTML = '<option value="">انتخاب کنید</option>';

    if (!student) return;

    const tuitions = getData("tuitions");
    const payments = getData("payments");

    tuitions
      .filter((tuition) => isMyTuition(tuition, student))
      .forEach((tuition) => {
        const remaining = Math.max(
          0,
          Number(tuition.amount) - getPaidAmount(tuition, payments),
        );

        if (remaining <= 0) return;

        const option = document.createElement("option");

        option.value = tuition.id;
        option.textContent = `${tuition.courseName || "کلاس"} - مانده: ${formatMoney(remaining)} تومان`;

        tuitionSelect.appendChild(option);
      });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const student = getCurrentStudent();

    if (!student) {
      message.textContent = "اطلاعات زبان‌آموز معتبر نیست.";
      return;
    }

    const tuitions = getData("tuitions");
    const payments = getData("payments");

    const tuition = tuitions.find(
      (item) =>
        String(item.id) === String(tuitionSelect.value) &&
        isMyTuition(item, student),
    );

    const amount = parseAmount(amountInput.value);
    const method = methodSelect.value;

    if (!tuition || !Number.isSafeInteger(amount) || amount <= 0 || !method) {
      message.textContent = "اطلاعات پرداخت را بررسی کنید.";
      return;
    }

    const currentPaid = getPaidAmount(tuition, payments);
    const remaining = Math.max(0, Number(tuition.amount) - currentPaid);

    if (remaining <= 0) {
      message.textContent = "این شهریه قبلاً تسویه شده است.";
      loadTuitionOptions();
      return;
    }

    if (amount > remaining) {
      message.textContent = "مبلغ پرداختی بیشتر از مانده شهریه است.";
      return;
    }

    const payment = {
      id: generateId(),
      tuitionId: tuition.id,
      enrollmentId: tuition.enrollmentId || null,
      studentId: student.id || null,
      studentName:
        `${student.firstName || ""} ${student.lastName || ""}`.trim(),
      amount,
      method,
      date: getTodayDate(),
      trackingCode: generateTrackingCode(payments),
      description:
        descriptionInput.value.trim() || "پرداخت آزمایشی توسط زبان‌آموز",
    };

    const previousTuitions = localStorage.getItem("tuitions");
    const previousPayments = localStorage.getItem("payments");

    tuition.paid = currentPaid + amount;
    tuition.status =
      tuition.paid >= Number(tuition.amount) ? "تسویه‌شده" : "بدهکار";

    payments.push(payment);

    try {
      localStorage.setItem("tuitions", JSON.stringify(tuitions));
      localStorage.setItem("payments", JSON.stringify(payments));
    } catch (error) {
      if (previousTuitions === null) {
        localStorage.removeItem("tuitions");
      } else {
        localStorage.setItem("tuitions", previousTuitions);
      }

      if (previousPayments === null) {
        localStorage.removeItem("payments");
      } else {
        localStorage.setItem("payments", previousPayments);
      }

      message.textContent = "ذخیره پرداخت انجام نشد.";
      return;
    }

    alert(
      `پرداخت آزمایشی با موفقیت ثبت شد.\nکد پیگیری: ${payment.trackingCode}`,
    );

    form.reset();

    // Refresh financial information and payment history.
    window.location.reload();
  });

  loadTuitionOptions();
})();

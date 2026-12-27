/* =====================================
   LINGUA - ONLINE REGISTRATION
===================================== */

const registrationForm = document.getElementById("registrationForm");
const registrationMessage = document.getElementById("registrationMessage");
const registrationSubmitBtn = document.getElementById("registrationSubmitBtn");

// -------------------------------------
// 1. Storage Helpers
// -------------------------------------

function getStorageArray(key) {
  const rawData = localStorage.getItem(key);

  if (rawData === null) {
    return [];
  }

  try {
    const data = JSON.parse(rawData);

    if (!Array.isArray(data)) {
      throw new Error("Invalid storage data");
    }

    return data;
  } catch (error) {
    throw new Error(`اطلاعات ${key} قابل خواندن نیست.`);
  }
}

function showRegistrationMessage(message, type) {
  registrationMessage.textContent = message;
  registrationMessage.className = `registration-message ${type}`;
}

// -------------------------------------
// 2. Form Submission
// -------------------------------------

registrationForm.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const fatherName = document.getElementById("fatherName").value.trim();

    const nationalId = normalizeDigits(
      document.getElementById("nationalId").value.trim(),
    );

    const phone = normalizeDigits(
      document.getElementById("phone").value.trim(),
    );

    const birthDate = normalizeDigits(
      document.getElementById("birthDate").value.trim(),
    );

    const address = document.getElementById("address").value.trim();
    const birthPlace = document.getElementById("birthPlace").value.trim();
    const idNumber = normalizeDigits(
      document.getElementById("idNumber").value.trim(),
    );
    const fieldOfStudy = document.getElementById("fieldOfStudy").value.trim();

    // -------------------------------------
    // 3. Validation
    // -------------------------------------

    if (
      !firstName ||
      !lastName ||
      !fatherName ||
      !nationalId ||
      !phone ||
      !birthDate ||
      !address
    ) {
      showRegistrationMessage(
        "لطفاً تمام فیلدهای ستاره‌دار را تکمیل کنید.",
        "error",
      );
      return;
    }

    if (!LinguaValidators.isNationalIdValid(nationalId)) {
      showRegistrationMessage("کد ملی واردشده معتبر نیست.", "error");
      return;
    }

    if (!LinguaValidators.isPhoneValid(phone)) {
      showRegistrationMessage(
        "شماره موبایل باید با فرمت 09123456789 وارد شود.",
        "error",
      );
      return;
    }

    if (!LinguaValidators.isBirthDateValid(birthDate)) {
      showRegistrationMessage(
        "تاریخ تولد معتبر نیست. از قالب سال/ماه/روز استفاده کنید.",
        "error",
      );
      return;
    }

    // -------------------------------------
    // 4. Check Duplicate Requests
    // -------------------------------------

    const students = getStorageArray("students");
    const requests = getStorageArray("registrationRequests");

    const normalizedNationalId = normalizeDigits(nationalId);

    const existingStudent = students.some(
      (student) =>
        normalizeDigits(student.nationalId || "") === normalizedNationalId,
    );

    const existingRequest = requests.some(
      (request) =>
        normalizeDigits(request.nationalId || "") === normalizedNationalId &&
        request.status === "در انتظار بررسی",
    );

    if (existingStudent) {
      showRegistrationMessage(
        "با این کد ملی قبلاً در آموزشگاه پرونده ثبت شده است.",
        "error",
      );
      return;
    }

    if (existingRequest) {
      showRegistrationMessage(
        "درخواست ثبت‌نام شما قبلاً ثبت شده و در انتظار بررسی است.",
        "error",
      );
      return;
    }

    // -------------------------------------
    // 5. Create Registration Request
    // -------------------------------------

    const requestId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `request-${Date.now()}`;

    const newRequest = {
      id: requestId,
      firstName,
      lastName,
      fatherName,
      nationalId,
      phone,
      birthDate,
      address,
      birthPlace,
      idNumber,
      fieldOfStudy,
      status: "در انتظار بررسی",
      createdAt: new Date().toISOString(),
    };

    requests.push(newRequest);

    localStorage.setItem("registrationRequests", JSON.stringify(requests));

    // -------------------------------------
    // 6. Success
    // -------------------------------------

    registrationForm.reset();

    showRegistrationMessage(
      "درخواست شما با موفقیت ثبت شد. پس از بررسی واحد پذیرش، نتیجه اعلام خواهد شد.",
      "success",
    );

    registrationSubmitBtn.disabled = true;

    setTimeout(() => {
      registrationSubmitBtn.disabled = false;
    }, 3000);
  } catch (error) {
    console.error("Registration error:", error);

    showRegistrationMessage(
      error.message || "ثبت درخواست با خطا مواجه شد. دوباره تلاش کنید.",
      "error",
    );
  }
});

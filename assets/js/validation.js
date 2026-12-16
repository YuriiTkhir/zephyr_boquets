// assets/js/validation.js
const REGEX_NAME = /^[a-zA-Zа-яА-ЯіІїЇєЄґҐ'’\s-]{2,50}$/;
const REGEX_EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const REGEX_PHONE = /^\+380\d{9}$/;

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("feedbackForm");
  if (!form) return;

  const fields = {
    username: document.getElementById("username"),
    email: document.getElementById("email"),
    phone: document.getElementById("phone"),
    message: document.getElementById("message"),
    agreement: document.getElementById("agreement"),
  };

  const successModal = document.getElementById("successModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const submitBtn = document.getElementById("submitBtn");

  // Відстеження взаємодії користувача (помилки не показуються до початку взаємодії)
  const touched = {
    username: false,
    email: false,
    phone: false,
    message: false,
    agreement: false,
  };

  // Допоміжні UI-функції керування станами полів
  function showError(inputEl, errorId, messageText) {
    const errorEl = document.getElementById(errorId);
    const successIcon = document.getElementById(`${inputEl.id}Success`);

    inputEl.classList.remove("border-gray-300", "border-green-500");
    inputEl.classList.add("border-red-500");
    inputEl.setAttribute("aria-invalid", "true");

    if (successIcon) successIcon.classList.add("hidden");
    if (errorEl) {
      if (messageText) errorEl.textContent = messageText;
      errorEl.classList.remove("hidden");
    }
  }

  function showSuccess(inputEl, errorId) {
    const errorEl = document.getElementById(errorId);
    const successIcon = document.getElementById(`${inputEl.id}Success`);

    inputEl.classList.remove("border-gray-300", "border-red-500");
    inputEl.classList.add("border-green-500");
    inputEl.setAttribute("aria-invalid", "false");

    if (errorEl) errorEl.classList.add("hidden");
    if (successIcon) successIcon.classList.remove("hidden");
  }

  function clearError(inputEl, errorId) {
    const errorEl = document.getElementById(errorId);
    const successIcon = document.getElementById(`${inputEl.id}Success`);

    inputEl.classList.remove("border-red-500", "border-green-500");
    inputEl.classList.add("border-gray-300");
    inputEl.setAttribute("aria-invalid", "false");

    if (errorEl) errorEl.classList.add("hidden");
    if (successIcon) successIcon.classList.add("hidden");
  }

  // Безпечна UX-нормалізація граничних випадків для номера телефону на blur
  function normalizePhoneEdgeCases(rawValue) {
    const cleaned = rawValue.replace(/[\s\-()]/g, "");
    if (/^0\d{9}$/.test(cleaned)) {
      return "+38" + cleaned; // 0501234567 -> +380501234567
    }
    if (/^380\d{9}$/.test(cleaned)) {
      return "+" + cleaned; // 380501234567 -> +380501234567
    }
    return rawValue.trim();
  }

  // Окремі функції валідації кожного поля
  function validateName() {
    const value = fields.username.value.trim();
    if (value.length < 2) {
      showError(fields.username, "usernameError", "Введіть ім'я (мінімум 2 символи).");
      return false;
    }
    if (!REGEX_NAME.test(value)) {
      showError(fields.username, "usernameError", "Ім'я має містити лише літери, апостроф або дефіс.");
      return false;
    }
    showSuccess(fields.username, "usernameError");
    return true;
  }

  function validateEmail() {
    const value = fields.email.value.trim();
    if (!value) {
      showError(fields.email, "emailError", "Поле електронної пошти є обов'язковим.");
      return false;
    }
    if (!REGEX_EMAIL.test(value)) {
      showError(fields.email, "emailError", "Введіть коректний email (наприклад, user@gmail.com).");
      return false;
    }
    showSuccess(fields.email, "emailError");
    return true;
  }

  function validatePhone() {
    const value = fields.phone.value.trim();
    if (!value) {
      showError(fields.phone, "phoneError", "Введіть номер телефону у форматі +380XXXXXXXXX.");
      return false;
    }
    if (!REGEX_PHONE.test(value)) {
      showError(fields.phone, "phoneError", "Номер повинен починатися з +380 та містити рівно 9 цифр після коду.");
      return false;
    }
    showSuccess(fields.phone, "phoneError");
    return true;
  }

  function validateMessage() {
    const value = fields.message.value.trim();
    if (value.length < 10) {
      showError(fields.message, "messageError", `Мінімум 10 символів (зараз: ${value.length}).`);
      return false;
    }
    showSuccess(fields.message, "messageError");
    return true;
  }

  function validateAgreement() {
    if (!fields.agreement.checked) {
      showError(fields.agreement, "agreementError", "Потрібно погодитися з політикою конфіденційності.");
      return false;
    }
    showSuccess(fields.agreement, "agreementError");
    return true;
  }

  // Динамічна валідація: blur (фінальна перевірка) + input (оновлення під час введення)
  const validators = {
    username: validateName,
    email: validateEmail,
    phone: validatePhone,
    message: validateMessage,
    agreement: validateAgreement,
  };

  Object.keys(fields).forEach((key) => {
    const el = fields[key];
    const eventType = key === "agreement" ? "change" : "input";

    el.addEventListener("blur", () => {
      if (key === "phone" && el.value.trim() !== "") {
        el.value = normalizePhoneEdgeCases(el.value);
      }
      touched[key] = true;
      validators[key]();
    });

    el.addEventListener(eventType, () => {
      if (touched[key]) {
        validators[key]();
      }
    });
  });

  // Керування доступним модальним вікном
  function openModal() {
    successModal.classList.remove("hidden");
    successModal.classList.add("flex");
    closeModalBtn.focus();
  }

  function closeModal() {
    successModal.classList.add("hidden");
    successModal.classList.remove("flex");
    submitBtn.focus();
  }

  closeModalBtn.addEventListener("click", closeModal);

  // Закриття при кліку на затемнений фон, але не при кліку всередині картки
  successModal.addEventListener("click", (event) => {
    if (event.target === successModal) {
      closeModal();
    }
  });

  // Закриття модального вікна клавішею Escape
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !successModal.classList.contains("hidden")) {
      closeModal();
    }
  });

  // Обробка надсилання форми
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (fields.phone.value.trim() !== "") {
      fields.phone.value = normalizePhoneEdgeCases(fields.phone.value);
    }

    Object.keys(touched).forEach((key) => {
      touched[key] = true;
    });

    const isNameOk = validateName();
    const isEmailOk = validateEmail();
    const isPhoneOk = validatePhone();
    const isMessageOk = validateMessage();
    const isAgreementOk = validateAgreement();

    if (isNameOk && isEmailOk && isPhoneOk && isMessageOk && isAgreementOk) {
      form.reset();
      clearError(fields.username, "usernameError");
      clearError(fields.email, "emailError");
      clearError(fields.phone, "phoneError");
      clearError(fields.message, "messageError");
      clearError(fields.agreement, "agreementError");

      Object.keys(touched).forEach((key) => {
        touched[key] = false;
      });

      openModal();
    }
  });
});
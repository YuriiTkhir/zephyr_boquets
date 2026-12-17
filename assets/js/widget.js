/**
 * Інтерактивний калькулятор вартості авторського зефірного букета
 * Zephyr Bouquets — Defensive Programming & Edge Cases Protection (ЛР №11)
 * Код ізольовано через IIFE, щоб не створювати глобальних змінних і конфліктів.
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    // 1. Пошук DOM-елементів
    const widgetRoot = document.getElementById('zephyr-calculator');
    if (!widgetRoot) return; // Захист: якщо віджету немає на сторінці, скрипт тихо завершує роботу

    const flowersInput = document.getElementById('calc-flowers');
    const flowersRange = document.getElementById('calc-flowers-range');
    const packagingSelect = document.getElementById('calc-packaging');
    const berriesCheckbox = document.getElementById('calc-berries');
    const thermoCheckbox = document.getElementById('calc-thermo');
    const urgentCheckbox = document.getElementById('calc-urgent');

    const errorFlowers = document.getElementById('error-flowers');
    const errorPackaging = document.getElementById('error-packaging');
    const totalPriceEl = document.getElementById('calc-total-price');
    const breakdownEl = document.getElementById('calc-breakdown');
    const submitLink = document.getElementById('calc-order-link');
    const resetBtn = document.getElementById('calc-reset-btn');

    // Захист від відсутності критичних DOM-елементів (замість TypeError: Cannot read properties of null)
    if (!flowersInput || !packagingSelect || !totalPriceEl) {
      console.warn('[ZephyrCalculator] Не знайдено обов’язкові DOM-елементи віджета.');
      return;
    }

    // 2. Бізнес-правила (константи)
    const RULES = Object.freeze({
      BASE_PRICE: 400,          // Базова робота майстра та декор
      PRICE_PER_FLOWER: 45,     // Вартість 1 зефірної квітки
      MIN_FLOWERS: 7,
      MAX_FLOWERS: 51,
      DEFAULT_FLOWERS: 19,
      PACKAGING_PRICES: {
        craft: { label: 'Дизайнерський крафт', price: 150 },
        box: { label: 'Капелюшна коробка', price: 350 },
        dome: { label: 'Преміум-коробка з куполом', price: 550 }
      },
      ADDONS: {
        berries: 120,           // Натуральне ягідне асорті
        thermo: 90,             // Термоупаковка для доставки
        urgent: 250             // Термінове виготовлення за 6 год
      }
    });

    // Форматування гривень без NaN та Infinity
    function formatUAH(value) {
      const safeNum = Number.isFinite(value) && value >= 0 ? Math.round(value) : 0;
      return safeNum.toLocaleString('uk-UA').replace(/\u00a0/g, ' ') + ' ₴';
    }

    // Керування UI-станом помилки (Tailwind CSS класи)
    function setFieldError(inputEl, errorEl, message) {
      if (!inputEl || !errorEl) return;
      if (message) {
        inputEl.classList.remove('border-gray-300', 'border-green-500');
        inputEl.classList.add('border-red-500', 'ring-2', 'ring-red-500/30');
        inputEl.setAttribute('aria-invalid', 'true');
        errorEl.textContent = message;
        errorEl.classList.remove('hidden');
      } else {
        inputEl.classList.remove('border-red-500', 'ring-2', 'ring-red-500/30');
        inputEl.setAttribute('aria-invalid', 'false');
        errorEl.textContent = '';
        errorEl.classList.add('hidden');
      }
    }

    // Блокування/розблокування кнопки замовлення
    function setOrderButtonState(isValid, totalPrice, flowersCount, packagingLabel) {
      if (!submitLink) return;
      if (!isValid) {
        submitLink.setAttribute('aria-disabled', 'true');
        submitLink.classList.add('opacity-50', 'pointer-events-none');
        submitLink.href = '#zephyr-calculator';
      } else {
        submitLink.setAttribute('aria-disabled', 'false');
        submitLink.classList.remove('opacity-50', 'pointer-events-none');
        const customName = `Індивідуальний (${flowersCount} шт, ${packagingLabel})`;
        submitLink.href = `checkout.html?bouquet=${encodeURIComponent(customName)}&calcTotal=${encodeURIComponent(totalPrice)}`;
      }
    }

    // 3. Головна функція валідації та розрахунку (Defensive Programming)
    function calculate(source) {
      let hasError = false;
      const rawValue = String(flowersInput.value).trim();

      // Перевірка Edge Case №1: порожнє поле
      if (rawValue === '') {
        setFieldError(flowersInput, errorFlowers, `Поле не може бути порожнім. Введіть число від ${RULES.MIN_FLOWERS} до ${RULES.MAX_FLOWERS}.`);
        totalPriceEl.textContent = '—';
        if (breakdownEl) breakdownEl.textContent = 'Очікування коректної кількості квітів…';
        setOrderButtonState(false);
        return;
      }

      // Перевірка Edge Case №2: літери/спецсимволи/NaN/Infinity
      const numericValue = Number(rawValue);
      if (!Number.isFinite(numericValue)) {
        setFieldError(flowersInput, errorFlowers, `Некоректне значення. Введіть ціле число від ${RULES.MIN_FLOWERS} до ${RULES.MAX_FLOWERS}.`);
        totalPriceEl.textContent = '—';
        if (breakdownEl) breakdownEl.textContent = 'Перевірте правильність введення.';
        setOrderButtonState(false);
        return;
      }

      // Перевірка Edge Case №3: дробове число (нормалізація з попередженням)
      if (!Number.isInteger(numericValue)) {
        const rounded = Math.round(numericValue);
        if (source === 'blur') {
          flowersInput.value = String(Math.min(RULES.MAX_FLOWERS, Math.max(RULES.MIN_FLOWERS, rounded)));
        }
        setFieldError(flowersInput, errorFlowers, `Кількість квітів має бути цілим числом. Рекомендовано: ${rounded}.`);
        hasError = true;
      }

      // Перевірка Edge Case №4: від’ємні числа, 0 або замале число
      if (numericValue < RULES.MIN_FLOWERS) {
        setFieldError(flowersInput, errorFlowers, `Мінімальний розмір букета — ${RULES.MIN_FLOWERS} зефірних квітів.`);
        hasError = true;
      }

      // Перевірка Edge Case №5: астрономічні або завеликі числа
      if (numericValue > RULES.MAX_FLOWERS) {
        setFieldError(flowersInput, errorFlowers, `Максимальний розмір букета — ${RULES.MAX_FLOWERS} квітка. Для більших замовлень зверніться до менеджера.`);
        hasError = true;
      }

      // Якщо є помилка у полі кількості квітів
      if (hasError) {
        totalPriceEl.textContent = '—';
        if (breakdownEl) breakdownEl.textContent = `Допустимий діапазон: ${RULES.MIN_FLOWERS}–${RULES.MAX_FLOWERS} шт.`;
        setOrderButtonState(false);
        return;
      }

      // Очищаємо помилку, якщо кількість валідна
      setFieldError(flowersInput, errorFlowers, '');
      const validFlowers = Math.trunc(numericValue);

      // Синхронізація повзунка range
      if (flowersRange && Number(flowersRange.value) !== validFlowers) {
        flowersRange.value = String(validFlowers);
      }

      // Перевірка Edge Case №6: підмінене або невідоме значення у <select>
      const selectedPkgKey = packagingSelect.value;
      const pkg = RULES.PACKAGING_PRICES[selectedPkgKey];
      let packagingPrice = 0;
      let packagingLabel = '';

      if (!pkg) {
        setFieldError(packagingSelect, errorPackaging, 'Обрано невідомий тип пакування. Застосовано стандартний крафт.');
        packagingSelect.value = 'craft';
        packagingPrice = RULES.PACKAGING_PRICES.craft.price;
        packagingLabel = RULES.PACKAGING_PRICES.craft.label;
      } else {
        setFieldError(packagingSelect, errorPackaging, '');
        packagingPrice = pkg.price;
        packagingLabel = pkg.label;
      }

      // Додаткові опції
      const berriesCost = berriesCheckbox && berriesCheckbox.checked ? RULES.ADDONS.berries : 0;
      const thermoCost = thermoCheckbox && thermoCheckbox.checked ? RULES.ADDONS.thermo : 0;
      const urgentCost = urgentCheckbox && urgentCheckbox.checked ? RULES.ADDONS.urgent : 0;

      // Підсумкова сума
      const flowersCost = validFlowers * RULES.PRICE_PER_FLOWER;
      const total = RULES.BASE_PRICE + flowersCost + packagingPrice + berriesCost + thermoCost + urgentCost;

      // Безпечне виведення через textContent (захист від XSS)
      totalPriceEl.textContent = formatUAH(total);

      if (breakdownEl) {
        const parts = [
          `Квіти (${validFlowers}×${RULES.PRICE_PER_FLOWER} ₴): ${formatUAH(flowersCost)}`,
          `${packagingLabel}: ${formatUAH(packagingPrice)}`,
          `Робота майстра: ${formatUAH(RULES.BASE_PRICE)}`
        ];
        if (berriesCost) parts.push(`Ягідне асорті: +${formatUAH(berriesCost)}`);
        if (thermoCost) parts.push(`Термоупаковка: +${formatUAH(thermoCost)}`);
        if (urgentCost) parts.push(`Терміново: +${formatUAH(urgentCost)}`);
        breakdownEl.textContent = parts.join(' • ');
      }

      setOrderButtonState(true, total, validFlowers, packagingLabel);
    }

    // 4. Підключення слухачів подій (input + change + click)
    flowersInput.addEventListener('input', function () {
      calculate('input');
    });

    flowersInput.addEventListener('blur', function () {
      calculate('blur');
    });

    if (flowersRange) {
      flowersRange.addEventListener('input', function () {
        flowersInput.value = flowersRange.value;
        calculate('range');
      });
    }

    packagingSelect.addEventListener('change', function () {
      calculate('change');
    });

    [berriesCheckbox, thermoCheckbox, urgentCheckbox].forEach(function (cb) {
      if (cb) {
        cb.addEventListener('change', function () {
          calculate('change');
        });
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        flowersInput.value = String(RULES.DEFAULT_FLOWERS);
        if (flowersRange) flowersRange.value = String(RULES.DEFAULT_FLOWERS);
        packagingSelect.value = 'craft';
        if (berriesCheckbox) berriesCheckbox.checked = false;
        if (thermoCheckbox) thermoCheckbox.checked = false;
        if (urgentCheckbox) urgentCheckbox.checked = false;
        calculate('reset');
      });
    }

    // Початковий розрахунок при завантаженні сторінки
    calculate('init');
  });
})();
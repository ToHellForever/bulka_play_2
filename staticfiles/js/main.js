// Основные переменные
let currentOrderType = '';
let currentRentOption = null;
let maxSelectableGames = 0;

// Сброс формы
function resetForm() {
  const form = document.getElementById('orderForm');
  if (form) {
    form.reset();
    clearErrorMessages();
    const buySection = document.getElementById('buy-section');
    const rentSection = document.getElementById('rent-section');
    const summaryElement = document.getElementById('order-summary');
    const totalElement = document.getElementById('total-price');

    if (buySection) buySection.style.display = 'none';
    if (rentSection) rentSection.style.display = 'none';
    if (summaryElement) summaryElement.style.display = 'none';
    if (totalElement) totalElement.textContent = '0';

    currentOrderType = '';
    currentRentOption = null;
    maxSelectableGames = 0;
  }
}

// Очистка сообщений об ошибках
function clearErrorMessages() {
  document.querySelectorAll('.error-message').forEach(el => {
    el.style.display = 'none';
  });

  // Удаляем все toast уведомления
  const toastContainer = document.querySelector('.toast-container');
  if (toastContainer) {
    toastContainer.remove();
  }
}

// Показ ошибки
function showError(elementId, message) {
  // Проверяем, есть ли элемент с ошибкой, и отображаем его
  const errorElement = document.getElementById(elementId);
  if (errorElement) {
    errorElement.style.display = 'block';
  }

  // Прокручиваем к элементу, если он существует
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // Создаем контейнер для toast уведомлений, если его нет
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    toastContainer.style.zIndex = '9999';
    document.body.appendChild(toastContainer);
  }

  // Создаем элемент toast
  const toast = document.createElement('div');
  toast.className = 'toast align-items-center text-white bg-danger border-0';
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');
  toast.setAttribute('aria-atomic', 'true');

  // Создаем тело toast
  const toastBody = document.createElement('div');
  toastBody.className = 'd-flex';
  toastBody.innerHTML = `
    <div class="toast-body">
      ${message}
    </div>
    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
  `;

  // Собираем toast
  toast.appendChild(toastBody);

  // Добавляем toast в контейнер
  toastContainer.appendChild(toast);

  // Показываем toast
  setTimeout(() => {
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }, 100);
}

// Валидация телефона
function validatePhone(phone) {
  // Удаляем все пробелы, дефисы и скобки для проверки
  const cleanedPhone = phone.replace(/[\s\-()]/g, '');

  // Проверяем, что номер содержит только цифры и знак плюс
  const phoneRegex = /^\+?[\d]{10,}$/;

  // Проверяем, что номер содержит хотя бы 10 цифр
  const digitsOnly = cleanedPhone.replace(/\D/g, '');
  if (digitsOnly.length < 10) {
    return false;
  }

  return phoneRegex.test(cleanedPhone);
}

// Переключение типа заказа
function toggleOrderType(type) {
  const buySection = document.getElementById('buy-section');
  const rentSection = document.getElementById('rent-section');
  const buyCommentSection = document.getElementById('buy-comment-section');
  const orderTypeSelect = document.getElementById('order-type');

  if (!buySection || !rentSection || !orderTypeSelect || !buyCommentSection) return;

  buySection.style.display = 'none';
  rentSection.style.display = 'none';
  buyCommentSection.style.display = 'none';

  if (type === 'buy' || type === 'double_buy') {
    buySection.style.display = 'block';
    buyCommentSection.style.display = 'block';
    currentOrderType = type;
    orderTypeSelect.value = type;
  } else if (type === 'rent') {
    rentSection.style.display = 'block';
    currentOrderType = 'rent';
    orderTypeSelect.value = 'rent';
  } else if (type === 'additional') {
    buySection.style.display = 'block';
    buyCommentSection.style.display = 'block';
    currentOrderType = 'buy';
    orderTypeSelect.value = 'buy';
  }

  updateTotalPrice();
}

// Обновление ограничений для аренды
function updateRentLimits() {
  const select = document.getElementById('rent-options');
  if (!select) return;

  const option = select.options[select.selectedIndex];
  maxSelectableGames = option ? parseInt(option.dataset.gameCount) || 0 : 0;
  const isSpecificGame = option ? option.dataset.isSpecific === 'True' : false;
  const specificGameId = option ? option.dataset.specificGame : '';

  const gameCards = document.querySelectorAll('#rent-games-container .game-card-modal');

  gameCards.forEach(card => {
    if (isSpecificGame) {
      if (card.dataset.gameId === specificGameId) {
        card.style.display = 'block';
        const checkbox = card.querySelector('input[type="checkbox"]');
        if (checkbox) {
          checkbox.checked = true;
          checkbox.disabled = true;
        }
      } else {
        card.style.display = 'none';
        const checkbox = card.querySelector('input[type="checkbox"]');
        if (checkbox) {
          checkbox.checked = false;
          checkbox.disabled = true;
        }
      }
    } else {
      card.style.display = 'block';
      const checkbox = card.querySelector('input[type="checkbox"]');
      if (checkbox) {
        checkbox.disabled = false;
      }
    }
  });

  updateTotalPrice();
}

// Ограничение выбора игр при аренде
function limitGameSelection() {
  const select = document.getElementById('rent-options');
  if (!select) return;

  const option = select.options[select.selectedIndex];
  const isSpecificGame = option ? option.dataset.isSpecific === 'True' : false;

  if (isSpecificGame) {
    const checkedGames = document.querySelectorAll('#rent-games-container input[type="checkbox"]:checked');
    if (checkedGames.length > 1) {
      checkedGames.forEach((game, index) => {
        if (index > 0) {
          game.checked = false;
        }
      });
    }
  } else {
    const checkedGames = document.querySelectorAll('#rent-games-container input[type="checkbox"]:checked');
    if (checkedGames.length > maxSelectableGames) {
      checkedGames.forEach((game, index) => {
        if (index >= maxSelectableGames) {
          game.checked = false;
        }
      });
    }
  }

  updateTotalPrice();
}

// Ограничение выбора игр для покупки 2 игр на одной доске
function limitDoubleGameSelection() {
  if (currentOrderType !== 'double_buy') return;

  const checkedGames = document.querySelectorAll('#buy-games-container input[type="checkbox"]:checked');
  if (checkedGames.length > 2) {
    checkedGames.forEach((game, index) => {
      if (index >= 2) {
        game.checked = false;
      }
    });
  }

  updateTotalPrice();
}

  // Обновление итоговой суммы
function updateTotalPrice() {
  const totalElement = document.getElementById('total-price');
  const summaryElement = document.getElementById('order-summary');

  if (!totalElement || !summaryElement) {
    console.error("Элемент итоговой суммы или элемент сводки не найден");
    return;
  }

  let total = 0;

  if (currentOrderType === 'buy') {
    const selectedGames = document.querySelectorAll('#buy-games-container input[type="checkbox"]:checked');
    const selectedGoods = document.querySelectorAll('#additional-goods-container input[type="checkbox"]:checked');

    selectedGames.forEach(game => {
      const price = parseFloat(game.dataset.price.replace(',', '.')) || 0;
      total += price;
    });

    selectedGoods.forEach(good => {
      const price = parseFloat(good.dataset.price.replace(',', '.')) || 0;
      total += price;
    });

    summaryElement.style.display = 'block';
  }
  else if (currentOrderType === 'double_buy') {
    const selectedGames = document.querySelectorAll('#buy-games-container input[type="checkbox"]:checked');
    const selectedGoods = document.querySelectorAll('#additional-goods-container input[type="checkbox"]:checked');

    selectedGames.forEach(game => {
      const price = parseFloat(game.dataset.price.replace(',', '.')) || 0;
      total += price;
    });

    selectedGoods.forEach(good => {
      const price = parseFloat(good.dataset.price.replace(',', '.')) || 0;
      total += price;
    });

    summaryElement.style.display = 'block';
  }
  else if (currentOrderType === 'rent') {
    const rentOption = document.getElementById('rent-options');
    if (rentOption && rentOption.value) {
      const option = rentOption.options[rentOption.selectedIndex];
      if (option) {
        total = parseFloat(option.dataset.price) || 0;
        summaryElement.style.display = 'block';
      } else {
        summaryElement.style.display = 'none';
      }
    } else {
      summaryElement.style.display = 'none';
    }
  } else {
    summaryElement.style.display = 'none';
  }

  totalElement.textContent = formatPrice(total);
}

// Отправка формы
function submitOrder(event) {
  event.preventDefault();
  clearErrorMessages();
  let isValid = true;

  // Проверка чекбокса политики конфиденциальности
  const privacyCheckbox = document.getElementById('privacy-policy');
  if (!privacyCheckbox || !privacyCheckbox.checked) {
    const privacyError = document.getElementById('privacy-error');
    if (privacyError) {
      privacyError.style.display = 'block';
    }
    showError('privacy-error', 'Вы должны согласиться с политикой конфиденциальности');
    isValid = false;
  }

  // Валидация основных полей
  const name = document.getElementById('name');
  if (!name.value.trim()) {
    showError('name-error', 'Пожалуйста, введите ваше имя');
    isValid = false;
  }

  const phone = document.getElementById('phone');
  if (!phone.value.trim() || !validatePhone(phone.value)) {
    showError('phone-error', 'Пожалуйста, введите корректный номер телефона');
    isValid = false;
  }

  const orderType = document.getElementById('order-type');
  if (!orderType.value) {
    showError('order-type-error', 'Пожалуйста, выберите тип заказа');
    isValid = false;
  }

  // Валидация только для выбранного типа заказа
  if (orderType.value === 'buy') {
    const selectedGames = document.querySelectorAll('#buy-games-container input[type="checkbox"]:checked');
    const selectedGoods = document.querySelectorAll('#additional-goods-container input[type="checkbox"]:checked');

    // Проверка на наличие хотя бы одного выбранного товара (игры или дополнительного товара)
    if (selectedGames.length === 0 && selectedGoods.length === 0) {
      showError('form-error', 'Пожалуйста, выберите хотя бы одну игру или дополнительный товар для покупки');
      isValid = false;
    }

    const address = document.getElementById('delivery-address');
    if (!address.value.trim()) {
      showError('address-error', 'Пожалуйста, введите адрес доставки');
      isValid = false;
    }
  }
  else if (orderType.value === 'double_buy') {
    const selectedGames = document.querySelectorAll('#buy-games-container input[type="checkbox"]:checked');
    const selectedGoods = document.querySelectorAll('#additional-goods-container input[type="checkbox"]:checked');

    // Проверка на наличие ровно двух выбранных игр
    if (selectedGames.length !== 2) {
      showError('form-error', 'Пожалуйста, выберите ровно 2 игры для покупки на одной доске');
      isValid = false;
    }

    const address = document.getElementById('delivery-address');
    if (!address.value.trim()) {
      showError('address-error', 'Пожалуйста, введите адрес доставки');
      isValid = false;
    }
  }
  else if (orderType.value === 'rent') {
    const rentOption = document.getElementById('rent-options');
    if (!rentOption.value) {
      showError('rent-options-error', 'Пожалуйста, выберите тип аренды');
      isValid = false;
    }

    const selectedGames = document.querySelectorAll('#rent-games-container input[type="checkbox"]:checked');
    if (selectedGames.length === 0) {
      showError('form-error', 'Пожалуйста, выберите хотя бы одну игру для аренды');
      isValid = false;
    }
    else if (selectedGames.length !== maxSelectableGames) {
      showError('form-error', `Вы выбрали ${selectedGames.length} игру(ы), но ваш тип аренды требует выбрать ровно ${maxSelectableGames} игру(ы).`);
      isValid = false;
    }

    const date = document.getElementById('rent-date');
    if (!date.value) {
      showError('date-error', 'Пожалуйста, выберите дату аренды');
      isValid = false;
    }

    const address = document.getElementById('rent-address');
    if (!address.value.trim()) {
      showError('rent-address-error', 'Пожалуйста, введите адрес доставки');
      isValid = false;
    }
  }

  if (!isValid) {
    return false;
  }

  submitFormData();
  return false;
}

// Отправка данных формы на сервер
function submitFormData() {
  const form = document.getElementById('orderForm');
  const formData = new FormData(form);
  const submitBtn = document.getElementById('submit-btn');
  
  // Явно добавляем адрес доставки (скрытые поля не попадают в FormData автоматически)
  if (currentOrderType === 'buy' || currentOrderType === 'double_buy') {
    const deliveryAddress = document.getElementById('delivery-address');
    if (deliveryAddress) {
      formData.append('delivery_address', deliveryAddress.value);
      console.log('[DEBUG] delivery_address appended:', deliveryAddress.value);
    }
  }
  else if (currentOrderType === 'rent') {
    const rentAddress = document.getElementById('rent-address');
    if (rentAddress) {
      formData.append('rent_address', rentAddress.value);
      console.log('[DEBUG] rent_address appended:', rentAddress.value);
    }
  }

  // Добавляем выбранные игры в зависимости от типа заказа
  if (currentOrderType === 'buy' || currentOrderType === 'double_buy') {
    const selectedGames = document.querySelectorAll('#buy-games-container input[type="checkbox"]:checked');
    selectedGames.forEach(game => {
      formData.append('buy_games', game.value);
    });

    const selectedGoods = document.querySelectorAll('#additional-goods-container input[type="checkbox"]:checked');
    selectedGoods.forEach(good => {
      formData.append('additional_goods', good.value);
    });
  }
  else if (currentOrderType === 'rent') {
    const selectedGames = document.querySelectorAll('#rent-games-container input[type="checkbox"]:checked');
    selectedGames.forEach(game => {
      formData.append('rent_games', game.value);
    });
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Отправка...';

  fetch(form.action, {
    method: 'POST',
    body: formData,
    headers: {
      'X-CSRFToken': formData.get('csrfmiddlewaretoken'),
      'X-Requested-With': 'XMLHttpRequest'
    }
  })
  .then(response => {
    if (!response.ok) {
      return response.json().then(err => { throw err; });
    }
    return response.json();
  })
  .then(data => {
    if (data.success) {
      // Показываем модальное окно поздравления
      const successModal = document.getElementById('successModal');
      if (successModal) {
        successModal.style.display = 'block';
      }

      // Закрываем основное модальное окно
      closeModal();
    } else {
      showError('form-error', data.message || 'Произошла ошибка при оформлении заказа');
    }
  })
  .catch(error => {
    console.error('Error:', error);
    if (error.message) {
      showError('form-error', error.message);
    } else {
      showError('form-error', 'Произошла ошибка при отправке заказа. Пожалуйста, попробуйте позже.');
    }
  })
  .finally(() => {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Оформить заказ';
  });
}

// Функция для закрытия модального окна поздравления
window.closeSuccessModal = function() {
  const successModal = document.getElementById('successModal');
  if (successModal) {
    successModal.style.display = 'none';
  }
};

// Функция для форматирования цены
function formatPrice(price) {
  return parseInt(price).toLocaleString('ru-RU');
}

// Инициализация формы при загрузке
document.addEventListener('DOMContentLoaded', function() {
  const modal = document.getElementById('orderModal');

  window.closeModal = function() {
    if (modal) {
      modal.style.display = 'none';
      document.body.style.overflow = 'auto';
      resetForm();
    }
  };

  window.openOrderModal = function(productId = null, productType = 'buy', rentOption = null) {
    if (modal) {
      modal.style.display = 'block';
      document.body.style.overflow = 'hidden';

      // Устанавливаем тип заказа в зависимости от типа товара
      const orderTypeSelect = document.getElementById('order-type');
      if (orderTypeSelect) {
        orderTypeSelect.value = productType;
        toggleOrderType(productType);
      }

      // Выбираем текущий товар, если productId предоставлен
      if (productId) {
        if (productType === 'buy') {
          const buyGamesContainer = document.getElementById('buy-games-container');
          if (buyGamesContainer) {
            const checkboxes = buyGamesContainer.querySelectorAll('input[type="checkbox"]');
            checkboxes.forEach(checkbox => {
              if (checkbox.value === productId) {
                checkbox.checked = true;
              } else {
                checkbox.checked = false;
              }
            });
          }
        } else if (productType === 'rent') {
          const rentGamesContainer = document.getElementById('rent-games-container');
          if (rentGamesContainer) {
            const checkboxes = rentGamesContainer.querySelectorAll('input[type="checkbox"]');
            checkboxes.forEach(checkbox => {
              if (checkbox.value === productId) {
                checkbox.checked = true;
              } else {
                checkbox.checked = false;
              }
            });
          }

          // Устанавливаем опцию аренды, если она передана
          if (rentOption) {
            const rentOptionsSelect = document.getElementById('rent-options');
            if (rentOptionsSelect) {
              rentOptionsSelect.value = rentOption;
              updateRentLimits();
            }
          }
        } else if (productType === 'additional') {
          const additionalGoodsContainer = document.getElementById('additional-goods-container');
          if (additionalGoodsContainer) {
            const checkboxes = additionalGoodsContainer.querySelectorAll('input[type="checkbox"]');
            checkboxes.forEach(checkbox => {
              if (checkbox.value === productId) {
                checkbox.checked = true;
              } else {
                checkbox.checked = false;
              }
            });
          }
        }
      }

      const summaryElement = document.getElementById('order-summary');
      if (summaryElement) {
        summaryElement.style.display = 'none';
      }
      updateTotalPrice();
    }
  };


  // Обработчик клика на изображения в разделе покупки
  const buyGameImages = document.querySelectorAll('#buy-games-container .game-card-modal img');
  buyGameImages.forEach(img => {
    img.addEventListener('click', function() {
      const checkbox = this.closest('.game-card-modal').querySelector('input[type="checkbox"]');
      if (checkbox) {
        checkbox.checked = !checkbox.checked;
        limitDoubleGameSelection();
        updateTotalPrice();
      }
    });
  });

  // Обработчик клика на изображения в разделе аренды
  const rentGameImages = document.querySelectorAll('#rent-games-container .game-card-modal img');
  rentGameImages.forEach(img => {
    img.addEventListener('click', function() {
      const checkbox = this.closest('.game-card-modal').querySelector('input[type="checkbox"]');
      if (checkbox && !checkbox.disabled) {
        checkbox.checked = !checkbox.checked;
        limitGameSelection();
        updateTotalPrice();
      }
    });
  });

  const additionalGoodsImages = document.querySelectorAll('#additional-goods-container .game-card-modal img');
  additionalGoodsImages.forEach(img => {
    img.addEventListener('click', function() {
      const checkbox = this.closest('.game-card-modal').querySelector('input[type="checkbox"]');
      if (checkbox) {
        checkbox.checked = !checkbox.checked;
        updateTotalPrice();
      }
    });
  });

  const buyGamesContainer = document.getElementById('buy-games-container');
  if (buyGamesContainer) {
    buyGamesContainer.addEventListener('change', function(e) {
      if (e.target.type === 'checkbox') {
        limitDoubleGameSelection();
        updateTotalPrice();
      }
    });
  }

  const additionalGoodsContainer = document.getElementById('additional-goods-container');
  if (additionalGoodsContainer) {
    additionalGoodsContainer.addEventListener('change', function(e) {
      if (e.target.type === 'checkbox') {
        updateTotalPrice();
      }
    });
  }

  const rentGamesContainer = document.getElementById('rent-games-container');
  if (rentGamesContainer) {
    rentGamesContainer.addEventListener('change', function(e) {
      if (e.target.type === 'checkbox') {
        limitGameSelection.call(e.target);
        updateTotalPrice();
      }
    });
  }

  const form = document.getElementById('orderForm');
  if (form) {
    form.addEventListener('change', function() {
      updateTotalPrice();
    });
  }

  // Обработчик изменения селекта аренды
  const rentOptionsSelect = document.getElementById('rent-options');
  if (rentOptionsSelect) {
    rentOptionsSelect.addEventListener('change', function() {
      updateRentLimits();
    });
  }

  const dateInput = document.getElementById('rent-date');
  if (dateInput) {
    const today = new Date();
    const minDate = new Date();
    minDate.setDate(today.getDate() + 1);
    dateInput.min = minDate.toISOString().split('T')[0];

    const defaultDate = new Date();
    defaultDate.setDate(today.getDate() + 1);
    dateInput.value = defaultDate.toISOString().split('T')[0];
  }

  // Удаляем обработчики invalid, так как валидация теперь полностью через JavaScript
  const rentDateInput = document.getElementById('rent-date');
  if (rentDateInput) {
    rentDateInput.removeAttribute('required');
  }

  const rentAddressInput = document.getElementById('rent-address');
  if (rentAddressInput) {
    rentAddressInput.removeAttribute('required');
  }

  const deliveryAddressInput = document.getElementById('delivery-address');
  if (deliveryAddressInput) {
    deliveryAddressInput.removeAttribute('required');
  }
});

// Функция для отображения блоков информации
window.showInfo = function(event, id) {
  const activeButton = event ? event.currentTarget : null;
  const arrow = activeButton ? activeButton.querySelector('.arrow_accorderon') : null;
  const selectedBlock = document.getElementById(id);

  if (selectedBlock) {
    // Проверяем, открыт ли блок
    const isBlockVisible = selectedBlock.style.display === 'block';

    // Закрываем все блоки и сбрасываем стрелки
    const allBlocks = document.querySelectorAll('.info-block');
    allBlocks.forEach(block => {
      block.style.display = 'none';
    });

    const allArrows = document.querySelectorAll('.arrow_accorderon');
    allArrows.forEach(arr => {
      arr.classList.remove('active');
    });

    // Если блок был закрыт, открываем его
    if (!isBlockVisible) {
      selectedBlock.style.display = 'block';
      if (arrow) arrow.classList.add('active');

      // Плавный скролл к блоку на мобильных
      if (window.innerWidth <= 992) {
        setTimeout(() => {
          selectedBlock.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
      }
    }
  }
};


// Бургер-меню функциональность
document.addEventListener('DOMContentLoaded', function() {
  // Навигационное меню
  const burgerMenuNav = document.getElementById('burgerMenuNav');
  const mobileMenuNav = document.getElementById('mobileMenuNav');

  if (burgerMenuNav && mobileMenuNav) {
    burgerMenuNav.addEventListener('click', function() {
      this.classList.toggle('toggle');
      mobileMenuNav.classList.toggle('active');

      // Toggle body scroll
      if (mobileMenuNav.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = 'auto';
      }
    });
  }

  // Меню в подвале
  const burgerMenuFooter = document.getElementById('burgerMenuFooter');
  const mobileMenuFooter = document.getElementById('mobileMenuFooter');

  if (burgerMenuFooter && mobileMenuFooter) {
    burgerMenuFooter.addEventListener('click', function() {
      this.classList.toggle('toggle');
      mobileMenuFooter.classList.toggle('active');

      // Toggle body scroll
      if (mobileMenuFooter.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = 'auto';
      }
    });
  }
});


// Таймер обратного отсчёта в блоке со скидкой
document.addEventListener('DOMContentLoaded', function() {
  const timers = document.querySelectorAll('.discount-banner-timer');
  if (!timers.length) return;

  timers.forEach(function(timer) {
    const deadlineValue = timer.dataset.deadline;
    if (!deadlineValue) return;

    // Дата окончания акции — конец дня по локальному времени
    const deadline = new Date(deadlineValue + 'T23:59:59');
    if (isNaN(deadline.getTime())) return;

    const daysEl = timer.querySelector('[data-unit="days"]');
    const hoursEl = timer.querySelector('[data-unit="hours"]');
    const minutesEl = timer.querySelector('[data-unit="minutes"]');
    if (!daysEl || !hoursEl || !minutesEl) return;

    const pad = (value) => String(value).padStart(2, '0');
    let intervalId;

    function updateTimer() {
      const diff = deadline - new Date();

      if (diff <= 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        clearInterval(intervalId);
        return;
      }

      const totalMinutes = Math.floor(diff / 60000);
      daysEl.textContent = pad(Math.floor(totalMinutes / 1440));
      hoursEl.textContent = pad(Math.floor((totalMinutes % 1440) / 60));
      minutesEl.textContent = pad(totalMinutes % 60);
    }

    updateTimer();
    intervalId = setInterval(updateTimer, 60000);
  });
});

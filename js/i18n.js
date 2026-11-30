/* ==========================================================================
   i18n JS — O'zbek (UZ) va Rus (RU) tillari o'rtasida almashtirish.
   ========================================================================== */

const LANG_KEY = 'nom_lang';

const UZ_TO_RU = {
  'Krossovkalar': 'Кроссовки',
  'Klassik': 'Классика',
  'Botinkalar': 'Ботинки',
  'Sandallar': 'Сандалии',
  'Yangi': 'Новинки',
  'Sale': 'Скидки',
  'Yangi mavsum': 'Новый сезон',
  'Har qadamda ishonch.': 'Уверенность в каждом шаге.',
  'Katalogni koʻrish': 'Смотреть каталог',
  'Katalogga oʻtish': 'Перейти в каталог',
  'Yangi kelganlar': 'Новые поступления',
  'Mashhur modellar': 'Популярные модели',
  'Barchasini koʻrish': 'Смотреть все',
  'Toifalar': 'Категории',
  'Maʼlumot': 'Информация',
  'Aloqa': 'Контакты',
  'Biz haqimizda': 'О нас',
  'Yetkazib berish va toʻlov': 'Доставка и оплата',
  'Qaytarish shartlari': 'Условия возврата',
  'Maxfiylik siyosati': 'Политика конфиденциальности',
  'Foydalanish shartlari': 'Условия использования',
  'Bosh sahifa': 'Главная',
  'Katalog': 'Каталог',
  'Savat': 'Корзина',
  'Sevimlilar': 'Избранное',
  'Kirish': 'Войти',
  'Profil': 'Профиль',
  'Savatga qoʻshish': 'Добавить в корзину',
  'Buyurtma berish': 'Оформить заказ',
  'Buyurtmani tasdiqlash': 'Подтвердить заказ',
  'Buyurtmangiz': 'Ваш заказ',
  'Mahsulotlar': 'Товары',
  'Yetkazib berish': 'Доставка',
  'Bepul': 'Бесплатно',
  'Jami': 'Итого',
  'Sharhlar va baholar': 'Отзывы и оценки',
  'Sharh qoldirish': 'Оставить отзыв',
  'Sharh yuborish': 'Отправить отзыв',
  'Oʻxshash mahsulotlar': 'Похожие товары',
  'Oʻlchamni tanlang': 'Выберите размер',
  'Oʻlchamlar jadvali': 'Таблица размеров',
  'Mening profilim': 'Мой профиль',
  'Mening buyurtmalarim': 'Мои заказы',
  'Chiqish': 'Выйти',
  'Saqlash': 'Сохранить',
  'Tozalash': 'Сбросить',
  'Filtr': 'Фильтр',
};

const PLACEHOLDER_RU = {
  'Model yoki brend boʻyicha qidirish...': 'Поиск по модели или бренду...',
  'ASIL10 yoki YANGI50': 'ASIL10 или YANGI50',
};

export function getCurrentLang() {
  return localStorage.getItem(LANG_KEY) === 'ru' ? 'ru' : 'uz';
}

export function initLanguageSwitcher() {
  const actions = document.querySelector('.header-actions');
  if (!actions) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'icon-btn';
  btn.style.fontSize = 'var(--text-small-size)';
  btn.style.fontWeight = 'var(--weight-semibold)';
  btn.setAttribute('aria-label', 'Tilni almashtirish (UZ / RU)');

  const updateBtnLabel = (lang) => {
    btn.textContent = lang === 'ru' ? 'UZ' : 'RU';
  };

  btn.addEventListener('click', () => {
    const next = getCurrentLang() === 'ru' ? 'uz' : 'ru';
    localStorage.setItem(LANG_KEY, next);
    applyLanguage(next);
    updateBtnLabel(next);
  });

  const burger = actions.querySelector('.header-actions__burger');
  actions.insertBefore(btn, burger || null);

  const initialLang = getCurrentLang();
  updateBtnLabel(initialLang);
  if (initialLang === 'ru') {
    applyLanguage('ru');
  }
}

function applyLanguage(lang) {
  document.documentElement.lang = lang;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;

  while ((node = walker.nextNode())) {
    const raw = node.nodeValue;
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (!node.__uzOrig) {
      node.__uzOrig = trimmed;
    }

    if (lang === 'ru' && UZ_TO_RU[node.__uzOrig]) {
      node.nodeValue = raw.replace(trimmed, UZ_TO_RU[node.__uzOrig]);
    } else if (lang === 'uz' && node.__uzOrig && trimmed !== node.__uzOrig) {
      node.nodeValue = raw.replace(trimmed, node.__uzOrig);
    }
  }

  document.querySelectorAll('input[placeholder]').forEach((input) => {
    if (!input.dataset.uzPlaceholder) {
      input.dataset.uzPlaceholder = input.placeholder;
    }
    const orig = input.dataset.uzPlaceholder;
    input.placeholder = lang === 'ru' && PLACEHOLDER_RU[orig] ? PLACEHOLDER_RU[orig] : orig;
  });
}

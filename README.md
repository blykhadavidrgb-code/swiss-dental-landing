# Swiss Dental Design Studio — Event Landing

Лендінг події на Цюрихському озері (12.09.2026), зверстаний за макетом Figma.

## 🔗 Подивитися онлайн
- **Німецька версія (DE):** https://blykhadavidrgb-code.github.io/swiss-dental-landing/
- **Англійська версія (EN):** https://blykhadavidrgb-code.github.io/swiss-dental-landing/en/
- **UI-кіт сайту:** https://blykhadavidrgb-code.github.io/swiss-dental-landing/ui-kit.html — кольори, типографіка та всі інтерактивні елементи в усіх станах

Сайт публікується через GitHub Pages з гілки `gh-pages`, тому оновлення треба пушити і в неї.

## Структура

- `index.html` — німецька версія (DE)
- `en/index.html` — англійська версія (EN)
- `datenschutz.html`, `rechtlicher-hinweis.html`, `en/privacy-policy.html`, `en/legal-notice.html` — юридичні сторінки
- `404.html`, `en/404.html` — сторінка помилки
- `ui-kit.html` — UI-кіт (використовує ті самі `css/style.css`)
- `css/style.css`, `js/main.js` — спільні стилі та скрипт (без фреймворків і збірки)
- `assets/` — зображення та іконки з макета

Відкрити: просто `index.html` у браузері або будь-який статичний хостинг.

## Що треба доробити
- Шрифт HelveticaNeueCyr (комерційний): покласти ліцензовані `HelveticaNeueCyr-{Light,Roman,Medium,Bold}.woff2` у `assets/fonts/` і додати їх у `@font-face` в `css/style.css`. Поки що працює системний fallback (Helvetica Neue / Arial).
- Форма: підключити відправку заявок (місце позначене `TODO` у `js/main.js`).

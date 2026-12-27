# Миграция Pustota.fm: Aegea → Hugo + GitLab Pages

**Дата составления:** 2026-05-19  
**Автор блога:** Мирра Трубникова  
**Текущий движок:** Aegea (PHP + MariaDB)  
**Целевая платформа:** Hugo + GitLab Pages

---

## Состояние на старте

| Параметр | Значение |
|---|---|
| Постов в БД | 90 (IDs 1–90) |
| Постов в MD-экспорте | 78 (IDs 13–90) |
| Постов восстановлено из SQL | 12 (IDs 1–12) |
| Черновиков / скрытых | 0 |
| Тегов | 14 |
| Медиафайлы | userpic (4 jpg), audio/video — пусто |
| Комментарии в БД | есть (не мигрируют — платформа статическая) |

---

## Структура Hugo-проекта (готово)

```
hugo-site/
├── .gitignore
├── .gitlab-ci.yml          ← CI/CD: сборка и деплой на GitLab Pages
├── hugo.toml               ← конфиг сайта
├── MIGRATION.md            ← этот файл
├── content/
│   └── posts/              ← 90 постов в формате Hugo Markdown
│       ├── 2021-01-21-budet-goret-poka-ne-dogorit.md
│       └── ...             ← формат имени: YYYY-MM-DD-slug.md
├── static/
│   └── pictures/
│       └── userpic/        ← аватар автора (4 jpg)
└── themes/
    └── pustota/
        ├── layouts/
        │   ├── _default/
        │   │   ├── baseof.html   ← базовый шаблон
        │   │   ├── list.html     ← список постов / архив по тегу
        │   │   └── single.html   ← страница поста
        │   └── index.html        ← главная
        ├── static/
        │   └── css/style.css     ← минималистичная типографика
        └── theme.toml
```

### Формат frontmatter поста

```yaml
---
title: "Прокрастинация"
date: 2021-06-20T19:00:00Z
slug: "prokrastinaciya"
tags:
  - "мир живых людей"
draft: false
---
```

---

## Пошаговый план миграции

### Шаг 1 — Установить Hugo локально

```bash
# macOS
brew install hugo

# Проверить
hugo version
```

Минимальная версия: **0.110.0** (указана в theme.toml).

---

### Шаг 2 — Локально проверить сборку

```bash
cd hugo-site
hugo server -D

# Открыть в браузере: http://localhost:1313
```

Проверить:
- [ ] Главная загружается, список постов отображается
- [ ] Посты открываются, текст читаем
- [ ] Теги работают (`/tags/заметки/`)
- [ ] Пагинация работает (по 10 постов)
- [ ] Навигация между постами работает
- [ ] Мобильный вид нормальный

---

### Шаг 3 — Создать репозиторий на GitLab

1. Зайти на [gitlab.com](https://gitlab.com) → **New project → Create blank project**
2. Имя: `pustota-fm` (или любое)
3. Visibility: **Private** (рекомендуется на старте)
4. **Не** инициализировать с README

---

### Шаг 4 — Залить код

```bash
cd hugo-site

git init
git add .
git commit -m "feat: initial Hugo migration from Aegea"

git remote add origin git@gitlab.com:YOUR_USERNAME/pustota-fm.git
git push -u origin main
```

---

### Шаг 5 — Включить GitLab Pages

1. В репозитории: **Settings → Pages**
2. Убедиться, что CI/CD pipeline запустился (**CI/CD → Pipelines**)
3. После успешной сборки сайт будет доступен по адресу:
   ```
   https://YOUR_USERNAME.gitlab.io/pustota-fm/
   ```

---

### Шаг 6 — Подключить свой домен pustota-fm.ru

1. В GitLab: **Settings → Pages → New Domain**
2. Добавить домен: `pustota-fm.ru`
3. GitLab выдаст TXT-запись для верификации и A/CNAME для DNS

**Настройки DNS у регистратора:**

| Тип | Имя | Значение |
|---|---|---|
| A | `@` | `35.185.44.232` (IP GitLab Pages) |
| CNAME | `www` | `YOUR_USERNAME.gitlab.io` |
| TXT | `@` | значение от GitLab для верификации |

4. Обновить `hugo.toml`:
   ```toml
   baseURL = "https://pustota-fm.ru/"
   ```

5. SSL: GitLab автоматически выпускает Let's Encrypt после верификации домена

---

### Шаг 7 — Финальная проверка на продакшене

- [ ] Сайт открывается по `https://pustota-fm.ru`
- [ ] HTTP → HTTPS редирект работает
- [ ] Все посты доступны по прежним URL (slug'и сохранены из Aegea)
- [ ] Теги работают
- [ ] Мобильный вид
- [ ] RSS-лента: `https://pustota-fm.ru/index.xml`

---

## Что не мигрирует (и как решить)

| Функция | Статус | Альтернатива |
|---|---|---|
| Комментарии | ❌ нет | Telegram-кнопка «написать автору», или [giscus](https://giscus.app) через GitHub Discussions |
| Счётчики чтений | ❌ нет | [Plausible](https://plausible.io) (приватная аналитика) или [Umami](https://umami.is) (self-hosted) |
| Поиск | ❌ нет | [Pagefind](https://pagefind.app) — статический поиск, работает без сервера |
| Черновики | ⚠️ через `draft: true` | Локальный `hugo server -D`, в git не пушить |
| Авторизация | ❌ нет | Не нужна для публичного блога |

---

## Workflow публикации нового поста

```bash
# 1. Создать файл
hugo new content posts/2026-05-20-nazvaniye-posta.md

# 2. Написать текст, в frontmatter поставить draft: false

# 3. Закоммитить и запушить
git add content/posts/2026-05-20-nazvaniye-posta.md
git commit -m "feat: add post 'Название поста'"
git push
# → GitLab CI автоматически пересобирает сайт (~30 сек)
```

---

## Резервное копирование

Бэкап всего проекта (SQL + MD + исходники + Hugo):
```
~/Desktop/PustotaFM_backup_2026-05-19.tar.gz  (2.8 MB)
```

Перенести на внешний HDD. Для будущих бэкапов:
```bash
tar -czf ~/Desktop/PustotaFM_backup_$(date +%Y-%m-%d).tar.gz \
    ~/Desktop/PustotaFM/
```

---

## Оценка времени

| Шаг | Время |
|---|---|
| Установка Hugo + локальная проверка | 15–20 мин |
| Создание репозитория + первый push | 10 мин |
| Включение GitLab Pages | 5 мин |
| Подключение домена + DNS | 5 мин + до 24ч на TTL |
| Полная проверка продакшена | 15–20 мин |
| **Итого** | **~1 час активной работы + ожидание DNS** |

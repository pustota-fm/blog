// Поиск на Lunr с русским стеммингом: индекс собирает Hugo (index.json)
(async function () {
  const SNIPPET_LENGTH = 240;
  const container = document.getElementById('search-results');
  const input = document.getElementById('query');
  const query = (new URLSearchParams(location.search).get('query') || '').trim();

  input.value = query;
  if (!query) {
    input.focus();
    return;
  }

  function showMessage(text) {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    container.replaceChildren(paragraph);
  }

  function getWords(text) {
    return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  }

  // Слово ищем дважды: по основе («фигма» найдёт «фигме») и по началу («фиг»)
  function findNotes(notes, words) {
    const index = lunr(function () {
      this.use(lunr.multiLanguage('en', 'ru'));
      this.ref('uri');
      this.field('title', { boost: 10 });
      this.field('tags', { boost: 5 });
      this.field('content');
      notes.forEach((note) => this.add(note));
    });
    const byUri = new Map(notes.map((note) => [note.uri, note]));
    return index.query(function (q) {
      words.forEach(function (word) {
        q.term(word, { boost: 10 });
        q.term(word, { usePipeline: false, wildcard: lunr.Query.wildcard.TRAILING });
      });
    }).map((result) => byUri.get(result.ref));
  }

  function getFragment(content, words) {
    const text = content.replace(/\s+/g, ' ').trim();
    const lower = text.toLowerCase();
    const found = words.map((word) => lower.indexOf(word)).filter((at) => at >= 0);
    const at = found.length ? Math.min(...found) : 0;
    const start = at > 80 ? text.indexOf(' ', at - 80) + 1 : 0;
    const end = start + SNIPPET_LENGTH;
    return (start ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
  }

  function appendHighlighted(element, text, words) {
    const pattern = new RegExp('(' + words.join('|') + ')', 'giu');
    text.split(pattern).forEach(function (part, i) {
      if (i % 2 === 0) return element.append(part);
      const mark = document.createElement('mark');
      mark.textContent = part;
      element.append(mark);
    });
  }

  function renderNote(note, words) {
    const box = document.createElement('div');
    const title = document.createElement('h1');
    const link = document.createElement('a');
    const text = document.createElement('p');
    const meta = document.createElement('div');
    box.className = 'e2-note-snippet';
    link.href = note.uri;
    appendHighlighted(link, note.title, words);
    title.append(link);
    appendHighlighted(text, getFragment(note.content, words), words);
    meta.className = 'e2-note-meta';
    meta.textContent = [note.date, ...note.tags].join(' · ');
    box.append(title, text, meta);
    return box;
  }

  try {
    const response = await fetch(container.dataset.index);
    if (!response.ok) throw new Error(`index.json: ${response.status}`);
    const words = getWords(query);
    const notes = words.length ? findNotes(await response.json(), words) : [];
    if (!notes.length) return showMessage('Ничего не найдено.');
    container.replaceChildren(...notes.map((note) => renderNote(note, words)));
  } catch (error) {
    console.error('Search failed:', error);
    showMessage('Поиск не загрузился. Обнови страницу.');
  }
})();

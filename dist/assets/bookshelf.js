const controls = document.querySelector('.shelf-controls');
const query = document.querySelector('#book-query');
const genre = document.querySelector('#book-genre');
const tally = document.querySelector('.shelf-count');
const books = [...document.querySelectorAll('.shelf')].map((entry) => ({
  entry,
  text: [...entry.querySelectorAll('.shelf-title, .shelf-author')]
    .map((node) => node.textContent.toLowerCase()).join(' '),
  genre: entry.querySelector('.shelf-category').textContent,
}));

function filterShelf() {
  const terms = query.value.trim().toLowerCase().split(/\s+/);
  let count = 0;

  for (const book of books) {
    const matchesGenre = !genre.value || book.genre === genre.value;
    const matchesQuery = terms.every((term) => book.text.includes(term));
    book.entry.hidden = !(matchesGenre && matchesQuery);
    if (!book.entry.hidden) count += 1;
  }

  tally.textContent = count === 0 ? 'No matching books' : `${count} ${count === 1 ? 'book' : 'books'}`;
}

query.addEventListener('input', filterShelf);
genre.addEventListener('change', filterShelf);
filterShelf();
controls.hidden = false;

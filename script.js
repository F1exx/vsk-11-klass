const form = document.getElementById('bookingForm');
const bookingList = document.getElementById('bookingList');
const message = document.getElementById('message');
const filterDate = document.getElementById('filterDate');
const clearFilter = document.getElementById('clearFilter');
const stats = document.getElementById('stats');

const today = new Date().toISOString().split('T')[0];
document.getElementById('date').min = today;
filterDate.min = today;

function getBookings() {
  return JSON.parse(localStorage.getItem('sportaRezervacijas') || '[]');
}

function saveBookings(bookings) {
  localStorage.setItem('sportaRezervacijas', JSON.stringify(bookings));
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = `message ${type}`;
}

function formatStats(bookings) {
  stats.textContent = `Kopā rezervācijas: ${bookings.length}`;
}

function renderBookings() {
  const bookings = getBookings().sort((a, b) => {
    const first = `${a.date} ${a.time}`;
    const second = `${b.date} ${b.time}`;
    return first.localeCompare(second);
  });

  const filtered = filterDate.value
    ? bookings.filter(booking => booking.date === filterDate.value)
    : bookings;

  formatStats(bookings);
  bookingList.innerHTML = '';

  if (filtered.length === 0) {
    bookingList.innerHTML = '<div class="empty">Nav atrastu rezervāciju.</div>';
    return;
  }

  filtered.forEach((booking, index) => {
    const card = document.createElement('article');
    card.className = 'booking';
    card.innerHTML = `
      <h3>${booking.sport}</h3>
      <p><strong>Rezervēja:</strong> ${booking.name} (${booking.className})</p>
      <p><strong>Datums:</strong> ${booking.date}</p>
      <p><strong>Laiks:</strong> ${booking.time}</p>
      <p><strong>Zāle:</strong> ${booking.hall}</p>
      <p class="meta">Rezervācija saglabāta pārlūkā ar localStorage.</p>
      <div class="actions">
        <button data-id="${booking.id}" class="secondary deleteBtn">Dzēst rezervāciju</button>
      </div>
    `;
    bookingList.appendChild(card);
  });

  document.querySelectorAll('.deleteBtn').forEach(button => {
    button.addEventListener('click', event => {
      const id = Number(event.target.dataset.id);
      const updated = getBookings().filter(booking => booking.id !== id);
      saveBookings(updated);
      renderBookings();
    });
  });
}

form.addEventListener('submit', event => {
  event.preventDefault();

  const booking = {
    id: Date.now(),
    name: document.getElementById('name').value.trim(),
    className: document.getElementById('className').value.trim(),
    sport: document.getElementById('sport').value,
    date: document.getElementById('date').value,
    time: document.getElementById('time').value,
    hall: document.getElementById('hall').value,
  };

  if (!booking.name || !booking.className || !booking.sport || !booking.date || !booking.time || !booking.hall) {
    showMessage('Lūdzu, aizpildi visus laukus.', 'error');
    return;
  }

  const bookings = getBookings();
  const alreadyBooked = bookings.some(item =>
    item.date === booking.date && item.time === booking.time && item.hall === booking.hall
  );

  if (alreadyBooked) {
    showMessage('Izvēlētais laiks šajā zālē jau ir rezervēts.', 'error');
    return;
  }

  bookings.push(booking);
  saveBookings(bookings);
  form.reset();
  document.getElementById('date').min = today;
  showMessage('Rezervācija veiksmīgi saglabāta.', 'ok');
  renderBookings();
});

filterDate.addEventListener('input', renderBookings);
clearFilter.addEventListener('click', () => {
  filterDate.value = '';
  renderBookings();
});

renderBookings();

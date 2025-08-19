// Utilities
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function getTrips() {
  return JSON.parse(localStorage.getItem('trips') || '[]');
}
function setTrips(trips) {
  localStorage.setItem('trips', JSON.stringify(trips));
}

// ========== PLAN PAGE LOGIC ==========
const form = document.getElementById('trip-form');
if (form) {
  const destination = document.getElementById('destination');
  const startDate = document.getElementById('startDate');
  const endDate = document.getElementById('endDate');
  const budget = document.getElementById('budget');

  // set min for date inputs to today
  const today = new Date().toISOString().split('T')[0];
  startDate.min = today;
  endDate.min = today;

  function showError(input, message) {
    const small = input.parentElement.querySelector('.error');
    if (small) small.textContent = message || '';
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validate() {
    let ok = true;
    // destination
    if (!destination.value.trim() || destination.value.trim().length < 2) {
      showError(destination, 'Please enter a destination (min 2 characters).');
      ok = false;
    } else showError(destination, '');

    // dates
    if (!startDate.value) { showError(startDate, 'Select a start date.'); ok = false; } else showError(startDate, '');
    if (!endDate.value) { showError(endDate, 'Select an end date.'); ok = false; } else showError(endDate, '');
    if (startDate.value && endDate.value && new Date(endDate.value) < new Date(startDate.value)) {
      showError(endDate, 'End date cannot be before start date.'); ok = false;
    }

    // budget
    const num = Number(budget.value);
    if (isNaN(num) || num < 0) { showError(budget, 'Budget must be 0 or more.'); ok = false; }
    else showError(budget, '');

    return ok;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;

    const trip = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      destination: destination.value.trim(),
      startDate: startDate.value,
      endDate: endDate.value,
      budget: Number(budget.value).toFixed(2),
      notes: document.getElementById('notes').value.trim()
    };

    const trips = getTrips();
    trips.push(trip);
    setTrips(trips);

    form.reset();
    alert('Trip saved! Go to "My Itineraries" to view.');
  });
}

// ========== ITINERARIES PAGE LOGIC ==========
const list = document.getElementById('itinerary-list');
if (list) {
  const trips = getTrips();
  if (!trips.length) {
    list.innerHTML = '<p style="color:#94a3b8">No trips yet. Add one from the <a href="plan.html">Plan Trip</a> page.</p>';
  } else {
    trips.forEach((trip, idx) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <h3>${escapeHtml(trip.destination)}</h3>
        <p><strong>Dates:</strong> ${escapeHtml(trip.startDate)} to ${escapeHtml(trip.endDate)}</p>
        <p><strong>Budget:</strong> ₹${escapeHtml(trip.budget)}</p>
        <div class="actions">
          <button class="view-btn" data-index="${idx}">View Details</button>
          <button class="delete-btn" data-index="${idx}">Delete</button>
        </div>
      `;
      list.appendChild(card);
    });
  }

  list.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('.view-btn');
    const delBtn = e.target.closest('.delete-btn');
    if (viewBtn) {
      const i = Number(viewBtn.dataset.index);
      openModal(getTrips()[i]);
    } else if (delBtn) {
      const i = Number(delBtn.dataset.index);
      deleteTrip(i);
    }
  });
}

function deleteTrip(index) {
  const trips = getTrips();
  trips.splice(index, 1);
  setTrips(trips);
  location.reload();
}

// Modal behavior
const modal = document.getElementById('modal');
if (modal) {
  const closeBtn = modal.querySelector('.close');
  closeBtn.addEventListener('click', closeModal);
  window.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}

function openModal(trip) {
  if (!modal) return;
  document.getElementById('modal-destination').textContent = trip.destination || '';
  document.getElementById('modal-dates').textContent = `${trip.startDate} to ${trip.endDate}`;
  document.getElementById('modal-budget').textContent = trip.budget;
  document.getElementById('modal-notes').textContent = trip.notes || '—';
  modal.style.display = 'flex';
  modal.setAttribute('aria-hidden', 'false');
}
function closeModal() {
  if (!modal) return;
  modal.style.display = 'none';
  modal.setAttribute('aria-hidden', 'true');
}

// Basic HTML escaping
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
}

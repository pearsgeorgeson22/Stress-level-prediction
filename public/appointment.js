const API_BASE = '/api';

const districts = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", 
  "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", 
  "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", 
  "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", 
  "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", 
  "Thanjavur", "Theni", "Thiruvallur", "Thiruvarur", "Thoothukudi", 
  "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", 
  "Tiruvannamalai", "Vellore", "Viluppuram", "Virudhunagar"
];

// Elements
const selectDistrict = document.getElementById('district-select');
const step2 = document.getElementById('step-2');
const doctorStatusMsg = document.getElementById('doctor-status-msg');
const doctorsList = document.getElementById('doctors-list');
const step3 = document.getElementById('step-3');
const appointmentDate = document.getElementById('appointment-date');
const btnConfirm = document.getElementById('confirm-appointment-btn');
const bookingError = document.getElementById('booking-error');
const backBtn = document.getElementById('back-btn');

let selectedDoctorId = null;
let selectedDoctorDetails = null;

// Populate districts
window.addEventListener('load', () => {
  districts.forEach(d => {
    const opt = document.createElement('option');
    opt.value = d;
    opt.textContent = d;
    selectDistrict.appendChild(opt);
  });

  // Set min date for appointment to tomorrow
  const tmrw = new Date();
  tmrw.setDate(tmrw.getDate() + 1);
  appointmentDate.min = tmrw.toISOString().split('T')[0];
});

selectDistrict.addEventListener('change', async (e) => {
  const district = e.target.value;
  if (!district) {
    step2.classList.add('hidden');
    step3.classList.add('hidden');
    return;
  }

  step2.classList.remove('hidden');
  doctorsList.innerHTML = '';
  doctorStatusMsg.textContent = `Fetching doctors in ${district}...`;
  step3.classList.add('hidden');
  selectedDoctorId = null;

  try {
    const res = await fetch(`${API_BASE}/appointment/doctors/${encodeURIComponent(district)}`);
    const data = await res.json();
    
    if (!res.ok) throw new Error(data.message || 'Error fetching doctors');
    
    if (data.doctors.length === 0) {
      doctorStatusMsg.textContent = `No doctors found in ${district}.`;
      return;
    }

    doctorStatusMsg.textContent = `Select a doctor from the list below:`;
    data.doctors.forEach(doc => {
      const card = document.createElement('div');
      card.className = 'doctor-card';
      card.innerHTML = `
        <h4 class="doc-name">${doc.name}</h4>
        <p class="doc-spec">${doc.specialization}</p>
        <p class="doc-info">🏥 ${doc.hospital_name}</p>
        <p class="doc-info">📍 ${doc.hospital_address}</p>
        <p class="doc-info">📞 ${doc.hospital_phone}</p>
      `;

      card.addEventListener('click', () => {
        document.querySelectorAll('.doctor-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedDoctorId = doc._id;
        selectedDoctorDetails = doc;
        step3.classList.remove('hidden');
        bookingError.textContent = '';
      });

      doctorsList.appendChild(card);
    });

  } catch (err) {
    doctorStatusMsg.textContent = 'Failed to load doctors. Please try again.';
    console.error(err);
  }
});

btnConfirm.addEventListener('click', async () => {
  bookingError.textContent = '';
  const dateStr = appointmentDate.value;
  
  if (!selectedDoctorId) {
    bookingError.textContent = 'Please select a doctor.';
    return;
  }
  if (!dateStr) {
    bookingError.textContent = 'Please select an appointment date.';
    return;
  }

  const token = localStorage.getItem('stress_jwt');
  if (!token) {
    alert('Session expired. Please log in again.');
    window.location.href = 'index.html';
    return;
  }

  btnConfirm.disabled = true;
  btnConfirm.textContent = 'Booking...';

  try {
    const payload = {
      doctor_id: selectedDoctorId,
      appointment_date: dateStr
    };

    const res = await fetch(`${API_BASE}/appointment/book`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || 'Failed to book appointment');
    }

    // Save to session storage for confirmation page
    sessionStorage.setItem('last_appointment', JSON.stringify({
        ...selectedDoctorDetails,
        appointment_date: dateStr
    }));

    window.location.href = 'confirmation.html';

  } catch (err) {
    bookingError.textContent = err.message;
    btnConfirm.disabled = false;
    btnConfirm.textContent = '🔵 Confirm Appointment';
  }
});

backBtn.addEventListener('click', () => {
  window.location.href = 'index.html';
});

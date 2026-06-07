const detailsContainer = document.getElementById('booking-details');
const homeBtn1 = document.getElementById('home-btn');
const homeBtn2 = document.getElementById('main-home-btn');

window.addEventListener('load', () => {
  const dataStr = sessionStorage.getItem('last_appointment');
  if (!dataStr) {
    window.location.href = 'index.html';
    return;
  }

  const data = JSON.parse(dataStr);
  
  // Format the date (assuming YYYY-MM-DD input)
  let formattedDate = data.appointment_date;
  try {
    const d = new Date(data.appointment_date);
    if (!isNaN(d.getTime())) {
      formattedDate = d.toLocaleDateString(undefined, { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    }
  } catch(e) {}

  detailsContainer.innerHTML = `
    <div class="detail-row">
      <div class="detail-label">Doctor Name</div>
      <div class="detail-value">${data.name || data.doctor_name || 'N/A'}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Hospital Name</div>
      <div class="detail-value">${data.hospital_name || 'N/A'}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Address</div>
      <div class="detail-value">${data.hospital_address || 'N/A'}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Appointment Date</div>
      <div class="detail-value" style="font-weight: bold; color: #1976d2;">${formattedDate}</div>
    </div>
    <div class="detail-row" style="border-bottom: none;">
      <div class="detail-label">Contact Number</div>
      <div class="detail-value">${data.hospital_phone || 'N/A'}</div>
    </div>
  `;
});

const goHome = () => {
  sessionStorage.removeItem('last_appointment');
  window.location.href = 'index.html';
};

homeBtn1.addEventListener('click', goHome);
homeBtn2.addEventListener('click', goHome);

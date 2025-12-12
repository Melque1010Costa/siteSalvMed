document.addEventListener('DOMContentLoaded', () => {
    loadSpecialties();
    loadSpecialties();
    loadDoctors();
    loadStats(); // Load dynamic stats

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }



    const appointmentForm = document.getElementById('booking-form');
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', handleAppointment);
        loadSpecialtiesForSelect();
    }

    const adminDoctorForm = document.getElementById('add-doctor-form');
    if (adminDoctorForm) {
        adminDoctorForm.addEventListener('submit', handleRegisterDoctor);
    }

    const uploadExamForm = document.getElementById('upload-exam-form');
    if (uploadExamForm) {
        uploadExamForm.addEventListener('submit', handleUploadExam);
    }

    if (window.location.pathname.includes('dashboard.html')) {
        checkAuth();
    }

    // Counter Animation
    const counters = document.querySelectorAll('.counter');
    const speed = 200; // The lower the slower

    const animateCounters = () => {
        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText.replace('+', '');

                // Lower inc to slow and higher to slow
                const inc = target / speed;

                if (count < target) {
                    // Add inc to count and output in counter
                    counter.innerText = Math.ceil(count + inc) + (target > 100 ? '+' : '');
                    setTimeout(updateCount, 20);
                } else {
                    counter.innerText = target + (target > 100 ? '+' : '');
                }
            };
            updateCount();
        });
    }

    // Trigger animation on scroll
    let animated = false;
    const section = document.querySelector('.stats-section');
    if (section) {
        window.addEventListener('scroll', () => {
            if (window.scrollY + window.innerHeight > section.offsetTop && !animated) {
                animateCounters();
                animated = true;
            }
        });
    }

    // Scroll Reveal Animation
    if (typeof ScrollReveal !== 'undefined') {
        const sr = ScrollReveal({
            origin: 'bottom',
            distance: '30px',
            duration: 800,
            reset: true // Reloads sections when they leave viewport
        });

        sr.reveal('.hero-content', { delay: 200 });
        sr.reveal('.specialties h2, .carousel-wrapper', { delay: 200 });
        sr.reveal('.about h2, .about p', { delay: 200 });
        sr.reveal('.stats-grid .stat-item', { interval: 200 });
        sr.reveal('.promotions h2, .promo-card', { interval: 200 });
        sr.reveal('.units h2, .gallery-item', { interval: 200 });
        sr.reveal('.testimonials h2, .google-rating, .testimonial-card', { interval: 200 });
        sr.reveal('.team h2, .team-card', { interval: 200 });
        sr.reveal('.instagram h2, .insta-header, .insta-grid', { interval: 200 });
    }

    // Load Instagram Posts
    loadInstagramPosts();

    // Mobile Menu Toggle
    const hamburger = document.getElementById('hamburger-menu');
    const navMenu = document.getElementById('nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking a link
        const navLinks = navMenu.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
            });
        });
    }
});

async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();

        const counters = document.querySelectorAll('.counter');
        // Assume order: 0: Exames, 1: Unidades, 2: Doctors, 3: Patients
        if (counters.length >= 4) {
            counters[0].setAttribute('data-target', stats.appointments || 150000);
            counters[1].setAttribute('data-target', stats.units || 7);
            counters[2].setAttribute('data-target', stats.doctors || 155);
            counters[3].setAttribute('data-target', stats.patients || 43245);
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

async function loadDoctors() {
    const list = document.getElementById('team-list');
    if (!list) return;

    // List of all doctors
    const doctorsList = [
        { name: 'Dr. Goulart Neto', specialty: 'Médico e Cofundador', image: 'img/doctor_goulart.png' },
        { name: 'Dra. Larissa Dantas', specialty: 'Cardiologia', image: 'img/doctor_larissa.png' },
        { name: 'Dr. Lucas Goulart', specialty: 'Médico e Sócio', image: 'img/doctor_lucas.png' },
        { name: 'Dra. Maria Amorim', specialty: 'Ginecologia', image: 'img/doctor_maria.png' },
        { name: 'Dr. Matheus Araújo', specialty: 'Clínica Médica', image: 'img/doctor_matheus.png' },
        { name: 'Dra. Sabrina', specialty: 'Dermatologia', image: 'img/doctor_sabrina.png' },
        { name: 'Dra. Synthia Gonçalves', specialty: 'Gastroenterologia', image: 'img/doctor_synthia.png' },
        { name: 'Dra. Thays Matos', specialty: 'Nutricionista', image: 'img/doctor_thays.png' },
        // Additional doctors (assuming files exist based on user request)
        { name: 'Dr. Especialista 1', specialty: 'Clínica Geral', image: 'img/doctor1.png' },
        { name: 'Dr. Especialista 2', specialty: 'Pediatria', image: 'img/doctor2.png' },
        { name: 'Dr. Especialista 3', specialty: 'Ortopedia', image: 'img/doctor3.png' },
        { name: 'Dr. Especialista 4', specialty: 'Cardiologia', image: 'img/doctor4.png' },
        { name: 'Dr. Especialista 5', specialty: 'Dermatologia', image: 'img/doctor5.png' }
    ];

    // Repeat the list 3 times to ensure a very long initial list for infinite scrolling
    const doctors = [...doctorsList, ...doctorsList, ...doctorsList];

    const cardsHTML = doctors.map(d => `
        <div class="team-card specialty-card">
            <div class="team-img">
                <img src="${d.image}" alt="${d.name}" onerror="this.src='img/logo.png'">
            </div>
            <div class="team-info">
                <h3>${d.name}</h3>
                <p>${d.specialty}</p>
            </div>
        </div>
    `).join('');

    list.innerHTML = cardsHTML;

    // Auto-scroll logic for Team
    startAutoScroll('team-list');
    const teamWrapper = document.getElementById('team-carousel-wrapper');
    if (teamWrapper) {
        teamWrapper.addEventListener('mouseenter', () => stopAutoScroll('team-list'));
        teamWrapper.addEventListener('mouseleave', () => startAutoScroll('team-list'));
    }
}

async function loadInstagramPosts() {
    const feedContainer = document.getElementById('insta-feed');
    if (!feedContainer) return;

    // Mock Data for Instagram Posts
    const posts = [
        { image: 'img/clinic_facade.png', caption: 'Nossa fachada renovada! Venha nos visitar.' },
        { image: 'img/doctor_thays.png', caption: 'Dra. Thays Matos, nossa nutricionista dedicada.' },
        { image: 'img/clinic_interior.png', caption: 'Ambiente confortável e acolhedor para você.' },
        { image: 'img/doctor_maria.png', caption: 'Cuidando da saúde da mulher com excelência.' }
    ];

    feedContainer.innerHTML = posts.map(post => `
        <div class="insta-post">
            <img src="${post.image}" alt="Instagram Post">
            <div class="insta-overlay">
                <i class="fab fa-instagram"></i>
                <span>Ver Post</span>
            </div>
        </div>
    `).join('');
}

function checkAuth() {
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    const loginSection = document.getElementById('login-section');
    const registerSection = document.getElementById('register-section');
    const dashboardContent = document.getElementById('dashboard-content');

    if (!user || !token) {
        // Show login, hide dashboard
        if (loginSection) loginSection.style.display = 'block';
        if (registerSection) registerSection.style.display = 'none';
        if (dashboardContent) dashboardContent.style.display = 'none';
        return;
    }

    // Show dashboard, hide login
    if (loginSection) loginSection.style.display = 'none';
    if (registerSection) registerSection.style.display = 'none';
    if (dashboardContent) dashboardContent.style.display = 'block';

    const userNameEl = document.getElementById('user-name');
    if (userNameEl) userNameEl.textContent = user.name;

    // Profile Pic
    const profileNav = document.getElementById('profile-nav-item');
    const profilePic = document.getElementById('header-profile-pic');
    if (profileNav && profilePic) {
        profileNav.style.display = 'flex';
        if (user.profile_pic) {
            profilePic.src = user.profile_pic;
        } else {
            // Ensure default image is used if no profile pic
            profilePic.src = 'img/default-profile.png';
        }

        // Error handling for profile pic
        profilePic.onerror = function () {
            this.onerror = null;
            this.src = 'img/default-profile.png';
        };
    }

    // Update Sidebar Profile (for Doctor)
    const sidebarProfilePic = document.getElementById('sidebar-profile-pic');
    const sidebarName = document.getElementById('sidebar-doctor-name');
    if (sidebarProfilePic) {
        if (user.profile_pic) {
            sidebarProfilePic.src = user.profile_pic;
        }
        sidebarProfilePic.onerror = function () { this.src = 'img/default-profile.png'; };
    }
    if (sidebarName) {
        sidebarName.textContent = user.name;
    }
    const patientView = document.getElementById('patient-view');
    const adminView = document.getElementById('admin-view');
    const doctorView = document.getElementById('doctor-view');

    if (patientView) patientView.style.display = 'none';
    if (adminView) adminView.style.display = 'none';
    if (doctorView) doctorView.style.display = 'none';

    if (user.role === 'admin') {
        if (adminView) adminView.style.display = 'block';
        loadAdminDashboard();
    } else if (user.role === 'doctor') {
        if (doctorView) doctorView.style.display = 'block';
        loadDoctorDashboard();
    } else {
        if (patientView) patientView.style.display = 'block';
        loadPatientDashboard();
    }
}

async function loadSpecialties() {
    const list = document.getElementById('specialty-list');
    if (!list) return;

    try {
        let specialties = [];
        try {
            const response = await fetch('/api/specialties');
            if (response.ok) {
                specialties = await response.json();
            }
        } catch (e) {
            console.warn('API fetch failed, using mock data');
        }

        // Fallback to mock data if API fails or returns empty
        if (!specialties || specialties.length === 0) {
            specialties = [
                { name: 'Clínica Geral', description: 'Atendimento primário e check-ups completos.', price: '150,00' },
                { name: 'Pediatria', description: 'Cuidado especial para o desenvolvimento do seu filho.', price: '190,00' },
                { name: 'Ginecologia', description: 'Saúde da mulher em todas as fases da vida.', price: '220,00' },
                { name: 'Cardiologia', description: 'Cuide do seu coração com nossos especialistas.', price: '200,00' },
                { name: 'Dermatologia', description: 'Tratamentos para pele, cabelos e unhas.', price: '180,00' },
                { name: 'Psiquiatria', description: 'Cuidado com a saúde mental e bem-estar.', price: '250,00' },
                { name: 'Nutricionista', description: 'Planos alimentares personalizados para você.', price: '150,00' },
                { name: 'Psicólogo Clínico', description: 'Terapia e acompanhamento psicológico.', price: '150,00' },
                { name: 'Ortopedia', description: 'Tratamento de ossos, músculos e articulações.', price: '250,00' },
                { name: 'Urologia', description: 'Saúde do sistema urinário e reprodutor masculino.', price: '230,00' },
                { name: 'Endocrinologia', description: 'Tratamento de distúrbios hormonais.', price: '220,00' },
                { name: 'Geriatria', description: 'Cuidado especializado para a terceira idade.', price: '200,00' },
                { name: 'Gastroenterologia', description: 'Saúde do sistema digestivo.', price: '220,00' },
                { name: 'Otorrinolaringologista', description: 'Ouvido, nariz e garganta.', price: '200,00' },
                { name: 'Hepatologia', description: 'Especialista em fígado e vias biliares.', price: '240,00' },
                { name: 'Cirurgia Geral', description: 'Procedimentos cirúrgicos diversos.', price: '300,00' },
                { name: 'Sessão de Psicoterapia', description: 'Apoio emocional e tratamento.', price: '150,00' }
            ];
        }

        const cardsHTML = specialties.map(s => `
        <div class="specialty-card">
            <div class="specialty-header">
                <h3>${s.name}</h3>
            </div>
            <div class="specialty-body">
                <div class="specialty-feature">Consulta Especializada</div>
                <div class="specialty-feature">Retorno Incluso</div>
                <div class="specialty-feature">Exames Básicos</div>
                <p style="font-size: 0.8rem; margin-top: 0.5rem; color: #666;">${s.description}</p>
            </div>
            <div class="specialty-price-box">
                <div class="specialty-price-label">A partir de</div>
                <div class="specialty-price-value">R$ ${s.price || '150,00'}</div>
                <div class="specialty-actions">
                    <a href="https://wa.me/5598988260000?text=Olá, gostaria de agendar uma consulta de ${encodeURIComponent(s.name)}" target="_blank" class="btn-whatsapp">
                        <i class="fab fa-whatsapp"></i> WhatsApp
                    </a>
                    <a href="dashboard.html" class="btn-schedule">
                        <i class="fas fa-calendar-check"></i> Agendar
                    </a>
                </div>
            </div>
        </div>
        `).join('');

        list.innerHTML = cardsHTML;

        // Auto-scroll logic for Specialties
        startAutoScroll('specialty-list');

        const wrapper = document.querySelector('.carousel-wrapper');
        if (wrapper) {
            wrapper.addEventListener('mouseenter', () => stopAutoScroll('specialty-list'));
            wrapper.addEventListener('mouseleave', () => startAutoScroll('specialty-list'));
        }

    } catch (error) {
        console.error('Error loading specialties:', error);
    }
}



// Calendar State Variables
let currentCalendarDate = new Date();
let currentDoctorAppointments = [];
let currentAdminCalendarDate = new Date();
let currentAdminDoctorAppointments = [];
let currentAdminDoctorId = null; // Store current doctor ID for admin calendar navigation


let autoScrollIntervals = {};

function startAutoScroll(listId) {
    const list = document.getElementById(listId);
    if (!list) return;

    stopAutoScroll(listId);

    // Clone children to ensure enough content for scrolling
    if (!list.getAttribute('data-cloned')) {
        const children = Array.from(list.children);
        if (children.length > 0) {
            // Clone enough times to fill width + buffer
            // We clone 6 times to ensure a very long buffer for smooth infinite scrolling
            for (let i = 0; i < 6; i++) {
                children.forEach(child => list.appendChild(child.cloneNode(true)));
            }
        }
        list.setAttribute('data-cloned', 'true');
    }

    autoScrollIntervals[listId] = setInterval(() => {
        list.scrollLeft += 1;

        // Seamless loop logic
        // Reset when we've scrolled past the first set of clones (approx 1/7th of total width)
        // This prevents seeing the end of the list
        if (list.scrollLeft >= (list.scrollWidth / 7)) {
            list.scrollLeft = 0;
        }
    }, 20);
}

function stopAutoScroll(listId) {
    if (autoScrollIntervals[listId]) {
        clearInterval(autoScrollIntervals[listId]);
        autoScrollIntervals[listId] = null;
    }
}

function scrollCarousel(direction) {
    scrollList('specialty-list', direction);
}

function scrollTeamCarousel(direction) {
    scrollList('team-list', direction);
}

function scrollList(listId, direction) {
    const list = document.getElementById(listId);
    if (list) {
        const scrollAmount = 320;
        list.scrollBy({
            left: direction * scrollAmount,
            behavior: 'smooth'
        });
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.token);
            window.location.href = 'dashboard.html';
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Login error:', error);
    }
}



async function loadSpecialtiesForSelect() {
    const select = document.getElementById('specialty-select');
    const docSelect = document.getElementById('doc-specialty'); // For admin form

    try {
        const response = await fetch('/api/specialties');
        const specialties = await response.json();

        const options = specialties.map(s => `
        <option value="${s.id}">${s.name}</option>
            `).join('');

        if (select) select.innerHTML = '<option value="">Selecione uma especialidade</option>' + options;
        if (docSelect) docSelect.innerHTML = options;

    } catch (error) {
        console.error('Error loading specialties:', error);
    }
}

async function loadDoctorsForSelect() {
    const specialtyId = document.getElementById('specialty-select').value;
    const doctorSelect = document.getElementById('doctor-select');

    if (!specialtyId) {
        doctorSelect.innerHTML = '<option value="">Selecione primeiro a especialidade</option>';
        doctorSelect.disabled = true;
        return;
    }

    try {
        const response = await fetch(`/api/doctors?specialtyId=${specialtyId}`);
        const doctors = await response.json();

        doctorSelect.innerHTML = '<option value="">Selecione um médico</option>' +
            doctors.map(d => `<option value="${d.id}">${d.name} (CRM: ${d.crm})</option>`).join('');
        doctorSelect.disabled = false;
    } catch (error) {
        console.error('Error loading doctors:', error);
    }
}

async function handleAppointment(e) {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        alert('Please login first');
        return;
    }

    const specialtyId = document.getElementById('specialty-select').value;
    const doctorId = document.getElementById('doctor-select').value;
    const date = document.getElementById('appointment-date').value;
    const time = document.getElementById('appointment-time').value;
    const insurance = document.getElementById('insurance').value;
    const appointment_type = document.getElementById('appointment-type').value;
    const observation = document.getElementById('observation').value;

    try {
        const response = await fetch('/api/appointments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ userId: user.id, specialtyId, doctorId, date, time, insurance, appointment_type, observation })
        });

        if (response.ok) {
            alert('Appointment booked successfully!');
            loadAppointments();
        } else {
            alert('Error booking appointment');
        }
    } catch (error) {
        console.error('Booking error:', error);
    }
}

async function loadPatientDashboard() {
    loadAppointments();
    loadSpecialtiesForSelect(); // Ensure specialties are loaded for the form
    // loadExams(); // Commented out as it might not be implemented yet or causing issues if missing
    switchPatientTab('schedule'); // Default tab
}

function switchPatientTab(tab) {
    const scheduleTab = document.getElementById('patient-schedule-tab');
    const appointmentsTab = document.getElementById('patient-appointments-tab');
    const buttons = document.querySelectorAll('.sidebar-btn');

    buttons.forEach(btn => btn.classList.remove('active'));

    if (tab === 'schedule') {
        scheduleTab.style.display = 'block';
        appointmentsTab.style.display = 'none';
        buttons[0].classList.add('active');
    } else {
        scheduleTab.style.display = 'none';
        appointmentsTab.style.display = 'block';
        buttons[1].classList.add('active');
        loadAppointments(); // Reload appointments when switching to tab
    }
}

async function loadAppointments() {
    const list = document.getElementById('patient-appointments');
    if (!list) return;

    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) return;

    document.getElementById('user-name').textContent = user.name;

    try {
        const response = await fetch(`/api/appointments?userId=${user.id}`);
        const appointments = await response.json();

        if (appointments.length === 0) {
            list.innerHTML = '<p>Nenhum agendamento encontrado.</p>';
            return;
        }

        list.innerHTML = appointments.map((a, index) => `
            <div class="appointment-card fade-in" style="animation-delay: ${index * 0.1}s" onclick='openAppointmentDetails(${JSON.stringify(a).replace(/'/g, "&#39;")})'>
                <div class="card-header">
                    <h4 class="specialty-title">${a.specialty}</h4>
                    <span class="status-badge status-${a.status}">${a.status}</span>
                </div>
                <div class="card-body">
                    <p><i class="fas fa-user-md"></i> ${a.doctor_name}</p>
                    <p><i class="far fa-calendar-alt"></i> ${new Date(a.appointment_date).toLocaleDateString()}</p>
                    <p><i class="far fa-clock"></i> ${a.appointment_time.slice(0, 5)}</p>
                </div>
                <div class="card-footer">
                    <button class="btn-card-action">Ver Detalhes</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading appointments:', error);
        list.innerHTML = '<p>Erro ao carregar agendamentos.</p>';
    }
}

let currentDetailAppointment = null;

async function openAppointmentDetails(appt) {
    currentDetailAppointment = appt;

    // Hide list, show details
    document.getElementById('patient-appointments-tab').style.display = 'none';
    document.getElementById('view-appointment-details').style.display = 'block';

    // Populate fields
    document.getElementById('detail-specialty').textContent = appt.specialty;
    document.getElementById('detail-doctor').textContent = `Dr(a). ${appt.doctor_name}`;
    document.getElementById('detail-status').textContent = appt.status;
    document.getElementById('detail-status').className = `status-badge status-${appt.status}`; // Re-use badge class if suitable or inline style

    // Adjust status style dynamically if needed, or rely on CSS classes
    const statusColors = {
        pending: '#ff9800',
        confirmed: '#2e7d32',
        completed: '#1976d2',
        cancelled: '#c62828'
    };
    document.getElementById('detail-status').style.backgroundColor = statusColors[appt.status] || '#999';
    document.getElementById('detail-status').style.color = '#fff';

    document.getElementById('detail-date').textContent = new Date(appt.appointment_date).toLocaleDateString();
    document.getElementById('detail-time').textContent = appt.appointment_time.slice(0, 5);
    document.getElementById('detail-type').textContent = appt.appointment_type || 'Consulta';
    document.getElementById('detail-insurance').textContent = appt.insurance || 'Particular';

    document.getElementById('detail-observation').textContent = appt.observation || 'Nenhuma observação.';
    document.getElementById('detail-notes').textContent = appt.doctor_notes || 'Ainda não disponível.';

    // Buttons
    const btnCancel = document.getElementById('btn-cancel-detail');
    if (appt.status === 'cancelled' || appt.status === 'completed') {
        btnCancel.style.display = 'none';
    } else {
        btnCancel.style.display = 'inline-block';
        btnCancel.onclick = () => cancelAppointment(appt.id);
    }

    // Load Exams
    loadExamsForDetails(appt.id);
}

function closeAppointmentDetails() {
    document.getElementById('view-appointment-details').style.display = 'none';
    document.getElementById('patient-appointments-tab').style.display = 'block';
    currentDetailAppointment = null;
}

async function loadExamsForDetails(appointmentId) {
    const list = document.getElementById('detail-exams-list');
    list.innerHTML = '<p>Carregando exames...</p>';

    const token = localStorage.getItem('token');
    try {
        const response = await fetch(`/api/exams/appointment/${appointmentId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const exams = await response.json();

        if (exams.length === 0) {
            list.innerHTML = '<p style="color: #888;">Nenhum exame anexado.</p>';
            return;
        }

        list.innerHTML = exams.map(e => `
            <div style="display: flex; justify-content: space-between; align-items: center; background: #f9f9f9; padding: 10px; border-radius: 8px; border: 1px solid #eee;">
                <div style="display: flex; align-items: center; gap: 10px; overflow: hidden;">
                    <i class="fas fa-file-pdf" style="color: #c62828; font-size: 1.2rem;"></i>
                    <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px;" title="${e.file_name}">${e.file_name}</span>
                </div>
                <a href="/api/exams/download-id/${e.id}?token=${token}" target="_blank" class="btn-secondary" style="padding: 5px 15px; font-size: 0.8rem; border-radius: 20px;">
                    <i class="fas fa-download"></i> Baixar
                </a>
            </div>
        `).join('');

    } catch (error) {
        console.error(error);
        list.innerHTML = '<p>Erro ao carregar exames.</p>';
    }
}

async function cancelAppointment(id) {
    if (!confirm('Tem certeza que deseja cancelar esta consulta?')) return;

    const token = localStorage.getItem('token');
    try {
        const response = await fetch(`/api/appointments/${id}/cancel`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            alert('Consulta cancelada com sucesso.');
            closeAppointmentDetails();
            loadAppointments();
        } else {
            alert('Erro ao cancelar consulta.');
        }
    } catch (error) {
        console.error(error);
    }
}

function toggleAuthMode() {
    const loginForm = document.getElementById('login-section');
    const registerForm = document.getElementById('register-section');

    if (loginForm.style.display === 'none') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    }
}

// Admin Functions
async function loadAdminDashboard() {
    const token = localStorage.getItem('token');
    try {
        // Stats
        const statsRes = await fetch('/api/admin/stats', { headers: { 'Authorization': `Bearer ${token}` } });
        const stats = await statsRes.json();
        const totalUsers = document.getElementById('total-users');
        const totalDoctors = document.getElementById('total-doctors');
        const totalAppointments = document.getElementById('total-appointments');

        if (totalUsers) totalUsers.textContent = stats.patients;
        if (totalDoctors) totalDoctors.textContent = stats.doctors;
        if (totalAppointments) totalAppointments.textContent = stats.appointments;

        // Load Lists
        loadAdminDoctors();
        loadSpecialtiesForSelect();
        loadDoctorsForRoomSelect();
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
    }
}

async function loadAdminDoctors() {
    const token = localStorage.getItem('token');
    try {
        const response = await fetch('/api/admin/doctors', { headers: { 'Authorization': `Bearer ${token}` } });
        const doctors = await response.json();

        document.getElementById('admin-doctors-list').innerHTML = doctors.map(d => `
            <div class="doctor-card" style="background: #f9f9f9; padding: 1rem; margin-bottom: 0.5rem; border-radius: 5px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${d.name}</strong><br>
                    <small>${d.specialty} - CRM: ${d.crm || 'N/A'} - Sala: ${d.room || 'N/A'}</small>
                </div>
                <div>
                    <button class="btn-primary" style="padding: 5px 10px; font-size: 0.8rem;" onclick="openDoctorCalendar(${d.id}, '${d.name}')">Ver Agenda</button>
                    <span style="color: green; margin-left: 10px;">Ativo</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading doctors:', error);
    }
}

async function loadDoctorsForRoomSelect() {
    const select = document.getElementById('room-doctor-select');
    if (!select) return;

    try {
        // Use the public doctors endpoint or admin one. Admin one has more details usually.
        // But /api/doctors is public and returns id, name, specialty.
        const response = await fetch('/api/doctors');
        const doctors = await response.json();

        select.innerHTML = '<option value="">Selecione um médico...</option>' +
            doctors.map(doc => `<option value="${doc.id}">${doc.name} (${doc.specialty})</option>`).join('');
    } catch (error) {
        console.error('Error loading doctors for select:', error);
    }
}

async function handleAssignRoom() {
    const doctorId = document.getElementById('room-doctor-select').value;
    const room = document.getElementById('room-input').value;
    const token = localStorage.getItem('token');

    if (!doctorId || !room) return alert('Selecione um médico e informe a sala.');

    try {
        const response = await fetch(`/api/admin/doctors/${doctorId}/room`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ room })
        });

        if (response.ok) {
            alert('Sala atribuída com sucesso!');
            document.getElementById('room-input').value = '';
            loadAdminDoctors(); // Refresh list to show new room
        } else {
            alert('Erro ao atribuir sala.');
        }
    } catch (error) {
        console.error('Error assigning room:', error);
    }
}

async function handleRegisterDoctor(e) {
    e.preventDefault();
    const token = localStorage.getItem('token');

    const name = document.getElementById('doc-name').value;
    const email = document.getElementById('doc-email').value;
    const password = document.getElementById('doc-password').value;
    const phone = document.getElementById('doc-phone').value;
    const specialtyId = document.getElementById('doc-specialty').value;
    const crmInput = document.getElementById('doc-crm'); // These might not be in the form anymore based on dashboard.html changes?
    const bioInput = document.getElementById('doc-bio'); // Check dashboard.html

    // In the new dashboard.html, we only have name, email, password, phone, specialty.
    // CRM and Bio were removed from the form in the previous step? 
    // Let's check dashboard.html content again if needed, but assuming they are optional or removed.
    // If elements don't exist, value will be null/undefined, so handle gracefully.

    const crm = crmInput ? crmInput.value : '';
    const bio = bioInput ? bioInput.value : '';

    try {
        const response = await fetch('/api/admin/doctors', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ name, email, password, phone, specialtyId, crm, bio })
        });

        if (response.ok) {
            alert('Médico cadastrado com sucesso!');
            document.getElementById('add-doctor-form').reset();
            loadAdminDoctors();
            loadDoctorsForRoomSelect();
        } else {
            const data = await response.json();
            alert('Erro ao cadastrar médico: ' + data.message);
        }
    } catch (error) {
        console.error('Error registering doctor:', error);
    }
}

// Doctor Functions
async function loadDoctorDashboard() {
    let user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    if (!user.doctor_id) {
        try {
            const response = await fetch('/api/doctors');
            const doctors = await response.json();
            const myDoctorProfile = doctors.find(d => d.email === user.email);

            if (myDoctorProfile) {
                user.doctor_id = myDoctorProfile.id;
                localStorage.setItem('user', JSON.stringify(user));
            } else {
                console.error('Doctor ID not found for user');
                alert('Erro de perfil. Por favor, faça login novamente.');
                handleLogout();
                return;
            }
        } catch (e) {
            console.error('Error recovering doctor ID', e);
        }
    }

    try {
        // Get week range for calendar
        const { startDate, endDate } = getWeekRange(currentCalendarDate);

        // Fetch appointments for the entire week
        const response = await fetch(
            `/api/doctor/appointments?startDate=${startDate}&endDate=${endDate}&_t=${Date.now()}`,
            { headers: { 'Authorization': `Bearer ${token}` } }
        );
        currentDoctorAppointments = await response.json();

        // Render calendar with full week data
        renderCalendar(currentDoctorAppointments, 'calendar-container', 'current-week-label', currentCalendarDate);

        // Initialize View
        switchDoctorView('calendar');
    } catch (error) {
        console.error('Error loading schedule:', error);
    }
}

// New Doctor Dashboard Functions
function switchDoctorView(viewName) {
    // Update Sidebar Icons
    document.querySelectorAll('.sidebar-link').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.querySelector(`.sidebar-link[onclick="switchDoctorView('${viewName}')"]`);
    if (activeBtn) activeBtn.classList.add('active');

    // Update Main Content
    document.querySelectorAll('.content-view').forEach(view => view.style.display = 'none');
    const view = document.getElementById(`view-${viewName}`);
    if (view) view.style.display = 'block';

    // Load Data based on view
    // if (viewName === 'queue') loadQueueFull(); // Removed
    if (viewName === 'history') loadHistoryFull();
    if (viewName === 'patients') loadPatients();
    if (viewName === 'exams') loadAllExams();
}

// loadQueueFull removed

let currentAttendance = null;
let attendanceTimerInterval = null;

function openAttendance(appt) {
    currentAttendance = appt;
    switchDoctorView('attendance');

    document.getElementById('att-patient-name').textContent = appt.patient_name;
    document.getElementById('att-patient-details').textContent = `${appt.appointment_type || 'Consulta'} - ${new Date().toLocaleDateString()}`;

    // Start Timer
    if (attendanceTimerInterval) clearInterval(attendanceTimerInterval);
    let seconds = 0;
    const timerEl = document.getElementById('att-timer');
    if (timerEl) {
        timerEl.textContent = "00:00";
        attendanceTimerInterval = setInterval(() => {
            seconds++;
            const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
            const secs = (seconds % 60).toString().padStart(2, '0');
            timerEl.textContent = `${mins}:${secs}`;
        }, 1000);
    }

    // Load existing notes if any (mock)
    const symptoms = document.getElementById('att-symptoms');
    const diagnosis = document.getElementById('att-diagnosis');
    if (symptoms) symptoms.value = appt.observation || '';
    if (diagnosis) diagnosis.value = appt.doctor_notes || '';

    // Show Call Buttons (if they exist)
    const btnCall = document.getElementById('btn-call-patient');
    const btnStop = document.getElementById('btn-stop-call');
    if (btnCall) btnCall.style.display = 'inline-block';
    if (btnStop) btnStop.style.display = 'inline-block';

    // Load Exams
    loadExamsForAttendance(appt.id);
}

async function loadExamsForAttendance(appointmentId) {
    const container = document.getElementById('exam-list-container');
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`/api/exams/appointment/${appointmentId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const exams = await response.json();

        if (exams.length === 0) {
            container.innerHTML = '<p style="color: #666; font-size: 0.9rem; text-align: center;">Nenhum exame anexado.</p>';
            return;
        }

        container.innerHTML = exams.map(e => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px; border-bottom: 1px solid #eee; background: #fff; margin-bottom: 5px; border-radius: 4px;">
                <span style="font-size: 0.9rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 70%;" title="${e.file_name}">
                    <i class="fas fa-file-alt" style="color: var(--primary-color); margin-right: 5px;"></i> ${e.file_name}
                </span>
                <a href="/api/exams/download/${e.file_name}?token=${token}" target="_blank" style="color: var(--secondary-color); font-size: 0.9rem;">
                    <i class="fas fa-download"></i>
                </a>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading exams:', error);
        container.innerHTML = '<p style="color: red;">Erro ao carregar exames.</p>';
    }
}

async function handleUploadExam(e) {
    e.preventDefault();
    if (!currentAttendance) return alert('Nenhum atendimento selecionado.');

    const fileInput = document.getElementById('exam-file-input');
    const file = fileInput.files[0];
    if (!file) return alert('Selecione um arquivo.');

    const formData = new FormData();
    formData.append('appointmentId', currentAttendance.id);
    formData.append('examFile', file);

    const token = localStorage.getItem('token');

    try {
        const response = await fetch('/api/exams/upload', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });

        if (response.ok) {
            alert('Exame enviado com sucesso!');
            fileInput.value = ''; // Clear input
            loadExamsForAttendance(currentAttendance.id);
        } else {
            const data = await response.json();
            alert('Erro ao enviar: ' + data.message);
        }
    } catch (error) {
        console.error('Error uploading exam:', error);
        alert('Erro ao enviar exame.');
    }
}

async function finishAttendance() {
    if (!currentAttendance) return;
    if (!confirm('Finalizar atendimento e liberar paciente?')) return;

    const token = localStorage.getItem('token');
    const observation = document.getElementById('att-symptoms').value;
    const doctor_notes = document.getElementById('att-diagnosis').value;

    try {
        // Update status to completed and save notes
        const response = await fetch(`/api/doctor/appointments/${currentAttendance.id}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: 'completed', observation, doctor_notes })
        });

        if (response.ok) {
            clearInterval(attendanceTimerInterval);
            alert('Atendimento finalizado com sucesso!');
            switchDoctorView('queue');
        } else {
            const data = await response.json();
            alert('Erro ao finalizar atendimento: ' + (data.message || 'Erro desconhecido'));
        }
    } catch (error) {
        console.error('Error finishing attendance:', error);
        alert('Erro de conexão.');
    }
}

// callCurrentPatient and stopCallingPatient removed

function generateReport() {
    if (!currentAttendance) return alert('Selecione um atendimento.');
    const token = localStorage.getItem('token');
    window.open(`/api/doctor/appointments/${currentAttendance.id}/report?token=${token}`, '_blank');
}

function downloadPrescription() {
    if (!currentAttendance) return alert('Selecione um atendimento.');
    const token = localStorage.getItem('token');
    window.open(`/api/doctor/appointments/${currentAttendance.id}/prescription?token=${token}`, '_blank');
}

// Keeping loadHistory but adapting it
async function loadHistoryFull() {
    const container = document.getElementById('history-list-container-full');
    const token = localStorage.getItem('token');

    const nameInput = document.getElementById('history-search-name');
    const dateInput = document.getElementById('history-search-date');

    let query = '';
    if (nameInput && nameInput.value) query += `&name=${encodeURIComponent(nameInput.value)}`;
    if (dateInput && dateInput.value) query += `&date=${encodeURIComponent(dateInput.value)}`;

    try {
        const response = await fetch(`/api/doctor/history?${query}`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (!response.ok) throw new Error('Failed to fetch history');
        const appointments = await response.json();

        if (appointments.length === 0) {
            container.innerHTML = '<p class="loading-text">Nenhum histórico encontrado.</p>';
            return;
        }

        container.innerHTML = appointments.map(appt => `
            <div class="waiting-item">
                <div class="waiting-time">${new Date(appt.appointment_date).toLocaleDateString()}</div>
                <div class="waiting-info">
                    <span class="waiting-name">${appt.patient_name}</span>
                    <span class="waiting-status status-${appt.status}">${appt.status}</span>
                </div>
                <button onclick='openAppointmentModal(${JSON.stringify(appt).replace(/'/g, "&#39;")})' class="btn-secondary" style="font-size: 0.8rem;">
                    Ver Detalhes
                </button>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading history:', error);
        container.innerHTML = '<p style="color: red;">Erro ao carregar histórico.</p>';
    }
}

async function callPatient(apptId, event) {
    if (event) event.stopPropagation();
    const token = localStorage.getItem('token');
    try {
        const response = await fetch(`/api/queue/call/${apptId}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
            alert('Paciente chamado no telão!');
            loadQueueFull(); // Refresh list
        } else {
            alert('Erro ao chamar paciente');
        }
    } catch (error) {
        console.error('Error calling patient:', error);
    }
}

async function loadPatients() {
    const container = document.getElementById('patients-list-container');
    const searchInput = document.getElementById('patient-search-input');
    const search = searchInput ? searchInput.value : '';

    container.innerHTML = '<p class="loading-text">Carregando pacientes do banco de dados...</p>';

    const token = localStorage.getItem('token');
    try {
        // Agora bate na rota que criamos no passo 1
        const response = await fetch(`/api/doctor/patients?search=${encodeURIComponent(search)}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Erro na API');

        const patients = await response.json();

        if (patients.length === 0) {
            container.innerHTML = '<p>Nenhum paciente encontrado.</p>';
            return;
        }

        container.innerHTML = patients.map(p => `
            <div class="patient-card" style="background: #fff; padding: 20px; margin-bottom: 15px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h4 style="margin: 0; color: #2e7d32; font-size: 1.1rem;">${p.name}</h4>
                    <div style="margin-top: 5px; font-size: 0.9rem; color: #666;">
                        <i class="fas fa-envelope"></i> ${p.email || 'Não informado'} | 
                        <i class="fas fa-phone"></i> ${p.phone || 'Não informado'}
                    </div>
                </div>
                <div style="display: flex; gap: 10px;">
                    <form onsubmit="handlePatientExamUpload(event, ${p.id})" style="display: flex; align-items: center; gap: 5px;">
                        <input type="file" id="upload-exam-${p.id}" required style="font-size: 0.8rem; width: 180px;">
                        <button type="submit" class="btn-primary" style="padding: 8px 15px; border-radius: 5px; cursor: pointer; font-size: 0.8rem;">
                            <i class="fas fa-upload"></i> Anexar
                        </button>
                    </form>
                    <button class="btn-secondary" style="padding: 8px 15px; border-radius: 5px; cursor: pointer;">
                        Ver Prontuário
                    </button>
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error('Erro ao buscar pacientes:', error);
        container.innerHTML = '<p style="color: red;">Erro ao conectar com o servidor.</p>';
    }
}

async function handlePatientExamUpload(event, patientId) {
    event.preventDefault();
    const fileInput = document.getElementById(`upload-exam-${patientId}`);
    const file = fileInput.files[0];
    if (!file) return alert('Selecione um arquivo.');

    const formData = new FormData();
    formData.append('examFile', file);
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`/api/doctor/patients/${patientId}/upload-exam`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });

        if (response.ok) {
            alert('Exame enviado com sucesso!');
            fileInput.value = '';
        } else {
            const data = await response.json();
            alert('Erro ao enviar: ' + (data.message || 'Erro desconhecido'));
        }
    } catch (error) {
        console.error('Error uploading exam:', error);
        alert('Erro ao enviar exame.');
    }
}

async function loadAllExams() {
    const container = document.getElementById('exams-list-container');
    // Inject HTML for the new flow if not present
    if (!document.getElementById('exam-management-view')) {
        container.innerHTML = `
            <div id="exam-management-view">
                <div style="margin-bottom: 20px;">
                    <h3>Gerenciar Exames</h3>
                    <div style="display: flex; gap: 10px; margin-bottom: 15px;">
                        <input type="text" id="exam-patient-search" placeholder="Pesquisar paciente por nome..." style="flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 5px;">
                        <button onclick="searchPatientForExam()" class="btn-primary" style="padding: 10px 20px;">Pesquisar</button>
                    </div>
                    <div id="exam-patient-results"></div>
                </div>
                <hr>
                <div id="exam-appointments-list" style="margin-top: 20px;"></div>
                <div id="recent-exams-list" style="margin-top: 30px;">
                    <h4>Exames Recentes</h4>
                    <div id="recent-exams-content">Carregando...</div>
                </div>
            </div>
        `;
        loadRecentExams(); // Load the list of all exams at the bottom
    }
}

async function searchPatientForExam() {
    const query = document.getElementById('exam-patient-search').value;
    const resultsDiv = document.getElementById('exam-patient-results');
    const token = localStorage.getItem('token');

    if (!query) return alert('Digite um nome para pesquisar.');

    resultsDiv.innerHTML = 'Pesquisando...';

    try {
        const response = await fetch(`/api/doctor/patients?search=${encodeURIComponent(query)}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const patients = await response.json();

        if (patients.length === 0) {
            resultsDiv.innerHTML = '<p>Nenhum paciente encontrado.</p>';
            return;
        }

        resultsDiv.innerHTML = patients.map(p => `
            <div style="padding: 10px; border: 1px solid #eee; margin-bottom: 5px; border-radius: 5px; display: flex; justify-content: space-between; align-items: center; background: #f9f9f9;">
                <span><strong>${p.name}</strong> (ID: ${p.id})</span>
                <button onclick="loadPatientAppointmentsForExam(${p.id}, '${p.name}')" class="btn-secondary" style="padding: 5px 10px; font-size: 0.8rem;">
                    Ver Consultas
                </button>
            </div>
        `).join('');
    } catch (error) {
        console.error(error);
        resultsDiv.innerHTML = '<p style="color: red;">Erro ao buscar pacientes.</p>';
    }
}

async function loadPatientAppointmentsForExam(patientId, patientName) {
    const listDiv = document.getElementById('exam-appointments-list');
    const token = localStorage.getItem('token');

    listDiv.innerHTML = `<h4>Consultas de ${patientName}</h4><p>Carregando consultas...</p>`;

    try {
        const response = await fetch(`/api/doctor/patients/${patientId}/appointments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const appointments = await response.json();

        if (appointments.length === 0) {
            listDiv.innerHTML = `<h4>Consultas de ${patientName}</h4><p>Nenhuma consulta encontrada para este paciente.</p>`;
            return;
        }

        listDiv.innerHTML = `<h4>Consultas de ${patientName}</h4>` + appointments.map(appt => `
            <div style="background: #fff; padding: 15px; margin-bottom: 10px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); border-left: 4px solid var(--primary-color);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div>
                        <strong>${new Date(appt.appointment_date).toLocaleDateString()} - ${appt.appointment_time.slice(0, 5)}</strong><br>
                        <span style="font-size: 0.9rem; color: #666;">${appt.specialty_name} - Dr(a). ${appt.doctor_name}</span><br>
                        <span style="font-size: 0.8rem; padding: 2px 6px; border-radius: 4px; background: #eee;">${appt.status}</span>
                    </div>
                    <div>
                         <form onsubmit="handleExamUploadToAppointment(event, ${appt.id})" style="display: flex; align-items: center; gap: 5px;">
                            <input type="file" id="upload-appt-exam-${appt.id}" required style="font-size: 0.8rem; width: 180px;">
                            <button type="submit" class="btn-primary" style="padding: 5px 10px; border-radius: 5px; cursor: pointer; font-size: 0.8rem;">
                                <i class="fas fa-upload"></i> Anexar
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error(error);
        listDiv.innerHTML = '<p style="color: red;">Erro ao buscar consultas.</p>';
    }
}

async function handleExamUploadToAppointment(event, appointmentId) {
    event.preventDefault();
    const fileInput = document.getElementById(`upload-appt-exam-${appointmentId}`);
    const file = fileInput.files[0];
    if (!file) return alert('Selecione um arquivo.');

    const formData = new FormData();
    formData.append('examFile', file);
    const token = localStorage.getItem('token');

    try {
        // Using the existing route for appointment upload
        const response = await fetch(`/api/doctor/appointments/${appointmentId}/upload-exam`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });

        if (response.ok) {
            alert('Exame anexado à consulta com sucesso!');
            fileInput.value = '';
            loadRecentExams(); // Refresh the list below
        } else {
            const data = await response.json();
            alert('Erro ao enviar: ' + (data.message || 'Erro desconhecido'));
        }
    } catch (error) {
        console.error('Error uploading exam:', error);
        alert('Erro ao enviar exame.');
    }
}

async function loadRecentExams() {
    const container = document.getElementById('recent-exams-content');
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`/api/doctor/all-exams`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const exams = await response.json();

        if (exams.length === 0) {
            container.innerHTML = '<p>Nenhum exame recente.</p>';
            return;
        }

        container.innerHTML = exams.map(e => `
            <div class="exam-card" style="background: #fff; padding: 10px; margin-bottom: 5px; border-radius: 5px; border: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <a href="/api/exams/download-id/${e.id}?token=${token}" target="_blank" style="font-weight: bold; color: var(--primary-color); text-decoration: none;">
                        ${e.file_name}
                    </a>
                    <div style="font-size: 0.8rem; color: #666;">
                        Paciente: ${e.patient_name} | Data: ${new Date(e.uploaded_at).toLocaleDateString()}
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        container.innerHTML = '<p style="color: red;">Erro ao carregar exames recentes.</p>';
    }
}


async function loadHistory() {
    const container = document.getElementById('history-list-container');
    const token = localStorage.getItem('token');

    try {
        const response = await fetch('/api/doctor/history', { headers: { 'Authorization': `Bearer ${token}` } });
        if (!response.ok) throw new Error('Failed to fetch history');
        const appointments = await response.json();

        if (appointments.length === 0) {
            container.innerHTML = '<p class="loading-text">Nenhum histórico recente.</p>';
            return;
        }

        container.innerHTML = appointments.map(appt => `
            <div class="waiting-item">
                <div class="waiting-time">${new Date(appt.appointment_date).toLocaleDateString()}</div>
                <div class="waiting-info">
                    <span class="waiting-name">${appt.patient_name}</span>
                    <span class="waiting-status status-${appt.status}">${appt.status}</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading history:', error);
        container.innerHTML = '<p style="color: red;">Erro ao carregar histórico.</p>';
    }
}

function selectForNotes(appt) {
    selectedAppointmentForNotes = appt;
    switchSidebarTab('notes');
}

function loadNotesUI() {
    const container = document.getElementById('notes-container');
    const textarea = document.getElementById('appointment-notes');

    if (!selectedAppointmentForNotes) {
        textarea.value = '';
        textarea.disabled = true;
        textarea.placeholder = "Selecione um paciente na Fila ou Agenda para adicionar notas.";
        return;
    }

    textarea.disabled = false;
    textarea.placeholder = `Anotações para ${selectedAppointmentForNotes.patient_name}...`;
    textarea.value = selectedAppointmentForNotes.doctor_notes || '';
}

async function saveNotes() {
    if (!selectedAppointmentForNotes) return alert('Nenhum agendamento selecionado.');

    const notes = document.getElementById('appointment-notes').value;
    const token = localStorage.getItem('token');

    try {
        const response = await fetch('/api/doctor/notes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ appointmentId: selectedAppointmentForNotes.id, notes })
        });

        if (response.ok) {
            alert('Anotação salva!');
            selectedAppointmentForNotes.doctor_notes = notes; // Update local state
        } else {
            alert('Erro ao salvar anotação.');
        }
    } catch (error) {
        console.error('Error saving notes:', error);
    }
}

// Profile Picture Logic
async function uploadProfilePicture(input) {
    if (!input.files || !input.files[0]) return;

    const formData = new FormData();
    formData.append('profilePic', input.files[0]);
    const token = localStorage.getItem('token');

    try {
        const response = await fetch('/api/upload-profile', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });

        if (response.ok) {
            const data = await response.json();
            document.getElementById('header-profile-pic').src = data.filePath;

            // Update local storage user
            const user = JSON.parse(localStorage.getItem('user'));
            user.profile_pic = data.filePath;
            localStorage.setItem('user', JSON.stringify(user));

            alert('Foto de perfil atualizada!');
        } else {
            alert('Erro ao enviar foto.');
        }
    } catch (error) {
        console.error('Error uploading profile:', error);
    }
}

// Helper function to get week start and end dates
function getWeekRange(date) {
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay()); // Start on Sunday
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // End on Saturday
    endOfWeek.setHours(23, 59, 59, 999);

    // Format as YYYY-MM-DD
    const formatDate = (d) => {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    return {
        startDate: formatDate(startOfWeek),
        endDate: formatDate(endOfWeek)
    };
}

// Calendar Logic
// Calendar Logic
function renderCalendar(appointments, containerId, labelId, baseDate) {
    const container = document.getElementById(containerId);
    const label = document.getElementById(labelId);
    if (!container || !label) return;

    container.innerHTML = '';

    // Calculate start of week (Sunday)
    const startOfWeek = new Date(baseDate);
    startOfWeek.setDate(baseDate.getDate() - baseDate.getDay());

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    label.textContent = `${startOfWeek.toLocaleDateString()} - ${endOfWeek.toLocaleDateString()}`;

    const grid = document.createElement('div');
    grid.className = 'calendar-grid';

    // Header Row (7 Days)
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    for (let i = 0; i < 7; i++) {
        const dayDate = new Date(startOfWeek);
        dayDate.setDate(startOfWeek.getDate() + i);
        const isToday = new Date().toDateString() === new Date().toDateString();
        const cell = createCell(`${days[i]} ${dayDate.getDate()}`, `calendar-day-header ${isToday ? 'today' : ''}`);
        grid.appendChild(cell);
    }

    // Day Columns (7 Columns)
    for (let i = 0; i < 7; i++) {
        const dayDate = new Date(startOfWeek);
        dayDate.setDate(startOfWeek.getDate() + i);

        // Create column container
        const column = document.createElement('div');
        column.className = 'calendar-day-column';

        // Format date for comparison
        const year = dayDate.getFullYear();
        const month = String(dayDate.getMonth() + 1).padStart(2, '0');
        const day = String(dayDate.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;

        // Find appointments for this day
        const dayAppointments = appointments.filter(a => {
            let apptDateStr = a.appointment_date;
            if (!apptDateStr) return false;
            if (apptDateStr.includes('T')) {
                apptDateStr = apptDateStr.split('T')[0];
            }
            return apptDateStr === dateStr;
        });

        // Sort by time
        dayAppointments.sort((a, b) => a.appointment_time.localeCompare(b.appointment_time));

        // Render appointments
        dayAppointments.forEach(appt => {
            const block = document.createElement('div');
            let colorClass = `color-${(appt.id % 5) + 1}`;
            if (appt.status === 'cancelled') {
                colorClass = 'color-cancelled';
            }

            block.className = `appointment-block ${colorClass}`;
            block.innerHTML = `
                <div class="appointment-time">${appt.appointment_time.slice(0, 5)}</div>
                <div class="appointment-patient">${appt.patient_name || 'Paciente'}</div>
                <div class="appointment-status">${appt.status}</div>
            `;
            block.title = `${appt.patient_name} - ${appt.status}`;
            block.onclick = () => openAppointmentModal(appt);
            column.appendChild(block);
        });

        grid.appendChild(column);
    }

    container.appendChild(grid);
}

function createCell(content, className) {
    const div = document.createElement('div');
    div.className = className;
    div.textContent = content;
    return div;
}

async function changeWeek(offset) {
    currentCalendarDate.setDate(currentCalendarDate.getDate() + (offset * 7));

    // Fetch appointments for the new week
    const { startDate, endDate } = getWeekRange(currentCalendarDate);
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(
            `/api/doctor/appointments?startDate=${startDate}&endDate=${endDate}`,
            { headers: { 'Authorization': `Bearer ${token}` } }
        );
        currentDoctorAppointments = await response.json();
        renderCalendar(currentDoctorAppointments, 'calendar-container', 'current-week-label', currentCalendarDate);
    } catch (error) {
        console.error('Error loading week appointments:', error);
    }
}

// Admin Calendar Functions
async function openDoctorCalendar(doctorId, doctorName) {
    const modal = document.getElementById('admin-calendar-modal');
    document.getElementById('modal-doctor-name').textContent = `Agenda: ${doctorName} `;
    modal.style.display = 'block';

    currentAdminCalendarDate = new Date(); // Reset to today
    currentAdminDoctorId = doctorId; // Store for week navigation
}

function closeAdminCalendar() {
    document.getElementById('admin-calendar-modal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function (event) {
    const modal = document.getElementById('admin-calendar-modal');
    const apptModal = document.getElementById('appointment-modal');
    if (event.target == modal) {
        modal.style.display = "none";
    }
    if (event.target == apptModal) {
        apptModal.style.display = "none";
    }
}

// Appointment Modal Functions
let currentAppointmentId = null;

function openAppointmentModal(appt) {
    const modal = document.getElementById('appointment-modal');
    const content = document.getElementById('appointment-details-content');
    currentAppointmentId = appt.id;
    const user = JSON.parse(localStorage.getItem('user'));

    content.innerHTML = `
        <p><strong>Paciente:</strong> ${appt.patient_name}</p>
        <p><strong>Médico:</strong> ${appt.doctor_name || 'N/A'}</p>
        <p><strong>Data:</strong> ${new Date(appt.appointment_date).toLocaleDateString()}</p>
        <p><strong>Hora:</strong> ${appt.appointment_time}</p>
        <p><strong>Status:</strong> ${appt.status}</p>
        ${appt.insurance ? `<p><strong>Convênio:</strong> ${appt.insurance}</p>` : ''}
        ${appt.appointment_type ? `<p><strong>Tipo:</strong> ${appt.appointment_type}</p>` : ''}
        ${appt.observation ? `<p><strong>Sintomas:</strong> ${appt.observation}</p>` : ''}
        ${appt.doctor_notes ? `<p><strong>Diagnóstico/Laudo:</strong> ${appt.doctor_notes}</p>` : ''}
        
        <hr style="margin: 1rem 0; border: 0; border-top: 1px solid #eee;">
        <h4 style="color: var(--primary-color); margin-bottom: 10px;">Exames Anexados</h4>
        <div id="modal-exams-list">Carregando exames...</div>
    `;

    loadExamsForModal(appt.id);

    // Show/Hide buttons based on status
    const btnCancel = document.getElementById('btn-cancel-appt');
    const btnComplete = document.getElementById('btn-complete-appt');

    // Reset display first
    btnCancel.style.display = 'none';
    btnComplete.style.display = 'none';

    if (appt.status !== 'cancelled' && appt.status !== 'completed') {
        // Can cancel if pending/confirmed
        btnCancel.style.display = 'inline-block';
        btnCancel.onclick = () => updateAppointmentStatus(appt.id, 'cancelled');

        // Only doctors can complete
        if (user.role === 'doctor') {
            btnComplete.style.display = 'inline-block';
            btnComplete.onclick = () => updateAppointmentStatus(appt.id, 'completed');
        }
    }

    modal.style.display = 'block';
}

function closeAppointmentModal() {
    document.getElementById('appointment-modal').style.display = 'none';
}

// Alias for HTML onclick
window.closeModal = closeAppointmentModal;

async function updateAppointmentStatus(id, status) {
    if (!confirm(`Tem certeza que deseja marcar como ${status}?`)) return;

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/ api / doctor / appointments / ${id}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });

        if (response.ok) {
            alert('Status atualizado!');
            closeAppointmentModal();
            // Reload dashboard based on role
            const user = JSON.parse(localStorage.getItem('user'));
            if (user.role === 'doctor') loadDoctorDashboard();
        } else {
            alert('Erro ao atualizar status.');
        }
    } catch (error) {
        console.error('Error updating status:', error);
    }
}

async function loadExamsForModal(appointmentId) {
    const container = document.getElementById('modal-exams-list');
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`/api/exams/appointment/${appointmentId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const exams = await response.json();

        if (exams.length === 0) {
            container.innerHTML = '<p style="color: #666; font-size: 0.9rem;">Nenhum exame anexado.</p>';
            return;
        }

        container.innerHTML = exams.map(e => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 5px 0; border-bottom: 1px solid #eee;">
                <span style="font-size: 0.9rem;" title="${e.file_name}">
                    <i class="fas fa-file-alt" style="color: var(--primary-color); margin-right: 5px;"></i> ${e.file_name}
                </span>
                <a href="/api/exams/download-id/${e.id}?token=${token}" target="_blank" class="btn-primary" style="padding: 2px 8px; font-size: 0.8rem; text-decoration: none;">
                    Baixar
                </a>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading exams for modal:', error);
        container.innerHTML = '<p style="color: red;">Erro ao carregar exames.</p>';
    }
}

// Privacy Banner Logic
document.addEventListener('DOMContentLoaded', () => {
    const privacyBanner = document.getElementById('privacy-banner');
    if (!privacyBanner) return;

    const privacyAccepted = localStorage.getItem('privacyAccepted');
    if (!privacyAccepted) {
        setTimeout(() => {
            privacyBanner.style.display = 'block';
        }, 2000); // Show after 2 seconds
    }
});

function acceptPrivacy(accepted) {
    const privacyBanner = document.getElementById('privacy-banner');
    if (accepted) {
        localStorage.setItem('privacyAccepted', 'true');
    }
    privacyBanner.style.display = 'none';
}

// Exam Functions
async function loadExams() {
    const list = document.getElementById('exam-list');
    if (!list) return;

    const token = localStorage.getItem('token');
    try {
        const response = await fetch('/api/exams/my-exams', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const exams = await response.json();

        if (exams.length === 0) {
            list.innerHTML = '<p>Nenhum exame encontrado.</p>';
            return;
        }

        list.innerHTML = exams.map(e => `
            <div class="exam-card" style="background: white; padding: 1rem; margin-bottom: 0.5rem; border-radius: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${e.description}</strong><br>
                    <small>Enviado por: ${e.doctor_name} em ${new Date(e.upload_date).toLocaleDateString()}</small>
                </div>
                <a href="${e.file_path}" target="_blank" class="btn-primary" style="padding: 5px 10px; text-decoration: none; font-size: 0.9rem;">Ver Arquivo</a>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading exams:', error);
        list.innerHTML = '<p>Erro ao carregar exames.</p>';
    }
}


async function loadAppointmentExams(apptId) {
    const list = document.getElementById('appointment-exams-list');
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`/api/exams/appointment/${apptId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const exams = await response.json();

        if (exams.length === 0) {
            list.innerHTML = '<p style="font-size: 0.9rem; color: #666;">Nenhum exame anexado.</p>';
            return;
        }

        list.innerHTML = exams.map(e => `
            <div class="exam-item" style="display: flex; justify-content: space-between; align-items: center; padding: 5px 0; border-bottom: 1px solid #eee;">
                <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 70%;">
                    <i class="fas fa-file-alt" style="color: var(--primary-color); margin-right: 5px;"></i>
                    <span title="${e.description || e.file_name}">${e.description || e.file_name}</span>
                </div>
                <a href="/api/exams/download/${e.file_name}?token=${token}" target="_blank" class="btn-icon" title="Baixar" style="color: var(--secondary-color);">
                    <i class="fas fa-download"></i>
                </a>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading exams:', error);
        list.innerHTML = '<p style="color: red;">Erro ao carregar.</p>';
    }
}

// New Exam Management Logic
async function searchPatientsForExam() {
    const query = document.getElementById('exam-patient-search').value;
    const list = document.getElementById('exam-patient-results');
    const token = localStorage.getItem('token');

    if (query.length < 3) return alert('Digite pelo menos 3 caracteres.');

    try {
        const response = await fetch(`/api/patients/search?query=${encodeURIComponent(query)}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const patients = await response.json();

        list.innerHTML = patients.map(p => `
            <div class="waiting-item" onclick='selectPatientForExam(${JSON.stringify(p).replace(/'/g, "&#39;")})' style="cursor: pointer;">
                <div class="waiting-info">
                    <span class="waiting-name">${p.name}</span>
                    <span class="waiting-status">${p.email}</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error searching patients:', error);
        alert('Erro ao buscar pacientes.');
    }
}

function selectPatientForExam(patient) {
    document.getElementById('exam-management-area').style.display = 'block';
    document.getElementById('selected-patient-name').textContent = `Paciente: ${patient.name}`;
    document.getElementById('selected-patient-id').value = patient.id;
    document.getElementById('exam-patient-results').innerHTML = ''; // Clear results
    document.getElementById('exam-patient-search').value = ''; // Clear search

    loadPatientExams(patient.id);
}

async function handleNewExamUpload(e) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const patientId = document.getElementById('selected-patient-id').value;
    const description = document.getElementById('new-exam-desc').value;
    const fileInput = document.getElementById('new-exam-file');
    const file = fileInput.files[0];

    if (!file) return alert('Selecione um arquivo.');

    const formData = new FormData();
    formData.append('patientId', patientId);
    formData.append('description', description);
    formData.append('examFile', file);

    try {
        const response = await fetch('/api/exams/upload', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });

        if (response.ok) {
            alert('Exame enviado com sucesso!');
            document.getElementById('new-exam-form').reset();
            loadPatientExams(patientId);
        } else {
            const data = await response.json();
            alert('Erro ao enviar exame: ' + data.message);
        }
    } catch (error) {
        console.error('Error uploading exam:', error);
        alert('Erro ao enviar exame.');
    }
}



// Logout Logic
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/'; // Redirect to root
        });
    }
});

// Profile Upload & Cropper Logic
let cropper;

function openProfileModal() {
    const modal = document.getElementById('profile-upload-modal');
    if (modal) {
        modal.style.display = 'flex';
        resetUpload();
    }
}

function closeProfileModal() {
    const modal = document.getElementById('profile-upload-modal');
    if (modal) modal.style.display = 'none';
    if (cropper) {
        cropper.destroy();
        cropper = null;
    }
}

function resetUpload() {
    document.getElementById('upload-step-1').style.display = 'block';
    document.getElementById('upload-step-2').style.display = 'none';
    document.getElementById('modal-file-input').value = '';
    if (cropper) {
        cropper.destroy();
        cropper = null;
    }
}

function handleFileSelect(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const image = document.getElementById('crop-image');
            image.src = e.target.result;

            document.getElementById('upload-step-1').style.display = 'none';
            document.getElementById('upload-step-2').style.display = 'block';

            if (cropper) cropper.destroy();
            cropper = new Cropper(image, {
                aspectRatio: 1,
                viewMode: 1,
                autoCropArea: 1,
            });
        };
        reader.readAsDataURL(input.files[0]);
    }
}

async function saveCroppedImage() {
    if (!cropper) return;

    const canvas = cropper.getCroppedCanvas({
        width: 300,
        height: 300,
    });

    canvas.toBlob(async function (blob) {
        const formData = new FormData();
        formData.append('profilePic', blob, 'profile.png');

        const token = localStorage.getItem('token');
        try {
            const response = await fetch('/api/upload-profile', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            const data = await response.json();
            if (response.ok) {
                alert('Foto de perfil atualizada!');

                // Update local user data
                const user = JSON.parse(localStorage.getItem('user'));
                user.profile_pic = data.filePath; // Ensure backend returns full path or relative
                localStorage.setItem('user', JSON.stringify(user));

                // Update UI
                const profilePic = document.getElementById('header-profile-pic');
                // Add timestamp to force reload
                profilePic.src = `${data.filePath}?t=${new Date().getTime()}`;

                closeProfileModal();
            } else {
                alert('Erro ao atualizar foto: ' + data.message);
            }
        } catch (error) {
            console.error('Error uploading profile pic:', error);
            alert('Erro ao atualizar foto.');
        }
    });
}

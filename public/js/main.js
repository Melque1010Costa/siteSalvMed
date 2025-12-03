document.addEventListener('DOMContentLoaded', () => {
    loadSpecialties();
    loadSpecialties();
    loadDoctors();
    loadStats(); // Load dynamic stats

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    const appointmentForm = document.getElementById('appointment-form');
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', handleAppointment);
        loadSpecialtiesForSelect();
    }

    const adminDoctorForm = document.getElementById('admin-doctor-form');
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

    document.getElementById('user-name').textContent = user.name;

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
    document.getElementById('patient-view').style.display = 'none';
    document.getElementById('admin-view').style.display = 'none';
    document.getElementById('doctor-view').style.display = 'none';

    if (user.role === 'admin') {
        document.getElementById('admin-view').style.display = 'block';
        loadAdminDashboard();
    } else if (user.role === 'doctor') {
        document.getElementById('doctor-view').style.display = 'block';
        loadDoctorDashboard();
    } else {
        document.getElementById('patient-view').style.display = 'block';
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

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const phone = document.getElementById('register-phone').value;

    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, phone })
        });
        const data = await response.json();

        if (response.ok) {
            alert('Registration successful! Please login.');
            toggleAuthMode();
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Registration error:', error);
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
    }
}

async function loadAppointments() {
    const list = document.getElementById('patient-appointments');
    if (!list) return;

    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        // Don't redirect here, let the page handle auth state
        return;
    }

    document.getElementById('user-name').textContent = user.name;

    try {
        const response = await fetch(`/api/appointments?userId=${user.id}`);
        const appointments = await response.json();

        list.innerHTML = appointments.map(a => `
            <div class="appointment-card">
                <h4>${a.specialty}</h4>
                <p>Data: ${new Date(a.appointment_date).toLocaleDateString()}</p>
                <p>Hora: ${a.appointment_time}</p>
                <p>Status: ${a.status}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading appointments:', error);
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

        // Doctors List
        loadAdminDoctors();
        loadSpecialtiesForSelect(); // Ensure specialties are loaded for the form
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
                    <small>${d.specialty} - CRM: ${d.crm}</small>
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

async function handleRegisterDoctor(e) {
    e.preventDefault();
    const token = localStorage.getItem('token');

    const name = document.getElementById('doc-name').value;
    const email = document.getElementById('doc-email').value;
    const password = document.getElementById('doc-password').value;
    const phone = document.getElementById('doc-phone').value;
    const specialtyId = document.getElementById('doc-specialty').value;
    const crm = document.getElementById('doc-crm').value;
    const bio = document.getElementById('doc-bio').value;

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
            document.getElementById('admin-doctor-form').reset();
            loadAdminDoctors();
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
    const token = localStorage.getItem('token');
    try {
        const response = await fetch('/api/doctor/appointments', { headers: { 'Authorization': `Bearer ${token}` } });
        currentDoctorAppointments = await response.json();
        renderCalendar(currentDoctorAppointments, 'calendar-container', 'current-week-label', currentCalendarDate);

        // Initialize Right Sidebar
        loadRightSidebar();
    } catch (error) {
        console.error('Error loading schedule:', error);
    }
}

// Right Sidebar Logic
let currentSidebarTab = 'queue';
let selectedAppointmentForNotes = null;

function loadRightSidebar() {
    switchSidebarTab('queue');
}

function switchSidebarTab(tabId) {
    currentSidebarTab = tabId;

    // Update Tabs UI
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.tab-btn[onclick="switchSidebarTab('${tabId}')"]`).classList.add('active');

    // Update Content UI
    document.querySelectorAll('.sidebar-content').forEach(content => content.classList.remove('active'));
    document.getElementById(`tab-${tabId}`).classList.add('active');

    // Load Data
    if (tabId === 'queue') loadQueue();
    if (tabId === 'history') loadHistory();
    if (tabId === 'notes') loadNotesUI();
}

async function loadQueue() {
    const container = document.getElementById('waiting-list-container');
    const token = localStorage.getItem('token');

    try {
        const response = await fetch('/api/doctor/today', { headers: { 'Authorization': `Bearer ${token}` } });
        if (!response.ok) throw new Error('Failed to fetch queue');
        const appointments = await response.json();

        if (appointments.length === 0) {
            container.innerHTML = '<p class="loading-text">Nenhum paciente na fila hoje.</p>';
            return;
        }

        container.innerHTML = appointments.map(appt => `
            <div class="waiting-item" onclick="selectForNotes(${JSON.stringify(appt).replace(/"/g, '&quot;')})">
                <div class="waiting-time">${appt.appointment_time.slice(0, 5)}</div>
                <div class="waiting-info">
                    <span class="waiting-name">${appt.patient_name}</span>
                    <span class="waiting-status status-${appt.status}">${appt.status}</span>
                </div>
                <button onclick="openAppointmentModal(${JSON.stringify(appt).replace(/"/g, '&quot;')})" style="border: none; background: none; cursor: pointer; color: var(--primary-color);">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading queue:', error);
        container.innerHTML = '<p style="color: red;">Erro ao carregar fila.</p>';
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

    // Header Row (Time Label + 7 Days)
    grid.appendChild(createCell('Time', 'calendar-time-label'));
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    for (let i = 0; i < 7; i++) {
        const dayDate = new Date(startOfWeek);
        dayDate.setDate(startOfWeek.getDate() + i);
        const isToday = new Date().toDateString() === new Date().toDateString();
        const cell = createCell(`${days[i]} ${dayDate.getDate()}`, `calendar-day-header ${isToday ? 'today' : ''}`);
        grid.appendChild(cell);
    }

    // Time Slots (8:00 to 18:00)
    for (let hour = 8; hour <= 18; hour++) {
        // Time Label
        grid.appendChild(createCell(`${hour}:00`, 'calendar-time-label'));

        // 7 Days columns
        for (let i = 0; i < 7; i++) {
            const cell = createCell('', 'calendar-cell');
            const dayDate = new Date(startOfWeek);
            dayDate.setDate(startOfWeek.getDate() + i);

            // Use local date components to avoid timezone shifts
            const year = dayDate.getFullYear();
            const month = String(dayDate.getMonth() + 1).padStart(2, '0');
            const day = String(dayDate.getDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;

            // Find appointments for this slot
            const slotAppointments = appointments.filter(a => {
                // Handle both full ISO string and simple date string
                let apptDateStr = a.appointment_date;
                if (apptDateStr.includes('T')) {
                    apptDateStr = apptDateStr.split('T')[0];
                }

                const dateMatch = apptDateStr === dateStr;
                const timeMatch = parseInt(a.appointment_time.split(':')[0]) === hour;
                return dateMatch && timeMatch;
            });

            slotAppointments.forEach((appt, index) => {
                const block = document.createElement('div');
                // Use status for coloring if cancelled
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

                // Click to open details
                block.onclick = () => openAppointmentModal(appt);

                // Stagger if multiple (simple overlap handling)
                if (index > 0) {
                    block.style.top = `${2 + (index * 25)}px`;
                    block.style.left = `${2 + (index * 5)}px`;
                    block.style.zIndex = 10 + index;
                }
                cell.appendChild(block);
            });

            grid.appendChild(cell);
        }
    }

    container.appendChild(grid);
}

function createCell(content, className) {
    const div = document.createElement('div');
    div.className = className;
    div.textContent = content;
    return div;
}

function changeWeek(offset) {
    currentCalendarDate.setDate(currentCalendarDate.getDate() + (offset * 7));
    renderCalendar(currentDoctorAppointments, 'calendar-container', 'current-week-label', currentCalendarDate);
}

// Admin Calendar Functions
async function openDoctorCalendar(doctorId, doctorName) {
    const modal = document.getElementById('admin-calendar-modal');
    document.getElementById('modal-doctor-name').textContent = `Agenda: ${doctorName} `;
    modal.style.display = 'block';

    currentAdminCalendarDate = new Date(); // Reset to today

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/admin/doctors/${doctorId}/appointments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        currentAdminDoctorAppointments = await response.json();
        renderCalendar(currentAdminDoctorAppointments, 'admin-calendar-container', 'admin-week-label', currentAdminCalendarDate);
    } catch (error) {
        console.error('Error fetching doctor calendar:', error);
        alert('Erro ao carregar agenda.');
    }
}

function closeAdminCalendar() {
    document.getElementById('admin-calendar-modal').style.display = 'none';
}

function changeAdminWeek(offset) {
    currentAdminCalendarDate.setDate(currentAdminCalendarDate.getDate() + (offset * 7));
    renderCalendar(currentAdminDoctorAppointments, 'admin-calendar-container', 'admin-week-label', currentAdminCalendarDate);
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

    content.innerHTML = `
        <p><strong>Paciente:</strong> ${appt.patient_name}</p>
        <p><strong>Data:</strong> ${new Date(appt.appointment_date).toLocaleDateString()}</p>
        <p><strong>Hora:</strong> ${appt.appointment_time}</p>
        <p><strong>Status:</strong> ${appt.status}</p>
        ${appt.insurance ? `<p><strong>Convênio:</strong> ${appt.insurance}</p>` : ''}
        ${appt.appointment_type ? `<p><strong>Tipo:</strong> ${appt.appointment_type}</p>` : ''}
        ${appt.observation ? `<p><strong>Obs:</strong> ${appt.observation}</p>` : ''}
    `;

    // Show/Hide buttons based on status
    const btnCancel = document.getElementById('btn-cancel-appt');
    const btnComplete = document.getElementById('btn-complete-appt');

    if (appt.status === 'cancelled' || appt.status === 'completed') {
        btnCancel.style.display = 'none';
        btnComplete.style.display = 'none';
    } else {
        btnCancel.style.display = 'inline-block';
        btnComplete.style.display = 'inline-block';

        // Add event listeners
        btnCancel.onclick = () => updateAppointmentStatus(appt.id, 'cancelled');
        btnComplete.onclick = () => updateAppointmentStatus(appt.id, 'completed');
    }

    modal.style.display = 'block';
}

function closeAppointmentModal() {
    document.getElementById('appointment-modal').style.display = 'none';
}

async function updateAppointmentStatus(id, status) {
    if (!confirm(`Tem certeza que deseja marcar como ${status}?`)) return;

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/doctor/appointments/${id}/status`, {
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

function openUploadExamModal() {
    document.getElementById('upload-exam-modal').style.display = 'block';
}

function closeUploadExamModal() {
    document.getElementById('upload-exam-modal').style.display = 'none';
}

async function handleUploadExam(e) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const patientId = document.getElementById('exam-patient-id').value;
    const description = document.getElementById('exam-desc').value;
    const fileInput = document.getElementById('exam-file');
    const file = fileInput.files[0];

    if (!file) {
        alert('Selecione um arquivo.');
        return;
    }

    const formData = new FormData();
    formData.append('patientId', patientId);
    formData.append('description', description);
    formData.append('examFile', file);

    try {
        const response = await fetch('/api/exams/upload', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        if (response.ok) {
            alert('Exame enviado com sucesso!');
            closeUploadExamModal();
            document.getElementById('upload-exam-form').reset();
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

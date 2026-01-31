// ============================================
// STATE MANAGEMENT
// ============================================
let currentUser = null;
let quillEditor = null;
let currentTemplate = 'modern';

// Default Data Structure
let cvData = {
    personal: { name: '', title: '', email: '', phone: '', address: '', image: '' },
    summary: '',
    skills: [],
    experience: [],
    education: []
};

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Splash Screen Logic
    setTimeout(() => {
        const splash = document.getElementById('splash-screen');
        if (splash) {
            splash.classList.add('fade-out');
            setTimeout(() => splash.remove(), 800); // Remove from DOM after transition
        }
    }, 2500); // 2.5 seconds display time

    // Modifying flow to bypass to dashboard directly when splash starts to fade
    setTimeout(() => {
        initGuestSession();
    }, 2000); // Trigger slightly before splash disappears for smoothness
    initQuill();
    initEventListeners();
});

function initQuill() {
    quillEditor = new Quill('#editor-container', {
        theme: 'snow',
        modules: {
            toolbar: [['bold', 'italic', 'underline'], [{ 'list': 'ordered' }, { 'list': 'bullet' }]]
        }
    });

    // Save content on change
    quillEditor.on('text-change', () => {
        cvData.summary = quillEditor.root.innerHTML;
        saveData();
    });
}

// ============================================
// AUTHENTICATION
// ============================================
function switchAuth(type) {
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active-form'));
    document.getElementById(`${type}-form`).classList.add('active-form');
}

// function checkSession() {
//     const sessionUser = localStorage.getItem('activeUser');
//     if (sessionUser) {
//         currentUser = JSON.parse(sessionUser);
//         loadUserData();
//         showLanding();
//     }
// }

function initGuestSession() {
    // Try to load existing user or create guest
    const sessionUser = localStorage.getItem('activeUser');
    if (sessionUser) {
        currentUser = JSON.parse(sessionUser);
    } else {
        // Create a temporary guest structure
        currentUser = {
            name: 'Guest User',
            email: 'guest@resumecraft.com',
            data: cvData // Use default empty/demo data
        };
    }
    loadUserData();
    showDashboard();
}

function register(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const pass = document.getElementById('reg-password').value;

    if (localStorage.getItem(`user_${email}`)) {
        alert('User already exists!');
        return;
    }

    const newUser = { name, email, pass, data: cvData };
    localStorage.setItem(`user_${email}`, JSON.stringify(newUser));
    alert('Registration Successful! Please Login.');
    switchAuth('login');
}

function login(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-password').value;

    const storedUser = localStorage.getItem(`user_${email}`);

    if (storedUser) {
        const userObj = JSON.parse(storedUser);
        if (userObj.pass === pass) {
            currentUser = userObj;
            localStorage.setItem('activeUser', JSON.stringify(userObj));
            loadUserData();
            showDashboard();
        } else {
            alert('Incorrect Password');
        }
    } else {
        alert('User not found');
    }
}

function logout() {
    localStorage.removeItem('activeUser');
    currentUser = null;
    location.reload();
}

// NEW: Post-Login Landing Page
function showLanding() {
    // Hide Auth
    document.getElementById('auth-section').classList.remove('active-section');
    document.getElementById('auth-section').classList.add('hidden-section');
    document.getElementById('auth-section').style.display = 'none';

    // Show Landing
    const landing = document.getElementById('landing-section');
    landing.classList.remove('hidden-section');
    landing.style.display = 'block';

    if (currentUser) {
        document.getElementById('landing-user-name').innerText = `Hello, ${currentUser.name}`;
    }

    const demoArea = document.getElementById('demo-cv-area');
    if (!demoArea) return;

    // DECISION: Show User's CV or Demo CV?
    // Check if user has at least a name in their data
    if (cvData.personal.name && cvData.personal.name.trim() !== '') {
        // Show REAL User CV
        let html = '';
        /* We use currentTemplate or default to fusion if not set */
        /* Assuming 'currentTemplate' is globally tracked. If not saved in user object, defaults to 'modern' */

        switch (currentTemplate) {
            case 'modern': html = renderModern(); break;
            case 'creative': html = renderCreative(); break;
            case 'minimal': html = renderMinimal(); break;
            default: html = renderFusion(); break;
        }
        demoArea.innerHTML = html;

        // Change text to reflect it's their CV
        const title = document.querySelector('#landing-section h2');
        if (title) title.innerText = "Your Resume Preview";

        const sub = document.querySelector('#landing-section p');
        if (sub) sub.innerText = "Continue editing to perfect it.";

        // Update Button Text
        const btn = document.querySelector('#landing-section .btn-primary');
        if (btn) btn.innerHTML = 'Edit CV <i class="fa-solid fa-pen"></i>';

    } else {
        // Show DEMO CV (User hasn't started yet)
        const demoData = getDemoData();

        // Swap data to render demo
        const originalData = JSON.parse(JSON.stringify(cvData));
        const tempBackup = cvData;
        cvData = demoData;

        // Render Fusion as the default beautiful demo
        demoArea.innerHTML = renderFusion();

        cvData = tempBackup;

        // Reset Text for New Users
        const title = document.querySelector('#landing-section h2');
        if (title) title.innerText = "Professional Templates";

        const sub = document.querySelector('#landing-section p');
        if (sub) sub.innerText = "Select a style in the editor. Here is a preview of what you can build.";

        const btn = document.querySelector('#landing-section .btn-primary');
        if (btn) btn.innerHTML = 'Create CV <i class="fa-solid fa-plus"></i>';
    }
}

function getDemoData() {
    return {
        personal: {
            name: 'Alex Morgan',
            title: 'Creative Director',
            email: 'hello@alexmorgan.design',
            phone: '+1 (555) 123-4567',
            address: 'San Francisco, CA',
            image: ''
        },
        summary: '<p>A multi-disciplinary <strong>Creative Director</strong> with over 10 years of experience. Specializing in brand identity, digital product design, and leading high-performing teams to deliver award-winning solutions.</p>',
        skills: ['Creative Direction', 'UI/UX Design', 'Brand Strategy', 'Team Leadership', 'Prototyping', 'Adobe Suite'],
        experience: [
            { title: 'Senior Creative Director', company: 'Global Tech Solutions', year: '2019 - Present', desc: 'Leading a team of 15 designers across 3 continents. Spearheaded the rebrand of the company flagship product.' },
            { title: 'Lead Product Designer', company: 'Innovate Studio', year: '2015 - 2019', desc: 'Designed user-centric interfaces for Fintech startups. Increased user retention by 40% through UX improvements.' }
        ],
        education: [
            { degree: 'Master of Fine Arts', school: 'Royal College of Art', year: '2013 - 2015' },
            { degree: 'BA Graphic Design', school: 'California College of the Arts', year: '2009 - 2013' }
        ]
    };
}

function goToEditor() {
    document.getElementById('landing-section').classList.add('hidden-section');
    document.getElementById('landing-section').style.display = 'none';

    showDashboard();
}

function showDashboard() {
    // Original showDashboard logic
    document.getElementById('auth-section').classList.remove('active-section');
    document.getElementById('auth-section').classList.add('hidden-section');
    document.getElementById('auth-section').style.display = 'none';

    const dash = document.getElementById('dashboard-section');
    dash.classList.remove('hidden-section');
    dash.style.display = 'block';

    if (currentUser) {
        document.getElementById('user-display-name').innerText = currentUser.name;
    }
}

// ============================================
// DATA HANDLING
// ============================================
function loadUserData() {
    // Determine if we have saved data or need to use default
    // We bind deep copy of saved data or default to avoid reference issues
    if (currentUser.data) {
        cvData = currentUser.data;
    }

    // Populate Fields
    document.getElementById('input-name').value = cvData.personal.name || '';
    document.getElementById('input-title').value = cvData.personal.title || '';
    document.getElementById('input-email').value = cvData.personal.email || '';
    document.getElementById('input-phone').value = cvData.personal.phone || '';
    document.getElementById('input-address').value = cvData.personal.address || '';
    // Image is file input, cannot set value security. 
    // We could show a preview if we wanted, but for now just storing the data.

    if (quillEditor) quillEditor.root.innerHTML = cvData.summary || '';

    // Render Lists
    renderSkillsList();
    renderExperienceList();
    renderEducationList();
}

function saveData() {
    if (!currentUser) return;

    // Update Personal object from inputs
    cvData.personal.name = document.getElementById('input-name').value;
    cvData.personal.title = document.getElementById('input-title').value;
    cvData.personal.email = document.getElementById('input-email').value;
    cvData.personal.phone = document.getElementById('input-phone').value;
    cvData.personal.address = document.getElementById('input-address').value;
    // Image handled separately by event listener

    // Update USER in localStorage
    currentUser.data = cvData;
    try {
        localStorage.setItem(`user_${currentUser.email}`, JSON.stringify(currentUser));
        localStorage.setItem('activeUser', JSON.stringify(currentUser)); // Keep session in sync
    } catch (e) {
        if (e.name === 'QuotaExceededError') {
            alert('Storage full! Please use a smaller image or fewer details.');
        }
    }
}

function initEventListeners() {
    // Auth Forms
    document.getElementById('register-form').addEventListener('submit', register);
    document.getElementById('login-form').addEventListener('submit', login);

    // Live Save for Inputs
    const inputs = document.querySelectorAll('#tab-personal input:not([type="file"])');
    inputs.forEach(input => {
        input.addEventListener('input', saveData);
    });

    // Image Upload Handling
    const imageInput = document.getElementById('input-image-upload');
    if (imageInput) {
        imageInput.addEventListener('change', function (e) {
            const file = e.target.files[0];
            if (file) {
                if (file.size > 500000) { // 500KB limit check
                    alert('Image is too large. Please use an image under 500KB.');
                    this.value = ''; // Clear input
                    return;
                }

                const reader = new FileReader();
                reader.onloadend = function () {
                    cvData.personal.image = reader.result;
                    saveData();
                }
                reader.readAsDataURL(file);
            }
        });
    }
}

// ============================================
// DYNAMIC FIELDS
// ============================================

// --- SKILLS ---
function addSkill() {
    const input = document.getElementById('new-skill');
    const val = input.value.trim();
    if (val) {
        cvData.skills.push(val);
        input.value = '';
        saveData();
        renderSkillsList();
    }
}

function removeSkill(index) {
    cvData.skills.splice(index, 1);
    saveData();
    renderSkillsList();
}

function renderSkillsList() {
    const container = document.getElementById('skills-list');
    container.innerHTML = cvData.skills.map((skill, index) => `
        <div class="tag-pill">
            ${skill}
            <i class="fa-solid fa-times" onclick="removeSkill(${index})"></i>
        </div>
    `).join('');
}

// --- EXPERIENCE ---
function addExperienceForm() {
    cvData.experience.push({ title: 'Job Title', company: 'Company', year: '2020 - Present', desc: 'Description' });
    saveData();
    renderExperienceList();
}

function updateExperience(index, field, val) {
    cvData.experience[index][field] = val;
    saveData();
}

function removeExperience(index) {
    cvData.experience.splice(index, 1);
    saveData();
    renderExperienceList();
}

function renderExperienceList() {
    const container = document.getElementById('experience-list');
    container.innerHTML = '';

    cvData.experience.forEach((exp, index) => {
        const div = document.createElement('div');
        div.className = 'card-item';
        div.innerHTML = `
            <button class="delete-btn" onclick="removeExperience(${index})"><i class="fa-solid fa-trash"></i></button>
            <div class="form-grid">
                <div class="input-group">
                    <label>Job Title</label>
                    <input type="text" value="${exp.title}" oninput="updateExperience(${index}, 'title', this.value)">
                </div>
                <div class="input-group">
                    <label>Company</label>
                    <input type="text" value="${exp.company}" oninput="updateExperience(${index}, 'company', this.value)">
                </div>
                <div class="input-group full-width">
                    <label>Years</label>
                    <input type="text" value="${exp.year}" oninput="updateExperience(${index}, 'year', this.value)">
                </div>
                <div class="input-group full-width">
                    <label>Description</label>
                    <textarea style="width:100%; background:rgba(255,255,255,0.03); border:1px solid var(--glass-border); padding:10px; color:white; border-radius:8px;" oninput="updateExperience(${index}, 'desc', this.value)">${exp.desc}</textarea>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

// --- EDUCATION ---
function addEducationForm() {
    cvData.education.push({ degree: 'Degree', school: 'School/University', year: '2016 - 2020' });
    saveData();
    renderEducationList();
}

function updateEducation(index, field, val) {
    cvData.education[index][field] = val;
    saveData();
}

function removeEducation(index) {
    cvData.education.splice(index, 1);
    saveData();
    renderEducationList();
}

function renderEducationList() {
    const container = document.getElementById('education-list');
    container.innerHTML = '';

    cvData.education.forEach((edu, index) => {
        const div = document.createElement('div');
        div.className = 'card-item';
        div.innerHTML = `
            <button class="delete-btn" onclick="removeEducation(${index})"><i class="fa-solid fa-trash"></i></button>
            <div class="form-grid">
                <div class="input-group">
                    <label>Degree</label>
                    <input type="text" value="${edu.degree}" oninput="updateEducation(${index}, 'degree', this.value)">
                </div>
                <div class="input-group">
                    <label>School</label>
                    <input type="text" value="${edu.school}" oninput="updateEducation(${index}, 'school', this.value)">
                </div>
                <div class="input-group full-width">
                    <label>Year</label>
                    <input type="text" value="${edu.year}" oninput="updateEducation(${index}, 'year', this.value)">
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

// ============================================
// UI NAVIGATION
// ============================================
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.editor-tab').forEach(t => t.classList.remove('active'));
    // Show target
    document.getElementById(`tab-${tabName}`).classList.add('active');

    // Default active styling for sidebar
    const items = document.querySelectorAll('.editor-nav li');
    items.forEach(i => i.classList.remove('active'));
    // Find simple text match or binding (simplified for now by clicking)
    event.currentTarget.classList.add('active');
}

function selectTemplate(tmpl) {
    currentTemplate = tmpl;
    // Visually Select
    document.querySelectorAll('.template-card').forEach(c => c.classList.remove('selected'));
    event.currentTarget.classList.add('selected');

    // If preview is open, re-render?
    // User flow: Select -> Click Preview
}

// ============================================
// PREVIEW AND PDF
// ============================================
function generatePreview() {
    const area = document.getElementById('cv-preview-area');
    document.getElementById('preview-overlay').style.display = 'flex';

    // Check if user has data, otherwise use demo
    let dataToRender = cvData;
    let usingDemo = false;

    if (!cvData.personal.name || cvData.personal.name.trim() === '') {
        dataToRender = getDemoData();
        usingDemo = true;
        // Temporarily swap for rendering without mutating global state permanently
        // (Render functions rely on global cvData variable)
        var originalData = cvData;
        cvData = dataToRender;
    }

    let html = '';

    if (currentTemplate === 'modern') {
        html = renderModern();
    } else if (currentTemplate === 'creative') {
        html = renderCreative();
    } else if (currentTemplate === 'minimal') {
        html = renderMinimal();
    } else {
        html = renderFusion();
    }

    area.innerHTML = html;

    if (usingDemo) {
        // Restore empty user data after render
        cvData = originalData;

        // Optional: Add a subtle notice that this is a demo?
        // For now, keeping it clean as per "beautiful demo template" request
    }
}

function closePreview() {
    document.getElementById('preview-overlay').style.display = 'none';
}

function downloadPDF() {
    const element = document.getElementById('cv-preview-area');
    const opt = {
        margin: 0,
        filename: `resume_${cvData.personal.name || 'user'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
}

// ============================================
// TEMPLATE RENDERERS
// ============================================

// 1. MODERN (Sidebar + Main)
function renderModern() {
    const { personal, summary, skills, experience, education } = cvData;

    const expHTML = experience.map(e => `
        <div style="margin-bottom: 20px;">
            <div style="font-weight: 700; font-size: 1.1em;">${e.title}</div>
            <div style="color: #666; font-style: italic;">${e.company} | ${e.year}</div>
            <div style="font-size: 0.9em; margin-top: 5px;">${e.desc}</div>
        </div>
    `).join('');

    const eduHTML = education.map(e => `
        <div style="margin-bottom: 15px;">
            <div style="font-weight: 700;">${e.degree}</div>
            <div style="font-size: 0.9em;">${e.school}, ${e.year}</div>
        </div>
    `).join('');

    const skillsHTML = skills.map(s => `
        <div style="background:rgba(255,255,255,0.1); padding: 5px; margin-bottom: 5px;">${s}</div>
    `).join('');

    return `
    <div class="cv-container cv-modern">
        <div class="sidebar">
            ${personal.image ? `<img src="${personal.image}" class="profile-img">` : ''}
            
            <div class="section-title">Contact</div>
            <div style="font-size: 0.9em; line-height: 1.6;">
                <p><i class="fa fa-envelope"></i> ${personal.email}</p>
                <p><i class="fa fa-phone"></i> ${personal.phone}</p>
                <p><i class="fa fa-map-marker"></i> ${personal.address}</p>
            </div>

            <div class="section-title">Education</div>
            ${eduHTML}

            <div class="section-title">Skills</div>
            ${skillsHTML}
        </div>
        <div class="main-content">
            <h1>${personal.name}</h1>
            <p class="job-title">${personal.title}</p>
            
            <div class="section-title">Professional Profile</div>
            <div style="font-size: 0.95em;">${summary}</div>
            
            <div class="section-title">Experience</div>
            ${expHTML}
        </div>
    </div>
    `;
}

// 2. CREATIVE
function renderCreative() {
    const { personal, summary, skills, experience, education } = cvData;

    const expHTML = experience.map(e => `
        <div style="margin-bottom: 25px; border-left: 2px solid #f1c40f; padding-left: 15px;">
            <h3 style="font-weight: 700;">${e.title}</h3>
            <p style="color: #666;">${e.company} <span style="color: #aaa;">//</span> ${e.year}</p>
            <p style="margin-top: 5px;">${e.desc}</p>
        </div>
    `).join('');

    return `
    <div class="cv-container cv-creative">
        <header>
            <div>
                <h1>${personal.name}</h1>
                <div class="job-title">${personal.title}</div>
            </div>
            <div style="text-align: right; font-size: 0.9em;">
                <p>${personal.email}</p>
                <p>${personal.phone}</p>
                <p>${personal.address}</p>
            </div>
        </header>
        
        <div class="section-title">About Me</div>
        <div>${summary}</div>
        
        <div class="cv-grid">
            <div>
                <div class="section-title">Experience</div>
                ${expHTML}
            </div>
            <div>
                <div class="section-title">Education</div>
                ${education.map(e => `<p><strong>${e.degree}</strong><br>${e.school}<br><small>${e.year}</small></p>`).join('<hr style="margin:10px 0; opacity:0.2;">')}
                
                <div class="section-title">Skills</div>
                <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                    ${skills.map(s => `<span style="border: 1px solid #333; padding: 2px 8px; font-size: 0.8em;">${s}</span>`).join('')}
                </div>
            </div>
        </div>
    </div>
    `;
}

// 3. MINIMAL
function renderMinimal() {
    const { personal, summary, skills, experience, education } = cvData;

    return `
    <div class="cv-container cv-minimal">
        <header>
            <h1>${personal.name}</h1>
            <p class="job-title">${personal.title}</p>
            <p style="margin-top: 15px; font-size:0.9em; color: #666;">${personal.email} | ${personal.phone} | ${personal.address}</p>
        </header>
        
        <div class="section-title">Summary</div>
        <div style="text-align: center; max-width: 80%; margin: 0 auto; color: #444;">${summary}</div>
        
        <div class="section-title">Experience</div>
        ${experience.map(e => `
            <div style="margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between;">
                    <div style="font-weight: 600;">${e.title}</div>
                    <div style="font-size: 0.9em;">${e.year}</div>
                </div>
                <div style="font-size: 0.9em; font-style: italic; margin-bottom: 5px;">${e.company}</div>
                <div style="font-size: 0.95em; color: #555;">${e.desc}</div>
            </div>
        `).join('')}
        
        <div class="section-title">Education & Skills</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div>
                ${education.map(e => `<div><strong>${e.degree}</strong>, ${e.school} (${e.year})</div>`).join('<br>')}
            </div>
            <div>
                ${skills.join(' • ')}
            </div>
        </div>
    </div>
    `;
}

// 4. FUSION
function renderFusion() {
    const { personal, summary, skills, experience, education } = cvData;

    return `
    <div class="cv-container cv-fusion">
        <div class="cv-fusion-header">
            <h1>${personal.name}</h1>
            <p class="job-title">${personal.title}</p>
            <div style="margin-top: 20px; font-size: 0.9em; opacity: 0.9; display: flex; gap: 20px;">
                <span>${personal.email}</span>
                <span>${personal.phone}</span>
                <span>${personal.address}</span>
            </div>
        </div>
        
        <div class="cv-fusion-body">
            <div>
                <div class="section-title">Profile</div>
                <div>${summary}</div>
                
                <div class="section-title">Work History</div>
                ${experience.map(e => `
                    <div style="margin-bottom: 25px;">
                        <h4 style="margin-bottom: 2px;">${e.title}</h4>
                        <div style="color: #3498db; font-size: 0.9em; margin-bottom: 5px;">${e.company} | ${e.year}</div>
                        <p style="font-size: 0.95em; line-height: 1.5;">${e.desc}</p>
                    </div>
                `).join('')}
            </div>
            
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; height: fit-content;">
                <div class="section-title" style="margin-top:0;">Skills</div>
                <ul style="padding-left: 20px;">
                    ${skills.map(s => `<li>${s}</li>`).join('')}
                </ul>
                
                <div class="section-title">Education</div>
                ${education.map(e => `
                    <div style="margin-bottom: 15px;">
                        <div style="font-weight: 600;">${e.degree}</div>
                        <div style="font-size: 0.9em;">${e.school}</div>
                        <div style="font-size: 0.8em; color: #777;">${e.year}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    </div>
    `;
}

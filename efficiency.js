/**
 * TallerFísica - Lógica del Momento 3: Pérdidas Mecánicas, Editor de Foro y Feed Simulado
 */

window.EfficiencyManager = {
    baseEfficiency: 65.0,
    currentEfficiency: 65.0,
    
    // Virtual classmate database for forum interaction
    classmateReplies: [
        {
            name: "Lucas Benítez",
            role: "Especialidad Electromecánica",
            tag: "classmate-tag",
            time: "Hace 2 minutos",
            content: "¡Excelente propuesta! Coincido plenamente en que la alineación láser es fundamental. En las prácticas del taller del año pasado, notamos que un desalineamiento de apenas 1.5mm duplicaba la temperatura en el acoplamiento debido a las fuerzas radiales, disipando mucha energía en forma de calor y deteriorando los rodamientos de forma prematura. ¡Muy buen aporte!"
        },
        {
            name: "Sofía Martínez",
            role: "Especialidad Automotriz",
            tag: "classmate-tag",
            time: "Hace 5 minutos",
            content: "Muy completo tu análisis técnico. Sumaría a tu propuesta la importancia de programar análisis predictivos de vibraciones. A veces, aunque usemos lubricantes sintéticos de primera calidad, las vibraciones por holguras mecánicas siguen generando pérdidas por fricción no deseadas. Es clave medir para controlar el rendimiento general."
        }
    ],

    init() {
        this.initMeasuresToggles();
        this.initForumEditor();
        this.loadSavedState();
        this.updateEfficiencyUI();
    },

    initMeasuresToggles() {
        const toggles = document.querySelectorAll('.measure-toggle');
        toggles.forEach(toggle => {
            toggle.addEventListener('change', () => {
                this.calculateEfficiency();
                this.animateGears();
            });
        });
    },

    calculateEfficiency() {
        let eff = this.baseEfficiency;

        const lub = document.getElementById('measure-lubricant').checked;
        const alig = document.getElementById('measure-alignment').checked;
        const bear = document.getElementById('measure-bearing').checked;

        if (lub) eff += 10.0;
        if (alig) eff += 8.0;
        if (bear) eff += 6.0;

        this.currentEfficiency = eff;
        this.updateEfficiencyUI();
    },

    updateEfficiencyUI() {
        const loss = 100.0 - this.currentEfficiency;
        
        // Update stats card numbers
        document.getElementById('val-eff-total').innerText = `${this.currentEfficiency.toFixed(1)}%`;
        document.getElementById('val-eff-loss').innerText = `${loss.toFixed(1)}%`;

        // Update SVG texts
        document.getElementById('txt-useful-percent').textContent = `${this.currentEfficiency.toFixed(0)}%`;
        document.getElementById('txt-loss-percent').textContent = `${loss.toFixed(0)}%`;

        // Adjust SVG arrow widths dynamically to represent flow size
        const outputArrow = document.getElementById('output-energy-arrow');
        const lossArrow = document.getElementById('dissipated-arrow');

        if (outputArrow) {
            // base thickness is 8px at 65% efficiency, scale between 6px and 14px
            const thickness = 6 + (this.currentEfficiency - 65) * 0.3;
            outputArrow.setAttribute('stroke-width', thickness);
        }

        if (lossArrow) {
            // base thickness is 6px at 35% losses, scale down with lower losses
            const thickness = Math.max(2, 6 - (35 - loss) * 0.2);
            lossArrow.setAttribute('stroke-width', thickness);
        }
    },

    animateGears() {
        // Spin gears slightly when toggling changes as immediate visual feedback
        const gearDrive = document.getElementById('gear-drive');
        const gearDriven = document.getElementById('gear-driven');

        if (gearDrive && gearDriven) {
            gearDrive.style.transition = 'transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)';
            gearDriven.style.transition = 'transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)';

            const randomRot = Math.floor(Math.random() * 90) + 45;
            gearDrive.setAttribute('transform', `translate(140, 110) rotate(${randomRot})`);
            gearDriven.setAttribute('transform', `translate(210, 110) rotate(${-randomRot * (40/30)})`); // reverse and gear ratio scaled
        }
    },

    // ==========================================
    // FORUM EDITOR & FEED LOGIC
    // ==========================================
    initForumEditor() {
        const textarea = document.getElementById('forum-post-input');
        const publishBtn = document.getElementById('btn-publish-post');

        if (textarea) {
            textarea.addEventListener('input', () => {
                this.updateWordCount();
            });
        }

        if (publishBtn) {
            publishBtn.addEventListener('click', () => {
                this.publishPost();
            });
        }
    },

    updateWordCount() {
        const textarea = document.getElementById('forum-post-input');
        const text = textarea.value.trim();
        
        // Count words splitting by spaces, filtering out empty strings
        const words = text === "" ? 0 : text.split(/\s+/).filter(w => w.length > 0).length;

        document.getElementById('val-word-count').innerText = words;

        const warning = document.getElementById('word-limit-warning');
        if (words > 150) {
            warning.style.display = 'inline-block';
            textarea.classList.add('border-danger');
        } else {
            warning.style.display = 'none';
            textarea.classList.remove('border-danger');
        }
    },

    publishPost() {
        const textarea = document.getElementById('forum-post-input');
        const text = textarea.value.trim();
        const words = text === "" ? 0 : text.split(/\s+/).filter(w => w.length > 0).length;

        if (text === "") {
            alert('Por favor, redacta tu propuesta técnica antes de publicar.');
            return;
        }

        if (words > 150) {
            alert('Tu propuesta excede el límite de 150 palabras estipulado por la cátedra.');
            return;
        }

        // Save to localStorage
        localStorage.setItem('saved_forum_post', text);
        
        // Build the simulated feed below
        this.renderFeed(text);

        alert('Aporte técnico publicado con éxito en el foro simulado.');

        // Update global progress
        if (window.MainApp) {
            window.MainApp.updateProgress();
            window.MainApp.updateReportPreview();
        }
    },

    renderFeed(studentText) {
        const feedArea = document.getElementById('forum-feed');
        const feedList = document.getElementById('feed-list');
        
        if (!feedArea || !feedList) return;

        feedArea.style.display = 'block';
        feedList.innerHTML = '';

        // 1. Add student's post
        const studentName = document.getElementById('student-name').value || "Estudiante del Taller";
        const studentCourse = document.getElementById('student-course').value || "Física Aplicada";

        const studentItem = document.createElement('div');
        studentItem.className = 'feed-item';
        studentItem.innerHTML = `
            <div class="feed-item-header">
                <span class="user-name student-tag"><i class="fa-solid fa-user-graduate"></i> ${studentName} (${studentCourse})</span>
                <span class="post-time">Justo ahora</span>
            </div>
            <p class="post-content">${studentText}</p>
        `;
        feedList.appendChild(studentItem);

        // 2. Add classmate responses
        this.classmateReplies.forEach((reply, idx) => {
            // delay rendering slightly to simulate internet loading
            setTimeout(() => {
                const item = document.createElement('div');
                item.className = 'feed-item';
                item.innerHTML = `
                    <div class="feed-item-header">
                        <span class="user-name ${reply.tag}"><i class="fa-solid fa-user"></i> ${reply.name} (${reply.role})</span>
                        <span class="post-time">${reply.time}</span>
                    </div>
                    <p class="post-content">${reply.content}</p>
                `;
                feedList.appendChild(item);
                // scroll feed to bottom
                feedList.scrollTop = feedList.scrollHeight;
            }, (idx + 1) * 600);
        });
    },

    loadSavedState() {
        const savedPost = localStorage.getItem('saved_forum_post');
        if (savedPost) {
            const textarea = document.getElementById('forum-post-input');
            if (textarea) {
                textarea.value = savedPost;
                this.updateWordCount();
                this.renderFeed(savedPost);
            }
        }
    },

    isCompleted() {
        return localStorage.getItem('saved_forum_post') !== null;
    }
};

// Global scope insertion helper
window.insertKeyword = function(word) {
    const textarea = document.getElementById('forum-post-input');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentText = textarea.value;

    textarea.value = currentText.substring(0, start) + word + currentText.substring(end);
    textarea.focus();
    
    // set cursor position after inserted word
    textarea.selectionStart = textarea.selectionEnd = start + word.length;
    
    // trigger input calculations
    window.EfficiencyManager.updateWordCount();
};

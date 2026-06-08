/**
 * TallerFísica - Lógica General y Coordinación de la SPA (main.js)
 */

window.MainApp = {
    init() {
        this.initTabs();
        this.initReportForm();
        
        // Initialize sub-managers
        if (window.TheoryManager) window.TheoryManager.init();
        if (window.SimulatorManager) window.SimulatorManager.init();
        if (window.EfficiencyManager) window.EfficiencyManager.init();

        this.updateProgress();
        this.updateReportPreview();
        this.setDefaultDate();
    },

    initTabs() {
        const navButtons = document.querySelectorAll('.nav-menu .nav-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetTabId = btn.getAttribute('data-tab');

                // Deactivate all buttons
                navButtons.forEach(b => b.classList.remove('active'));
                // Hide all tab contents
                tabContents.forEach(tab => tab.classList.remove('active'));

                // Activate current button and tab
                btn.classList.add('active');
                const targetTab = document.getElementById(targetTabId);
                if (targetTab) {
                    targetTab.classList.add('active');
                }

                // Pause active simulations when leaving their respective tabs
                this.handleTabTransition(targetTabId);
            });
        });
    },

    handleTabTransition(tabId) {
        // Stop Case A and B if we leave simulators tab
        if (tabId !== 'tab-simulators' && window.SimulatorManager) {
            window.SimulatorManager.stopA();
            window.SimulatorManager.stopB();
        }

        // Re-typeset math elements if loading the preview report or simulators
        if (window.MathJax && window.MathJax.typesetPromise) {
            window.MathJax.typesetPromise();
        }

        // If visiting the report delivery tab, sync preview data
        if (tabId === 'tab-report') {
            this.updateReportPreview();
        }
    },

    updateProgress() {
        let progress = 0;

        // Momento 1: Concept Map completion (33%)
        const m1Completed = window.TheoryManager && window.TheoryManager.isCompleted();
        if (m1Completed) progress += 33;

        // Momento 2: Simulators saved (34%)
        const m2Completed = window.SimulatorManager && window.SimulatorManager.isCompleted();
        if (m2Completed) progress += 34;

        // Momento 3: Forum published (33%)
        const m3Completed = window.EfficiencyManager && window.EfficiencyManager.isCompleted();
        if (m3Completed) progress += 33;

        // Update UI Progress Bar
        const bar = document.getElementById('global-progress-bar');
        const label = document.getElementById('global-progress-percent');
        
        if (bar && label) {
            bar.style.width = `${progress}%`;
            label.innerText = `${progress}%`;
        }
    },

    initReportForm() {
        const inputName = document.getElementById('student-name');
        const inputCourse = document.getElementById('student-course');
        const inputDate = document.getElementById('student-date');

        // Dynamic update on typing
        const syncMeta = () => {
            document.getElementById('preview-student-name').innerText = inputName.value || "Estudiante del Taller";
            document.getElementById('preview-student-course').innerText = inputCourse.value || "Física Aplicada";
            
            const dateVal = inputDate.value ? this.formatDate(inputDate.value) : "-";
            document.getElementById('preview-student-date').innerText = dateVal;

            // save metadata to localStorage
            localStorage.setItem('student_meta_name', inputName.value);
            localStorage.setItem('student_meta_course', inputCourse.value);
            localStorage.setItem('student_meta_date', inputDate.value);
        };

        inputName.addEventListener('input', syncMeta);
        inputCourse.addEventListener('input', syncMeta);
        inputDate.addEventListener('change', syncMeta);

        // Load saved meta
        const savedName = localStorage.getItem('student_meta_name');
        const savedCourse = localStorage.getItem('student_meta_course');
        const savedDate = localStorage.getItem('student_meta_date');

        if (savedName) inputName.value = savedName;
        if (savedCourse) inputCourse.value = savedCourse;
        if (savedDate) inputDate.value = savedDate;

        // Action Buttons
        const printBtn = document.getElementById('btn-print-report');
        if (printBtn) {
            printBtn.addEventListener('click', () => {
                this.updateReportPreview(); // Refresh calculations before print
                window.print();
            });
        }

        const clearBtn = document.getElementById('btn-clear-all');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (confirm('¿Estás seguro de que deseas limpiar todas tus respuestas y reiniciar la e-actividad? Se borrarán todos los simuladores, foro y mapa conceptual.')) {
                    this.clearAllData();
                }
            });
        }
    },

    setDefaultDate() {
        const dateInput = document.getElementById('student-date');
        if (dateInput && !dateInput.value) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.value = today;
            document.getElementById('preview-student-date').innerText = this.formatDate(today);
        }
    },

    formatDate(dateStr) {
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            return `${parts[2]}/${parts[1]}/${parts[0]}`; // DD/MM/YYYY format
        }
        return dateStr;
    },

    updateReportPreview() {
        // 1. Momento 1 Concept Map review compiler
        const mapContainer = document.getElementById('preview-map-summary');
        const isM1Completed = window.TheoryManager && window.TheoryManager.isCompleted();
        
        if (isM1Completed && mapContainer) {
            mapContainer.innerHTML = `
                <div class="preview-map-item">
                    <div class="preview-map-concept">TRABAJO ($W$)</div>
                    <div class="preview-map-formula">W = F \\cdot d \\cdot \\cos(\\theta)</div>
                    <div class="preview-map-def">Transferencia de energía al desplazar un objeto con una fuerza.</div>
                </div>
                <div class="preview-map-item">
                    <div class="preview-map-concept">E. CINÉTICA ($E_c$)</div>
                    <div class="preview-map-formula">E_c = \\frac{1}{2} m v^2</div>
                    <div class="preview-map-def">Energía almacenada en virtud del movimiento y velocidad de la masa.</div>
                </div>
                <div class="preview-map-item">
                    <div class="preview-map-concept">E. POTENCIAL ($E_p$)</div>
                    <div class="preview-map-formula">E_p = m g h</div>
                    <div class="preview-map-def">Energía acumulada según la altura y posición en un campo gravitatorio.</div>
                </div>
                <div class="preview-map-item">
                    <div class="preview-map-concept">POTENCIA ($P$)</div>
                    <div class="preview-map-formula">P = W / t</div>
                    <div class="preview-map-def">Rapidez o tasa de transferencia de energía en el tiempo.</div>
                </div>
            `;
        } else if (mapContainer) {
            mapContainer.innerHTML = `
                <div class="preview-map-placeholder text-center">
                    <i class="fa-solid fa-circle-exclamation text-gold"></i>
                    <p>Debes completar el mapa conceptual en el Momento 1 para que aparezcan tus relaciones consolidadas aquí.</p>
                </div>
            `;
        }

        // 2. Case A data compiler
        const caseAContainer = document.getElementById('preview-case-a-data');
        const savedA = localStorage.getItem('saved_case_a');
        
        if (savedA && caseAContainer) {
            const data = JSON.parse(savedA);
            caseAContainer.innerHTML = `
                <div class="preview-calc-row"><span>Masa ($m$):</span><strong>${data.mass} kg</strong></div>
                <div class="preview-calc-row"><span>Altura ($h$):</span><strong>${data.height} m</strong></div>
                <div class="preview-calc-row"><span>Tiempo ($t$):</span><strong>${data.time} s</strong></div>
                <div class="preview-calc-row"><span>Fuerza (Peso):</span><strong>${data.force} N</strong></div>
                <div class="preview-calc-row"><span>Trabajo ($W$):</span><strong>${data.work} J</strong></div>
                <div class="preview-calc-row"><span>Potencia útil ($P$):</span><strong>${data.power} W</strong></div>
                <div class="preview-calc-row"><span>Equivalencia:</span><strong>${data.hp} HP / ${(data.hp*1.014).toFixed(2)} CV</strong></div>
            `;
        } else if (caseAContainer) {
            caseAContainer.innerHTML = `<p class="text-muted"><i class="fa-solid fa-circle-xmark text-danger"></i> No has guardado los cálculos del Caso A aún.</p>`;
        }

        // 3. Case B data compiler
        const caseBContainer = document.getElementById('preview-case-b-data');
        const savedB = localStorage.getItem('saved_case_b');

        if (savedB && caseBContainer) {
            const data = JSON.parse(savedB);
            let diagnosticClass = "text-success";
            let diagnosticText = `Óptimo (${data.efficiency}%)`;
            
            const effVal = parseFloat(data.efficiency);
            if (effVal < 50) {
                diagnosticClass = "text-danger";
                diagnosticText = `Ineficiente (${data.efficiency}%) - Pérdidas Críticas`;
            } else if (effVal <= 75) {
                diagnosticClass = "text-warning";
                diagnosticText = `Aceptable (${data.efficiency}%) - Pérdidas Medias`;
            }

            caseBContainer.innerHTML = `
                <div class="preview-calc-row"><span>Caudal ($Q$):</span><strong>${data.flow} L/s</strong></div>
                <div class="preview-calc-row"><span>Altura ($h$):</span><strong>${data.height} m</strong></div>
                <div class="preview-calc-row"><span>Caudal Másico:</span><strong>${data.mass_flow} kg/s</strong></div>
                <div class="preview-calc-row"><span>Potencia consumida ($P_{in}$):</span><strong>${data.power_in} W</strong></div>
                <div class="preview-calc-row"><span>Potencia útil ($P_{out}$):</span><strong>${data.power_out} W</strong></div>
                <div class="preview-calc-row"><span>Rendimiento ($\eta$):</span><strong class="${diagnosticClass}">${data.efficiency}%</strong></div>
                <div class="preview-calc-row"><span>Diagnóstico:</span><strong class="${diagnosticClass}">${diagnosticText}</strong></div>
            `;
        } else if (caseBContainer) {
            caseBContainer.innerHTML = `<p class="text-muted"><i class="fa-solid fa-circle-xmark text-danger"></i> No has guardado los cálculos del Caso B aún.</p>`;
        }

        // 4. Forum Reflection compiler
        const forumContainer = document.getElementById('preview-forum-content');
        const savedPost = localStorage.getItem('saved_forum_post');

        if (savedPost && forumContainer) {
            forumContainer.innerHTML = `<p class="forum-content-text">"${savedPost}"</p>`;
        } else if (forumContainer) {
            forumContainer.innerHTML = `<p class="text-muted"><i class="fa-solid fa-circle-xmark text-danger"></i> No has redactado ni publicado tu propuesta para el foro aún.</p>`;
        }

        // Typeset math rendering for report previews
        if (window.MathJax && window.MathJax.typesetPromise) {
            window.MathJax.typesetPromise();
        }
    },

    clearAllData() {
        localStorage.clear();
        
        // Reset sub managers
        if (window.TheoryManager) window.TheoryManager.resetMap();
        if (window.SimulatorManager) {
            window.SimulatorManager.stopA();
            window.SimulatorManager.stopB();
            window.SimulatorManager.resetSVGPositionA();
            window.SimulatorManager.resetSVGPositionB();
            
            // set default values in sliders
            document.getElementById('param-mass-a').value = 500;
            document.getElementById('param-height-a').value = 4.0;
            document.getElementById('param-time-a').value = 10.0;
            document.getElementById('param-flow-b').value = 5;
            document.getElementById('param-height-b').value = 10.0;
            document.getElementById('param-power-in-b').value = 800;

            document.getElementById('val-mass-a').innerText = "500 kg";
            document.getElementById('val-height-a').innerText = "4.0 m";
            document.getElementById('val-time-a').innerText = "10.0 s";
            document.getElementById('val-flow-b').innerText = "5 L/s";
            document.getElementById('val-height-b').innerText = "10.0 m";
            document.getElementById('val-power-in-b').innerText = "800 W";
            
            window.SimulatorManager.calculateCaseA();
            window.SimulatorManager.calculateCaseB();
        }

        if (window.EfficiencyManager) {
            // Uncheck toggles
            document.getElementById('measure-lubricant').checked = false;
            document.getElementById('measure-alignment').checked = false;
            document.getElementById('measure-bearing').checked = false;
            window.EfficiencyManager.calculateEfficiency();

            // Clear forum
            document.getElementById('forum-post-input').value = '';
            document.getElementById('val-word-count').innerText = '0';
            document.getElementById('forum-feed').style.display = 'none';
        }

        // Clear report preview inputs
        document.getElementById('student-name').value = 'Estudiante del Taller';
        document.getElementById('student-course').value = 'Física Aplicada - Espacio de Taller';
        this.setDefaultDate();

        // Refresh layouts
        this.updateProgress();
        this.updateReportPreview();

        // Navigate to first tab
        const firstTab = document.getElementById('btn-theory');
        if (firstTab) firstTab.click();
    }
};

// Global startup initialization
document.addEventListener('DOMContentLoaded', () => {
    window.MainApp.init();
});

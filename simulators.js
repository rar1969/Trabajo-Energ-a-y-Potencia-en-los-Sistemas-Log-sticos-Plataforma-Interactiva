/**
 * TallerFísica - Lógica del Momento 2: Simulador A (Motor) y Simulador B (Bomba)
 */

window.SimulatorManager = {
    // Caso A (Motor) variables
    gravity: 9.81,
    simAActive: false,
    animationFrameIdA: null,
    simATimeStart: null,
    simADuration: 10, // in seconds

    // Caso B (Bomba) variables
    simBActive: false,
    animationFrameIdB: null,
    impellerAngle: 0,
    bubbleOffset: 0,

    init() {
        this.initCaseSelectors();
        this.initSliders();
        this.initButtonsA();
        this.initButtonsB();
        this.loadSavedAnswers();
        
        // Initial mathematical calculations update
        this.calculateCaseA();
        this.calculateCaseB();
    },

    initCaseSelectors() {
        const btnA = document.getElementById('selector-caso-a');
        const btnB = document.getElementById('selector-caso-b');
        const containerA = document.getElementById('sim-container-a');
        const containerB = document.getElementById('sim-container-b');

        btnA.addEventListener('click', () => {
            btnA.classList.add('active');
            btnB.classList.remove('active');
            containerA.classList.add('active');
            containerB.classList.remove('active');
            this.stopB();
        });

        btnB.addEventListener('click', () => {
            btnB.classList.add('active');
            btnA.classList.remove('active');
            containerB.classList.add('active');
            containerA.classList.remove('active');
            this.stopA();
        });
    },

    initSliders() {
        // Caso A Sliders
        const massA = document.getElementById('param-mass-a');
        const heightA = document.getElementById('param-height-a');
        const timeA = document.getElementById('param-time-a');

        const updateA = () => {
            document.getElementById('val-mass-a').innerText = `${massA.value} kg`;
            document.getElementById('val-height-a').innerText = `${parseFloat(heightA.value).toFixed(1)} m`;
            document.getElementById('val-time-a').innerText = `${parseFloat(timeA.value).toFixed(1)} s`;
            
            // Adjust SVG height indicators
            this.updateSVGIndicatorsA(parseFloat(heightA.value), massA.value);
            
            this.calculateCaseA();
        };

        massA.addEventListener('input', updateA);
        heightA.addEventListener('input', updateA);
        timeA.addEventListener('input', updateA);

        // Caso B Sliders
        const flowB = document.getElementById('param-flow-b');
        const heightB = document.getElementById('param-height-b');
        const powerInB = document.getElementById('param-power-in-b');

        const updateB = () => {
            document.getElementById('val-flow-b').innerText = `${flowB.value} L/s`;
            document.getElementById('val-height-b').innerText = `${parseFloat(heightB.value).toFixed(1)} m`;
            document.getElementById('val-power-in-b').innerText = `${powerInB.value} W`;
            
            // Update SVG height indicators
            document.getElementById('height-val-text-b').textContent = `h = ${parseFloat(heightB.value).toFixed(1)}m`;
            
            this.calculateCaseB();
        };

        flowB.addEventListener('input', updateB);
        heightB.addEventListener('input', updateB);
        powerInB.addEventListener('input', updateB);
    },

    updateSVGIndicatorsA(h, m) {
        // Floor line is at Y = 360.
        // Let's assume h_max (12m) corresponds to Y displacement of 200px.
        // Y = 350 is 0 meters. Y = 150 is 12 meters (200px span).
        // scale: 1m = 200px / 12 = 16.66px
        const displacement = h * (200 / 12);
        const yTop = 350 - displacement;
        
        const lineTop = document.getElementById('height-line-top');
        const lineVertical = document.getElementById('height-line-vertical');
        const textVal = document.getElementById('height-val-text');

        if (lineTop) lineTop.setAttribute('y1', yTop);
        if (lineTop) lineTop.setAttribute('y2', yTop);
        if (lineVertical) lineVertical.setAttribute('y2', yTop);
        if (textVal) {
            textVal.setAttribute('y', yTop + (displacement/2) + 5);
            textVal.textContent = `h = ${h.toFixed(1)}m`;
        }

        const massText = document.getElementById('load-weight-text');
        if (massText) massText.textContent = `${m} kg`;
    },

    calculateCaseA() {
        const m = parseFloat(document.getElementById('param-mass-a').value);
        const h = parseFloat(document.getElementById('param-height-a').value);
        const t = parseFloat(document.getElementById('param-time-a').value);

        // 1. Force (Weight)
        const F = m * this.gravity;
        // 2. Work
        const W = F * h;
        // 3. Power
        const P = W / t;

        // Commercial conversions
        const HP = P / 745.7;
        const CV = P / 735.5;

        // Update step UI formulas
        document.getElementById('formula-step1').innerHTML = 
            `\\( F = m \\cdot g \\implies F = ${m}\\text{ kg} \\cdot 9.81\\text{ m/s}^2 = ${F.toFixed(1)}\\text{ N} \\)`;
        document.getElementById('formula-step2').innerHTML = 
            `\\( W = F \\cdot h \\implies W = ${F.toFixed(1)}\\text{ N} \\cdot ${h.toFixed(1)}\\text{ m} = ${W.toFixed(0)}\\text{ J} \\)`;
        document.getElementById('formula-step3').innerHTML = 
            `\\( P = \\frac{W}{t} \\implies P = \\frac{${W.toFixed(0)}\\text{ J}}{${t.toFixed(1)}\\text{ s}} = ${P.toFixed(1)}\\text{ W} \\)`;

        // Update Equivalences
        document.getElementById('eq-hp-a').innerText = `${HP.toFixed(2)} HP (Caballos Fuerza)`;
        document.getElementById('eq-cv-a').innerText = `${CV.toFixed(2)} CV (Caballos Vapor)`;

        // Refresh MathJax rendering if present
        if (window.MathJax && window.MathJax.typesetPromise) {
            window.MathJax.typesetPromise();
        }
    },

    calculateCaseB() {
        const Q = parseFloat(document.getElementById('param-flow-b').value);
        const h = parseFloat(document.getElementById('param-height-b').value);
        const Pin = parseFloat(document.getElementById('param-power-in-b').value);

        // 1. Mass flow rate
        const m_flow = Q * 1.0; // density of water = 1kg/L
        // 2. Output power (hydralic)
        const Pout = m_flow * this.gravity * h;
        // 3. Efficiency
        const eff = (Pout / Pin) * 100;

        // Update steps in UI
        document.getElementById('formula-step1-b').innerHTML = 
            `\\( \\dot{m} = Q \\cdot \\rho \\implies \\dot{m} = ${Q}\\text{ L/s} \\cdot 1\\text{ kg/L} = ${m_flow.toFixed(1)}\\text{ kg/s} \\)`;
        document.getElementById('formula-step2-b').innerHTML = 
            `\\( P_{out} = \\dot{m} \\cdot g \\cdot h \\implies P_{out} = ${m_flow.toFixed(1)}\\text{ kg/s} \\cdot 9.81 \\cdot ${h.toFixed(1)}\\text{ m} = ${Pout.toFixed(1)}\\text{ W} \\)`;
        document.getElementById('formula-step3-b').innerHTML = 
            `\\( \\eta = \\left( \\frac{P_{out}}{P_{in}} \\right) \\cdot 100 \\implies \\eta = \\left( \\frac{${Pout.toFixed(1)}\\text{ W}}{${Pin}\\text{ W}} \\right) \\cdot 100 = ${eff.toFixed(1)}\\% \\)`;

        // Diagnostic indicator
        const fill = document.getElementById('efficiency-bar-fill');
        const diagnostic = document.getElementById('efficiency-diagnostic');

        if (fill && diagnostic) {
            fill.style.width = `${Math.min(eff, 100)}%`;
            fill.className = 'efficiency-bar-fill'; // reset class
            
            if (eff > 75) {
                fill.classList.add('bg-success');
                diagnostic.innerText = `Rendimiento Óptimo (${eff.toFixed(1)}%)`;
                diagnostic.className = 'diagnostic-text text-success';
            } else if (eff >= 50) {
                fill.classList.add('bg-gold-bar');
                diagnostic.innerText = `Rendimiento Aceptable (${eff.toFixed(1)}%) - Pérdidas medias`;
                diagnostic.className = 'diagnostic-text text-gold';
            } else {
                fill.classList.add('bg-danger');
                diagnostic.innerText = `Bajo Rendimiento (${eff.toFixed(1)}%) - Fricción/Pérdidas Críticas`;
                diagnostic.className = 'diagnostic-text text-danger';
            }
        }

        if (window.MathJax && window.MathJax.typesetPromise) {
            window.MathJax.typesetPromise();
        }
    },

    // ==========================================
    // CASO A ANIMATION LOGIC
    // ==========================================
    initButtonsA() {
        const btnPlay = document.getElementById('btn-play-sim-a');
        const btnReset = document.getElementById('btn-reset-sim-a');
        const btnSave = document.getElementById('btn-save-answer-a');

        btnPlay.addEventListener('click', () => {
            if (!window.TheoryManager.isCompleted()) {
                alert('Por favor, completa el Mapa Conceptual del Momento 1 antes de realizar simulaciones.');
                return;
            }

            if (this.simAActive) return;
            
            this.simAActive = true;
            btnPlay.disabled = true;
            btnPlay.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Elevando...`;
            document.getElementById('sim-status-label-a').className = 'badge-status bg-orange';
            document.getElementById('sim-status-label-a').innerText = 'En Operación';
            
            // Show tension vector
            const tension = document.getElementById('tension-vector');
            const tensionText = document.getElementById('tension-text');
            if (tension) tension.style.display = 'block';
            if (tensionText) tensionText.style.display = 'block';

            this.simATimeStart = performance.now();
            this.simADuration = parseFloat(document.getElementById('param-time-a').value);
            
            this.animateCaseA();
        });

        btnReset.addEventListener('click', () => {
            this.stopA();
            this.resetSVGPositionA();
        });

        btnSave.addEventListener('click', () => {
            this.saveCaseAResults();
        });
    },

    animateCaseA() {
        const now = performance.now();
        const elapsed = (now - this.simATimeStart) / 1000; // in seconds
        
        const mass = parseFloat(document.getElementById('param-mass-a').value);
        const h = parseFloat(document.getElementById('param-height-a').value);
        const t = this.simADuration;

        const progress = Math.min(elapsed / t, 1.0);
        
        // Update timer text
        document.getElementById('timer-display-a').innerText = `t = ${elapsed.toFixed(1)}s / ${t.toFixed(1)}s`;

        // Floor Y coordinate is 300 (original translate offset of group is Y = 300).
        // Displacement in pixels. 12 meters max = Y translate offset goes up by 200px (from 300 to 100).
        const displacementPx = h * (200 / 12) * progress;
        const currentY = 300 - displacementPx;
        
        // Translate the load group
        const loadGroup = document.getElementById('hanging-load-group');
        if (loadGroup) {
            loadGroup.setAttribute('transform', `translate(175, ${currentY})`);
        }

        // Adjust cable height
        const cable = document.getElementById('cable-line');
        if (cable) {
            cable.setAttribute('y2', currentY);
        }

        // Rotate pulley wheel (impeller rotation concept)
        const pulleyLine1 = document.getElementById('pulley-line-1');
        const pulleyLine2 = document.getElementById('pulley-line-2');
        const rotationDeg = progress * 360 * (h / 4); // spin relative to height
        
        if (pulleyLine1 && pulleyLine2) {
            pulleyLine1.setAttribute('transform', `rotate(${rotationDeg}, 200, 50)`);
            pulleyLine2.setAttribute('transform', `rotate(${rotationDeg}, 200, 50)`);
        }

        if (progress < 1.0) {
            this.animationFrameIdA = requestAnimationFrame(() => this.animateCaseA());
        } else {
            // Done
            this.simAActive = false;
            document.getElementById('btn-play-sim-a').disabled = false;
            document.getElementById('btn-play-sim-a').innerHTML = `<i class="fa-solid fa-play"></i> Iniciar Elevación`;
            document.getElementById('sim-status-label-a').className = 'badge-status bg-green';
            document.getElementById('sim-status-label-a').innerText = 'Completado';
            
            // Hide tension vector
            const tension = document.getElementById('tension-vector');
            const tensionText = document.getElementById('tension-text');
            if (tension) tension.style.display = 'none';
            if (tensionText) tensionText.style.display = 'none';

            // Mark completion in system
            localStorage.setItem('sim_completed_a', 'true');
            if (window.MainApp) {
                window.MainApp.updateProgress();
            }
        }
    },

    stopA() {
        this.simAActive = false;
        if (this.animationFrameIdA) {
            cancelAnimationFrame(this.animationFrameIdA);
        }
        
        const btnPlay = document.getElementById('btn-play-sim-a');
        if (btnPlay) {
            btnPlay.disabled = false;
            btnPlay.innerHTML = `<i class="fa-solid fa-play"></i> Iniciar Elevación`;
        }
        
        const status = document.getElementById('sim-status-label-a');
        if (status) {
            status.className = 'badge-status bg-gray';
            status.innerText = 'Listo';
        }

        // Hide tension vector
        const tension = document.getElementById('tension-vector');
        const tensionText = document.getElementById('tension-text');
        if (tension) tension.style.display = 'none';
        if (tensionText) tensionText.style.display = 'none';
    },

    resetSVGPositionA() {
        const loadGroup = document.getElementById('hanging-load-group');
        if (loadGroup) {
            loadGroup.setAttribute('transform', `translate(175, 300)`);
        }

        const cable = document.getElementById('cable-line');
        if (cable) {
            cable.setAttribute('y2', 300);
        }

        const pulleyLine1 = document.getElementById('pulley-line-1');
        const pulleyLine2 = document.getElementById('pulley-line-2');
        if (pulleyLine1 && pulleyLine2) {
            pulleyLine1.setAttribute('transform', `rotate(0, 200, 50)`);
            pulleyLine2.setAttribute('transform', `rotate(0, 200, 50)`);
        }

        document.getElementById('timer-display-a').innerText = `t = 0.0s / 10.0s`;
    },


    // ==========================================
    // CASO B ANIMATION LOGIC
    // ==========================================
    initButtonsB() {
        const btnPlay = document.getElementById('btn-play-sim-b');
        const btnReset = document.getElementById('btn-reset-sim-b');
        const btnSave = document.getElementById('btn-save-answer-b');

        btnPlay.addEventListener('click', () => {
            if (!window.TheoryManager.isCompleted()) {
                alert('Por favor, completa el Mapa Conceptual del Momento 1 antes de realizar simulaciones.');
                return;
            }

            if (this.simBActive) return;

            this.simBActive = true;
            btnPlay.disabled = true;
            btnPlay.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Bombeando...`;
            document.getElementById('sim-status-label-b').className = 'badge-status bg-orange';
            document.getElementById('sim-status-label-b').innerText = 'En Operación';

            // Show flow lines
            document.getElementById('water-suction').style.display = 'block';
            document.getElementById('water-discharge').style.display = 'block';
            document.getElementById('water-pour').style.display = 'block';

            this.animateCaseB();
        });

        btnReset.addEventListener('click', () => {
            this.stopB();
            this.resetSVGPositionB();
        });

        btnSave.addEventListener('click', () => {
            this.saveCaseBResults();
        });
    },

    animateCaseB() {
        if (!this.simBActive) return;

        const flow = parseFloat(document.getElementById('param-flow-b').value);
        const Pin = parseFloat(document.getElementById('param-power-in-b').value);
        const h = parseFloat(document.getElementById('param-height-b').value);
        
        // Output power (useful)
        const Pout = flow * 1.0 * this.gravity * h;
        const efficiency = (Pout / Pin) * 100;

        // Impeller spinning speed based on flow
        this.impellerAngle = (this.impellerAngle + (flow * 0.8)) % 360;
        const impeller = document.getElementById('pump-impeller');
        if (impeller) {
            impeller.setAttribute('transform', `rotate(${this.impellerAngle}, 180, 250)`);
        }

        // Bubbles / liquid flow offset speed
        this.bubbleOffset = (this.bubbleOffset - (flow * 0.45)) % 100;
        const discharge = document.getElementById('water-discharge');
        if (discharge) {
            discharge.style.strokeDashoffset = this.bubbleOffset;
        }

        // If efficiency is very low (e.g. < 50%), show heat dissipation waves
        const heatWaves = document.getElementById('heat-loss-waves');
        const heatText = document.getElementById('heat-text');
        
        if (efficiency < 50) {
            if (heatWaves) heatWaves.style.display = 'block';
            if (heatText) heatText.style.display = 'block';
            // animate heat waves slightly (shifting Y coordinate back and forth)
            const scaleWave = 1 + 0.1 * Math.sin(performance.now() / 80);
            if (heatWaves) heatWaves.setAttribute('transform', `scale(${scaleWave}) translate(${-15 * (scaleWave-1)}, ${-25 * (scaleWave-1)})`);
        } else {
            if (heatWaves) heatWaves.style.display = 'none';
            if (heatText) heatText.style.display = 'none';
        }

        // Liquid height change simulation (slowly adjust upper level tank Y coordinate)
        const upperLvl = document.getElementById('water-level-upper');
        if (upperLvl) {
            // max Y is 108 (empty), min Y is 62 (full)
            // let's oscilate it based on pumping
            const fillLevel = 85 - 20 * Math.sin(performance.now() / 1500);
            upperLvl.setAttribute('y', Math.max(62, fillLevel));
            upperLvl.setAttribute('height', 110 - Math.max(62, fillLevel));
        }

        // Keep running indefinitely (as a constant flow pump) until stopped
        this.animationFrameIdB = requestAnimationFrame(() => this.animateCaseB());
    },

    stopB() {
        this.simBActive = false;
        if (this.animationFrameIdB) {
            cancelAnimationFrame(this.animationFrameIdB);
        }

        const btnPlay = document.getElementById('btn-play-sim-b');
        if (btnPlay) {
            btnPlay.disabled = false;
            btnPlay.innerHTML = `<i class="fa-solid fa-play"></i> Encender Bomba`;
        }

        const status = document.getElementById('sim-status-label-b');
        if (status) {
            status.className = 'badge-status bg-green';
            status.innerText = 'Bomba Apagada';
        }

        // Hide flowing indicators
        const suction = document.getElementById('water-suction');
        const discharge = document.getElementById('water-discharge');
        const pour = document.getElementById('water-pour');
        if (suction) suction.style.display = 'none';
        if (discharge) discharge.style.display = 'none';
        if (pour) pour.style.display = 'none';

        // Hide heat loss waves
        const heatWaves = document.getElementById('heat-loss-waves');
        const heatText = document.getElementById('heat-text');
        if (heatWaves) heatWaves.style.display = 'none';
        if (heatText) heatText.style.display = 'none';
    },

    resetSVGPositionB() {
        const impeller = document.getElementById('pump-impeller');
        if (impeller) {
            impeller.setAttribute('transform', `rotate(0, 180, 250)`);
        }

        const upperLvl = document.getElementById('water-level-upper');
        if (upperLvl) {
            upperLvl.setAttribute('y', 85);
            upperLvl.setAttribute('height', 23);
        }
    },


    // ==========================================
    // SAVE RESULTS FOR REPORT
    // ==========================================
    saveCaseAResults() {
        const m = document.getElementById('param-mass-a').value;
        const h = document.getElementById('param-height-a').value;
        const t = document.getElementById('param-time-a').value;

        // Perform calculation again to save absolute values
        const F = m * this.gravity;
        const W = F * h;
        const P = W / t;
        const HP = P / 745.7;

        const results = {
            mass: m,
            height: h,
            time: t,
            force: F.toFixed(1),
            work: W.toFixed(0),
            power: P.toFixed(1),
            hp: HP.toFixed(2)
        };

        localStorage.setItem('saved_case_a', JSON.stringify(results));
        
        // Show success alert
        alert('Cálculos del Caso A guardados con éxito para la entrega.');

        if (window.MainApp) {
            window.MainApp.updateProgress();
            window.MainApp.updateReportPreview();
        }
    },

    saveCaseBResults() {
        const Q = document.getElementById('param-flow-b').value;
        const h = document.getElementById('param-height-b').value;
        const Pin = document.getElementById('param-power-in-b').value;

        const m_flow = Q * 1.0;
        const Pout = m_flow * this.gravity * h;
        const eff = (Pout / Pin) * 100;

        const results = {
            flow: Q,
            height: h,
            power_in: Pin,
            mass_flow: m_flow.toFixed(1),
            power_out: Pout.toFixed(1),
            efficiency: eff.toFixed(1)
        };

        localStorage.setItem('saved_case_b', JSON.stringify(results));

        // Show success alert
        alert('Cálculos del Caso B guardados con éxito para la entrega.');

        if (window.MainApp) {
            window.MainApp.updateProgress();
            window.MainApp.updateReportPreview();
        }
    },

    loadSavedAnswers() {
        const savedA = localStorage.getItem('saved_case_a');
        if (savedA) {
            const data = JSON.parse(savedA);
            document.getElementById('param-mass-a').value = data.mass;
            document.getElementById('param-height-a').value = data.height;
            document.getElementById('param-time-a').value = data.time;
            
            // triggers updates
            document.getElementById('val-mass-a').innerText = `${data.mass} kg`;
            document.getElementById('val-height-a').innerText = `${data.height} m`;
            document.getElementById('val-time-a').innerText = `${data.time} s`;
            this.updateSVGIndicatorsA(parseFloat(data.height), data.mass);
        }

        const savedB = localStorage.getItem('saved_case_b');
        if (savedB) {
            const data = JSON.parse(savedB);
            document.getElementById('param-flow-b').value = data.flow;
            document.getElementById('param-height-b').value = data.height;
            document.getElementById('param-power-in-b').value = data.power_in;

            // triggers updates
            document.getElementById('val-flow-b').innerText = `${data.flow} L/s`;
            document.getElementById('val-height-b').innerText = `${data.height} m`;
            document.getElementById('val-power-in-b').innerText = `${data.power_in} W`;
            document.getElementById('height-val-text-b').textContent = `h = ${data.height}m`;
        }
    },

    isCompleted() {
        return localStorage.getItem('saved_case_a') !== null && localStorage.getItem('saved_case_b') !== null;
    }
};

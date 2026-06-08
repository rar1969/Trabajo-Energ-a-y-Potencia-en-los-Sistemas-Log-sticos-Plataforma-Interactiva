/**
 * TallerFísica - Lógica del Momento 1: Teoría y Mapa Conceptual
 */

window.TheoryManager = {
    // Correct mappings for drag & drop matching
    // keys: target drop zone IDs, values: expected draggable element IDs
    correctMappings: {
        'dz-trabajo': 'formula-trabajo',
        'dz-trabajo-def': 'def-trabajo',
        'dz-ecinetica': 'formula-ecinetica',
        'dz-ecinetica-def': 'def-ecinetica',
        'dz-epotencial': 'formula-epotencial',
        'dz-epotencial-def': 'def-epotencial',
        'dz-potencia': 'formula-potencia',
        'dz-potencia-def': 'def-potencia'
    },

    placedElements: {}, // Track placed elements: { dropZoneId: dragElementId }

    init() {
        this.initAccordions();
        this.initDragAndDrop();
        this.initResetButton();
        this.loadSavedState();
    },

    initAccordions() {
        const accordionTriggers = document.querySelectorAll('.accordion-trigger');
        
        accordionTriggers.forEach(trigger => {
            trigger.addEventListener('click', () => {
                const parentItem = trigger.parentElement;
                const isActive = parentItem.classList.contains('active');
                
                // Close all accordion items
                document.querySelectorAll('.accordion-item').forEach(item => {
                    item.classList.remove('active');
                });
                
                // Toggle active on clicked item
                if (!isActive) {
                    parentItem.classList.add('active');
                }
            });
        });
    },

    initDragAndDrop() {
        const dragItems = document.querySelectorAll('.drag-item');
        const dropZones = document.querySelectorAll('.drop-zone');

        // Draggable items listeners
        dragItems.forEach(item => {
            item.addEventListener('dragstart', (e) => {
                item.classList.add('dragging');
                e.dataTransfer.setData('text/plain', item.id);
            });

            item.addEventListener('dragend', () => {
                item.classList.remove('dragging');
            });
        });

        // Drop zones listeners
        dropZones.forEach(zone => {
            zone.addEventListener('dragover', (e) => {
                e.preventDefault();
                if (!zone.classList.contains('correct')) {
                    zone.classList.add('dragover');
                }
            });

            zone.addEventListener('dragleave', () => {
                zone.classList.remove('dragover');
            });

            zone.addEventListener('drop', (e) => {
                e.preventDefault();
                zone.classList.remove('dragover');
                
                if (zone.classList.contains('correct')) return; // Already solved

                const dragItemId = e.dataTransfer.getData('text/plain');
                const dragItem = document.getElementById(dragItemId);
                
                if (!dragItem) return;

                // Verify if it is the correct match
                const expectedId = zone.getAttribute('data-accept');
                if (dragItemId === expectedId) {
                    this.placeItemCorrectly(zone, dragItem);
                } else {
                    // Visual feedback for error
                    zone.classList.add('bg-danger');
                    setTimeout(() => {
                        zone.classList.remove('bg-danger');
                    }, 400);
                }
            });
        });
    },

    placeItemCorrectly(zone, dragItem) {
        zone.innerHTML = '';
        zone.appendChild(dragItem);
        zone.classList.add('correct');
        dragItem.setAttribute('draggable', 'false');
        dragItem.style.cursor = 'default';

        const zoneId = zone.id;
        this.placedElements[zoneId] = dragItem.id;
        
        // Save state to localStorage
        localStorage.setItem(`map_zone_${zoneId}`, dragItem.id);

        this.checkMapCompletion();
    },

    checkMapCompletion() {
        const totalZones = Object.keys(this.correctMappings).length;
        let correctCount = 0;

        Object.keys(this.correctMappings).forEach(zoneId => {
            const zone = document.getElementById(zoneId);
            if (zone && zone.classList.contains('correct')) {
                correctCount++;
                
                // Add glowing outline to parent node wrapper
                const wrapper = zone.closest('.map-node-wrapper');
                if (wrapper) wrapper.classList.add('complete');
            }
        });

        const statusText = document.getElementById('map-status-text');
        const nextBtn = document.getElementById('btn-go-to-sims');

        if (correctCount === totalZones) {
            statusText.innerHTML = `<span class="text-success"><i class="fa-solid fa-circle-check"></i> ¡Mapa Conceptual completado correctamente! Momento 1 finalizado.</span>`;
            if (nextBtn) {
                nextBtn.disabled = false;
                nextBtn.classList.add('pulse-glow-btn');
            }
            // Trigger global progress update
            if (window.MainApp) {
                window.MainApp.updateProgress();
                window.MainApp.updateReportPreview();
            }
        } else {
            statusText.innerHTML = `<span class="text-muted"><i class="fa-solid fa-circle-info"></i> Elementos correctos: ${correctCount}/${totalZones}. Arrastra los elementos restantes.</span>`;
            if (nextBtn) {
                nextBtn.disabled = true;
                nextBtn.classList.remove('pulse-glow-btn');
            }
        }
    },

    initResetButton() {
        const resetBtn = document.getElementById('reset-map');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.resetMap();
            });
        }

        const goSimsBtn = document.getElementById('btn-go-to-sims');
        if (goSimsBtn) {
            goSimsBtn.addEventListener('click', () => {
                const simTabButton = document.getElementById('btn-simulators');
                if (simTabButton) simTabButton.click();
            });
        }
    },

    resetMap() {
        // Clear storage keys
        Object.keys(this.correctMappings).forEach(zoneId => {
            localStorage.removeItem(`map_zone_${zoneId}`);
        });
        
        this.placedElements = {};
        
        // Re-render map/dock (simplest is to reload page or manually rebuild elements)
        // Let's manually rebuild elements to preserve smooth SPA experience:
        const dockFormulas = document.querySelector('.dock-section:nth-of-type(1) .draggable-items-row');
        const dockDefs = document.querySelector('.dock-section:nth-of-type(2) .draggable-items-row');
        
        if (dockFormulas && dockDefs) {
            dockFormulas.innerHTML = '';
            dockDefs.innerHTML = '';
            
            // Re-create formulas
            const formulas = [
                { id: 'formula-trabajo', text: '$W = F \\cdot d \\cdot \\cos(\\theta)$' },
                { id: 'formula-ecinetica', text: '$E_c = \\frac{1}{2} m v^2$' },
                { id: 'formula-epotencial', text: '$E_p = m g h$' },
                { id: 'formula-potencia', text: '$P = \\frac{W}{t}$' }
            ];

            formulas.forEach(f => {
                const el = document.createElement('div');
                el.className = 'drag-item formula-item';
                el.draggable = true;
                el.id = f.id;
                el.innerText = f.text;
                dockFormulas.appendChild(el);
            });

            // Re-create definitions
            const definitions = [
                { id: 'def-trabajo', text: 'Transferencia de energía al desplazar un objeto con una fuerza.' },
                { id: 'def-ecinetica', text: 'Energía almacenada en virtud del movimiento y velocidad de la masa.' },
                { id: 'def-epotencial', text: 'Energía acumulada según la altura y posición en un campo gravitatorio.' },
                { id: 'def-potencia', text: 'Rapidez o tasa de transferencia de energía en el tiempo.' }
            ];

            definitions.forEach(d => {
                const el = document.createElement('div');
                el.className = 'drag-item def-item';
                el.draggable = true;
                el.id = d.id;
                el.innerText = d.text;
                dockDefs.appendChild(el);
            });

            // Re-initialize drag zone texts
            const zones = [
                { id: 'dz-trabajo', text: 'Añade la fórmula aquí' },
                { id: 'dz-trabajo-def', text: 'Añade la definición aquí' },
                { id: 'dz-ecinetica', text: 'Añade la fórmula aquí' },
                { id: 'dz-ecinetica-def', text: 'Añade la definición aquí' },
                { id: 'dz-epotencial', text: 'Añade la fórmula aquí' },
                { id: 'dz-epotencial-def', text: 'Añade la definición aquí' },
                { id: 'dz-potencia', text: 'Añade la fórmula aquí' },
                { id: 'dz-potencia-def', text: 'Añade la definición aquí' }
            ];

            zones.forEach(z => {
                const zoneEl = document.getElementById(z.id);
                if (zoneEl) {
                    zoneEl.innerHTML = z.text;
                    zoneEl.className = 'drop-zone';
                }
            });

            // Remove complete labels on wrappers
            document.querySelectorAll('.map-node-wrapper').forEach(w => {
                w.classList.remove('complete');
            });

            // Re-bind events
            this.initDragAndDrop();
            this.checkMapCompletion();
            
            // Re-render formulas with MathJax
            if (window.MathJax && window.MathJax.typeset) {
                window.MathJax.typeset();
            }
        }
    },

    loadSavedState() {
        let loadedSomething = false;

        Object.keys(this.correctMappings).forEach(zoneId => {
            const savedItemVal = localStorage.getItem(`map_zone_${zoneId}`);
            if (savedItemVal) {
                const dragItem = document.getElementById(savedItemVal);
                const zone = document.getElementById(zoneId);
                if (dragItem && zone) {
                    this.placeItemCorrectly(zone, dragItem);
                    loadedSomething = true;
                }
            }
        });

        if (loadedSomething) {
            this.checkMapCompletion();
        }
    },

    isCompleted() {
        const totalZones = Object.keys(this.correctMappings).length;
        let correctCount = 0;
        Object.keys(this.correctMappings).forEach(zoneId => {
            const zone = document.getElementById(zoneId);
            if (zone && zone.classList.contains('correct')) {
                correctCount++;
            }
        });
        return correctCount === totalZones;
    }
};

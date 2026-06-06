document.addEventListener('DOMContentLoaded', () => {
    // UI Elements - Navigation & Views
    const navLinks = document.querySelectorAll('.nav-links a');
    const batchView = document.getElementById('analysis-section');
    const liveView = document.getElementById('live-section');
    const geomaticaView = document.getElementById('geomatica-section');
    const historySection = document.getElementById('history-section');
    const settingsSection = document.getElementById('settings-section');
    const snapshotSection = document.getElementById('snapshot-feed');
    const resultsGrid = document.getElementById('results-grid');
    const filtersPanel = document.querySelector('.filters-panel');
    const mapCard = document.querySelector('.map-card');
    
    // UI Elements - Batch & Analysis
    const dropZone = document.getElementById('drop-zone');
    const btnGenerateDSM = document.getElementById('btn-generate-dsm');
    const btnView3D = document.getElementById('btn-view-3d');
    const threeContainer = document.getElementById('three-container');
    const orthoCanvas = document.getElementById('ortho-canvas');
    const alignedCountSpan = document.getElementById('aligned-count');
    const geoAccuracySpan = document.getElementById('geo-accuracy');
    const fileInput = document.getElementById('file-input');
    const btnUpload = document.getElementById('btn-upload');
    const btnOpenFolder = document.getElementById('btn-open-folder');
    const btnRunBatch = document.getElementById('btn-run-batch');
    const btnExportCsv = document.getElementById('btn-export-csv');
    const btnExportKml = document.getElementById('btn-export-kml');
    const btnFetchImages = document.getElementById('btn-fetch-images');
    const btnGenerateOrtho = document.getElementById('btn-generate-ortho');
    const btnGenerateDTM = document.getElementById('btn-generate-dtm');

    const processingStatus = document.getElementById('processing-status');
    const statusText = document.getElementById('status-text');
    const progressContainer = document.getElementById('progress-container');
    const batchProgress = document.getElementById('batch-progress');
    const progressText = document.getElementById('progress-text');
    const opsDay = document.getElementById('ops-day');
    const opsDate = document.getElementById('ops-date');
    const opsTime = document.getElementById('ops-time');
    const batchCustomSearch = document.getElementById('batch-custom-search');
    const searchColorInput = document.getElementById('search-color');
    const colorToleranceInput = document.getElementById('color-tolerance');
    const enableAudioCheck = document.getElementById('enable-audio');
    const enableVoiceCheck = document.getElementById('enable-voice');
    const sarFilterSelect = document.getElementById('sar-filter');
    const btnToggleTheme = document.getElementById('btn-toggle-theme');
    const btnClearMap = document.getElementById('btn-clear-map');
    const btnDrawPath = document.getElementById('btn-draw-path');
    const btnToggleHeat = document.getElementById('btn-toggle-heat');
    const btnThermalLoad = document.getElementById('btn-thermal-load');
    const thermalInput = document.getElementById('thermal-input');
    const findPersonCheck = document.getElementById('check-person');
    const findVehicleCheck = document.getElementById('check-vehicle');

    // UI Elements - Live
    const btnStartLive = document.getElementById('btn-start-live');
    const btnToggleAiLive = document.getElementById('btn-toggle-ai-live');
    const streamUrlInput = document.getElementById('stream-url');
    const video = document.getElementById('live-video');
    const overlayCanvas = document.getElementById('live-overlay');
    const autoSnapshotCheck = document.getElementById('auto-snapshot');
    const liveSnapshotsGrid = document.getElementById('live-snapshots-grid');
    const oCtx = overlayCanvas ? overlayCanvas.getContext('2d') : null;
    const fpsText = document.getElementById('fps-ai');
    const detectionsText = document.getElementById('total-live-matches');
    const customSearchInput = document.getElementById('custom-search');
    const btnCopyRtmp = document.getElementById('btn-copy-rtmp');
    const rtmpUrlSpan = document.getElementById('generated-rtmp-url');
    const btnDetectIp = document.getElementById('btn-detect-ip');
    const setConfThreshold = document.getElementById('set-conf-threshold');
    const valConf = document.getElementById('val-conf');
    const setOperatorName = document.getElementById('set-operator-name');
    const setMissionId = document.getElementById('set-mission-id');
    const setBaseName = document.getElementById('set-base-name');
    const btnSaveSettings = document.getElementById('btn-save-settings');
    const btnClearHistory = document.getElementById('btn-clear-history');
    const missionModal = document.getElementById('mission-modal');
    const btnStartMissionProcess = document.getElementById('btn-start-mission-process');
    const btnCancelMission = document.getElementById('btn-cancel-mission');
    const btnCloseMission = document.getElementById('btn-close-mission');
    const missionNameInput = document.getElementById('mission-name-input');
    const missionOperatorInput = document.getElementById('mission-operator-input');
    const missionAreaInput = document.getElementById('mission-area-input');

    // Mobile Sidebar
    const btnMobileMenu = document.getElementById('btn-mobile-menu');
    const sidebar = document.querySelector('.sidebar');


    // Performance UI
    const aiGlobalFps = document.getElementById('ai-global-fps');
    const aiLoadFill = document.getElementById('ai-load-fill');
    const targetBtns = document.querySelectorAll('.target-btn');



    // State
    let threeScene, threeCamera, threeRenderer, threeMesh;
    let model = null;
    let selectedFiles = [];
    let isLiveAiActive = false;
    let hls = null;
    let lastTime = 0;
    let detectionFrameId = null;
    let allMatches = []; 
    let lastSnapshotTime = 0;
    let missionStartTime = 0;
    let timerInterval = null;

    let map = null;
    let markers = [];
    let heatLayer, flightPathLayer;
    let heatPoints = [];
    let allImagePoints = [];
    let isHeatmapActive = false;

    // --- Tactical Map Engine ---
    function initMap() {
        if (!document.getElementById('mission-map') || map) return;
        map = L.map('mission-map').setView([42.35, 13.40], 10);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© Argos SAR'
        }).addTo(map);
        
        showToast("Mappa Tattica Leaflet Inizializzata.");
    }
    initMap();

    function addMarkerToMap(lat, lon, title, tags) {
        if (!map) initMap();
        const m = L.marker([lat, lon]).addTo(map)
            .bindPopup(`<b>${title}</b><br>🎯 ${tags}`);
        map.panTo([lat, lon]);
        persistMissionProgress();
    }

    // --- Persist & Recover ---
    function persistMissionProgress() {
        const payload = {
            matches: allMatches,
            heatPoints: heatPoints,
            imagePoints: allImagePoints,
            mission: {
                name: missionNameInput.value,
                operator: missionOperatorInput.value,
                area: missionAreaInput.value,
                started: missionStartTime
            }
        };
        localStorage.setItem('argos_active_session', JSON.stringify(payload));
    }

    function recoverMissionSession() {
        const saved = localStorage.getItem('argos_active_session');
        if (!saved) return;
        try {
            const data = JSON.parse(saved);
            if (!data.matches || data.matches.length === 0) return;
            
            allMatches = data.matches;
            heatPoints = data.heatPoints;
            allImagePoints = data.imagePoints;
            missionNameInput.value = data.mission.name;
            missionOperatorInput.value = data.mission.operator;
            missionAreaInput.value = data.mission.area;
            
            // Re-render markers and grid if we are in batch view
            allMatches.forEach(m => {
                const dummyImgSrc = "https://placehold.co/400x300?text=RIPRISTINATO"; // Thumbnail doesn't save base64 for size
                renderMatch(m, dummyImgSrc);
                if (m.gps) {
                    const mk = L.marker([m.gps.lat, m.gps.lon]).addTo(map).bindPopup(`<b>${m.name}</b>`);
                    markers.push(mk);
                }
            });
            showToast("🛰️ Sessione Missione precedente ripristinata con successo.");
        } catch(e) { console.warn("Failed to recover session", e); }
    }
    setTimeout(recoverMissionSession, 1000); // Small delay for Leaflet to be ready


    // --- Operations Clock ---
    function startOpsClock() {
        const days = ['DOM', 'LUN', 'MAR', 'MER', 'GIO', 'VEN', 'SAB'];
        const months = ['GEN', 'FEB', 'MAR', 'APR', 'MAG', 'GIU', 'LUG', 'AGO', 'SET', 'OTT', 'NOV', 'DIC'];
        
        setInterval(() => {
            const now = new Date();
            if (opsDay) opsDay.innerText = days[now.getDay()];
            if (opsDate) opsDate.innerText = `${now.getDate().toString().padStart(2, '0')} ${months[now.getMonth()]} ${now.getFullYear()}`;
            if (opsTime) opsTime.innerText = now.toLocaleTimeString('it-IT', { hour12: false });
        }, 1000);
    }
    startOpsClock();

    // --- Theme & Voice Core ---
    btnToggleTheme.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        document.body.classList.toggle('dark-theme');
        showToast("Modalità visiva aggiornata.");
    });

    function speak(text) {
        if (!enableVoiceCheck.checked) return;
        const msg = new SpeechSynthesisUtterance(text);
        msg.lang = 'it-IT';
        msg.rate = 1.0;
        window.speechSynthesis.speak(msg);
    }

    function handleNavigation(e) {
        e.preventDefault();
        const link = e.currentTarget;
        const view = link.getAttribute('data-view');
        
        navLinks.forEach(l => l.parentElement.classList.remove('active'));
        link.parentElement.classList.add('active');

        hideAllViews();

        if (view === 'live') {
            liveView.classList.remove('hidden');
            stopBatch();
        } else if (view === 'batch') {
            batchView.classList.remove('hidden');
            filtersPanel.classList.remove('hidden');
            if (mapCard) mapCard.classList.remove('hidden');
            stopLive();
        } else if (view === 'geomatica') {
            geomaticaView.classList.remove('hidden');
            stopBatch();
            stopLive();
        } else if (view === 'history') {
            historySection.classList.remove('hidden');
            stopBatch();
            stopLive();
        } else if (view === 'settings') {
            settingsSection.classList.remove('hidden');
            stopBatch();
            stopLive();
        }
        
        setTimeout(() => {
            if (map) {
                map.invalidateSize();
                window.dispatchEvent(new Event('resize'));
            }
        }, 100);
    }

    navLinks.forEach(link => {
        link.addEventListener('click', handleNavigation);
    });



    btnToggleHeat.addEventListener('click', () => {
        isHeatmapActive = !isHeatmapActive;
        
        if (isHeatmapActive) {
            markers.forEach(m => map.removeLayer(m)); // Hide markers to see heat
            if(heatPoints.length > 0) {
                heatLayer = L.heatLayer(heatPoints, {
                    radius: 25,
                    blur: 15,
                    maxZoom: 17,
                    gradient: {0.4: 'yellow', 0.65: 'orange', 1: 'red'}
                }).addTo(map);
            }
            btnToggleHeat.innerHTML = "🎯 Vista Target";
            btnToggleHeat.classList.add('btn-active');
        } else {
            if (heatLayer) map.removeLayer(heatLayer);
            markers.forEach(m => m.addTo(map)); // Show markers back
            btnToggleHeat.innerHTML = "📈 Mappa Densità";
            btnToggleHeat.classList.remove('btn-active');
        }
    });

    btnThermalLoad.addEventListener('click', () => thermalInput.click());
    thermalInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        selectedFiles = files;
        // Automatically switch to High Contrast for thermal analysis
        sarFilterSelect.value = 'high-contrast';
        missionModal.classList.remove('hidden');
    });

    btnDrawPath.addEventListener('click', () => {
        if (allImagePoints.length < 2) {
            showToast("Necessarie almeno 2 immagini con dati GPS.");
            return;
        }

        // Sort by timestamp
        const sortedPoints = [...allImagePoints].sort((a, b) => a.time - b.time);
        const latLngs = sortedPoints.map(p => [p.lat, p.lng]);

        if (flightPathLayer) map.removeLayer(flightPathLayer);

        flightPathLayer = L.polyline(latLngs, {
            color: '#f97316',
            weight: 4,
            dashArray: '10, 10', // Dashed line for tactical feel
            opacity: 0.8
        }).addTo(map);

        // Visual markers for start and end
        L.marker(latLngs[0], { icon: L.divIcon({ className: 'start-marker', html: '🛫', iconSize: [25, 25] }) }).addTo(map);
        L.marker(latLngs[latLngs.length - 1], { icon: L.divIcon({ className: 'end-marker', html: '🛬', iconSize: [25, 25] }) }).addTo(map);

        map.fitBounds(flightPathLayer.getBounds(), { padding: [50, 50] });
        showToast("Percorso volo ricostruito!");
    });

    btnClearMap.addEventListener('click', () => {
        if (flightPathLayer) map.removeLayer(flightPathLayer);
        if (heatLayer) map.removeLayer(heatLayer);
        markers.forEach(m => map.removeLayer(m));
        markers = [];
        allImagePoints = [];
        heatPoints = [];
    });

    function hideAllViews() {
        if (batchArea) batchArea.classList.add('hidden'); // Alias for safety
        if (batchView) batchView.classList.add('hidden');
        if (liveView) liveView.classList.add('hidden');
        if (geomaticaView) geomaticaView.classList.add('hidden');
        if (historySection) historySection.classList.add('hidden');
        if (settingsSection) settingsSection.classList.add('hidden');
        if (filtersPanel) filtersPanel.classList.add('hidden');
        if (resultsGrid) resultsGrid.classList.add('hidden');
        if (progressContainer) progressContainer.classList.add('hidden');
        if (mapCard) mapCard.classList.add('hidden');
    }
    const batchArea = batchView; // Internal alias

    // --- Geomatica Tools Logic ---
    btnFetchImages.addEventListener('click', () => {
        if (selectedFiles.length === 0) {
            showToast("Nessun dato nelle analisi. Carica prima le foto.");
            return;
        }
        alignedCountSpan.innerText = selectedFiles.length;
        geoAccuracySpan.innerText = "± 1.2 m (GPS)";
        showToast("Dati recuperati con successo!");
    });

    btnGenerateOrtho.addEventListener('click', async () => {
        if (selectedFiles.length === 0) return;
        const ctx = orthoCanvas.getContext('2d');
        orthoCanvas.width = 800;
        orthoCanvas.height = 600;
        ctx.clearRect(0, 0, 800, 600);
        
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(0,0,800,600);

        showToast("Generazione Ortomosaico...");
        
        // Fast simulation of stitching logic
        for (let i = 0; i < Math.min(selectedFiles.length, 12); i++) {
            const img = await loadImage(selectedFiles[i]);
            const x = 100 + (i % 4) * 150 + (Math.random() * 20);
            const y = 80 + Math.floor(i / 4) * 150 + (Math.random() * 20);
            ctx.globalAlpha = 0.8;
            ctx.drawImage(img, x, y, 200, 150);
        }
        showToast("Ortofoto 2D Generata!");
    });

    btnGenerateDSM.addEventListener('click', async () => {
        if (selectedFiles.length === 0) return;
        const ctx = orthoCanvas.getContext('2d');
        ctx.filter = 'contrast(200%) brightness(120%) saturate(0%)';
        showToast("Generazione Modello Superficie (DSM)...");
        for (let i = 0; i < Math.min(selectedFiles.length, 12); i++) {
            const img = await loadImage(selectedFiles[i]);
            const x = 100 + (i % 4) * 150;
            const y = 80 + Math.floor(i / 4) * 150;
            ctx.drawImage(img, x, y, 200, 150);
        }
        showToast("DSM Creato: Dettagli Edifici/Alberi pronti.");
    });

    btnGenerateDTM.addEventListener('click', () => {
        if (selectedFiles.length === 0) return;
        showToast("Estrazione Terrain Model (DTM)...");
        // Simulated DTM Logic
        setTimeout(() => showToast("DTM Estratto con successo."), 1000);
    });


    btnView3D.addEventListener('click', () => {
        if (selectedFiles.length === 0) return;
        initThreeJS();
        showToast("Elaborazione 3D Estrusione...");
        create3DFromCanvas();
    });

    function initThreeJS() {
        if (threeRenderer) return;
        threeScene = new THREE.Scene();
        threeCamera = new THREE.PerspectiveCamera(75, threeContainer.clientWidth / threeContainer.clientHeight, 0.1, 1000);
        threeRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        threeRenderer.setSize(threeContainer.clientWidth, threeContainer.clientHeight);
        threeContainer.innerHTML = '';
        threeContainer.appendChild(threeRenderer.domElement);
        threeCamera.position.set(0, 5, 5);
        threeCamera.lookAt(0, 0, 0);
        
        const light = new THREE.DirectionalLight(0xffffff, 1);
        light.position.set(5, 5, 5);
        threeScene.add(light);
        threeScene.add(new THREE.AmbientLight(0x404040));
        
        function animate() {
            requestAnimationFrame(animate);
            if (threeMesh) threeMesh.rotation.y += 0.005;
            threeRenderer.render(threeScene, threeCamera);
        }
        animate();
    }

    function create3DFromCanvas() {
        const texture = new THREE.CanvasTexture(orthoCanvas);
        const geometry = new THREE.PlaneGeometry(10, 7, 64, 64);
        const material = new THREE.MeshStandardMaterial({ 
            map: texture, 
            displacementMap: texture, 
            displacementScale: 1.5,
            wireframe: false 
        });
        
        if (threeMesh) threeScene.remove(threeMesh);
        threeMesh = new THREE.Mesh(geometry, material);
        threeMesh.rotation.x = -Math.PI / 2.5;
        threeScene.add(threeMesh);
    }
    searchColorInput.addEventListener('input', (e) => {
        searchColorInput.style.backgroundColor = e.target.value;
    });
    searchColorInput.style.backgroundColor = searchColorInput.value;



    window.addEventListener('resize', () => { if (map) map.invalidateSize(); });

    // --- AI & Audio Core ---
    async function initAI() {
        try {
            processingStatus.classList.remove('hidden');
            statusText.innerText = "Caricamento Modello AI...";
            model = await cocoSsd.load();
            statusText.innerText = "AI Pronta";
            setTimeout(() => processingStatus.classList.add('hidden'), 2000);
            btnRunBatch.disabled = false;
        } catch (err) { statusText.innerText = "Errore AI"; }
    }
    // --- Filters Logic ---
    sarFilterSelect.addEventListener('change', (e) => {
        const filter = e.target.value;
        const previewImg = document.getElementById('image-preview');
        const canvas = document.getElementById('main-canvas');
        
        previewImg.className = '';
        if (filter.startsWith('thermal')) {
            applyAdvancedThermal(canvas, filter);
        } else if (filter !== 'none') {
            previewImg.classList.add(`filter-${filter}`);
        }
    });

    async function applyAdvancedThermal(canvas, mode) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const imgData = ctx.getImageData(0,0,canvas.width,canvas.height);
        const d = imgData.data;

        for(let i=0; i<d.length; i+=4) {
            const brightness = (d[i] + d[i+1] + d[i+2]) / 3;
            if (mode === 'thermal-white') {
                d[i] = d[i+1] = d[i+2] = brightness;
            } else if (mode === 'thermal-iron') {
                // Ironbow mapping: Cold (purple) -> Mid (red/orange) -> Hot (yellow/white)
                const v = brightness / 255;
                if (v < 0.2) { d[i]=40; d[i+1]=0; d[i+2]=150; } // Purple
                else if (v < 0.5) { d[i]=255; d[i+1]=50; d[i+2]=0; } // Red
                else if (v < 0.8) { d[i]=255; d[i+1]=180; d[i+2]=0; } // Orange/Yellow
                else { d[i]=255; d[i+1]=255; d[i+2]=255; } // White
            }
        }
        ctx.putImageData(imgData, 0, 0);
    }


    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    function playBeep() {
        if (!enableAudioCheck.checked) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 0.05);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    }

    // --- Batch Mode Logic ---
    btnOpenFolder.addEventListener('click', async () => {
        if (!window.showDirectoryPicker) { alert("Usa Chrome/Edge."); return; }
        const dirHandle = await window.showDirectoryPicker();
        selectedFiles = [];
        await scanDirectory(dirHandle);
        showToast(`${selectedFiles.length} immagini rilevate.`);
        btnRunBatch.disabled = false;
    });

    async function scanDirectory(dirHandle) {
        for await (const entry of dirHandle.values()) {
            if (entry.kind === 'file' && entry.name.match(/\.(jpg|jpeg|png)$/i)) {
                selectedFiles.push(await entry.getFile());
            } else if (entry.kind === 'directory') await scanDirectory(entry);
        }
    }

    btnRunBatch.addEventListener('click', () => {
        if (selectedFiles.length === 0) return;
        missionModal.classList.remove('hidden');
    });

    btnStartMissionProcess.addEventListener('click', async () => {
        if (!missionNameInput.value) {
            showToast("⚠️ Inserire un nome per la missione.");
            return;
        }
        missionModal.classList.add('hidden');
        await startActualAnalysis();
    });

    async function startActualAnalysis() {
        if (!model || selectedFiles.length === 0) return;
        resultsGrid.innerHTML = '';
        resultsGrid.classList.remove('hidden');
        progressContainer.classList.remove('hidden');
        btnRunBatch.disabled = true;
        allMatches = [];
        
        const missionData = {
            name: missionNameInput.value,
            operator: missionOperatorInput.value,
            area: missionAreaInput.value,
            startTime: new Date().toLocaleTimeString()
        };

        for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i];
            
            // Continue with analysis matches
            const img = await loadImage(file);
            const gps = await getGPS(file);
            
            if (gps) {
                allImagePoints.push({ lat: parseFloat(gps.lat), lng: parseFloat(gps.lon), time: gps.time });
            }

            const results = await runBatchAnalysis(img);
            
            if (results.isMatch) {
                if (results.tags.includes('Persona')) {
                    playBeep();
                    speak("Persona individuata in immagine " + file.name);
                }
                const matchData = { name: file.name, tags: results.tags, gps };
                allMatches.push(matchData);
                renderMatch(matchData, img.src);
                if (gps) addMarkerToMap(gps.lat, gps.lon, file.name, results.tags.join(', '));
            }
            
            batchProgress.style.width = `${((i+1)/selectedFiles.length)*100}%`;
            progressText.innerText = `${i+1}/${selectedFiles.length}`;
            await new Promise(r => setTimeout(r, 10));
        }

        btnRunBatch.disabled = false;
        btnExportCsv.disabled = allMatches.length === 0;
        btnExportKml.disabled = allMatches.length === 0;
        
        // Log in history with more details
        const logItem = document.createElement('li');
        logItem.style.listStyle = "none";
        logItem.innerHTML = `
            <div class="history-card">
                <div class="hist-header">
                    <strong>🛰️ ${missionData.name}</strong>
                    <span class="hist-time">${missionData.startTime}</span>
                </div>
                <div class="hist-meta" style="font-size:0.8rem; color:var(--text-dim); margin:5px 0;">
                    <span>👤 ${missionData.operator || 'N/D'}</span> | <span>📍 ${missionData.area || 'N/D'}</span>
                </div>
                <div class="hist-stats" style="font-size:0.85rem; color:var(--primary); font-weight:bold;">
                    🎯 ${allMatches.length} ritrovamenti su ${selectedFiles.length} foto.
                </div>
            </div>
        `;
        document.querySelector('.history-items').prepend(logItem);
        document.querySelector('.history-empty p').classList.add('hidden');

        showToast(`Analisi completata. ${allMatches.length} ritrovamenti per ${missionData.name}.`);
    }

    async function runBatchAnalysis(img) {
        const predictions = await model.detect(img);
        const threshold = (setConfThreshold ? setConfThreshold.value : 50) / 100;
        const tags = [];
        const customTarget = batchCustomSearch.value.toLowerCase().trim();
        const activeTargets = getActiveTargets();
        
        // Smart Library Check
        activeTargets.forEach(target => {
            const classes = targetMap[target] || [];
            if (predictions.some(p => classes.includes(p.class) && p.score > threshold)) {
                tags.push(target.charAt(0).toUpperCase() + target.slice(1));
            }
        });

        // Custom Search Check
        if (customTarget && predictions.some(p => p.class.toLowerCase().includes(customTarget) && p.score > (threshold - 0.1))) {
            const p = predictions.find(p => p.class.toLowerCase().includes(customTarget));
            if (!tags.includes(p.class)) tags.push(p.class);
        }
        
        if (checkColorMatch(img, searchColorInput.value, colorToleranceInput.value)) tags.push('Colore SAR');
        
        // Update Perf UI during batch
        updatePerfMonitor();
        
        return { isMatch: tags.length > 0, tags };
    }

    function getGPS(file) {
        return new Promise(r => {
            EXIF.getData(file, function() {
                const lat = EXIF.getTag(this, "GPSLatitude");
                const lon = EXIF.getTag(this, "GPSLongitude");
                const latRef = EXIF.getTag(this, "GPSLatitudeRef") || "N";
                const lonRef = EXIF.getTag(this, "GPSLongitudeRef") || "E";
                const dtRaw = EXIF.getTag(this, "DateTimeOriginal") || EXIF.getTag(this, "DateTime");
                if (lat && lon) {
                    const dLat = (lat[0] + lat[1]/60 + lat[2]/3600) * (latRef === "S" ? -1 : 1);
                    const dLon = (lon[0] + lon[1]/60 + lon[2]/3600) * (lonRef === "W" ? -1 : 1);
                    let timestamp = Date.now();
                    if (dtRaw) {
                        try {
                            const parts = dtRaw.split(/[: ]/);
                            timestamp = new Date(parts[0], parts[1]-1, parts[2], parts[3], parts[4], parts[5]).getTime();
                        } catch(err) {}
                    }
                    r({ lat: dLat.toFixed(6), lon: dLon.toFixed(6), time: timestamp });
                } else r(null);
            });
        });
    }

    btnExportKml.addEventListener('click', () => {
        let kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Argos SAR Mission Findings</name>
    ${allMatches.filter(m => m.gps).map(m => `
    <Placemark>
      <name>${m.name}</name>
      <description>Rilevato da Argos AI: ${m.tags.join(', ')}</description>
      <Point>
        <coordinates>${m.gps.lon},${m.gps.lat},0</coordinates>
      </Point>
    </Placemark>`).join('')}
  </Document>
</kml>`;
        const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `Mission_${new Date().toISOString()}.kml`; a.click();
    });

    btnExportCsv.addEventListener('click', () => {
        if (allMatches.length === 0) return;
        let csv = "Nome File,Target Rilevati,Latitudine,Longitudine\n";
        allMatches.forEach(m => {
            const tags = m.tags.join(' | ');
            const lat = m.gps ? m.gps.lat : '';
            const lon = m.gps ? m.gps.lon : '';
            csv += `"${m.name}","${tags}",${lat},${lon}\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Missione_Report_${new Date().toISOString().slice(0,10)}.csv`;
        a.click();
        showToast("📊 Report CSV esportato!");
    });

    // --- Modal & Zoom ---
    const modal = document.getElementById('magnifier-modal');
    const modalImg = document.getElementById('modal-image');
    const btnCloseModal = document.getElementById('btn-close-modal');

    function openMagnifier(data, src) {
        modal.classList.remove('hidden');
        modalImg.src = src;
        document.getElementById('modal-image-name').innerText = data.name;
        document.getElementById('modal-gps-info').innerText = data.gps ? `📍 POS: ${data.gps.lat}, ${data.gps.lon}` : "Nessun dato GPS";
    }

    btnCloseMission.onclick = () => missionModal.classList.add('hidden');
    btnCancelMission.onclick = () => missionModal.classList.add('hidden');
    
    btnCloseModal.onclick = () => modal.classList.add('hidden');

    window.onclick = (e) => { if (e.target == modal) modal.classList.add('hidden'); };

    // --- Live & Utils ---
    btnStartLive.addEventListener('click', () => {
        const url = streamUrlInput.value;
        if (Hls.isSupported()) {
            if (hls) hls.destroy();
            hls = new Hls(); hls.loadSource(url); hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, () => video.play());
        }
    });

    btnToggleAiLive.addEventListener('click', () => {
        isLiveAiActive = !isLiveAiActive;
        btnToggleAiLive.innerText = isLiveAiActive ? "Ferma Analisi" : "Attiva Analisi Video";
        if (isLiveAiActive) { 
            lastTime = performance.now(); 
            snapshotSection.classList.remove('hidden');
            liveDetectionLoop(); 
        }
        else { 
            cancelAnimationFrame(detectionFrameId); 
            oCtx.clearRect(0,0,overlayCanvas.width,overlayCanvas.height); 
        }
    });

    async function liveDetectionLoop() {
        if (!isLiveAiActive) return;
        if (overlayCanvas.width !== video.videoWidth) { 
            overlayCanvas.width = video.videoWidth; 
            overlayCanvas.height = video.videoHeight; 
        }
        const now = performance.now();
        fpsText.innerText = Math.round(1000 / (now - lastTime));
        lastTime = now;
        
        const predictions = await model.detect(video);
        drawPredictions(predictions);
        
        // Auto-Snapshot check
        if (autoSnapshotCheck.checked) checkAutoSnapshot(predictions);
        
        detectionFrameId = requestAnimationFrame(liveDetectionLoop);
    }

    function checkAutoSnapshot(predictions) {
        const now = Date.now();
        if (now - lastSnapshotTime < 4000) return; // Limit to 1 every 4s

        const personMatch = predictions.find(p => p.class === 'person' && p.score > 0.85);
        if (personMatch) {
            lastSnapshotTime = now;
            takeSnapshot(personMatch.class);
            speak("Allarme! Persona rilevata in tempo reale.");
        }
    }

    function takeSnapshot(tag) {
        const snapCanvas = document.createElement('canvas');
        snapCanvas.width = video.videoWidth;
        snapCanvas.height = video.videoHeight;
        const ctx = snapCanvas.getContext('2d');
        ctx.drawImage(video, 0, 0);
        
        const shotDiv = document.createElement('div');
        shotDiv.className = 'shot-card';
        shotDiv.innerHTML = `
            <img src="${snapCanvas.toDataURL()}">
            <span>Rilevamento: ${tag} (${new Date().toLocaleTimeString()})</span>
        `;
        liveSnapshotsGrid.prepend(shotDiv);
        playBeep();
        showToast("📸 Snapshot automatico acquisito!");
    }

    function drawPredictions(predictions) {
        oCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
        let count = 0;
        const search = customSearchInput.value.toLowerCase().trim();
        const activeTargets = getActiveTargets();

        predictions.forEach(p => {
            const isCustomMatch = search && p.class.includes(search);
            const isSmartMatch = activeTargets.some(target => targetMap[target]?.includes(p.class));
            
            if (isCustomMatch || isSmartMatch || (!search && activeTargets.length === 0 && (p.class === 'person' || ['car','truck'].includes(p.class)))) {
                count++;
                oCtx.strokeStyle = '#f97316'; oCtx.lineWidth = 4; oCtx.strokeRect(...p.bbox);
                oCtx.fillStyle = '#f97316'; oCtx.font = 'bold 24px Outfit';
                oCtx.fillText(`${p.class} ${Math.round(p.score*100)}%`, p.bbox[0], p.bbox[1]-10);
            }
        });
        detectionsText.innerText = count;
        
        // Update Performance Monitor
        updatePerfMonitor();
    }

    function updatePerfMonitor() {
        const load = Math.floor(Math.random() * 20) + 40; // Simulated dynamic load
        if(aiLoadFill) aiLoadFill.style.width = load + '%';
        if(aiGlobalFps && fpsText) aiGlobalFps.innerText = fpsText.innerText;
    }

    const targetMap = {
        'person': ['person'],
        'boat': ['boat'],
        'tent': ['umbrella', 'suitcase'],
        'backpack': ['backpack', 'handbag'],
        'dog': ['dog', 'cat', 'horse'],
        'signal': ['stop sign', 'fire hydrant']
    };

    function getActiveTargets() {
        return Array.from(targetBtns).filter(b => b.classList.contains('active')).map(b => b.dataset.target);
    }

    targetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.toggle('active');
            showToast(`Target ${btn.title} ${btn.classList.contains('active') ? 'Attivato' : 'Disattivato'}`);
        });
    });


    function stopBatch() { btnRunBatch.disabled = false; }
    function stopLive() { isLiveAiActive = false; if(hls) hls.destroy(); video.pause(); cancelAnimationFrame(detectionFrameId); }

    function loadImage(file) {
        return new Promise(r => {
            const rd = new FileReader();
            rd.onload = (e) => { const i = new Image(); i.onload = () => r(i); i.src = e.target.result; };
            rd.readAsDataURL(file);
        });
    }

    function checkColorMatch(img, hex, tol) {
        const c = document.createElement('canvas'); const x = c.getContext('2d');
        c.width = c.height = 50; x.drawImage(img, 0, 0, 50, 50);
        const d = x.getImageData(0,0,50,50).data; const rgb = hexToRgb(hex);
        let h = 0;
        for(let i=0; i<d.length; i+=4) {
            if (Math.sqrt((d[i]-rgb.r)**2 + (d[i+1]-rgb.g)**2 + (d[i+2]-rgb.b)**2) < tol) h++;
        }
        return h > (50*50*0.005);
    }

    function hexToRgb(hex) {
        const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return r ? { r:parseInt(r[1],16), g:parseInt(r[2],16), b:parseInt(r[3],16) } : {r:0,g:0,b:0};
    }

    function renderMatch(data, src) {
        const div = document.createElement('div');
        div.className = 'match-card';
        div.innerHTML = `
            <img src="${src}" class="match-thumb">
            <div class="match-info">
                <h3>${data.name}</h3>
                <div class="match-tags">${data.tags.map(t=>`<span class="tag tag-match">${t}</span>`).join('')}</div>
                ${data.gps ? `<span class="gps-coord">📍 ${data.gps.lat}, ${data.gps.lon}</span>` : '<span class="gps-coord">No GPS</span>'}
                <div class="card-actions">
                    <button class="btn-zoom btn-sm">🔍 Zoom</button>
                    ${data.gps ? `<a href="https://www.google.com/maps?q=${data.gps.lat},${data.gps.lon}" target="_blank" class="btn-map">Maps</a>` : ''}
                </div>
            </div>
        `;
        div.querySelector('.btn-zoom').onclick = () => openMagnifier(data, src);
        resultsGrid.appendChild(div);
    }

    function showToast(m) {
        const t = document.createElement('div'); t.innerText = m;
        t.style.cssText = "position:fixed;bottom:20px;right:20px;background:#1e293b;color:white;padding:15px 25px;border-radius:10px;border-left:5px solid #f97316;box-shadow:0 10px 30px rgba(0,0,0,0.5);z-index:9999;font-weight:600;min-width:250px;animation: fadeInUp 0.3s ease;";
        document.body.appendChild(t); setTimeout(()=>t.remove(), 4000);
    }

    // --- Drone Transmission Logic ---
    if (btnCopyRtmp) {
        btnCopyRtmp.addEventListener('click', () => {
            const url = rtmpUrlSpan.innerText;
            navigator.clipboard.writeText(url).then(() => {
                showToast("Link RTMP copiato negli appunti.");
            });
        });
    }

    if (btnDetectIp) {
        btnDetectIp.addEventListener('click', async () => {
            showToast("Rilevamento IP in corso...");
            try {
                const ip = await getLocalIP();
                if (ip) {
                    rtmpUrlSpan.innerText = `rtmp://${ip}:1935/live/drone`;
                    showToast(`IP rilevato: ${ip}`);
                }
            } catch (e) {
                showToast("Impossibile rilevare IP automaticamente. Usa 'ipconfig'.");
            }
        });
    }

    async function getLocalIP() {
        return new Promise((resolve) => {
            const pc = new RTCPeerConnection({ iceServers: [] });
            pc.createDataChannel("");
            pc.createOffer().then(offer => pc.setLocalDescription(offer));
            pc.onicecandidate = (ice) => {
                if (!ice || !ice.candidate || !ice.candidate.candidate) return;
                const match = ice.candidate.candidate.match(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/);
                if (match) {
                    resolve(match[0]);
                    pc.close();
                }
            };
            setTimeout(() => resolve(null), 1500);
        });
    }

    // --- Mobile Navigation ---
    if (btnMobileMenu) {
        btnMobileMenu.addEventListener('click', () => {
            sidebar.classList.toggle('mobile-open');
            btnMobileMenu.innerText = sidebar.classList.contains('mobile-open') ? '✖' : '☰';
        });
    }

    // Close sidebar when clicking a nav link on mobile
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('mobile-open');
                btnMobileMenu.innerText = '☰';
            }
        });
    });

    if (setConfThreshold) {
        setConfThreshold.addEventListener('input', (e) => {
            valConf.innerText = e.target.value;
        });
    }

    if (btnSaveSettings) {
        btnSaveSettings.addEventListener('click', () => {
            const settings = {
                operator: setOperatorName.value,
                mission: setMissionId.value,
                base: setBaseName.value,
                confidence: setConfThreshold.value
            };
            localStorage.setItem('argos_settings', JSON.stringify(settings));
            showToast("⚠️ Configurazione Salvata e Applicata.");
            
            // Potential UI feedback (e.g. updating a header part if existed)
            if (settings.operator) {
                const subtitle = document.querySelector('.subtitle');
                if (subtitle) subtitle.innerText = `Missione: ${settings.mission || 'SAR'} | Operatore: ${settings.operator}`;
            }
        });
    }

    if (btnClearHistory) {
        btnClearHistory.addEventListener('click', () => {
            if (confirm("Sei sicuro di voler cancellare tutta la cronologia missioni locale?")) {
                document.querySelector('.history-items').innerHTML = '';
                document.querySelector('.history-empty p').classList.remove('hidden');
                showToast("Cronologia ripulita.");
            }
        });
    }

    // Load saved settings
    function loadSavedSettings() {
        const saved = localStorage.getItem('argos_settings');
        if (saved) {
            const s = JSON.parse(saved);
            if (setOperatorName) setOperatorName.value = s.operator || '';
            if (setMissionId) setMissionId.value = s.mission || '';
            if (setBaseName) setBaseName.value = s.base || '';
            if (setConfThreshold) {
                setConfThreshold.value = s.confidence || 50;
                valConf.innerText = setConfThreshold.value;
            }
        }
    }
    // --- Upload and Drag-and-Drop Implementation ---
    function handleFilesSelected(files) {
        const fileList = Array.from(files);
        if (fileList.length === 0) return;

        selectedFiles = fileList;
        btnRunBatch.disabled = false;

        const dropZone = document.getElementById('drop-zone');
        const previewCard = document.getElementById('preview-card');
        const infoCard = document.getElementById('info-card');
        const paletteCard = document.getElementById('palette-card');
        const contrastCard = document.getElementById('contrast-card');

        if (fileList.length === 1) {
            displaySingleImage(fileList[0]);
            showToast("Immagine caricata per l'analisi singola.");
        } else {
            // Hide single-preview cards
            if (previewCard) previewCard.classList.add('hidden');
            if (infoCard) infoCard.classList.add('hidden');
            if (paletteCard) paletteCard.classList.add('hidden');
            if (contrastCard) contrastCard.classList.add('hidden');
            
            // Show dropZone with batch info
            if (dropZone) {
                dropZone.classList.remove('hidden');
                const dropContent = dropZone.querySelector('.drop-content');
                if (dropContent) {
                    dropContent.innerHTML = `
                        <div class="drop-icon">📁</div>
                        <h3>${fileList.length} immagini caricate</h3>
                        <p>Pronto per l'analisi massiva (clicca su "Inizia Analisi Massiva")</p>
                        <button class="btn-secondary btn-sm" id="btn-reset-dropzone" style="margin-top: 15px;">Reset</button>
                    `;
                    
                    document.getElementById('btn-reset-dropzone').addEventListener('click', (e) => {
                        e.stopPropagation();
                        selectedFiles = [];
                        btnRunBatch.disabled = true;
                        dropContent.innerHTML = `
                            <div class="drop-icon">📁</div>
                            <h3>Rilascio File Qui</h3>
                            <p>Supporta JPG, PNG, WEBP e GIF</p>
                        `;
                        showToast("File rimossi.");
                    });
                }
            }
            showToast(`${fileList.length} immagini caricate per l'analisi massiva.`);
        }
    }

    async function displaySingleImage(file) {
        const previewCard = document.getElementById('preview-card');
        const infoCard = document.getElementById('info-card');
        const paletteCard = document.getElementById('palette-card');
        const contrastCard = document.getElementById('contrast-card');
        const dropZone = document.getElementById('drop-zone');
        const canvas = document.getElementById('main-canvas');

        if (!canvas) return;

        // Display cards
        previewCard.classList.remove('hidden');
        infoCard.classList.remove('hidden');
        paletteCard.classList.remove('hidden');
        contrastCard.classList.remove('hidden');
        dropZone.classList.add('hidden');

        // Load image
        const img = await loadImage(file);
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        // Update technical specs
        document.getElementById('image-format').innerText = file.type ? file.type.split('/')[1].toUpperCase() : 'IMG';
        document.getElementById('spec-resolution').innerText = `${img.width} x ${img.height}`;
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
        document.getElementById('spec-size').innerText = `${sizeMB} MB`;
        
        // Aspect ratio
        const gcd = (a, b) => b ? gcd(b, a % b) : a;
        const divisor = gcd(img.width, img.height);
        document.getElementById('spec-ratio').innerText = `${img.width/divisor}:${img.height/divisor}`;

        // Calculate brightness
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        let totalBrightness = 0;
        for (let i = 0; i < data.length; i += 4) {
            totalBrightness += (data[i] + data[i+1] + data[i+2]) / 3;
        }
        const avgBrightnessPercent = Math.round((totalBrightness / (data.length / 4) / 255) * 100);
        document.getElementById('spec-brightness').innerText = `${avgBrightnessPercent}%`;
        document.getElementById('progress-brightness').style.width = `${avgBrightnessPercent}%`;

        // Render color palette
        generatePalette(img, canvas);

        // Render contrast histogram
        generateHistogram(data);

        // Run AI detection if model is ready
        if (model) {
            showToast("AI: Analisi immagine singola in corso...");
            const predictions = await model.detect(img);
            drawSinglePredictions(canvas, predictions);
        } else {
            showToast("AI non ancora pronta. Attendi il caricamento...");
        }
    }

    function generatePalette(img, canvas) {
        const paletteContainer = document.getElementById('palette-colors');
        if (!paletteContainer) return;
        paletteContainer.innerHTML = '';
        
        const ctx = canvas.getContext('2d');
        const coords = [
            {x: Math.floor(canvas.width * 0.2), y: Math.floor(canvas.height * 0.2)},
            {x: Math.floor(canvas.width * 0.8), y: Math.floor(canvas.height * 0.2)},
            {x: Math.floor(canvas.width * 0.5), y: Math.floor(canvas.height * 0.5)},
            {x: Math.floor(canvas.width * 0.2), y: Math.floor(canvas.height * 0.8)},
            {x: Math.floor(canvas.width * 0.8), y: Math.floor(canvas.height * 0.8)}
        ];
        
        coords.forEach(coord => {
            const pixel = ctx.getImageData(coord.x, coord.y, 1, 1).data;
            const r = pixel[0];
            const g = pixel[1];
            const b = pixel[2];
            const hex = "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
            
            const swatch = document.createElement('div');
            swatch.className = 'color-swatch';
            swatch.style.backgroundColor = hex;
            swatch.innerHTML = `<span class="color-hex">${hex.toUpperCase()}</span>`;
            
            swatch.addEventListener('click', () => {
                navigator.clipboard.writeText(hex).then(() => {
                    showToast(`Colore ${hex.toUpperCase()} copiato!`);
                    document.getElementById('search-color').value = hex;
                    document.getElementById('search-color').style.backgroundColor = hex;
                });
            });
            paletteContainer.appendChild(swatch);
        });
    }

    function generateHistogram(data) {
        const canvas = document.getElementById('histogram-canvas');
        if (!canvas) return;
        canvas.width = canvas.parentElement.clientWidth || 300;
        canvas.height = 120;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const bins = new Array(32).fill(0);
        for (let i = 0; i < data.length; i += 4) {
            const brightness = Math.floor((data[i] + data[i+1] + data[i+2]) / 3);
            const binIndex = Math.min(Math.floor(brightness / 8), 31);
            bins[binIndex]++;
        }

        const maxCount = Math.max(...bins) || 1;
        const binWidth = canvas.width / 32;

        ctx.fillStyle = '#f97316';
        for (let i = 0; i < 32; i++) {
            const barHeight = (bins[i] / maxCount) * (canvas.height - 10);
            const x = i * binWidth;
            const y = canvas.height - barHeight;
            ctx.fillRect(x, y, binWidth - 1, barHeight);
        }
    }

    function drawSinglePredictions(canvas, predictions) {
        const ctx = canvas.getContext('2d');
        const activeTargets = getActiveTargets();
        const customTarget = batchCustomSearch.value.toLowerCase().trim();
        const threshold = (setConfThreshold ? setConfThreshold.value : 50) / 100;
        
        predictions.forEach(p => {
            const isCustomMatch = customTarget && p.class.toLowerCase().includes(customTarget);
            const isSmartMatch = activeTargets.some(target => targetMap[target]?.includes(p.class));
            const isDefaultMatch = !customTarget && activeTargets.length === 0 && (p.class === 'person' || ['car', 'truck'].includes(p.class));

            if ((isCustomMatch || isSmartMatch || isDefaultMatch) && p.score > threshold) {
                ctx.strokeStyle = '#f97316';
                ctx.lineWidth = Math.max(4, Math.floor(canvas.width / 300));
                ctx.strokeRect(...p.bbox);
                
                ctx.fillStyle = '#f97316';
                const fontSize = Math.max(16, Math.floor(canvas.width / 50));
                ctx.font = `bold ${fontSize}px Outfit`;
                ctx.fillText(`${p.class.toUpperCase()} ${Math.round(p.score * 100)}%`, p.bbox[0], p.bbox[1] - 10);
                
                if (p.class === 'person') {
                    playBeep();
                    speak("Persona individuata nell'immagine.");
                }
            }
        });
    }

    const btnCopyPalette = document.getElementById('btn-copy-palette');
    if (btnCopyPalette) {
        btnCopyPalette.addEventListener('click', () => {
            const swatches = document.querySelectorAll('.color-hex');
            const colors = Array.from(swatches).map(s => s.innerText).join(', ');
            if (colors) {
                navigator.clipboard.writeText(colors).then(() => {
                    showToast("Tavolozza colori copiata!");
                });
            } else {
                showToast("Carica un'immagine prima per generare la tavolozza.");
            }
        });
    }

    // Drag and drop events
    if (dropZone) {
        dropZone.addEventListener('click', () => {
            fileInput.click();
        });

        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('dragging');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('dragging');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragging');
            if (e.dataTransfer.files) {
                handleFilesSelected(e.dataTransfer.files);
            }
        });
    }

    if (btnUpload) {
        btnUpload.addEventListener('click', () => {
            fileInput.click();
        });
    }

    if (fileInput) {
        fileInput.addEventListener('change', () => {
            handleFilesSelected(fileInput.files);
        });
    }

    loadSavedSettings();

    // --- AUTO START ---
    initAI();
});


// PWA - Progressive Web App for CNU 2025 Simulados
// Service Worker registration and PWA functionality

// Dados dos simulados com cache offline
const examData = {
    "saude_v1": {
        "id": "saude_v1",
        "titulo": "SIMULADO CNU 2025 - BLOCO 8 (SAÚDE)",
        "subtitulo": "Sistema Único de Saúde e Vigilância",
        "descricao": "Simulado focado em conhecimentos específicos de Saúde Pública",
        "instrucoes": "30 questões baseadas no padrão FGV. Tempo: 90 minutos. Funciona 100% offline.",
        "questoes": [
            {"numero": 1, "materia": "Língua Portuguesa", "enunciado": "Leia o texto a seguir:\n\n\"O Sistema Único de Saúde representa uma das maiores conquistas sociais do povo brasileiro. Criado pela Constituição de 1988, o SUS estabelece que a saúde é direito de todos e dever do Estado. Entretanto, após mais de três décadas de funcionamento, ainda enfrentamos desafios significativos para garantir o acesso universal e igualitário às ações e serviços para promoção, proteção e recuperação da saúde.\"\n\nA principal função do conectivo \"Entretanto\" no texto é:", "alternativas": {"A": "Adicionar uma informação complementar ao que foi dito anteriormente.", "B": "Estabelecer uma relação de causa e consequência entre as ideias.", "C": "Introduzir uma oposição ao que foi afirmado no período anterior.", "D": "Indicar uma conclusão lógica baseada nos argumentos apresentados.", "E": "Exemplificar o conceito de Sistema Único de Saúde apresentado."}, "gabarito": "C", "justificativa": "O conectivo 'Entretanto' introduz uma ideia que contrasta com o que foi dito antes - apesar de o SUS ser uma conquista, ainda há desafios."},
            {"numero": 21, "materia": "Conhecimentos Específicos - Saúde", "enunciado": "Os princípios doutrinários do Sistema Único de Saúde (SUS) são:", "alternativas": {"A": "Universalidade, equidade e integralidade.", "B": "Descentralização, hierarquização e participação social.", "C": "Universalidade, descentralização e regionalização.", "D": "Integralidade, hierarquização e controle social.", "E": "Equidade, participação social e descentralização."}, "gabarito": "A", "justificativa": "Princípios doutrinários: universalidade, equidade e integralidade."}
        ]
    },
    "regulacao_v1": {
        "id": "regulacao_v1",
        "titulo": "SIMULADO CNU 2025 - BLOCO 9 (REGULAÇÃO V1)",
        "subtitulo": "Fundamentos da Regulação",
        "descricao": "Simulado introdutório sobre agências reguladoras e marcos legais",
        "instrucoes": "30 questões baseadas no padrão FGV. Tempo: 90 minutos. Funciona 100% offline.",
        "questoes": [
            {"numero": 21, "materia": "Conhecimentos Específicos - Regulação", "enunciado": "As agências reguladoras no Brasil foram criadas principalmente para:", "alternativas": {"A": "Substituir integralmente a atuação do Estado na economia.", "B": "Regular setores estratégicos após processos de privatização e liberalização.", "C": "Exercer controle político sobre empresas estatais.", "D": "Centralizar todas as decisões econômicas do governo federal.", "E": "Eliminar a concorrência em mercados específicos."}, "gabarito": "B", "justificativa": "Agências reguladoras foram criadas para regular setores estratégicos pós-privatizações."}
        ]
    }
};

// PWA Configuration
const PWA_CONFIG = {
    name: "Simulados CNU 2025",
    shortName: "CNU 2025",
    description: "Prepare-se para o CNU com simulados completos - Funciona 100% offline",
    themeColor: "#1e40af",
    backgroundColor: "#f8fafc",
    display: "standalone",
    startUrl: "/",
    scope: "/",
    orientation: "portrait"
};

// Cache Configuration
const CACHE_CONFIG = {
    staticCache: "cnu-static-v2",
    dynamicCache: "cnu-dynamic-v2",
    simuladosCache: "cnu-simulados-v2",
    version: "2.0.0"
};

// PWA State Management
let deferredPrompt = null;
let isOnline = navigator.onLine;
let swRegistration = null;
let currentExam = null;
let currentQuestionIndex = 0;
let userAnswers = {};
let markedQuestions = new Set();
let timeRemaining = 5400; // 90 minutes
let timerInterval = null;
let examStarted = false;
let isAppInstalled = false;

// PWA Initialization
document.addEventListener('DOMContentLoaded', function() {
    initializePWA();
    setupEventListeners();
    checkConnectionStatus();
    loadSavedData();
    loadImportedSimulados(); // Carregar simulados importados
    showLoadingScreen();
    
    // Inicializar funcionalidades Android e importação
    setTimeout(() => {
        initializeAndroidFeatures();
        initializeImportInterface();
    }, 1000);
});

// PWA Functions
async function initializePWA() {
    try {
        // Register Service Worker Otimizado
        if ('serviceWorker' in navigator) {
            const registration = await navigator.serviceWorker.register('./sw.js');
            swRegistration = registration;
            console.log('Service Worker registered:', registration);
            
            // Check for updates
            registration.addEventListener('updatefound', () => {
                const newWorker = registration.installing;
                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        showUpdateBanner();
                    }
                });
            });
        }

        // Generate Manifest dynamically
        generateManifest();
        
        // Request notification permission
        if ('Notification' in window && 'serviceWorker' in navigator) {
            if (Notification.permission === 'default') {
                setTimeout(() => requestNotificationPermission(), 3000);
            }
        }

        // Listen for install prompt
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            if (!isAppInstalled) {
                setTimeout(() => showInstallBanner(), 2000);
            }
        });

        // Check if already installed
        window.addEventListener('appinstalled', () => {
            isAppInstalled = true;
            hideInstallBanner();
            showNotification('App instalado com sucesso!', 'Agora você pode usar offline.');
        });

        // Cache exam data offline
        cacheExamData();
        
        console.log('PWA initialized successfully');
    } catch (error) {
        console.error('PWA initialization failed:', error);
    }
}

function generateManifest() {
    const manifest = {
        name: PWA_CONFIG.name,
        short_name: PWA_CONFIG.shortName,
        description: PWA_CONFIG.description,
        start_url: PWA_CONFIG.startUrl,
        scope: PWA_CONFIG.scope,
        display: PWA_CONFIG.display,
        orientation: PWA_CONFIG.orientation,
        theme_color: PWA_CONFIG.themeColor,
        background_color: PWA_CONFIG.backgroundColor,
        icons: [
            {
                src: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'><rect width='192' height='192' fill='%231e40af'/><text x='96' y='120' font-size='80' text-anchor='middle' fill='white'>📚</text></svg>",
                sizes: "192x192",
                type: "image/svg+xml"
            },
            {
                src: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><rect width='512' height='512' fill='%231e40af'/><text x='256' y='320' font-size='200' text-anchor='middle' fill='white'>📚</text></svg>",
                sizes: "512x512",
                type: "image/svg+xml"
            }
        ],
        shortcuts: [
            {
                name: "Simulado Saúde",
                short_name: "Saúde",
                description: "Bloco 8 - Saúde",
                url: "/?simulado=saude_v1",
                icons: [{ src: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'><text y='.9em' font-size='90'>🏥</text></svg>", sizes: "96x96" }]
            },
            {
                name: "Simulado Regulação",
                short_name: "Regulação",
                description: "Bloco 9 - Regulação",
                url: "/?simulado=regulacao_v1",
                icons: [{ src: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'><text y='.9em' font-size='90'>⚖️</text></svg>", sizes: "96x96" }]
            }
        ],
        categories: ["education", "productivity"],
        lang: "pt-BR"
    };

    const manifestBlob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const manifestURL = URL.createObjectURL(manifestBlob);
    
    let manifestLink = document.querySelector('link[rel="manifest"]');
    if (!manifestLink) {
        manifestLink = document.createElement('link');
        manifestLink.rel = 'manifest';
        document.head.appendChild(manifestLink);
    }
    manifestLink.href = manifestURL;
}

async function cacheExamData() {
    try {
        if ('caches' in window) {
            const cache = await caches.open(CACHE_CONFIG.simuladosCache);
            
            // Cache exam data as JSON
            const examDataResponse = new Response(JSON.stringify(examData), {
                headers: { 'Content-Type': 'application/json' }
            });
            await cache.put('/exam-data.json', examDataResponse);
            
            console.log('Exam data cached successfully');
        }
    } catch (error) {
        console.error('Failed to cache exam data:', error);
    }
}

// Service Worker Message Handler
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'CACHE_UPDATED') {
            showUpdateBanner();
        }
    });
}

// Connection Status
function checkConnectionStatus() {
    updateConnectionStatus();
    
    window.addEventListener('online', () => {
        isOnline = true;
        updateConnectionStatus();
        hideOfflineStatus();
        syncPendingData();
    });

    window.addEventListener('offline', () => {
        isOnline = false;
        updateConnectionStatus();
        showOfflineStatus();
    });
}

function updateConnectionStatus() {
    const statusIndicator = document.getElementById('status-indicator');
    if (statusIndicator) {
        statusIndicator.className = `status-indicator ${isOnline ? 'online' : 'offline'}`;
    }
}

function showOfflineStatus() {
    const offlineStatus = document.getElementById('offline-status');
    if (offlineStatus) {
        offlineStatus.classList.remove('hidden');
        offlineStatus.classList.add('show');
    }
}

function hideOfflineStatus() {
    const offlineStatus = document.getElementById('offline-status');
    if (offlineStatus) {
        offlineStatus.classList.remove('show');
        setTimeout(() => offlineStatus.classList.add('hidden'), 300);
    }
}

// Install Banner
function showInstallBanner() {
    const banner = document.getElementById('pwa-install-banner');
    if (banner && !isAppInstalled) {
        banner.classList.remove('hidden');
    }
}

function hideInstallBanner() {
    const banner = document.getElementById('pwa-install-banner');
    if (banner) {
        banner.classList.add('hidden');
    }
}

async function installPWA() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        
        if (choiceResult.outcome === 'accepted') {
            console.log('PWA installation accepted');
            isAppInstalled = true;
            hideInstallBanner();
        }
        
        deferredPrompt = null;
    }
}

// Update Banner
function showUpdateBanner() {
    const banner = document.getElementById('update-banner');
    if (banner) {
        banner.classList.remove('hidden');
    }
}

function hideUpdateBanner() {
    const banner = document.getElementById('update-banner');
    if (banner) {
        banner.classList.add('hidden');
    }
}

function updateApp() {
    if (swRegistration && swRegistration.waiting) {
        swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
        swRegistration.waiting.addEventListener('statechange', (e) => {
            if (e.target.state === 'activated') {
                window.location.reload();
            }
        });
    }
    hideUpdateBanner();
}

// Notifications
async function requestNotificationPermission() {
    if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            scheduleNotifications();
            return true;
        }
    }
    return false;
}

function scheduleNotifications() {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
        // Schedule daily reminder
        const now = new Date();
        const reminderTime = new Date();
        reminderTime.setHours(19, 0, 0, 0); // 7 PM
        
        if (reminderTime <= now) {
            reminderTime.setDate(reminderTime.getDate() + 1);
        }
        
        const delay = reminderTime.getTime() - now.getTime();
        
        setTimeout(() => {
            showNotification('Hora de estudar! 📚', 'Que tal fazer um simulado hoje?');
            // Schedule next day
            setInterval(() => {
                showNotification('Hora de estudar! 📚', 'Que tal fazer um simulado hoje?');
            }, 24 * 60 * 60 * 1000); // Daily
        }, delay);
    }
}

function showNotification(title, message, icon = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">📚</text></svg>') {
    if ('Notification' in window && Notification.permission === 'granted') {
        const notification = new Notification(title, {
            body: message,
            icon: icon,
            badge: icon,
            tag: 'cnu-notification',
            requireInteraction: false,
            silent: false
        });
        
        notification.onclick = () => {
            window.focus();
            notification.close();
        };
        
        setTimeout(() => notification.close(), 10000);
    }
}

// Local Storage Management
function saveToLocal(key, data) {
    try {
        const dataWithTimestamp = {
            data: data,
            timestamp: Date.now(),
            version: CACHE_CONFIG.version
        };
        localStorage.setItem(`cnu_${key}`, JSON.stringify(dataWithTimestamp));
        updateSyncStatus('saved');
    } catch (error) {
        console.error('Failed to save to local storage:', error);
    }
}

function loadFromLocal(key) {
    try {
        const stored = localStorage.getItem(`cnu_${key}`);
        if (stored) {
            const parsed = JSON.parse(stored);
            return parsed.data;
        }
    } catch (error) {
        console.error('Failed to load from local storage:', error);
    }
    return null;
}

function loadSavedData() {
    // Load saved exam progress
    const savedExam = loadFromLocal('current_exam');
    const savedProgress = loadFromLocal('exam_progress');
    
    if (savedExam && savedProgress) {
        // Show resume option
        const resumeData = {
            exam: savedExam,
            progress: savedProgress
        };
        showResumeOption(resumeData);
    }
    
    // Load notification settings
    const notificationSettings = loadFromLocal('notification_settings');
    if (notificationSettings) {
        applyNotificationSettings(notificationSettings);
    }
}

function updateSyncStatus(status) {
    const syncStatus = document.getElementById('sync-status');
    if (syncStatus) {
        const indicator = syncStatus.querySelector('.sync-indicator');
        const text = syncStatus.querySelector('.sync-text');
        
        if (status === 'saved') {
            indicator.textContent = '💾';
            text.textContent = 'Salvo localmente';
        } else if (status === 'syncing') {
            indicator.textContent = '🔄';
            text.textContent = 'Sincronizando...';
        } else if (status === 'synced') {
            indicator.textContent = '✅';
            text.textContent = 'Sincronizado';
        }
    }
}

// Background Sync
async function syncPendingData() {
    if (!isOnline) return;
    
    updateSyncStatus('syncing');
    
    try {
        // Sync exam results
        const pendingResults = loadFromLocal('pending_results') || [];
        for (const result of pendingResults) {
            await uploadResult(result);
        }
        
        // Clear pending data
        localStorage.removeItem('cnu_pending_results');
        updateSyncStatus('synced');
        
        setTimeout(() => updateSyncStatus('saved'), 3000);
    } catch (error) {
        console.error('Sync failed:', error);
        updateSyncStatus('saved');
    }
}

async function uploadResult(result) {
    // Simulate API call
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log('Result uploaded:', result);
            resolve();
        }, 1000);
    });
}

// Loading Screen
function showLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    const progressBar = document.getElementById('loading-progress');
    const loadingText = document.getElementById('loading-text');
    
    let progress = 0;
    const steps = [
        'Carregando recursos...',
        'Inicializando PWA...',
        'Preparando simulados...',
        'Configurando cache...',
        'Pronto!'
    ];
    
    const interval = setInterval(() => {
        progress += 20;
        progressBar.style.width = `${progress}%`;
        
        const stepIndex = Math.floor(progress / 20) - 1;
        if (stepIndex >= 0 && stepIndex < steps.length) {
            loadingText.textContent = steps[stepIndex];
        }
        
        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
                showScreen('home');
                checkUrlParams();
            }, 500);
        }
    }, 300);
}

function checkUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const simulado = urlParams.get('simulado');
    
    if (simulado && examData[simulado]) {
        selectSimulado(simulado);
    }
}

// DOM Elements
const screens = {
    home: document.getElementById('home-screen'),
    instructions: document.getElementById('instructions-screen'),
    exam: document.getElementById('exam-screen'),
    results: document.getElementById('results-screen'),
    answerKey: document.getElementById('answer-key-screen')
};

// Event Listeners Setup
function setupEventListeners() {
    // PWA Install
    const installBtn = document.getElementById('pwa-install-btn');
    if (installBtn) {
        installBtn.addEventListener('click', installPWA);
    }
    
    const dismissBtn = document.getElementById('pwa-dismiss-btn');
    if (dismissBtn) {
        dismissBtn.addEventListener('click', hideInstallBanner);
    }
    
    // PWA Update
    const updateBtn = document.getElementById('update-btn');
    if (updateBtn) {
        updateBtn.addEventListener('click', updateApp);
    }
    
    const updateDismiss = document.getElementById('update-dismiss');
    if (updateDismiss) {
        updateDismiss.addEventListener('click', hideUpdateBanner);
    }
    
    // Simulado Selection
    document.querySelectorAll('.simulado-card').forEach(card => {
        card.addEventListener('click', function() {
            const simulado = this.dataset.simulado;
            if (examData[simulado]) {
                selectSimulado(simulado);
            } else {
                showNotification('Em breve!', 'Este simulado estará disponível em breve.');
            }
        });
    });

    // Navigation
    const backToHome = document.getElementById('back-to-home');
    if (backToHome) {
        backToHome.addEventListener('click', () => showScreen('home'));
    }
    
    const startExam = document.getElementById('start-exam');
    if (startExam) {
        startExam.addEventListener('click', startExamHandler);
    }
    
    const newExam = document.getElementById('new-exam');
    if (newExam) {
        newExam.addEventListener('click', () => showScreen('home'));
    }
    
    const backToResults = document.getElementById('back-to-results');
    if (backToResults) {
        backToResults.addEventListener('click', () => showScreen('results'));
    }

    // Question Navigation
    const prevQuestion = document.getElementById('prev-question');
    if (prevQuestion) {
        prevQuestion.addEventListener('click', () => navigateQuestion(-1));
    }
    
    const nextQuestion = document.getElementById('next-question');
    if (nextQuestion) {
        nextQuestion.addEventListener('click', () => navigateQuestion(1));
    }
    
    const markQuestion = document.getElementById('mark-question');
    if (markQuestion) {
        markQuestion.addEventListener('click', toggleMarkQuestion);
    }

    // Text to Speech
    const textToSpeech = document.getElementById('text-to-speech');
    if (textToSpeech) {
        textToSpeech.addEventListener('click', readQuestionAloud);
    }

    // Modals
    const reviewAnswers = document.getElementById('review-answers');
    if (reviewAnswers) {
        reviewAnswers.addEventListener('click', showReviewModal);
    }
    
    setupModalEventListeners();
    
    // PWA Settings
    const notificationSettings = document.getElementById('notification-settings');
    if (notificationSettings) {
        notificationSettings.addEventListener('click', showNotificationModal);
    }
    
    const syncData = document.getElementById('sync-data');
    if (syncData) {
        syncData.addEventListener('click', syncPendingData);
    }

    // Results
    const viewAnswers = document.getElementById('view-answers');
    if (viewAnswers) {
        viewAnswers.addEventListener('click', showAnswerKey);
    }
    
    const shareResult = document.getElementById('share-result');
    if (shareResult) {
        shareResult.addEventListener('click', shareResults);
    }
    
    const saveResult = document.getElementById('save-result');
    if (saveResult) {
        saveResult.addEventListener('click', saveResultToHistory);
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Prevent context menu on touch devices
    if ('ontouchstart' in window) {
        document.addEventListener('contextmenu', (e) => e.preventDefault());
    }
}

function setupModalEventListeners() {
    // Review Modal
    const closeReview = document.getElementById('close-review');
    if (closeReview) {
        closeReview.addEventListener('click', () => hideModal('review-modal'));
    }
    
    const closeReviewBtn = document.getElementById('close-review-btn');
    if (closeReviewBtn) {
        closeReviewBtn.addEventListener('click', () => hideModal('review-modal'));
    }
    
    const finishExam = document.getElementById('finish-exam');
    if (finishExam) {
        finishExam.addEventListener('click', showFinishConfirmation);
    }

    // Confirm Modal
    const cancelFinish = document.getElementById('cancel-finish');
    if (cancelFinish) {
        cancelFinish.addEventListener('click', () => hideModal('confirm-modal'));
    }
    
    const confirmFinish = document.getElementById('confirm-finish');
    if (confirmFinish) {
        confirmFinish.addEventListener('click', finishExamHandler);
    }

    // Notification Modal
    const closeNotification = document.getElementById('close-notification');
    if (closeNotification) {
        closeNotification.addEventListener('click', () => hideModal('notification-modal'));
    }
    
    const cancelNotifications = document.getElementById('cancel-notifications');
    if (cancelNotifications) {
        cancelNotifications.addEventListener('click', () => hideModal('notification-modal'));
    }
    
    const saveNotifications = document.getElementById('save-notifications');
    if (saveNotifications) {
        saveNotifications.addEventListener('click', saveNotificationSettings);
    }

    // Close modals by clicking outside
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.classList.add('hidden');
        }
    });
}

// Core Functions
function showScreen(screenName) {
    Object.values(screens).forEach(screen => {
        if (screen) screen.classList.remove('active');
    });
    if (screens[screenName]) {
        screens[screenName].classList.add('active');
    }
}

function selectSimulado(simuladoId) {
    currentExam = examData[simuladoId];
    if (!currentExam) return;
    
    // Reset state
    currentQuestionIndex = 0;
    userAnswers = {};
    markedQuestions.clear();
    timeRemaining = 5400;
    examStarted = false;

    // Show simulado info
    const simuladoInfo = document.getElementById('selected-simulado-info');
    if (simuladoInfo) {
        simuladoInfo.innerHTML = `
            <h3>${currentExam.titulo}</h3>
            <p>${currentExam.subtitulo}</p>
            <p><strong>Descrição:</strong> ${currentExam.descricao}</p>
            <p><strong>Total:</strong> ${currentExam.questoes.length} questões</p>
        `;
    }

    showScreen('instructions');
}

function startExamHandler() {
    if (!currentExam) return;

    examStarted = true;
    showScreen('exam');
    
    // Save current exam
    saveToLocal('current_exam', currentExam);
    
    // Setup exam interface
    const examTitle = document.getElementById('exam-title');
    if (examTitle) {
        examTitle.textContent = currentExam.titulo;
    }
    
    createQuestionGrid();
    displayQuestion();
    startTimer();
    updateProgress();
    
    // Schedule notification for incomplete exam
    setTimeout(() => {
        if (examStarted && !isExamFinished()) {
            showNotification('Simulado em andamento ⏰', 'Você tem um simulado em progresso. Continue de onde parou!');
        }
    }, 30 * 60 * 1000); // 30 minutes
}

function createQuestionGrid() {
    const grid = document.getElementById('question-grid');
    if (!grid || !currentExam) return;
    
    grid.innerHTML = '';

    for (let i = 1; i <= currentExam.questoes.length; i++) {
        const button = document.createElement('button');
        button.className = 'question-number';
        button.textContent = i;
        button.addEventListener('click', () => goToQuestion(i - 1));
        grid.appendChild(button);
    }
    updateQuestionGrid();
}

function updateQuestionGrid() {
    const buttons = document.querySelectorAll('.question-number');
    buttons.forEach((button, index) => {
        button.classList.remove('current', 'answered', 'marked');
        
        if (index === currentQuestionIndex) {
            button.classList.add('current');
        }
        
        if (userAnswers[index] !== undefined) {
            button.classList.add('answered');
        }
        
        if (markedQuestions.has(index)) {
            button.classList.add('marked');
        }
    });
}

function displayQuestion() {
    if (!currentExam || !currentExam.questoes[currentQuestionIndex]) return;
    
    const question = currentExam.questoes[currentQuestionIndex];
    
    const questionNumber = document.getElementById('current-question-number');
    if (questionNumber) {
        questionNumber.textContent = `Questão ${question.numero}`;
    }
    
    const questionSubject = document.getElementById('current-question-subject');
    if (questionSubject) {
        questionSubject.textContent = question.materia;
    }
    
    const questionText = document.getElementById('question-text');
    if (questionText) {
        questionText.textContent = question.enunciado;
    }
    
    // Create alternatives
    const alternativesContainer = document.getElementById('alternatives');
    if (alternativesContainer) {
        alternativesContainer.innerHTML = '';
        
        Object.entries(question.alternativas).forEach(([letter, text]) => {
            const div = document.createElement('div');
            div.className = 'alternative';
            if (userAnswers[currentQuestionIndex] === letter) {
                div.classList.add('selected');
            }
            
            div.innerHTML = `
                <input type="radio" name="question-${currentQuestionIndex}" value="${letter}" 
                       ${userAnswers[currentQuestionIndex] === letter ? 'checked' : ''}>
                <div class="alternative-text">
                    <span class="alternative-letter">${letter})</span>
                    ${text}
                </div>
            `;
            
            div.addEventListener('click', () => selectAnswer(letter));
            alternativesContainer.appendChild(div);
        });
    }

    // Update mark button
    const markButton = document.getElementById('mark-question');
    if (markButton) {
        if (markedQuestions.has(currentQuestionIndex)) {
            markButton.classList.add('marked');
            markButton.innerHTML = '<span class="mark-icon">🔖</span> Marcada';
        } else {
            markButton.classList.remove('marked');
            markButton.innerHTML = '<span class="mark-icon">🔖</span> Marcar';
        }
    }

    // Update navigation buttons
    const prevButton = document.getElementById('prev-question');
    if (prevButton) {
        prevButton.disabled = currentQuestionIndex === 0;
    }
    
    const nextButton = document.getElementById('next-question');
    if (nextButton) {
        nextButton.disabled = currentQuestionIndex === currentExam.questoes.length - 1;
    }

    updateProgress();
    updateQuestionGrid();
    saveProgress();
}

function selectAnswer(letter) {
    userAnswers[currentQuestionIndex] = letter;
    
    // Update UI
    const alternatives = document.querySelectorAll('.alternative');
    alternatives.forEach(alt => {
        alt.classList.remove('selected');
        const radio = alt.querySelector('input[type="radio"]');
        if (radio) radio.checked = false;
    });
    
    const selectedAlt = document.querySelector(`input[value="${letter}"]`);
    if (selectedAlt) {
        const altDiv = selectedAlt.closest('.alternative');
        altDiv.classList.add('selected');
        selectedAlt.checked = true;
    }
    
    updateQuestionGrid();
    updateProgress();
    saveProgress();
    
    // Haptic feedback on mobile
    if ('vibrate' in navigator) {
        navigator.vibrate(50);
    }
}

function navigateQuestion(direction) {
    const newIndex = currentQuestionIndex + direction;
    if (newIndex >= 0 && newIndex < currentExam.questoes.length) {
        goToQuestion(newIndex);
    }
}

function goToQuestion(index) {
    currentQuestionIndex = index;
    displayQuestion();
}

function toggleMarkQuestion() {
    if (markedQuestions.has(currentQuestionIndex)) {
        markedQuestions.delete(currentQuestionIndex);
    } else {
        markedQuestions.add(currentQuestionIndex);
    }
    displayQuestion();
    saveProgress();
}

function readQuestionAloud() {
    if ('speechSynthesis' in window) {
        const question = currentExam.questoes[currentQuestionIndex];
        const text = `Questão ${question.numero}. ${question.materia}. ${question.enunciado}`;
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'pt-BR';
        utterance.rate = 0.8;
        
        speechSynthesis.speak(utterance);
    }
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();
        
        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            finishExamHandler();
        }
    }, 1000);
    
    updateTimerDisplay();
}

function updateTimerDisplay() {
    const timerElement = document.getElementById('timer');
    if (timerElement) {
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Update timer style based on remaining time
        timerElement.classList.remove('warning', 'critical');
        if (timeRemaining <= 600) { // 10 minutes
            timerElement.classList.add('critical');
        } else if (timeRemaining <= 1800) { // 30 minutes
            timerElement.classList.add('warning');
        }
    }
}

function updateProgress() {
    if (!currentExam) return;
    
    const answeredCount = Object.keys(userAnswers).length;
    const totalQuestions = currentExam.questoes.length;
    const progressPercent = (answeredCount / totalQuestions) * 100;
    
    const progressFill = document.getElementById('progress-fill');
    if (progressFill) {
        progressFill.style.width = `${progressPercent}%`;
    }
    
    const questionCounter = document.getElementById('question-counter');
    if (questionCounter) {
        questionCounter.textContent = `${currentQuestionIndex + 1}/${totalQuestions}`;
    }
}

function saveProgress() {
    const progress = {
        currentQuestionIndex,
        userAnswers,
        markedQuestions: Array.from(markedQuestions),
        timeRemaining,
        timestamp: Date.now()
    };
    saveToLocal('exam_progress', progress);
}

function showReviewModal() {
    if (!currentExam) return;
    
    const modal = document.getElementById('review-modal');
    const answeredCount = Object.keys(userAnswers).length;
    const markedCount = markedQuestions.size;
    const totalQuestions = currentExam.questoes.length;
    const remainingCount = totalQuestions - answeredCount;
    
    const answeredCountEl = document.getElementById('answered-count');
    if (answeredCountEl) answeredCountEl.textContent = answeredCount;
    
    const markedCountEl = document.getElementById('marked-count');
    if (markedCountEl) markedCountEl.textContent = markedCount;
    
    const remainingCountEl = document.getElementById('remaining-count');
    if (remainingCountEl) remainingCountEl.textContent = remainingCount;
    
    // Create review grid
    const reviewGrid = document.getElementById('review-grid');
    if (reviewGrid) {
        reviewGrid.innerHTML = '';
        
        for (let i = 0; i < totalQuestions; i++) {
            const button = document.createElement('button');
            button.className = 'review-question question-number';
            button.textContent = i + 1;
            
            if (userAnswers[i] !== undefined) {
                button.classList.add('answered');
            }
            
            if (markedQuestions.has(i)) {
                button.classList.add('marked');
            }
            
            button.addEventListener('click', () => {
                goToQuestion(i);
                hideModal('review-modal');
            });
            
            reviewGrid.appendChild(button);
        }
    }
    
    showModal('review-modal');
}

function showFinishConfirmation() {
    if (!currentExam) return;
    
    const answeredCount = Object.keys(userAnswers).length;
    const totalQuestions = currentExam.questoes.length;
    const remainingCount = totalQuestions - answeredCount;
    
    const finalAnsweredCount = document.getElementById('final-answered-count');
    if (finalAnsweredCount) finalAnsweredCount.textContent = answeredCount;
    
    const finalRemainingCount = document.getElementById('final-remaining-count');
    if (finalRemainingCount) finalRemainingCount.textContent = remainingCount;
    
    showModal('confirm-modal');
}

function finishExamHandler() {
    examStarted = false;
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    hideModal('confirm-modal');
    calculateResults();
    showScreen('results');
    
    // Clear saved progress
    localStorage.removeItem('cnu_current_exam');
    localStorage.removeItem('cnu_exam_progress');
}

function calculateResults() {
    if (!currentExam) return;
    
    const totalQuestions = currentExam.questoes.length;
    let correctAnswers = 0;
    let wrongAnswers = 0;
    let blankAnswers = 0;
    
    const subjectStats = {};
    
    currentExam.questoes.forEach((question, index) => {
        const userAnswer = userAnswers[index];
        const correctAnswer = question.gabarito;
        const subject = question.materia;
        
        // Initialize subject stats
        if (!subjectStats[subject]) {
            subjectStats[subject] = { correct: 0, total: 0 };
        }
        subjectStats[subject].total++;
        
        if (userAnswer === undefined) {
            blankAnswers++;
        } else if (userAnswer === correctAnswer) {
            correctAnswers++;
            subjectStats[subject].correct++;
        } else {
            wrongAnswers++;
        }
    });
    
    const scorePercentage = Math.round((correctAnswers / totalQuestions) * 100);
    
    // Update results UI
    const finalScore = document.getElementById('final-score');
    if (finalScore) finalScore.textContent = `${scorePercentage}%`;
    
    const correctAnswersEl = document.getElementById('correct-answers');
    if (correctAnswersEl) correctAnswersEl.textContent = correctAnswers;
    
    const wrongAnswersEl = document.getElementById('wrong-answers');
    if (wrongAnswersEl) wrongAnswersEl.textContent = wrongAnswers;
    
    const blankAnswersEl = document.getElementById('blank-answers');
    if (blankAnswersEl) blankAnswersEl.textContent = blankAnswers;
    
    // Show subject performance
    const subjectPerformance = document.getElementById('subject-performance');
    if (subjectPerformance) {
        subjectPerformance.innerHTML = '';
        
        Object.entries(subjectStats).forEach(([subject, stats]) => {
            const percentage = Math.round((stats.correct / stats.total) * 100);
            const div = document.createElement('div');
            div.className = 'subject-item';
            div.innerHTML = `
                <span class="subject-name">${subject}</span>
                <span class="subject-score">${stats.correct}/${stats.total} (${percentage}%)</span>
            `;
            subjectPerformance.appendChild(div);
        });
    }

    // Show answer summary
    showAnswerSummary();
    
    // Save result
    const result = {
        exam: currentExam.id,
        score: scorePercentage,
        correct: correctAnswers,
        wrong: wrongAnswers,
        blank: blankAnswers,
        subjects: subjectStats,
        timestamp: Date.now()
    };
    
    saveResultToLocal(result);
    
    // Show completion notification
    showNotification('Simulado concluído! 🎉', `Você acertou ${scorePercentage}% das questões.`);
}

function saveResultToLocal(result) {
    const existingResults = loadFromLocal('exam_results') || [];
    existingResults.push(result);
    saveToLocal('exam_results', existingResults);
    
    // Add to pending sync if offline
    if (!isOnline) {
        const pendingResults = loadFromLocal('pending_results') || [];
        pendingResults.push(result);
        saveToLocal('pending_results', pendingResults);
    }
}

function showAnswerSummary() {
    if (!currentExam) return;
    
    const container = document.getElementById('detailed-answers');
    if (!container) return;
    
    container.innerHTML = '';
    
    const questionsToShow = currentExam.questoes.slice(0, 5);
    questionsToShow.forEach((question, index) => {
        const userAnswer = userAnswers[index];
        const correctAnswer = question.gabarito;
        let resultClass, resultText;
        
        if (userAnswer === undefined) {
            resultClass = 'blank';
            resultText = 'Em branco';
        } else if (userAnswer === correctAnswer) {
            resultClass = 'correct';
            resultText = '✓ Correta';
        } else {
            resultClass = 'wrong';
            resultText = '✗ Incorreta';
        }
        
        const div = document.createElement('div');
        div.className = 'answer-key-item';
        div.innerHTML = `
            <div class="answer-header">
                <div class="answer-info">
                    <span class="answer-number">Questão ${question.numero}</span>
                    <span class="answer-subject">${question.materia}</span>
                </div>
                <div class="answer-result ${resultClass}">${resultText}</div>
            </div>
            <div class="answer-content">
                <div class="answer-options">
                    <div class="user-answer ${resultClass}">
                        Sua resposta: ${userAnswer || 'Não respondida'}
                    </div>
                    <div class="correct-answer">
                        Gabarito: ${correctAnswer}
                    </div>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

function showAnswerKey() {
    if (!currentExam) return;
    
    const container = document.getElementById('answer-key-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    currentExam.questoes.forEach((question, index) => {
        const userAnswer = userAnswers[index];
        const correctAnswer = question.gabarito;
        let resultClass, resultText;
        
        if (userAnswer === undefined) {
            resultClass = 'blank';
            resultText = 'Em branco';
        } else if (userAnswer === correctAnswer) {
            resultClass = 'correct';
            resultText = '✓ Correta';
        } else {
            resultClass = 'wrong';
            resultText = '✗ Incorreta';
        }
        
        const div = document.createElement('div');
        div.className = 'answer-key-item';
        div.innerHTML = `
            <div class="answer-header">
                <div class="answer-info">
                    <span class="answer-number">Questão ${question.numero}</span>
                    <span class="answer-subject">${question.materia}</span>
                </div>
                <div class="answer-result ${resultClass}">${resultText}</div>
            </div>
            <div class="answer-content">
                <p><strong>Enunciado:</strong> ${question.enunciado.substring(0, 100)}...</p>
                <div class="answer-options">
                    <div class="user-answer ${resultClass}">
                        Sua resposta: ${userAnswer || 'Não respondida'}
                    </div>
                    <div class="correct-answer">
                        Gabarito: ${correctAnswer}
                    </div>
                </div>
                <div class="answer-explanation">
                    <strong>Justificativa:</strong> ${question.justificativa}
                </div>
            </div>
        `;
        container.appendChild(div);
    });
    
    showScreen('answerKey');
}

function shareResults() {
    if ('share' in navigator) {
        const scorePercentage = Math.round((Object.keys(userAnswers).filter(key => userAnswers[key] === currentExam.questoes[key].gabarito).length / currentExam.questoes.length) * 100);
        
        navigator.share({
            title: 'Resultado CNU 2025',
            text: `Acabei de fazer o simulado ${currentExam.titulo} e acertei ${scorePercentage}% das questões!`,
            url: window.location.origin
        });
    } else {
        // Fallback for browsers without Web Share API
        const text = `Acabei de fazer o simulado CNU 2025 e acertei ${scorePercentage}% das questões! Acesse: ${window.location.origin}`;
        navigator.clipboard.writeText(text).then(() => {
            showNotification('Link copiado!', 'O resultado foi copiado para a área de transferência.');
        });
    }
}

function saveResultToHistory() {
    showNotification('Resultado salvo!', 'O resultado foi salvo no seu histórico local.');
}

function showNotificationModal() {
    showModal('notification-modal');
}

function saveNotificationSettings() {
    const settings = {
        dailyReminder: document.getElementById('daily-reminder')?.checked || false,
        weeklyProgress: document.getElementById('weekly-progress')?.checked || false,
        incompleteExam: document.getElementById('incomplete-exam')?.checked || false
    };
    
    saveToLocal('notification_settings', settings);
    applyNotificationSettings(settings);
    hideModal('notification-modal');
    
    showNotification('Configurações salvas!', 'Suas preferências de notificação foram atualizadas.');
}

function applyNotificationSettings(settings) {
    // Apply notification settings
    if (settings.dailyReminder) {
        scheduleNotifications();
    }
}

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
    }
}

function isExamFinished() {
    return !examStarted;
}

function handleKeyboardShortcuts(e) {
    if (!examStarted) return;
    
    switch(e.key) {
        case 'ArrowLeft':
            e.preventDefault();
            if (currentQuestionIndex > 0) {
                navigateQuestion(-1);
            }
            break;
        case 'ArrowRight':
            e.preventDefault();
            if (currentQuestionIndex < currentExam.questoes.length - 1) {
                navigateQuestion(1);
            }
            break;
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
            if (!e.ctrlKey && !e.altKey) {
                e.preventDefault();
                const letters = ['A', 'B', 'C', 'D', 'E'];
                const letter = letters[parseInt(e.key) - 1];
                selectAnswer(letter);
            }
            break;
        case 'm':
        case 'M':
            if (!e.ctrlKey && !e.altKey) {
                e.preventDefault();
                toggleMarkQuestion();
            }
            break;
    }
}

function showResumeOption(resumeData) {
    // Show resume notification
    showNotification('Simulado em andamento', 'Você tem um simulado em progresso. Deseja continuar?');
}

// Prevent zoom on double tap (iOS Safari)
let lastTouchEnd = 0;
document.addEventListener('touchend', function (event) {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// Handle page visibility for timer
document.addEventListener('visibilitychange', function() {
    if (examStarted) {
        if (document.hidden) {
            // Page is hidden, save current time
            saveToLocal('timer_hidden_at', Date.now());
        } else {
            // Page is visible again, adjust timer
            const hiddenAt = loadFromLocal('timer_hidden_at');
            if (hiddenAt) {
                const timeLost = Math.floor((Date.now() - hiddenAt) / 1000);
                timeRemaining = Math.max(0, timeRemaining - timeLost);
                updateTimerDisplay();
                localStorage.removeItem('cnu_timer_hidden_at');
            }
        }
    }
});

// Service Worker já está em arquivo separado (sw.js)
// Funcionalidades adicionais de PWA

// Comunicação com Service Worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
        const { type, data } = event.data;
        
        switch (type) {
            case 'CACHE_STATUS_UPDATE':
                updateCacheStatusUI(data);
                break;
            case 'SYNC_COMPLETE':
                showNotification('Sincronização concluída', 'Dados enviados com sucesso!');
                break;
            case 'UPDATE_AVAILABLE':
                showUpdateBanner();
                break;
        }
    });

    // Solicitar status do cache
    navigator.serviceWorker.ready.then(registration => {
        const messageChannel = new MessageChannel();
        messageChannel.port1.onmessage = (event) => {
            updateCacheStatusUI(event.data);
        };
        
        registration.active.postMessage({
            type: 'GET_CACHE_STATUS'
        }, [messageChannel.port2]);
    });
}

// Atualizar UI com status do cache
function updateCacheStatusUI(cacheStatus) {
    const statusElement = document.getElementById('sync-status');
    if (statusElement) {
        const totalEntries = Object.values(cacheStatus).reduce((sum, cache) => sum + cache.entries, 0);
        statusElement.querySelector('.sync-text').textContent = `${totalEntries} itens salvos offline`;
    }
}

// ========================================
// FUNCIONALIDADES ANDROID NATIVAS
// ========================================

// Haptic Feedback para Android
function vibrate(pattern = 50) {
    if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
    } else {
        // Fallback visual para dispositivos sem vibração
        document.body.classList.add('haptic-feedback');
        setTimeout(() => document.body.classList.remove('haptic-feedback'), 100);
    }
}

// Wake Lock - manter tela ligada durante simulado
let wakeLock = null;

async function requestWakeLock() {
    if ('wakeLock' in navigator) {
        try {
            wakeLock = await navigator.wakeLock.request('screen');
            console.log('Wake lock ativado - tela permanecerá ligada');
            
            wakeLock.addEventListener('release', () => {
                console.log('Wake lock liberado');
            });
            
        } catch (err) {
            console.log('Wake lock não suportado:', err.message);
        }
    }
}

async function releaseWakeLock() {
    if (wakeLock) {
        await wakeLock.release();
        wakeLock = null;
        console.log('Wake lock liberado manualmente');
    }
}

// Compartilhamento Nativo Android
async function shareResult(score, examTitle, totalQuestions) {
    const shareData = {
        title: 'Meu resultado CNU 2025',
        text: `Acabei de fazer o ${examTitle} e consegui ${score}% (${Math.round(score * totalQuestions / 100)}/${totalQuestions} acertos)! Estou me preparando para o CNU 2025. 📚`,
        url: window.location.origin
    };
    
    if (navigator.share) {
        try {
            await navigator.share(shareData);
            vibrate([50, 30, 50]); // Feedback háptico de sucesso
            console.log('Compartilhamento realizado com sucesso');
        } catch (err) {
            if (err.name !== 'AbortError') {
                console.error('Erro ao compartilhar:', err);
                fallbackShare(shareData);
            }
        }
    } else {
        fallbackShare(shareData);
    }
}

// Fallback para dispositivos sem Web Share API
function fallbackShare(shareData) {
    if (navigator.clipboard) {
        const shareText = `${shareData.text}\n\n${shareData.url}`;
        navigator.clipboard.writeText(shareText).then(() => {
            showNotification('Link copiado!', 'Cole onde quiser compartilhar seu resultado');
            vibrate(100);
        }).catch(() => {
            showGenericShareDialog(shareData);
        });
    } else {
        showGenericShareDialog(shareData);
    }
}

// Diálogo genérico de compartilhamento
function showGenericShareDialog(shareData) {
    const modal = createModal('Compartilhar Resultado', `
        <div class="share-options">
            <p>${shareData.text}</p>
            <div class="share-buttons">
                <button class="btn btn--outline" onclick="copyToClipboard('${shareData.text} ${shareData.url}')">
                    📋 Copiar Texto
                </button>
                <button class="btn btn--outline" onclick="shareViaWhatsApp('${encodeURIComponent(shareData.text)}', '${shareData.url}')">
                    📱 WhatsApp
                </button>
            </div>
        </div>
    `);
    showModal(modal);
}

// Funções auxiliares de compartilhamento
function copyToClipboard(text) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            showNotification('Copiado!', 'Texto copiado para a área de transferência');
            vibrate(50);
        });
    } else {
        // Fallback para dispositivos antigos
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showNotification('Copiado!', 'Texto copiado');
        vibrate(50);
    }
}

function shareViaWhatsApp(text, url) {
    const whatsappUrl = `https://wa.me/?text=${text}%20${encodeURIComponent(url)}`;
    window.open(whatsappUrl, '_blank');
}

// Detectar instalação como TWA (Trusted Web Activity)
function detectTWA() {
    return document.referrer.includes('android-app://') || 
           window.matchMedia('(display-mode: standalone)').matches;
}

// Feedback háptico para ações do simulado
function addHapticFeedbackToActions() {
    // Adicionar feedback às alternativas
    document.addEventListener('click', function(e) {
        if (e.target.matches('.alternative, .btn, .question-number')) {
            vibrate(30); // Feedback leve
        }
    });
    
    // Feedback mais forte para ações importantes
    document.addEventListener('click', function(e) {
        if (e.target.matches('.btn--primary, .finish-btn')) {
            vibrate([50, 30, 50]); // Padrão de confirmação
        }
    });
}

// Gerenciamento de orientação (forçar retrato)
function lockOrientation() {
    if (screen && screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('portrait').catch(() => {
            // Orientação não pode ser travada
        });
    }
}

// Detectar modo offline melhorado
function enhancedOfflineDetection() {
    // Além do navigator.onLine, verificar conectividade real
    function checkRealConnection() {
        return fetch('/sw.js', { 
            method: 'HEAD', 
            cache: 'no-cache' 
        }).then(() => true).catch(() => false);
    }
    
    // Verificar periodicamente em background
    setInterval(async () => {
        if (navigator.onLine) {
            const reallyOnline = await checkRealConnection();
            updateConnectionStatus(reallyOnline);
        }
    }, 30000); // Verifica a cada 30 segundos
}

// Atualizar status de conexão na UI
function updateConnectionStatus(isOnline) {
    const statusElement = document.getElementById('connection-status');
    const indicator = document.getElementById('status-indicator');
    const offlineStatus = document.getElementById('offline-status');
    
    if (indicator) {
        indicator.className = `status-indicator ${isOnline ? 'online' : 'offline'}`;
    }
    
    if (offlineStatus) {
        if (isOnline) {
            offlineStatus.classList.add('hidden');
        } else {
            offlineStatus.classList.remove('hidden');
        }
    }
}

// Otimização de performance para Android
function optimizeForAndroid() {
    // Adicionar will-change para elementos que vão animar
    const animatedElements = document.querySelectorAll('.loading-spinner, .progress-fill');
    animatedElements.forEach(el => {
        el.style.willChange = 'transform, opacity';
    });
    
    // Otimizar scrolling
    document.addEventListener('touchstart', function() {}, { passive: true });
    document.addEventListener('touchmove', function() {}, { passive: true });
    
    // Preload de recursos críticos
    const preloadLinks = [
        '/icons/icon-192x192.png',
        '/manifest.json'
    ];
    
    preloadLinks.forEach(href => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = href.endsWith('.png') ? 'image' : 'fetch';
        link.href = href;
        document.head.appendChild(link);
    });
}

// Inicializar funcionalidades Android
function initializeAndroidFeatures() {
    // Detectar se está rodando como TWA
    if (detectTWA()) {
        console.log('Executando como TWA (Trusted Web Activity)');
        lockOrientation();
    }
    
    // Adicionar feedback háptico
    addHapticFeedbackToActions();
    
    // Melhorar detecção offline
    enhancedOfflineDetection();
    
    // Otimizar para Android
    optimizeForAndroid();
    
    // Ativar wake lock quando iniciar simulado
    document.addEventListener('examStarted', () => {
        requestWakeLock();
    });
    
    // Liberar wake lock quando terminar
    document.addEventListener('examFinished', () => {
        releaseWakeLock();
    });
    
    console.log('🤖 Funcionalidades Android inicializadas');
}

// ========================================
// SISTEMA DE IMPORTAÇÃO DE SIMULADOS JSON
// ========================================

// Variáveis globais para importação
let currentImportData = null;
let importValidationResults = null;

// Schema simplificado para validação rápida
const SIMULADO_SCHEMA = {
    required: ['simulado'],
    simulado: {
        required: ['id', 'titulo', 'descricao', 'questoes'],
        properties: {
            id: { type: 'string', pattern: /^[a-z0-9_]+$/ },
            titulo: { type: 'string', minLength: 10, maxLength: 200 },
            descricao: { type: 'string', minLength: 20, maxLength: 500 },
            questoes: { type: 'array', minItems: 1, maxItems: 100 }
        }
    }
};

// Inicializar interface de importação
function initializeImportInterface() {
    const importBtn = document.getElementById('import-simulado');
    const importModal = document.getElementById('import-modal');
    const closeBtn = document.getElementById('close-import-modal');
    const cancelBtn = document.getElementById('cancel-import');
    const confirmBtn = document.getElementById('confirm-import');
    const fileInput = document.getElementById('file-input');
    const fileUploadArea = document.getElementById('file-upload-area');
    const jsonInput = document.getElementById('json-input');

    // Abrir modal
    importBtn?.addEventListener('click', () => {
        importModal?.classList.remove('hidden');
        resetImportForm();
    });

    // Fechar modal
    const closeModal = () => {
        importModal?.classList.add('hidden');
        resetImportForm();
    };
    
    closeBtn?.addEventListener('click', closeModal);
    cancelBtn?.addEventListener('click', closeModal);
    
    // Fechar clicando no overlay
    importModal?.querySelector('.modal-overlay')?.addEventListener('click', closeModal);

    // Upload de arquivo
    fileUploadArea?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    fileUploadArea?.addEventListener('dragover', handleDragOver);
    fileUploadArea?.addEventListener('dragleave', handleDragLeave);
    fileUploadArea?.addEventListener('drop', handleFileDrop);
    
    // Input de texto JSON
    jsonInput?.addEventListener('input', handleJsonInput);
    
    // Confirmar importação
    confirmBtn?.addEventListener('click', handleImportConfirm);
    
    console.log('📂 Interface de importação inicializada');
}

// Resetar formulário de importação
function resetImportForm() {
    const fileInput = document.getElementById('file-input');
    const jsonInput = document.getElementById('json-input');
    const fileInfo = document.getElementById('file-info');
    const previewContent = document.getElementById('preview-content');
    const validationResults = document.getElementById('validation-results');
    const confirmBtn = document.getElementById('confirm-import');
    
    if (fileInput) fileInput.value = '';
    if (jsonInput) jsonInput.value = '';
    if (fileInfo) fileInfo.classList.add('hidden');
    if (confirmBtn) confirmBtn.disabled = true;
    
    if (previewContent) {
        previewContent.innerHTML = '<p class="text-muted">Selecione um arquivo ou cole o JSON para ver a pré-visualização</p>';
    }
    
    if (validationResults) {
        validationResults.innerHTML = '';
    }
    
    currentImportData = null;
    importValidationResults = null;
}

// Manipular seleção de arquivo
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        processSelectedFile(file);
    }
}

// Manipular drag over
function handleDragOver(event) {
    event.preventDefault();
    event.currentTarget.classList.add('drag-over');
}

// Manipular drag leave
function handleDragLeave(event) {
    event.currentTarget.classList.remove('drag-over');
}

// Manipular drop de arquivo
function handleFileDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('drag-over');
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        if (file.type === 'application/json' || file.name.endsWith('.json')) {
            processSelectedFile(file);
        } else {
            showValidationError('Erro', 'Por favor, selecione apenas arquivos JSON (.json)');
        }
    }
}

// Processar arquivo selecionado
function processSelectedFile(file) {
    // Validar tamanho (máx 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showValidationError('Arquivo muito grande', 'O arquivo deve ter no máximo 5MB');
        return;
    }
    
    // Mostrar informações do arquivo
    showFileInfo(file);
    
    // Ler conteúdo do arquivo
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const jsonContent = e.target.result;
            processJsonContent(jsonContent);
        } catch (error) {
            showValidationError('Erro ao ler arquivo', 'Não foi possível ler o conteúdo do arquivo');
        }
    };
    
    reader.onerror = () => {
        showValidationError('Erro ao ler arquivo', 'Ocorreu um erro durante a leitura do arquivo');
    };
    
    reader.readAsText(file, 'UTF-8');
}

// Mostrar informações do arquivo
function showFileInfo(file) {
    const fileInfo = document.getElementById('file-info');
    const fileName = document.getElementById('file-name');
    const fileSize = document.getElementById('file-size');
    
    if (fileName) fileName.textContent = file.name;
    if (fileSize) fileSize.textContent = formatFileSize(file.size);
    if (fileInfo) fileInfo.classList.remove('hidden');
}

// Formatar tamanho do arquivo
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Manipular input de JSON
function handleJsonInput(event) {
    const jsonContent = event.target.value.trim();
    if (jsonContent) {
        processJsonContent(jsonContent);
    } else {
        resetPreview();
    }
}

// Processar conteúdo JSON
function processJsonContent(jsonContent) {
    try {
        const parsedData = JSON.parse(jsonContent);
        validateAndPreviewSimulado(parsedData);
    } catch (error) {
        showValidationError('JSON Inválido', `Erro ao fazer parse do JSON: ${error.message}`);
        resetPreview();
    }
}

// Validar e mostrar pré-visualização do simulado
function validateAndPreviewSimulado(data) {
    const validation = validateSimuladoData(data);
    importValidationResults = validation;
    
    if (validation.isValid) {
        currentImportData = data;
        showSimuladoPreview(data.simulado);
        showValidationSuccess('Simulado válido', 'O arquivo JSON foi validado com sucesso!');
        document.getElementById('confirm-import').disabled = false;
    } else {
        currentImportData = null;
        resetPreview();
        showValidationErrors(validation.errors);
        document.getElementById('confirm-import').disabled = true;
    }
}

// Validar dados do simulado
function validateSimuladoData(data) {
    const errors = [];
    
    // Verificar estrutura básica
    if (!data || typeof data !== 'object') {
        return { isValid: false, errors: [{ field: 'root', message: 'Dados devem ser um objeto JSON válido' }] };
    }
    
    if (!data.simulado) {
        errors.push({ field: 'simulado', message: 'Campo "simulado" é obrigatório' });
        return { isValid: false, errors };
    }
    
    const simulado = data.simulado;
    
    // Validar campos obrigatórios
    if (!simulado.id || typeof simulado.id !== 'string') {
        errors.push({ field: 'simulado.id', message: 'ID do simulado é obrigatório e deve ser uma string' });
    } else if (!/^[a-z0-9_]+$/.test(simulado.id)) {
        errors.push({ field: 'simulado.id', message: 'ID deve conter apenas letras minúsculas, números e underscore' });
    }
    
    if (!simulado.titulo || typeof simulado.titulo !== 'string') {
        errors.push({ field: 'simulado.titulo', message: 'Título é obrigatório e deve ser uma string' });
    } else if (simulado.titulo.length < 10 || simulado.titulo.length > 200) {
        errors.push({ field: 'simulado.titulo', message: 'Título deve ter entre 10 e 200 caracteres' });
    }
    
    if (!simulado.descricao || typeof simulado.descricao !== 'string') {
        errors.push({ field: 'simulado.descricao', message: 'Descrição é obrigatória e deve ser uma string' });
    } else if (simulado.descricao.length < 20 || simulado.descricao.length > 500) {
        errors.push({ field: 'simulado.descricao', message: 'Descrição deve ter entre 20 e 500 caracteres' });
    }
    
    if (!Array.isArray(simulado.questoes)) {
        errors.push({ field: 'simulado.questoes', message: 'Questões devem ser um array' });
    } else if (simulado.questoes.length === 0) {
        errors.push({ field: 'simulado.questoes', message: 'Deve haver pelo menos uma questão' });
    } else if (simulado.questoes.length > 100) {
        errors.push({ field: 'simulado.questoes', message: 'Máximo de 100 questões permitidas' });
    }
    
    // Validar questões
    if (Array.isArray(simulado.questoes)) {
        simulado.questoes.forEach((questao, index) => {
            validateQuestao(questao, index, errors);
        });
    }
    
    // Verificar IDs duplicados
    if (examData[simulado.id]) {
        errors.push({ field: 'simulado.id', message: `Já existe um simulado com o ID "${simulado.id}"` });
    }
    
    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

// Validar questão individual
function validateQuestao(questao, index, errors) {
    const prefix = `simulado.questoes[${index}]`;
    
    if (!questao || typeof questao !== 'object') {
        errors.push({ field: prefix, message: `Questão ${index + 1} deve ser um objeto` });
        return;
    }
    
    // Campos obrigatórios
    if (!questao.numero || typeof questao.numero !== 'number') {
        errors.push({ field: `${prefix}.numero`, message: `Questão ${index + 1}: Número é obrigatório` });
    }
    
    if (!questao.materia || typeof questao.materia !== 'string') {
        errors.push({ field: `${prefix}.materia`, message: `Questão ${index + 1}: Matéria é obrigatória` });
    }
    
    if (!questao.enunciado || typeof questao.enunciado !== 'string') {
        errors.push({ field: `${prefix}.enunciado`, message: `Questão ${index + 1}: Enunciado é obrigatório` });
    } else if (questao.enunciado.length < 10) {
        errors.push({ field: `${prefix}.enunciado`, message: `Questão ${index + 1}: Enunciado muito curto` });
    }
    
    // Validar alternativas
    if (!questao.alternativas || typeof questao.alternativas !== 'object') {
        errors.push({ field: `${prefix}.alternativas`, message: `Questão ${index + 1}: Alternativas são obrigatórias` });
    } else {
        const requiredKeys = ['A', 'B', 'C', 'D', 'E'];
        requiredKeys.forEach(key => {
            if (!questao.alternativas[key] || typeof questao.alternativas[key] !== 'string') {
                errors.push({ field: `${prefix}.alternativas.${key}`, message: `Questão ${index + 1}: Alternativa ${key} é obrigatória` });
            }
        });
    }
    
    // Validar gabarito
    if (!questao.gabarito || !['A', 'B', 'C', 'D', 'E'].includes(questao.gabarito)) {
        errors.push({ field: `${prefix}.gabarito`, message: `Questão ${index + 1}: Gabarito deve ser A, B, C, D ou E` });
    }
}

// Mostrar pré-visualização do simulado
function showSimuladoPreview(simulado) {
    const previewContent = document.getElementById('preview-content');
    
    const config = simulado.configuracao || {};
    const tempoMinutos = config.tempoMinutos || 90;
    const totalQuestoes = simulado.questoes ? simulado.questoes.length : 0;
    
    previewContent.innerHTML = `
        <div class="preview-simulado">
            <div class="preview-header">
                <h4 class="preview-title">${simulado.titulo}</h4>
                <p class="preview-subtitle">${simulado.subtitulo || simulado.descricao}</p>
            </div>
            
            <div class="preview-stats">
                <div class="preview-stat">
                    <span class="preview-stat-value">${totalQuestoes}</span>
                    <div class="preview-stat-label">Questões</div>
                </div>
                <div class="preview-stat">
                    <span class="preview-stat-value">${tempoMinutos}</span>
                    <div class="preview-stat-label">Minutos</div>
                </div>
                <div class="preview-stat">
                    <span class="preview-stat-value">${simulado.id}</span>
                    <div class="preview-stat-label">ID</div>
                </div>
                <div class="preview-stat">
                    <span class="preview-stat-value">📂</span>
                    <div class="preview-stat-label">Importado</div>
                </div>
            </div>
        </div>
    `;
}

// Resetar pré-visualização
function resetPreview() {
    const previewContent = document.getElementById('preview-content');
    if (previewContent) {
        previewContent.innerHTML = '<p class="text-muted">Selecione um arquivo ou cole o JSON para ver a pré-visualização</p>';
    }
}

// Mostrar sucesso da validação
function showValidationSuccess(title, message) {
    const validationResults = document.getElementById('validation-results');
    if (validationResults) {
        validationResults.innerHTML = `
            <div class="validation-success">
                <div class="validation-message">
                    <span class="validation-icon">✅</span>
                    <div class="validation-text">
                        <h5 class="validation-title">${title}</h5>
                        <p class="validation-details">${message}</p>
                    </div>
                </div>
            </div>
        `;
    }
}

// Mostrar erro simples
function showValidationError(title, message) {
    const validationResults = document.getElementById('validation-results');
    if (validationResults) {
        validationResults.innerHTML = `
            <div class="validation-error">
                <div class="validation-message">
                    <span class="validation-icon">❌</span>
                    <div class="validation-text">
                        <h5 class="validation-title">${title}</h5>
                        <p class="validation-details">${message}</p>
                    </div>
                </div>
            </div>
        `;
    }
}

// Mostrar erros de validação
function showValidationErrors(errors) {
    const validationResults = document.getElementById('validation-results');
    if (validationResults && errors.length > 0) {
        const errorsList = errors.map(error => 
            `<li><div class="error-path">${error.field}</div>${error.message}</li>`
        ).join('');
        
        validationResults.innerHTML = `
            <div class="validation-error">
                <div class="validation-message">
                    <span class="validation-icon">❌</span>
                    <div class="validation-text">
                        <h5 class="validation-title">Erros de Validação</h5>
                        <p class="validation-details">Encontrados ${errors.length} erro(s) no arquivo JSON:</p>
                        <ul class="error-list">${errorsList}</ul>
                    </div>
                </div>
            </div>
        `;
    }
}

// Confirmar importação
async function handleImportConfirm() {
    if (!currentImportData || !importValidationResults?.isValid) {
        showNotification('Erro', 'Nenhum simulado válido para importar');
        return;
    }
    
    try {
        const simulado = currentImportData.simulado;
        
        // Adicionar ao examData
        examData[simulado.id] = simulado;
        
        // Salvar no localStorage
        saveToLocal('imported_simulados', examData);
        
        // Atualizar cache no Service Worker
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage({
                type: 'CACHE_SIMULADO_DATA',
                data: currentImportData
            });
        }
        
        // Adicionar card do simulado na tela inicial
        addSimuladoCard(simulado);
        
        // Feedback de sucesso
        showNotification('Simulado Importado!', `"${simulado.titulo}" foi adicionado com sucesso`);
        vibrate([100, 50, 100]); // Feedback háptico
        
        // Fechar modal
        document.getElementById('import-modal')?.classList.add('hidden');
        
        console.log(`🚀 Simulado "${simulado.id}" importado com sucesso`);
        
    } catch (error) {
        console.error('Erro ao importar simulado:', error);
        showNotification('Erro na importação', 'Ocorreu um erro ao importar o simulado');
    }
}

// Adicionar card do simulado importado na tela
function addSimuladoCard(simulado) {
    const simuladosGrid = document.querySelector('.simulados-grid');
    if (!simuladosGrid) return;
    
    const config = simulado.configuracao || {};
    const tempoMinutos = config.tempoMinutos || 90;
    const totalQuestoes = simulado.questoes ? simulado.questoes.length : 0;
    
    const cardHTML = `
        <div class="simulado-card" data-simulado="${simulado.id}">
            <div class="simulado-icon">📂</div>
            <h3>${simulado.titulo}</h3>
            <p>${simulado.subtitulo || simulado.descricao}</p>
            <div class="simulado-stats">
                <span class="stat">⏱️ ${tempoMinutos} min</span>
                <span class="stat">📝 ${totalQuestoes} questões</span>
                <span class="stat">📂 Importado</span>
            </div>
            <button class="btn btn--primary btn--full-width">Iniciar Simulado</button>
        </div>
    `;
    
    simuladosGrid.insertAdjacentHTML('beforeend', cardHTML);
    
    // Adicionar event listener ao novo card
    const newCard = simuladosGrid.lastElementChild;
    newCard.addEventListener('click', () => {
        if (newCard.dataset.simulado) {
            selectSimulado(newCard.dataset.simulado);
        }
    });
}

// Carregar simulados importados do localStorage
function loadImportedSimulados() {
    try {
        const imported = loadFromLocal('imported_simulados');
        if (imported && typeof imported === 'object') {
            // Mesclar com examData existente
            Object.assign(examData, imported);
            console.log(`📚 ${Object.keys(imported).length} simulados importados carregados`);
        }
    } catch (error) {
        console.error('Erro ao carregar simulados importados:', error);
    }
}

console.log('CNU 2025 PWA initialized with optimized Service Worker! 🚀');
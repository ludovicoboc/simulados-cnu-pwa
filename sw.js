// CNU 2025 - Service Worker Otimizado
// Versão 2.0.0 - Estratégias de cache avançadas para PWA/Android

const CACHE_VERSION = 'v2.0.0';
const CACHE_NAMES = {
    STATIC: `cnu-static-${CACHE_VERSION}`,
    DYNAMIC: `cnu-dynamic-${CACHE_VERSION}`,
    SIMULADOS: `cnu-simulados-${CACHE_VERSION}`,
    RUNTIME: `cnu-runtime-${CACHE_VERSION}`
};

// Recursos estáticos críticos (Cache-First)
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/app.js',
    '/style.css',
    '/manifest.json'
];

// Recursos dinâmicos (Network-First com fallback)
const DYNAMIC_PATTERNS = [
    /\/api\//,
    /\/data\//,
    /\.json$/
];

// URLs que devem usar Network-First
const NETWORK_FIRST_PATTERNS = [
    /\/manifest\.json$/,
    /\/api\/sync/
];

// Configurações de cache
const CACHE_CONFIG = {
    maxEntries: {
        static: 50,
        dynamic: 100,
        runtime: 200
    },
    maxAge: {
        static: 30 * 24 * 60 * 60 * 1000,  // 30 dias
        dynamic: 7 * 24 * 60 * 60 * 1000,   // 7 dias
        runtime: 24 * 60 * 60 * 1000        // 1 dia
    }
};

// === INSTALL EVENT ===
self.addEventListener('install', (event) => {
    console.log('[SW] Installing Service Worker v' + CACHE_VERSION);
    
    event.waitUntil(
        Promise.all([
            // Cache recursos estáticos críticos
            caches.open(CACHE_NAMES.STATIC)
                .then(cache => {
                    console.log('[SW] Caching static assets');
                    return cache.addAll(STATIC_ASSETS);
                }),
            
            // Pre-cache dados dos simulados
            cacheSimuladosData(),
            
            // Configurar background sync
            self.skipWaiting()
        ])
    );
});

// === ACTIVATE EVENT ===
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating Service Worker v' + CACHE_VERSION);
    
    event.waitUntil(
        Promise.all([
            // Limpar caches antigos
            cleanupOldCaches(),
            
            // Limitar tamanho dos caches
            limitCacheSize(),
            
            // Tomar controle de todas as abas
            self.clients.claim()
        ])
    );
});

// === FETCH EVENT ===
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Ignorar requests não-HTTP
    if (!request.url.startsWith('http')) return;
    
    // Aplicar estratégia apropriada baseada no tipo de recurso
    if (STATIC_ASSETS.some(asset => url.pathname.endsWith(asset))) {
        // Cache-First para recursos estáticos
        event.respondWith(cacheFirstStrategy(request));
    } else if (NETWORK_FIRST_PATTERNS.some(pattern => pattern.test(url.pathname))) {
        // Network-First para recursos dinâmicos críticos
        event.respondWith(networkFirstStrategy(request));
    } else if (DYNAMIC_PATTERNS.some(pattern => pattern.test(url.pathname))) {
        // Stale-While-Revalidate para dados
        event.respondWith(staleWhileRevalidateStrategy(request));
    } else if (request.mode === 'navigate') {
        // Navigation requests
        event.respondWith(navigationStrategy(request));
    } else {
        // Runtime cache para outros recursos
        event.respondWith(runtimeCacheStrategy(request));
    }
});

// === BACKGROUND SYNC ===
self.addEventListener('sync', (event) => {
    console.log('[SW] Background sync triggered:', event.tag);
    
    switch (event.tag) {
        case 'sync-simulado-results':
            event.waitUntil(syncSimuladoResults());
            break;
        case 'sync-user-progress':
            event.waitUntil(syncUserProgress());
            break;
        case 'cleanup-old-data':
            event.waitUntil(cleanupOldData());
            break;
    }
});

// === PUSH NOTIFICATIONS ===
self.addEventListener('push', (event) => {
    console.log('[SW] Push notification received');
    
    const options = {
        body: event.data ? event.data.text() : 'Hora de estudar para o CNU 2025! 📚',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/badge-72x72.png',
        vibrate: [200, 100, 200],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 'cnu-notification'
        },
        actions: [
            {
                action: 'start-simulado',
                title: 'Fazer Simulado',
                icon: '/icons/action-start.png'
            },
            {
                action: 'view-progress',
                title: 'Ver Progresso',
                icon: '/icons/action-progress.png'
            },
            {
                action: 'dismiss',
                title: 'Dispensar',
                icon: '/icons/action-close.png'
            }
        ],
        requireInteraction: true,
        tag: 'cnu-daily-reminder'
    };
    
    event.waitUntil(
        self.registration.showNotification('CNU 2025 - Simulados', options)
    );
});

// === NOTIFICATION CLICK ===
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    let targetUrl = '/';
    
    switch (event.action) {
        case 'start-simulado':
            targetUrl = '/?action=start-simulado';
            break;
        case 'view-progress':
            targetUrl = '/?action=view-progress';
            break;
        case 'dismiss':
            return; // Apenas fecha a notificação
    }
    
    event.waitUntil(
        clients.openWindow(targetUrl)
    );
});

// === MESSAGE HANDLER ===
self.addEventListener('message', (event) => {
    const { type, data } = event.data;
    
    switch (type) {
        case 'SKIP_WAITING':
            self.skipWaiting();
            break;
        case 'CACHE_SIMULADO_DATA':
            event.waitUntil(cacheSimuladoData(data));
            break;
        case 'CLEAR_CACHE':
            event.waitUntil(clearAllCaches());
            break;
        case 'GET_CACHE_STATUS':
            event.waitUntil(getCacheStatus().then(status => {
                event.ports[0].postMessage(status);
            }));
            break;
    }
});

// === ESTRATÉGIAS DE CACHE ===

// Cache-First: Verifica cache primeiro, busca na rede se não encontrar
async function cacheFirstStrategy(request) {
    try {
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            // Atualizar em background se necessário
            updateCacheInBackground(request);
            return cachedResponse;
        }
        
        // Não encontrado no cache, buscar na rede
        const networkResponse = await fetch(request);
        
        if (networkResponse.status === 200) {
            const cache = await caches.open(CACHE_NAMES.STATIC);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.error('[SW] Cache-First strategy failed:', error);
        return caches.match('/index.html'); // Fallback
    }
}

// Network-First: Tenta rede primeiro, fallback para cache
async function networkFirstStrategy(request) {
    try {
        const networkResponse = await fetch(request);
        
        if (networkResponse.status === 200) {
            const cache = await caches.open(CACHE_NAMES.DYNAMIC);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.log('[SW] Network failed, trying cache:', error.message);
        return caches.match(request);
    }
}

// Stale-While-Revalidate: Retorna do cache e atualiza em background
async function staleWhileRevalidateStrategy(request) {
    const cachedResponse = await caches.match(request);
    
    const fetchPromise = fetch(request).then(networkResponse => {
        if (networkResponse.status === 200) {
            const cache = caches.open(CACHE_NAMES.DYNAMIC);
            cache.then(c => c.put(request, networkResponse.clone()));
        }
        return networkResponse;
    });
    
    return cachedResponse || fetchPromise;
}

// Navigation Strategy: Para navegação de páginas
async function navigationStrategy(request) {
    try {
        const networkResponse = await fetch(request);
        return networkResponse;
    } catch (error) {
        return caches.match('/index.html');
    }
}

// Runtime Cache: Para recursos diversos
async function runtimeCacheStrategy(request) {
    const cache = await caches.open(CACHE_NAMES.RUNTIME);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) return cachedResponse;
    
    try {
        const networkResponse = await fetch(request);
        if (networkResponse.status === 200) {
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (error) {
        return new Response('Offline', { status: 503 });
    }
}

// === FUNÇÕES AUXILIARES ===

// Cache dados dos simulados
async function cacheSimuladosData() {
    try {
        const cache = await caches.open(CACHE_NAMES.SIMULADOS);
        
        // Dados fictícios dos simulados para cache offline
        const simuladosData = {
            version: CACHE_VERSION,
            timestamp: Date.now(),
            simulados: ['saude_v1', 'regulacao_v1', 'regulacao_v2', 'regulacao_v3', 'regulacao_v4', 'regulacao_v5']
        };
        
        const response = new Response(JSON.stringify(simuladosData), {
            headers: { 'Content-Type': 'application/json' }
        });
        
        await cache.put('/data/simulados.json', response);
        console.log('[SW] Simulados data cached successfully');
    } catch (error) {
        console.error('[SW] Failed to cache simulados data:', error);
    }
}

// Limpeza de caches antigos
async function cleanupOldCaches() {
    const cacheNames = await caches.keys();
    const currentCaches = Object.values(CACHE_NAMES);
    
    const deletePromises = cacheNames
        .filter(cacheName => !currentCaches.includes(cacheName))
        .map(cacheName => {
            console.log('[SW] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
        });
    
    return Promise.all(deletePromises);
}

// Limitar tamanho dos caches
async function limitCacheSize() {
    for (const [cacheType, cacheName] of Object.entries(CACHE_NAMES)) {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        const maxEntries = CACHE_CONFIG.maxEntries[cacheType.toLowerCase()] || 100;
        
        if (requests.length > maxEntries) {
            const excessRequests = requests.slice(maxEntries);
            await Promise.all(excessRequests.map(req => cache.delete(req)));
            console.log(`[SW] Limited ${cacheName} to ${maxEntries} entries`);
        }
    }
}

// Atualizar cache em background
function updateCacheInBackground(request) {
    fetch(request).then(response => {
        if (response.status === 200) {
            caches.open(CACHE_NAMES.STATIC).then(cache => {
                cache.put(request, response);
            });
        }
    }).catch(() => {
        // Ignorar erros de rede em background updates
    });
}

// Sincronizar resultados dos simulados
async function syncSimuladoResults() {
    try {
        // Implementar lógica de sincronização quando online
        console.log('[SW] Syncing simulado results...');
        // Esta função seria implementada conforme a API backend
        return Promise.resolve();
    } catch (error) {
        console.error('[SW] Failed to sync results:', error);
        throw error;
    }
}

// Sincronizar progresso do usuário
async function syncUserProgress() {
    try {
        console.log('[SW] Syncing user progress...');
        // Implementar sincronização de progresso
        return Promise.resolve();
    } catch (error) {
        console.error('[SW] Failed to sync progress:', error);
        throw error;
    }
}

// Limpeza de dados antigos
async function cleanupOldData() {
    const maxAge = Date.now() - CACHE_CONFIG.maxAge.dynamic;
    
    for (const cacheName of Object.values(CACHE_NAMES)) {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        
        for (const request of requests) {
            const response = await cache.match(request);
            const dateHeader = response.headers.get('date');
            
            if (dateHeader && new Date(dateHeader).getTime() < maxAge) {
                await cache.delete(request);
            }
        }
    }
    
    console.log('[SW] Old data cleanup completed');
}

// Status dos caches
async function getCacheStatus() {
    const status = {};
    
    for (const [type, name] of Object.entries(CACHE_NAMES)) {
        const cache = await caches.open(name);
        const keys = await cache.keys();
        status[type.toLowerCase()] = {
            name,
            entries: keys.length,
            size: await getCacheSize(cache)
        };
    }
    
    return status;
}

// Calcular tamanho do cache (aproximado)
async function getCacheSize(cache) {
    const keys = await cache.keys();
    let totalSize = 0;
    
    for (const key of keys) {
        const response = await cache.match(key);
        const blob = await response.blob();
        totalSize += blob.size;
    }
    
    return totalSize;
}

// Limpar todos os caches
async function clearAllCaches() {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(name => caches.delete(name)));
    console.log('[SW] All caches cleared');
}

console.log('[SW] Service Worker v' + CACHE_VERSION + ' loaded successfully! 🚀');
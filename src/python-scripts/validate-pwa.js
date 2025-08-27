#!/usr/bin/env node

/**
 * Script de Validação PWA - CNU 2025
 * Valida todas as funcionalidades antes da distribuição
 */

const fs = require('fs');
const path = require('path');

// Cores para console
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

// Resultados dos testes
let results = {
    passed: 0,
    failed: 0,
    warnings: 0,
    tests: []
};

// Função para logging colorido
function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function success(message) {
    log(`✅ ${message}`, 'green');
    results.passed++;
    results.tests.push({ type: 'pass', message });
}

function fail(message) {
    log(`❌ ${message}`, 'red');
    results.failed++;
    results.tests.push({ type: 'fail', message });
}

function warn(message) {
    log(`⚠️  ${message}`, 'yellow');
    results.warnings++;
    results.tests.push({ type: 'warn', message });
}

function info(message) {
    log(`ℹ️  ${message}`, 'blue');
}

// Verificar se arquivo existe
function fileExists(filePath) {
    return fs.existsSync(path.join(__dirname, filePath));
}

// Ler arquivo JSON
function readJSON(filePath) {
    try {
        const content = fs.readFileSync(path.join(__dirname, filePath), 'utf8');
        return JSON.parse(content);
    } catch (error) {
        return null;
    }
}

// Ler arquivo de texto
function readFile(filePath) {
    try {
        return fs.readFileSync(path.join(__dirname, filePath), 'utf8');
    } catch (error) {
        return null;
    }
}

// Validar estrutura de arquivos
function validateFileStructure() {
    log('\n📁 Validando estrutura de arquivos...', 'cyan');
    
    const requiredFiles = [
        'index.html',
        'app.js', 
        'style.css',
        'sw.js',
        'manifest.json',
        'favicon.ico',
        'package.json',
        'vercel.json'
    ];
    
    const requiredDirs = [
        'icons',
        'exemplos'
    ];
    
    // Verificar arquivos obrigatórios
    requiredFiles.forEach(file => {
        if (fileExists(file)) {
            success(`Arquivo ${file} encontrado`);
        } else {
            fail(`Arquivo obrigatório ${file} não encontrado`);
        }
    });
    
    // Verificar diretórios
    requiredDirs.forEach(dir => {
        if (fileExists(dir)) {
            success(`Diretório ${dir} encontrado`);
        } else {
            fail(`Diretório obrigatório ${dir} não encontrado`);
        }
    });
}

// Validar manifest.json
function validateManifest() {
    log('\n📋 Validando manifest.json...', 'cyan');
    
    const manifest = readJSON('manifest.json');
    if (!manifest) {
        fail('Não foi possível ler manifest.json');
        return;
    }
    
    // Campos obrigatórios
    const requiredFields = ['name', 'short_name', 'start_url', 'display', 'icons'];
    requiredFields.forEach(field => {
        if (manifest[field]) {
            success(`Campo ${field} presente no manifest`);
        } else {
            fail(`Campo obrigatório ${field} ausente no manifest`);
        }
    });
    
    // Validar ícones
    if (manifest.icons && Array.isArray(manifest.icons)) {
        const requiredSizes = ['192x192', '512x512'];
        requiredSizes.forEach(size => {
            const hasSize = manifest.icons.some(icon => icon.sizes === size);
            if (hasSize) {
                success(`Ícone ${size} presente no manifest`);
            } else {
                fail(`Ícone ${size} ausente no manifest`);
            }
        });
    }
    
    // Validar configurações Android
    if (manifest.orientation === 'portrait-primary' || manifest.orientation === 'portrait') {
        success('Orientação portrait configurada');
    } else {
        warn('Orientação portrait não configurada');
    }
    
    if (manifest.theme_color) {
        success('Theme color configurado');
    } else {
        warn('Theme color não configurado');
    }
}

// Validar Service Worker
function validateServiceWorker() {
    log('\n⚙️ Validando Service Worker...', 'cyan');
    
    const swContent = readFile('sw.js');
    if (!swContent) {
        fail('Não foi possível ler sw.js');
        return;
    }
    
    // Verificar eventos obrigatórios
    const requiredEvents = ['install', 'activate', 'fetch'];
    requiredEvents.forEach(event => {
        if (swContent.includes(`addEventListener('${event}'`)) {
            success(`Evento ${event} implementado no Service Worker`);
        } else {
            fail(`Evento ${event} não encontrado no Service Worker`);
        }
    });
    
    // Verificar estratégias de cache
    if (swContent.includes('caches.open')) {
        success('Cache API utilizada');
    } else {
        fail('Cache API não encontrada no Service Worker');
    }
    
    // Verificar versionamento
    if (swContent.includes('CACHE_VERSION') || swContent.includes('v2.0.0')) {
        success('Versionamento de cache implementado');
    } else {
        warn('Versionamento de cache não encontrado');
    }
}

// Validar ícones
function validateIcons() {
    log('\n🎨 Validando ícones...', 'cyan');
    
    const requiredIcons = [
        'icons/icon-72x72.png',
        'icons/icon-96x96.png',
        'icons/icon-128x128.png',
        'icons/icon-144x144.png',
        'icons/icon-152x152.png',
        'icons/icon-192x192.png',
        'icons/icon-384x384.png',
        'icons/icon-512x512.png'
    ];
    
    requiredIcons.forEach(icon => {
        if (fileExists(icon)) {
            success(`Ícone ${icon} encontrado`);
        } else {
            fail(`Ícone obrigatório ${icon} não encontrado`);
        }
    });
    
    // Verificar ícones maskable
    const maskableIcons = [
        'icons/maskable-icon-192x192.png',
        'icons/maskable-icon-512x512.png'
    ];
    
    maskableIcons.forEach(icon => {
        if (fileExists(icon)) {
            success(`Ícone maskable ${icon} encontrado`);
        } else {
            warn(`Ícone maskable ${icon} não encontrado`);
        }
    });
}

// Validar configurações de deploy
function validateDeployConfig() {
    log('\n🚀 Validando configurações de deploy...', 'cyan');
    
    // Verificar vercel.json
    const vercelConfig = readJSON('vercel.json');
    if (vercelConfig) {
        success('Arquivo vercel.json encontrado');
        
        if (vercelConfig.headers) {
            success('Headers de cache configurados');
        } else {
            warn('Headers de cache não configurados');
        }
    } else {
        warn('Arquivo vercel.json não encontrado');
    }
    
    // Verificar _headers
    if (fileExists('_headers')) {
        success('Arquivo _headers encontrado');
    } else {
        warn('Arquivo _headers não encontrado');
    }
    
    // Verificar package.json
    const packageJson = readJSON('package.json');
    if (packageJson) {
        success('Arquivo package.json encontrado');
        
        if (packageJson.scripts && packageJson.scripts.deploy) {
            success('Script de deploy configurado');
        } else {
            warn('Script de deploy não configurado');
        }
    } else {
        warn('Arquivo package.json não encontrado');
    }
}

// Validar funcionalidade de importação
function validateImportFeature() {
    log('\n📂 Validando funcionalidade de importação...', 'cyan');
    
    // Verificar exemplo de simulado
    if (fileExists('exemplos/simulado-exemplo.json')) {
        success('Exemplo de simulado encontrado');
        
        const exemplo = readJSON('exemplos/simulado-exemplo.json');
        if (exemplo && exemplo.simulado) {
            success('Estrutura do exemplo de simulado válida');
        } else {
            fail('Estrutura do exemplo de simulado inválida');
        }
    } else {
        fail('Exemplo de simulado não encontrado');
    }
    
    // Verificar schema
    if (fileExists('exemplos/simulado-schema.json')) {
        success('Schema de validação encontrado');
    } else {
        warn('Schema de validação não encontrado');
    }
    
    // Verificar documentação
    if (fileExists('exemplos/IMPORTACAO-SIMULADOS.md')) {
        success('Documentação de importação encontrada');
    } else {
        warn('Documentação de importação não encontrada');
    }
}

// Validar app.js
function validateAppJS() {
    log('\n💻 Validando app.js...', 'cyan');
    
    const appContent = readFile('app.js');
    if (!appContent) {
        fail('Não foi possível ler app.js');
        return;
    }
    
    // Verificar funcionalidades Android
    const androidFeatures = [
        'vibrate',
        'wakeLock',
        'shareResult',
        'haptic',
        'android'
    ];
    
    androidFeatures.forEach(feature => {
        if (appContent.toLowerCase().includes(feature.toLowerCase())) {
            success(`Funcionalidade Android ${feature} implementada`);
        } else {
            warn(`Funcionalidade Android ${feature} não encontrada`);
        }
    });
    
    // Verificar importação de simulados
    if (appContent.includes('importSimulado') || appContent.includes('import')) {
        success('Funcionalidade de importação implementada');
    } else {
        warn('Funcionalidade de importação não encontrada');
    }
}

// Validar documentação
function validateDocumentation() {
    log('\n📚 Validando documentação...', 'cyan');
    
    const docs = [
        'README.md',
        'DEPLOY.md',
        'PWA-BUILDER-GUIDE.md',
        'todo.md'
    ];
    
    docs.forEach(doc => {
        if (fileExists(doc)) {
            success(`Documentação ${doc} encontrada`);
        } else {
            warn(`Documentação ${doc} não encontrada`);
        }
    });
}

// Função principal
function main() {
    log('🔍 VALIDAÇÃO PWA - CNU 2025', 'bright');
    log('==================================', 'bright');
    
    validateFileStructure();
    validateManifest();
    validateServiceWorker();
    validateIcons();
    validateDeployConfig();
    validateImportFeature();
    validateAppJS();
    validateDocumentation();
    
    // Relatório final
    log('\n📊 RELATÓRIO FINAL', 'bright');
    log('==================', 'bright');
    
    success(`Testes aprovados: ${results.passed}`);
    if (results.failed > 0) {
        fail(`Testes falharam: ${results.failed}`);
    }
    if (results.warnings > 0) {
        warn(`Avisos: ${results.warnings}`);
    }
    
    const total = results.passed + results.failed;
    const successRate = Math.round((results.passed / total) * 100);
    
    log(`\n📈 Taxa de sucesso: ${successRate}%`, 'cyan');
    
    if (successRate >= 90) {
        log('\n🎉 PWA PRONTO PARA PRODUÇÃO!', 'green');
        log('✅ Pode prosseguir com deploy e geração do APK', 'green');
    } else if (successRate >= 75) {
        log('\n⚠️ PWA PARCIALMENTE PRONTO', 'yellow');
        log('⚠️ Corrija os erros antes do deploy', 'yellow');
    } else {
        log('\n❌ PWA NÃO ESTÁ PRONTO', 'red');
        log('❌ Muitos problemas encontrados - revisar implementação', 'red');
    }
    
    log('\n🚀 Próximos passos:', 'cyan');
    log('1. Fazer deploy no Vercel', 'blue');
    log('2. Testar PWA em produção', 'blue');  
    log('3. Usar PWA Builder para gerar APK', 'blue');
    log('4. Testar APK em dispositivos Android', 'blue');
    log('5. Submeter para Google Play Store', 'blue');
}

// Executar validação
main();
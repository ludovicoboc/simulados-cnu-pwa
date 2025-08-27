# 📱 Guia PWA Builder - Geração do APK Android

## 🎯 Visão Geral

Este guia detalha como converter o CNU 2025 PWA em um aplicativo Android nativo usando o PWA Builder da Microsoft.

## 📋 Pré-requisitos

### ✅ Checklist Obrigatório

- [x] **PWA hospedado com HTTPS**
- [x] **Service Worker funcionando**
- [x] **Manifest.json válido**
- [x] **Ícones em todos os tamanhos**
- [x] **Funcionalidade offline testada**
- [x] **Score Lighthouse PWA > 90**

### 🔗 URLs Necessárias

**Para uso após deploy:**
- **PWA URL**: `https://simulados-cnu-2025.vercel.app`
- **Manifest**: `https://simulados-cnu-2025.vercel.app/manifest.json`
- **Service Worker**: `https://simulados-cnu-2025.vercel.app/sw.js`
- **Ícone Principal**: `https://simulados-cnu-2025.vercel.app/icons/icon-512x512.png`

## 🛠️ Configuração do PWA Builder

### 1. Acesso ao PWA Builder

🌐 **URL**: https://www.pwabuilder.com/

### 2. Configurações Principais

```json
{
  \"packageId\": \"com.cnusimulados.app\",
  \"name\": \"Simulados CNU 2025\",
  \"launcherName\": \"CNU 2025\", 
  \"version\": \"2.0.0\",
  \"versionCode\": 20000,
  \"display\": \"standalone\",
  \"orientation\": \"portrait\",
  \"themeColor\": \"#1e40af\",
  \"backgroundColor\": \"#f8fafc\",
  \"iconUrl\": \"https://simulados-cnu-2025.vercel.app/icons/icon-512x512.png\",
  \"startUrl\": \"https://simulados-cnu-2025.vercel.app/\",
  \"scope\": \"https://simulados-cnu-2025.vercel.app/\"
}
```

### 3. Configurações Android Específicas

#### Target SDK e Compatibilidade
```json
{
  \"minSdkVersion\": 21,
  \"targetSdkVersion\": 33,
  \"compileSdkVersion\": 33,
  \"supportedDevices\": [\"phone\", \"tablet\"],
  \"screenOrientation\": \"portrait\"
}
```

#### Permissões Android
```xml
<uses-permission android:name=\"android.permission.INTERNET\" />
<uses-permission android:name=\"android.permission.ACCESS_NETWORK_STATE\" />
<uses-permission android:name=\"android.permission.VIBRATE\" />
<uses-permission android:name=\"android.permission.WAKE_LOCK\" />
<uses-permission android:name=\"android.permission.WRITE_EXTERNAL_STORAGE\" />
```

#### Configurações TWA (Trusted Web Activity)
```xml
<meta-data
    android:name=\"asset_statements\"
    android:value=\"[{
        \\\"relation\\\": [\\\"delegate_permission/common.handle_all_urls\\\"],
        \\\"target\\\": {
            \\\"namespace\\\": \\\"web\\\",
            \\\"site\\\": \\\"https://simulados-cnu-2025.vercel.app\\\"
        }
    }]\" />

<meta-data
    android:name=\"twa_generator\"
    android:value=\"PWABuilder\" />
```

## 🎨 Customizações Visuais

### Splash Screen
```json
{
  \"splashScreenSettings\": {
    \"backgroundColor\": \"#1e40af\",
    \"iconUrl\": \"https://simulados-cnu-2025.vercel.app/icons/icon-512x512.png\",
    \"fadeDuration\": 300
  }
}
```

### Status Bar
```json
{
  \"statusBarSettings\": {
    \"color\": \"#1e40af\",
    \"translucent\": false
  }
}
```

### Navigation Bar
```json
{
  \"navigationBarSettings\": {
    \"color\": \"#f8fafc\",
    \"dividerColor\": \"#e5e5e5\"
  }
}
```

## ⚙️ Configurações Avançadas

### Otimizações de Performance
```json
{
  \"webViewSettings\": {
    \"mixedContentMode\": \"MIXED_CONTENT_COMPATIBILITY_MODE\",
    \"hardwareAccelerated\": true,
    \"allowFileAccess\": false,
    \"allowContentAccess\": false
  }
}
```

### Fallback e Offline
```json
{
  \"fallbackSettings\": {
    \"enableFallback\": true,
    \"fallbackUrl\": \"/offline.html\",
    \"retryIntervalMs\": 5000
  }
}
```

### Shortcuts do Android
```json
{
  \"shortcuts\": [
    {
      \"name\": \"Simulado Saúde\",
      \"short_name\": \"Saúde\",
      \"url\": \"/?simulado=saude_v1\",
      \"icon\": \"https://simulados-cnu-2025.vercel.app/icons/shortcut-saude-96x96.png\"
    },
    {
      \"name\": \"Simulado Regulação\",
      \"short_name\": \"Regulação\",
      \"url\": \"/?simulado=regulacao_v1\",
      \"icon\": \"https://simulados-cnu-2025.vercel.app/icons/shortcut-regulacao-96x96.png\"
    }
  ]
}
```

## 🔐 Configurações de Segurança

### Asset Links (Verificação de Domínio)
```json
[{
  \"relation\": [\"delegate_permission/common.handle_all_urls\"],
  \"target\": {
    \"namespace\": \"web\",
    \"site\": \"https://simulados-cnu-2025.vercel.app\"
  }
}]
```

### Content Security Policy
```json
{
  \"cspSettings\": {
    \"defaultSrc\": \"'self' https://simulados-cnu-2025.vercel.app\",
    \"imgSrc\": \"'self' data: https:\",
    \"styleSrc\": \"'self' 'unsafe-inline'\",
    \"scriptSrc\": \"'self'\"
  }
}
```

## 📱 Processo de Geração

### Passo 1: Análise do PWA
1. Cole a URL do PWA: `https://simulados-cnu-2025.vercel.app`
2. Aguarde análise automática
3. Verifique score PWA (deve ser > 90)

### Passo 2: Configuração Android
1. Selecione plataforma \"Android\"
2. Configure:
   - **Package Name**: `com.cnusimulados.app`
   - **App Name**: `Simulados CNU 2025`
   - **Launcher Name**: `CNU 2025`
   - **Version**: `2.0.0`
   - **Min SDK**: `21` (Android 5.0+)
   - **Target SDK**: `33` (Android 13)

### Passo 3: Personalização
1. **Ícones**: Verificar se todos foram detectados
2. **Cores**: Theme color `#1e40af`
3. **Orientação**: Portrait only
4. **Shortcuts**: Configurar atalhos personalizados

### Passo 4: Configurações Avançadas
1. **Splash Screen**: Personalizar tela de abertura
2. **Status Bar**: Configurar cor da barra de status
3. **TWA Settings**: Ajustar configurações Trusted Web Activity
4. **Fallback**: Configurar comportamento offline

### Passo 5: Geração e Download
1. Clicar em \"Generate Package\"
2. Aguardar processamento (2-5 minutos)
3. Download do arquivo `.apk` ou projeto Android Studio

## 🧪 Validação do APK

### Teste de Instalação
```bash
# Instalar via ADB
adb install simulados-cnu-2025.apk

# Verificar instalação
adb shell pm list packages | grep cnusimulados
```

### Teste de Funcionalidades
- [x] **Instalação bem-sucedida**
- [x] **Abertura da aplicação**
- [x] **Funcionalidade offline**
- [x] **Service Worker ativo**
- [x] **Importação de simulados**
- [x] **Haptic feedback**
- [x] **Compartilhamento nativo**
- [x] **Notificações (se implementadas)**

## 🛡️ Assinatura do APK

### Para Distribuição (Google Play)
```bash
# Gerar keystore
keytool -genkey -v -keystore cnu-release-key.keystore -alias cnu -keyalg RSA -keysize 2048 -validity 10000

# Assinar APK
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 -keystore cnu-release-key.keystore simulados-cnu-2025.apk cnu

# Alinhar APK
zipalign -v 4 simulados-cnu-2025.apk simulados-cnu-2025-aligned.apk
```

## 📊 Monitoramento e Analytics

### Configurar Tracking
```javascript
// No app.js, adicionar:
if (window.Android && window.Android.isAppInstalled) {
  // Track como app nativo
  gtag('config', 'GA_MEASUREMENT_ID', {
    app_name: 'Simulados CNU 2025',
    app_version: '2.0.0'
  });
}
```

## 🚀 Distribuição

### Opções de Distribuição
1. **Google Play Store** (recomendado)
2. **Amazon Appstore**
3. **Samsung Galaxy Store**
4. **Distribuição direta (APK)**

### Metadados para Play Store
```
Título: Simulados CNU 2025 - Concurso Nacional Unificado
Descrição curta: Prepare-se para o CNU com simulados completos - Funciona offline
Descrição: Aplicativo oficial de preparação para o Concurso Nacional Unificado...
Categoria: Educação
Classificação: Livre
Palavras-chave: CNU, concurso, simulado, estudos, offline, FGV
```

## 📋 Checklist Final

- [ ] PWA hospedado e funcionando
- [ ] Score Lighthouse PWA > 90
- [ ] Configuração PWA Builder completa
- [ ] APK gerado com sucesso
- [ ] Teste de instalação aprovado
- [ ] Funcionalidades offline testadas
- [ ] Assinatura digital aplicada
- [ ] Metadados preparados
- [ ] Pronto para distribuição

## 🆘 Troubleshooting

### Erro: \"PWA Score baixo\"
**Solução**: Verificar Service Worker e Manifest

### Erro: \"Ícones não encontrados\"
**Solução**: Verificar URLs dos ícones no manifest

### Erro: \"APK não instala\"
**Solução**: Verificar assinatura e permissões

### Erro: \"App não funciona offline\"
**Solução**: Verificar Service Worker e cache

---

**Próximo passo**: Usar este guia para gerar o APK no PWA Builder! 🚀
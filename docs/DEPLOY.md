# 🚀 Deploy - CNU 2025 PWA

## 📋 Configuração de Hospedagem

Este documento contém as instruções para hospedar o CNU 2025 PWA com otimizações para Android e conversão em APK.

## 🌐 Opções de Hospedagem

### 1. Vercel (Recomendado)

**Por que Vercel?**
- HTTPS automático
- Headers otimizados configurados
- CDN global
- Deploy automático via Git
- Suporte nativo a PWA

**Passos para deploy:**

1. **Instalar Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Fazer login**
   ```bash
   vercel login
   ```

3. **Deploy do projeto**
   ```bash
   cd simulados-cnu-pwa
   vercel
   ```

4. **Configurar domínio personalizado** (opcional)
   ```bash
   vercel domains add seudominio.com
   vercel alias set projeto-url.vercel.app seudominio.com
   ```

### 2. Netlify

1. **Via Git**
   - Conecte seu repositório GitHub
   - Build command: `echo \"Static site\"`
   - Publish directory: `./`

2. **Arquivo `_redirects`:**
   ```
   /*    /index.html   200
   ```

3. **Headers no `netlify.toml`:**
   ```toml
   [[headers]]
     for = \"/sw.js\"
     [headers.values]
       Cache-Control = \"public, max-age=0, must-revalidate\"
   
   [[headers]]
     for = \"/manifest.json\"
     [headers.values]
       Cache-Control = \"public, max-age=86400\"
   ```

### 3. GitHub Pages

1. **Ativar GitHub Pages** no repositório
2. **Configurar HTTPS** (automático)
3. **Adicionar CNAME** para domínio personalizado

### 4. Firebase Hosting

1. **Instalar Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Configurar projeto**
   ```bash
   firebase init hosting
   ```

3. **Deploy**
   ```bash
   firebase deploy
   ```

## 🔧 Configurações Importantes

### Headers Obrigatórios

```
# Service Worker
/sw.js
  Cache-Control: public, max-age=0, must-revalidate
  Service-Worker-Allowed: /

# Manifest PWA
/manifest.json
  Cache-Control: public, max-age=86400
  Content-Type: application/manifest+json

# Segurança
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  X-XSS-Protection: 1; mode=block
```

### URLs de Teste

Após o deploy, teste estas URLs:
- `https://seudominio.com/` - Página inicial
- `https://seudominio.com/manifest.json` - Manifest PWA
- `https://seudominio.com/sw.js` - Service Worker
- `https://seudominio.com/icons/icon-192x192.png` - Ícone

## 🧪 Validação do Deploy

### 1. PWA Audit
```bash
npx lighthouse https://seudominio.com --only-categories=pwa
```

### 2. Service Worker
```javascript
// No DevTools Console
navigator.serviceWorker.getRegistration().then(reg => {
  console.log('SW:', reg ? 'Ativo' : 'Inativo');
});
```

### 3. Manifest
```bash
curl -H \"Accept: application/manifest+json\" https://seudominio.com/manifest.json
```

### 4. Headers
```bash
curl -I https://seudominio.com/sw.js
```

## 📱 Preparação para APK

### Requisitos para PWA Builder

1. **HTTPS obrigatório** ✅
2. **Manifest.json válido** ✅  
3. **Service Worker funcionando** ✅
4. **Ícones nos tamanhos corretos** ✅
5. **Start URL acessível** ✅

### URLs Necessárias

- **PWA URL**: `https://seudominio.com`
- **Manifest**: `https://seudominio.com/manifest.json`
- **Service Worker**: `https://seudominio.com/sw.js`
- **Ícone 512x512**: `https://seudominio.com/icons/icon-512x512.png`

## 🛠️ Troubleshooting

### Problema: Service Worker não carrega
**Solução**: Verificar headers Cache-Control do sw.js
```
Cache-Control: public, max-age=0, must-revalidate
```

### Problema: PWA não instala
**Verificações**:
1. HTTPS ativo?
2. Manifest válido?
3. Service Worker registrado?
4. Critérios de instalação atendidos?

### Problema: Ícones não aparecem
**Verificações**:
1. Arquivos na pasta `/icons/`?
2. URLs corretas no manifest?
3. Headers de cache configurados?

### Problema: Offline não funciona
**Debug**:
```javascript
// Console do navegador
caches.keys().then(keys => console.log('Caches:', keys));
navigator.serviceWorker.ready.then(reg => console.log('SW Ready:', reg));
```

## 📊 Monitoramento

### Analytics Recomendadas

1. **Google Analytics 4**
   ```javascript
   gtag('config', 'GA_MEASUREMENT_ID', {
     send_page_view: false
   });
   ```

2. **Web Vitals**
   ```javascript
   import {getCLS, getFID, getFCP, getLCP, getTTFB} from 'web-vitals';
   
   getCLS(console.log);
   getFID(console.log);
   getFCP(console.log);
   getLCP(console.log);
   getTTFB(console.log);
   ```

### Métricas Importantes

- **Lighthouse Score**: > 90 (PWA)
- **Performance**: > 90
- **Tempo de carregamento**: < 3s
- **First Contentful Paint**: < 1.8s
- **Time to Interactive**: < 3.8s

## 🔗 Links Úteis

- [Vercel Documentation](https://vercel.com/docs)
- [PWA Builder](https://www.pwabuilder.com/)
- [Lighthouse PWA Audit](https://web.dev/lighthouse-pwa/)
- [Web App Manifest](https://web.dev/add-manifest/)
- [Service Worker Cookbook](https://serviceworke.rs/)

## 📋 Checklist Final

- [ ] Deploy realizado com sucesso
- [ ] HTTPS ativo e funcionando
- [ ] Service Worker carregando
- [ ] Manifest acessível
- [ ] Ícones carregando corretamente
- [ ] PWA instalável no mobile
- [ ] Funcionalidade offline testada
- [ ] Headers de segurança configurados
- [ ] Lighthouse Score > 90
- [ ] URL pronta para PWA Builder

---

**Próximo passo**: Usar a URL do deploy no PWA Builder para gerar o APK Android! 🚀
# 📁 NOVA ESTRUTURA DO PROJETO

## 🏗️ Organização dos Diretórios

```
simulados-cnu-pwa/
├── 📂 docs/                    # Documentação do projeto
│   ├── README.md
│   ├── DEPLOY.md
│   ├── PWA-BUILDER-GUIDE.md
│   ├── GOOGLE-PLAY-STORE-GUIDE.md
│   ├── todo.md
│   └── exemplos/               # Exemplos e schemas
│
├── 📂 src/                     # Código fonte
│   ├── 📂 data/               # Dados dos simulados (CSV)
│   │   ├── Simulado_Regulacao_V2.csv
│   │   ├── Simulado_Regulacao_V3.csv
│   │   ├── Simulado_Regulacao_V4.csv
│   │   └── Simulado_Regulacao_V5.csv
│   │
│   ├── 📂 python-scripts/     # Scripts Python
│   │   ├── install_simulados.py
│   │   ├── menu_simulados.py
│   │   └── generate_icons.py
│   │
│   ├── 📂 assets/             # Recursos estáticos
│   │   └── icons/             # Ícones da aplicação
│   │
│   └── 📂 config/             # Arquivos de configuração
│       ├── manifest.json
│       ├── vercel.json
│       ├── package.json
│       └── _headers
│
├── 📂 reports/                # Relatórios e auditorias
│   └── lighthouse-pwa-report.html
│
├── 📂 dist/                   # Build de produção (quando gerar)
│
├── 📄 index.html              # PWA principal (raiz)
├── 📄 app.js                  # JavaScript principal
├── 📄 style.css               # Estilos principais
├── 📄 sw.js                   # Service Worker
└── 📄 favicon.ico             # Favicon
```

## 🎯 Benefícios da Nova Estrutura

### ✅ **Separação Clara de Responsabilidades**
- **docs/**: Toda documentação centralizada
- **src/**: Código fonte organizado por tipo
- **reports/**: Relatórios de qualidade e performance

### ✅ **Facilita o Desenvolvimento**
- Scripts Python isolados em pasta específica
- Dados CSV organizados separadamente
- Configurações centralizadas

### ✅ **Preparação para Deploy**
- Estrutura adequada para PWA Builder
- Arquivos principais na raiz (index.html, app.js, etc.)
- Configurações de deploy organizadas

### ✅ **Manutenibilidade**
- Fácil localização de arquivos
- Estrutura escalável
- Backup e versionamento simplificados

## 🚀 Próximos Passos

1. **Atualizar caminhos** nos scripts Python para referenciar `src/data/`
2. **Verificar imports** em app.js se necessário
3. **Testar funcionamento** após reorganização
4. **Atualizar documentation** se necessário

## ⚠️ Importante

- Os arquivos principais do PWA (index.html, app.js, style.css, sw.js) permanecem na raiz
- Isso é necessário para o funcionamento correto do PWA e PWA Builder
- Scripts Python agora estão em `src/python-scripts/`
- Dados CSV agora estão em `src/data/`

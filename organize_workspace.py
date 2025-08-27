#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script para organizar a estrutura do workspace do projeto Simulados CNU PWA
"""

import os
import shutil
from pathlib import Path

def create_directories():
    """Cria a estrutura de diretórios organizada"""
    directories = [
        'docs',
        'src/data',
        'src/python-scripts', 
        'src/assets/icons',
        'src/config',
        'reports',
        'dist'
    ]
    
    for directory in directories:
        Path(directory).mkdir(parents=True, exist_ok=True)
        print(f"✅ Criado: {directory}/")

def move_files():
    """Move os arquivos para suas respectivas pastas"""
    
    # Mapeamento de arquivos para destinos
    file_moves = {
        # Documentação
        'docs/': [
            'README.md',
            'DEPLOY.md', 
            'GOOGLE-PLAY-STORE-GUIDE.md',
            'PWA-BUILDER-GUIDE.md',
            'todo.md'
        ],
        
        # Dados
        'src/data/': [
            'Simulado_Regulacao_V2.csv',
            'Simulado_Regulacao_V3.csv', 
            'Simulado_Regulacao_V4.csv',
            'Simulado_Regulacao_V5.csv'
        ],
        
        # Scripts Python
        'src/python-scripts/': [
            'install_simulados.py',
            'menu_simulados.py',
            'generate_icons.py',
            'validate-pwa.js'
        ],
        
        # Configurações
        'src/config/': [
            'manifest.json',
            'vercel.json',
            'package.json',
            'package-lock.json',
            '_headers'
        ],
        
        # Relatórios
        'reports/': [
            'lighthouse-pwa-report.html'
        ]
    }
    
    for destination, files in file_moves.items():
        for file_name in files:
            if os.path.exists(file_name):
                try:
                    shutil.move(file_name, destination + file_name)
                    print(f"📁 Movido: {file_name} → {destination}")
                except Exception as e:
                    print(f"⚠️  Erro ao mover {file_name}: {e}")
    
    # Mover pasta icons completa
    if os.path.exists('icons'):
        try:
            if os.path.exists('src/assets/icons'):
                shutil.rmtree('src/assets/icons')
            shutil.move('icons', 'src/assets/icons')
            print("📁 Movido: icons/ → src/assets/icons/")
        except Exception as e:
            print(f"⚠️  Erro ao mover icons/: {e}")
    
    # Mover pasta exemplos para docs
    if os.path.exists('exemplos'):
        try:
            shutil.move('exemplos', 'docs/exemplos')
            print("📁 Movido: exemplos/ → docs/exemplos/")
        except Exception as e:
            print(f"⚠️  Erro ao mover exemplos/: {e}")

def create_new_structure_info():
    """Cria arquivo explicando a nova estrutura"""
    
    structure_info = """# 📁 NOVA ESTRUTURA DO PROJETO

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
"""
    
    with open('docs/ESTRUTURA-PROJETO.md', 'w', encoding='utf-8') as f:
        f.write(structure_info)
    
    print("📋 Criado: docs/ESTRUTURA-PROJETO.md")

def main():
    """Função principal"""
    print("🏗️  ORGANIZANDO WORKSPACE DO PROJETO SIMULADOS CNU PWA")
    print("=" * 60)
    
    print("\n1️⃣ Criando estrutura de diretórios...")
    create_directories()
    
    print("\n2️⃣ Movendo arquivos...")
    move_files()
    
    print("\n3️⃣ Criando documentação da estrutura...")
    create_new_structure_info()
    
    print("\n✅ ORGANIZAÇÃO CONCLUÍDA!")
    print("\n📋 Verifique o arquivo docs/ESTRUTURA-PROJETO.md para detalhes")
    print("🎯 Próximo passo: Atualizar caminhos nos scripts Python")

if __name__ == "__main__":
    main()
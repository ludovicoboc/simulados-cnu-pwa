# Análise do Conteúdo dos Arquivos - Simulados CNU PWA

## 1. Visão Geral do Projeto

O projeto **simulados-cnu-pwa** é uma aplicação híbrida que combina dois ambientes distintos:

### Ambiente Python (CLI)
- Sistema de simulados via linha de comando
- Focado no Bloco 9 (Regulação) do CNU 2025
- Baseado no padrão FGV
- Utiliza arquivos CSV para armazenar questões

### Ambiente Web (PWA)
- Progressive Web App moderna
- Interface responsiva e instalável
- Funcionalidade offline completa
- Suporte a múltiplos blocos de simulados

## 2. Arquitetura do Sistema

```mermaid
graph TB
    A[Usuário] --> B{Escolha de Plataforma}
    
    B -->|CLI| C[Python Environment]
    B -->|Web| D[PWA Environment]
    
    C --> E[menu_simulados.py]
    E --> F[simulado_base.py]
    F --> G[CSV Files]
    
    D --> H[index.html]
    H --> I[app.js]
    H --> J[style.css]
    I --> K[Service Worker]
    I --> L[Local Storage]
    
    G --> M[(Simulado_Regulacao_V2-V5.csv)]
    L --> N[(Cached Data)]
```

## 3. Análise Detalhada dos Componentes

### 3.1 Componente Python CLI

#### Menu Principal (menu_simulados.py)
- **Funcionalidade**: Interface de seleção de simulados
- **Características**:
  - Menu interativo com opções numeradas (2-5)
  - Informações detalhadas sobre cada simulado
  - Verificação de requisitos do sistema
  - Integração com simulado_base.py

#### Sistema de Instalação (install_simulados.py)
- **Funcionalidade**: Verificação e instalação de dependências
- **Verificações**:
  - Versão Python ≥ 3.6
  - Instalação automática do pandas
  - Validação da presença de arquivos necessários

#### Estrutura de Dados (CSV)
```csv
Numero,Materia,Enunciado,Alternativa_A,Alternativa_B,Alternativa_C,Alternativa_D,Alternativa_E,Gabarito,Justificativa
```

**Distribuição por Simulado:**
- **V2**: ANTAQ, ANTT, AIR, Universalização (30 questões)
- **V3**: FUST, ONS, Desverticalização, ACR (30 questões)
- **V4**: ANAC, ANS, ANCINE, Regulação por Incentivos (15 questões)
- **V5**: SUSEP, Price Cap, Unbundling, Fator X (15 questões)

**Estrutura das Questões:**
- 5 questões de Língua Portuguesa
- 5 questões de Matemática
- 5 questões de Noções de Direito
- 5 questões de Realidade Brasileira
- 10 questões de Conhecimentos Específicos - Regulação

### 3.2 Componente PWA Web

#### Interface Principal (index.html)
```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Simulados CNU 2025</title>
    <!-- PWA Manifest e Meta Tags -->
</head>
```

**Recursos PWA Implementados:**
- Manifest dinâmico
- Ícones adaptativos
- Suporte iOS e Android
- Banner de instalação
- Status offline/online

#### Lógica da Aplicação (app.js)
```javascript
// Configuração PWA
const PWA_CONFIG = {
    name: "Simulados CNU 2025",
    shortName: "CNU 2025",
    description: "Prepare-se para o CNU com simulados completos",
    themeColor: "#1e40af"
};

// Cache Configuration
const CACHE_CONFIG = {
    staticCache: "cnu-static-v2",
    dynamicCache: "cnu-dynamic-v2",
    simuladosCache: "cnu-simulados-v2"
};
```

**Funcionalidades Principais:**
- Service Worker para cache offline
- Sistema de notificações
- Cronômetro de 90 minutos
- Navegação entre questões
- Armazenamento local de respostas
- Sincronização de dados

#### Sistema de Estilos (style.css)
```css
:root {
  /* Design System Tokens */
  --color-primary: var(--color-teal-500);
  --color-background: var(--color-cream-50);
  --font-family-base: "FKGroteskNeue", "Geist", "Inter";
}
```

**Características do Design:**
- Design system baseado em tokens CSS
- Suporte a modo escuro automático
- Responsividade mobile-first
- Acessibilidade (focus rings, contraste)
- Componentes modulares

## 4. Estrutura de Dados dos Simulados

### 4.1 Formato Python (CSV)
- Encoding: UTF-8
- Separador: vírgula
- 10 colunas por questão
- Gabaritos com justificativas detalhadas

### 4.2 Formato JavaScript (JSON)
```javascript
const examData = {
    "regulacao_v1": {
        "id": "regulacao_v1",
        "titulo": "SIMULADO CNU 2025 - BLOCO 9 (REGULAÇÃO V1)",
        "questoes": [...]
    }
};
```

## 5. Funcionalidades por Ambiente

### 5.1 CLI Python
- ✅ Cronômetro de 90 minutos
- ✅ Navegação livre entre questões
- ✅ Controles via teclado (A-E, P, N, R, F, S)
- ✅ Revisão de respostas
- ✅ Relatório detalhado por matéria
- ✅ Gabarito comentado

### 5.2 PWA Web
- ✅ Funcionalidade offline completa
- ✅ Instalação como app nativo
- ✅ Notificações e lembretes
- ✅ Sincronização de progresso
- ✅ Interface touch-friendly
- ✅ Compartilhamento de resultados

## 6. Análise Técnica Avançada

### 6.1 Performance
```javascript
// Estratégias de Cache
const cacheStrategies = {
    static: 'Cache First',    // CSS, JS, imagens
    dynamic: 'Network First', // API calls
    fallback: 'Cache Only'    // Modo offline
};
```

### 6.2 Acessibilidade
- Labels semânticos em formulários
- Navegação por teclado completa
- Contraste de cores WCAG AA
- Suporte a leitores de tela
- Feedback tátil (vibração)

### 6.3 Segurança
- Content Security Policy
- Validação de entrada
- Sanitização de dados
- HTTPS obrigatório para PWA

## 7. Estado de Desenvolvimento

### 7.1 Implementado
- ✅ Sistema CLI completo e funcional
- ✅ Base PWA com Service Worker
- ✅ Interface responsiva
- ✅ Cache offline
- ✅ 4 simulados de Regulação (V2-V5)
- ✅ Simulado adicional de Saúde

### 7.2 Em Desenvolvimento (todo.md)
- 🔄 Conversão PWA para APK Android
- 🔄 Otimização do Manifest.json
- 🔄 Ícones específicos para Android
- 🔄 Melhorias mobile (haptic feedback, wake lock)
- 🔄 Distribuição via Play Store

## 8. Arquitetura de Deployment

### 8.1 Hospedagem PWA
```mermaid
graph LR
    A[GitHub Repo] --> B[Vercel/Netlify]
    B --> C[HTTPS Domain]
    C --> D[Service Worker]
    D --> E[Cache Strategy]
    E --> F[Offline Mode]
```

### 8.2 Distribuição APK
```mermaid
graph TB
    A[PWA] --> B[PWA Builder]
    B --> C[Trusted Web Activity]
    C --> D[Android APK]
    D --> E[Play Store]
```

## 9. Modelos de Dados

### 9.1 Questão (Python)
```python
questao = {
    "numero": int,
    "materia": str,
    "enunciado": str,
    "alternativas": {
        "A": str, "B": str, "C": str, "D": str, "E": str
    },
    "gabarito": str,
    "justificativa": str
}
```

### 9.2 Simulado (JavaScript)
```javascript
simulado = {
    id: string,
    titulo: string,
    subtitulo: string,
    descricao: string,
    instrucoes: string,
    questoes: Array<Questao>,
    tempo_limite: number, // 5400 segundos (90 min)
    areas_conhecimento: Array<string>
}
```

## 10. Fluxos de Usuário

### 10.1 Fluxo CLI
```mermaid
sequenceDiagram
    participant U as Usuário
    participant M as Menu
    participant S as Simulado
    participant C as CSV
    
    U->>M: python menu_simulados.py
    M->>U: Exibe opções (V2-V5)
    U->>M: Seleciona simulado
    M->>S: Carrega simulado_vX.py
    S->>C: Lê CSV correspondente
    C->>S: Retorna questões
    S->>U: Inicia cronômetro
    loop 90 minutos ou 30 questões
        U->>S: Responde questão
        S->>U: Atualiza progresso
    end
    S->>U: Exibe resultado e gabarito
```

### 10.2 Fluxo PWA
```mermaid
sequenceDiagram
    participant U as Usuário
    participant B as Browser
    participant SW as Service Worker
    participant C as Cache
    
    U->>B: Acessa URL
    B->>SW: Intercepta request
    SW->>C: Verifica cache
    alt Cache hit
        C->>SW: Retorna dados
        SW->>B: Serve do cache
    else Cache miss
        SW->>B: Busca na rede
        B->>C: Armazena no cache
    end
    B->>U: Exibe simulado
```

## 11. Considerações de Qualidade

### 11.1 Maintainability
- **CLI**: Código Python modular e bem documentado
- **PWA**: Separação clara entre dados, lógica e apresentação
- **CSS**: Design system baseado em tokens reutilizáveis

### 11.2 Scalability
- **Dados**: Estrutura CSV permite fácil adição de novos simulados
- **Cache**: Sistema de versionamento para updates incrementais
- **Componentes**: Arquitetura modular facilita expansão

### 11.3 Reliability
- **Offline-first**: PWA funciona sem conexão
- **Fallbacks**: Sistema CLI como alternativa robusta
- **Validação**: Verificação de integridade dos dados

## 12. Recomendações de Melhoria

### 12.1 Curto Prazo
- Completar migração para APK Android
- Implementar push notifications
- Adicionar analytics de uso
- Melhorar performance de carregamento

### 12.2 Médio Prazo
- Sincronização em nuvem de progresso
- Sistema de ranking/competição
- Simulados adaptativos por desempenho
- Integração com calendário de estudos

### 12.3 Longo Prazo
- IA para questões personalizadas
- Realidade aumentada para diagramas
- Integração com plataformas LMS
- Certificação de conclusão
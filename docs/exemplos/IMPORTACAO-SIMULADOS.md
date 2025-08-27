# 📋 Documentação - Importação de Simulados JSON

## 🎯 Visão Geral

O sistema de importação de simulados permite adicionar novos simulados ao CNU 2025 PWA através de arquivos JSON. Esta funcionalidade foi projetada para ser:

- **Fácil de usar**: Interface drag-and-drop intuitiva
- **Segura**: Validação rigorosa dos dados importados
- **Offline-first**: Integração automática com cache offline
- **Flexível**: Suporte a diferentes formatos e configurações

## 📁 Estrutura do JSON

### Arquivo Básico
```json
{
  \"$schema\": \"./simulado-schema.json\",
  \"metadata\": {
    \"version\": \"1.0.0\",
    \"createdAt\": \"2025-01-15T10:00:00Z\",
    \"author\": \"Seu Nome\",
    \"source\": \"FGV\",
    \"tags\": [\"regulação\", \"avançado\"]
  },
  \"simulado\": {
    \"id\": \"regulacao_exemplo_v1\",
    \"titulo\": \"SIMULADO CNU 2025 - REGULAÇÃO\",
    \"subtitulo\": \"Agências e Marco Legal\",
    \"descricao\": \"Simulado focado em regulação...\",
    \"configuracao\": {
      \"tempoMinutos\": 90,
      \"totalQuestoes\": 30,
      \"pontuacaoMaxima\": 100,
      \"notaMinima\": 50
    },
    \"questoes\": [
      {
        \"numero\": 1,
        \"materia\": \"Conhecimentos Específicos - Regulação\",
        \"enunciado\": \"Texto da questão...\",
        \"alternativas\": {
          \"A\": \"Primeira alternativa\",
          \"B\": \"Segunda alternativa\",
          \"C\": \"Terceira alternativa\",
          \"D\": \"Quarta alternativa\",
          \"E\": \"Quinta alternativa\"
        },
        \"gabarito\": \"B\",
        \"justificativa\": \"Explicação da resposta correta...\"
      }
    ]
  }
}
```

## 🔧 Campos Obrigatórios

### Simulado Principal
- **`id`**: Identificador único (snake_case, sem espaços)
- **`titulo`**: Título do simulado (10-200 caracteres)
- **`descricao`**: Descrição detalhada (20-500 caracteres)
- **`questoes`**: Array com as questões (1-100 itens)

### Questões
- **`numero`**: Número sequencial da questão
- **`materia`**: Matéria/disciplina da questão
- **`enunciado`**: Texto do enunciado (min. 10 caracteres)
- **`alternativas`**: Objeto com alternativas A, B, C, D, E
- **`gabarito`**: Resposta correta (A, B, C, D ou E)

## 📋 Campos Opcionais

### Configuração
```json
\"configuracao\": {
  \"tempoMinutos\": 90,
  \"totalQuestoes\": 30,
  \"pontuacaoMaxima\": 100,
  \"notaMinima\": 50,
  \"permitirRevisao\": true,
  \"embaralharQuestoes\": false,
  \"embaralharAlternativas\": false,
  \"mostrarGabaritoAoFinal\": true
}
```

### Questão Detalhada
```json
{
  \"numero\": 1,
  \"materia\": \"Regulação\",
  \"area\": \"Direito Regulatório\",
  \"dificuldade\": \"média\",
  \"peso\": 2.0,
  \"enunciado\": \"...\",
  \"alternativas\": { ... },
  \"gabarito\": \"B\",
  \"justificativa\": \"Explicação detalhada...\",
  \"referencias\": [
    \"Lei nº 9.986/2000\",
    \"ARAGÃO, Alexandre. Agências Reguladoras. 2005.\"
  ],
  \"comentarios\": \"Observações sobre a questão\",
  \"imagem\": \"https://exemplo.com/imagem.png\"
}
```

## 🚀 Como Importar

### 1. Através da Interface
1. Acesse a tela inicial do CNU 2025 PWA
2. Clique em \"📂 Importar Simulado JSON\"
3. Escolha uma das opções:
   - **Arrastar arquivo**: Arraste o .json para a área designada
   - **Selecionar arquivo**: Clique para abrir o seletor
   - **Colar JSON**: Cole diretamente o conteúdo JSON

### 2. Validação Automática
O sistema validará automaticamente:
- Estrutura JSON válida
- Campos obrigatórios presentes
- Tipos de dados corretos
- Limites de tamanho respeitados
- IDs únicos (sem duplicatas)

### 3. Pré-visualização
Após validação bem-sucedida:
- Visualize informações do simulado
- Confirme dados como título, número de questões e tempo
- Veja possíveis avisos ou sugestões

### 4. Confirmação
- Clique em \"Importar Simulado\" para finalizar
- O simulado será adicionado à lista
- Funcionará offline automaticamente

## ⚠️ Regras e Limitações

### Arquivo
- **Formato**: Apenas arquivos .json
- **Tamanho**: Máximo 5MB
- **Codificação**: UTF-8

### Estrutura
- **ID único**: Não pode duplicar IDs existentes
- **Questões**: Mínimo 1, máximo 100
- **Alternativas**: Sempre A, B, C, D, E
- **Gabarito**: Deve corresponder a uma alternativa válida

### Validações
- Campos obrigatórios preenchidos
- Tipos de dados corretos
- Limites de caracteres respeitados
- Estrutura JSON bem formada

## 🔧 Troubleshooting

### Erros Comuns

**\"JSON Inválido\"**
- Verifique a sintaxe do JSON
- Use um validador JSON online
- Confira vírgulas e chaves

**\"ID já existe\"**
- O ID deve ser único
- Altere o campo `simulado.id`
- Use convenção snake_case

**\"Campos obrigatórios ausentes\"**
- Confira se todos os campos required estão presentes
- Veja a lista de campos obrigatórios acima

**\"Arquivo muito grande\"**
- Reduza o número de questões
- Remova campos desnecessários
- Comprima textos longos

### Dicas de Boas Práticas

1. **IDs Descritivos**: Use IDs que identifiquem claramente o simulado
   ```json
   \"id\": \"regulacao_energia_v1\"
   ```

2. **Versionamento**: Inclua versão no ID para atualizações
   ```json
   \"id\": \"simulado_base_v2\"
   ```

3. **Metadados Completos**: Preencha os metadados para organização
   ```json
   \"metadata\": {
     \"author\": \"Equipe Preparatório\",
     \"source\": \"FGV 2024\",
     \"tags\": [\"regulação\", \"intermediário\"]
   }
   ```

4. **Justificativas**: Sempre inclua justificativas detalhadas
   ```json
   \"justificativa\": \"A alternativa B está correta porque...\"
   ```

5. **Referências**: Adicione fontes para credibilidade
   ```json
   \"referencias\": [
     \"Lei nº 9.986/2000, art. 9º\",
     \"Doutrina especializada\"
   ]
   ```

## 🔍 Exemplo Completo

Veja o arquivo `exemplos/simulado-exemplo.json` para um exemplo completo e funcional.

## 🛡️ Segurança

- **Validação Local**: Todo processamento é feito no dispositivo
- **Sem Upload**: Nenhum arquivo é enviado para servidores
- **Cache Seguro**: Dados armazenados localmente com criptografia
- **Sanitização**: Conteúdo HTML é sanitizado automaticamente

## 📱 Compatibilidade

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile (Android/iOS)
- ✅ PWA/TWA

## 🆘 Suporte

Para dúvidas ou problemas:
1. Consulte esta documentação
2. Verifique o arquivo de exemplo
3. Use as ferramentas de validação do navegador
4. Confira o console para erros detalhados

---

**Versão**: 1.0.0  
**Última atualização**: Janeiro 2025  
**Compatibilidade**: CNU 2025 PWA v2.0.0+"
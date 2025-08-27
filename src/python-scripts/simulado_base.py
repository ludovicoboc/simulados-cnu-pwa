#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SIMULADOS CNU 2025 - CLASSE BASE
Classe base para execução dos simulados do CNU
"""

import pandas as pd
import os
import time
from datetime import datetime, timedelta

class SimuladoCNU:
    """Classe base para execução dos simulados CNU"""
    
    def __init__(self, arquivo_csv, nome_versao):
        """
        Inicializa o simulado
        
        Args:
            arquivo_csv (str): Caminho para o arquivo CSV com as questões
            nome_versao (str): Nome da versão do simulado (ex: "VERSÃO 2")
        """
        self.arquivo_csv = arquivo_csv
        self.nome_versao = nome_versao
        self.questoes = []
        self.respostas_usuario = {}
        self.questoes_marcadas = set()
        self.questao_atual = 0
        self.tempo_inicio = None
        self.tempo_limite = 5400  # 90 minutos em segundos
        self.simulado_iniciado = False
        
        # Carregar questões do CSV
        self.carregar_questoes()
    
    def carregar_questoes(self):
        """Carrega as questões do arquivo CSV"""
        try:
            # Verificar se o arquivo existe no diretório atual ou em ../data/
            caminho_csv = self.arquivo_csv
            if not os.path.exists(caminho_csv):
                # Tentar buscar em ../data/
                caminho_alternativo = os.path.join("..", "data", self.arquivo_csv)
                if os.path.exists(caminho_alternativo):
                    caminho_csv = caminho_alternativo
                else:
                    print(f"❌ Erro: Arquivo '{self.arquivo_csv}' não encontrado.")
                    return
            
            # Carregar CSV com encoding UTF-8
            df = pd.read_csv(caminho_csv, encoding='utf-8')
            
            # Converter DataFrame para lista de dicionários
            self.questoes = df.to_dict('records')
            
            print(f"✅ {len(self.questoes)} questões carregadas com sucesso!")
            
        except Exception as e:
            print(f"❌ Erro ao carregar questões: {str(e)}")
            self.questoes = []
    
    def limpar_tela(self):
        """Limpa a tela do terminal"""
        os.system('cls' if os.name == 'nt' else 'clear')
    
    def exibir_cabecalho(self):
        """Exibe o cabeçalho do simulado"""
        self.limpar_tela()
        print("="*80)
        print(f"🎯 SIMULADO CNU 2025 - {self.nome_versao}")
        print("="*80)
        print("📝 Banca: FGV | ⏰ Tempo: 90 min | 📚 Questões: 30")
        
        if self.simulado_iniciado and self.tempo_inicio:
            tempo_decorrido = time.time() - self.tempo_inicio
            tempo_restante = self.tempo_limite - tempo_decorrido
            
            if tempo_restante > 0:
                minutos = int(tempo_restante // 60)
                segundos = int(tempo_restante % 60)
                print(f"⏱️  Tempo restante: {minutos:02d}:{segundos:02d}")
            else:
                print("⏰ TEMPO ESGOTADO!")
        
        print(f"📍 Questão {self.questao_atual + 1} de {len(self.questoes)}")
        
        # Progresso
        respondidas = len(self.respostas_usuario)
        marcadas = len(self.questoes_marcadas)
        print(f"📊 Progresso: {respondidas}/{len(self.questoes)} respondidas | {marcadas} marcadas")
        print("="*80)
    
    def exibir_questao(self):
        """Exibe a questão atual"""
        if not self.questoes or self.questao_atual >= len(self.questoes):
            return
        
        questao = self.questoes[self.questao_atual]
        
        print(f"\n📚 {questao.get('materia', 'Matéria não especificada')}")
        print("-" * 60)
        print(f"\n📝 QUESTÃO {self.questao_atual + 1}")
        print(f"{questao.get('enunciado', 'Enunciado não disponível')}")
        
        # Exibir alternativas
        alternativas = ['A', 'B', 'C', 'D', 'E']
        print("\n📋 ALTERNATIVAS:")
        for letra in alternativas:
            texto = questao.get(f'alternativa_{letra}', questao.get(letra, ''))
            if texto:
                # Destacar se foi selecionada
                if self.respostas_usuario.get(self.questao_atual) == letra:
                    print(f"✅ {letra}) {texto}")
                else:
                    print(f"   {letra}) {texto}")
        
        # Indicar se está marcada
        if self.questao_atual in self.questoes_marcadas:
            print("\n🔖 QUESTÃO MARCADA PARA REVISÃO")
    
    def exibir_controles(self):
        """Exibe os controles disponíveis"""
        print("\n" + "="*80)
        print("🎮 CONTROLES:")
        print("A-E: Selecionar alternativa | P: Anterior | N: Próxima")
        print("M: Marcar/Desmarcar | R: Revisar | F: Finalizar | S: Sair")
        print("="*80)
    
    def processar_comando(self, comando):
        """Processa o comando do usuário"""
        comando = comando.upper().strip()
        
        # Selecionar alternativa
        if comando in ['A', 'B', 'C', 'D', 'E']:
            self.respostas_usuario[self.questao_atual] = comando
            print(f"✅ Resposta {comando} selecionada!")
            time.sleep(0.5)
            return True
        
        # Navegação
        elif comando == 'P':  # Anterior
            if self.questao_atual > 0:
                self.questao_atual -= 1
            else:
                print("❌ Já está na primeira questão!")
                time.sleep(1)
            return True
        
        elif comando == 'N':  # Próxima
            if self.questao_atual < len(self.questoes) - 1:
                self.questao_atual += 1
            else:
                print("❌ Já está na última questão!")
                time.sleep(1)
            return True
        
        # Marcar questão
        elif comando == 'M':
            if self.questao_atual in self.questoes_marcadas:
                self.questoes_marcadas.remove(self.questao_atual)
                print("🔖 Questão desmarcada!")
            else:
                self.questoes_marcadas.add(self.questao_atual)
                print("🔖 Questão marcada para revisão!")
            time.sleep(0.5)
            return True
        
        # Revisar questões marcadas
        elif comando == 'R':
            self.revisar_questoes_marcadas()
            return True
        
        # Finalizar simulado
        elif comando == 'F':
            return self.finalizar_simulado()
        
        # Sair
        elif comando == 'S':
            if self.confirmar_saida():
                return False
            return True
        
        else:
            print("❌ Comando inválido!")
            time.sleep(1)
            return True
    
    def revisar_questoes_marcadas(self):
        """Permite revisar questões marcadas"""
        if not self.questoes_marcadas:
            print("📋 Nenhuma questão marcada para revisão.")
            input("Pressione ENTER para continuar...")
            return
        
        marcadas_lista = sorted(list(self.questoes_marcadas))
        indice_atual = 0
        
        while indice_atual < len(marcadas_lista):
            self.questao_atual = marcadas_lista[indice_atual]
            self.exibir_cabecalho()
            self.exibir_questao()
            
            print(f"\n📋 REVISÃO: {indice_atual + 1}/{len(marcadas_lista)} questões marcadas")
            print("N: Próxima marcada | P: Anterior marcada | V: Voltar")
            
            comando = input("\n👉 Comando: ").upper().strip()
            
            if comando == 'N' and indice_atual < len(marcadas_lista) - 1:
                indice_atual += 1
            elif comando == 'P' and indice_atual > 0:
                indice_atual -= 1
            elif comando == 'V':
                break
            elif comando in ['A', 'B', 'C', 'D', 'E']:
                self.respostas_usuario[self.questao_atual] = comando
                print(f"✅ Resposta {comando} atualizada!")
                time.sleep(0.5)
    
    def confirmar_saida(self):
        """Confirma se o usuário deseja sair"""
        print("\n⚠️  Tem certeza que deseja sair?")
        print("Seu progresso será perdido.")
        confirmacao = input("Digite 'SAIR' para confirmar: ").upper().strip()
        return confirmacao == 'SAIR'
    
    def verificar_tempo(self):
        """Verifica se o tempo limite foi atingido"""
        if not self.simulado_iniciado or not self.tempo_inicio:
            return True
        
        tempo_decorrido = time.time() - self.tempo_inicio
        return tempo_decorrido < self.tempo_limite
    
    def finalizar_simulado(self):
        """Finaliza o simulado e exibe resultados"""
        self.limpar_tela()
        print("="*80)
        print("🏁 FINALIZANDO SIMULADO")
        print("="*80)
        
        # Verificar questões não respondidas
        nao_respondidas = []
        for i in range(len(self.questoes)):
            if i not in self.respostas_usuario:
                nao_respondidas.append(i + 1)
        
        if nao_respondidas:
            print(f"⚠️  {len(nao_respondidas)} questões não respondidas:")
            print(f"Questões: {', '.join(map(str, nao_respondidas[:10]))}")
            if len(nao_respondidas) > 10:
                print(f"... e mais {len(nao_respondidas) - 10}")
            
            print("\nDeseja finalizar mesmo assim?")
            confirmacao = input("Digite 'FINALIZAR' para confirmar: ").upper().strip()
            if confirmacao != 'FINALIZAR':
                return True  # Continuar simulado
        
        # Calcular e exibir resultados
        self.exibir_resultados()
        return False  # Sair do simulado
    
    def exibir_resultados(self):
        """Exibe os resultados do simulado"""
        if not self.questoes:
            print("❌ Nenhuma questão disponível para avaliação.")
            return
        
        self.limpar_tela()
        print("="*80)
        print("📊 RESULTADOS DO SIMULADO")
        print("="*80)
        
        # Calcular estatísticas
        total_questoes = len(self.questoes)
        respondidas = len(self.respostas_usuario)
        acertos = 0
        
        # Contar acertos (assumindo que existe coluna 'gabarito')
        for i, resposta in self.respostas_usuario.items():
            if i < len(self.questoes):
                questao = self.questoes[i]
                gabarito = questao.get('gabarito', questao.get('resposta_correta', ''))
                if resposta == gabarito:
                    acertos += 1
        
        # Estatísticas gerais
        percentual = (acertos / total_questoes) * 100 if total_questoes > 0 else 0
        
        print(f"📝 Total de questões: {total_questoes}")
        print(f"✅ Questões respondidas: {respondidas}")
        print(f"🎯 Questões corretas: {acertos}")
        print(f"📊 Percentual de acerto: {percentual:.1f}%")
        
        # Status de aprovação (assumindo 50% como mínimo)
        if percentual >= 50:
            print("🎉 PARABÉNS! Você atingiu o mínimo esperado!")
        else:
            print("📚 Continue estudando para melhorar seu desempenho!")
        
        print("\n" + "="*80)
        input("📋 Pressione ENTER para finalizar...")
    
    def iniciar_simulado(self):
        """Inicia a execução do simulado"""
        if not self.questoes:
            print("❌ Nenhuma questão disponível.")
            return
        
        # Exibir instruções
        self.limpar_tela()
        print("="*80)
        print(f"🚀 INICIANDO SIMULADO - {self.nome_versao}")
        print("="*80)
        print("\n📋 INSTRUÇÕES:")
        print("• Você tem 90 minutos para responder 30 questões")
        print("• Use as teclas A-E para selecionar alternativas")
        print("• Use P/N para navegar entre questões")
        print("• Use M para marcar questões para revisão")
        print("• Use R para revisar questões marcadas")
        print("• Use F para finalizar o simulado")
        print("• Use S para sair (progresso será perdido)")
        
        input("\n🎯 Pressione ENTER para começar...")
        
        # Iniciar cronômetro
        self.tempo_inicio = time.time()
        self.simulado_iniciado = True
        
        # Loop principal
        while True:
            # Verificar tempo
            if not self.verificar_tempo():
                print("\n⏰ TEMPO ESGOTADO!")
                self.exibir_resultados()
                break
            
            # Exibir interface
            self.exibir_cabecalho()
            self.exibir_questao()
            self.exibir_controles()
            
            # Aguardar comando
            comando = input("\n👉 Sua escolha: ")
            
            # Processar comando
            if not self.processar_comando(comando):
                break
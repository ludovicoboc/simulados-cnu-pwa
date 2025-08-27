#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SIMULADOS CNU 2025 - BLOCO 9 (REGULAÇÃO)
Script principal para seleção e execução dos simulados
"""

import os
import sys
from datetime import datetime
from simulado_base import SimuladoCNU

def limpar_tela():
    """Limpa a tela do terminal"""
    os.system('cls' if os.name == 'nt' else 'clear')

def exibir_menu_principal():
    """Exibe o menu principal de seleção de simulados"""
    limpar_tela()
    print("="*80)
    print("🎯 SIMULADOS CNU 2025 - BLOCO 9 (INTERMEDIÁRIO - REGULAÇÃO)")
    print("="*80)
    print("📝 Banca: FGV | ⏰ Tempo: 90 min | 📚 Questões: 30 cada")
    print(f"📅 Hoje: {datetime.now().strftime('%d/%m/%Y %H:%M')}")

    print("\n🔹 SIMULADOS DISPONÍVEIS:")
    print("-" * 60)
    print("2️⃣  SIMULADO V2 - ANTAQ, ANTT, AIR, Universalização")
    print("3️⃣  SIMULADO V3 - FUST, ONS, Desverticalização, ACR")
    print("4️⃣  SIMULADO V4 - ANAC, ANS, ANCINE, Regulação por Incentivos")
    print("5️⃣  SIMULADO V5 - SUSEP, Price Cap, Unbundling, Fator X")
    print()
    print("📊 OUTRAS OPÇÕES:")
    print("I️⃣  Informações sobre os simulados")
    print("R️⃣  Requisitos do sistema")
    print("S️⃣  Sair")

    print("\n" + "="*80)

def exibir_informacoes():
    """Exibe informações detalhadas sobre os simulados"""
    limpar_tela()
    print("="*80)
    print("📚 INFORMAÇÕES SOBRE OS SIMULADOS")
    print("="*80)

    info_simulados = {
        "V2": {
            "foco": "ANTAQ, ANTT, AIR, Universalização",
            "topicos": [
                "• ANTAQ - Agência Nacional de Transportes Aquaviários",
                "• ANTT - Agência Nacional de Transportes Terrestres",
                "• Análises de Impacto Regulatório (AIR)",
                "• Universalização de serviços públicos",
                "• Modicidade tarifária e regime híbrido"
            ]
        },
        "V3": {
            "foco": "FUST, ONS, Desverticalização, ACR",
            "topicos": [
                "• FUST - Fundo de Universalização das Telecomunicações", 
                "• ONS - Operador Nacional do Sistema Elétrico",
                "• Desverticalização do setor elétrico",
                "• ACR - Ambiente de Contratação Regulada",
                "• Portabilidade numérica e CHT"
            ]
        },
        "V4": {
            "foco": "ANAC, ANS, ANCINE, Regulação por Incentivos",
            "topicos": [
                "• ANAC - Agência Nacional de Aviação Civil",
                "• ANS - Agência Nacional de Saúde Suplementar",
                "• ANCINE - Agência Nacional do Cinema",
                "• Regulação por incentivos e separação estrutural",
                "• Livre acesso e período tarifário"
            ]
        },
        "V5": {
            "foco": "SUSEP, Price Cap, Unbundling, Fator X", 
            "topicos": [
                "• SUSEP - Superintendência de Seguros Privados",
                "• Price cap e regulação de preços máximos",
                "• Unbundling e separação de atividades",
                "• Fator X e ganhos de produtividade",
                "• Dessimetria regulatória e captura"
            ]
        }
    }

    for versao, dados in info_simulados.items():
        print(f"\n🔸 SIMULADO {versao}")
        print(f"📋 Foco: {dados['foco']}")
        print("📖 Principais tópicos:")
        for topico in dados['topicos']:
            print(f"   {topico}")
        print("-" * 60)

    print("\n📊 ESTRUTURA DE CADA SIMULADO:")
    print("• 5 questões de Língua Portuguesa")
    print("• 5 questões de Matemática")
    print("• 5 questões de Noções de Direito") 
    print("• 5 questões de Realidade Brasileira")
    print("• 10 questões de Conhecimentos Específicos - Regulação")

    input("\n📖 Pressione ENTER para voltar ao menu principal...")

def exibir_requisitos():
    """Exibe requisitos do sistema"""
    limpar_tela()
    print("="*80)
    print("⚙️  REQUISITOS DO SISTEMA")
    print("="*80)

    print("\n📋 ARQUIVOS NECESSÁRIOS:")
    arquivos_necessarios = [
        "simulado_base.py",
        "simulado_v2.py", 
        "simulado_v3.py",
        "simulado_v4.py",
        "simulado_v5.py",
        "Simulado_Regulacao_V2.csv",
        "Simulado_Regulacao_V3.csv",
        "Simulado_Regulacao_V4.csv", 
        "Simulado_Regulacao_V5.csv"
    ]

    for arquivo in arquivos_necessarios:
        existe = "✅" if os.path.exists(arquivo) else "❌"
        print(f"{existe} {arquivo}")

    print("\n💻 DEPENDÊNCIAS PYTHON:")
    print("✅ pandas (pip install pandas)")
    print("✅ time (biblioteca padrão)")
    print("✅ os (biblioteca padrão)")
    print("✅ datetime (biblioteca padrão)")

    print("\n🚀 COMO EXECUTAR:")
    print("1. Certifique-se de que todos os arquivos estão no mesmo diretório")
    print("2. Execute: python menu_simulados.py")
    print("3. Ou execute diretamente: python simulado_v2.py (por exemplo)")

    print("\n🎯 FUNCIONALIDADES:")
    print("• ⏰ Cronômetro de 90 minutos")
    print("• 📊 Acompanhamento de progresso em tempo real")
    print("• 🔄 Navegação livre entre questões")
    print("• 📋 Revisão de respostas")
    print("• 📈 Relatório detalhado de desempenho")
    print("• 🔍 Gabarito comentado")

    input("\n⚙️  Pressione ENTER para voltar ao menu principal...")

def executar_simulado(versao):
    """Executa o simulado selecionado"""
    simulados = {
        "2": ("../data/Simulado_Regulacao_V2.csv", "VERSÃO 2"),
        "3": ("../data/Simulado_Regulacao_V3.csv", "VERSÃO 3"), 
        "4": ("../data/Simulado_Regulacao_V4.csv", "VERSÃO 4"),
        "5": ("../data/Simulado_Regulacao_V5.csv", "VERSÃO 5")
    }

    if versao in simulados:
        arquivo_csv, nome_versao = simulados[versao]

        # Verificar se arquivo existe
        if not os.path.exists(arquivo_csv):
            limpar_tela()
            print("="*80)
            print("❌ ERRO: ARQUIVO NÃO ENCONTRADO")
            print("="*80)
            print(f"\n🔍 O arquivo '{arquivo_csv}' não foi encontrado.")
            print("\n📋 Verifique se todos os arquivos CSV estão no diretório:")
            print("• ../data/Simulado_Regulacao_V2.csv")
            print("• ../data/Simulado_Regulacao_V3.csv") 
            print("• ../data/Simulado_Regulacao_V4.csv")
            print("• ../data/Simulado_Regulacao_V5.csv")
            input("\n❌ Pressione ENTER para voltar ao menu...")
            return

        # Inicializar e executar simulado
        simulado = SimuladoCNU(arquivo_csv, nome_versao)
        if len(simulado.questoes) > 0:
            simulado.iniciar_simulado()
        else:
            print("❌ Erro ao carregar questões do simulado.")
            input("Pressione ENTER para continuar...")

def main():
    """Função principal do menu"""
    while True:
        exibir_menu_principal()

        opcao = input("\n👉 Escolha uma opção: ").strip().upper()

        if opcao in ["2", "3", "4", "5"]:
            executar_simulado(opcao)
        elif opcao == "I":
            exibir_informacoes()
        elif opcao == "R":
            exibir_requisitos()
        elif opcao == "S":
            limpar_tela()
            print("👋 Obrigado por usar os Simulados CNU 2025!")
            print("📚 Bons estudos e sucesso na prova!")
            break
        else:
            print("❌ Opção inválida! Use 2, 3, 4, 5, I, R ou S")
            input("Pressione ENTER para continuar...")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n👋 Simulado interrompido pelo usuário.")
        print("📚 Continue estudando para o CNU 2025!")
    except Exception as e:
        print(f"\n❌ Erro inesperado: {e}")
        input("Pressione ENTER para sair...")

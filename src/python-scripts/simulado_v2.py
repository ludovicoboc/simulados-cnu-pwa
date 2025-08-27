#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SIMULADO CNU 2025 - VERSÃO 2
BLOCO 9 (REGULAÇÃO) - ANTAQ, ANTT, AIR, Universalização
"""

from simulado_base import SimuladoCNU

def main():
    """Executa o Simulado V2"""
    print("🚀 Carregando Simulado V2...")
    
    # Instanciar simulado com arquivo específico
    simulado = SimuladoCNU("../data/Simulado_Regulacao_V2.csv", "VERSÃO 2 - ANTAQ, ANTT, AIR")
    
    # Verificar se carregou corretamente
    if len(simulado.questoes) == 0:
        print("❌ Erro: Não foi possível carregar as questões do Simulado V2.")
        print("🔍 Verifique se o arquivo '../data/Simulado_Regulacao_V2.csv' existe.")
        input("Pressione ENTER para sair...")
        return
    
    # Iniciar simulado
    simulado.iniciar_simulado()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n👋 Simulado V2 interrompido pelo usuário.")
    except Exception as e:
        print(f"\n❌ Erro inesperado no Simulado V2: {e}")
        input("Pressione ENTER para sair...")
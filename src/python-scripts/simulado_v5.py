#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SIMULADO CNU 2025 - VERSÃO 5
BLOCO 9 (REGULAÇÃO) - SUSEP, Price Cap, Unbundling, Fator X
"""

from simulado_base import SimuladoCNU

def main():
    """Executa o Simulado V5"""
    print("🚀 Carregando Simulado V5...")
    
    # Instanciar simulado com arquivo específico
    simulado = SimuladoCNU("../data/Simulado_Regulacao_V5.csv", "VERSÃO 5 - SUSEP, Price Cap")
    
    # Verificar se carregou corretamente
    if len(simulado.questoes) == 0:
        print("❌ Erro: Não foi possível carregar as questões do Simulado V5.")
        print("🔍 Verifique se o arquivo '../data/Simulado_Regulacao_V5.csv' existe.")
        input("Pressione ENTER para sair...")
        return
    
    # Iniciar simulado
    simulado.iniciar_simulado()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n👋 Simulado V5 interrompido pelo usuário.")
    except Exception as e:
        print(f"\n❌ Erro inesperado no Simulado V5: {e}")
        input("Pressione ENTER para sair...")
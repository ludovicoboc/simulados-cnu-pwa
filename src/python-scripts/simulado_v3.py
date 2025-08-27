#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SIMULADO CNU 2025 - VERSÃO 3
BLOCO 9 (REGULAÇÃO) - FUST, ONS, Desverticalização, ACR
"""

from simulado_base import SimuladoCNU

def main():
    """Executa o Simulado V3"""
    print("🚀 Carregando Simulado V3...")
    
    # Instanciar simulado com arquivo específico
    simulado = SimuladoCNU("../data/Simulado_Regulacao_V3.csv", "VERSÃO 3 - FUST, ONS, ACR")
    
    # Verificar se carregou corretamente
    if len(simulado.questoes) == 0:
        print("❌ Erro: Não foi possível carregar as questões do Simulado V3.")
        print("🔍 Verifique se o arquivo '../data/Simulado_Regulacao_V3.csv' existe.")
        input("Pressione ENTER para sair...")
        return
    
    # Iniciar simulado
    simulado.iniciar_simulado()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n👋 Simulado V3 interrompido pelo usuário.")
    except Exception as e:
        print(f"\n❌ Erro inesperado no Simulado V3: {e}")
        input("Pressione ENTER para sair...")
#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SIMULADO CNU 2025 - VERSÃO 4
BLOCO 9 (REGULAÇÃO) - ANAC, ANS, ANCINE, Regulação por Incentivos
"""

from simulado_base import SimuladoCNU

def main():
    """Executa o Simulado V4"""
    print("🚀 Carregando Simulado V4...")
    
    # Instanciar simulado com arquivo específico
    simulado = SimuladoCNU("../data/Simulado_Regulacao_V4.csv", "VERSÃO 4 - ANAC, ANS, ANCINE")
    
    # Verificar se carregou corretamente
    if len(simulado.questoes) == 0:
        print("❌ Erro: Não foi possível carregar as questões do Simulado V4.")
        print("🔍 Verifique se o arquivo '../data/Simulado_Regulacao_V4.csv' existe.")
        input("Pressione ENTER para sair...")
        return
    
    # Iniciar simulado
    simulado.iniciar_simulado()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n👋 Simulado V4 interrompido pelo usuário.")
    except Exception as e:
        print(f"\n❌ Erro inesperado no Simulado V4: {e}")
        input("Pressione ENTER para sair...")
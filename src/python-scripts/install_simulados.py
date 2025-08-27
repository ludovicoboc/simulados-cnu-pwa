#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
INSTALADOR DE DEPENDÊNCIAS - SIMULADOS CNU 2025
Script para verificar e instalar dependências necessárias
"""

import subprocess
import sys
import os

def verificar_python():
    """Verifica versão do Python"""
    version = sys.version_info
    print(f"🐍 Python {version.major}.{version.minor}.{version.micro}")

    if version.major < 3 or (version.major == 3 and version.minor < 6):
        print("❌ Python 3.6+ é necessário!")
        return False

    print("✅ Versão do Python compatível")
    return True

def instalar_pandas():
    """Instala pandas se necessário"""
    try:
        import pandas
        print("✅ pandas já instalado")
        return True
    except ImportError:
        print("📦 Instalando pandas...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "pandas"])
            print("✅ pandas instalado com sucesso!")
            return True
        except subprocess.CalledProcessError:
            print("❌ Erro ao instalar pandas")
            return False

def verificar_arquivos():
    """Verifica se todos os arquivos necessários existem"""
    arquivos_necessarios = [
        "simulado_base.py",
        "simulado_v2.py", 
        "simulado_v3.py",
        "simulado_v4.py",
        "simulado_v5.py",
        "../data/Simulado_Regulacao_V2.csv",
        "../data/Simulado_Regulacao_V3.csv",
        "../data/Simulado_Regulacao_V4.csv", 
        "../data/Simulado_Regulacao_V5.csv"
    ]

    print("\n📋 Verificando arquivos necessários:")
    todos_presentes = True

    for arquivo in arquivos_necessarios:
        existe = os.path.exists(arquivo)
        status = "✅" if existe else "❌"
        print(f"{status} {arquivo}")
        if not existe:
            todos_presentes = False

    return todos_presentes

def main():
    print("="*60)
    print("🔧 INSTALADOR - SIMULADOS CNU 2025")
    print("="*60)

    # Verificar Python
    if not verificar_python():
        input("\nPressione ENTER para sair...")
        return

    # Instalar pandas
    if not instalar_pandas():
        input("\nPressione ENTER para sair...")
        return

    # Verificar arquivos
    if verificar_arquivos():
        print("\n🎉 INSTALAÇÃO CONCLUÍDA!")
        print("✅ Todos os arquivos necessários estão presentes")
        print("✅ Dependências instaladas")
        print("\n🚀 Para iniciar os simulados, execute:")
        print("   python menu_simulados.py")
    else:
        print("\n⚠️  ATENÇÃO: Alguns arquivos estão faltando!")
        print("🔍 Certifique-se de que todos os arquivos estão no mesmo diretório")

    input("\nPressione ENTER para sair...")

if __name__ == "__main__":
    main()

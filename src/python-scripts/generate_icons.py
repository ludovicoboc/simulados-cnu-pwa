#!/usr/bin/env python3
"""
CNU 2025 - Gerador de Ícones para PWA Android
Gera todos os ícones necessários nos tamanhos corretos para Android
"""

from PIL import Image, ImageDraw, ImageFont
import os
import math

# Configurações dos ícones
ICON_SIZES = [72, 96, 128, 144, 152, 192, 384, 512]
MASKABLE_SIZES = [192, 512]
SHORTCUT_SIZE = 96

# Cores do tema
COLORS = {
    'primary': '#1e40af',      # Azul principal
    'background': '#f8fafc',   # Fundo claro
    'text': '#ffffff',         # Texto branco
    'accent': '#3b82f6'        # Azul accent
}

def create_base_icon(size, text="📚", bg_color=COLORS['primary'], is_maskable=False):
    """Criar ícone base com emoji e texto"""
    # Padding para ícones maskable (safe zone)
    padding = int(size * 0.1) if is_maskable else 0
    inner_size = size - (padding * 2)
    
    # Criar imagem com transparência
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Círculo de fundo
    circle_margin = padding + 2
    draw.ellipse([circle_margin, circle_margin, size - circle_margin, size - circle_margin], 
                 fill=bg_color)
    
    # Adicionar emoji/texto central
    try:
        # Tentar usar fonte do sistema
        font_size = int(inner_size * 0.4)
        font = ImageFont.truetype("seguiemj.ttf", font_size)  # Windows emoji font
    except:
        try:
            font = ImageFont.truetype("arial.ttf", font_size)
        except:
            font = ImageFont.load_default()
    
    # Calcular posição central do texto
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    text_x = (size - text_width) // 2
    text_y = (size - text_height) // 2 - int(size * 0.05)  # Ajuste vertical
    
    # Desenhar texto
    draw.text((text_x, text_y), text, font=font, fill=COLORS['text'])
    
    # Adicionar texto "CNU" se houver espaço
    if size >= 144:
        try:
            small_font_size = int(inner_size * 0.15)
            small_font = ImageFont.truetype("arial.ttf", small_font_size)
        except:
            small_font = ImageFont.load_default()
        
        cnu_text = "CNU"
        bbox = draw.textbbox((0, 0), cnu_text, font=small_font)
        cnu_width = bbox[2] - bbox[0]
        
        cnu_x = (size - cnu_width) // 2
        cnu_y = text_y + text_height + int(size * 0.05)
        
        if cnu_y + bbox[3] - bbox[1] < size - padding - 10:
            draw.text((cnu_x, cnu_y), cnu_text, font=small_font, fill=COLORS['text'])
    
    return img

def create_shortcut_icon(size, emoji, bg_color, filename):
    """Criar ícone para shortcuts específicos"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Fundo circular
    draw.ellipse([2, 2, size-2, size-2], fill=bg_color)
    
    # Emoji central
    try:
        font_size = int(size * 0.5)
        font = ImageFont.truetype("seguiemj.ttf", font_size)
    except:
        try:
            font = ImageFont.truetype("arial.ttf", font_size)
        except:
            font = ImageFont.load_default()
    
    bbox = draw.textbbox((0, 0), emoji, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    text_x = (size - text_width) // 2
    text_y = (size - text_height) // 2
    
    draw.text((text_x, text_y), emoji, font=font, fill=COLORS['text'])
    
    # Salvar ícone
    icon_path = os.path.join('icons', filename)
    img.save(icon_path, 'PNG')
    print(f"✅ Shortcut icon criado: {filename}")

def generate_all_icons():
    """Gerar todos os ícones necessários"""
    print("🎨 Iniciando geração de ícones para CNU 2025 PWA...")
    
    # Criar diretório se não existir
    if not os.path.exists('icons'):
        os.makedirs('icons')
    
    # 1. Ícones principais
    print("\n📱 Gerando ícones principais...")
    for size in ICON_SIZES:
        img = create_base_icon(size)
        filename = f'icon-{size}x{size}.png'
        icon_path = os.path.join('icons', filename)
        img.save(icon_path, 'PNG')
        print(f"✅ Ícone {size}x{size} criado")
    
    # 2. Ícones maskable
    print("\n🎭 Gerando ícones maskable...")
    for size in MASKABLE_SIZES:
        img = create_base_icon(size, is_maskable=True)
        filename = f'maskable-icon-{size}x{size}.png'
        icon_path = os.path.join('icons', filename)
        img.save(icon_path, 'PNG')
        print(f"✅ Ícone maskable {size}x{size} criado")
    
    # 3. Ícones para shortcuts
    print("\n🔗 Gerando ícones para shortcuts...")
    shortcuts = [
        ('🏥', '#059669', 'shortcut-saude-96x96.png'),      # Verde para saúde
        ('⚖️', '#7c3aed', 'shortcut-regulacao-96x96.png'),   # Roxo para regulação  
        ('📊', '#dc2626', 'shortcut-results-96x96.png')      # Vermelho para resultados
    ]
    
    for emoji, color, filename in shortcuts:
        create_shortcut_icon(SHORTCUT_SIZE, emoji, color, filename)
    
    # 4. Ícones adicionais
    print("\n⭐ Gerando ícones adicionais...")
    
    # Badge (pequeno ícone para notificações)
    badge_size = 72
    badge_img = create_base_icon(badge_size, "C", bg_color=COLORS['accent'])
    badge_path = os.path.join('icons', 'badge-72x72.png')
    badge_img.save(badge_path, 'PNG')
    print("✅ Badge 72x72 criado")
    
    # Ícones de ação para notificações
    action_icons = [
        ('▶️', 'action-start.png'),
        ('📈', 'action-progress.png'), 
        ('✖️', 'action-close.png'),
        ('✅', 'checkmark.png'),
        ('❌', 'xmark.png')
    ]
    
    action_size = 48
    for emoji, filename in action_icons:
        action_img = create_base_icon(action_size, emoji, bg_color=COLORS['accent'])
        action_path = os.path.join('icons', filename)
        action_img.save(action_path, 'PNG')
        print(f"✅ Ação {filename} criada")
    
    print(f"\n🎉 Geração concluída! {len(ICON_SIZES) + len(MASKABLE_SIZES) + len(shortcuts) + len(action_icons) + 1} ícones criados.")
    print("📂 Todos os ícones foram salvos no diretório 'icons/'")
    
    # Listar arquivos criados
    print("\n📋 Arquivos criados:")
    icon_files = os.listdir('icons')
    icon_files.sort()
    for i, filename in enumerate(icon_files, 1):
        print(f"   {i:2d}. {filename}")
    
    return True

def generate_favicon():
    """Gerar favicon.ico com múltiplas resoluções"""
    print("\n🌐 Gerando favicon.ico...")
    
    # Criar ícones em diferentes tamanhos para o favicon
    favicon_sizes = [16, 32, 48, 64]
    favicon_images = []
    
    for size in favicon_sizes:
        img = create_base_icon(size, "📚", bg_color=COLORS['primary'])
        favicon_images.append(img)
    
    # Salvar como ICO multi-resolução
    favicon_path = 'favicon.ico'
    favicon_images[0].save(
        favicon_path, 
        format='ICO', 
        sizes=[(size, size) for size in favicon_sizes],
        append_images=favicon_images[1:]
    )
    
    print("✅ favicon.ico criado com múltiplas resoluções")

if __name__ == "__main__":
    try:
        # Verificar se PIL está instalada
        from PIL import Image
        print("✅ PIL/Pillow detectado")
        
        # Gerar todos os ícones
        success = generate_all_icons()
        
        if success:
            # Gerar favicon também
            generate_favicon()
            
            print("\n" + "="*50)
            print("🚀 GERAÇÃO DE ÍCONES CONCLUÍDA COM SUCESSO!")
            print("="*50)
            print("📱 Próximos passos:")
            print("   1. Verificar ícones no diretório 'icons/'")
            print("   2. Testar PWA em dispositivos Android")
            print("   3. Configurar no PWA Builder")
            print("   4. Gerar APK")
        
    except ImportError:
        print("❌ ERRO: PIL/Pillow não está instalado")
        print("💡 Instale com: pip install Pillow")
        print("🔄 Em seguida execute novamente este script")
    
    except Exception as e:
        print(f"❌ ERRO durante a geração: {str(e)}")
        print("🔍 Verifique as permissões do diretório e tente novamente")
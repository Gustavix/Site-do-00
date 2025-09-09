#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Servidor HTTP simples para servir arquivos estáticos
Desenvolvido para o site pessoal
"""

import http.server
import socketserver
import webbrowser
import os
import sys
from pathlib import Path

# Configurações do servidor
PORT = 8000
HOST = 'localhost'

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    """Handler personalizado para servir arquivos com CORS e MIME types corretos"""
    
    def end_headers(self):
        # Adiciona headers CORS para desenvolvimento
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()
    
    def guess_type(self, path):
        """Sobrescreve o método para melhor detecção de MIME types"""
        mimetype, encoding = super().guess_type(path)
        
        # Melhora a detecção de tipos de arquivo
        if path.endswith('.js'):
            return 'application/javascript'
        elif path.endswith('.css'):
            return 'text/css'
        elif path.endswith('.html'):
            return 'text/html'
        elif path.endswith('.json'):
            return 'application/json'
        
        return mimetype

def check_files():
    """Verifica se todos os arquivos necessários existem"""
    required_files = ['index.html', 'styles.css', 'script.js']
    missing_files = []
    
    for file in required_files:
        if not os.path.exists(file):
            missing_files.append(file)
    
    if missing_files:
        print(f"❌ Arquivos não encontrados: {', '.join(missing_files)}")
        print("Certifique-se de que todos os arquivos estão na mesma pasta do servidor.")
        return False
    
    return True

def start_server():
    """Inicia o servidor HTTP"""
    print("🚀 Iniciando servidor local...")
    print(f"📁 Diretório: {os.getcwd()}")
    print(f"🌐 URL: http://{HOST}:{PORT}")
    print("=" * 50)
    
    # Verifica se os arquivos existem
    if not check_files():
        return False
    
    try:
        # Cria o servidor
        with socketserver.TCPServer((HOST, PORT), CustomHTTPRequestHandler) as httpd:
            print(f"✅ Servidor rodando em http://{HOST}:{PORT}")
            print("📝 Pressione Ctrl+C para parar o servidor")
            print("=" * 50)
            
            # Tenta abrir o navegador automaticamente
            try:
                webbrowser.open(f'http://{HOST}:{PORT}')
                print("🌐 Abrindo navegador...")
            except Exception as e:
                print(f"⚠️  Não foi possível abrir o navegador automaticamente: {e}")
                print(f"   Acesse manualmente: http://{HOST}:{PORT}")
            
            print()
            
            # Inicia o servidor
            httpd.serve_forever()
            
    except OSError as e:
        if e.errno == 10048:  # Porta já em uso no Windows
            print(f"❌ Erro: Porta {PORT} já está em uso!")
            print("   Tente fechar outros servidores ou altere a porta no código.")
        elif e.errno == 98:  # Porta já em uso no Linux/Mac
            print(f"❌ Erro: Porta {PORT} já está em uso!")
            print("   Tente fechar outros servidores ou altere a porta no código.")
        else:
            print(f"❌ Erro ao iniciar servidor: {e}")
        return False
    except KeyboardInterrupt:
        print("\n🛑 Servidor interrompido pelo usuário")
        return True
    except Exception as e:
        print(f"❌ Erro inesperado: {e}")
        return False

def main():
    """Função principal"""
    print("🌐 Servidor Local - Site Pessoal")
    print("=" * 50)
    
    # Verifica se está no diretório correto
    if not os.path.exists('index.html'):
        print("❌ Arquivo index.html não encontrado!")
        print("   Certifique-se de executar este script na pasta do projeto.")
        input("Pressione Enter para sair...")
        return
    
    # Inicia o servidor
    success = start_server()
    
    if not success:
        input("Pressione Enter para sair...")

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
import os
import sys
from http.server import HTTPServer, SimpleHTTPRequestHandler
import socketserver

# 确保在正确的目录中启动
script_dir = os.path.dirname(os.path.abspath(__file__))
os.chdir(script_dir)

print(f"当前工作目录: {os.getcwd()}")
print(f"index.html存在: {os.path.exists('index.html')}")

PORT = 8084

class MyHTTPRequestHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

if __name__ == "__main__":
    with socketserver.TCPServer(("", PORT), MyHTTPRequestHandler) as httpd:
        print(f"服务器启动在端口 {PORT}")
        print(f"访问地址: http://localhost:{PORT}")
        print(f"当前目录文件: {os.listdir('.')}")
        httpd.serve_forever()
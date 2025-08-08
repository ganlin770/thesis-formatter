#!/bin/bash

# 公文格式转换工具 - EdgeOne MCP 部署打包脚本
# 使用方法: chmod +x package.sh && ./package.sh

echo "🚀 开始打包公文格式转换工具..."

# 创建部署目录
DEPLOY_DIR="deploy_package"
rm -rf $DEPLOY_DIR
mkdir -p $DEPLOY_DIR

echo "📦 复制核心文件..."

# 复制核心文件
cp index.html $DEPLOY_DIR/
cp styles.css $DEPLOY_DIR/
cp script.js $DEPLOY_DIR/
cp README.md $DEPLOY_DIR/
cp deploy.json $DEPLOY_DIR/
cp DEPLOYMENT.md $DEPLOY_DIR/

# 创建版本信息文件
echo "📋 生成版本信息..."
cat > $DEPLOY_DIR/version.json << EOF
{
  "name": "公文格式自动转换工具",
  "version": "1.1.0",
  "buildTime": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "features": [
    "Word文档上传转换",
    "智能内容识别", 
    "拖拽上传支持",
    "标准公文格式化",
    "实时预览",
    "多格式导出"
  ],
  "techStack": [
    "HTML5",
    "CSS3", 
    "JavaScript",
    "docx.js",
    "mammoth.js",
    "html2pdf.js"
  ]
}
EOF

# 创建.gitignore文件
echo "🔧 创建.gitignore..."
cat > $DEPLOY_DIR/.gitignore << EOF
# 部署临时文件
*.tmp
*.log
.DS_Store
Thumbs.db

# 开发文件
node_modules/
.vscode/
.idea/

# 用户上传的测试文件
uploads/
temp/
EOF

# 验证文件完整性
echo "✅ 验证文件完整性..."
REQUIRED_FILES=("index.html" "styles.css" "script.js" "README.md" "deploy.json" "DEPLOYMENT.md")

for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$DEPLOY_DIR/$file" ]; then
        echo "   ✓ $file"
    else
        echo "   ✗ $file 缺失!"
        exit 1
    fi
done

# 创建压缩包
echo "📦 创建部署压缩包..."
cd $DEPLOY_DIR
zip -r ../official-doc-formatter-deploy.zip . > /dev/null
cd ..

# 计算文件大小
PACKAGE_SIZE=$(du -h official-doc-formatter-deploy.zip | cut -f1)

echo "
🎉 打包完成！

📦 部署包信息:
   文件名: official-doc-formatter-deploy.zip
   大小: $PACKAGE_SIZE
   包含文件: ${#REQUIRED_FILES[@]} 个核心文件

🚀 下一步部署到EdgeOne MCP:
   1. 登录腾讯云EdgeOne控制台
   2. 创建新站点 > 选择静态网站托管
   3. 上传 official-doc-formatter-deploy.zip
   4. 配置域名和SSL证书
   5. 启用CDN加速

📖 详细部署指南请查看: DEPLOYMENT.md

🌟 功能特点:
   ✅ Word文档智能上传转换
   ✅ 拖拽操作支持
   ✅ 标准公文格式化
   ✅ 实时预览功能
   ✅ 多格式导出 (Word/PDF)
   ✅ 移动端完美适配
   ✅ 企业级安全性

祝您部署顺利！🎊
"

# 清理临时目录
rm -rf $DEPLOY_DIR

echo "🧹 清理完成，部署包已准备就绪！"
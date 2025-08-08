# EdgeOne MCP 部署指南

本指南将帮助您将公文格式自动转换工具部署到腾讯云EdgeOne MCP平台。

## 🚀 快速部署

### 方法一：一键部署（推荐）

1. **准备文件**
   ```bash
   # 确保所有文件在同一目录
   official-doc-formatter/
   ├── index.html
   ├── styles.css
   ├── script.js
   ├── README.md
   ├── deploy.json
   └── DEPLOYMENT.md
   ```

2. **登录EdgeOne MCP控制台**
   - 访问：https://console.cloud.tencent.com/edgeone
   - 登录腾讯云账号

3. **创建新站点**
   - 点击"添加站点"
   - 选择"静态网站托管"
   - 填写站点名称："公文格式转换工具"

4. **上传文件**
   - 选择"文件上传"方式
   - 拖拽整个项目文件夹到上传区域
   - 等待上传完成

5. **配置域名**
   - 使用分配的默认域名，或绑定自定义域名
   - 启用HTTPS（自动SSL证书）

### 方法二：Git同步部署

1. **创建Git仓库**
   ```bash
   git init
   git add .
   git commit -m "公文格式转换工具初始版本"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **配置EdgeOne MCP**
   - 选择"Git仓库"部署方式
   - 连接您的Git仓库
   - 设置自动部署分支为`main`

## ⚙️ 部署配置

### 环境变量设置

无需特殊环境变量，工具完全基于前端技术。

### 构建设置

```json
{
  "buildCommand": "",
  "outputDirectory": "./",
  "installCommand": "",
  "framework": "static"
}
```

### 域名配置

```javascript
// 建议域名配置
主域名: doc-formatter.yourdomain.com
备用域名: 使用EdgeOne分配的默认域名
```

## 🔧 高级配置

### 1. CDN加速配置

```json
{
  "cache": {
    "rules": [
      {
        "pattern": "**/*.js",
        "ttl": 86400
      },
      {
        "pattern": "**/*.css", 
        "ttl": 86400
      },
      {
        "pattern": "**/*.html",
        "ttl": 3600
      }
    ]
  }
}
```

### 2. 安全头配置

```json
{
  "headers": [
    {
      "key": "X-Content-Type-Options",
      "value": "nosniff"
    },
    {
      "key": "X-Frame-Options", 
      "value": "DENY"
    },
    {
      "key": "X-XSS-Protection",
      "value": "1; mode=block"
    }
  ]
}
```

### 3. 压缩优化

```json
{
  "compression": {
    "gzip": true,
    "brotli": true,
    "minify": {
      "html": true,
      "css": true,
      "js": true
    }
  }
}
```

## 🌐 访问配置

### URL重写规则

```json
{
  "routes": [
    {
      "src": "/",
      "dest": "/index.html"
    },
    {
      "src": "/docs/(.*)",
      "dest": "/README.html"
    }
  ]
}
```

### HTTPS强制跳转

```json
{
  "redirects": [
    {
      "source": "http://*",
      "destination": "https://:host*",
      "permanent": true
    }
  ]
}
```

## 📊 监控和分析

### 1. 性能监控

- 启用EdgeOne性能监控
- 配置访问日志分析
- 设置告警规则

### 2. 用户行为分析

```javascript
// 可选：集成腾讯云分析
const analytics = {
  trackEvent: (event, data) => {
    // 发送事件到腾讯云分析
    console.log('Analytics:', event, data);
  }
};
```

## 🔍 故障排除

### 常见问题

1. **CDN资源加载失败**
   ```javascript
   // 解决方案：使用多个CDN源
   const cdnSources = [
     'https://cdnjs.cloudflare.com',
     'https://cdn.jsdelivr.net',
     'https://unpkg.com'
   ];
   ```

2. **字体文件404错误**
   ```css
   /* 解决方案：使用系统字体降级 */
   font-family: 'CustomFont', 'PingFang SC', 'Microsoft YaHei', sans-serif;
   ```

3. **移动端兼容性问题**
   ```css
   /* 解决方案：增强移动端适配 */
   @media (max-width: 768px) {
     .upload-area { font-size: 14px; }
   }
   ```

### 性能优化建议

1. **启用HTTP/2**
2. **配置合适的缓存策略**
3. **开启Gzip/Brotli压缩**
4. **使用WebP图片格式**
5. **延迟加载非关键资源**

## 📈 版本更新

### 自动更新流程

```bash
# 1. 更新代码
git add .
git commit -m "更新功能：新增XXX"
git push

# 2. EdgeOne自动构建部署
# 3. 验证部署结果
curl -I https://your-domain.com
```

### 回滚操作

```javascript
// EdgeOne控制台 > 部署历史 > 选择版本 > 回滚
```

## 🎯 部署后验证

### 功能测试清单

- [ ] 页面正常加载
- [ ] Word文档上传功能正常
- [ ] 格式预览功能正常  
- [ ] Word导出功能正常
- [ ] PDF导出功能正常
- [ ] 移动端适配正常
- [ ] HTTPS证书有效
- [ ] CDN加速生效

### 性能指标

- **首屏加载时间**: < 2秒
- **交互响应时间**: < 500ms
- **文件上传处理**: < 3秒（1MB文件）
- **导出生成时间**: < 5秒

---

## 📞 技术支持

如果在部署过程中遇到问题：

1. 查看EdgeOne MCP文档
2. 检查浏览器控制台错误
3. 联系技术支持

**部署成功后，您的公文格式转换工具将具备企业级的稳定性和性能！** 🎉
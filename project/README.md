# 江西财经大学毕业论文封面模板

这是一个基于 React + TypeScript + Vite 构建的江西财经大学现代经济管理学院毕业论文封面模板项目。

## 功能特点

- 📄 完整的毕业论文封面模板
- 📋 诚信承诺书表单
- 🖨️ 支持打印优化
- 📱 响应式设计
- 🎨 精确还原原始文档样式

## 项目结构

```
├── src/
│   ├── App.tsx          # 主应用组件
│   ├── main.tsx         # 应用入口
│   ├── index.css        # 全局样式
│   └── vite-env.d.ts    # TypeScript 类型定义
├── public/              # 静态资源
├── index.html           # HTML 模板
├── package.json         # 项目配置
├── vite.config.ts       # Vite 配置
├── tailwind.config.js   # Tailwind CSS 配置
└── tsconfig.json        # TypeScript 配置
```

## 安装和运行

1. 安装依赖：
```bash
npm install
```

2. 启动开发服务器：
```bash
npm run dev
```

3. 构建生产版本：
```bash
npm run build
```

4. 预览生产版本：
```bash
npm run preview
```

## 技术栈

- **React 18** - 用户界面库
- **TypeScript** - 类型安全的 JavaScript
- **Vite** - 快速的构建工具
- **Tailwind CSS** - 实用优先的 CSS 框架
- **ESLint** - 代码质量检查

## 样式说明

- 使用宋体字体以符合学术文档规范
- 支持打印样式优化
- 响应式布局适配不同屏幕尺寸
- 精确的表格布局和表单设计

## 使用说明

1. 打开应用后可以看到完整的论文封面模板
2. 包含学生信息填写区域（姓名、学号、专业等）
3. 下方包含诚信承诺书表单
4. 支持浏览器打印功能，自动分页显示

## 自定义修改

如需修改样式或内容，主要文件：
- `src/App.tsx` - 主要内容和布局
- `src/index.css` - 样式定义
- `tailwind.config.js` - Tailwind 配置

## 许可证

MIT License
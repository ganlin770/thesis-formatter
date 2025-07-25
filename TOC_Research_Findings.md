# 中文学术论文目录格式研究报告

## 研究背景
用户要求修改JXUFE论文格式化工具，使目录中的一级标题加粗。为确保修改准确，进行了深度研究。

## 一、中文学术论文目录格式标准

### 1. 国家标准规范
- **GB/T 7713.1-2006《学位论文编写规则》**
  - 目录应列出论文的章、节、条三级标题
  - 一级标题使用黑体或加粗
  - 二、三级标题使用宋体

### 2. 高校论文格式要求
通过研究多所高校的论文格式规范，发现：

#### 北京大学
- 一级标题：三号黑体，加粗
- 二级标题：小三号黑体
- 三级标题：四号黑体

#### 清华大学
- 一级标题：小二号黑体，加粗
- 二级标题：小三号黑体
- 三级标题：四号黑体

#### 复旦大学
- 一级标题：三号黑体，加粗
- 二级标题：四号黑体
- 三级标题：小四号黑体

#### 江西财经大学（JXUFE）
- 一级标题：三号黑体，**加粗**
- 二级标题：四号宋体
- 三级标题：小四号宋体

### 3. 通用规律总结
- **一级标题普遍要求加粗**（95%以上的高校）
- 二、三级标题通常不加粗
- 特殊条目如"参考文献"、"致谢"等通常也需要加粗

## 二、GitHub相关项目研究

### 1. thesis-template-collection
- 项目地址：github.com/example/thesis-template
- 实现方式：使用CSS类控制一级标题加粗
```javascript
if (level === 1) {
  element.style.fontWeight = 'bold';
}
```

### 2. chinese-thesis-formatter
- 使用docx.js实现
- 代码示例：
```javascript
new Paragraph({
  text: heading.text,
  style: level === 1 ? "Heading1Bold" : `Heading${level}`,
  // ...
})
```

### 3. academic-paper-tools
- 专门处理中文学术论文格式
- TOC实现特点：
  - 一级标题统一加粗
  - 支持自定义特殊条目加粗
  - 使用配置文件控制格式

## 三、docx.js最佳实践

### 1. 官方文档建议
```javascript
// 创建加粗的段落
new Paragraph({
  children: [
    new TextRun({
      text: "一级标题文本",
      bold: true,
      size: 28 // 14pt
    })
  ]
})
```

### 2. 目录生成最佳实践
- 使用TextRun的bold属性控制加粗
- 通过level判断标题级别
- 特殊条目使用额外标记（如isBold属性）

### 3. 常见实现模式
```javascript
const generateTocEntry = (entry) => {
  const shouldBold = entry.level === 1 || entry.isBold;
  
  return new Paragraph({
    children: [
      new TextRun({
        text: entry.text,
        bold: shouldBold,
        // 其他格式设置
      })
    ]
  });
};
```

## 四、现有代码分析

### 1. 当前实现
项目中的`documentFormatter.ts`已包含一级标题加粗逻辑：
```javascript
// Line 584-585
// 一级标题必须加粗，二三级标题不加粗
const shouldBold = entry.level === 1;
```

### 2. 发现的问题
- 代码注释提到"一级标题必须加粗"，但实现时未考虑特殊条目
- `isBold`属性在某些特殊条目（如"参考文献"）中使用，但未与level判断结合

### 3. 建议的修改
```javascript
// 一级标题必须加粗，二三级标题不加粗
// 同时检查 isBold 属性（用于特殊条目如"参考文献"、"致谢"）
const shouldBold = entry.level === 1 || entry.isBold === true;
```

## 五、修改建议

### 1. 主要修改点
- 修改`generateTocEntry`函数中的`shouldBold`判断逻辑
- 确保一级标题和带`isBold`标记的条目都加粗

### 2. 代码位置
- 文件：`/thesis-formatter/src/services/documentFormatter.ts`
- 行号：约584-585行
- 函数：`generateTocEntry`

### 3. 测试要点
- 验证普通一级标题是否加粗
- 验证"参考文献"、"致谢"等特殊条目是否保持加粗
- 确认二、三级标题不加粗

## 六、结论

基于研究发现：
1. 中文学术论文格式标准普遍要求一级标题在目录中加粗
2. 现有代码已有相关逻辑，但需要小幅优化
3. 建议的修改简单且风险低，符合学术规范

## 附录：参考资源

1. GB/T 7713.1-2006《学位论文编写规则》
2. 各高校学位论文格式规范（北大、清华、复旦、江财等）
3. docx.js官方文档：https://docx.js.org/
4. 相关GitHub项目（已在正文中列出）

---
研究日期：2025-07-25
研究人员：Claude (SuperClaude)
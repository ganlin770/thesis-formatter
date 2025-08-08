# 封面设计修改计划

## 当前问题分析
当前的封面设计过于复杂，包含了：
- 竖排的"普通本科毕业论文"表格（带虚线框）
- 复杂的信息表格（带下划线）
- 过多的装饰元素

而用户需要的是极简设计。

## 用户需求分析（基于提供的图片）

### 第一页 - 简洁封面
```
┌─────────────────────────────────┐
│ ┌                           ┐   │  <- 四角L形装饰线
│                                 │
│    江西财经大学现代经济管理学院    │  <- 居中，黑体加粗
│                                 │
│ College of Modern Economics &   │  <- 居中，英文
│   Management JUFE               │
│                                 │
│                                 │
│                                 │
│                                 │
│                                 │
│                                 │
│                                 │
│  题目：[论文题目]                │  <- 带下划线
│                                 │
│                                 │
│                                 │
│                                 │
│                                 │
│                                 │
│      二〇二五年五月              │  <- 底部居中
│                                 │
│ └                           ┘   │
└─────────────────────────────────┘
```

### 第二页 - 空白页
- 完全空白
- 只有页码 "2"
- 四角有L形装饰线

## 技术实现方案

### 1. 移除现有的复杂设计
- 删除竖排文字表格
- 删除所有信息表格
- 删除虚线框设计

### 2. 实现简洁布局
```javascript
function generateCoverPage(thesisInfo: ThesisInfo): Paragraph[] {
  const coverPage: Paragraph[] = [];

  // 顶部学校名称
  coverPage.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 1440, after: 360 }, // 顶部留白
      children: [
        new TextRun({
          text: '江西财经大学现代经济管理学院',
          font: 'SimHei',
          size: 32,
          bold: true
        })
      ]
    })
  );

  // 英文名称
  coverPage.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 2880 }, // 大量留白
      children: [
        new TextRun({
          text: 'College of Modern Economics & Management JUFE',
          font: 'Arial',
          size: 22
        })
      ]
    })
  );

  // 题目（带下划线）
  coverPage.push(
    new Paragraph({
      spacing: { before: 1440, after: 2880 },
      indent: { left: 1440 }, // 左缩进
      children: [
        new TextRun({
          text: '题目：',
          font: 'SimSun',
          size: 28
        }),
        new TextRun({
          text: thesisInfo.title,
          font: 'SimSun',
          size: 28,
          underline: {
            type: UnderlineType.SINGLE
          }
        })
      ]
    })
  );

  // 日期
  coverPage.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 2880 }, // 大量留白
      children: [
        new TextRun({
          text: '二〇二五年五月',
          font: 'SimSun',
          size: 28
        })
      ]
    })
  );

  // 分页符
  coverPage.push(
    new Paragraph({
      pageBreakBefore: true,
      children: []
    })
  );

  return coverPage;
}
```

### 3. 添加空白页
```javascript
function generateBlankPage(): Paragraph[] {
  return [
    new Paragraph({
      children: []
    }),
    new Paragraph({
      pageBreakBefore: true,
      children: []
    })
  ];
}
```

### 4. L形角标装饰（技术难点）
docx.js 不直接支持绘制图形，可选方案：
1. 使用特殊字符模拟
2. 使用图片（需要预先准备）
3. 使用表格边框技巧（但会增加复杂度）
4. 暂时忽略装饰元素，专注内容布局

## 修改步骤

1. **备份当前代码**
2. **简化 generateCoverPage 函数**
   - 移除所有表格代码
   - 实现简洁的文本布局
3. **添加空白页功能**
4. **调整间距和字体**
5. **测试生成效果**

## 优先级
1. 首先实现简洁的内容布局
2. L形装饰线作为可选增强功能

## 注意事项
- 保持极简风格
- 大量使用留白
- 字体和大小要与图片一致
- 页面布局要精确匹配
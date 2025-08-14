import { Document, Packer, Paragraph, TextRun, HeadingLevel, TableOfContents, Table, TableRow, TableCell, WidthType, AlignmentType, SectionType, Header, Footer, PageNumber, BorderStyle, LevelFormat, convertInchesToTwip, PageBreak, UnderlineType, ImageRun, ShadingType } from 'docx';
import MarkdownIt from 'markdown-it';

// DeepSeek API 配置
const DEEPSEEK_API_KEY = 'sk-ca9596ce9df040739836cb035a766922';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_MODEL = 'deepseek-r1';

// 字体配置函数 - 解决中文字符乱码问题
function createChineseFontConfig(chineseFont: string, englishFont: string = 'Times New Roman') {
  return {
    ascii: englishFont,        // ASCII字符使用英文字体
    eastAsia: chineseFont,     // 东亚字符（中文）使用中文字体 - 关键配置
    hAnsi: englishFont,        // 高ANSI字符使用英文字体
    cs: chineseFont            // 复杂脚本使用中文字体
  };
}

// 预定义字体配置
const CHINESE_FONTS = {
  // 宋体配置（用于正文）
  SONG: createChineseFontConfig('SimSun'),
  // 黑体配置（用于标题）
  HEI: createChineseFontConfig('SimHei'),
  // 楷体配置（用于特殊场合）
  KAI: createChineseFontConfig('KaiTi')
};

interface ThesisInfo {
  title: string;
  author: string;
  studentId: string;
  major: string;
  supervisor: string;
  university: string;
  college: string;
  date: string;
  keywords: string;
  abstract: string;
  abstractEn?: string;
  keywordsEn?: string;
}

interface DocumentFile {
  file: File;
  type: 'word' | 'markdown';
  content?: string;
  name: string;
  size: number;
}

interface ConversionSettings {
  template: 'jxufe' | 'custom';
  includePageNumbers: boolean;
  includeToc: boolean;
  includeHeader: boolean;
  includeFooter: boolean;
  fontSize: number;
  lineSpacing: number;
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  customTocEntries?: TocEntry[];
}

interface TocEntry {
  title: string;
  level: 1 | 2 | 3;
  pageNumber: number;
  hasNumbering?: boolean;
  numbering?: string; // 添加编号信息，如"1.1"、"2.3"等
  isBold?: boolean; // 是否加粗显示（用于无编号的特殊条目）
}

// 标题提取接口
interface ExtractedHeading {
  title: string;
  level: number;
  numbering?: string;
  originalText: string;
}

interface FormatResult {
  success: boolean;
  blob?: Blob;
  fileName?: string;
  error?: string;
}

export async function formatDocument(
  documentFile: DocumentFile,
  thesisInfo: ThesisInfo,
  settings: ConversionSettings
): Promise<FormatResult> {
  try {
    // 创建文档
    const doc = new Document({
      creator: 'JXUFE Thesis Formatter',
      title: thesisInfo.title,
      description: `江西财经大学毕业论文 - ${thesisInfo.title}`,
      styles: {
        default: {
          heading1: {
            run: {
              size: 32, // 16pt * 2 (docx uses half-points)
              bold: true,
              font: 'SimSun'
            },
            paragraph: {
              spacing: {
                before: 240,
                after: 240
              },
              alignment: AlignmentType.CENTER
            }
          },
          heading2: {
            run: {
              size: 28, // 14pt * 2
              bold: true,
              font: 'SimSun'
            },
            paragraph: {
              spacing: {
                before: 200,
                after: 200
              }
            }
          },
          heading3: {
            run: {
              size: 24, // 12pt * 2
              bold: true,
              font: 'SimSun'
            },
            paragraph: {
              spacing: {
                before: 160,
                after: 160
              }
            }
          },
          document: {
            run: {
              size: 24, // 12pt * 2
              font: 'SimSun'
            },
            paragraph: {
              spacing: {
                line: 440 // 22pt line spacing * 20 (twips)
              }
            }
          }
        },
        paragraphStyles: [
          {
            id: 'TOC1',
            name: 'TOC 1',
            basedOn: 'Normal',
            next: 'Normal',
            run: {
              font: CHINESE_FONTS.SONG,
              size: 24,
              bold: true // 一级标题加粗
            },
            paragraph: {
              spacing: {
                before: 120,
                after: 120,
                line: 300
              }
            }
          },
          {
            id: 'TOC2',
            name: 'TOC 2',
            basedOn: 'Normal',
            next: 'Normal',
            run: {
              font: CHINESE_FONTS.SONG,
              size: 24,
              bold: false // 二级标题不加粗
            },
            paragraph: {
              indent: {
                left: 480
              },
              spacing: {
                before: 80,
                after: 80,
                line: 300
              }
            }
          },
          {
            id: 'TOC3',
            name: 'TOC 3',
            basedOn: 'Normal',
            next: 'Normal',
            run: {
              font: CHINESE_FONTS.SONG,
              size: 24,
              bold: false // 三级标题不加粗
            },
            paragraph: {
              indent: {
                left: 960
              },
              spacing: {
                before: 80,
                after: 80,
                line: 300
              }
            }
          }
        ]
      },
      numbering: {
        config: [
          {
            reference: 'my-numbering',
            levels: [
              {
                level: 0,
                format: LevelFormat.DECIMAL,
                text: '%1',
                alignment: AlignmentType.START,
                style: {
                  paragraph: {
                    indent: { left: convertInchesToTwip(0.5), hanging: convertInchesToTwip(0.25) }
                  }
                }
              },
              {
                level: 1,
                format: LevelFormat.DECIMAL,
                text: '%1.%2',
                alignment: AlignmentType.START,
                style: {
                  paragraph: {
                    indent: { left: convertInchesToTwip(1), hanging: convertInchesToTwip(0.25) }
                  }
                }
              },
              {
                level: 2,
                format: LevelFormat.DECIMAL,
                text: '%1.%2.%3',
                alignment: AlignmentType.START,
                style: {
                  paragraph: {
                    indent: { left: convertInchesToTwip(1.5), hanging: convertInchesToTwip(0.25) }
                  }
                }
              }
            ]
          },
          // 参考文献编号：[1]、[2]…
          {
            reference: 'ref-numbering',
            levels: [
              {
                level: 0,
                format: LevelFormat.DECIMAL,
                text: '[%1]',
                alignment: AlignmentType.START
              }
            ]
          }
        ]
      },
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: convertInchesToTwip(settings.marginTop / 25.4),
                bottom: convertInchesToTwip(settings.marginBottom / 25.4),
                left: convertInchesToTwip(settings.marginLeft / 25.4),
                right: convertInchesToTwip(settings.marginRight / 25.4)
              }
            }
          },
          headers: settings.includeHeader ? {
            default: new Header({
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: `${thesisInfo.university}${thesisInfo.college}普通本科毕业论文`,
                      font: 'SimSun',
                      size: 18
                    })
                  ]
                })
              ]
            })
          } : undefined,
          footers: settings.includeFooter ? {
            default: new Footer({
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      children: [PageNumber.CURRENT]
                    })
                  ]
                })
              ]
            })
          } : undefined,
          children: await generateDocumentContent(documentFile, thesisInfo, settings)
        }
      ]
    });

    // 生成文档
    const buffer = await Packer.toBuffer(doc);
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });

    const fileName = `${thesisInfo.title}_${thesisInfo.author}_格式化.docx`;

    return {
      success: true,
      blob,
      fileName
    };
  } catch (error) {
    console.error('Document formatting error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : '文档格式化失败'
    };
  }
}

async function generateDocumentContent(
  documentFile: DocumentFile,
  thesisInfo: ThesisInfo,
  settings: ConversionSettings
): Promise<Array<Paragraph | Table>> {
  const children: Array<Paragraph | Table> = [];

  // 1. 生成封面
  children.push(...generateCoverPage(thesisInfo));

  // 2. 诚信承诺书
  children.push(...generateIntegrityDeclaration(thesisInfo));

  // 3. 中文摘要
  children.push(...generateAbstract(thesisInfo, 'zh'));

  // 4. 英文摘要（如果有）
  if (thesisInfo.abstractEn) {
    children.push(...generateAbstract(thesisInfo, 'en'));
  }

  // 5. 先解析正文内容（移除与封面相同的主标题、抽取参考文献、解析表格等）
  const { contentChildren, references } = await generateMainContent(documentFile, thesisInfo);

  // 6. 基于提取的标题生成目录（摘要和Abstract不包含在目录中）
  if (settings.includeToc) {
    children.push(...generateTableOfContents(settings.customTocEntries));
  }

  // 7. 添加正文内容
  children.push(...contentChildren);

  // 8. 追加参考文献（如抽取到）
  if (references.length > 0) {
    children.push(...generateReferencesSection(references));
  }

  return children;
}

// 将西历年份转换为中文数字表示（例如 2025 -> 二〇二五）
function toChineseYear(year: number): string {
  const digits = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  return String(year)
    .split('')
    .map((d) => digits[Number(d)])
    .join('');
}

function generateCoverPage(thesisInfo: ThesisInfo): Array<Paragraph | Table> {
  const coverPage: Array<Paragraph | Table> = [];

  // 学校LOGO和名称 - 江西财经大学现代经济管理学院
  coverPage.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 240, after: 240 },
      children: [
        new TextRun({
          text: '江西财经大学现代经济管理学院',
          font: CHINESE_FONTS.HEI,
          size: 36,
          bold: true
        })
      ]
    })
  );

  coverPage.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 480 },
      children: [
        new TextRun({
          text: 'College of Modern Economics & Management JUFE',
          font: 'Arial',
          size: 24
        })
      ]
    })
  );

  // 创建竖排的"普通本科毕业论文"（黑体一号加粗居中）
  const titleCharacters = ['普', '通', '本', '科', '毕', '业', '论', '文'];
  
  // 使用连续的段落而不是表格来实现竖排效果 - 优化间距
  titleCharacters.forEach((char, index) => {
    coverPage.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { 
          before: index === 0 ? 480 : 60,  // 减小间距使内容更紧凑
          after: index === titleCharacters.length - 1 ? 480 : 60  // 减小间距
        },
        children: [
          new TextRun({
            text: char,
            font: CHINESE_FONTS.HEI,  // 使用预定义的字体配置
            size: 56,  // 增大字号从52到56，更醒目
            bold: true
          })
        ]
      })
    );
  });

  // 题目（宋体三号加粗，独占一行，居中显示）
  coverPage.push(
    new Paragraph({
      spacing: { before: 480, after: 240 },
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: '题　目：',
          font: CHINESE_FONTS.SONG,
          size: 28,  // 稍微调小以适应页面
          bold: false
        }),
        new TextRun({
          text: thesisInfo.title || 'XXXXXXXXXXXXXXXXXX',
          font: CHINESE_FONTS.SONG, 
          size: 28,
          bold: false,
          underline: {
            type: UnderlineType.SINGLE
          }
        })
      ]
    })
  );

  // 学生信息（使用固定长度下划线格式）
  // 学生姓名和学号行
  coverPage.push(
    new Paragraph({
      spacing: { before: 360, after: 240 },
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: '学生姓名',
          font: CHINESE_FONTS.SONG,
          size: 24
        }),
        new TextRun({
          text: '　',
          font: CHINESE_FONTS.SONG,
          size: 24
        }),
        new TextRun({
          text: (thesisInfo.author || '').padEnd(8, '　'),
          font: CHINESE_FONTS.SONG,
          size: 24,
          underline: {
            type: UnderlineType.SINGLE
          }
        }),
        new TextRun({
          text: '　　　学　号　',
          font: CHINESE_FONTS.SONG,
          size: 24
        }),
        new TextRun({
          text: (thesisInfo.studentId || '').padEnd(12, '　'),
          font: CHINESE_FONTS.SONG,
          size: 24,
          underline: {
            type: UnderlineType.SINGLE
          }
        })
      ]
    })
  );

  // 专业和届别行
  coverPage.push(
    new Paragraph({
      spacing: { before: 240, after: 240 },
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: '专　　业',
          font: CHINESE_FONTS.SONG,
          size: 24
        }),
        new TextRun({
          text: '　',
          font: CHINESE_FONTS.SONG,
          size: 24
        }),
        new TextRun({
          text: (thesisInfo.major || '').padEnd(8, '　'),
          font: CHINESE_FONTS.SONG,
          size: 24,
          underline: {
            type: UnderlineType.SINGLE
          }
        }),
        new TextRun({
          text: '　　　届　别　',
          font: CHINESE_FONTS.SONG,
          size: 24
        }),
        new TextRun({
          text: '　　　　　　',
          font: CHINESE_FONTS.SONG,
          size: 24,
          underline: {
            type: UnderlineType.SINGLE
          }
        })
      ]
    })
  );

  // 指导教师和职称行
  coverPage.push(
    new Paragraph({
      spacing: { before: 240, after: 360 },
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: '指导教师',
          font: CHINESE_FONTS.SONG,
          size: 24
        }),
        new TextRun({
          text: '　',
          font: CHINESE_FONTS.SONG,
          size: 24
        }),
        new TextRun({
          text: (thesisInfo.supervisor || '').padEnd(8, '　'),
          font: CHINESE_FONTS.SONG,
          size: 24,
          underline: {
            type: UnderlineType.SINGLE
          }
        }),
        new TextRun({
          text: '　　　职　称　',
          font: CHINESE_FONTS.SONG,
          size: 24
        }),
        new TextRun({
          text: '　　　　　　',
          font: CHINESE_FONTS.SONG,
          size: 24,
          underline: {
            type: UnderlineType.SINGLE
          }
        })
      ]
    })
  );

  // 日期
  const refDate = thesisInfo.date ? new Date(thesisInfo.date) : new Date();
  const yearCN = toChineseYear(refDate.getFullYear());
  coverPage.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 480, after: 180 },
      children: [
        new TextRun({ 
          text: yearCN + '年', 
          font: CHINESE_FONTS.SONG, 
          size: 24 
        }),
        new TextRun({ 
          text: '　　', 
          font: CHINESE_FONTS.SONG, 
          size: 24, 
          underline: { type: UnderlineType.SINGLE } 
        }),
        new TextRun({ 
          text: '月', 
          font: CHINESE_FONTS.SONG, 
          size: 24 
        })
      ]
    })
  );
  
  // "第__稿"行
  coverPage.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 180, after: 240 },
      children: [
        new TextRun({ 
          text: '第', 
          font: CHINESE_FONTS.SONG, 
          size: 24 
        }),
        new TextRun({ 
          text: '　　　　', 
          font: CHINESE_FONTS.SONG, 
          size: 24, 
          underline: { type: UnderlineType.SINGLE } 
        }),
        new TextRun({ 
          text: '稿', 
          font: CHINESE_FONTS.SONG, 
          size: 24 
        })
      ]
    })
  );

  // 添加分页符 - 确保诚信承诺书在新页面
  coverPage.push(
    new Paragraph({
      children: [new PageBreak()]
    })
  );

  return coverPage;
}



function generateIntegrityDeclaration(thesisInfo: ThesisInfo): Array<Paragraph | Table> {
  const declarationPage: Array<Paragraph | Table> = [];

  // 主标题
  declarationPage.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 480, after: 480 },
      children: [
        new TextRun({ 
          text: '普通本科学生毕业论文（设计）诚信承诺书', 
          font: CHINESE_FONTS.HEI, 
          size: 32, 
          bold: true 
        })
      ]
    })
  );

  // 定义统一的边框样式
  const tableBorders = {
    top: { style: BorderStyle.SINGLE, size: 6 },
    bottom: { style: BorderStyle.SINGLE, size: 6 },
    left: { style: BorderStyle.SINGLE, size: 6 },
    right: { style: BorderStyle.SINGLE, size: 6 }
  };

  // 定义灰色背景
  const grayShading = {
    type: ShadingType.SOLID,
    color: "F5F5F5",
    fill: "F5F5F5"
  };

  // 创建承诺书表格 - 重新设计为清晰的结构
  const declarationTable = new Table({
    rows: [
      // 第一行：毕业论文（设计）题目
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '毕业论文（设计）题目',
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            shading: grayShading,
            width: { size: 2500, type: WidthType.DXA }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: thesisInfo.title,
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            columnSpan: 5,
            width: { size: 6500, type: WidthType.DXA }
          })
        ]
      }),
      // 第二行：学生姓名、学号、专业（6个单元格）
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '学生姓名',
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            shading: grayShading,
            width: { size: 1500, type: WidthType.DXA }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: thesisInfo.author,
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            width: { size: 1500, type: WidthType.DXA }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '学号',
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            shading: grayShading,
            width: { size: 1500, type: WidthType.DXA }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: thesisInfo.studentId,
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            width: { size: 1500, type: WidthType.DXA }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '专　业',
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            shading: grayShading,
            width: { size: 1500, type: WidthType.DXA }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: thesisInfo.major,
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            width: { size: 1500, type: WidthType.DXA }
          })
        ]
      }),
      // 第三行：指导老师、职称（4个单元格）
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '指导老师',
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            shading: grayShading,
            width: { size: 1500, type: WidthType.DXA }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: thesisInfo.supervisor,
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            columnSpan: 2,
            width: { size: 3000, type: WidthType.DXA }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '职　称',
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            shading: grayShading,
            width: { size: 1500, type: WidthType.DXA }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '',
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            columnSpan: 2,
            width: { size: 3000, type: WidthType.DXA }
          })
        ]
      }),
      // 第四行：所在系部、班级（4个单元格）
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '所在系部',
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            shading: grayShading,
            width: { size: 1500, type: WidthType.DXA }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: thesisInfo.college || '',
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            columnSpan: 2,
            width: { size: 3000, type: WidthType.DXA }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '班　级',
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            shading: grayShading,
            width: { size: 1500, type: WidthType.DXA }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '',
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              })
            ],
            borders: tableBorders,
            columnSpan: 2,
            width: { size: 3000, type: WidthType.DXA }
          })
        ]
      }),
      // 第五行：诚信承诺内容（完整合并）
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 360, after: 240 },
                children: [
                  new TextRun({
                    text: '诚 信 承 诺',
                    font: CHINESE_FONTS.HEI,
                    size: 28,
                    bold: true
                  })
                ]
              }),
              new Paragraph({
                spacing: { before: 240, after: 240, line: 360 },
                indent: { firstLine: 480 },
                children: [
                  new TextRun({
                    text: '本人慎重承诺和声明：',
                    font: CHINESE_FONTS.SONG,
                    size: 24,
                    bold: true
                  })
                ]
              }),
              new Paragraph({
                spacing: { before: 120, after: 240, line: 360 },
                indent: { firstLine: 480 },
                children: [
                  new TextRun({
                    text: '我承诺在毕业论文（设计）活动中遵守学院有关规定，恪守学术规范，在本人的毕业论文中未剽窃、抄袭他人的学术观点、思想和成果，未篡改研究数据，如有违规行为发生，我愿承担一切责任，接受学院的处理。',
                    font: CHINESE_FONTS.SONG,
                    size: 24
                  })
                ]
              }),
              // 大空白区域用于手写内容
              new Paragraph({
                spacing: { before: 2880, after: 480 }, // 约144pt空白
                children: []
              })
            ],
            borders: tableBorders,
            columnSpan: 6,
            width: { size: 9000, type: WidthType.DXA }
          })
        ]
      })
    ],
    width: {
      size: 9000,
      type: WidthType.DXA
    }
  });

  declarationPage.push(declarationTable);

  // 签名区域（在表格外部）
  declarationPage.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 480, after: 240 },
      children: [
        new TextRun({
          text: '学生（签名）：',
          font: CHINESE_FONTS.SONG,
          size: 24
        }),
        new TextRun({
          text: '　　　　　　　　',
          font: CHINESE_FONTS.SONG,
          size: 24,
          underline: { type: UnderlineType.SINGLE }
        })
      ]
    })
  );

  // 日期行
  declarationPage.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 240, after: 360 },
      children: [
        new TextRun({
          text: '　　　　',
          font: CHINESE_FONTS.SONG,
          size: 24,
          underline: { type: UnderlineType.SINGLE }
        }),
        new TextRun({
          text: '年',
          font: CHINESE_FONTS.SONG,
          size: 24
        }),
        new TextRun({
          text: '　　',
          font: CHINESE_FONTS.SONG,
          size: 24,
          underline: { type: UnderlineType.SINGLE }
        }),
        new TextRun({
          text: '月',
          font: CHINESE_FONTS.SONG,
          size: 24
        }),
        new TextRun({
          text: '　　',
          font: CHINESE_FONTS.SONG,
          size: 24,
          underline: { type: UnderlineType.SINGLE }
        }),
        new TextRun({
          text: '日',
          font: CHINESE_FONTS.SONG,
          size: 24
        })
      ]
    })
  );

  // 底部说明文字
  declarationPage.push(
    new Paragraph({
      spacing: { before: 480, after: 240 },
      children: [
        new TextRun({
          text: '承诺书表格内字体均为宋体，字号均为小四号。学生签名和时间必须亲笔签。',
          font: CHINESE_FONTS.SONG,
          size: 20,
          color: '666666'
        })
      ]
    })
  );

  // 分页符
  declarationPage.push(
    new Paragraph({
      pageBreakBefore: true,
      children: []
    })
  );

  return declarationPage;
}

function generateAbstract(thesisInfo: ThesisInfo, language: 'zh' | 'en'): Paragraph[] {
  const isZh = language === 'zh';
  const abstract = isZh ? thesisInfo.abstract : thesisInfo.abstractEn || '';
  const keywords = isZh ? thesisInfo.keywords : thesisInfo.keywordsEn || '';
  
  if (!abstract) return [];

  return [
    // 摘要标题
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 720, after: 720 },
      children: [
        new TextRun({
          text: isZh ? '摘\u3000\u8981' : 'Abstract',
          font: isZh ? 'SimHei' : 'Times New Roman',
          size: 32, // 16pt
          bold: true
        })
      ]
    }),

    // 摘要内容
    new Paragraph({
      spacing: { before: 480, after: 480, line: 440 },
      indent: { firstLine: 480 }, // 2字符缩进
      children: [
        new TextRun({
          text: abstract,
          font: isZh ? 'SimSun' : 'Times New Roman',
          size: 24 // 12pt
        })
      ]
    }),

    // 关键词
    new Paragraph({
      spacing: { before: 480, after: 720, line: 440 },
      children: [
        new TextRun({
          text: isZh ? '【关键词】' : '[Key words] ',
          font: isZh ? 'SimSun' : 'Times New Roman',
          size: 24,
          bold: true
        }),
        new TextRun({
          text: keywords,
          font: isZh ? 'SimSun' : 'Times New Roman',
          size: 24
        })
      ]
    }),

    // 分页符
    new Paragraph({
      pageBreakBefore: true,
      children: []
    })
  ];
}

function generateTableOfContents(customEntries?: TocEntry[]): Paragraph[] {
  const paragraphs: Paragraph[] = [];

  // 主标题"目录" - 黑体、小3号、加粗、居中
  paragraphs.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 480, after: 480 }, // 减少上下间距以节省空间
      children: [
        new TextRun({
          text: '目 录', // "目"和"录"之间添加空格，符合标准格式
          font: CHINESE_FONTS.HEI,
          size: 32, // 小3号 ≈ 16pt
          bold: true
        })
      ]
    })
  );

  let entriesToUse: TocEntry[] = [];

  // 如果提供了自定义目录条目，使用自定义的
  if (customEntries && customEntries.length > 0) {
    entriesToUse = customEntries;
  } else if (extractedHeadings && extractedHeadings.length > 0) {
    console.log('提取到的标题数量:', extractedHeadings.length);
    console.log('提取到的标题:', extractedHeadings);
    
    // 摘要和Abstract不放入目录，根据标准论文格式要求
    const standardEntries: TocEntry[] = [];

    // 转换提取的标题为目录条目，保持原有的层级结构
    let currentPage = 1; // 从第1页开始（正文起始页）
    const extractedEntries: TocEntry[] = extractedHeadings.map((heading, index) => {
      const title = heading.numbering ? `${heading.numbering} ${heading.title}` : heading.title;
      
      // 更智能的页码分配：一级标题通常占更多页面
      if (index > 0) {
        const prevHeading = extractedHeadings[index - 1];
        if (heading.level <= prevHeading.level) {
          currentPage += heading.level === 1 ? 2 : 1;
        } else {
          currentPage += 1;
        }
      }
      
      return {
        title: title,
        level: Math.min(heading.level, 3) as 1 | 2 | 3, // 确保level在1-3范围内
        pageNumber: currentPage,
        hasNumbering: !!heading.numbering,
        numbering: heading.numbering
      };
    });

    // 检查提取的标题中是否已包含参考文献或致谢，避免重复
    const hasReferences = extractedEntries.some(entry => entry.title.includes('参考文献'));
    const hasThanks = extractedEntries.some(entry => entry.title.includes('致谢'));
    
    // 只添加不存在的后续标准条目
    const postEntries: TocEntry[] = [];
    if (!hasReferences) {
      postEntries.push({ title: '参考文献', level: 1, pageNumber: currentPage + 2, hasNumbering: false, isBold: true });
    }
    if (!hasThanks) {
      postEntries.push({ title: '致谢', level: 1, pageNumber: currentPage + (hasReferences ? 3 : 2), hasNumbering: false, isBold: true });
    }

    entriesToUse = [...standardEntries, ...extractedEntries, ...postEntries];
  } else {
    console.log('未提取到标题，使用默认目录结构');
    // 使用标准的默认目录结构
    entriesToUse = [
      { title: '1 引言', level: 1, pageNumber: 1, hasNumbering: false },
      { title: '1.1 研究背景', level: 2, pageNumber: 1, hasNumbering: false },
      { title: '1.2 研究内容', level: 2, pageNumber: 2, hasNumbering: false },
      { title: '2 相关技术介绍', level: 1, pageNumber: 3, hasNumbering: false },
      { title: '2.1 理论基础', level: 2, pageNumber: 3, hasNumbering: false },
      { title: '2.2 技术现状', level: 2, pageNumber: 4, hasNumbering: false },
      { title: '3 系统设计', level: 1, pageNumber: 5, hasNumbering: false },
      { title: '3.1 总体框架', level: 2, pageNumber: 5, hasNumbering: false },
      { title: '3.2 功能设计', level: 2, pageNumber: 6, hasNumbering: false },
      { title: '3.3 数据库设计', level: 2, pageNumber: 7, hasNumbering: false },
      { title: '4 系统实现', level: 1, pageNumber: 8, hasNumbering: false },
      { title: '4.1 核心实现', level: 2, pageNumber: 8, hasNumbering: false },
      { title: '4.2 界面实现', level: 2, pageNumber: 9, hasNumbering: false },
      { title: '5 系统测试', level: 1, pageNumber: 10, hasNumbering: false },
      { title: '6 结论', level: 1, pageNumber: 11, hasNumbering: false },
      { title: '参考文献', level: 1, pageNumber: 12, hasNumbering: false, isBold: true },
      { title: '致谢', level: 1, pageNumber: 13, hasNumbering: false, isBold: true }
    ];
  }

  // 生成目录条目 - 紧凑布局以确保一页内显示
  for (const entry of entriesToUse) {
    paragraphs.push(generateTocEntry(entry));
  }

  // 分页符 - 确保目录独占一页
  paragraphs.push(
    new Paragraph({
      pageBreakBefore: true,
      children: []
    })
  );

  return paragraphs;
}

function generateTocEntry(entry: TocEntry): Paragraph {
  // 计算缩进量 - 按照学术论文标准
  const indentAmount = entry.level === 1 ? 0 : 
                      entry.level === 2 ? 480 : // 约2个字符宽度 (24pt)
                      960; // 约4个字符宽度 (48pt)

  // 创建目录条目，使用Tab+点填充实现对齐效果
  const titleText = entry.title;
  const pageText = entry.pageNumber.toString();
  
  // 一级标题必须加粗，二三级标题不加粗
  // 同时检查 isBold 属性（用于特殊条目如"参考文献"、"致谢"）
  const shouldBold = entry.level === 1 || entry.isBold === true;
  
  return new Paragraph({
    spacing: { 
      before: entry.level === 1 ? 120 : 80, // 适中的间距
      after: entry.level === 1 ? 120 : 80,
      line: 300 // 标准行距 (15pt)
    },
    indent: { left: indentAmount },
    tabStops: [
      {
        type: 'right',
        position: 8500, // 页面右边距前的位置
        leader: 'dot' // 点划线填充
      }
    ],
    children: [
      new TextRun({
        text: titleText,
        font: CHINESE_FONTS.SONG,
        size: 24, // 统一使用小四号(24pt)
        bold: shouldBold
      }),
      new TextRun({
        text: '\t', // Tab字符，会自动填充点划线
        font: CHINESE_FONTS.SONG,
        size: 24
      }),
      new TextRun({
        text: pageText,
        font: CHINESE_FONTS.SONG,
        size: 24,
        bold: shouldBold
      })
    ]
  });
}

// 全局变量存储提取的标题
let extractedHeadings: ExtractedHeading[] = [];

// DeepSeek API 调用函数
async function analyzeDocumentWithDeepSeek(content: string): Promise<ExtractedHeading[]> {
  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        messages: [
          {
            role: 'system',
            content: `你是一个专业的学术文档分析专家。请分析给定的文档内容，识别出所有的标题结构。

要求：
1. 识别所有章节标题，包括各种格式：数字编号(1、1.1、1.1.1)、中文编号(第一章、第二节)、特殊符号((一)、1、)等
2. 排除论文主标题、作者信息、摘要标题、目录标题
3. 保持原有的层级结构
4. 确保"参考文献"和"致谢"只出现一次

输出JSON格式：
{
  "headings": [
    {
      "title": "标题内容",
      "level": 1,
      "numbering": "1",
      "originalText": "原始文本"
    }
  ]
}`
          },
          {
            role: 'user',
            content: `请分析以下文档内容，提取标题结构：\n\n${content.substring(0, 4000)}`
          }
        ],
        temperature: 0.1,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      throw new Error(`DeepSeek API error: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;
    
    // 尝试解析JSON响应
    try {
      const parsed = JSON.parse(aiResponse);
      if (parsed.headings && Array.isArray(parsed.headings)) {
        return parsed.headings.map((heading: any) => ({
          title: heading.title || '',
          level: Math.min(Math.max(heading.level || 1, 1), 3), // 确保在1-3范围内
          numbering: heading.numbering || undefined,
          originalText: heading.originalText || heading.title || ''
        }));
      }
    } catch (parseError) {
      console.warn('DeepSeek AI response parsing failed:', parseError);
    }
    
    return [];
  } catch (error) {
    console.warn('DeepSeek API call failed:', error);
    return [];
  }
}

interface MainParseResult { contentChildren: Array<Paragraph | Table>; references: string[] }

async function generateMainContent(documentFile: DocumentFile, thesisInfo: ThesisInfo): Promise<MainParseResult> {
  const content = documentFile.content || '';
  
  // 清空之前的标题
  extractedHeadings = [];
  
  if (documentFile.type === 'markdown') {
    const cleaned = removeDuplicateMainTitleFromMarkdown(content, thesisInfo.title);
    const { body, references } = splitReferencesFromMarkdown(cleaned);
    const nodes = await parseMarkdownContent(body);
    return { contentChildren: nodes, references };
  } else {
    // Word文档处理，这里简化为纯文本处理
    const cleaned = removeDuplicateMainTitleFromText(content, thesisInfo.title);
    const { body, references } = splitReferencesFromText(cleaned);
    const nodes = await parseTextContent(body);
    return { contentChildren: nodes, references };
  }
}

// 工具：移除与封面相同的主标题（Markdown/纯文本）
function normalizeForCompare(s: string): string {
  return (s || '')
    .replace(/[\s\u3000·、，,。.;；:：\-—_\[\]\(\)\{\}]/g, '')
    .trim();
}

function removeDuplicateMainTitleFromMarkdown(markdown: string, thesisTitle: string): string {
  const titleNorm = normalizeForCompare(thesisTitle);
  if (!titleNorm) return markdown;
  const lines = markdown.split('\n');
  const out: string[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    // 仅在一级/二级大标题位置剔除与封面相同的标题
    const m = line.match(/^(#{1,3})\s+(.+)$/);
    if (m) {
      const norm = normalizeForCompare(m[2]);
      if (norm && norm.includes(titleNorm)) continue;
    }
    // 也处理无#的“独行大字标题”
    if (!m && line.length > 0 && line.length < 80) {
      const norm2 = normalizeForCompare(line);
      if (norm2 && norm2.includes(titleNorm)) continue;
    }
    out.push(raw);
  }
  return out.join('\n');
}

function removeDuplicateMainTitleFromText(text: string, thesisTitle: string): string {
  const titleNorm = normalizeForCompare(thesisTitle);
  if (!titleNorm) return text;
  const lines = text.split('\n');
  const out: string[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { out.push(raw); continue; }
    const norm = normalizeForCompare(line);
    // 若与封面标题相同（忽略空白与标点），则跳过
    if (norm && norm.includes(titleNorm)) continue;
    out.push(raw);
  }
  return out.join('\n');
}

// 从 Markdown 中分离“参考文献”段落
function splitReferencesFromMarkdown(content: string): { body: string; references: string[] } {
  const lines = content.split('\n');
  const references: string[] = [];
  const out: string[] = [];
  let inRef = false;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    if (!inRef && /^#{0,3}\s*参考文献\s*$/.test(line)) { inRef = true; continue; }
    if (inRef) {
      if (/^#{1,6}\s+/.test(line) || /^致谢$/.test(line)) { inRef = false; out.push(raw); continue; }
      if (line) references.push(line);
      continue;
    }
    out.push(raw);
  }
  return { body: out.join('\n'), references: cleanReferenceItems(references) };
}

// 从纯文本中分离“参考文献”段落
function splitReferencesFromText(content: string): { body: string; references: string[] } {
  const lines = content.split('\n');
  const references: string[] = [];
  const out: string[] = [];
  let inRef = false;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    if (!inRef && /^参考文献$/.test(line)) { inRef = true; continue; }
    if (inRef) {
      if (/^(致谢|Acknowledgements?)$/.test(line)) { inRef = false; out.push(raw); continue; }
      if (line) references.push(line);
      continue;
    }
    out.push(raw);
  }
  return { body: out.join('\n'), references: cleanReferenceItems(references) };
}

// 参考文献条目轻度清洗（去多空格/重复标点）
function cleanReferenceItems(items: string[]): string[] {
  return items.map((s) => s
    .replace(/\s+/g, ' ')
    .replace(/[，,]{2,}/g, '，')
    .replace(/[。\.]{2,}/g, '。')
    .replace(/\s*\[?\d+\]?\.?\s*/, '') // 去掉开头序号，统一由编号系统生成
    .trim()
  ).filter(Boolean);
}

// 提取文档中的标题 - 增强版：优先使用AI，回退到规则匹配
async function extractHeadingsFromContent(content: string, type: 'markdown' | 'word'): Promise<ExtractedHeading[]> {
  // 优先尝试使用 DeepSeek AI 分析
  try {
    const aiHeadings = await analyzeDocumentWithDeepSeek(content);
    if (aiHeadings.length > 0) {
      console.log('Successfully extracted headings using DeepSeek AI:', aiHeadings.length);
      return aiHeadings;
    }
  } catch (error) {
    console.warn('DeepSeek AI analysis failed, falling back to rule-based extraction:', error);
  }

  // Fallback: 使用原有的规则匹配
  console.log('Using fallback rule-based heading extraction');
  return extractHeadingsWithRules(content, type);
}

// 原有的规则匹配逻辑
function extractHeadingsWithRules(content: string, type: 'markdown' | 'word'): ExtractedHeading[] {
  const headings: ExtractedHeading[] = [];
  
  if (type === 'markdown') {
    // 解析Markdown标题
    const lines = content.split('\n');
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // 匹配Markdown标题 (# ## ###)
      const markdownMatch = trimmedLine.match(/^(#{1,3})\s+(.+)$/);
      if (markdownMatch) {
        const level = markdownMatch[1].length;
        const titleText = markdownMatch[2];
        
        // 尝试提取编号
        const numberingMatch = titleText.match(/^(\d+(?:\.\d+)*)\s+(.+)$/);
        const title = numberingMatch ? numberingMatch[2] : titleText;
        const numbering = numberingMatch ? numberingMatch[1] : undefined;
        
        // 过滤掉可能是论文标题的内容
        const isLikelyThesisTitle = !numbering && 
                                   title.length > 15 && 
                                   (title.includes('研究') || title.includes('分析') || 
                                    title.includes('设计') || title.includes('系统') || 
                                    title.includes('基于') || title.includes('应用') ||
                                    title.includes('论文') || title.includes('毕业'));
        
        if (!isLikelyThesisTitle) {
          headings.push({
            title: title,
            level: level,
            numbering: numbering,
            originalText: trimmedLine
          });
        }
      }
    }
  } else {
    // 解析Word/文本内容中的标题 - 增强版
    const lines = content.split('\n');
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      if (!trimmedLine) continue;
      
      // 多种标题格式匹配
      let matches = null;
      let numbering = '';
      let title = '';
      let level = 0;
      
      // 格式1: "1 引言"、"1.1 研究背景"、"2.3.1 具体方法"
      matches = trimmedLine.match(/^(\d+(?:\.\d+)*)\s+(.+)$/);
      if (matches) {
        numbering = matches[1];
        title = matches[2];
        level = numbering.split('.').length;
      }
      
      // 格式2: "第一章 引言"、"第二章 相关工作"
      if (!matches) {
        matches = trimmedLine.match(/^第([一二三四五六七八九十]+)章\s+(.+)$/);
        if (matches) {
          const chapterNum = convertChineseNumberToArabic(matches[1]);
          numbering = chapterNum.toString();
          title = matches[2];
          level = 1;
        }
      }
      
      // 格式3: "（一）"、"（二）"、"1、"、"2、"
      if (!matches) {
        matches = trimmedLine.match(/^[（(]([一二三四五六七八九十]+)[）)]\s*(.+)$/) || 
                  trimmedLine.match(/^(\d+)[、，,]\s*(.+)$/);
        if (matches) {
          let num = matches[1];
          if (isNaN(Number(num))) {
            num = convertChineseNumberToArabic(num).toString();
          }
          numbering = num;
          title = matches[2];
          level = 2; // 假设这种格式是二级标题
        }
      }
      
      // 格式4: 无编号但看起来像标题的行（较短且不包含标点）
      if (!matches && trimmedLine.length < 50 && 
          !trimmedLine.match(/[。！？.!?]$/) && 
          trimmedLine.match(/^[^，。,.]+$/)) {
        // 检查是否包含关键词，但排除"参考文献"以避免重复
        const titleKeywords = ['引言', '背景', '现状', '方法', '实现', '测试', '结论', '总结', '致谢'];
        const hasKeyword = titleKeywords.some(keyword => trimmedLine.includes(keyword));
        
        if (hasKeyword) {
          title = trimmedLine;
          level = 1; // 默认为一级标题
        }
      }
      
      if (level > 0 && level <= 3 && title) {
        // 过滤掉可能是论文标题的内容
        // 论文标题通常较长，包含"研究"、"分析"、"设计"、"系统"等词汇，且没有编号
        const isLikelyThesisTitle = !numbering && 
                                   title.length > 15 && 
                                   (title.includes('研究') || title.includes('分析') || 
                                    title.includes('设计') || title.includes('系统') || 
                                    title.includes('基于') || title.includes('应用') ||
                                    title.includes('论文') || title.includes('毕业'));
        
        if (!isLikelyThesisTitle) {
          headings.push({
            title: title,
            level: level,
            numbering: numbering || undefined,
            originalText: trimmedLine
          });
        }
      }
    }
  }
  
  return headings;
}

// 中文数字转阿拉伯数字
function convertChineseNumberToArabic(chineseNum: string): number {
  const chineseToArabic: { [key: string]: number } = {
    '一': 1, '二': 2, '三': 3, '四': 4, '五': 5,
    '六': 6, '七': 7, '八': 8, '九': 9, '十': 10
  };
  
  if (chineseToArabic[chineseNum]) {
    return chineseToArabic[chineseNum];
  }
  
  // 处理复合数字如"十一"、"二十"等
  if (chineseNum.includes('十')) {
    if (chineseNum === '十') return 10;
    if (chineseNum.startsWith('十')) {
      return 10 + (chineseToArabic[chineseNum[1]] || 0);
    }
    if (chineseNum.endsWith('十')) {
      return (chineseToArabic[chineseNum[0]] || 0) * 10;
    }
    const parts = chineseNum.split('十');
    return (chineseToArabic[parts[0]] || 0) * 10 + (chineseToArabic[parts[1]] || 0);
  }
  
  return 1; // 默认返回1
}

async function parseMarkdownContent(markdown: string): Promise<Array<Paragraph | Table>> {
  // 提取标题信息
  extractedHeadings = await extractHeadingsFromContent(markdown, 'markdown');
  
  const md = new MarkdownIt();
  const tokens = md.parse(markdown, {});
  const paragraphs: Array<Paragraph | Table> = [];

  for (const token of tokens) {
    if (token.type === 'heading_open') {
      const level = parseInt(token.tag.replace('h', ''));
      const nextToken = tokens[tokens.indexOf(token) + 1];
      
      if (nextToken && nextToken.type === 'inline') {
        paragraphs.push(
          new Paragraph({
            heading: level === 1 ? HeadingLevel.HEADING_1 : 
                     level === 2 ? HeadingLevel.HEADING_2 : 
                     HeadingLevel.HEADING_3,
            numbering: {
              reference: 'my-numbering',
              level: level - 1
            },
            children: [
              new TextRun({
                text: nextToken.content,
                font: CHINESE_FONTS.SONG,
                bold: true
              })
            ]
          })
        );
      }
    } else if (token.type === 'paragraph_open') {
      const nextToken = tokens[tokens.indexOf(token) + 1];
      
      if (nextToken && nextToken.type === 'inline' && nextToken.content.trim()) {
        paragraphs.push(
          new Paragraph({
            spacing: { line: 440 },
            indent: { firstLine: 480 },
            children: [
              new TextRun({
                text: nextToken.content,
                font: CHINESE_FONTS.SONG,
                size: 24
              })
            ]
          })
        );
      }
    } else if (token.type === 'table_open') {
      // 解析 markdown-it 表格
      const startIdx = tokens.indexOf(token);
      const { table } = buildTableFromMarkdownTokens(tokens, startIdx) || {};
      if (table) paragraphs.push(table);
    }
  }

  return paragraphs;
}

async function parseTextContent(text: string): Promise<Array<Paragraph | Table>> {
  // 提取标题信息
  extractedHeadings = await extractHeadingsFromContent(text, 'word');
  
  const lines = text.split('\n').filter(line => line.trim());
  
  return lines.map(line => {
    const trimmedLine = line.trim();
    
    // 检查是否是标题
    const numberingMatch = trimmedLine.match(/^(\d+(?:\.\d+)*)\s+(.+)$/);
    
    if (numberingMatch) {
      // 这是一个标题
      const numbering = numberingMatch[1];
      const level = numbering.split('.').length;
      
      return new Paragraph({
        heading: level === 1 ? HeadingLevel.HEADING_1 : 
                 level === 2 ? HeadingLevel.HEADING_2 : 
                 HeadingLevel.HEADING_3,
        spacing: { line: 440, before: 480, after: 240 },
        children: [
          new TextRun({
            text: trimmedLine,
            font: CHINESE_FONTS.SONG,
            size: level === 1 ? 28 : level === 2 ? 26 : 24,
            bold: true
          })
        ]
      });
    } else {
      // 普通段落
      return new Paragraph({
        spacing: { line: 440 },
        indent: { firstLine: 480 },
        children: [
          new TextRun({
            text: trimmedLine,
            font: CHINESE_FONTS.SONG,
            size: 24
          })
        ]
      });
    }
  });
}

// 将 markdown-it 的 tokens 构造成标准表格
function buildTableFromMarkdownTokens(tokens: any[], startIndex: number): { table: Table } | null {
  const rows: string[][] = [];
  let i = startIndex;
  let current: string[] = [];
  let inHeader = false;
  for (; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'thead_open') inHeader = true;
    if (t.type === 'thead_close') inHeader = false;
    if (t.type === 'tr_open') current = [];
    if (t.type === 'th_open' || t.type === 'td_open') {
      const inline = tokens[i + 1];
      current.push(inline && inline.type === 'inline' ? inline.content : '');
    }
    if (t.type === 'tr_close') { rows.push(current.slice()); current = []; }
    if (t.type === 'table_close') break;
  }
  if (!rows.length) return null;
  return { table: buildStandardTable(rows) };
}

// 统一规范表格构造（表头5号宋体加粗居中；表体小5号宋体居中；边框0.75pt；等宽列）
function buildStandardTable(cells: string[][]): Table {
  const numCols = Math.max(...cells.map(r => r.length));
  const tableRows = cells.map((row, rowIndex) => new TableRow({
    children: new Array(numCols).fill(null).map((_, idx) => {
      const text = (row[idx] || '').trim();
      const isHeader = rowIndex === 0; // 认为第一行为表头
      return new TableCell({
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text, font: CHINESE_FONTS.SONG, size: 21, bold: isHeader })]
          })
        ],
        borders: {
          top: { style: BorderStyle.SINGLE, size: 6 },
          bottom: { style: BorderStyle.SINGLE, size: 6 },
          left: { style: BorderStyle.SINGLE, size: 6 },
          right: { style: BorderStyle.SINGLE, size: 6 }
        }
      });
    })
  }));

  return new Table({ rows: tableRows, width: { size: 100, type: WidthType.PERCENT } });
}

// 参考文献章节生成：标题小三宋体加粗居中；条目5号宋体、固定行距18pt、悬挂缩进；自动编号 [n]
function generateReferencesSection(items: string[]): Paragraph[] {
  const result: Paragraph[] = [];
  result.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 480, after: 480 },
    children: [new TextRun({ text: '参考文献', font: 'SimSun', size: 32, bold: true })]
  }));
  items.forEach((text) => {
    result.push(new Paragraph({
      numbering: { reference: 'ref-numbering', level: 0 },
      spacing: { line: 360 },
      indent: { left: 480, hanging: 480 },
      children: [new TextRun({ text, font: 'SimSun', size: 21 })]
    }));
  });
  return result;
}
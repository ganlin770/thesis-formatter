import { Document, Packer, Paragraph, TextRun, HeadingLevel, TableOfContents, Table, TableRow, TableCell, WidthType, AlignmentType, SectionType, Header, Footer, PageNumber, BorderStyle, LevelFormat, convertInchesToTwip, PageBreak } from 'docx';
import MarkdownIt from 'markdown-it';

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
        }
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
): Promise<Paragraph[]> {
  const children: Paragraph[] = [];

  // 1. 生成封面
  children.push(...generateCoverPage(thesisInfo));

  // 2. 诚信承诺书
  children.push(...generateIntegrityDeclaration());

  // 3. 中文摘要
  children.push(...generateAbstract(thesisInfo, 'zh'));

  // 4. 英文摘要（如果有）
  if (thesisInfo.abstractEn) {
    children.push(...generateAbstract(thesisInfo, 'en'));
  }

  // 5. 目录
  if (settings.includeToc) {
    children.push(...generateTableOfContents());
  }

  // 6. 正文内容
  const contentChildren = await generateMainContent(documentFile);
  children.push(...contentChildren);

  return children;
}

function generateCoverPage(thesisInfo: ThesisInfo): Paragraph[] {
  const coverPage: Paragraph[] = [];

  // 学校LOGO和名称
  coverPage.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 720, after: 1440 },
      children: [
        new TextRun({
          text: `${thesisInfo.university}${thesisInfo.college}`,
          font: 'SimSun',
          size: 28,
          bold: true
        })
      ]
    })
  );

  // 创建封面主表格
  const coverTable = new Table({
    rows: [
      // 普通本科毕业论文 - 每个字一行
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
                children: [
                  new TextRun({
                    text: '普',
                    font: 'SimHei',
                    size: 44,
                    bold: true
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
                children: [
                  new TextRun({
                    text: '通',
                    font: 'SimHei',
                    size: 44,
                    bold: true
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
                children: [
                  new TextRun({
                    text: '本',
                    font: 'SimHei',
                    size: 44,
                    bold: true
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
                children: [
                  new TextRun({
                    text: '科',
                    font: 'SimHei',
                    size: 44,
                    bold: true
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
                children: [
                  new TextRun({
                    text: '毕',
                    font: 'SimHei',
                    size: 44,
                    bold: true
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
                children: [
                  new TextRun({
                    text: '业',
                    font: 'SimHei',
                    size: 44,
                    bold: true
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
                children: [
                  new TextRun({
                    text: '论',
                    font: 'SimHei',
                    size: 44,
                    bold: true
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
                children: [
                  new TextRun({
                    text: '文',
                    font: 'SimHei',
                    size: 44,
                    bold: true
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      // 题目行
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                spacing: { before: 480, after: 480 },
                children: [
                  new TextRun({
                    text: `题目：${thesisInfo.title}`,
                    font: 'SimSun',
                    size: 28
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      // 学生信息行
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                spacing: { before: 240, after: 240 },
                children: [
                  new TextRun({
                    text: `学生姓名\u3000\u3000${thesisInfo.author}\u3000\u3000学\u3000号\u3000\u3000${thesisInfo.studentId}`,
                    font: 'SimSun',
                    size: 24
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      // 专业届别行
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                spacing: { before: 240, after: 240 },
                children: [
                  new TextRun({
                    text: `专\u3000\u3000业\u3000${thesisInfo.major}\u3000届\u3000别\u3000\u30002025届`,
                    font: 'SimSun',
                    size: 24
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      // 指导老师行
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                spacing: { before: 240, after: 240 },
                children: [
                  new TextRun({
                    text: `指导老师\u3000\u3000${thesisInfo.supervisor}\u3000\u3000职\u3000称\u3000\u3000副教授`,
                    font: 'SimSun',
                    size: 24
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      })
    ],
    width: {
      size: 9000,
      type: WidthType.DXA
    }
  });

  coverPage.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 720, after: 720 },
      children: [coverTable]
    })
  );

  // 日期
  coverPage.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 1440 },
      children: [
        new TextRun({
          text: `二○二五年五月`,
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



function generateIntegrityDeclaration(): Paragraph[] {
  const declarationPage: Paragraph[] = [];

  // 创建承诺书表格
  const declarationTable = new Table({
    rows: [
      // 标题行
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 480, after: 480 },
                children: [
                  new TextRun({
                    text: '普通本科生毕业论文（设计）诚信承诺书',
                    font: 'SimHei',
                    size: 32,
                    bold: true
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            },
            columnSpan: 4
          })
        ]
      }),
      // 信息行
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '毕业论文（设计）题目',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '基于Python的商品数据采集分析系统设计与实现',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            },
            columnSpan: 3
          })
        ]
      }),
      // 学生信息行
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '学生姓名',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '邹嘉豪',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '学号',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '202120823',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      // 专业信息行
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '专业',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '计算机科学与技术',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '指导老师',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '邓海',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      // 职称班级行
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '职称',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '副教授',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '所在系部',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '数据科学与人工智能学院',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          })
        ]
      }),
      // 班级行
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '班级',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            }
          }),
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '21计科四班',
                    font: 'SimSun',
                    size: 22
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            },
            columnSpan: 3
          })
        ]
      }),
      // 诚信承诺内容
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 480, after: 240 },
                children: [
                  new TextRun({
                    text: '诚信承诺',
                    font: 'SimHei',
                    size: 28,
                    bold: true
                  })
                ]
              }),
              new Paragraph({
                spacing: { before: 480, after: 240, line: 360 },
                indent: { left: 480 },
                children: [
                  new TextRun({
                    text: '本人慎重承诺和声明：',
                    font: 'SimSun',
                    size: 24
                  })
                ]
              }),
              new Paragraph({
                spacing: { before: 240, after: 240, line: 360 },
                indent: { left: 480 },
                children: [
                  new TextRun({
                    text: '我承诺在毕业论文（设计）活动中遵守学校既有关规定，恪守学术规范，在本人的毕业论文中未剽窃、抄袭他人的学术观点、思想和成果，未篡改研究数据，如有违规行为发生，我愿承担一切责任，接受学院的处理。',
                    font: 'SimSun',
                    size: 24
                  })
                ]
              }),
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { before: 960, after: 480 },
                children: [
                  new TextRun({
                    text: '学生（签名）：',
                    font: 'SimSun',
                    size: 24
                  })
                ]
              }),
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { before: 240, after: 480 },
                children: [
                  new TextRun({
                    text: '年  月  日',
                    font: 'SimSun',
                    size: 24
                  })
                ]
              })
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 }
            },
            columnSpan: 4
          })
        ]
      })
    ],
    width: {
      size: 9000,
      type: WidthType.DXA
    }
  });

  declarationPage.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 720, after: 720 },
      children: [declarationTable]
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

function generateTableOfContents(): Paragraph[] {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 720, after: 720 },
      children: [
        new TextRun({
          text: '目\u3000\u5f55',
          font: 'SimHei',
          size: 32, // 16pt
          bold: true
        })
      ]
    }),

    new Paragraph({
      spacing: { before: 480, after: 240 },
      children: [
        new TextRun({
          text: '摘要 ....................................................................... 1',
          font: 'SimSun',
          size: 24
        })
      ]
    }),

    new Paragraph({
      spacing: { before: 240, after: 240 },
      children: [
        new TextRun({
          text: 'Abstract ................................................................. 2',
          font: 'SimSun',
          size: 24
        })
      ]
    }),

    new Paragraph({
      spacing: { before: 240, after: 240 },
      children: [
        new TextRun({
          text: '1 引言 ................................................................... 3',
          font: 'SimSun',
          size: 24
        })
      ]
    }),

    new Paragraph({
      spacing: { before: 240, after: 240 },
      children: [
        new TextRun({
          text: '2 相关技术介绍 ......................................................... 4',
          font: 'SimSun',
          size: 24
        })
      ]
    }),

    new Paragraph({
      spacing: { before: 240, after: 240 },
      children: [
        new TextRun({
          text: '3 系统设计 ............................................................. 5',
          font: 'SimSun',
          size: 24
        })
      ]
    }),

    new Paragraph({
      spacing: { before: 240, after: 240 },
      children: [
        new TextRun({
          text: '4 系统实现 ............................................................. 6',
          font: 'SimSun',
          size: 24
        })
      ]
    }),

    new Paragraph({
      spacing: { before: 240, after: 240 },
      children: [
        new TextRun({
          text: '5 系统测试 ............................................................. 7',
          font: 'SimSun',
          size: 24
        })
      ]
    }),

    new Paragraph({
      spacing: { before: 240, after: 240 },
      children: [
        new TextRun({
          text: '6 结论 ................................................................... 8',
          font: 'SimSun',
          size: 24
        })
      ]
    }),

    new Paragraph({
      spacing: { before: 240, after: 720 },
      children: [
        new TextRun({
          text: '参考文献 ................................................................. 9',
          font: 'SimSun',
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

async function generateMainContent(documentFile: DocumentFile): Promise<Paragraph[]> {
  const content = documentFile.content || '';
  
  if (documentFile.type === 'markdown') {
    return parseMarkdownContent(content);
  } else {
    // Word文档处理，这里简化为纯文本处理
    return parseTextContent(content);
  }
}

function parseMarkdownContent(markdown: string): Paragraph[] {
  const md = new MarkdownIt();
  const tokens = md.parse(markdown, {});
  const paragraphs: Paragraph[] = [];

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
                font: 'SimSun',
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
                font: 'SimSun',
                size: 24
              })
            ]
          })
        );
      }
    }
  }

  return paragraphs;
}

function parseTextContent(text: string): Paragraph[] {
  const lines = text.split('\n').filter(line => line.trim());
  
  return lines.map(line => 
    new Paragraph({
      spacing: { line: 440 },
      indent: { firstLine: 480 },
      children: [
        new TextRun({
          text: line.trim(),
          font: 'SimSun',
          size: 24
        })
      ]
    })
  );
}
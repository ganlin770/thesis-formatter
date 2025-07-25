#!/usr/bin/env python3
# -*- coding: utf-8 -*-

from docx import Document
import json

def analyze_word_document(file_path):
    """分析Word文档的结构和内容"""
    try:
        doc = Document(file_path)
        
        analysis = {
            "总段落数": len(doc.paragraphs),
            "总表格数": len(doc.tables),
            "文档结构": [],
            "样式统计": {},
            "字体统计": {},
            "段落内容概览": []
        }
        
        print("=== Word文档结构分析 ===\n")
        
        # 分析段落
        for i, paragraph in enumerate(doc.paragraphs):
            if paragraph.text.strip():  # 只处理非空段落
                # 获取段落样式
                style_name = paragraph.style.name if paragraph.style else "Normal"
                
                # 统计样式
                if style_name in analysis["样式统计"]:
                    analysis["样式统计"][style_name] += 1
                else:
                    analysis["样式统计"][style_name] = 1
                
                # 获取字体信息
                if paragraph.runs:
                    for run in paragraph.runs:
                        if run.font.name:
                            font_name = run.font.name
                            if font_name in analysis["字体统计"]:
                                analysis["字体统计"][font_name] += 1
                            else:
                                analysis["字体统计"][font_name] = 1
                
                # 记录段落结构信息
                para_info = {
                    "段落序号": i,
                    "样式": style_name,
                    "内容": paragraph.text[:100] + "..." if len(paragraph.text) > 100 else paragraph.text,
                    "字符数": len(paragraph.text)
                }
                
                # 如果是标题或重要内容，记录到结构中
                if (style_name.startswith("Heading") or 
                    style_name.startswith("Title") or
                    "标题" in style_name or
                    len(paragraph.text) < 200):  # 短段落可能是标题
                    analysis["文档结构"].append(para_info)
                
                # 记录前30个段落的概览
                if i < 30:
                    analysis["段落内容概览"].append(para_info)
        
        # 分析表格
        print(f"发现 {len(doc.tables)} 个表格")
        
        # 打印分析结果
        print(f"总段落数: {analysis['总段落数']}")
        print(f"总表格数: {analysis['总表格数']}")
        
        print("\n=== 样式统计 ===")
        for style, count in sorted(analysis["样式统计"].items(), key=lambda x: x[1], reverse=True):
            print(f"{style}: {count}")
        
        print("\n=== 字体统计 ===")
        for font, count in sorted(analysis["字体统计"].items(), key=lambda x: x[1], reverse=True):
            print(f"{font}: {count}")
        
        print("\n=== 文档结构概览 ===")
        for item in analysis["文档结构"]:
            print(f"[{item['段落序号']}] {item['样式']}: {item['内容']}")
        
        print("\n=== 段落内容概览 (前30段) ===")
        for item in analysis["段落内容概览"]:
            print(f"[{item['段落序号']}] {item['样式']}: {item['内容']}")
        
        return analysis
        
    except Exception as e:
        print(f"分析文档时出错: {e}")
        return None

if __name__ == "__main__":
    file_path = "/workspace/user_input_files/21计科四班邹嘉豪090-20250515(3)(1)(2)(2).docx"
    analysis = analyze_word_document(file_path)
    
    if analysis:
        # 保存分析结果到JSON文件
        with open("/workspace/data/word_doc_analysis.json", "w", encoding="utf-8") as f:
            json.dump(analysis, f, ensure_ascii=False, indent=2)
        print("\n分析结果已保存到 /workspace/data/word_doc_analysis.json")

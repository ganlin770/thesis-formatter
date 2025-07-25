import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight, CheckCircle, Upload, Settings, Download, BookOpen, Zap, Shield } from 'lucide-react';
import { useDocument } from '../contexts/DocumentContext';

const HomePage: React.FC = () => {
  const { setStep } = useDocument();

  useEffect(() => {
    setStep(0);
  }, [setStep]);

  const features = [
    {
      icon: FileText,
      title: '多格式支持',
      description: '支持Word文档(.docx)和Markdown文档(.md)的上传和处理'
    },
    {
      icon: Zap,
      title: '自动化格式',
      description: '自动生成封面、目录、页眉页脚，严格按照江西财经大学标准'
    },
    {
      icon: BookOpen,
      title: '学术规范',
      description: '图表自动编号、参考文献格式化、页面布局精确控制'
    },
    {
      icon: Shield,
      title: '本地处理',
      description: '文档在本地浏览器中处理，保护您的学术成果隐私安全'
    }
  ];

  const steps = [
    {
      icon: Upload,
      title: '上传文档',
      description: '支持拖拽上传Word或Markdown文档'
    },
    {
      icon: Settings,
      title: '配置信息',
      description: '填写论文标题、作者、指导教师等信息'
    },
    {
      icon: FileText,
      title: '格式转换',
      description: '自动应用江西财经大学毕业论文格式标准'
    },
    {
      icon: Download,
      title: '下载结果',
      description: '获取格式化后的标准Word文档'
    }
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="text-center py-16">
        <div className="max-w-4xl mx-auto">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-8">
            <BookOpen className="w-10 h-10 text-white" />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent mb-6">
            毕业论文自动格式转换
          </h1>
          
          <p className="text-xl text-slate-300 mb-8 leading-relaxed">
            基于江西财经大学毕业论文格式标准，自动将您的Word或Markdown文档
            <br />
            转换为符合学校要求的标准格式，让您专注于内容创作
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/upload" 
              className="btn-primary flex items-center space-x-2 px-8 py-4 text-lg group"
            >
              <Upload className="w-5 h-5" />
              <span>开始转换</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            
            <button className="btn-secondary px-8 py-4 text-lg">
              查看格式标准
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              功能特性
            </span>
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className="glass-card p-6 rounded-xl hover:bg-slate-700/30 transition-all duration-300 hover:scale-105"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              使用流程
            </span>
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="text-center group">
                  <div className="relative">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
                      {index + 1}
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {step.description}
                  </p>
                  
                  {index < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-8 left-full w-8">
                      <ArrowRight className="w-6 h-6 text-slate-600 mx-auto" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Format Standards Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-8 rounded-xl">
            <h2 className="text-2xl font-bold mb-6 text-center">
              <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                江西财经大学格式标准
              </span>
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-400 mr-2" />
                  文档结构
                </h3>
                <ul className="text-slate-300 space-y-2 text-sm">
                  <li>• 封面（论文标题、作者信息）</li>
                  <li>• 诚信承诺书</li>
                  <li>• 中文摘要及关键词</li>
                  <li>• 英文摘要及关键词</li>
                  <li>• 目录（自动生成）</li>
                  <li>• 正文（多级标题自动编号）</li>
                  <li>• 参考文献</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-400 mr-2" />
                  格式要求
                </h3>
                <ul className="text-slate-300 space-y-2 text-sm">
                  <li>• 字体：宋体、黑体、楷体</li>
                  <li>• 行距：固定22pt</li>
                  <li>• 页边距：标准学术格式</li>
                  <li>• 页眉：江西财经大学标识</li>
                  <li>• 图表：自动编号（图1.1、表1.1）</li>
                  <li>• 参考文献：国家标准格式</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">
            <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              立即开始转换
            </span>
          </h2>
          <p className="text-slate-300 mb-8">
            上传您的文档，几分钟内获得符合江西财经大学标准的格式化论文
          </p>
          <Link 
            to="/upload" 
            className="btn-primary flex items-center space-x-2 px-8 py-4 text-lg mx-auto w-fit group"
          >
            <Upload className="w-5 h-5" />
            <span>开始转换</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
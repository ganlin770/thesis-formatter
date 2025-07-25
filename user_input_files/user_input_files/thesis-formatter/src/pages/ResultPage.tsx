import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, CheckCircle, FileText, RefreshCw, Home, Share2, Eye } from 'lucide-react';
import { useDocument } from '../contexts/DocumentContext';
import { toast } from 'sonner';
import { saveAs } from 'file-saver';

const ResultPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, resetDocument, setStep } = useDocument();
  const [downloadCount, setDownloadCount] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    setStep(4);
    if (!state.resultFile) {
      toast.error('没有可下载的文件，请先完成文档处理');
      navigate('/upload');
    }
  }, [setStep, state.resultFile, navigate]);

  const downloadFile = async () => {
    if (!state.resultFile) {
      toast.error('没有可下载的文件');
      return;
    }

    setIsDownloading(true);
    
    try {
      saveAs(state.resultFile, state.resultFileName);
      setDownloadCount(prev => prev + 1);
      toast.success('文件下载成功！');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('文件下载失败，请重试');
    } finally {
      setIsDownloading(false);
    }
  };

  const startNewConversion = () => {
    resetDocument();
    navigate('/upload');
  };

  const goHome = () => {
    navigate('/');
  };

  const shareResult = async () => {
    if (navigator.share && state.resultFile) {
      try {
        await navigator.share({
          title: '江西财经大学毕业论文 - ' + state.thesisInfo.title,
          text: '使用毕业论文格式转换工具生成的标准格式论文',
          files: [new File([state.resultFile], state.resultFileName, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })]
        });
        toast.success('分享成功！');
      } catch (error) {
        console.error('Share error:', error);
        // 如果分享失败，复制链接
        try {
          await navigator.clipboard.writeText(window.location.origin);
          toast.success('链接已复制到剪贴板！');
        } catch (clipboardError) {
          toast.error('分享失败，请手动复制链接');
        }
      }
    } else {
      // 如果不支持Web Share API，复制链接
      try {
        await navigator.clipboard.writeText(window.location.origin);
        toast.success('链接已复制到剪贴板！');
      } catch (error) {
        toast.error('复制失败，请手动复制链接');
      }
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-white" />
        </div>
        
        <h1 className="text-3xl font-bold mb-4">
          <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
            格式化完成！
          </span>
        </h1>
        <p className="text-slate-300 text-lg">
          您的文档已成功转换为江西财经大学毕业论文标准格式
        </p>
      </div>

      {/* Document Summary */}
      <div className="glass-card p-6 rounded-xl mb-8">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <FileText className="w-5 h-5 mr-2" />
          文档信息
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-slate-300 mb-2">基本信息</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">论文标题：</span>
                <span className="text-white font-medium">{state.thesisInfo.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">作者：</span>
                <span className="text-white">{state.thesisInfo.author}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">学号：</span>
                <span className="text-white">{state.thesisInfo.studentId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">专业：</span>
                <span className="text-white">{state.thesisInfo.major}</span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-slate-300 mb-2">文件信息</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">文件名：</span>
                <span className="text-white font-medium">{state.resultFileName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">文件大小：</span>
                <span className="text-white">{state.resultFile ? formatFileSize(state.resultFile.size) : '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">格式：</span>
                <span className="text-white">Word文档 (.docx)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">下载次数：</span>
                <span className="text-white">{downloadCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Download Section */}
      <div className="glass-card p-8 rounded-xl mb-8 text-center">
        <h3 className="text-xl font-semibold text-white mb-4">下载您的文档</h3>
        <p className="text-slate-300 mb-6">
          文档已按照江西财经大学毕业论文格式标准进行了完整的格式化，
          包括封面、目录、正文、参考文献等部分。
        </p>
        
        <button
          onClick={downloadFile}
          disabled={isDownloading || !state.resultFile}
          className={`btn-success flex items-center space-x-3 px-8 py-4 text-lg mx-auto group ${
            isDownloading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isDownloading ? (
            <RefreshCw className="w-6 h-6 animate-spin" />
          ) : (
            <Download className="w-6 h-6 group-hover:scale-110 transition-transform" />
          )}
          <span>
            {isDownloading ? '正在下载...' : '下载格式化文档'}
          </span>
        </button>
      </div>

      {/* Format Summary */}
      <div className="glass-card p-6 rounded-xl mb-8">
        <h3 className="text-lg font-semibold text-white mb-4">格式化成果</h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-green-400 mb-3 flex items-center">
              <CheckCircle className="w-4 h-4 mr-2" />
              已完成的项目
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-center">
                <CheckCircle className="w-3 h-3 text-green-400 mr-2" />
                标准封面生成
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-3 h-3 text-green-400 mr-2" />
                自动目录生成
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-3 h-3 text-green-400 mr-2" />
                正文格式化
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-3 h-3 text-green-400 mr-2" />
                标题级别优化
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-3 h-3 text-green-400 mr-2" />
                页眉页脚设置
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-blue-400 mb-3">格式规范</h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>• 字体：宋体、黑体、楷体</li>
              <li>• 行距：固定22pt</li>
              <li>• 页边距：标准学术格式</li>
              <li>• 页面设置：A4纸张</li>
              <li>• 编号格式：多级自动编号</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex space-x-4">
          <button
            onClick={goHome}
            className="btn-secondary px-6 py-3 flex items-center space-x-2"
          >
            <Home className="w-4 h-4" />
            <span>返回首页</span>
          </button>
          
          <button
            onClick={shareResult}
            className="btn-secondary px-6 py-3 flex items-center space-x-2"
          >
            <Share2 className="w-4 h-4" />
            <span>分享</span>
          </button>
        </div>
        
        <button
          onClick={startNewConversion}
          className="btn-primary px-6 py-3 flex items-center space-x-2"
        >
          <FileText className="w-4 h-4" />
          <span>转换新文档</span>
        </button>
      </div>

      {/* Help and Tips */}
      <div className="mt-12 glass-card p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4">使用建议</h3>
        <div className="grid md:grid-cols-2 gap-6 text-sm text-slate-300">
          <div>
            <h4 className="font-medium text-white mb-2">文档检查</h4>
            <ul className="space-y-1">
              <li>• 检查封面信息是否正确</li>
              <li>• 确认目录的生成和页码</li>
              <li>• 检查正文的格式和排版</li>
              <li>• 验证参考文献的格式</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-white mb-2">后续编辑</h4>
            <ul className="space-y-1">
              <li>• 可在Word中继续编辑内容</li>
              <li>• 请保持原有的格式设置</li>
              <li>• 建议保存为模板以便复用</li>
              <li>• 如需修改，可重新上传转换</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
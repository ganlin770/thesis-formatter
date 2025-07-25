import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, CheckCircle, AlertCircle, Loader2, Download, RefreshCw } from 'lucide-react';
import { useDocument } from '../contexts/DocumentContext';
import { toast } from 'sonner';
import { formatDocument } from '../services/documentFormatter';

const ProcessPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, setStep, setProcessingStatus, setResultFile } = useDocument();
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStage, setCurrentStage] = useState(0);

  const processingStages = [
    {
      id: 'parsing',
      title: '解析文档结构',
      description: '正在分析文档内容和结构...',
      duration: 2000
    },
    {
      id: 'formatting',
      title: '应用格式模板',
      description: '正在应用江西财经大学格式标准...',
      duration: 3000
    },
    {
      id: 'cover',
      title: '生成封面和目录',
      description: '正在生成标准封面和自动目录...',
      duration: 2000
    },
    {
      id: 'references',
      title: '处理参考文献',
      description: '正在格式化参考文献和脚注...',
      duration: 2000
    },
    {
      id: 'finalizing',
      title: '完成文档生成',
      description: '正在完成最终文档生成...',
      duration: 1000
    }
  ];

  useEffect(() => {
    setStep(3);
    if (!state.documentFile || !state.thesisInfo.title) {
      toast.error('请先完成文档上传和信息配置');
      navigate('/upload');
      return;
    }

    // 自动开始处理
    startProcessing();
  }, [setStep, state.documentFile, state.thesisInfo.title, navigate]);

  const startProcessing = async () => {
    if (isProcessing) return;
    
    setIsProcessing(true);
    setCurrentStage(0);
    setProcessingStatus({ stage: 'parsing', progress: 0, message: '开始处理文档...' });

    try {
      // 模拟处理过程
      for (let i = 0; i < processingStages.length; i++) {
        const stage = processingStages[i];
        setCurrentStage(i);
        setProcessingStatus({
          stage: stage.id as any,
          progress: Math.round((i / processingStages.length) * 100),
          message: stage.description
        });

        // 模拟处理时间
        await new Promise(resolve => setTimeout(resolve, stage.duration));
      }

      // 实际文档处理
      setProcessingStatus({
        stage: 'generating',
        progress: 90,
        message: '正在生成最终文档...'
      });

      const result = await formatDocument(state.documentFile!, state.thesisInfo, state.conversionSettings);
      
      if (result.success && result.blob) {
        setResultFile(result.blob, result.fileName || '格式化论文.docx');
        setProcessingStatus({
          stage: 'completed',
          progress: 100,
          message: '文档处理完成！'
        });
        toast.success('文档格式化完成！');
        
        // 自动跳转到结果页面
        setTimeout(() => {
          navigate('/result');
        }, 2000);
      } else {
        throw new Error(result.error || '文档处理失败');
      }
    } catch (error) {
      console.error('Processing error:', error);
      const errorMessage = error instanceof Error ? error.message : '文档处理失败';
      
      setProcessingStatus({
        stage: 'error',
        progress: 0,
        message: errorMessage,
        error: errorMessage
      });
      
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const retryProcessing = () => {
    startProcessing();
  };

  const goToResult = () => {
    if (state.resultFile) {
      navigate('/result');
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">
          <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            文档处理中
          </span>
        </h1>
        <p className="text-slate-300">
          正在按照江西财经大学标准进行格式化处理，请稍候...
        </p>
      </div>

      {/* Progress Overview */}
      <div className="glass-card p-6 rounded-xl mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">处理进度</h3>
          <span className="text-2xl font-bold text-blue-400">
            {state.processingStatus.progress}%
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-slate-700 rounded-full h-3 mb-4">
          <div 
            className="progress-bar h-3 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${state.processingStatus.progress}%` }}
          />
        </div>
        
        <p className="text-slate-300 text-center">
          {state.processingStatus.message}
        </p>
      </div>

      {/* Processing Stages */}
      <div className="space-y-4 mb-8">
        {processingStages.map((stage, index) => {
          const isActive = index === currentStage && isProcessing;
          const isCompleted = index < currentStage || state.processingStatus.stage === 'completed';
          const isError = state.processingStatus.stage === 'error' && index === currentStage;
          
          return (
            <div key={stage.id} className={`glass-card p-4 rounded-lg transition-all duration-300 ${
              isActive ? 'ring-2 ring-blue-500/50 bg-blue-900/20' : 
              isCompleted ? 'bg-green-900/20' : 
              isError ? 'bg-red-900/20' : ''
            }`}>
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  isActive ? 'bg-blue-600' : 
                  isCompleted ? 'bg-green-600' : 
                  isError ? 'bg-red-600' : 'bg-slate-600'
                }`}>
                  {isActive ? (
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  ) : isCompleted ? (
                    <CheckCircle className="w-5 h-5 text-white" />
                  ) : isError ? (
                    <AlertCircle className="w-5 h-5 text-white" />
                  ) : (
                    <span className="text-white font-medium">{index + 1}</span>
                  )}
                </div>
                
                <div className="flex-1">
                  <h4 className={`font-medium ${
                    isActive ? 'text-blue-400' : 
                    isCompleted ? 'text-green-400' : 
                    isError ? 'text-red-400' : 'text-slate-400'
                  }`}>
                    {stage.title}
                  </h4>
                  <p className="text-sm text-slate-400">
                    {stage.description}
                  </p>
                </div>
                
                <div className="text-sm">
                  {isActive && (
                    <span className="text-blue-400 font-medium">处理中...</span>
                  )}
                  {isCompleted && (
                    <span className="text-green-400 font-medium">已完成</span>
                  )}
                  {isError && (
                    <span className="text-red-400 font-medium">处理失败</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Error Message */}
      {state.processingStatus.stage === 'error' && (
        <div className="glass-card p-6 rounded-xl mb-8 bg-red-900/20 border border-red-500/50">
          <div className="flex items-center space-x-3 mb-4">
            <AlertCircle className="w-6 h-6 text-red-400" />
            <h3 className="text-lg font-semibold text-red-400">处理错误</h3>
          </div>
          <p className="text-red-300 mb-4">
            {state.processingStatus.error || '未知错误'}
          </p>
          <button
            onClick={retryProcessing}
            className="btn-primary flex items-center space-x-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>重新处理</span>
          </button>
        </div>
      )}

      {/* Success Message */}
      {state.processingStatus.stage === 'completed' && (
        <div className="glass-card p-6 rounded-xl mb-8 bg-green-900/20 border border-green-500/50">
          <div className="flex items-center space-x-3 mb-4">
            <CheckCircle className="w-6 h-6 text-green-400" />
            <h3 className="text-lg font-semibold text-green-400">处理完成</h3>
          </div>
          <p className="text-green-300 mb-4">
            文档已成功转换为江西财经大学毕业论文标准格式！
          </p>
          <button
            onClick={goToResult}
            className="btn-success flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>查看结果</span>
          </button>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => navigate('/config')}
          className="btn-secondary px-6 py-3"
          disabled={isProcessing}
        >
          返回上一步
        </button>
        
        {state.processingStatus.stage === 'completed' && (
          <button
            onClick={goToResult}
            className="btn-primary px-6 py-3"
          >
            下一步：查看结果
          </button>
        )}
      </div>

      {/* Processing Info */}
      <div className="mt-12 glass-card p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4">处理说明</h3>
        <div className="grid md:grid-cols-2 gap-6 text-sm text-slate-300">
          <div>
            <h4 className="font-medium text-white mb-2">正在处理的内容</h4>
            <ul className="space-y-1">
              <li>• 文档结构解析和优化</li>
              <li>• 封面信息和格式设置</li>
              <li>• 目录自动生成和编号</li>
              <li>• 正文格式和样式调整</li>
              <li>• 图表编号和引用处理</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-white mb-2">格式标准</h4>
            <ul className="space-y-1">
              <li>• 页面设置：A4纸张，标准边距</li>
              <li>• 字体设置：宋体、黑体、楷体</li>
              <li>• 行距设置：固定22pt</li>
              <li>• 页眉页脚：江西财经大学标识</li>
              <li>• 参考文献：国家标准格式</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessPage;
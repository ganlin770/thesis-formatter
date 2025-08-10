import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, User, Book, Calendar, School, GraduationCap, FileText, Save, Download, Loader2, AlertCircle } from 'lucide-react';
import { useDocument } from '../contexts/DocumentContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

const ConfigPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, setStep, setThesisInfo, saveThesisInfoToDatabase, loadThesisInfoFromDatabase } = useDocument();
  const { user, initialized } = useAuth();
  const [formData, setFormData] = useState(state.thesisInfo);
  const [isModified, setIsModified] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  useEffect(() => {
    setStep(2);
    if (!state.documentFile) {
      toast.error('请先上传文档');
      navigate('/upload');
    }
  }, [setStep, state.documentFile, navigate]);

  // 同步表单数据与state
  useEffect(() => {
    setFormData(state.thesisInfo);
  }, [state.thesisInfo]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setIsModified(true);
  };

  const saveAndContinue = () => {
    // 验证必填字段
    const requiredFields = {
      title: '论文标题',
      author: '作者姓名',
      studentId: '学号',
      major: '专业',
      supervisor: '指导教师',
      abstract: '中文摘要',
      keywords: '中文关键词'
    };

    for (const [field, label] of Object.entries(requiredFields)) {
      if (!formData[field as keyof typeof formData].trim()) {
        toast.error(`请填写${label}`);
        return;
      }
    }

    setThesisInfo(formData);
    toast.success('论文信息已保存');
    navigate('/process');
  };

  const saveConfig = async () => {
    // 检查认证状态
    if (!initialized) {
      console.log('[saveConfig] 认证系统尚未初始化');
      toast.warning('认证系统正在初始化，请稍后再试');
      return;
    }
    
    if (!user) {
      console.log('[saveConfig] 用户未登录');
      toast.error('请先登录后再保存配置');
      return;
    }
    
    setIsSaving(true);
    try {
      console.log('[saveConfig] 开始保存配置，用户:', user.email);
      // 先更新本地状态
      setThesisInfo(formData);
      // 直接使用当前表单数据进行保存，避免依赖异步的 state
      const result = await saveThesisInfoToDatabase(formData);
      
      if (result.success) {
        console.log('[saveConfig] 配置保存成功');
        setIsModified(false);
        toast.success('配置已成功保存到云端！');
      } else {
        console.error('[saveConfig] 保存失败:', result.error);
        toast.error(`保存失败: ${result.error || '未知错误'}`);
      }
    } catch (error) {
      console.error('[saveConfig] 保存配置异常:', error);
      toast.error('保存配置时发生错误，请查看控制台了解详情');
    } finally {
      setIsSaving(false);
    }
  };

  const loadConfig = async () => {
    // 检查认证状态
    if (!initialized) {
      console.log('[loadConfig] 认证系统尚未初始化');
      toast.warning('认证系统正在初始化，请稍后再试');
      return;
    }
    
    if (!user) {
      console.log('[loadConfig] 用户未登录');
      toast.error('请先登录后再加载配置');
      return;
    }
    
    setIsLoading(true);
    try {
      console.log('[loadConfig] 开始加载配置，用户:', user.email);
      const result = await loadThesisInfoFromDatabase();
      
      if (result.success && result.data) {
        console.log('[loadConfig] 配置加载成功:', result.data);
        // 直接使用返回的数据更新表单
        setFormData(result.data);
        setIsModified(false);
        // 同步到全局 state，确保后续页面读取到最新数据
        setThesisInfo(result.data);
        toast.success('配置已从云端加载！');
      } else if (result.success && !result.data) {
        console.log('[loadConfig] 云端暂无保存的配置');
        toast.info('云端暂无保存的配置，您可以填写新配置并保存');
      } else {
        console.error('[loadConfig] 加载失败:', result.error);
        toast.error(`加载失败: ${result.error || '未知错误'}`);
      }
    } catch (error) {
      console.error('[loadConfig] 加载配置异常:', error);
      toast.error('加载配置时发生错误，请查看控制台了解详情');
    } finally {
      setIsLoading(false);
    }
  };
  
  // 当认证系统初始化完成且用户已登录时，自动加载一次配置
  useEffect(() => {
    if (initialized && user && !hasLoadedOnce) {
      console.log('[ConfigPage] 认证已初始化，尝试自动加载配置...');
      setHasLoadedOnce(true);
      
      // 延迟一小段时间确保所有状态都已稳定
      const timer = setTimeout(() => {
        loadConfig();
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [initialized, user, hasLoadedOnce]);

  const inputFields = [
    {
      section: '基本信息',
      icon: User,
      fields: [
        { key: 'title', label: '论文标题', type: 'text', required: true, placeholder: '请输入论文标题' },
        { key: 'author', label: '作者姓名', type: 'text', required: true, placeholder: '请输入作者姓名' },
        { key: 'studentId', label: '学号', type: 'text', required: true, placeholder: '请输入学号' },
        { key: 'supervisor', label: '指导教师', type: 'text', required: true, placeholder: '请输入指导教师姓名' }
      ]
    },
    {
      section: '学术信息',
      icon: GraduationCap,
      fields: [
        { key: 'university', label: '学校名称', type: 'text', required: false, placeholder: '江西财经大学' },
        { key: 'college', label: '学院名称', type: 'text', required: false, placeholder: '现代经济管理学院' },
        { key: 'major', label: '专业', type: 'text', required: true, placeholder: '请输入专业名称' },
        { key: 'date', label: '完成日期', type: 'date', required: false }
      ]
    },
    {
      section: '摘要信息',
      icon: FileText,
      fields: [
        { key: 'abstract', label: '中文摘要', type: 'textarea', required: true, placeholder: '请输入中文摘要，建议300-500字' },
        { key: 'keywords', label: '中文关键词', type: 'text', required: true, placeholder: '请输入关键词，用分号分隔' },
        { key: 'abstractEn', label: '英文摘要', type: 'textarea', required: false, placeholder: '请输入英文摘要（可选）' },
        { key: 'keywordsEn', label: '英文关键词', type: 'text', required: false, placeholder: '请输入英文关键词，用分号分隔（可选）' }
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">
          <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            配置论文信息
          </span>
        </h1>
        <p className="text-slate-300">
          填写论文的基本信息，系统将根据这些信息生成标准格式的封面和内容
        </p>
      </div>

      {/* Document Info */}
      {state.documentFile && (
        <div className="glass-card p-6 rounded-xl mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <FileText className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">已上传文档</h3>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-white font-medium">{state.documentFile.name}</p>
              <p className="text-sm text-slate-400">
                {state.documentFile.type === 'word' ? 'Word文档' : 'Markdown文档'} • 
                {(state.documentFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Configuration Form */}
      <div className="space-y-8">
        {inputFields.map((section, sectionIndex) => {
          const Icon = section.icon;
          return (
            <div key={sectionIndex} className="glass-card p-6 rounded-xl">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white">{section.section}</h3>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {section.fields.map((field) => {
                  const value = formData[field.key as keyof typeof formData] || '';
                  return (
                    <div key={field.key} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        {field.label}
                        {field.required && <span className="text-red-400 ml-1">*</span>}
                      </label>
                      
                      {field.type === 'textarea' ? (
                        <textarea
                          value={value}
                          onChange={(e) => handleInputChange(field.key, e.target.value)}
                          placeholder={field.placeholder}
                          rows={4}
                          className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                        />
                      ) : (
                        <input
                          type={field.type}
                          value={value}
                          onChange={(e) => handleInputChange(field.key, e.target.value)}
                          placeholder={field.placeholder}
                          className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center mt-8">
        <button
          onClick={() => navigate('/upload')}
          className="btn-secondary px-6 py-3"
        >
          返回上一步
        </button>
        
        <div className="flex space-x-4">
          <button
            onClick={loadConfig}
            disabled={isLoading}
            className="btn-secondary px-6 py-3 flex items-center space-x-2"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{isLoading ? '加载中...' : '加载配置'}</span>
          </button>

          {isModified && (
            <button
              onClick={saveConfig}
              disabled={isSaving}
              className="btn-secondary px-6 py-3 flex items-center space-x-2"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{isSaving ? '保存中...' : '保存配置'}</span>
            </button>
          )}
          
          <button
            onClick={saveAndContinue}
            className="btn-primary px-6 py-3"
          >
            下一步：开始转换
          </button>
        </div>
      </div>

      {/* Help Section */}
      <div className="mt-12 glass-card p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Book className="w-5 h-5 mr-2" />
          填写说明
        </h3>
        <div className="grid md:grid-cols-2 gap-6 text-sm text-slate-300">
          <div>
            <h4 className="font-medium text-white mb-2">必填信息</h4>
            <ul className="space-y-1">
              <li>• 论文标题：将显示在封面和页眉中</li>
              <li>• 作者姓名、学号：用于封面和文档信息</li>
              <li>• 指导教师：显示在封面中</li>
              <li>• 中文摘要和关键词：符合学术规范</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-white mb-2">可选信息</h4>
            <ul className="space-y-1">
              <li>• 英文摘要和关键词：提高论文国际化水平</li>
              <li>• 学校和学院信息：可使用默认值</li>
              <li>• 完成日期：默认为当前日期</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-white mb-2">云端存储</h4>
            <ul className="space-y-1">
              <li>• 配置自动保存到云端数据库</li>
              <li>• 支持跨设备同步，避免重复填写</li>
              <li>• 点击"加载配置"获取最新保存的信息</li>
              <li>• 修改后点击"保存配置"立即同步到云端</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfigPage;
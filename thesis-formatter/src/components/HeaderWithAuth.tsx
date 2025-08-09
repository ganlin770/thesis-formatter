import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileText, Settings, Download, Upload, Home, BookOpen, User, LogOut } from 'lucide-react';
import { useDocument } from '../contexts/DocumentContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

const HeaderWithAuth: React.FC = () => {
  const location = useLocation();
  const { state } = useDocument();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('已退出登录');
    } catch (error) {
      toast.error('退出失败');
    }
  };

  // 不在认证页面时显示导航
  if (location.pathname === '/auth') {
    return (
      <header className="bg-slate-800/50 backdrop-blur-lg border-b border-slate-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Link to="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                毕业论文格式转换工具
              </h1>
              <p className="text-sm text-slate-400">
                江西财经大学标准格式自动化处理
              </p>
            </div>
          </Link>
        </div>
      </header>
    );
  }

  const navItems = [
    { path: '/', icon: Home, label: '首页' },
    { path: '/upload', icon: Upload, label: '上传文档' },
    { path: '/config', icon: Settings, label: '配置信息' },
    { path: '/process', icon: FileText, label: '格式转换' },
    { path: '/result', icon: Download, label: '下载结果' }
  ];

  const getStepIndex = (path: string) => {
    const stepMap: { [key: string]: number } = {
      '/': 0,
      '/upload': 1,
      '/config': 2,
      '/process': 3,
      '/result': 4
    };
    return stepMap[path] || 0;
  };

  const currentStepIndex = getStepIndex(location.pathname);

  return (
    <header className="bg-slate-800/50 backdrop-blur-lg border-b border-slate-700 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        {/* Logo and Title */}
        <div className="flex items-center justify-between py-4">
          <Link to="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                毕业论文格式转换工具
              </h1>
              <p className="text-sm text-slate-400">
                江西财经大学标准格式自动化处理
              </p>
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-4">
            {user && (
              <>
                <div className="flex items-center space-x-2 text-sm text-slate-400">
                  <User className="w-4 h-4" />
                  <span>{user.email}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-1 text-sm text-slate-400 hover:text-white transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>退出</span>
                </button>
              </>
            )}
            <div className="flex items-center space-x-2 text-sm text-slate-400">
              <span>当前进度：</span>
              <span className="text-blue-400 font-medium">
                {state.currentStep + 1}/5
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Steps */}
        <nav className="pb-4">
          <div className="flex items-center justify-between relative">
            {/* Progress Line */}
            <div className="absolute top-6 left-0 right-0 h-0.5 bg-slate-700">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500 ease-out"
                style={{ width: `${(currentStepIndex / (navItems.length - 1)) * 100}%` }}
              />
            </div>

            {navItems.map((item, index) => {
              const isActive = location.pathname === item.path;
              const isCompleted = index < currentStepIndex;
              const isAccessible = index <= state.currentStep;
              const Icon = item.icon;

              return (
                <div key={item.path} className="relative z-10">
                  {isAccessible ? (
                    <Link
                      to={item.path}
                      className={`flex flex-col items-center p-3 rounded-lg transition-all duration-200 ${
                        isActive 
                          ? 'bg-blue-600/20 text-blue-400' 
                          : isCompleted 
                          ? 'text-green-400 hover:bg-green-600/10' 
                          : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-300'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${
                        isActive 
                          ? 'border-blue-400 bg-blue-600/20' 
                          : isCompleted 
                          ? 'border-green-400 bg-green-600/20' 
                          : 'border-slate-600 bg-slate-800'
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs mt-2 font-medium hidden sm:block">
                        {item.label}
                      </span>
                    </Link>
                  ) : (
                    <div className={`flex flex-col items-center p-3 rounded-lg cursor-not-allowed text-slate-600`}>
                      <div className="w-12 h-12 rounded-full flex items-center justify-center border-2 border-slate-700 bg-slate-800">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs mt-2 font-medium hidden sm:block">
                        {item.label}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default HeaderWithAuth;
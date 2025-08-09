import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    // 显示加载状态
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-400" />
          <p className="text-slate-400">正在验证身份...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    // 未登录，重定向到认证页面
    return <Navigate to="/auth" replace />;
  }

  // 已登录，显示子组件
  return <>{children}</>;
};

export default ProtectedRoute;
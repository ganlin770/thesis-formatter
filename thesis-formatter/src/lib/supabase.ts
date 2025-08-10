import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://usyeheyrggjnpsaaccsx.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVzeWVoZXlyZ2dqbnBzYWFjY3N4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDkyOTE5NDMsImV4cCI6MjA2NDg2Nzk0M30.6tBgGrzz1nmmunapxtqdoYWpcs0JEUqutDVOj2Qytm0';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 数据库类型定义
export interface UserConfiguration {
  id?: string;
  user_id?: string;
  title: string;
  author: string;
  student_id: string;
  major: string;
  supervisor: string;
  university: string;
  college: string;
  completion_date: string;
  keywords: string;
  abstract: string;
  abstract_en?: string;
  keywords_en?: string;
  created_at?: string;
  updated_at?: string;
}

// 检查Supabase连接状态
async function checkSupabaseConnection(): Promise<boolean> {
  try {
    const { data, error } = await supabase.from('_health').select('*').limit(1);
    return !error;
  } catch (error) {
    return false;
  }
}

// 重试机制
async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
  }
  throw new Error('重试次数已达上限');
}

// 保存用户配置
export async function saveUserConfiguration(config: UserConfiguration): Promise<{ success: boolean; error?: string; data?: UserConfiguration }> {
  try {
    // 获取当前登录用户
    console.log('[saveUserConfiguration] 开始获取用户信息...');
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError) {
      console.error('[saveUserConfiguration] 获取用户信息失败:', authError);
      return { success: false, error: '获取用户信息失败' };
    }
    
    if (!user) {
      console.log('[saveUserConfiguration] 用户未登录');
      return { success: false, error: '请先登录' };
    }
    
    const userId = user.id;
    console.log('[saveUserConfiguration] 用户已认证，ID:', userId, 'Email:', user.email);
    console.log('[saveUserConfiguration] 准备保存的配置:', {
      title: config.title,
      author: config.author,
      student_id: config.student_id
    });
    
    const configData = {
      user_id: userId,
      title: config.title,
      author: config.author,
      student_id: config.student_id,
      major: config.major,
      supervisor: config.supervisor,
      university: config.university,
      college: config.college,
      completion_date: config.completion_date,
      keywords: config.keywords,
      abstract: config.abstract,
      abstract_en: config.abstract_en || '',
      keywords_en: config.keywords_en || ''
    };

    // 使用重试机制保存配置
    return await retryOperation(async () => {
      // 检查是否已存在配置
      console.log('[saveUserConfiguration] 检查是否已存在配置...');
      const { data: existing, error: checkError } = await supabase
        .from('user_configurations')
        .select('id')
        .eq('user_id', userId)
        .single();
      
      // 忽略PGRST116错误（没有找到记录）
      if (checkError && checkError.code !== 'PGRST116') {
        console.error('[saveUserConfiguration] 检查现有配置失败:', checkError);
      }

      if (existing) {
        console.log('[saveUserConfiguration] 更新现有配置，配置ID:', existing.id);
        // 更新现有配置
        const { data, error } = await supabase
          .from('user_configurations')
          .update({ ...configData, updated_at: new Date().toISOString() })
          .eq('user_id', userId)
          .select()
          .single();

        if (error) {
          console.error('[saveUserConfiguration] 更新配置失败:', {
            code: error.code,
            message: error.message,
            details: error.details
          });
          throw new Error(getErrorMessage(error));
        }

        console.log('[saveUserConfiguration] 配置更新成功，数据ID:', data?.id);
        return { success: true, data };
      } else {
        console.log('[saveUserConfiguration] 创建新配置...');
        // 创建新配置
        const { data, error } = await supabase
          .from('user_configurations')
          .insert(configData)
          .select()
          .single();

        if (error) {
          console.error('[saveUserConfiguration] 创建配置失败:', {
            code: error.code,
            message: error.message,
            details: error.details
          });
          throw new Error(getErrorMessage(error));
        }

        console.log('[saveUserConfiguration] 配置创建成功，数据ID:', data?.id);
        return { success: true, data };
      }
    });
  } catch (error) {
    console.error('[saveUserConfiguration] 保存配置异常:', error);
    const friendlyError = getFriendlyErrorMessage(error as Error);
    return { success: false, error: friendlyError };
  }
}

// 加载用户配置
export async function loadUserConfiguration(): Promise<{ success: boolean; error?: string; data?: UserConfiguration }> {
  try {
    // 获取当前登录用户
    console.log('[loadUserConfiguration] 开始获取用户信息...');
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError) {
      console.error('[loadUserConfiguration] 获取用户信息失败:', authError);
      return { success: false, error: '获取用户信息失败' };
    }
    
    if (!user) {
      console.log('[loadUserConfiguration] 用户未登录');
      return { success: false, error: '请先登录' };
    }
    
    const userId = user.id;
    console.log('[loadUserConfiguration] 用户已认证，ID:', userId, 'Email:', user.email);
    
    // 使用重试机制加载配置
    return await retryOperation(async () => {
      console.log('[loadUserConfiguration] 执行数据库查询...');
      
      const { data, error } = await supabase
        .from('user_configurations')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
        .limit(1)
        .single();

      if (error) {
        console.log('[loadUserConfiguration] 数据库查询返回错误:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        });
        
        if (error.code === 'PGRST116') {
          // 没有找到配置，返回成功但无数据
          console.log('[loadUserConfiguration] 未找到用户配置（这是正常的，用户可能还没有保存过配置）');
          return { success: true, data: undefined };
        }
        
        // RLS策略错误
        if (error.code === '42501' || error.message?.includes('row-level security')) {
          console.error('[loadUserConfiguration] RLS策略阻止了访问，用户ID:', userId);
          throw new Error('数据访问权限不足，请检查用户认证状态');
        }
        
        console.error('[loadUserConfiguration] 加载配置失败:', error);
        throw new Error(getErrorMessage(error));
      }

      console.log('[loadUserConfiguration] 成功加载配置:', {
        id: data?.id,
        user_id: data?.user_id,
        title: data?.title,
        updated_at: data?.updated_at
      });
      
      return { success: true, data };
    });
  } catch (error) {
    console.error('[loadUserConfiguration] 加载配置异常:', error);
    const friendlyError = getFriendlyErrorMessage(error as Error);
    return { success: false, error: friendlyError };
  }
}

// 获取当前用户信息
export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

// 删除用户配置
export async function deleteUserConfiguration(): Promise<{ success: boolean; error?: string }> {
  try {
    // 获取当前登录用户
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: '请先登录' };
    }
    
    const userId = user.id;
    
    const { error } = await supabase
      .from('user_configurations')
      .delete()
      .eq('user_id', userId);

    if (error) {
      console.error('删除配置失败:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('删除配置异常:', error);
    return { success: false, error: '删除配置时发生异常' };
  }
}

// 错误处理辅助函数
function getErrorMessage(error: any): string {
  if (error?.code) {
    switch (error.code) {
      case 'PGRST301':
        return '数据库连接超时，请稍后重试';
      case 'PGRST116':
        return '未找到数据';
      case '42P01':
        return '数据表不存在，请联系管理员';
      case '42501':
        return '权限不足，请检查访问权限';
      case 'ECONNREFUSED':
        return '数据库连接被拒绝';
      default:
        return error.message || '数据库操作失败';
    }
  }
  return error?.message || '未知错误';
}

function getFriendlyErrorMessage(error: Error): string {
  const message = error.message.toLowerCase();
  
  if (message.includes('failed to fetch') || message.includes('fetch')) {
    return '网络连接失败，请检查网络连接或稍后重试';
  }
  
  if (message.includes('timeout') || message.includes('超时')) {
    return '请求超时，请稍后重试';
  }
  
  if (message.includes('econnrefused') || message.includes('连接被拒绝')) {
    return '服务暂时不可用，正在启动中，请稍后重试';
  }
  
  if (message.includes('unauthorized') || message.includes('权限')) {
    return '访问权限不足，请检查配置';
  }
  
  if (message.includes('not found') || message.includes('找不到')) {
    return '数据不存在或已被删除';
  }
  
  if (message.includes('重试次数已达上限')) {
    return '多次尝试失败，请稍后重试或检查网络连接';
  }
  
  // 如果是已知的友好错误消息，直接返回
  if (message.includes('数据库') || message.includes('网络') || message.includes('服务')) {
    return error.message;
  }
  
  return '操作失败，请稍后重试';
}

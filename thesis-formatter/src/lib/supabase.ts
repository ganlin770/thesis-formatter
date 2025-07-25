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

// 保存用户配置
export async function saveUserConfiguration(config: UserConfiguration): Promise<{ success: boolean; error?: string; data?: UserConfiguration }> {
  try {
    // 生成简单的用户标识（基于浏览器特征）
    const userId = generateUserId();
    console.log('保存用户配置，用户ID:', userId);
    console.log('配置数据:', config);
    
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

    // 检查是否已存在配置
    const { data: existing } = await supabase
      .from('user_configurations')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (existing) {
      console.log('更新现有配置，ID:', existing.id);
      // 更新现有配置
      const { data, error } = await supabase
        .from('user_configurations')
        .update({ ...configData, updated_at: new Date().toISOString() })
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        console.error('更新配置失败:', error);
        return { success: false, error: error.message };
      }

      console.log('配置更新成功:', data);
      return { success: true, data };
    } else {
      console.log('创建新配置');
      // 创建新配置
      const { data, error } = await supabase
        .from('user_configurations')
        .insert(configData)
        .select()
        .single();

      if (error) {
        console.error('创建配置失败:', error);
        return { success: false, error: error.message };
      }

      console.log('配置创建成功:', data);
      return { success: true, data };
    }
  } catch (error) {
    console.error('保存配置异常:', error);
    return { success: false, error: '保存配置时发生异常' };
  }
}

// 加载用户配置
export async function loadUserConfiguration(): Promise<{ success: boolean; error?: string; data?: UserConfiguration }> {
  try {
    const userId = generateUserId();
    console.log('尝试加载用户配置，用户ID:', userId);
    
    const { data, error } = await supabase
      .from('user_configurations')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      console.log('数据库查询错误:', error);
      if (error.code === 'PGRST116') {
        // 没有找到配置，返回成功但无数据
        console.log('未找到用户配置数据');
        return { success: true, data: undefined };
      }
      console.error('加载配置失败:', error);
      return { success: false, error: error.message };
    }

    console.log('成功加载用户配置:', data);
    return { success: true, data };
  } catch (error) {
    console.error('加载配置异常:', error);
    return { success: false, error: '加载配置时发生异常' };
  }
}

// 生成简单的用户标识
function generateUserId(): string {
  // 基于浏览器和时间戳生成用户标识
  const userAgent = navigator.userAgent;
  const screen = `${window.screen.width}x${window.screen.height}`;
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  
  // 检查localStorage中是否已有用户ID
  let storedUserId = localStorage.getItem('thesis_formatter_user_id');
  
  if (!storedUserId) {
    // 生成新的用户ID
    const browserFingerprint = btoa(`${userAgent}_${screen}_${timezone}_${Date.now()}`);
    storedUserId = `user_${browserFingerprint.substring(0, 16)}`;
    localStorage.setItem('thesis_formatter_user_id', storedUserId);
  }
  
  return storedUserId;
}

// 删除用户配置
export async function deleteUserConfiguration(): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = generateUserId();
    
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

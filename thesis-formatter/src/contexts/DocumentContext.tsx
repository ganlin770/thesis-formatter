import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { saveUserConfiguration, loadUserConfiguration, UserConfiguration } from '../lib/supabase';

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
  abstractEn: string;
  keywordsEn: string;
}

interface DocumentFile {
  file: File;
  type: 'word' | 'markdown';
  content?: string;
  name: string;
  size: number;
}

interface TocEntry {
  title: string;
  level: 1 | 2 | 3;
  pageNumber: number;
  hasNumbering?: boolean;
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
  customTocEntries?: TocEntry[];
}

interface ProcessingStatus {
  stage: 'idle' | 'uploading' | 'parsing' | 'formatting' | 'generating' | 'completed' | 'error';
  progress: number;
  message: string;
  error?: string;
}

interface DocumentState {
  currentStep: number;
  documentFile: DocumentFile | null;
  thesisInfo: ThesisInfo;
  conversionSettings: ConversionSettings;
  processingStatus: ProcessingStatus;
  resultFile: Blob | null;
  resultFileName: string;
}

type DocumentAction =
  | { type: 'SET_STEP'; payload: number }
  | { type: 'SET_DOCUMENT_FILE'; payload: DocumentFile }
  | { type: 'SET_THESIS_INFO'; payload: Partial<ThesisInfo> }
  | { type: 'SET_CONVERSION_SETTINGS'; payload: Partial<ConversionSettings> }
  | { type: 'SET_PROCESSING_STATUS'; payload: Partial<ProcessingStatus> }
  | { type: 'SET_RESULT_FILE'; payload: { file: Blob; fileName: string } }
  | { type: 'RESET_DOCUMENT' };

const initialThesisInfo: ThesisInfo = {
  title: '',
  author: '',
  studentId: '',
  major: '',
  supervisor: '',
  university: '江西财经大学',
  college: '现代经济管理学院',
  date: new Date().toISOString().split('T')[0],
  keywords: '',
  abstract: '',
  abstractEn: '',
  keywordsEn: ''
};

const initialConversionSettings: ConversionSettings = {
  template: 'jxufe',
  includePageNumbers: true,
  includeToc: true,
  includeHeader: true,
  includeFooter: true,
  fontSize: 12,
  lineSpacing: 22,
  marginTop: 25.4,
  marginBottom: 25.4,
  marginLeft: 31.8,
  marginRight: 31.8
};

const initialProcessingStatus: ProcessingStatus = {
  stage: 'idle',
  progress: 0,
  message: '待开始处理'
};

const initialState: DocumentState = {
  currentStep: 0,
  documentFile: null,
  thesisInfo: initialThesisInfo,
  conversionSettings: initialConversionSettings,
  processingStatus: initialProcessingStatus,
  resultFile: null,
  resultFileName: ''
};

function documentReducer(state: DocumentState, action: DocumentAction): DocumentState {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, currentStep: action.payload };
    
    case 'SET_DOCUMENT_FILE':
      return { ...state, documentFile: action.payload };
    
    case 'SET_THESIS_INFO':
      return {
        ...state,
        thesisInfo: { ...state.thesisInfo, ...action.payload }
      };
    
    case 'SET_CONVERSION_SETTINGS':
      return {
        ...state,
        conversionSettings: { ...state.conversionSettings, ...action.payload }
      };
    
    case 'SET_PROCESSING_STATUS':
      return {
        ...state,
        processingStatus: { ...state.processingStatus, ...action.payload }
      };
    
    case 'SET_RESULT_FILE':
      return {
        ...state,
        resultFile: action.payload.file,
        resultFileName: action.payload.fileName
      };
    
    case 'RESET_DOCUMENT':
      return initialState;
    
    default:
      return state;
  }
}

const DocumentContext = createContext<{
  state: DocumentState;
  dispatch: React.Dispatch<DocumentAction>;
  // Helper functions
  setStep: (step: number) => void;
  setDocumentFile: (file: DocumentFile) => void;
  setThesisInfo: (info: Partial<ThesisInfo>) => void;
  setConversionSettings: (settings: Partial<ConversionSettings>) => void;
  setProcessingStatus: (status: Partial<ProcessingStatus>) => void;
  setResultFile: (file: Blob, fileName: string) => void;
  resetDocument: () => void;
  // Database functions
  saveThesisInfoToDatabase: () => Promise<{ success: boolean; error?: string }>;
  loadThesisInfoFromDatabase: () => Promise<{ success: boolean; error?: string; data?: ThesisInfo }>;
} | null>(null);

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(documentReducer, initialState);

  const setStep = (step: number) => {
    dispatch({ type: 'SET_STEP', payload: step });
  };

  const setDocumentFile = (file: DocumentFile) => {
    dispatch({ type: 'SET_DOCUMENT_FILE', payload: file });
  };

  const setThesisInfo = (info: Partial<ThesisInfo>) => {
    dispatch({ type: 'SET_THESIS_INFO', payload: info });
  };

  const setConversionSettings = (settings: Partial<ConversionSettings>) => {
    dispatch({ type: 'SET_CONVERSION_SETTINGS', payload: settings });
  };

  const setProcessingStatus = (status: Partial<ProcessingStatus>) => {
    dispatch({ type: 'SET_PROCESSING_STATUS', payload: status });
  };

  const setResultFile = (file: Blob, fileName: string) => {
    dispatch({ type: 'SET_RESULT_FILE', payload: { file, fileName } });
  };

  const resetDocument = () => {
    dispatch({ type: 'RESET_DOCUMENT' });
  };

  // 保存配置到数据库
  const saveThesisInfoToDatabase = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      const config: UserConfiguration = {
        title: state.thesisInfo.title,
        author: state.thesisInfo.author,
        student_id: state.thesisInfo.studentId,
        major: state.thesisInfo.major,
        supervisor: state.thesisInfo.supervisor,
        university: state.thesisInfo.university,
        college: state.thesisInfo.college,
        completion_date: state.thesisInfo.date,
        keywords: state.thesisInfo.keywords,
        abstract: state.thesisInfo.abstract,
        abstract_en: state.thesisInfo.abstractEn,
        keywords_en: state.thesisInfo.keywordsEn
      };

      const result = await saveUserConfiguration(config);
      return result;
    } catch (error) {
      console.error('保存配置到数据库失败:', error);
      return { success: false, error: '保存配置失败' };
    }
  };

  // 从数据库加载配置
  const loadThesisInfoFromDatabase = async (): Promise<{ success: boolean; error?: string; data?: ThesisInfo }> => {
    try {
      console.log('开始从数据库加载配置...');
      const result = await loadUserConfiguration();
      
      if (result.success && result.data) {
        console.log('配置数据加载成功:', result.data);
        const loadedInfo: ThesisInfo = {
          title: result.data.title || '',
          author: result.data.author || '',
          studentId: result.data.student_id || '',
          major: result.data.major || '',
          supervisor: result.data.supervisor || '',
          university: result.data.university || '江西财经大学',
          college: result.data.college || '现代经济管理学院',
          date: result.data.completion_date || new Date().toISOString().split('T')[0],
          keywords: result.data.keywords || '',
          abstract: result.data.abstract || '',
          abstractEn: result.data.abstract_en || '',
          keywordsEn: result.data.keywords_en || ''
        };

        dispatch({ type: 'SET_THESIS_INFO', payload: loadedInfo });
        console.log('配置已更新到state:', loadedInfo);
        
        // 返回加载的数据
        return { success: true, data: loadedInfo };
      } else {
        console.log('没有找到配置数据或加载失败:', result.error);
        return { success: result.success, error: result.error };
      }
    } catch (error) {
      console.error('从数据库加载配置失败:', error);
      return { success: false, error: '加载配置失败' };
    }
  };

  // 组件挂载时自动加载配置
  useEffect(() => {
    const autoLoadConfig = async () => {
      try {
        console.log('自动加载配置...');
        const result = await loadUserConfiguration();
        
        if (result.success && result.data) {
          console.log('配置加载成功:', result.data);
          const loadedInfo: ThesisInfo = {
            title: result.data.title || '',
            author: result.data.author || '',
            studentId: result.data.student_id || '',
            major: result.data.major || '',
            supervisor: result.data.supervisor || '',
            university: result.data.university || '江西财经大学',
            college: result.data.college || '现代经济管理学院',
            date: result.data.completion_date || new Date().toISOString().split('T')[0],
            keywords: result.data.keywords || '',
            abstract: result.data.abstract || '',
            abstractEn: result.data.abstract_en || '',
            keywordsEn: result.data.keywords_en || ''
          };

          dispatch({ type: 'SET_THESIS_INFO', payload: loadedInfo });
        } else {
          console.log('未找到保存的配置或加载失败:', result.error);
        }
      } catch (error) {
        console.error('自动加载配置失败:', error);
      }
    };

    autoLoadConfig();
  }, []); // 空依赖数组是正确的，因为我们只想在组件挂载时执行一次

  return (
    <DocumentContext.Provider value={{
      state,
      dispatch,
      setStep,
      setDocumentFile,
      setThesisInfo,
      setConversionSettings,
      setProcessingStatus,
      setResultFile,
      resetDocument,
      saveThesisInfoToDatabase,
      loadThesisInfoFromDatabase
    }}>
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocument() {
  const context = useContext(DocumentContext);
  if (!context) {
    throw new Error('useDocument must be used within a DocumentProvider');
  }
  return context;
}

// Export types for use in other components
export type { TocEntry, ThesisInfo, DocumentFile, ConversionSettings, ProcessingStatus };
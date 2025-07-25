import React, { createContext, useContext, useReducer, ReactNode } from 'react';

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
      resetDocument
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
import React, { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, File, AlertCircle, CheckCircle, X } from 'lucide-react';
import { useDocument } from '../contexts/DocumentContext';
import { toast } from 'sonner';
import mammoth from 'mammoth';

const UploadPage: React.FC = () => {
  const navigate = useNavigate();
  const { setStep, setDocumentFile } = useDocument();
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string>('');
  const [filePreview, setFilePreview] = useState<string>('');

  useEffect(() => {
    setStep(1);
  }, [setStep]);

  const processWordFile = async (file: File): Promise<string> => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value;
    } catch (error) {
      console.error('Word file processing error:', error);
      throw new Error('Word文档解析失败，请确保文件格式正确');
    }
  };

  const processMarkdownFile = async (file: File): Promise<string> => {
    try {
      return await file.text();
    } catch (error) {
      console.error('Markdown file processing error:', error);
      throw new Error('Markdown文档读取失败');
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setUploadedFile(file);
    setIsProcessing(true);

    try {
      let content = '';
      let fileType: 'word' | 'markdown';

      if (file.name.toLowerCase().endsWith('.docx')) {
        fileType = 'word';
        content = await processWordFile(file);
        toast.success('Word文档解析成功');
      } else if (file.name.toLowerCase().endsWith('.md')) {
        fileType = 'markdown';
        content = await processMarkdownFile(file);
        toast.success('Markdown文档读取成功');
      } else {
        throw new Error('不支持的文件格式');
      }

      setFileContent(content);
      setFilePreview(content.substring(0, 500) + (content.length > 500 ? '...' : ''));

      const documentFile = {
        file,
        type: fileType,
        content,
        name: file.name,
        size: file.size
      };

      setDocumentFile(documentFile);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '文件处理失败';
      toast.error(errorMessage);
      console.error('File processing error:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [setDocumentFile]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/markdown': ['.md']
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024 // 50MB
  });

  const removeFile = () => {
    setUploadedFile(null);
    setFileContent('');
    setFilePreview('');
  };

  const continueToConfig = () => {
    if (!uploadedFile || !fileContent) {
      toast.error('请先上传文档');
      return;
    }
    navigate('/config');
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
        <h1 className="text-3xl font-bold mb-4">
          <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            上传文档
          </span>
        </h1>
        <p className="text-slate-300">
          支持Word文档(.docx)和Markdown文档(.md)，最大文件大小50MB
        </p>
      </div>

      {/* Upload Zone */}
      <div className="mb-8">
        <div
          {...getRootProps()}
          className={`upload-zone glass-card p-8 rounded-xl text-center cursor-pointer transition-all duration-300 ${
            isDragActive ? 'dragover' : ''
          } ${isProcessing ? 'pointer-events-none opacity-50' : ''}`}
        >
          <input {...getInputProps()} />
          
          {isProcessing ? (
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-lg font-medium text-blue-400">正在处理文档...</p>
              <p className="text-sm text-slate-400 mt-2">请稍候，正在解析文档内容</p>
            </div>
          ) : uploadedFile ? (
            <div className="flex flex-col items-center">
              <CheckCircle className="w-16 h-16 text-green-400 mb-4" />
              <p className="text-lg font-medium text-green-400 mb-2">文档上传成功</p>
              <p className="text-sm text-slate-400">点击重新选择文档</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <Upload className="w-16 h-16 text-blue-400 mb-4" />
              <p className="text-lg font-medium text-white mb-2">
                {isDragActive ? '释放文件以上传' : '拖拽文档到此处或点击选择'}
              </p>
              <p className="text-sm text-slate-400 mb-4">
                支持 .docx 和 .md 格式
              </p>
              <button className="btn-primary px-6 py-2">
                选择文件
              </button>
            </div>
          )}
        </div>

        {/* File Rejection Errors */}
        {fileRejections.length > 0 && (
          <div className="mt-4 p-4 bg-red-900/20 border border-red-500/50 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-red-400 font-medium">文件上传失败</span>
            </div>
            {fileRejections.map(({ file, errors }) => (
              <div key={file.name} className="text-sm text-red-300">
                <p className="font-medium">{file.name}:</p>
                <ul className="ml-4 mt-1">
                  {errors.map((error) => (
                    <li key={error.code}>• {error.message}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* File Info */}
      {uploadedFile && (
        <div className="glass-card p-6 rounded-xl mb-8">
          <div className="flex items-start justify-between mb-4">
            <h3 className="text-lg font-semibold text-white mb-2">已上传文档</h3>
            <button
              onClick={removeFile}
              className="text-slate-400 hover:text-red-400 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-12 h-12 bg-blue-600/20 rounded-lg flex items-center justify-center">
              {uploadedFile.name.toLowerCase().endsWith('.docx') ? (
                <FileText className="w-6 h-6 text-blue-400" />
              ) : (
                <File className="w-6 h-6 text-green-400" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-white font-medium">{uploadedFile.name}</p>
              <div className="flex items-center space-x-4 text-sm text-slate-400">
                <span>{formatFileSize(uploadedFile.size)}</span>
                <span>
                  {uploadedFile.name.toLowerCase().endsWith('.docx') ? 'Word文档' : 'Markdown文档'}
                </span>
              </div>
            </div>
          </div>

          {/* Content Preview */}
          {filePreview && (
            <div>
              <h4 className="text-sm font-medium text-slate-300 mb-2">文档预览：</h4>
              <div className="bg-slate-800/50 p-4 rounded-lg text-sm text-slate-300 max-h-40 overflow-y-auto">
                <pre className="whitespace-pre-wrap font-mono">{filePreview}</pre>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => navigate('/')}
          className="btn-secondary px-6 py-3"
        >
          返回首页
        </button>
        
        <button
          onClick={continueToConfig}
          disabled={!uploadedFile || isProcessing}
          className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
            uploadedFile && !isProcessing
              ? 'btn-primary'
              : 'bg-slate-700 text-slate-400 cursor-not-allowed'
          }`}
        >
          下一步：配置信息
        </button>
      </div>

      {/* Help Section */}
      <div className="mt-12 glass-card p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4">上传说明</h3>
        <div className="grid md:grid-cols-2 gap-6 text-sm text-slate-300">
          <div>
            <h4 className="font-medium text-white mb-2">Word文档 (.docx)</h4>
            <ul className="space-y-1">
              <li>• 支持Microsoft Word 2007及以上版本</li>
              <li>• 自动提取文档内容和基础格式</li>
              <li>• 保留文档的章节结构</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-white mb-2">Markdown文档 (.md)</h4>
            <ul className="space-y-1">
              <li>• 支持标准Markdown语法</li>
              <li>• 自动识别标题层级</li>
              <li>• 支持表格、图片、代码块等元素</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadPage;
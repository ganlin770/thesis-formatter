// 公文格式转换器核心功能
class OfficialDocFormatter {
    constructor() {
        this.init();
    }

    init() {
        // 绑定事件监听器
        document.getElementById('preview-btn').addEventListener('click', () => this.generatePreview());
        document.getElementById('export-word-btn').addEventListener('click', () => this.exportWord());
        document.getElementById('export-pdf-btn').addEventListener('click', () => this.exportPDF());
        
        // 智能文档上传功能（Word + OCR + AI分析）
        this.initSmartUpload();
        
        // DeepSeek API 配置
        this.setupDeepSeekAPI();
    }

    // 初始化智能文档上传功能（Word + 图片 + AI分析）
    initSmartUpload() {
        const uploadArea = document.getElementById('smart-upload-area');
        const fileInput = document.getElementById('smart-upload');
        const uploadBtn = document.getElementById('smart-upload-btn');
        const startProcessingBtn = document.getElementById('start-processing-btn');
        const clearFileBtn = document.getElementById('clear-file-btn');

        console.log('初始化智能上传功能...');
        console.log('上传按钮:', uploadBtn ? '存在' : '不存在');
        console.log('文件输入:', fileInput ? '存在' : '不存在');

        // 点击上传按钮
        if (uploadBtn) {
            uploadBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('上传按钮被点击');
                if (fileInput) {
                    fileInput.click();
                } else {
                    console.error('文件输入元素不存在');
                }
            });
            console.log('✅ 上传按钮事件绑定成功');
        } else {
            console.error('❌ 找不到上传按钮元素');
        }

        // 点击上传区域
        uploadArea.addEventListener('click', (e) => {
            if (e.target === uploadArea || e.target.classList.contains('upload-placeholder')) {
                fileInput.click();
            }
        });

        // 文件选择事件
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                console.log('文件选择事件触发');
                const file = e.target.files[0];
                if (file) {
                    console.log('选择的文件:', file.name, '大小:', (file.size / 1024 / 1024).toFixed(2) + 'MB');
                    this.handleSmartFile(file);
                } else {
                    console.log('没有选择文件');
                }
            });
            console.log('✅ 文件选择事件绑定成功');
        } else {
            console.error('❌ 文件输入元素不存在');
        }

        // 开始智能处理
        if (startProcessingBtn) {
            startProcessingBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('开始处理按钮被点击');
                if (this.currentSmartFile) {
                    console.log('当前文件:', this.currentSmartFile.name);
                    this.performSmartProcessing();
                } else {
                    console.log('没有选择文件');
                    this.showSmartError('请先选择文件');
                }
            });
            console.log('✅ 开始处理按钮事件绑定成功');
        } else {
            console.error('❌ 找不到开始处理按钮');
        }

        // 清除文件
        if (clearFileBtn) {
            clearFileBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('清除文件按钮被点击');
                this.clearSmartUpload();
            });
            console.log('✅ 清除文件按钮事件绑定成功');
        } else {
            console.error('❌ 找不到清除文件按钮');
        }

        // 拖拽功能
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
        });

        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                const file = files[0];
                this.handleSmartFile(file);
            }
        });
    }

    // 处理Word文档文件
    async handleWordFile(file) {
        // 检查文件大小（10MB限制）
        if (file.size > 10 * 1024 * 1024) {
            this.showUploadError('文件大小超过10MB限制');
            return;
        }

        // 显示进度条
        this.showUploadProgress();

        try {
            // 读取文件
            const arrayBuffer = await this.readFileAsArrayBuffer(file);
            
            // 更新进度
            this.updateProgress(30, '正在解析Word文档...');

            // 使用mammoth.js解析Word文档
            const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
            
            // 更新进度
            this.updateProgress(70, '正在智能识别格式...');

            // 解析文档内容
            const parsedContent = this.parseWordContent(result.value);
            
            // 更新进度
            this.updateProgress(90, '正在填充表单...');

            // 自动填充表单
            this.fillFormFromParsedContent(parsedContent);
            
            // 完成
            this.updateProgress(100, '解析完成！');
            
            setTimeout(() => {
                this.showUploadSuccess(file.name);
                // 自动生成预览
                this.generatePreview();
            }, 500);

        } catch (error) {
            console.error('Word文档解析失败:', error);
            this.showUploadError('Word文档解析失败，请检查文件格式');
        }
    }

    // 智能文件处理（统一入口：Word + 图片）
    handleSmartFile(file) {
        // 验证文件大小 (10MB)
        if (file.size > 10 * 1024 * 1024) {
            this.showSmartError('文件大小不能超过10MB');
            return;
        }

        // 存储当前文件
        this.currentSmartFile = file;
        
        // 根据文件类型显示预览
        if (file.type.startsWith('image/')) {
            this.showImagePreview(file);
        } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.name.endsWith('.docx')) {
            this.showWordPreview(file);
        } else {
            this.showSmartError('不支持的文件格式，请选择Word文档(.docx)或图片文件');
            return;
        }
    }

    // 显示图片预览
    showImagePreview(file) {
        const filePreview = document.getElementById('file-preview');
        const uploadPreview = document.querySelector('.upload-preview');
        const uploadPlaceholder = document.querySelector('#smart-upload-area .upload-placeholder');
        
        const reader = new FileReader();
        reader.onload = (e) => {
            filePreview.innerHTML = `
                <img src="${e.target.result}" style="max-width: 100%; max-height: 200px; border-radius: 8px;">
                <div class="file-info">
                    <strong>📷 图片文档:</strong> ${file.name}<br>
                    <strong>文件大小:</strong> ${(file.size / 1024 / 1024).toFixed(2)} MB<br>
                    <strong>处理方式:</strong> OCR文字识别 + DeepSeek AI分析
                </div>
            `;
            uploadPlaceholder.style.display = 'none';
            uploadPreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }

    // 显示Word文档预览
    showWordPreview(file) {
        const filePreview = document.getElementById('file-preview');
        const uploadPreview = document.querySelector('.upload-preview');
        const uploadPlaceholder = document.querySelector('#smart-upload-area .upload-placeholder');
        
        filePreview.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <div style="font-size: 48px; margin-bottom: 15px;">📄</div>
                <div class="file-info">
                                    <strong>📄 Word文档:</strong> ${file.name}<br>
                <strong>文件大小:</strong> ${(file.size / 1024 / 1024).toFixed(2)} MB<br>
                <strong>处理方式:</strong> Word→图片→OCR识别→DeepSeek AI分析
                </div>
            </div>
        `;
        uploadPlaceholder.style.display = 'none';
        uploadPreview.style.display = 'block';
    }

    // 执行智能处理
    async performSmartProcessing() {
        if (!this.currentSmartFile) {
            this.showSmartError('请先选择文件');
            return;
        }

        const file = this.currentSmartFile;
        
        try {
            // 显示处理状态
            this.showSmartProgress('开始智能处理...');
            
            let textContent = '';
            let analysisData = {};
            
            if (file.type.startsWith('image/')) {
                // 图片处理：OCR识别
                this.showSmartProgress('正在进行OCR文字识别...');
                
                const worker = await Tesseract.createWorker('chi_sim+eng');
                const { data } = await worker.recognize(file);
                await worker.terminate();
                
                textContent = data.text;
                analysisData = {
                    type: 'ocr',
                    confidence: data.confidence,
                    coordinates: data.words ? data.words.map(w => ({
                        text: w.text,
                        bbox: w.bbox,
                        confidence: w.confidence
                    })) : []
                };
                
                if (!textContent.trim()) {
                    throw new Error('未能识别到文字内容，请确保图片清晰且包含文字');
                }
                
            } else if (file.name.endsWith('.docx')) {
                // Word文档处理：优先尝试Word→图片→OCR识别，失败时降级到直接文本提取
                this.showSmartProgress('正在解析Word文档...');
                
                const arrayBuffer = await this.readFileAsArrayBuffer(file);
                
                try {
                    // 尝试Word→图片→OCR流程
                    this.showSmartProgress('正在将Word转换为图片...');
                    
                    // 将Word转换为HTML
                    const result = await mammoth.convertToHtml({ arrayBuffer: arrayBuffer });
                    
                    // 将HTML渲染为图片
                    const imageDataUrl = await this.convertHtmlToImage(result.value);
                    
                    this.showSmartProgress('正在对Word图片进行OCR识别...');
                    
                    // 对生成的图片进行OCR识别
                    const worker = await Tesseract.createWorker('chi_sim+eng');
                    const { data } = await worker.recognize(imageDataUrl);
                    await worker.terminate();
                    
                    textContent = data.text;
                    analysisData = {
                        type: 'word-ocr',
                        confidence: data.confidence,
                        originalFormat: 'docx',
                        coordinates: data.words ? data.words.map(w => ({
                            text: w.text,
                            bbox: w.bbox,
                            confidence: w.confidence
                        })) : []
                    };
                    
                    if (!textContent.trim()) {
                        throw new Error('Word文档OCR识别未提取到有效文本内容');
                    }
                    
                    console.log('Word→图片→OCR流程成功完成');
                    
                } catch (ocrError) {
                    console.warn('Word→图片→OCR流程失败，降级到直接文本提取:', ocrError);
                    
                    // 降级到直接文本提取
                    this.showSmartProgress('图片转换失败，使用文本提取模式...');
                    
                    const textResult = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
                    textContent = textResult.value;
                    analysisData = {
                        type: 'word-text',
                        originalFormat: 'docx',
                        fallbackReason: ocrError.message || ocrError.toString()
                    };
                    
                    if (!textContent.trim()) {
                        throw new Error('Word文档文本提取失败');
                    }
                    
                    console.log('降级到文本提取模式成功');
                }
            }
            
            // DeepSeek AI智能分析
            this.showSmartProgress('正在进行DeepSeek AI智能分析...');
            
            const aiAnalysis = await this.analyzeContentWithDeepSeek({
                text: textContent,
                ...analysisData
            });
            
            if (aiAnalysis.success) {
                // 填充表单
                this.fillFormFromSmartAnalysis(aiAnalysis);
                this.showSmartSuccess('智能处理完成！已自动填充表单');
                
                // 显示分析结果
                this.showSmartResult(aiAnalysis.data);
                
                // 自动生成预览
                setTimeout(() => {
                    this.generatePreview();
                }, 1000);
                
            } else {
                // 降级到基础文本分析
                this.showSmartProgress('AI分析失败，使用基础规则分析...');
                
                const basicAnalysis = this.parseContentBasic(textContent);
                this.fillFormFromBasicAnalysis(basicAnalysis);
                this.showSmartSuccess('智能处理完成！已自动填充表单（基础解析）');
                
                setTimeout(() => {
                    this.generatePreview();
                }, 1000);
            }
            
        } catch (error) {
            console.error('智能处理失败:', error);
            console.error('错误详情:', error.stack);
            const errorMessage = error.message || error.toString() || '未知错误';
            this.showSmartError(`智能处理失败: ${errorMessage}`);
        }
    }

    // 使用DeepSeek分析内容
    async analyzeContentWithDeepSeek(contentData) {
        try {
            const prompt = `你是专业的中文公文结构分析专家。请分析以下文档内容，提取公文的各个组成部分。

文档内容类型：${
    contentData.type === 'ocr' ? '图片OCR识别结果' : 
    contentData.type === 'word-ocr' ? 'Word文档转图片OCR识别结果' : 
    contentData.type === 'word-text' ? 'Word文档文本提取结果（降级模式）' : 
    'Word文档文本'
}
文本内容：
${contentData.text}

${(contentData.type === 'ocr' || contentData.type === 'word-ocr') ? `识别置信度：${contentData.confidence || 0}%` : ''}
${contentData.type === 'word-ocr' ? `原始格式：Word文档(.docx)，通过HTML渲染后OCR识别，保留了原始排版信息` : ''}
${contentData.type === 'word-text' ? `处理方式：直接从Word文档提取文本（${contentData.fallbackReason ? '降级原因: ' + contentData.fallbackReason : '标准文本提取'}）` : ''}

请按照中国公文标准格式，识别并提取：
1. 公文标题（通常在文档开头，字号较大，居中显示）
2. 领导职务和姓名（通常在标题下方，包含职务关键词如"主任"、"书记"、"市长"等）
3. 一级标题（通常使用"一、二、三..."或"第一章、第二章..."格式，字体为黑体）
4. 二级标题（通常使用"（一）、（二）..."格式，楷体GB2312加粗）
5. 三级标题（通常使用"1.、2.、3...."格式，仿宋GB2312）
6. 正文内容（除标题外的主要内容，保持标题层级结构）
7. 附件信息（通常在文档末尾，以"附件"开头）

请以JSON格式返回结果：
{
  "title": "提取的公文标题",
  "leaderInfo": "提取的领导信息",
  "content": "处理后的正文内容，保持标题层级结构",
  "attachment": "附件信息",
  "confidence": "分析置信度（0-100）",
  "analysis": "分析说明"
}`;

            const response = await fetch(this.DEEPSEEK_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.DEEPSEEK_API_KEY}`
                },
                body: JSON.stringify({
                    model: this.DEEPSEEK_MODEL,
                    messages: [
                        {
                            role: 'system',
                            content: '你是专业的中文公文分析专家，擅长从各种格式的文档中提取结构化信息。请严格按照中国公文格式标准进行分析，确保输出有效的JSON格式。'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.1,
                    max_tokens: 2000
                })
            });
            
            if (!response.ok) {
                throw new Error(`DeepSeek API错误: ${response.status}`);
            }
            
            const data = await response.json();
            const aiResponse = data.choices[0].message.content;
            
            // 解析JSON响应
            try {
                const parsed = JSON.parse(aiResponse);
                return {
                    success: true,
                    data: parsed
                };
            } catch (parseError) {
                console.warn('DeepSeek响应解析失败:', parseError);
                return { success: false, error: 'AI分析结果解析失败' };
            }
            
        } catch (error) {
            console.warn('DeepSeek API调用失败:', error);
            return { success: false, error: error.message };
        }
    }

    // 将HTML转换为图片
    async convertHtmlToImage(htmlContent) {
        return new Promise((resolve, reject) => {
            try {
                console.log('开始HTML转图片处理...');
                console.log('html2canvas是否可用:', typeof html2canvas);
                
                // 检查html2canvas是否可用
                if (typeof html2canvas === 'undefined') {
                    reject(new Error('html2canvas库未正确加载，请刷新页面重试'));
                    return;
                }
                
                // 检查HTML内容
                if (!htmlContent || htmlContent.trim() === '') {
                    reject(new Error('HTML内容为空，无法转换为图片'));
                    return;
                }
                
                console.log('HTML内容长度:', htmlContent.length);
                
                // 创建隐藏的容器来渲染HTML
                const container = document.createElement('div');
                container.style.cssText = `
                    position: absolute;
                    top: -10000px;
                    left: -10000px;
                    width: 800px;
                    padding: 40px;
                    background: white;
                    font-family: 'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
                    font-size: 14px;
                    line-height: 1.6;
                    color: #333;
                    border: 1px solid #ccc;
                `;
                
                // 添加一些基础样式来模拟Word文档
                const styledHtml = `
                    <style>
                        h1, h2, h3, h4, h5, h6 { 
                            font-weight: bold; 
                            margin: 15px 0 10px 0;
                            line-height: 1.2;
                        }
                        h1 { font-size: 24px; text-align: center; }
                        h2 { font-size: 20px; }
                        h3 { font-size: 18px; }
                        p { margin: 8px 0; }
                        ul, ol { margin: 10px 0; padding-left: 30px; }
                        li { margin: 5px 0; }
                        strong, b { font-weight: bold; }
                        em, i { font-style: italic; }
                    </style>
                    ${htmlContent}
                `;
                
                container.innerHTML = styledHtml;
                document.body.appendChild(container);
                
                console.log('容器已添加到DOM, 尺寸:', container.scrollWidth, 'x', container.scrollHeight);
                
                // 等待渲染完成
                setTimeout(() => {
                    // 使用html2canvas转换为图片
                    html2canvas(container, {
                        backgroundColor: '#ffffff',
                        scale: 2, // 提高分辨率，有利于OCR识别
                        useCORS: true,
                        allowTaint: true,
                        scrollX: 0,
                        scrollY: 0,
                        width: container.scrollWidth || 800,
                        height: container.scrollHeight || 600
                    }).then(canvas => {
                        console.log('html2canvas转换成功, canvas尺寸:', canvas.width, 'x', canvas.height);
                        
                        // 移除临时容器
                        if (document.body.contains(container)) {
                            document.body.removeChild(container);
                        }
                        
                        // 返回图片数据URL
                        const imageDataUrl = canvas.toDataURL('image/png');
                        console.log('图片数据URL长度:', imageDataUrl.length);
                        resolve(imageDataUrl);
                        
                    }).catch(error => {
                        console.error('html2canvas转换失败:', error);
                        
                        // 移除临时容器
                        if (document.body.contains(container)) {
                            document.body.removeChild(container);
                        }
                        reject(new Error(`HTML转图片失败: ${error.message || error.toString()}`));
                    });
                }, 100); // 等待100ms确保渲染完成
                
            } catch (error) {
                console.error('HTML转图片预处理失败:', error);
                reject(new Error(`HTML转图片预处理失败: ${error.message || error.toString()}`));
            }
        });
    }

    // 根据智能分析结果填充表单
    fillFormFromSmartAnalysis(analysisResult) {
        const data = analysisResult.data;
        
        // 填充表单字段
        if (data.title) {
            document.getElementById('document-title').value = data.title;
        }
        
        if (data.leaderInfo) {
            document.getElementById('leader-info').value = data.leaderInfo;
        }
        
        if (data.content) {
            document.getElementById('main-content').value = data.content;
        }
        
        if (data.attachment) {
            document.getElementById('attachment').value = data.attachment;
        }
    }

    // 基础内容分析（降级方案）
    parseContentBasic(text) {
        const lines = text.split('\n').filter(line => line.trim());
        let title = '';
        let leaderInfo = '';
        let content = [];
        let attachment = '';
        
        // 简单的规则匹配
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            
            if (!title && line.length < 50 && !line.includes('。')) {
                // 可能是标题
                const titleKeywords = ['通知', '决定', '意见', '办法', '规定', '方案', '计划', '报告', '总结', '公告'];
                if (titleKeywords.some(keyword => line.includes(keyword))) {
                    title = line;
                    continue;
                }
            }
            
            if (!leaderInfo && line.length < 30) {
                // 可能是领导信息
                const positionKeywords = ['主任', '书记', '市长', '县长', '局长', '部长', '厅长', '司长', '处长'];
                if (positionKeywords.some(keyword => line.includes(keyword))) {
                    leaderInfo = line;
                    continue;
                }
            }
            
            if (line.includes('附件') && (line.includes('：') || line.includes(':'))) {
                // 附件部分
                attachment = lines.slice(i).join('\n');
                break;
            }
            
            content.push(line);
        }
        
        return {
            title: title,
            leaderInfo: leaderInfo,
            content: content.join('\n'),
            attachment: attachment
        };
    }

    // 根据基础分析结果填充表单
    fillFormFromBasicAnalysis(analysisResult) {
        if (analysisResult.title) {
            document.getElementById('document-title').value = analysisResult.title;
        }
        
        if (analysisResult.leaderInfo) {
            document.getElementById('leader-info').value = analysisResult.leaderInfo;
        }
        
        if (analysisResult.content) {
            document.getElementById('main-content').value = analysisResult.content;
        }
        
        if (analysisResult.attachment) {
            document.getElementById('attachment').value = analysisResult.attachment;
        }
    }

    // 显示智能处理进度
    showSmartProgress(message) {
        const uploadArea = document.getElementById('smart-upload-area');
        const progressDiv = uploadArea.querySelector('.upload-progress');
        const progressText = progressDiv.querySelector('.progress-text');
        
        uploadArea.querySelector('.upload-preview').style.display = 'none';
        progressDiv.style.display = 'flex';
        progressText.textContent = message;
        
        // 添加处理动画
        uploadArea.classList.add('smart-processing');
    }

    // 显示智能处理成功
    showSmartSuccess(message) {
        const uploadArea = document.getElementById('smart-upload-area');
        const progressDiv = uploadArea.querySelector('.upload-progress');
        
        progressDiv.style.display = 'none';
        uploadArea.querySelector('.upload-preview').style.display = 'block';
        
        // 移除处理动画，添加成功状态
        uploadArea.classList.remove('smart-processing');
        uploadArea.classList.add('smart-success');
        
        // 显示成功消息
        this.showSuccessMessage(message);
    }

    // 显示智能处理错误
    showSmartError(message) {
        const uploadArea = document.getElementById('smart-upload-area');
        const progressDiv = uploadArea.querySelector('.upload-progress');
        
        progressDiv.style.display = 'none';
        uploadArea.classList.remove('smart-processing');
        uploadArea.classList.add('error');
        
        // 显示错误消息
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        
        uploadArea.appendChild(errorDiv);
        
        // 3秒后移除错误状态
        setTimeout(() => {
            uploadArea.classList.remove('error');
            errorDiv.remove();
        }, 3000);
    }

    // 显示智能分析结果
    showSmartResult(data) {
        const uploadArea = document.getElementById('smart-upload-area');
        
        // 移除已有的结果区域
        const existingResult = uploadArea.querySelector('.smart-result');
        if (existingResult) {
            existingResult.remove();
        }
        
        // 创建结果预览
        const resultDiv = document.createElement('div');
        resultDiv.className = 'smart-result';
        resultDiv.innerHTML = `
            <h4>🤖 DeepSeek AI分析结果<span class="confidence-score">${data.confidence || 95}%</span></h4>
            <div class="result-content">
                <strong>📄 标题:</strong> ${data.title || '未识别'}<br>
                <strong>👤 领导信息:</strong> ${data.leaderInfo || '未识别'}<br>
                <strong>📝 正文:</strong> ${(data.content || '').substring(0, 150)}${data.content && data.content.length > 150 ? '...' : ''}<br>
                <strong>📎 附件:</strong> ${data.attachment || '无'}<br>
                ${data.analysis ? `<strong>🔍 分析说明:</strong> ${data.analysis}` : ''}
            </div>
        `;
        
        uploadArea.appendChild(resultDiv);
    }

    // 清除智能上传
    clearSmartUpload() {
        const uploadArea = document.getElementById('smart-upload-area');
        const fileInput = document.getElementById('smart-upload');
        const uploadPreview = uploadArea.querySelector('.upload-preview');
        const uploadPlaceholder = uploadArea.querySelector('.upload-placeholder');
        
        // 重置状态
        fileInput.value = '';
        this.currentSmartFile = null;
        uploadPreview.style.display = 'none';
        uploadPlaceholder.style.display = 'flex';
        
        // 清除所有状态类
        uploadArea.classList.remove('smart-success', 'smart-processing', 'error');
        
        // 移除结果预览
        const smartResult = uploadArea.querySelector('.smart-result');
        if (smartResult) {
            smartResult.remove();
        }
    }

    // 读取文件为ArrayBuffer
    readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    }

    // 解析Word文档内容
    parseWordContent(text) {
        const lines = text.split('\n').filter(line => line.trim());
        let title = '';
        let leaderInfo = '';
        let content = [];
        let attachment = '';
        
        // 使用智能算法分析文档结构
        const lineAnalysis = this.analyzeLines(lines);
        let currentSection = 'content';
        
        lineAnalysis.forEach((analysis, index) => {
            const line = analysis.line;
            
            // 识别文档标题（优先考虑高分标题或包含关键词的行）
            if (!title) {
                if (analysis.score >= 30 || this.isDocumentTitle(line)) {
                    title = line;
                    return;
                }
            }
            
            // 识别领导信息（包含职务关键词）
            if (!leaderInfo && this.isLeaderInfo(line)) {
                leaderInfo = line;
                return;
            }
            
            // 识别附件部分
            if (this.isAttachmentSection(line)) {
                currentSection = 'attachment';
                return;
            }
            
            // 根据当前部分添加内容
            if (currentSection === 'attachment') {
                attachment += line + '\n';
            } else {
                content.push(line);
            }
        });
        
        return {
            title: title,
            leaderInfo: leaderInfo,
            content: content.join('\n'),
            attachment: attachment.trim()
        };
    }

    // 判断是否为文档标题
    isDocumentTitle(line) {
        const titleKeywords = ['通知', '决定', '意见', '办法', '规定', '方案', '计划', '报告', '总结', '公告', '决议', '指示', '批复', '请示', '制度', '管理'];
        const hasKeyword = titleKeywords.some(keyword => line.includes(keyword));
        return hasKeyword && 
               line.length <= 50 && 
               !line.includes('根据') && 
               !line.includes('按照') &&
               !line.includes('：') &&
               !line.includes('。');
    }

    // 判断是否为领导信息
    isLeaderInfo(line) {
        const positionKeywords = ['主任', '书记', '市长', '县长', '局长', '主席', '部长', '厅长', '司长', '处长', '科长', '组长', '队长', '院长', '校长', '所长', '经理', '总监', '董事', '总裁', '副主任', '副书记', '副市长', '副县长', '副局长'];
        return positionKeywords.some(keyword => line.includes(keyword)) && line.length <= 50;
    }

    // 判断是否为附件部分
    isAttachmentSection(line) {
        return (line.includes('附件') && (line.includes('：') || line.includes(':'))) ||
               line.startsWith('附：') ||
               /^附件\s*[一二三四五六七八九十\d]/.test(line);
    }

    // 从解析的内容填充表单
    fillFormFromParsedContent(parsedContent) {
        document.getElementById('document-title').value = parsedContent.title || '';
        document.getElementById('leader-info').value = parsedContent.leaderInfo || '';
        document.getElementById('document-content').value = parsedContent.content || '';
        document.getElementById('attachment').value = parsedContent.attachment || '';
    }

    // 显示上传进度
    showUploadProgress() {
        const placeholder = document.querySelector('.upload-placeholder');
        const progress = document.querySelector('.upload-progress');
        
        placeholder.style.display = 'none';
        progress.style.display = 'flex';
        
        this.updateProgress(10, '正在读取文件...');
    }

    // 更新进度
    updateProgress(percentage, text) {
        const progressFill = document.querySelector('.progress-fill');
        const progressText = document.querySelector('.progress-text');
        
        progressFill.style.width = percentage + '%';
        progressText.textContent = text;
    }

    // 显示上传成功
    showUploadSuccess(fileName) {
        const uploadArea = document.getElementById('upload-area');
        const placeholder = document.querySelector('.upload-placeholder');
        const progress = document.querySelector('.upload-progress');
        
        progress.style.display = 'none';
        placeholder.style.display = 'flex';
        
        uploadArea.classList.add('success');
        
        // 更新显示内容
        const uploadIcon = document.querySelector('.upload-icon');
        const uploadText = document.querySelector('.upload-placeholder p');
        
        uploadIcon.textContent = '✅';
        uploadText.innerHTML = `<strong>上传成功：</strong>${fileName}<br><button type="button" class="upload-btn">重新选择文件</button>`;
        
        // 3秒后恢复原状
        setTimeout(() => {
            this.resetUploadArea();
        }, 3000);
    }

    // 显示上传错误
    showUploadError(message) {
        const uploadArea = document.getElementById('upload-area');
        const placeholder = document.querySelector('.upload-placeholder');
        const progress = document.querySelector('.upload-progress');
        
        progress.style.display = 'none';
        placeholder.style.display = 'flex';
        
        uploadArea.classList.add('error');
        
        // 显示错误信息
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        uploadArea.appendChild(errorDiv);
        
        // 3秒后恢复
        setTimeout(() => {
            this.resetUploadArea();
        }, 3000);
    }

    // 重置上传区域
    resetUploadArea() {
        const uploadArea = document.getElementById('upload-area');
        const uploadIcon = document.querySelector('.upload-icon');
        const uploadText = document.querySelector('.upload-placeholder p');
        const errorMessage = document.querySelector('.error-message');
        
        uploadArea.classList.remove('success', 'error');
        
        uploadIcon.textContent = '📁';
        uploadText.innerHTML = '拖拽Word文档到此处或<button type="button" class="upload-btn">点击选择文件</button>';
        
        if (errorMessage) {
            errorMessage.remove();
        }
        
        // 重新绑定上传按钮事件
        const newUploadBtn = document.querySelector('.upload-btn');
        newUploadBtn.addEventListener('click', () => {
            document.getElementById('word-upload').click();
        });
    }

    // 智能解析内容并识别标题级别（基于GitHub最佳实践）
    parseContent(content) {
        const lines = content.split('\n').filter(line => line.trim());
        
        // 第一步：计算每行的标题特征分数
        const lineAnalysis = this.analyzeLines(lines);
        
        // 第二步：基于上下文和特征分数进行智能分类
        const parsedContent = this.classifyLines(lines, lineAnalysis);
        
        return parsedContent;
    }

    // 分析每行的标题特征（参考GapTree算法思路）
    analyzeLines(lines) {
        const analysis = [];
        
        lines.forEach((line, index) => {
            const trimmedLine = line.trim();
            if (!trimmedLine) return;
            
            let score = 0;
            let features = {
                hasNumberPrefix: false,
                hasChinesePrefix: false,
                hasParentheses: false,
                isShort: false,
                hasKeywords: false,
                position: 'middle'
            };
            
            // 1. 格式特征分析（权重最高：40分）
            // 中文数字开头：一、二、三、第一章、第二节等
            if (/^第?[一二三四五六七八九十零〇]{1,3}[章节条款项部分篇]/.test(trimmedLine)) {
                score += 40;
                features.hasChinesePrefix = true;
            }
            else if (/^[一二三四五六七八九十零〇]{1,3}[、.]/.test(trimmedLine)) {
                score += 35;
                features.hasChinesePrefix = true;
            }
            // 括号格式：（一）、(二)、（1）等
            else if (/^[（\(][一二三四五六七八九十零〇]{1,3}[）\)]/.test(trimmedLine)) {
                score += 30;
                features.hasParentheses = true;
            }
            else if (/^[（\(]\d{1,2}[）\)]/.test(trimmedLine)) {
                score += 25;
                features.hasParentheses = true;
            }
            // 阿拉伯数字开头：1.、2.、3.等
            else if (/^\d{1,2}[、.]/.test(trimmedLine)) {
                score += 20;
                features.hasNumberPrefix = true;
            }
            // 圆圈数字：①②③等
            else if (/^[①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳]/.test(trimmedLine)) {
                score += 18;
                features.hasNumberPrefix = true;
            }
            
            // 2. 位置特征分析（权重：15分）
            if (index === 0 || index === 1) {
                score += 15;
                features.position = 'top';
            } else if (index > 0 && !lines[index - 1].trim()) {
                score += 12; // 前面有空行
            }
            if (index < lines.length - 1 && !lines[index + 1].trim()) {
                score += 8; // 后面有空行
            }
            
            // 3. 长度特征分析（权重：15分）
            if (trimmedLine.length >= 4 && trimmedLine.length <= 25) {
                score += 15;
                features.isShort = true;
            } else if (trimmedLine.length <= 15) {
                score += 12; // 短文本更可能是标题
            } else if (trimmedLine.length > 40) {
                score -= 8; // 过长的文本不太可能是标题
            }
            
            // 4. 内容语义分析（权重：15分）
            const titleKeywords = [
                // 公文常用词汇
                '通知', '决定', '意见', '办法', '规定', '方案', '计划', '总结', '报告',
                '制度', '管理', '工作', '活动', '会议', '学习', '教育', '培训',
                '安排', '部署', '要求', '措施', '保障', '组织', '实施', '开展',
                '加强', '推进', '完善', '建立', '健全', '落实', '贯彻', '执行',
                // 标题常用词
                '关于', '为了', '根据', '按照', '依据', '遵循', '坚持'
            ];
            
            // 检查是否包含标题关键词
            const hasKeyword = titleKeywords.some(keyword => trimmedLine.includes(keyword));
            if (hasKeyword && trimmedLine.length <= 30) {
                score += 15;
                features.hasKeywords = true;
            }
            
            // 5. 排除正文特征（负分）
            // 典型正文开头词汇
            const contentStarters = [
                '根据上级', '按照要求', '为进一步', '经研究', '现将', '现结合',
                '通过学习', '在工作中', '近年来', '目前', '当前', '今后',
                '我们要', '各单位', '全体', '广大', '深入贯彻', '认真落实'
            ];
            
            if (contentStarters.some(starter => trimmedLine.startsWith(starter))) {
                score -= 15;
            }
            
            // 包含句号且较长的文本
            if (trimmedLine.includes('。') && trimmedLine.length > 25) {
                score -= 20;
            }
            
            // 包含多个标点符号的复杂句子
            const punctCount = (trimmedLine.match(/[，。；！？：""'']/g) || []).length;
            if (punctCount >= 3) {
                score -= 12;
            }
            
            // 以冒号结尾可能是标题
            if (trimmedLine.endsWith('：') || trimmedLine.endsWith(':')) {
                score += 10;
            }
            
            analysis.push({
                index,
                line: trimmedLine,
                score,
                features
            });
        });
        
        return analysis;
    }

    // 基于分析结果进行智能分类
    classifyLines(lines, analysis) {
        const parsedContent = [];
        
        analysis.forEach(item => {
            const { line, score, features } = item;
            let type = 'content';
            
            // 根据分数和特征进行分类
            if (score >= 35) {
                // 高分：一级标题候选
                if (features.hasChinesePrefix && !features.hasParentheses) {
                    type = 'heading-1';
                } else if (features.hasParentheses) {
                    type = 'heading-2';
                } else if (score >= 40) {
                    type = 'heading-1';
                }
            } else if (score >= 25) {
                // 中高分：二级标题候选
                if (features.hasParentheses) {
                    type = 'heading-2';
                } else if (features.hasNumberPrefix) {
                    type = 'heading-3';
                } else if (features.isShort && features.hasKeywords) {
                    type = 'heading-1';
                }
            } else if (score >= 15) {
                // 中等分：三级标题候选
                if (features.hasNumberPrefix) {
                    type = 'heading-3';
                } else if (features.isShort && !line.includes('。') && !line.includes('，')) {
                    type = 'heading-1';
                }
            }
            
            // 特殊规则微调
            if (type !== 'content') {
                // 确保不会误判常见的正文开头
                if (line.includes('根据') || line.includes('按照') || line.includes('为了')) {
                    if (score < 30) {
                        type = 'content';
                    }
                }
                
                // 太长的文本降级处理
                if (line.length > 35 && type === 'heading-1') {
                    type = 'content';
                }
            }
            
            parsedContent.push({
                type: type,
                content: line,
                confidence: Math.min(100, Math.max(0, score)) // 置信度
            });
        });
        
        return parsedContent;
    }

    // 生成HTML预览
    generatePreview() {
        const title = document.getElementById('document-title').value.trim();
        const leaderInfo = document.getElementById('leader-info').value.trim();
        const content = document.getElementById('document-content').value.trim();
        const attachment = document.getElementById('attachment').value.trim();

        if (!title || !content) {
            alert('请输入公文标题和正文内容');
            return;
        }

        const parsedContent = this.parseContent(content);
        let html = '';

        // 添加标题
        if (title) {
            html += `<div class="doc-title">${title}</div>`;
        }

        // 添加领导信息
        if (leaderInfo) {
            html += `<div class="leader-info">${leaderInfo}</div>`;
        }

        // 添加正文内容
        parsedContent.forEach(item => {
            switch (item.type) {
                case 'heading-1':
                    html += `<div class="heading-1">${item.content}</div>`;
                    break;
                case 'heading-2':
                    html += `<div class="heading-2">${item.content}</div>`;
                    break;
                case 'heading-3':
                    html += `<div class="heading-3">${item.content}</div>`;
                    break;
                case 'content':
                    html += `<div class="doc-content">${item.content}</div>`;
                    break;
            }
        });

        // 添加附件
        if (attachment) {
            html += `<div class="doc-attachment">
                        <div class="doc-attachment-title">附件：</div>
                        <div>${attachment}</div>
                     </div>`;
        }

        document.getElementById('preview-content').innerHTML = html;
    }

    // 导出Word文档
    async exportWord() {
        const title = document.getElementById('document-title').value.trim();
        const leaderInfo = document.getElementById('leader-info').value.trim();
        const content = document.getElementById('document-content').value.trim();
        const attachment = document.getElementById('attachment').value.trim();

        if (!title || !content) {
            alert('请输入公文标题和正文内容');
            return;
        }

        try {
            const { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel } = docx;
            
            const doc = new Document({
                sections: [{
                    properties: {
                        page: {
                            // A4 页面设置
                            size: {
                                width: "21cm",
                                height: "29.7cm"
                            },
                            margin: {
                                top: "3.4cm",
                                right: "2.7cm", 
                                bottom: "3.2cm",
                                left: "2.7cm"
                            }
                        }
                    },
                    children: this.createDocxContent(title, leaderInfo, content, attachment)
                }]
            });

            const blob = await Packer.toBlob(doc);
            saveAs(blob, `${title || '公文'}.docx`);
        } catch (error) {
            console.error('导出Word文档失败:', error);
            alert('导出Word文档失败，请检查内容格式');
        }
    }

    // 创建DOCX内容
    createDocxContent(title, leaderInfo, content, attachment) {
        const { Paragraph, TextRun, AlignmentType } = docx;
        const children = [];

        // 添加标题
        if (title) {
            children.push(
                new Paragraph({
                    children: [
                        new TextRun({
                            text: title,
                            font: "方正小标宋简体",
                            size: 44, // 22pt = 44 half-points
                            bold: true
                        })
                    ],
                    alignment: AlignmentType.CENTER,
                    spacing: {
                        line: 32 * 20, // 32pt in twips
                        lineRule: "exact"
                    }
                })
            );
        }

        // 添加领导信息
        if (leaderInfo) {
            children.push(
                new Paragraph({
                    children: [
                        new TextRun({
                            text: leaderInfo,
                            font: "楷体_GB2312",
                            size: 32 // 16pt = 32 half-points
                        })
                    ],
                    alignment: AlignmentType.CENTER,
                    spacing: {
                        line: 28 * 20,
                        lineRule: "exact"
                    }
                })
            );
        }

        // 添加正文内容
        const parsedContent = this.parseContent(content);
        parsedContent.forEach(item => {
            let font, bold = false;
            switch (item.type) {
                case 'heading-1':
                    font = "黑体";
                    bold = true;
                    break;
                case 'heading-2':
                    font = "楷体_GB2312";
                    bold = true;
                    break;
                case 'heading-3':
                    font = "仿宋_GB2312";
                    break;
                default:
                    font = "仿宋_GB2312";
            }

            children.push(
                new Paragraph({
                    children: [
                        new TextRun({
                            text: item.content,
                            font: font,
                            size: 32, // 16pt = 32 half-points (三号字)
                            bold: bold
                        })
                    ],
                    spacing: {
                        line: 28 * 20, // 28pt in twips
                        lineRule: "exact"
                    }
                })
            );
        });

        // 添加附件
        if (attachment) {
            children.push(
                new Paragraph({
                    children: [
                        new TextRun({
                            text: "附件：",
                            font: "仿宋_GB2312",
                            size: 32,
                            bold: true
                        })
                    ],
                    spacing: {
                        line: 28 * 20,
                        lineRule: "exact"
                    }
                })
            );
            
            children.push(
                new Paragraph({
                    children: [
                        new TextRun({
                            text: attachment,
                            font: "仿宋_GB2312",
                            size: 32
                        })
                    ],
                    spacing: {
                        line: 28 * 20,
                        lineRule: "exact"
                    }
                })
            );
        }

        return children;
    }

    // 导出PDF
    exportPDF() {
        const title = document.getElementById('document-title').value.trim();
        
        if (!title) {
            alert('请输入公文标题');
            return;
        }

        // 首先生成预览
        this.generatePreview();

        // 获取预览内容
        const element = document.querySelector('.page');
        
        if (!element) {
            alert('请先生成预览');
            return;
        }

        const opt = {
            margin: 0,
            filename: `${title}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { 
                scale: 2,
                useCORS: true,
                letterRendering: true
            },
            jsPDF: { 
                unit: 'mm', 
                format: 'a4', 
                orientation: 'portrait'
            }
        };

        html2pdf().set(opt).from(element).save().catch(error => {
            console.error('导出PDF失败:', error);
            alert('导出PDF失败，请重试');
        });
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new OfficialDocFormatter();
});

// 添加示例数据功能
function loadExample() {
    document.getElementById('document-title').value = '关于开展党史学习教育活动的通知';
    document.getElementById('leader-info').value = '市委办公室主任 张三';
    document.getElementById('document-content').value = `党史学习教育活动安排

（一）学习时间安排
1.第一阶段学习时间为2024年1月至3月
2.第二阶段学习时间为2024年4月至6月
根据党中央关于在全党开展党史学习教育的部署要求，现就我市开展党史学习教育活动有关事项通知如下。

（二）学习内容要求
1.深入学习党的百年奋斗史
2.认真学习党的理论创新成果
要把学习党史同学习新中国史、改革开放史、社会主义发展史结合起来，同学习习近平新时代中国特色社会主义思想结合起来。

组织保障
各级党组织要高度重视，精心组织，确保学习教育活动取得实效。要结合实际，创新方式方法，增强学习教育的针对性和有效性。`;
    
    document.getElementById('attachment').value = '1.党史学习教育活动实施方案\n2.学习材料清单\n3.考核评价标准';
}

// 添加示例按钮到页面
document.addEventListener('DOMContentLoaded', () => {
    const exampleBtn = document.createElement('button');
    exampleBtn.textContent = '加载示例';
    exampleBtn.style.cssText = 'background-color: #9b59b6; color: white; margin-right: 10px;';
    exampleBtn.onclick = loadExample;
    
    document.querySelector('.preview-controls').insertBefore(exampleBtn, document.getElementById('preview-btn'));
});

// OCR + DeepSeek 功能扩展
OfficialDocFormatter.prototype.setupDeepSeekAPI = function() {
    // DeepSeek API 配置
    this.DEEPSEEK_API_KEY = 'sk-ca9596ce9df040739836cb035a766922';
    this.DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
    this.DEEPSEEK_MODEL = 'deepseek-chat';
};

// 初始化OCR图片上传功能
OfficialDocFormatter.prototype.initOCRUpload = function() {
    const ocrUploadArea = document.getElementById('ocr-upload-area');
    const imageInput = document.getElementById('image-upload');
    const imageUploadBtn = document.getElementById('image-upload-btn');
    const startOCRBtn = document.getElementById('start-ocr-btn');
    const clearImageBtn = document.getElementById('clear-image-btn');
    
    // 点击上传按钮
    imageUploadBtn.addEventListener('click', () => {
        imageInput.click();
    });
    
    // 点击上传区域
    ocrUploadArea.addEventListener('click', (e) => {
        if (e.target === ocrUploadArea || e.target.classList.contains('upload-placeholder')) {
            imageInput.click();
        }
    });
    
    // 图片选择事件
    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            this.handleImageFile(file);
        }
    });
    
    // 开始OCR识别
    startOCRBtn.addEventListener('click', () => {
        this.performOCR();
    });
    
    // 清除图片
    clearImageBtn.addEventListener('click', () => {
        this.clearImageUpload();
    });
    
    // 拖拽功能
    ocrUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        ocrUploadArea.classList.add('drag-over');
    });
    
    ocrUploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        ocrUploadArea.classList.remove('drag-over');
    });
    
    ocrUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        ocrUploadArea.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (file.type.startsWith('image/')) {
                this.handleImageFile(file);
            } else {
                this.showOCRError('请上传图片文件');
            }
        }
    });
};

// 处理图片文件
OfficialDocFormatter.prototype.handleImageFile = function(file) {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
        this.showOCRError('请选择图片文件');
        return;
    }
    
    // 验证文件大小 (10MB)
    if (file.size > 10 * 1024 * 1024) {
        this.showOCRError('图片文件不能超过10MB');
        return;
    }
    
    // 存储文件引用
    this.currentImageFile = file;
    
    // 显示图片预览
    const reader = new FileReader();
    reader.onload = (e) => {
        const imagePreview = document.getElementById('image-preview');
        const uploadPreview = document.querySelector('.upload-preview');
        const uploadPlaceholder = document.querySelector('#ocr-upload-area .upload-placeholder');
        
        imagePreview.src = e.target.result;
        uploadPlaceholder.style.display = 'none';
        uploadPreview.style.display = 'block';
    };
    reader.readAsDataURL(file);
};

// 执行OCR识别
OfficialDocFormatter.prototype.performOCR = async function() {
    if (!this.currentImageFile) {
        this.showOCRError('请先选择图片');
        return;
    }
    
    try {
        this.showOCRProgress('正在初始化OCR引擎...');
        
        // 初始化Tesseract.js工作器
        const worker = await Tesseract.createWorker('chi_sim+eng');
        
        this.showOCRProgress('OCR识别中，请稍候...');
        
        // 执行OCR识别
        const { data } = await worker.recognize(this.currentImageFile);
        
        // 清理工作器
        await worker.terminate();
        
        if (data.text.trim()) {
            this.showOCRProgress('OCR完成，正在分析文档结构...');
            
            // 调用DeepSeek进行智能分析
            const analysisResult = await this.analyzeOCRWithDeepSeek({
                text: data.text,
                confidence: data.confidence,
                coordinates: data.words ? data.words.map(w => ({
                    text: w.text,
                    bbox: w.bbox,
                    confidence: w.confidence
                })) : []
            });
            
            if (analysisResult.success) {
                this.fillFormFromOCRResult(analysisResult);
                this.showOCRSuccess('OCR识别完成！已自动填充表单');
            } else {
                // 降级到基础文本分析
                this.fillFormFromOCRText(data.text);
                this.showOCRSuccess('OCR识别完成！已自动填充表单（基础解析）');
            }
            
        } else {
            throw new Error('未能识别到文字内容，请确保图片清晰且包含文字');
        }
        
    } catch (error) {
        console.error('OCR识别失败:', error);
        this.showOCRError(`OCR识别失败: ${error.message}`);
    }
};

// 使用DeepSeek分析OCR结果
OfficialDocFormatter.prototype.analyzeOCRWithDeepSeek = async function(ocrData) {
    try {
        const prompt = `你是专业的中文公文结构分析专家。请分析以下OCR识别结果，提取公文的各个组成部分。

OCR识别的文本内容：
${ocrData.text}

识别置信度：${ocrData.confidence}%

请按照中国公文标准格式，识别并提取：
1. 公文标题（通常在文档开头，字号较大，居中显示）
2. 领导职务和姓名（通常在标题下方，包含职务关键词如"主任"、"书记"、"市长"等）
3. 一级标题（通常使用"一、二、三..."或"第一章、第二章..."格式，字体为黑体）
4. 二级标题（通常使用"（一）、（二）..."格式，楷体GB2312加粗）
5. 三级标题（通常使用"1.、2.、3...."格式，仿宋GB2312）
6. 正文内容（除标题外的主要内容）
7. 附件信息（通常在文档末尾，以"附件"开头）

请以JSON格式返回结果：
{
  "title": "提取的公文标题",
  "leaderInfo": "提取的领导信息",
  "content": "处理后的正文内容，保持标题层级结构",
  "attachment": "附件信息",
  "confidence": "分析置信度（0-100）"
}`;

        const response = await fetch(this.DEEPSEEK_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.DEEPSEEK_API_KEY}`
            },
            body: JSON.stringify({
                model: this.DEEPSEEK_MODEL,
                messages: [
                    {
                        role: 'system',
                        content: '你是专业的中文公文分析专家，擅长从OCR识别结果中提取结构化信息。请严格按照中国公文格式标准进行分析。'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.1,
                max_tokens: 2000
            })
        });
        
        if (!response.ok) {
            throw new Error(`DeepSeek API错误: ${response.status}`);
        }
        
        const data = await response.json();
        const aiResponse = data.choices[0].message.content;
        
        // 解析JSON响应
        try {
            const parsed = JSON.parse(aiResponse);
            return {
                success: true,
                data: parsed
            };
        } catch (parseError) {
            console.warn('DeepSeek响应解析失败:', parseError);
            return { success: false, error: 'AI分析结果解析失败' };
        }
        
    } catch (error) {
        console.warn('DeepSeek API调用失败:', error);
        return { success: false, error: error.message };
    }
};

// 根据OCR结果填充表单
OfficialDocFormatter.prototype.fillFormFromOCRResult = function(analysisResult) {
    const data = analysisResult.data;
    
    // 填充表单字段
    if (data.title) {
        document.getElementById('document-title').value = data.title;
    }
    
    if (data.leaderInfo) {
        document.getElementById('leader-info').value = data.leaderInfo;
    }
    
    if (data.content) {
        document.getElementById('main-content').value = data.content;
    }
    
    if (data.attachment) {
        document.getElementById('attachment').value = data.attachment;
    }
    
    // 显示OCR结果预览
    this.showOCRResult(data);
};

// 基础文本分析（降级方案）
OfficialDocFormatter.prototype.fillFormFromOCRText = function(text) {
    const lines = text.split('\n').filter(line => line.trim());
    let title = '';
    let leaderInfo = '';
    let content = [];
    let attachment = '';
    
    // 简单的规则匹配
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        if (!title && line.length < 50 && !line.includes('。')) {
            // 可能是标题
            const titleKeywords = ['通知', '决定', '意见', '办法', '规定', '方案', '计划', '报告'];
            if (titleKeywords.some(keyword => line.includes(keyword))) {
                title = line;
                continue;
            }
        }
        
        if (!leaderInfo && line.length < 30) {
            // 可能是领导信息
            const positionKeywords = ['主任', '书记', '市长', '县长', '局长'];
            if (positionKeywords.some(keyword => line.includes(keyword))) {
                leaderInfo = line;
                continue;
            }
        }
        
        if (line.includes('附件') && (line.includes('：') || line.includes(':'))) {
            // 附件部分
            attachment = lines.slice(i).join('\n');
            break;
        }
        
        content.push(line);
    }
    
    // 填充表单
    if (title) document.getElementById('document-title').value = title;
    if (leaderInfo) document.getElementById('leader-info').value = leaderInfo;
    if (content.length > 0) document.getElementById('main-content').value = content.join('\n');
    if (attachment) document.getElementById('attachment').value = attachment;
};

// 显示OCR结果预览
OfficialDocFormatter.prototype.showOCRResult = function(data) {
    const uploadArea = document.getElementById('ocr-upload-area');
    
    // 移除已有的结果区域
    const existingResult = uploadArea.querySelector('.ocr-result');
    if (existingResult) {
        existingResult.remove();
    }
    
    // 创建结果预览
    const resultDiv = document.createElement('div');
    resultDiv.className = 'ocr-result';
    resultDiv.innerHTML = `
        <h4>🎯 智能分析结果 (置信度: ${data.confidence || 95}%)</h4>
        <div class="preview-text">
            <strong>标题:</strong> ${data.title || '未识别'}<br>
            <strong>领导信息:</strong> ${data.leaderInfo || '未识别'}<br>
            <strong>正文:</strong> ${(data.content || '').substring(0, 100)}${data.content && data.content.length > 100 ? '...' : ''}<br>
            <strong>附件:</strong> ${data.attachment || '无'}
        </div>
    `;
    
    uploadArea.appendChild(resultDiv);
};

// OCR进度显示
OfficialDocFormatter.prototype.showOCRProgress = function(message) {
    const uploadArea = document.getElementById('ocr-upload-area');
    const progressDiv = uploadArea.querySelector('.upload-progress');
    const progressText = progressDiv.querySelector('.progress-text');
    
    uploadArea.querySelector('.upload-preview').style.display = 'none';
    progressDiv.style.display = 'flex';
    progressText.textContent = message;
    
    // 添加处理动画
    uploadArea.classList.add('ocr-processing');
};

// OCR成功状态
OfficialDocFormatter.prototype.showOCRSuccess = function(message) {
    const uploadArea = document.getElementById('ocr-upload-area');
    const progressDiv = uploadArea.querySelector('.upload-progress');
    
    progressDiv.style.display = 'none';
    uploadArea.querySelector('.upload-preview').style.display = 'block';
    
    // 移除处理动画，添加成功状态
    uploadArea.classList.remove('ocr-processing');
    uploadArea.classList.add('ocr-success');
    
    // 显示成功消息
    this.showSuccessMessage(message);
};

// OCR错误显示
OfficialDocFormatter.prototype.showOCRError = function(message) {
    const uploadArea = document.getElementById('ocr-upload-area');
    const progressDiv = uploadArea.querySelector('.upload-progress');
    
    progressDiv.style.display = 'none';
    uploadArea.classList.remove('ocr-processing');
    uploadArea.classList.add('error');
    
    // 显示错误消息
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    
    uploadArea.appendChild(errorDiv);
    
    // 3秒后移除错误状态
    setTimeout(() => {
        uploadArea.classList.remove('error');
        errorDiv.remove();
    }, 3000);
};

// 清除图片上传
OfficialDocFormatter.prototype.clearImageUpload = function() {
    const uploadArea = document.getElementById('ocr-upload-area');
    const imageInput = document.getElementById('image-upload');
    const uploadPreview = uploadArea.querySelector('.upload-preview');
    const uploadPlaceholder = uploadArea.querySelector('.upload-placeholder');
    
    // 重置状态
    imageInput.value = '';
    this.currentImageFile = null;
    uploadPreview.style.display = 'none';
    uploadPlaceholder.style.display = 'flex';
    
    // 清除所有状态类
    uploadArea.classList.remove('ocr-success', 'ocr-processing', 'error');
    
    // 移除结果预览
    const ocrResult = uploadArea.querySelector('.ocr-result');
    if (ocrResult) {
        ocrResult.remove();
    }
};

// 显示成功消息
OfficialDocFormatter.prototype.showSuccessMessage = function(message) {
    // 创建成功提示
    const successDiv = document.createElement('div');
    successDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(45deg, #27ae60, #2ecc71);
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(46, 204, 113, 0.3);
        z-index: 1000;
        font-weight: bold;
        animation: slideIn 0.3s ease;
    `;
    successDiv.textContent = message;
    
    document.body.appendChild(successDiv);
    
    // 3秒后移除
    setTimeout(() => {
        successDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => successDiv.remove(), 300);
    }, 3000);
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('页面加载完成，开始初始化...');
    
    // 检查关键元素是否存在
    const requiredElements = [
        'smart-upload-area',
        'smart-upload',
        'smart-upload-btn', 
        'start-processing-btn',
        'clear-file-btn',
        'preview-btn',
        'export-word-btn',
        'export-pdf-btn'
    ];
    
    let missingElements = [];
    requiredElements.forEach(id => {
        if (!document.getElementById(id)) {
            missingElements.push(id);
        }
    });
    
    if (missingElements.length > 0) {
        console.error('缺少关键元素:', missingElements);
        return;
    }
    
    console.log('所有关键元素存在，创建OfficialDocFormatter实例...');
    
    // 创建全局formatter实例
    try {
        window.formatter = new OfficialDocFormatter();
        console.log('✅ OfficialDocFormatter初始化成功');
    } catch (error) {
        console.error('❌ OfficialDocFormatter初始化失败:', error);
    }
});
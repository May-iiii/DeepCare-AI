// AI影像智能分析模块
let aiModuleInitialized = false;

// 初始化AI影像分析页面
function initializeAIPageForMainPanel() {
    console.log('初始化AI影像分析页面到mainPanel...');

    const template = document.getElementById('tmpl-ai');
    const container = document.getElementById('mainPanel');  // 改为mainPanel

    if (!container) {
        console.error('错误：找不到mainPanel元素');
        return;
    }

    // 清空容器并添加模板内容
    container.innerHTML = '';
    container.appendChild(template.content.cloneNode(true));

    // 绑定事件
    bindAIEvents();

    console.log('AI影像分析页面初始化完成');
}

// 绑定AI页面事件
function bindAIEvents() {
    // 上传区域点击事件
    const uploadArea = document.getElementById('ai-uploadArea');
    const fileInput = document.getElementById('ai-imageFile');
    const progressBar = document.getElementById('ai-progressBar');
    const progress = document.getElementById('ai-progress');

    if (uploadArea && fileInput) {
        // 点击上传区域
        uploadArea.addEventListener('click', function(e) {
            // 防止事件冒泡，只触发文件选择
            if (e.target.tagName !== 'INPUT') {
                fileInput.click();
            }
        });

        // 拖放功能
        uploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            uploadArea.style.borderColor = '#1a73e8';
            uploadArea.style.backgroundColor = '#f0f7ff';
        });

        uploadArea.addEventListener('dragleave', function() {
            uploadArea.style.borderColor = '#d0d7de';
            uploadArea.style.backgroundColor = '#fafbfc';
        });

        uploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            uploadArea.style.borderColor = '#d0d7de';
            uploadArea.style.backgroundColor = '#fafbfc';

            if (e.dataTransfer.files.length) {
                handleAIFile(e.dataTransfer.files[0]);
            }
        });

        // 文件选择变化
        fileInput.addEventListener('change', function() {
            if (fileInput.files.length) {
                handleAIFile(fileInput.files[0]);
            }
        });
    }
}

// 处理AI文件上传
function handleAIFile(file) {
    console.log('处理AI文件:', file);

    const uploadArea = document.getElementById('ai-uploadArea');
    const progressBar = document.getElementById('ai-progressBar');
    const progress = document.getElementById('ai-progress');
    const resultImg = document.getElementById('ai-resultImg');

    // 检查文件类型
    if (!file.type.match('image.*')) {
        alert('请选择图片文件（JPEG、PNG、GIF等）！');
        return;
    }

    // 检查文件大小（限制为10MB）
    if (file.size > 10 * 1024 * 1024) {
        alert('文件大小不能超过10MB！');
        return;
    }

    // 显示上传进度
    if (progressBar && progress) {
        progressBar.style.display = 'block';
        progress.style.width = '0%';
    }

    // 模拟上传进度
    let width = 0;
    const interval = setInterval(function() {
        width += 5;
        if (progress) {
            progress.style.width = width + '%';
        }

        if (width >= 100) {
            clearInterval(interval);
            setTimeout(function() {
                if (progressBar) {
                    progressBar.style.display = 'none';
                }

                // 创建文件预览
                const reader = new FileReader();
                reader.onload = function(e) {
                    // 更新结果图片
                    if (resultImg) {
                        resultImg.src = e.target.result;
                    }

                    // 更新上传区域提示
                    if (uploadArea) {
                        const textElement = uploadArea.querySelector('p');
                        if (textElement) {
                            textElement.innerHTML = '✅ 上传成功！<br><small>点击重新选择图片</small>';
                        }
                    }

                    console.log('文件上传成功！');
                };
                reader.readAsDataURL(file);

            }, 300);
        }
    }, 50);
}

// 开始AI分析
function aiStartAnalysis() {
    const resultImg = document.getElementById('ai-resultImg');
    const resultWrap = document.getElementById('ai-resultWrap');

    // 检查是否已上传图片
    if (!resultImg || !resultImg.src) {
        alert('请先上传影像图片！');
        return;
    }

    // 显示模态框提示
    showAIDevelopmentModal();
}

// 显示开发中模态框
function showAIDevelopmentModal() {
    // 创建模态框
    const modal = document.createElement('div');
    modal.className = 'ai-development-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
    `;

    modal.innerHTML = `
        <div style="
            background: white;
            padding: 30px;
            border-radius: 12px;
            text-align: center;
            max-width: 400px;
            width: 90%;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        ">
            <div style="
                width: 60px;
                height: 60px;
                background: #e6f7ff;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 20px;
            ">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="#1890ff">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
            </div>
            <h3 style="margin: 0 0 10px; color: #333; font-size: 18px;">功能开发中</h3>
            <p style="color: #666; margin: 0 0 20px; line-height: 1.5;">
                AI智能分析功能正在积极开发中，即将为您提供专业的影像分析服务。
            </p>
            <button onclick="closeAIDevelopmentModal()" style="
                background: #1a73e8;
                color: white;
                border: none;
                padding: 10px 24px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 14px;
            ">知道了</button>
        </div>
    `;

    document.body.appendChild(modal);

    // 点击背景关闭
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeAIDevelopmentModal();
        }
    });
}

// 关闭开发中模态框
function closeAIDevelopmentModal() {
    const modal = document.querySelector('.ai-development-modal');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 300);
    }
}

// 导出AI报告
function aiExportReport() {
    showAIDevelopmentModal();
}

// 添加CSS动画
const aiStyles = document.createElement('style');
aiStyles.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    
    .ai-development-modal {
        animation: fadeIn 0.3s ease;
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
`;
document.head.appendChild(aiStyles);

// 导出函数供全局使用
window.initializeAIPageForMainPanel = initializeAIPageForMainPanel;
window.aiStartAnalysis = aiStartAnalysis;
window.aiExportReport = aiExportReport;
window.closeAIDevelopmentModal = closeAIDevelopmentModal;
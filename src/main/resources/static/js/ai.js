// ai.js - 修复版本
const API_KEY = "sk-55615cb452b54e278ffa57750044dff3";
let isAIThinking = false;
let currentStreamEmitter = null;
let currentStreamingMessageId = null; // 新增：跟踪当前流式消息ID

document.addEventListener('DOMContentLoaded', function() {
    console.log('AI家庭医生页面初始化...');
    initializeAIDoctor();
});

function initializeAIDoctor() {
    bindEvents();
}

function bindEvents() {
    const sendBtn = document.getElementById('sendMessageBtn');
    if (sendBtn) {
        sendBtn.addEventListener('click', sendMessage);
    }

    const userInput = document.getElementById('userInput');
    if (userInput) {
        userInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }

    const medicineSearch = document.getElementById('medicineSearch');
    if (medicineSearch) {
        medicineSearch.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchMedicine();
            }
        });
    }

    const quickBtns = document.querySelectorAll('.quick-btn');
    quickBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const question = this.getAttribute('data-question');
            document.getElementById('userInput').value = question;
            sendMessage();
        });
    });

    const searchMedicineBtn = document.getElementById('searchMedicineBtn');
    if (searchMedicineBtn) {
        searchMedicineBtn.addEventListener('click', searchMedicine);
    }

    const symptomCheckBtn = document.getElementById('symptomCheckBtn');
    if (symptomCheckBtn) {
        symptomCheckBtn.addEventListener('click', startSymptomCheck);
    }
}

function sendMessage() {
    if (isAIThinking) {
        if (confirm('AI正在思考中，是否取消当前对话？')) {
            cancelCurrentRequest();
        }
        return;
    }

    const userInput = document.getElementById('userInput');
    const message = userInput.value.trim();

    if (!message) {
        alert('请输入您的健康问题或症状描述');
        userInput.focus();
        return;
    }

    // 防重复检查
    if (window.lastRequestMessage === message && Date.now() - window.lastRequestTime < 3000) {
        console.log('重复消息，跳过发送');
        return;
    }

    addMessageToChat('user', message);
    userInput.value = '';

    showTypingIndicator();
    callAIDoctorAPI(message);
}

function cancelCurrentRequest() {
    if (currentStreamEmitter) {
        console.log('手动取消请求，关闭SSE连接');
        currentStreamEmitter.close();
        currentStreamEmitter = null;
    }
    isAIThinking = false;
    removeTypingIndicator();

    // 移除当前的流式消息
    if (currentStreamingMessageId) {
        const streamingMessage = document.getElementById(currentStreamingMessageId);
        if (streamingMessage) {
            streamingMessage.remove();
        }
        currentStreamingMessageId = null;
    }

    console.log('请求已取消');
}

async function callAIDoctorAPI(message) {
    isAIThinking = true;
    const useStream = true;

    if (useStream) {
        await callAIDoctorAPIStream(message);
    } else {
        // 非流式代码保持不变
        try {
            const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + API_KEY
                },
                body: JSON.stringify({
                    model: "deepseek-chat",
                    messages: [
                        {
                            role: "system",
                            content: "你是一位专业的家庭医生，请用通俗易懂的语言回答健康问题，提供专业的医疗建议。注意：不能替代专业医疗诊断，重要情况建议就医。"
                        },
                        {
                            role: "user",
                            content: message
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 1000,
                    stream: false
                })
            });

            const data = await response.json();
            removeTypingIndicator();
            isAIThinking = false;

            if (response.ok) {
                if (data.choices && data.choices.length > 0 && data.choices[0].message) {
                    const aiResponse = data.choices[0].message.content;
                    updateAIMessage(aiResponse);
                } else {
                    updateAIMessage('抱歉，响应格式异常，请稍后再试。');
                }
            } else {
                handleAPIError(data);
            }
        } catch (error) {
            removeTypingIndicator();
            isAIThinking = false;
            updateAIMessage('网络连接失败: ' + error.message);
        }
    }
}

// 修复流式传输函数 - 解决回答覆盖问题
async function callAIDoctorAPIStream(message) {
    if (window.lastRequestMessage === message && Date.now() - window.lastRequestTime < 3000) {
        console.log('检测到重复请求，跳过处理');
        return;
    }

    window.lastRequestMessage = message;
    window.lastRequestTime = Date.now();

    try {
        console.log('开始流式传输请求:', message);

        const backendUrl = 'http://localhost:8080';
        const eventSource = new EventSource(`${backendUrl}/getAiMsgStream/${encodeURIComponent(message)}`);

        let accumulatedContent = '';
        currentStreamEmitter = eventSource;
        let hasReceivedData = false;
        let isCompleted = false;

        // 关键修复：先移除旧的思考指示器，创建新的流式消息
        removeTypingIndicator();

        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        // 为每个新消息生成唯一ID
        const streamingMessageId = 'streamingMessage_' + Date.now();
        currentStreamingMessageId = streamingMessageId;

        // 创建新的流式消息容器
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message ai';
        messageDiv.id = streamingMessageId;

        const timestamp = new Date().toLocaleTimeString('zh-CN', {
            hour: '2-digit', minute: '2-digit'
        });

        messageDiv.innerHTML = `
            <div class="avatar">🤖</div>
            <div class="message-content">
                <div class="message-bubble">
                    <div class="message-text" id="streamingContent_${streamingMessageId}">AI思考中...</div>
                </div>
                <div class="message-time">${timestamp}</div>
            </div>
        `;

        chatMessages.appendChild(messageDiv);
        scrollToBottom();

        const streamingContent = document.getElementById(`streamingContent_${streamingMessageId}`);

        eventSource.onmessage = function(event) {

            if (event.data === '[DONE]') {
                console.log('流式传输完成');
                eventSource.close();
                isAIThinking = false;
                messageDiv.id = '';
                currentStreamEmitter = null;
                return;
            }

            if (event.data && event.data !== 'CONNECTED') {
                accumulatedContent += event.data;

                // 关键修复：使用 innerHTML 而不是 textContent
                const formattedContent = formatContent(accumulatedContent);
                streamingContent.innerHTML = formattedContent;  // 使用 innerHTML

                scrollToBottom();
            }
        };

        eventSource.onerror = function(event) {
            if (isCompleted) return;

            console.log('SSE连接状态:', eventSource.readyState);
            eventSource.close();
            isAIThinking = false;
            currentStreamEmitter = null;
            currentStreamingMessageId = null;

            if (accumulatedContent.length > 10) {
                console.log('✅ 回答已完成，连接正常关闭');
                messageDiv.id = '';
                return;
            }

            if (!hasReceivedData) {
                console.error('连接失败');
                messageDiv.remove();
                updateAIMessage('连接服务器失败，请稍后重试');
            } else {
                messageDiv.id = '';
            }
        };

        setTimeout(() => {
            if (isAIThinking && !isCompleted) {
                console.log('传输超时');
                eventSource.close();
                isAIThinking = false;
                currentStreamEmitter = null;
                currentStreamingMessageId = null;

                if (accumulatedContent.length > 0) {
                    messageDiv.id = '';
                } else {
                    messageDiv.remove();
                    updateAIMessage('请求超时，请重试');
                }
            }
        }, 45000);

    } catch (error) {
        console.error('流式传输初始化失败:', error);
        removeTypingIndicator();
        isAIThinking = false;
        currentStreamingMessageId = null;
        window.lastRequestMessage = '';
        updateAIMessage('请求失败: ' + error.message);
    }
}

// 修复showTypingIndicator函数
function showTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    // 先移除可能存在的旧指示器
    removeTypingIndicator();

    const typingDiv = document.createElement('div');
    typingDiv.className = 'message ai';
    typingDiv.id = 'typingIndicator';

    typingDiv.innerHTML = `
        <div class="avatar">🤖</div>
        <div class="message-content">
            <div class="message-bubble">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        </div>
    `;

    chatMessages.appendChild(typingDiv);
    scrollToBottom();
}

function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// 关键修复：updateAIMessage函数 - 只用于非流式传输
function updateAIMessage(content) {
    console.log('=== updateAIMessage开始 ===');
    console.log('原始内容:', content);

    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        const timestamp = new Date().toLocaleTimeString('zh-CN', {
            hour: '2-digit', minute: '2-digit'
        });

        // 判断内容类型，使用不同的格式化函数
        let formattedContent;
        if (content.includes('功效') || content.includes('用法用量') || content.includes('注意事项')) {
            // 如果是药品信息，使用专门的格式化
            formattedContent = formatMedicineContent(content);
        } else {
            // 普通内容使用智能格式化
            formattedContent = formatContent(content);
        }

        typingIndicator.innerHTML = `
            <div class="avatar">🤖</div>
            <div class="message-content">
                <div class="message-bubble">
                    <div class="message-text">${formattedContent}</div>
                </div>
                <div class="message-time">${timestamp}</div>
            </div>
        `;

        typingIndicator.id = '';
        scrollToBottom();
        console.log('✅ AI消息已优化排版');
    } else {
        addMessageToChat('ai', content);
    }
}

function addMessageToChat(role, content) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;

    const timestamp = new Date().toLocaleTimeString('zh-CN', {
        hour: '2-digit', minute: '2-digit'
    });

    const avatar = role === 'user' ? '👤' : '🤖';

    // 格式化内容
    const formattedContent = formatContent(content);

    // 关键修复：使用 innerHTML
    messageDiv.innerHTML = `
        <div class="avatar">${avatar}</div>
        <div class="message-content">
            <div class="message-bubble">
                <div class="message-text">${formattedContent}</div>
            </div>
            <div class="message-time">${timestamp}</div>
        </div>
    `;

    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

// 修复格式化函数 - 正确处理数字连字符
function formatContent(content) {
    if (!content) return '';

    let formatted = content;

    // 1. 先保护数字范围内的连字符（如18.5-23.9）
    // 使用临时标记替换数字范围，避免被误识别为列表
    formatted = formatted.replace(/(\d+\.?\d*)\s*-\s*(\d+\.?\d*)/g, 'NUM_RANGE_START$1_TO_$2NUM_RANGE_END');

    // 2. 处理加粗文本
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // 3. 处理换行符
    formatted = formatted.replace(/\n/g, '<br>');

    // 4. 处理列表符号（只处理真正的列表项）
    // 只处理行首的 - 或者前面有换行的 -
    formatted = formatted.replace(/(^|\n)\s*-\s*/g, '$1<br>• ');
    formatted = formatted.replace(/(<br>)\s*-\s*/g, '$1• ');

    // 5. 恢复数字范围连字符
    formatted = formatted.replace(/NUM_RANGE_START(\d+\.?\d*)_TO_(\d+\.?\d*)NUM_RANGE_END/g, '$1-$2');

    // 6. 标准化数字列表
    formatted = formatted.replace(/(\d+)\.\s*/g, '<br>$1. ');

    // 7. 清理多余的换行
    formatted = formatted.replace(/(<br>){3,}/g, '<br><br>');
    formatted = formatted.replace(/^<br>/, '');

    return formatted;
}

// 专门修复数字列表格式的函数
function fixNumberedList(content) {
    let fixed = content;

    // 修复类似 "3.控制体重...·23.9之间4.适量运动" 这样的格式错误
    fixed = fixed.replace(/(\d+)\.([^·]+?)·([^·]+?)\.(\d+)/g, function(match, num1, text1, text2, num2) {
        return num1 + '.' + text1 + '• ' + text2 + num2 + '.';
    });

    // 标准化数字列表格式
    fixed = fixed.replace(/(\d+)\.\s*/g, '<br>$1. ');

    // 处理连续的数字列表
    for (let i = 1; i <= 20; i++) {
        const regex = new RegExp(i + '\\.([^<]+?)(?=' + (i + 1) + '\\.|$)', 'g');
        fixed = fixed.replace(regex, i + '.$1<br>');
    }

    return fixed;
}

// 专门处理药品信息响应的格式化函数
function formatMedicineResponse(content) {
    if (!content) return '';


    let formatted = content;

    // 1. 处理加粗标题 - 让每个标题单独成行，格式统一
    const medicineSections = {
        '功效': '功效',
        '用法用量': '用法用量',
        '注意事项': '注意事项',
        '禁忌症': '禁忌症',
        '适应症': '适应症',
        '不良反应': '不良反应',
        '药物相互作用': '药物相互作用'
    };

    // 处理标准药品信息标题
    Object.values(medicineSections).forEach(section => {
        const regex = new RegExp('\\*\\*' + section + '\\*\\*\\s*：?', 'g');
        formatted = formatted.replace(regex, '<br><strong>' + section + '</strong><br>');
    });

    // 2. 处理其他加粗文本
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // 3. 处理换行符
    formatted = formatted.replace(/\n/g, '<br>');

    // 4. 优化列表显示 - 统一使用圆点符号
    formatted = formatted.replace(/\s*[·•]\s*/g, '<br>• '); // 统一各种列表符号
    formatted = formatted.replace(/\s*-\s*/g, '<br>• ');

    // 5. 优化段落结构
    // 确保每个标题后内容紧贴，没有多余空行
    formatted = formatted.replace(/<\/strong><br><br>/g, '</strong><br>');
    formatted = formatted.replace(/<br><br>•/g, '<br>•');

    // 6. 添加药品信息特有的样式类
    formatted = formatted.replace(/<strong>(功效|用法用量|注意事项|禁忌症)<\/strong>/g,
        '<strong class="medicine-section">$1</strong>');

    return formatted;
}

function scrollToBottom() {
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

function searchMedicine() {
    const medicineSearch = document.getElementById('medicineSearch');
    const medicineName = medicineSearch.value.trim();

    if (!medicineName) {
        alert('请输入药品名称');
        medicineSearch.focus();
        return;
    }

    const question = `请介绍药品【${medicineName}】的功效、用法用量、注意事项和禁忌症`;
    document.getElementById('userInput').value = question;
    sendMessage();
    medicineSearch.value = '';
}

function startSymptomCheck() {
    const symptomSelector = document.getElementById('symptomSelector');
    const symptom = symptomSelector.value;

    if (!symptom) {
        alert('请选择症状');
        return;
    }

    const symptomMap = {
        'fever': '发热',
        'headache': '头痛',
        'cough': '咳嗽',
        'stomach': '胃痛',
        'dizziness': '头晕'
    };

    const question = `我出现了${symptomMap[symptom]}症状，可能是什么原因？应该如何处理？需要注意什么？`;
    document.getElementById('userInput').value = question;
    sendMessage();
    symptomSelector.value = '';
}

function handleAPIError(errorData) {
    let errorMessage = '抱歉，服务暂时不可用，请稍后再试。';

    if (errorData && errorData.error) {
        if (errorData.error.message) {
            errorMessage = 'API错误: ' + errorData.error.message;
        } else if (errorData.error.code) {
            errorMessage = '错误代码: ' + errorData.error.code;
        }
    }

    updateAIMessage(errorMessage);
}

// 调试工具
window.debugAPI = {
    testRender: function() {
        const testMessage = "✅ **测试消息**\n\n这是一条测试消息，用于验证渲染功能是否正常工作。";
        updateAIMessage(testMessage);
    },

    testStream: function() {
        const testMessage = "请简单介绍一下你自己";
        document.getElementById('userInput').value = testMessage;
        sendMessage();
    },

    checkState: function() {
        console.log('当前状态:', {
            isAIThinking: isAIThinking,
            hasTypingIndicator: !!document.getElementById('typingIndicator'),
            currentStreamingMessageId: currentStreamingMessageId
        });
    },

    clearState: function() {
        isAIThinking = false;
        currentStreamingMessageId = null;
        console.log('状态已重置');
    }
};


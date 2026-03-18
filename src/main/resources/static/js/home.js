// 首页统计数据加载函数
async function loadHomeStatistics() {
    console.log('加载首页统计数据...');

    // 显示加载状态
    showHomeLoading();

    try {
        // 并行获取问诊数据和药品数据
        const [consultationData, medicineData] = await Promise.all([
            fetchConsultationData(),
            fetchMedicineData()
        ]);

        console.log('获取到统计数据:', { consultationData, medicineData });

        // 处理数据并更新界面
        const statistics = {
            totalConsultations: consultationData.total || 0,
            medicineVarieties: medicineData.count || 0,
            diagnosisAccuracy: 98.5,
            averageResponseTime: '24h'
        };

        updateHomeStatistics(statistics);
        hideHomeLoading();
    } catch (error) {
        console.error('获取统计数据失败:', error);
        showHomeError();
        updateHomeStatistics(getDefaultStatistics());
    }
}

// 获取问诊数据
function fetchConsultationData() {
    return new Promise((resolve, reject) => {
        fetch('http://localhost:8080/api/consultation/all')
            .then(response => {
                if (!response.ok) {
                    throw new Error('问诊数据请求失败: ' + response.status);
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    // 计算总问诊量
                    const totalConsultations = data.data ? data.data.length : 0;
                    resolve({ total: totalConsultations, data: data.data });
                } else {
                    throw new Error(data.message || '获取问诊数据失败');
                }
            })
            .catch(error => reject(error));
    });
}

// 获取药品数据
function fetchMedicineData() {
    return new Promise((resolve, reject) => {
        fetch('http://localhost:8080/api/medicine/count')
            .then(response => {
                if (!response.ok) {
                    throw new Error('药品数据请求失败: ' + response.status);
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    // 获取药品总数
                    const medicineCount = data.count || 0;
                    resolve({ count: medicineCount, data: data });
                } else {
                    // 如果count接口不可用，尝试从list接口获取
                    fetchMedicineListAsFallback().then(resolve).catch(reject);
                }
            })
            .catch(error => {
                // 如果count接口失败，尝试list接口作为备选
                fetchMedicineListAsFallback().then(resolve).catch(reject);
            });
    });
}

// 备选方案：从list接口获取药品数据
function fetchMedicineListAsFallback() {
    return new Promise((resolve, reject) => {
        fetch('http://localhost:8080/api/medicine/list')
            .then(response => {
                if (!response.ok) {
                    throw new Error('药品列表请求失败: ' + response.status);
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    // 计算药品品种数量
                    const medicineCount = data.data ? data.data.length : 0;
                    resolve({ count: medicineCount, data: data.data });
                } else {
                    throw new Error(data.message || '获取药品列表失败');
                }
            })
            .catch(error => reject(error));
    });
}

function updateHomeStatistics(data) {
    console.log('开始更新统计数据:', data);

    const bigDataContainer = document.getElementById('bigData');
    if (!bigDataContainer) {
        console.error('找不到数据容器 bigData');
        return;
    }

    // 检查容器内的结构
    const dataItems = bigDataContainer.querySelectorAll('.data-item');
    console.log('找到的数据项数量:', dataItems.length);

    if (dataItems.length >= 4) {
        // 正确的方式：在每个data-item中查找.num元素
        dataItems.forEach((item, index) => {
            const numElement = item.querySelector('.num');
            const txtElement = item.querySelector('.txt');

            if (numElement) {
                switch(index) {
                    case 0: // 总问诊量
                        numElement.textContent = formatNumber(data.totalConsultations);
                        break;
                    case 1: // 药品品种
                        numElement.textContent = formatNumber(data.medicineVarieties);
                        break;
                    case 2: // 诊断准确率
                        numElement.textContent = formatPercentage(data.diagnosisAccuracy);
                        break;
                    case 3: // 平均响应时间
                        numElement.textContent = data.averageResponseTime;
                        break;
                }

                // 添加动画效果
                numElement.style.animation = 'fadeInUp 0.5s ease';
            }
        });

        console.log('数据更新成功');
    } else {
        // 如果结构不正确，动态重建
        rebuildDataContainer(bigDataContainer, data);
    }
}

// 重建数据容器
function rebuildDataContainer(container, data) {
    console.log('重建数据容器结构...');

    container.innerHTML = `
        <div class="data-item">
            <span class="num">${formatNumber(data.totalConsultations)}</span>
            <span class="txt">总问诊量</span>
        </div>
        <div class="data-item">
            <span class="num">${formatNumber(data.medicineVarieties)}</span>
            <span class="txt">药品品种</span>
        </div>
        <div class="data-item">
            <span class="num">${formatPercentage(data.diagnosisAccuracy)}</span>
            <span class="txt">诊断准确率</span>
        </div>
        <div class="data-item">
            <span class="num">${data.averageResponseTime}</span>
            <span class="txt">平均响应</span>
        </div>
    `;
}

// 数字格式化函数
function formatNumber(num) {
    if (num >= 10000) {
        return (num / 10000).toFixed(1) + '万';
    }
    return num.toLocaleString();
}

function formatPercentage(num) {
    return num.toFixed(1) + '%';
}

// 获取默认数据（API失败时使用）
function getDefaultStatistics() {
    return {
        totalConsultations: 0,
        medicineVarieties: 0,
        diagnosisAccuracy: 0,
        averageResponseTime: '--'
    };
}

// 显示加载状态
function showHomeLoading() {
    const bigDataContainer = document.getElementById('bigData');
    if (bigDataContainer) {
        bigDataContainer.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 20px;">
                <div class="loading-spinner"></div>
                <p style="color: #666; margin-top: 10px;">数据加载中...</p>
            </div>
        `;
    }
}

// 隐藏加载状态
function hideHomeLoading() {
    // 加载状态会在updateHomeStatistics中自动替换
}

// 显示错误状态
function showHomeError() {
    const bigDataContainer = document.getElementById('bigData');
    if (bigDataContainer) {
        const errorHtml = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 20px; color: #ff4d4f;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" style="margin-bottom: 10px;">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                <p style="margin-bottom: 15px;">数据加载失败</p>
                <button onclick="loadHomeData()" class="retry-btn">重新加载</button>
            </div>
        `;
        bigDataContainer.innerHTML = errorHtml;
    }
}

// 添加样式
const homeStyles = document.createElement('style');
homeStyles.textContent = `
    .loading-spinner {
        border: 3px solid #f3f3f3;
        border-top: 3px solid #1a73e8;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        animation: spin 1s linear infinite;
        margin: 0 auto 10px;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .retry-btn {
        background: #1a73e8;
        color: white;
        border: none;
        padding: 8px 16px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 14px;
        transition: background 0.2s;
    }
    
    .retry-btn:hover {
        background: #0d62d9;
    }
    
    .data-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
        margin: 20px 0;
    }
    
    .data-grid > div {
        text-align: center;
        padding: 20px;
        background: #f8f9fa;
        border-radius: 8px;
        transition: transform 0.2s;
    }
    
    .data-grid > div:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    
    .data-grid .num {
        display: block;
        font-size: 24px;
        font-weight: bold;
        color: #1a73e8;
        margin-bottom: 8px;
    }
    
    .data-grid .txt {
        font-size: 14px;
        color: #666;
    }
    
    @media (max-width: 768px) {
        .data-grid {
            grid-template-columns: repeat(2, 1fr);
        }
    }
`;
document.head.appendChild(homeStyles);
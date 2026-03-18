// physiology.js - 修复版（适配新表格结构）
let physiologicalInitialized = false;
let allPhysiologicals = [];
let currentPhysiologicalPage = 1;
let physiologicalPageSize = 10;
let currentPhysiologicalKeyword = '';

// 初始化生理指标页面
function initializePhysiologicalPage() {
    // 移除已初始化检查，确保每次点击都能重新初始化
    console.log('初始化生理指标页面...');

    // 重置状态
    physiologicalInitialized = false;
    allPhysiologicals = [];
    currentPhysiologicalPage = 1;
    currentPhysiologicalKeyword = '';

    bindPhysiologicalEvents();
    initializePhysiologicalPagination();
    loadPhysiologicalList();
    physiologicalInitialized = true;
}

// 绑定事件
function bindPhysiologicalEvents() {
    const searchBtn = document.getElementById('searchPhysiologicalBtn');
    const addBtn = document.getElementById('addPhysiologicalBtn');
    const showAllBtn = document.getElementById('showAllPhysiologicalBtn');
    const reportBtn = document.getElementById('generateReportBtn');

    if (searchBtn) searchBtn.addEventListener('click', searchPhysiological);
    if (addBtn) addBtn.addEventListener('click', openAddPhysiologicalModal);
    if (showAllBtn) showAllBtn.addEventListener('click', loadAllPhysiologicals);
    if (reportBtn) reportBtn.addEventListener('click', generatePhysiologicalReport);

    const searchInput = document.getElementById('physiologicalKey');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') searchPhysiological();
        });
    }
}

// 初始化分页
function initializePhysiologicalPagination() {
    const firstPageBtn = document.getElementById('physiologicalFirstPage');
    const prevPageBtn = document.getElementById('physiologicalPrevPage');
    const nextPageBtn = document.getElementById('physiologicalNextPage');
    const lastPageBtn = document.getElementById('physiologicalLastPage');
    const pageSizeSelect = document.getElementById('physiologicalPageSize');

    if (firstPageBtn) firstPageBtn.addEventListener('click', () => goToPhysiologicalPage(1));
    if (prevPageBtn) prevPageBtn.addEventListener('click', () => goToPhysiologicalPage(currentPhysiologicalPage - 1));
    if (nextPageBtn) nextPageBtn.addEventListener('click', () => goToPhysiologicalPage(currentPhysiologicalPage + 1));
    if (lastPageBtn) lastPageBtn.addEventListener('click', () => goToPhysiologicalPage(getPhysiologicalTotalPages()));

    if (pageSizeSelect) {
        pageSizeSelect.addEventListener('change', function() {
            physiologicalPageSize = parseInt(this.value);
            currentPhysiologicalPage = 1;
            renderCurrentPhysiologicalPage();
        });
    }
}

// 加载生理指标列表
function loadPhysiologicalList() {
    console.log('开始加载生理指标列表...');

    fetch('http://localhost:8080/api/physiology/all')
        .then(response => {
            if (!response.ok) throw new Error('网络响应错误: ' + response.status);
            return response.json();
        })
        .then(data => {
            console.log('后端返回数据:', data);
            if (data.success) {
                allPhysiologicals = data.data || [];
                currentPhysiologicalKeyword = '';
                renderCurrentPhysiologicalPage();
                console.log('成功加载 ' + allPhysiologicals.length + ' 条生理指标记录');
            } else {
                alert('加载失败: ' + (data.message || '未知错误'));
            }
        })
        .catch(error => {
            console.error('加载错误:', error);
            alert('加载失败: ' + error.message);
        });
}

// 渲染当前页数据
function renderCurrentPhysiologicalPage() {
    let physiologicalsToShow = allPhysiologicals;

    if (currentPhysiologicalKeyword) {
        physiologicalsToShow = allPhysiologicals.filter(physio =>
            (physio.name && physio.name.toLowerCase().includes(currentPhysiologicalKeyword.toLowerCase())) ||
            (physio.recordId && physio.recordId.toString().includes(currentPhysiologicalKeyword)) ||
            (physio.userId && physio.userId.toString().includes(currentPhysiologicalKeyword))
        );
    }

    const startIndex = (currentPhysiologicalPage - 1) * physiologicalPageSize;
    const endIndex = startIndex + physiologicalPageSize;
    const currentPageData = physiologicalsToShow.slice(startIndex, endIndex);

    renderPhysiologicalTable(currentPageData);
    updatePhysiologicalPaginationInfo(physiologicalsToShow.length);
}

// 渲染表格 - 修改：适配新表格结构（12列）
function renderPhysiologicalTable(physiologicals) {
    const tbody = document.getElementById('physiologicalTbody');
    if (!tbody) {
        console.error('错误：找不到生理指标表格体元素');
        return;
    }

    tbody.innerHTML = '';

    if (!physiologicals || physiologicals.length === 0) {
        tbody.innerHTML = '<tr><td colspan="13" style="text-align: center; color: #999; padding: 20px;">暂无生理指标记录</td></tr>';
        return;
    }

    physiologicals.forEach(physio => {
        const row = document.createElement('tr');
        row.className = 'physiological-row';

        const bmi = physio.height && physio.weight ? calculateBMI(physio.height, physio.weight) : '-';
        const bloodPressure = physio.bloodPressure || '-';

        row.innerHTML = `
            <td>${physio.recordId || '-'}</td>
            <td>${physio.userId || '-'}</td>
            <td>${physio.name || '未知'}</td>
            <td>${formatDateTime(physio.measurementTime)}</td>
            <td>${physio.height || '-'}</td>
            <td>${physio.weight || '-'}</td>
            <td class="${getBMIClass(bmi)}">${bmi}</td>
            <td class="${getBloodPressureClassFromString(bloodPressure)}">${bloodPressure}</td>
            <td class="${getHeartRateClass(physio.heartRate)}">${physio.heartRate || '-'}</td>
            <td class="${getBloodSugarClass(physio.bloodSugar)}">${physio.bloodSugar || '-'}</td>
            <td class="${getTemperatureClass(physio.bodyTemperature)}">${physio.bodyTemperature || '-'}</td>
            <td class="${getOxygenSaturationClass(physio.oxygenSaturation)}">${physio.oxygenSaturation || '-'}</td>
            <td>
                <div class="physiological-action-buttons">
                    <button class="view-physiological-btn" onclick="showPhysiologicalDetail(${physio.recordId})" title="查看详情">详情</button>
                    <button class="edit-physiological-btn" onclick="openEditPhysiologicalModal(${physio.recordId})" title="编辑">编辑</button>
                    <button class="delete-physiological-btn" onclick="showDeletePhysiologicalConfirm(${physio.recordId}, '${(physio.name || '未知').replace(/'/g, "\\'")}')" title="删除">删除</button>
                </div>
            </td>
        `;

        tbody.appendChild(row);
    });
}

// 更新分页信息
function updatePhysiologicalPaginationInfo(totalRecords) {
    const totalPages = Math.max(1, Math.ceil(totalRecords / physiologicalPageSize));
    const startRecord = totalRecords === 0 ? 0 : (currentPhysiologicalPage - 1) * physiologicalPageSize + 1;
    const endRecord = Math.min(currentPhysiologicalPage * physiologicalPageSize, totalRecords);

    // 更新分页信息显示
    const startRecordEl = document.getElementById('physiologicalStartRecord');
    const endRecordEl = document.getElementById('physiologicalEndRecord');
    const totalRecordsEl = document.getElementById('physiologicalTotalRecords');

    if (startRecordEl) startRecordEl.textContent = startRecord;
    if (endRecordEl) endRecordEl.textContent = endRecord;
    if (totalRecordsEl) totalRecordsEl.textContent = totalRecords;

    // 更新按钮状态
    const firstPageBtn = document.getElementById('physiologicalFirstPage');
    const prevPageBtn = document.getElementById('physiologicalPrevPage');
    const nextPageBtn = document.getElementById('physiologicalNextPage');
    const lastPageBtn = document.getElementById('physiologicalLastPage');

    if (firstPageBtn) firstPageBtn.disabled = currentPhysiologicalPage === 1;
    if (prevPageBtn) prevPageBtn.disabled = currentPhysiologicalPage === 1;
    if (nextPageBtn) nextPageBtn.disabled = currentPhysiologicalPage === totalPages;
    if (lastPageBtn) lastPageBtn.disabled = currentPhysiologicalPage === totalPages;

    // 生成页码按钮
    generatePhysiologicalPageNumbers(totalPages);
}

// 生成页码按钮
function generatePhysiologicalPageNumbers(totalPages) {
    const pageNumbersContainer = document.getElementById('physiologicalPageNumbers');
    if (!pageNumbersContainer) return;

    pageNumbersContainer.innerHTML = '';

    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPhysiologicalPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `physiological-page-number ${i === currentPhysiologicalPage ? 'active' : ''}`;
        pageBtn.textContent = i;
        pageBtn.addEventListener('click', () => goToPhysiologicalPage(i));
        pageNumbersContainer.appendChild(pageBtn);
    }
}

// 跳转到指定页码
function goToPhysiologicalPage(page) {
    const totalPages = getPhysiologicalTotalPages();
    if (page < 1 || page > totalPages || page === currentPhysiologicalPage) {
        return;
    }

    currentPhysiologicalPage = page;
    renderCurrentPhysiologicalPage();
}

// 计算总页数
function getPhysiologicalTotalPages() {
    let physiologicalsToShow = allPhysiologicals;
    if (currentPhysiologicalKeyword) {
        physiologicalsToShow = allPhysiologicals.filter(physio =>
            (physio.name && physio.name.toLowerCase().includes(currentPhysiologicalKeyword.toLowerCase())) ||
            (physio.recordId && physio.recordId.toString().includes(currentPhysiologicalKeyword)) ||
            (physio.userId && physio.userId.toString().includes(currentPhysiologicalKeyword))
        );
    }
    return Math.max(1, Math.ceil(physiologicalsToShow.length / physiologicalPageSize));
}

// 搜索生理指标
async function searchPhysiological() {
    const keyword = document.getElementById('physiologicalKey').value.trim();

    if (!keyword) {
        alert('请输入姓名、用户ID或记录ID进行搜索');
        return;
    }

    const searchBtn = document.getElementById('searchPhysiologicalBtn');
    const originalText = searchBtn.textContent;
    searchBtn.textContent = '搜索中...';
    searchBtn.disabled = true;

    try {
        const response = await fetch(`http://localhost:8080/api/physiology/search?keyword=${encodeURIComponent(keyword)}&page=1&size=100`);

        if (!response.ok) throw new Error('网络响应错误: ' + response.status);

        const data = await response.json();
        console.log('搜索响应:', data);

        if (data.success) {
            allPhysiologicals = data.data || [];
            currentPhysiologicalKeyword = keyword;
            currentPhysiologicalPage = 1;
            renderCurrentPhysiologicalPage();
            if (data.data.length === 0) {
                alert('未找到匹配的生理指标记录');
            }
        } else {
            throw new Error(data.message || '搜索失败');
        }
    } catch (error) {
        console.error('搜索错误:', error);
        alert('搜索失败: ' + error.message);
        currentPhysiologicalKeyword = keyword;
        currentPhysiologicalPage = 1;
        renderCurrentPhysiologicalPage();
    } finally {
        searchBtn.textContent = originalText;
        searchBtn.disabled = false;
    }
}

// 显示全部生理指标
function loadAllPhysiologicals() {
    console.log('显示全部生理指标');
    document.getElementById('physiologicalKey').value = '';
    currentPhysiologicalKeyword = '';
    currentPhysiologicalPage = 1;
    loadPhysiologicalList();
}

// 查看详情
async function showPhysiologicalDetail(recordId) {
    try {
        const response = await fetch(`http://localhost:8080/api/physiology/${recordId}`);
        if (!response.ok) throw new Error('获取详情失败');

        const data = await response.json();
        if (data.success) {
            // 填充详情模态框
            fillPhysiologicalDetailModal(data.data);
            // 显示模态框
            document.getElementById('physiologicalDetailModal').style.display = 'flex';
        } else {
            throw new Error(data.message || '获取详情失败');
        }
    } catch (error) {
        console.error('获取详情失败:', error);
        alert('获取详情失败: ' + error.message);
    }
}

// 填充详情模态框
function fillPhysiologicalDetailModal(data) {
    document.getElementById('detailPhysiologicalId').textContent = data.recordId || '-';
    document.getElementById('detailPhysiologicalUserId').textContent = data.userId || '-';
    document.getElementById('detailPhysiologicalName').textContent = data.name || '未知';
    document.getElementById('detailPhysiologicalMeasureTime').textContent = formatDateTime(data.measurementTime);
    document.getElementById('detailPhysiologicalHeight').textContent = data.height || '-';
    document.getElementById('detailPhysiologicalWeight').textContent = data.weight || '-';
    document.getElementById('detailPhysiologicalBMI').textContent = calculateBMI(data.height, data.weight);
    document.getElementById('detailPhysiologicalBloodPressure').textContent = data.bloodPressure || '-';
    document.getElementById('detailPhysiologicalHeartRate').textContent = data.heartRate || '-';
    document.getElementById('detailPhysiologicalBloodSugar').textContent = data.bloodSugar || '-';
    document.getElementById('detailPhysiologicalTemperature').textContent = data.bodyTemperature || '-';
    document.getElementById('detailPhysiologicalOxygenSaturation').textContent = data.oxygenSaturation || '-';
}

// 关闭详情模态框
function closePhysiologicalDetailModal() {
    document.getElementById('physiologicalDetailModal').style.display = 'none';
}

// 打开添加模态框
function openAddPhysiologicalModal() {
    // 重置表单
    document.getElementById('addPhysiologicalForm').reset();
    // 设置默认测量时间为当前时间
    const now = new Date();
    const localDateTime = now.toISOString().slice(0, 16);
    document.getElementById('physiologicalMeasureTime').value = localDateTime;
    // 显示模态框
    document.getElementById('addPhysiologicalModal').style.display = 'flex';
}

// 关闭添加模态框
function closeAddPhysiologicalModal() {
    document.getElementById('addPhysiologicalModal').style.display = 'none';
}

// 打开编辑模态框
async function openEditPhysiologicalModal(recordId) {
    try {
        const response = await fetch(`http://localhost:8080/api/physiology/${recordId}`);
        if (!response.ok) throw new Error('获取编辑数据失败');

        const data = await response.json();
        if (data.success) {
            fillEditPhysiologicalModal(data.data);
            document.getElementById('editPhysiologicalModal').style.display = 'flex';
        } else {
            throw new Error(data.message || '获取编辑数据失败');
        }
    } catch (error) {
        console.error('获取编辑数据失败:', error);
        alert('获取编辑数据失败: ' + error.message);
    }
}

// 填充编辑模态框 - 修改：添加血糖和血氧饱和度字段
function fillEditPhysiologicalModal(data) {
    document.getElementById('editPhysiologicalId').value = data.recordId;
    document.getElementById('editPhysiologicalUserId').value = data.userId;
    document.getElementById('editPhysiologicalName').value = data.name;

    // 格式化时间
    const measureTime = data.measurementTime ? data.measurementTime.replace(' ', 'T').substring(0, 16) : '';
    document.getElementById('editPhysiologicalMeasureTime').value = measureTime;

    document.getElementById('editPhysiologicalHeight').value = data.height || '';
    document.getElementById('editPhysiologicalWeight').value = data.weight || '';

    // 处理血压字段
    if (data.bloodPressure) {
        const bpParts = data.bloodPressure.split('/');
        document.getElementById('editPhysiologicalSystolic').value = bpParts[0] || '';
        document.getElementById('editPhysiologicalDiastolic').value = bpParts[1] || '';
    }

    document.getElementById('editPhysiologicalHeartRate').value = data.heartRate || '';
    document.getElementById('editPhysiologicalBloodSugar').value = data.bloodSugar || '';
    document.getElementById('editPhysiologicalTemperature').value = data.bodyTemperature || '';
    document.getElementById('editPhysiologicalOxygenSaturation').value = data.oxygenSaturation || '';
}

// 关闭编辑模态框
function closeEditPhysiologicalModal() {
    document.getElementById('editPhysiologicalModal').style.display = 'none';
}

// 显示删除确认模态框
function showDeletePhysiologicalConfirm(recordId, name) {
    // 先查找要删除的记录数据
    const recordToDelete = allPhysiologicals.find(physio => physio.recordId === recordId);

    if (!recordToDelete) {
        alert('未找到要删除的记录');
        return;
    }

    // 填充确认对话框内容
    document.getElementById('deletePhysiologicalName').textContent = recordToDelete.name || '未知';
    document.getElementById('deletePhysiologicalUserId').textContent = recordToDelete.userId || '-';
    document.getElementById('deletePhysiologicalMeasureTime').textContent = formatDateTime(recordToDelete.measurementTime);

    // 设置确认删除按钮的事件处理
    const confirmBtn = document.getElementById('confirmDeletePhysiologicalBtn');
    confirmBtn.onclick = function() {
        deletePhysiological(recordId);
    };

    // 显示确认对话框
    document.getElementById('deletePhysiologicalConfirmModal').style.display = 'flex';
}

// 关闭删除确认模态框
function closeDeletePhysiologicalConfirm() {
    document.getElementById('deletePhysiologicalConfirmModal').style.display = 'none';
}

// 删除生理指标
async function deletePhysiological(recordId) {
    try {
        const response = await fetch(`http://localhost:8080/api/physiology/delete/${recordId}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('删除失败');

        const data = await response.json();
        if (data.success) {
            closeDeletePhysiologicalConfirm();
            // 重新加载列表
            loadPhysiologicalList();
        } else {
            throw new Error(data.message || '删除失败');
        }
    } catch (error) {
        console.error('删除失败:', error);
        alert('删除失败: ' + error.message);
    }
}

// 提交添加表单 - 修改：添加血糖和血氧饱和度字段
async function submitPhysiologicalForm() {
    const formData = new FormData(document.getElementById('addPhysiologicalForm'));
    const physiologicalData = {
        userId: parseInt(formData.get('user_id')),
        name: formData.get('name'),
        measurementTime: formData.get('measure_time'),
        height: formData.get('height') ? parseFloat(formData.get('height')) : null,
        weight: formData.get('weight') ? parseFloat(formData.get('weight')) : null,
        bloodPressure: `${formData.get('systolic_pressure') || ''}/${formData.get('diastolic_pressure') || ''}`.replace(/\/$/, ''),
        heartRate: formData.get('heart_rate') ? parseInt(formData.get('heart_rate')) : null,
        bloodSugar: formData.get('blood_sugar') ? parseFloat(formData.get('blood_sugar')) : null,
        bodyTemperature: formData.get('temperature') ? parseFloat(formData.get('temperature')) : null,
        oxygenSaturation: formData.get('oxygen_saturation') ? parseFloat(formData.get('oxygen_saturation')) : null
    };

    try {
        const response = await fetch('http://localhost:8080/api/physiology/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(physiologicalData)
        });

        if (!response.ok) throw new Error('添加失败');

        const data = await response.json();
        if (data.success) {
            alert('添加成功');
            closeAddPhysiologicalModal();
            loadPhysiologicalList();
        } else {
            throw new Error(data.message || '添加失败');
        }
    } catch (error) {
        console.error('添加失败:', error);
        alert('添加失败: ' + error.message);
    }
}

// 提交编辑表单 - 修改：添加血糖和血氧饱和度字段
async function submitEditPhysiologicalForm() {
    const formData = new FormData(document.getElementById('editPhysiologicalForm'));
    const physiologicalData = {
        recordId: parseInt(formData.get('record_id')),
        userId: parseInt(formData.get('user_id')),
        name: formData.get('name'),
        measurementTime: formData.get('measure_time'),
        height: formData.get('height') ? parseFloat(formData.get('height')) : null,
        weight: formData.get('weight') ? parseFloat(formData.get('weight')) : null,
        bloodPressure: `${formData.get('systolic_pressure') || ''}/${formData.get('diastolic_pressure') || ''}`.replace(/\/$/, ''),
        heartRate: formData.get('heart_rate') ? parseInt(formData.get('heart_rate')) : null,
        bloodSugar: formData.get('blood_sugar') ? parseFloat(formData.get('blood_sugar')) : null,
        bodyTemperature: formData.get('temperature') ? parseFloat(formData.get('temperature')) : null,
        oxygenSaturation: formData.get('oxygen_saturation') ? parseFloat(formData.get('oxygen_saturation')) : null
    };

    try {
        const response = await fetch('http://localhost:8080/api/physiology/update', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(physiologicalData)
        });

        if (!response.ok) throw new Error('更新失败');

        const data = await response.json();
        if (data.success) {
            alert('更新成功');
            closeEditPhysiologicalModal();
            loadPhysiologicalList();
        } else {
            throw new Error(data.message || '更新失败');
        }
    } catch (error) {
        console.error('更新失败:', error);
        alert('更新失败: ' + error.message);
    }
}

// 生成报告
function generatePhysiologicalReport() {
    console.log('生成生理指标报告');
    // 实现报告生成逻辑
}

// 工具函数
function calculateBMI(height, weight) {
    if (!height || !weight) return '-';
    const heightInMeter = height / 100;
    const bmi = weight / (heightInMeter * heightInMeter);
    return bmi.toFixed(1);
}

function getBMIClass(bmi) {
    if (bmi === '-') return '';
    const bmiValue = parseFloat(bmi);
    if (bmiValue < 18.5) return 'warning-value';
    if (bmiValue > 24) return bmiValue > 28 ? 'danger-value' : 'warning-value';
    return '';
}

function getBloodPressureClassFromString(bloodPressure) {
    if (!bloodPressure || bloodPressure === '-') return '';

    const parts = bloodPressure.split('/');
    if (parts.length !== 2) return '';

    const systolic = parseInt(parts[0]);
    const diastolic = parseInt(parts[1]);

    if (isNaN(systolic) || isNaN(diastolic)) return '';

    if (systolic >= 140 || diastolic >= 90) return 'danger-value';
    if (systolic >= 130 || diastolic >= 85) return 'warning-value';
    return '';
}

function getHeartRateClass(heartRate) {
    if (!heartRate) return '';
    if (heartRate < 60 || heartRate > 100) return 'warning-value';
    return '';
}

function getBloodSugarClass(bloodSugar) {
    if (!bloodSugar) return '';
    const glucose = parseFloat(bloodSugar);
    if (glucose < 3.9 || glucose > 6.1) return 'warning-value';
    return '';
}

function getTemperatureClass(temperature) {
    if (!temperature) return '';
    if (temperature < 36 || temperature > 37.2) return 'warning-value';
    return '';
}

function getOxygenSaturationClass(oxygenSaturation) {
    if (!oxygenSaturation) return '';
    const saturation = parseFloat(oxygenSaturation);
    if (saturation < 95) return 'warning-value';
    if (saturation < 90) return 'danger-value';
    return '';
}

function formatDateTime(dateTimeStr) {
    if (!dateTimeStr) return '-';
    return dateTimeStr.replace('T', ' ').substring(0, 16);
}

// 导出函数供全局使用
window.initializePhysiologicalPage = initializePhysiologicalPage;
window.searchPhysiological = searchPhysiological;
window.loadAllPhysiologicals = loadAllPhysiologicals;
window.goToPhysiologicalPage = goToPhysiologicalPage;
window.openAddPhysiologicalModal = openAddPhysiologicalModal;
window.showPhysiologicalDetail = showPhysiologicalDetail;
window.openEditPhysiologicalModal = openEditPhysiologicalModal;
window.showDeletePhysiologicalConfirm = showDeletePhysiologicalConfirm;
window.closeAddPhysiologicalModal = closeAddPhysiologicalModal;
window.closeEditPhysiologicalModal = closeEditPhysiologicalModal;
window.closePhysiologicalDetailModal = closePhysiologicalDetailModal;
window.submitPhysiologicalForm = submitPhysiologicalForm;
window.submitEditPhysiologicalForm = submitEditPhysiologicalForm;

// console.log('✅ 生理指标JavaScript代码加载完成');
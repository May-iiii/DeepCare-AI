// 问诊记录页面的JavaScript功能
let consultationInitialized = false;
let allConsultations = []; // 存储所有数据
let currentPage = 1;
let pageSize = 10;

// 确保DOM元素存在后再操作
function safeSetTextContent(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = text;
    } else {
        console.warn(`元素 ${elementId} 不存在`);
    }
}

// 初始化问诊记录页面（在点击问诊记录时调用）
function initializeConsultationPage() {

    console.log('初始化问诊记录页面...');

    // 绑定问诊记录页面的事件
    bindConsultationEvents();

    // 初始化分页
    initializePagination();

    // 加载问诊记录数据
    loadConsultList();

    consultationInitialized = true;
}

// 绑定问诊记录页面的事件（简化版）
function bindConsultationEvents() {
    // 绑定按钮事件
    document.getElementById('addConsultBtn').addEventListener('click', openAddConsultationModal);
    document.getElementById('searchBtn').addEventListener('click', searchConsult);
    document.getElementById('showAllBtn').addEventListener('click', loadAllConsultations);

    // 输入框回车事件
    document.getElementById('consultKey').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchConsult();
        }
    });
}

// 初始化分页功能
function initializePagination() {
    // 绑定分页按钮事件
    document.getElementById('firstPage').addEventListener('click', () => goToPage(1));
    document.getElementById('prevPage').addEventListener('click', () => goToPage(currentPage - 1));
    document.getElementById('nextPage').addEventListener('click', () => goToPage(currentPage + 1));
    document.getElementById('lastPage').addEventListener('click', () => goToPage(getTotalPages()));

    // 绑定每页显示数量变化事件
    document.getElementById('pageSize').addEventListener('change', function() {
        pageSize = parseInt(this.value);
        currentPage = 1; // 重置到第一页
        renderCurrentPage();
    });
}

// 显示全部问诊记录（一次性获取所有数据）
function loadConsultList() {
    console.log('开始加载所有问诊记录...');

    fetch('http://localhost:8080/api/consultation/list')
        .then(response => {
            if (!response.ok) {
                throw new Error('网络响应错误: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            console.log('后端返回数据:', data);

            if (data.success) {
                if (data.data && data.data.length > 0) {
                    allConsultations = data.data;
                    console.log('成功加载 ' + allConsultations.length + ' 条记录');
                    renderCurrentPage(); // 渲染当前页
                } else {
                    console.log('没有找到问诊记录');
                    allConsultations = [];
                    renderConsultationTable([]);
                }
            } else {
                alert('加载失败: ' + data.message);
            }
        })
        .catch(error => {
            console.error('加载错误:', error);
            alert('加载失败: ' + error.message);
        });
}

// 渲染当前页数据
function renderCurrentPage() {
    if (!allConsultations || allConsultations.length === 0) {
        renderConsultationTable([]);
        updatePaginationInfo(); // 即使没有数据也要更新分页信息
        return;
    }

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, allConsultations.length);
    const currentPageData = allConsultations.slice(startIndex, endIndex);

    renderConsultationTable(currentPageData);
    updatePaginationInfo();
}

// 更新按钮状态辅助函数
function updateButtonState(buttonId, disabled) {
    const button = document.getElementById(buttonId);
    if (button) {
        button.disabled = disabled;
    }
}

// 渲染表格数据
function renderConsultationTable(consultations) {
    const tbody = document.getElementById('consultTbody');

    if (!tbody) {
        console.error('错误：找不到ID为consultTbody的元素');
        return;
    }

    tbody.innerHTML = '';

    if (!consultations || consultations.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #999;">暂无问诊记录</td></tr>';
        return;
    }

    consultations.forEach((consult, index) => {
        const row = document.createElement('tr');
        row.className = 'consultation-row';

        const formattedTime = consult.creation_time ?
            formatDateTime(consult.creation_time) : '未知时间';

        const symptom = consult.symptom_description || '<span style="color: #999;">暂无描述</span>';
        const aiDiagnosis = consult.ai_diagnosis || '<span style="color: #999;">等待AI分析</span>';
        const doctorOpinion = consult.doctor_opinion || '<span style="color: #999;">待医生复核</span>';
        const status = consult.status || '未知';
        const name = consult.name || '未知姓名';

        row.innerHTML = `
            <td>${formattedTime}</td>
            <td>${name}</td>
            <td>${symptom}</td>
            <td>${aiDiagnosis}</td>
            <td>${doctorOpinion}</td>
            <td><span class="status status-${getStatusClass(status)}">${status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="edit-btn" onclick="openEditConsultationModal(${consult.consultation_id})">
                        编辑
                    </button>
                    <button class="delete-btn" onclick="showDeleteConfirm(${consult.consultation_id}, '${name.replace(/'/g, "\\'")}')">
                        删除
                    </button>
                </div>
            </td>
        `;

        tbody.appendChild(row);
    });

    console.log('表格渲染完成，共显示' + consultations.length + '条记录');
}

// 更新分页信息显示
function updatePaginationInfo() {
    const totalRecords = allConsultations.length;
    const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize)); // 确保至少1页
    const startRecord = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const endRecord = Math.min(currentPage * pageSize, totalRecords);

    // 安全设置文本内容
    safeSetTextContent('totalRecords', totalRecords);
    safeSetTextContent('startRecord', startRecord);
    safeSetTextContent('endRecord', endRecord);
    safeSetTextContent('currentPage', currentPage);
    safeSetTextContent('totalPages', totalPages);

    // 更新按钮状态
    updateButtonState('firstPage', currentPage === 1);
    updateButtonState('prevPage', currentPage === 1);
    updateButtonState('nextPage', currentPage === totalPages);
    updateButtonState('lastPage', currentPage === totalPages);

    // 生成页码按钮
    generatePageNumbers(totalPages);
}

// 计算总页数
function getTotalPages() {
    return Math.ceil(allConsultations.length / pageSize);
}

// 生成页码按钮
function generatePageNumbers(totalPages) {
    const pageNumbersContainer = document.getElementById('pageNumbers');
    pageNumbersContainer.innerHTML = '';

    const maxVisiblePages = 5; // 最多显示的页码数
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    // 调整起始页码，确保显示maxVisiblePages个页码
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // 添加页码按钮
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `page-number ${i === currentPage ? 'active' : ''}`;
        pageBtn.textContent = i;
        pageBtn.addEventListener('click', () => goToPage(i));
        pageNumbersContainer.appendChild(pageBtn);
    }
}

// 跳转到指定页码
function goToPage(page) {
    const totalPages = getTotalPages();
    if (page < 1 || page > totalPages || page === currentPage) {
        return;
    }

    currentPage = page;
    renderCurrentPage();

    // 滚动到表格顶部
    const table = document.querySelector('.pill-table');
    if (table) {
        table.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// 搜索功能（前端筛选）
function searchConsult() {
    const keyword = document.getElementById('consultKey').value.trim().toLowerCase();

    if (!keyword) {
        alert('请输入姓名进行搜索');
        return;
    }

    console.log('开始前端搜索，关键词:', keyword);

    // 前端筛选数据
    const filteredData = allConsultations.filter(consult =>
        consult.name && consult.name.toLowerCase().includes(keyword)
    );

    if (filteredData.length === 0) {
        alert('未找到匹配的记录');
        return;
    }

    // 临时显示筛选结果
    allConsultations = filteredData;
    currentPage = 1;
    renderCurrentPage();
}

// 显示全部记录
function loadAllConsultations() {
    document.getElementById('consultKey').value = ''; // 清空搜索框
    // 重新加载所有数据
    loadConsultList();
}

// 以下函数保持不变（编辑、删除、添加等功能）
function openEditConsultationModal(consultationId) {
    console.log('打开编辑模态框，ID:', consultationId);

    fetch(`http://localhost:8080/api/consultation/detail/${consultationId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('网络响应错误: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            if (data.success && data.data) {
                const consult = data.data;
                fillEditForm(consult);
                document.getElementById('editConsultationModal').style.display = 'flex';
            } else {
                throw new Error(data.message || '获取记录详情失败');
            }
        })
        .catch(error => {
            console.error('获取记录详情错误:', error);
            alert('获取记录详情失败: ' + error.message);
        });
}

function fillEditForm(consult) {
    document.getElementById('editConsultationId').value = consult.consultation_id;
    document.getElementById('editPatientName').value = consult.name || '';
    document.getElementById('editSymptomDescription').value = consult.symptom_description || '';
    document.getElementById('editAiDiagnosis').value = consult.ai_diagnosis || '';
    document.getElementById('editDoctorOpinion').value = consult.doctor_opinion || '';
    document.getElementById('editConsultationStatus').value = consult.status || '待处理';

}

function closeEditConsultationModal() {
    document.getElementById('editConsultationModal').style.display = 'none';
}

function submitEditConsultationForm() {
    console.log('提交编辑表单');

    const consultationId = document.getElementById('editConsultationId').value;
    const name = document.getElementById('editPatientName').value.trim();
    const symptomDescription = document.getElementById('editSymptomDescription').value.trim();
    const status = document.getElementById('editConsultationStatus').value;

    if (!name) {
        alert('请输入患者姓名');
        document.getElementById('editPatientName').focus();
        return;
    }

    if (!symptomDescription) {
        alert('请输入症状描述');
        document.getElementById('editSymptomDescription').focus();
        return;
    }

    if (!status) {
        alert('请选择状态');
        return;
    }

    const formData = {
        consultation_id: parseInt(consultationId),
        name: name,
        symptom_description: symptomDescription,
        ai_diagnosis: document.getElementById('editAiDiagnosis').value.trim(),
        doctor_opinion: document.getElementById('editDoctorOpinion').value.trim(),
        status: status
    };

    console.log('提交的编辑数据:', formData);

    const submitBtn = document.querySelector('#editConsultationModal .btn-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '保存中...';
    submitBtn.disabled = true;

    fetch(`http://localhost:8080/api/consultation/update`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('网络响应错误: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            console.log('编辑响应:', data);

            if (data.success) {
                alert('问诊记录更新成功！');
                closeEditConsultationModal();
                loadConsultList(); // 刷新列表
            } else {
                throw new Error(data.message || '更新失败');
            }
        })
        .catch(error => {
            console.error('编辑错误:', error);
            alert('更新失败: ' + error.message);
        })
        .finally(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        });
}

// 删除功能保持不变
function showDeleteConfirm(consultationId, patientName) {
    const modal = document.getElementById('deleteConfirmModal');
    const patientNameSpan = document.getElementById('deletePatientName');
    const confirmBtn = document.getElementById('confirmDeleteBtn');

    if (modal && patientNameSpan) {
        patientNameSpan.textContent = patientName;
        modal.style.display = 'flex';
        confirmBtn.onclick = function() {
            deleteConsultation(consultationId);
        };
    }
}

function closeDeleteConfirm() {
    const modal = document.getElementById('deleteConfirmModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function deleteConsultation(consultationId) {
    console.log('开始删除问诊记录:', consultationId);

    const confirmBtn = document.getElementById('confirmDeleteBtn');
    const originalText = confirmBtn.textContent;
    confirmBtn.textContent = '删除中...';
    confirmBtn.disabled = true;

    fetch(`http://localhost:8080/api/consultation/delete/${consultationId}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('网络响应错误: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            console.log('删除响应:', data);

            if (data.success) {
                closeDeleteConfirm();
                alert('问诊记录删除成功！');
                loadConsultList(); // 重新加载列表
            } else {
                throw new Error(data.message || '删除失败');
            }
        })
        .catch(error => {
            console.error('删除错误:', error);
            alert('删除失败: ' + error.message);
        })
        .finally(() => {
            confirmBtn.textContent = originalText;
            confirmBtn.disabled = false;
        });
}

// 添加功能保持不变
function openAddConsultationModal() {
    console.log('打开添加问诊记录模态框');
    const modal = document.getElementById('addConsultationModal');
    const form = document.getElementById('addConsultationForm');

    if (modal && form) {
        form.reset();
        modal.style.display = 'flex';
        document.getElementById('consultationStatus').value = '待处理';
        setTimeout(() => {
            document.getElementById('userId').focus();
        }, 100);
    } else {
        console.error('找不到模态框或表单元素');
    }
}

function closeAddConsultationModal() {
    console.log('关闭添加问诊记录模态框');
    const modal = document.getElementById('addConsultationModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function submitConsultationForm() {
    console.log('提交问诊记录表单');

    const form = document.getElementById('addConsultationForm');
    if (!form) {
        alert('表单不存在');
        return;
    }

    const userId = document.getElementById('userId').value.trim();
    const name = document.getElementById('patientName').value.trim();
    const symptomDescription = document.getElementById('symptomDescription').value.trim();
    const status = document.getElementById('consultationStatus').value;

    if (!userId) {
        alert('请输入用户ID');
        document.getElementById('userId').focus();
        return;
    }

    if (isNaN(userId) || parseInt(userId) <= 0) {
        alert('用户ID必须是大于0的数字');
        document.getElementById('userId').focus();
        return;
    }

    if (!name) {
        alert('请输入患者姓名');
        document.getElementById('patientName').focus();
        return;
    }

    if (!symptomDescription) {
        alert('请输入症状描述');
        document.getElementById('symptomDescription').focus();
        return;
    }

    if (!status) {
        alert('请选择状态');
        return;
    }

    const formData = {
        user_id: parseInt(userId),
        name: name,
        symptom_description: symptomDescription,
        ai_diagnosis: document.getElementById('aiDiagnosis').value.trim() || "",
        doctor_opinion: document.getElementById('doctorOpinion').value.trim() || "",
        status: status
    };

    console.log('提交的数据:', JSON.stringify(formData, null, 2));

    const submitBtn = document.querySelector('.btn-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '提交中...';
    submitBtn.disabled = true;

    fetch('http://localhost:8080/api/consultation/add', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
    })
        .then(response => {
            console.log('响应状态:', response.status);
            if (!response.ok) {
                return response.text().then(text => {
                    throw new Error(`HTTP ${response.status}: ${text}`);
                });
            }
            return response.json();
        })
        .then(data => {
            console.log('后端响应:', data);

            if (data.success) {
                alert('✅ 问诊记录添加成功！');
                closeAddConsultationModal();
                loadConsultList(); // 刷新列表
            } else {
                throw new Error(data.message || '添加失败');
            }
        })
        .catch(error => {
            console.error('❌ 添加失败:', error);
            alert('添加失败: ' + error.message);
        })
        .finally(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        });
}

// 工具函数保持不变
function formatDateTime(dateTimeStr) {
    if (!dateTimeStr) return '未知时间';
    try {
        const date = new Date(dateTimeStr);
        return date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (e) {
        return String(dateTimeStr);
    }
}

function getStatusClass(status) {
    const statusMap = {
        '已复核': 'completed',
        '进行中': 'pending',
        '已取消': 'cancelled',
        '待处理': 'pending',
        '已完成': 'completed'
    };
    return statusMap[status] || 'pending';
}

// 点击模态框外部关闭
window.addEventListener('click', function(event) {
    const modal = document.getElementById('addConsultationModal');
    if (event.target === modal) {
        closeAddConsultationModal();
    }
});

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('addConsultationForm');
    if (form) {
        form.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submitConsultationForm();
            }
        });
    }
});
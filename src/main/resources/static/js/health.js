// 健康档案页面的JavaScript功能
let healthInitialized = false;
let allHealths = [];
let currentHealthPage = 1;
let healthPageSize = 10;
let currentHealthKeyword = '';

// 初始化健康档案页面
function initializeHealthPage() {
    if (healthInitialized) {
        console.log('健康档案页面已初始化，刷新数据');
        loadHealthList();
        return;
    }

    console.log('初始化健康档案页面...');
    bindHealthEvents();
    initializeHealthPagination();
    loadHealthList();
    healthInitialized = true;
}

// 绑定事件
function bindHealthEvents() {
    const searchBtn = document.getElementById('searchHealthBtn');
    const addBtn = document.getElementById('addHealthBtn');
    const showAllBtn = document.getElementById('showAllHealthBtn');

    if (searchBtn) searchBtn.addEventListener('click', searchHealth);
    if (addBtn) addBtn.addEventListener('click', openAddHealthModal);
    if (showAllBtn) showAllBtn.addEventListener('click', loadAllHealths);

    const searchInput = document.getElementById('healthKey');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') searchHealth();
        });
    }
}

// 初始化分页
function initializeHealthPagination() {
    const firstPageBtn = document.getElementById('healthFirstPage');
    const prevPageBtn = document.getElementById('healthPrevPage');
    const nextPageBtn = document.getElementById('healthNextPage');
    const lastPageBtn = document.getElementById('healthLastPage');
    const pageSizeSelect = document.getElementById('healthPageSize');

    if (firstPageBtn) firstPageBtn.addEventListener('click', () => goToHealthPage(1));
    if (prevPageBtn) prevPageBtn.addEventListener('click', () => goToHealthPage(currentHealthPage - 1));
    if (nextPageBtn) nextPageBtn.addEventListener('click', () => goToHealthPage(currentHealthPage + 1));
    if (lastPageBtn) lastPageBtn.addEventListener('click', () => goToHealthPage(getHealthTotalPages()));

    if (pageSizeSelect) {
        pageSizeSelect.addEventListener('change', function() {
            healthPageSize = parseInt(this.value);
            currentHealthPage = 1;
            renderCurrentHealthPage();
        });
    }
}

// 加载健康档案列表
function loadHealthList() {
    console.log('开始加载健康档案列表...');

    fetch('http://localhost:8080/api/health/list')
        .then(response => {
            if (!response.ok) throw new Error('网络响应错误: ' + response.status);
            return response.json();
        })
        .then(data => {
            console.log('后端返回数据:', data);
            if (data.success) {
                allHealths = data.data || [];
                currentHealthKeyword = '';
                renderCurrentHealthPage();
                console.log('成功加载 ' + allHealths.length + ' 条健康档案记录');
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
function renderCurrentHealthPage() {
    let healthsToShow = allHealths;

    if (currentHealthKeyword) {
        healthsToShow = allHealths.filter(health =>
            health.name && health.name.toLowerCase().includes(currentHealthKeyword.toLowerCase()) ||
            health.record_id && health.record_id.toString().includes(currentHealthKeyword) ||
            health.user_id && health.user_id.toString().includes(currentHealthKeyword)
        );
    }

    const startIndex = (currentHealthPage - 1) * healthPageSize;
    const endIndex = startIndex + healthPageSize;
    const currentPageData = healthsToShow.slice(startIndex, endIndex);

    renderHealthTable(currentPageData);
    updateHealthPaginationInfo(healthsToShow.length);
}

// 渲染表格
function renderHealthTable(healths) {
    const tbody = document.getElementById('healthTbody');
    if (!tbody) {
        console.error('错误：找不到健康档案表格体元素');
        return;
    }

    tbody.innerHTML = '';

    if (!healths || healths.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; color: #999;">暂无健康档案记录</td></tr>';
        return;
    }

    healths.forEach(health => {
        const row = document.createElement('tr');
        row.className = 'health-row';

        const truncateText = (text, maxLength = 20) => {
            if (!text) return '<span style="color: #999; font-style: italic;">无</span>';
            if (text.length <= maxLength) return text;
            return `<span title="${text.replace(/"/g, '&quot;')}">${text.substring(0, maxLength)}...</span>`;
        };

        row.innerHTML = `
            <td>${health.record_id || ''}</td>
            <td>${health.user_id || ''}</td>
            <td>${health.name || '未知'}</td>
            <td>${health.birth_date || '未知'}</td>
            <td>${health.blood_type || '未知'}</td>
            <td>${truncateText(health.chronic_disease)}</td>
            <td>${truncateText(health.allergy_history)}</td>
            <td>${truncateText(health.genetic_risk)}</td>
            <td>
                <div class="health-action-buttons">
                    <button class="view-health-btn" onclick="showHealthDetail(${health.record_id})" title="查看详情">详情</button>
                    <button class="edit-health-btn" onclick="openEditHealthModal(${health.record_id})" title="编辑">编辑</button>
                    <button class="delete-health-btn" onclick="showDeleteHealthConfirm(${health.record_id}, '${(health.name || '未知').replace(/'/g, "\\'")}')" title="删除">删除</button>
                </div>
            </td>
        `;

        tbody.appendChild(row);
    });
}

// 更新分页信息
function updateHealthPaginationInfo(totalRecords) {
    const totalPages = Math.max(1, Math.ceil(totalRecords / healthPageSize));
    const startRecord = totalRecords === 0 ? 0 : (currentHealthPage - 1) * healthPageSize + 1;
    const endRecord = Math.min(currentHealthPage * healthPageSize, totalRecords);

    // 更新分页信息显示
    const startRecordEl = document.getElementById('healthStartRecord');
    const endRecordEl = document.getElementById('healthEndRecord');
    const totalRecordsEl = document.getElementById('healthTotalRecords');

    if (startRecordEl) startRecordEl.textContent = startRecord;
    if (endRecordEl) endRecordEl.textContent = endRecord;
    if (totalRecordsEl) totalRecordsEl.textContent = totalRecords;

    // 更新按钮状态
    const firstPageBtn = document.getElementById('healthFirstPage');
    const prevPageBtn = document.getElementById('healthPrevPage');
    const nextPageBtn = document.getElementById('healthNextPage');
    const lastPageBtn = document.getElementById('healthLastPage');

    if (firstPageBtn) firstPageBtn.disabled = currentHealthPage === 1;
    if (prevPageBtn) prevPageBtn.disabled = currentHealthPage === 1;
    if (nextPageBtn) nextPageBtn.disabled = currentHealthPage === totalPages;
    if (lastPageBtn) lastPageBtn.disabled = currentHealthPage === totalPages;

    // 生成页码按钮
    generateHealthPageNumbers(totalPages);
}

// 生成页码按钮
function generateHealthPageNumbers(totalPages) {
    const pageNumbersContainer = document.getElementById('healthPageNumbers');
    if (!pageNumbersContainer) return;

    pageNumbersContainer.innerHTML = '';

    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentHealthPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    // 调整起始页码
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // 添加页码按钮
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `health-page-number ${i === currentHealthPage ? 'active' : ''}`;
        pageBtn.textContent = i;
        pageBtn.addEventListener('click', () => goToHealthPage(i));
        pageNumbersContainer.appendChild(pageBtn);
    }
}

// 跳转到指定页码
function goToHealthPage(page) {
    const totalPages = getHealthTotalPages();
    if (page < 1 || page > totalPages || page === currentHealthPage) {
        return;
    }

    currentHealthPage = page;
    renderCurrentHealthPage();
}

// 计算总页数
function getHealthTotalPages() {
    let healthsToShow = allHealths;
    if (currentHealthKeyword) {
        healthsToShow = allHealths.filter(health =>
            health.name && health.name.toLowerCase().includes(currentHealthKeyword.toLowerCase()) ||
            health.record_id && health.record_id.toString().includes(currentHealthKeyword) ||
            health.user_id && health.user_id.toString().includes(currentHealthKeyword)
        );
    }
    return Math.max(1, Math.ceil(healthsToShow.length / healthPageSize));
}

// 搜索健康档案
function searchHealth() {
    const keyword = document.getElementById('healthKey').value.trim();

    if (!keyword) {
        alert('请输入姓名、用户ID或记录ID进行搜索');
        return;
    }

    const searchBtn = document.getElementById('searchHealthBtn');
    const originalText = searchBtn.textContent;
    searchBtn.textContent = '搜索中...';
    searchBtn.disabled = true;

    fetch(`http://localhost:8080/api/health/search?keyword=${encodeURIComponent(keyword)}`)
        .then(response => {
            if (!response.ok) throw new Error('网络响应错误: ' + response.status);
            return response.json();
        })
        .then(data => {
            console.log('搜索响应:', data);
            if (data.success) {
                allHealths = data.data || [];
                currentHealthKeyword = keyword;
                currentHealthPage = 1;
                renderCurrentHealthPage();
                if (data.data.length === 0) {
                    alert('未找到匹配的健康档案记录');
                }
            } else {
                throw new Error(data.message || '搜索失败');
            }
        })
        .catch(error => {
            console.error('搜索错误:', error);
            alert('搜索失败: ' + error.message);
        })
        .finally(() => {
            searchBtn.textContent = originalText;
            searchBtn.disabled = false;
        });
}

// 显示全部健康档案
function loadAllHealths() {
    console.log('显示全部健康档案');
    document.getElementById('healthKey').value = '';
    currentHealthKeyword = '';
    currentHealthPage = 1;
    loadHealthList();
}

// 添加健康档案相关函数
function openAddHealthModal() {
    const modal = document.getElementById('addHealthModal');
    const form = document.getElementById('addHealthForm');
    if (modal && form) {
        form.reset();
        modal.style.display = 'flex';
        setTimeout(() => {
            const nameInput = document.getElementById('healthName');
            if (nameInput) nameInput.focus();
        }, 100);
    }
}

function closeAddHealthModal() {
    const modal = document.getElementById('addHealthModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function submitHealthForm() {
    const formData = {
        name: document.getElementById('healthName').value.trim(),
        user_id: parseInt(document.getElementById('healthUserId').value),
        birth_date: document.getElementById('healthBirthDate').value,
        blood_type: document.getElementById('healthBloodType').value,
        chronic_disease: document.getElementById('healthChronicDisease').value.trim(),
        allergy_history: document.getElementById('healthAllergyHistory').value.trim(),
        genetic_risk: document.getElementById('healthGeneticRisk').value.trim()
    };

    if (!formData.name) {
        alert('请输入姓名');
        document.getElementById('healthName').focus();
        return;
    }

    if (formData.user_id <= 0) {
        alert('请输入有效的用户ID');
        document.getElementById('healthUserId').focus();
        return;
    }

    const submitBtn = document.querySelector('#addHealthModal .btn-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '提交中...';
    submitBtn.disabled = true;

    fetch('http://localhost:8080/api/health/add', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(formData)
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('✅ 健康档案添加成功！');
                closeAddHealthModal();
                loadHealthList();
            } else {
                throw new Error(data.message || '添加失败');
            }
        })
        .catch(error => {
            console.error('添加失败:', error);
            alert('添加失败: ' + error.message);
        })
        .finally(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        });
}

// 编辑健康档案相关函数
function openEditHealthModal(recordId) {
    console.log('打开编辑健康档案模态框，ID:', recordId);

    fetch(`http://localhost:8080/api/health/detail/${recordId}`)
        .then(response => {
            if (!response.ok) throw new Error('网络响应错误: ' + response.status);
            return response.json();
        })
        .then(data => {
            if (data.success && data.data) {
                fillEditHealthForm(data.data);
                document.getElementById('editHealthModal').style.display = 'flex';
            } else {
                throw new Error(data.message || '获取健康档案详情失败');
            }
        })
        .catch(error => {
            console.error('获取健康档案详情错误:', error);
            alert('获取健康档案详情失败: ' + error.message);
        });
}

function fillEditHealthForm(health) {
    document.getElementById('editHealthId').value = health.record_id;
    document.getElementById('editHealthName').value = health.name || '';
    document.getElementById('editHealthUserId').value = health.user_id || '';
    document.getElementById('editHealthBirthDate').value = health.birth_date || '';
    document.getElementById('editHealthBloodType').value = health.blood_type || '';
    document.getElementById('editHealthChronicDisease').value = health.chronic_disease || '';
    document.getElementById('editHealthAllergyHistory').value = health.allergy_history || '';
    document.getElementById('editHealthGeneticRisk').value = health.genetic_risk || '';
}

function closeEditHealthModal() {
    document.getElementById('editHealthModal').style.display = 'none';
}

function submitEditHealthForm() {
    const formData = {
        record_id: parseInt(document.getElementById('editHealthId').value),
        name: document.getElementById('editHealthName').value.trim(),
        user_id: parseInt(document.getElementById('editHealthUserId').value),
        birth_date: document.getElementById('editHealthBirthDate').value,
        blood_type: document.getElementById('editHealthBloodType').value,
        chronic_disease: document.getElementById('editHealthChronicDisease').value.trim(),
        allergy_history: document.getElementById('editHealthAllergyHistory').value.trim(),
        genetic_risk: document.getElementById('editHealthGeneticRisk').value.trim()
    };

    if (!formData.name) {
        alert('请输入姓名');
        document.getElementById('editHealthName').focus();
        return;
    }

    if (formData.user_id <= 0) {
        alert('请输入有效的用户ID');
        document.getElementById('editHealthUserId').focus();
        return;
    }

    const submitBtn = document.querySelector('#editHealthModal .btn-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '保存中...';
    submitBtn.disabled = true;

    fetch('http://localhost:8080/api/health/update', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(formData)
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('✅ 健康档案更新成功！');
                closeEditHealthModal();
                loadHealthList();
            } else {
                throw new Error(data.message || '更新失败');
            }
        })
        .catch(error => {
            console.error('更新失败:', error);
            alert('更新失败: ' + error.message);
        })
        .finally(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        });
}

// 查看健康档案详情
function showHealthDetail(recordId) {
    console.log('查看健康档案详情，ID:', recordId);

    fetch(`http://localhost:8080/api/health/detail/${recordId}`)
        .then(response => {
            if (!response.ok) throw new Error('网络响应错误: ' + response.status);
            return response.json();
        })
        .then(data => {
            if (data.success && data.data) {
                fillHealthDetailModal(data.data);
                document.getElementById('healthDetailModal').style.display = 'flex';
            } else {
                throw new Error(data.message || '获取健康档案详情失败');
            }
        })
        .catch(error => {
            console.error('获取健康档案详情错误:', error);
            alert('获取健康档案详情失败: ' + error.message);
        });
}

function fillHealthDetailModal(health) {
    document.getElementById('detailRecordId').textContent = health.record_id || '未知';
    document.getElementById('detailUserId').textContent = health.user_id || '未知';
    document.getElementById('detailName').textContent = health.name || '未知';
    document.getElementById('detailBirthDate').textContent = health.birth_date || '未知';
    document.getElementById('detailBloodType').textContent = health.blood_type || '未知';
    document.getElementById('detailChronicDisease').textContent = health.chronic_disease || '无';
    document.getElementById('detailAllergyHistory').textContent = health.allergy_history || '无';
    document.getElementById('detailGeneticRisk').textContent = health.genetic_risk || '无';
}

function closeHealthDetailModal() {
    document.getElementById('healthDetailModal').style.display = 'none';
}

// 删除健康档案相关函数
function showDeleteHealthConfirm(recordId, healthName) {
    const modal = document.getElementById('deleteHealthConfirmModal');
    const healthNameSpan = document.getElementById('deleteHealthName');
    const confirmBtn = document.getElementById('confirmDeleteHealthBtn');

    if (modal && healthNameSpan) {
        healthNameSpan.textContent = healthName;
        modal.style.display = 'flex';

        confirmBtn.onclick = function() {
            deleteHealth(recordId);
        };
    }
}

function closeDeleteHealthConfirm() {
    const modal = document.getElementById('deleteHealthConfirmModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function deleteHealth(recordId) {
    console.log('删除健康档案，ID:', recordId);

    const confirmBtn = document.getElementById('confirmDeleteHealthBtn');
    const originalText = confirmBtn.textContent;
    confirmBtn.textContent = '删除中...';
    confirmBtn.disabled = true;

    fetch(`http://localhost:8080/api/health/delete/${recordId}`, {
        method: 'DELETE',
        headers: {'Content-Type': 'application/json'}
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                closeDeleteHealthConfirm();
                alert('✅ 健康档案删除成功！');
                loadHealthList();
            } else {
                throw new Error(data.message || '删除失败');
            }
        })
        .catch(error => {
            console.error('删除失败:', error);
            alert('删除失败: ' + error.message);
        })
        .finally(() => {
            confirmBtn.textContent = originalText;
            confirmBtn.disabled = false;
        });
}

// 点击模态框外部关闭
window.addEventListener('click', function(event) {
    const modals = ['addHealthModal', 'editHealthModal', 'healthDetailModal', 'deleteHealthConfirmModal'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (event.target === modal) {
            if (modalId === 'addHealthModal') closeAddHealthModal();
            if (modalId === 'editHealthModal') closeEditHealthModal();
            if (modalId === 'healthDetailModal') closeHealthDetailModal();
            if (modalId === 'deleteHealthConfirmModal') closeDeleteHealthConfirm();
        }
    });
});

// 绑定回车键提交表单
document.addEventListener('DOMContentLoaded', function() {
    const forms = ['addHealthForm', 'editHealthForm'];
    forms.forEach(formId => {
        const form = document.getElementById(formId);
        if (form) {
            form.addEventListener('keypress', function(e) {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (formId === 'addHealthForm') submitHealthForm();
                    if (formId === 'editHealthForm') submitEditHealthForm();
                }
            });
        }
    });
});
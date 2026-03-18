// 药品库页面的JavaScript功能
let medicineInitialized = false;
let allMedicines = [];
let currentMedicinePage = 1;
let medicinePageSize = 10;
let currentSearchKeyword = '';

// 初始化药品库页面
function initializeMedicinePage() {
    if (medicineInitialized) {
        console.log('药品库页面已初始化，刷新数据');
        loadMedicineList();
        return;
    }

    console.log('初始化药品库页面...');

    // 绑定药品库页面的事件
    bindMedicineEvents();

    // 初始化分页
    initializeMedicinePagination();

    // 加载药品列表数据
    loadMedicineList();

    medicineInitialized = true;
}

// 绑定药品库页面的事件
function bindMedicineEvents() {
    // 绑定按钮事件
    const addBtn = document.getElementById('addMedicineBtn');
    const searchBtn = document.getElementById('searchMedicineBtn');
    const showAllBtn = document.getElementById('showAllMedicineBtn');

    if (addBtn) {
        addBtn.addEventListener('click', openAddMedicineModal);
        console.log('添加药品按钮事件绑定成功');
    }

    if (searchBtn) {
        searchBtn.addEventListener('click', searchMedicine);
        console.log('搜索按钮事件绑定成功');
    }

    if (showAllBtn) {
        showAllBtn.addEventListener('click', loadAllMedicines);
        console.log('显示全部按钮事件绑定成功');
    }

    // 绑定输入框回车事件
    const searchInput = document.getElementById('medicineKey');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchMedicine();
            }
        });
        console.log('药品搜索输入框回车事件绑定成功');
    }
}

// 初始化药品分页功能
function initializeMedicinePagination() {
    // 绑定分页按钮事件
    document.getElementById('medicine-first-page').addEventListener('click', () => goToMedicinePage(1));
    document.getElementById('medicine-prev-page').addEventListener('click', () => goToMedicinePage(currentMedicinePage - 1));
    document.getElementById('medicine-next-page').addEventListener('click', () => goToMedicinePage(currentMedicinePage + 1));
    document.getElementById('medicine-last-page').addEventListener('click', () => goToMedicinePage(getMedicineTotalPages()));

    // 绑定每页显示数量变化事件
    const pageSizeSelect = document.getElementById('medicinePageSize');
    if (pageSizeSelect) {
        pageSizeSelect.addEventListener('change', function() {
            medicinePageSize = parseInt(this.value);
            currentMedicinePage = 1; // 重置到第一页
            renderCurrentMedicinePage();
        });
    } else {
        console.error('找不到每页显示数量选择器');
    }
}

// 加载所有药品列表
function loadMedicineList() {
    console.log('开始加载药品列表...');

    fetch('http://localhost:8080/api/medicine/list')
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
                    allMedicines = data.data;
                    currentSearchKeyword = ''; // 清空搜索关键词
                    renderCurrentMedicinePage();
                    console.log('成功加载 ' + data.data.length + ' 条药品记录');
                } else {
                    console.log('没有找到药品记录');
                    allMedicines = [];
                    renderMedicineTable([]);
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

// 渲染当前页药品数据
function renderCurrentMedicinePage() {
    let medicinesToShow = allMedicines;

    // 应用搜索筛选
    if (currentSearchKeyword) {
        medicinesToShow = allMedicines.filter(medicine =>
            medicine.generic_name && medicine.generic_name.toLowerCase().includes(currentSearchKeyword.toLowerCase())
        );
    }

    const startIndex = (currentMedicinePage - 1) * medicinePageSize;
    const endIndex = startIndex + medicinePageSize;
    const currentPageData = medicinesToShow.slice(startIndex, endIndex);

    renderMedicineTable(currentPageData);
    updateMedicinePaginationInfo(medicinesToShow.length);
}

// 渲染药品表格
function renderMedicineTable(medicines) {
    const tbody = document.getElementById('medicine-table-body');

    if (!tbody) {
        console.error('错误：找不到药品表格体元素');
        return;
    }

    tbody.innerHTML = '';

    if (!medicines || medicines.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #999;">暂无药品记录</td></tr>';
        return;
    }

    medicines.forEach((medicine, index) => {
        const row = document.createElement('tr');
        row.className = 'medicine-row';

        // 处理文本内容显示
        const truncateText = (text, maxLength = 30) => {
            if (!text) return '<span style="color: #999; font-style: italic;">无</span>';
            if (text.length <= maxLength) return text;
            return `<span title="${text.replace(/"/g, '&quot;')}">${text.substring(0, maxLength)}...</span>`;
        };

        row.innerHTML = `
            <td>${medicine.medicine_id || ''}</td>
            <td>${medicine.generic_name || '未知名称'}</td>
            <td>${truncateText(medicine.indication)}</td> <!-- 修正：indication -->
            <td>${truncateText(medicine.contraindication)}</td> <!-- 修正：contraindication -->
            <td>${truncateText(medicine.dosage)}</td> <!-- 修正：dosage -->
            <td>${truncateText(medicine.interaction)}</td> <!-- 修正：interaction -->
            <td>
                <div class="action-buttons">
                    <button class="view-btn" onclick="showMedicineDetail(${medicine.medicine_id})" title="查看详情">详情</button>
                    <button class="edit-btn" onclick="openEditMedicineModal(${medicine.medicine_id})" title="编辑">编辑</button>
                    <button class="delete-btn" onclick="showDeleteMedicineConfirm(${medicine.medicine_id}, '${(medicine.generic_name || '未知药品').replace(/'/g, "\\'")}')" title="删除">删除</button>
                </div>
            </td>
        `;

        tbody.appendChild(row);
    });

    console.log('药品表格渲染完成，共显示' + medicines.length + '条记录');
}

// 更新药品分页信息
function updateMedicinePaginationInfo(totalRecords) {
    const totalPages = Math.max(1, Math.ceil(totalRecords / medicinePageSize));
    const startRecord = totalRecords === 0 ? 0 : (currentMedicinePage - 1) * medicinePageSize + 1;
    const endRecord = Math.min(currentMedicinePage * medicinePageSize, totalRecords);

    // 更新分页信息显示
    document.getElementById('medicine-start-record').textContent = startRecord;
    document.getElementById('medicine-end-record').textContent = endRecord;
    document.getElementById('medicine-total-records').textContent = totalRecords;

    // 更新按钮状态
    document.getElementById('medicine-first-page').disabled = currentMedicinePage === 1;
    document.getElementById('medicine-prev-page').disabled = currentMedicinePage === 1;
    document.getElementById('medicine-next-page').disabled = currentMedicinePage === totalPages;
    document.getElementById('medicine-last-page').disabled = currentMedicinePage === totalPages;

    // 生成页码按钮
    generateMedicinePageNumbers(totalPages);
}

// 生成页码按钮
function generateMedicinePageNumbers(totalPages) {
    const pageNumbersContainer = document.getElementById('medicine-page-numbers');
    if (!pageNumbersContainer) return;

    pageNumbersContainer.innerHTML = '';

    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentMedicinePage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    // 调整起始页码
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // 添加页码按钮
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `page-number ${i === currentMedicinePage ? 'active' : ''}`;
        pageBtn.textContent = i;
        pageBtn.addEventListener('click', () => goToMedicinePage(i));
        pageNumbersContainer.appendChild(pageBtn);
    }
}

// 跳转到指定页码
function goToMedicinePage(page) {
    const totalPages = getMedicineTotalPages();
    if (page < 1 || page > totalPages || page === currentMedicinePage) {
        return;
    }

    currentMedicinePage = page;
    renderCurrentMedicinePage();
}

// 计算总页数
function getMedicineTotalPages() {
    let medicinesToShow = allMedicines;
    if (currentSearchKeyword) {
        medicinesToShow = allMedicines.filter(medicine =>
            medicine.generic_name && medicine.generic_name.toLowerCase().includes(currentSearchKeyword.toLowerCase())
        );
    }
    return Math.max(1, Math.ceil(medicinesToShow.length / medicinePageSize));
}

// 搜索药品
function searchMedicine() {
    console.log('执行搜索函数...');

    const keyword = document.getElementById('medicineKey').value.trim();
    console.log('搜索关键词:', keyword);

    if (!keyword) {
        alert('请输入药品名称进行搜索');
        return;
    }

    // 显示加载状态
    const searchBtn = document.getElementById('searchMedicineBtn');
    const originalText = searchBtn.textContent;
    searchBtn.textContent = '搜索中...';
    searchBtn.disabled = true;

    // 打印请求URL
    const url = `http://localhost:8080/api/medicine/search?name=${encodeURIComponent(keyword)}`;
    console.log('请求URL:', url);

    fetch(url)
        .then(response => {
            console.log('响应状态:', response.status);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('搜索响应数据:', data);

            if (data.success) {
                if (data.data && data.data.length > 0) {
                    allMedicines = data.data;
                    currentSearchKeyword = keyword;
                    currentMedicinePage = 1;
                    renderCurrentMedicinePage();
                } else {
                    alert('未找到匹配的药品记录');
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

// 显示全部药品
function loadAllMedicines() {
    console.log('显示全部药品');

    // 清空搜索关键词
    document.getElementById('medicineKey').value = '';
    currentSearchKeyword = '';
    currentMedicinePage = 1;

    // 重新从服务器加载所有数据
    loadMedicineList();
}

// 打开添加药品模态框
function openAddMedicineModal() {
    console.log('打开添加药品模态框');
    const modal = document.getElementById('addMedicineModal');
    const form = document.getElementById('addMedicineForm');

    if (modal && form) {
        form.reset();
        modal.style.display = 'flex';
        // 自动聚焦到通用名称输入框
        setTimeout(() => {
            document.getElementById('medicineGenericName').focus();
        }, 100);
    } else {
        console.error('找不到添加药品模态框或表单元素');
    }
}

// 关闭添加药品模态框
function closeAddMedicineModal() {
    console.log('关闭添加药品模态框');
    const modal = document.getElementById('addMedicineModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// 提交添加药品表单
function submitMedicineForm() {
    console.log('提交添加药品表单');

    const form = document.getElementById('addMedicineForm');
    if (!form) {
        alert('表单不存在');
        return;
    }

    // 表单验证
    const genericName = document.getElementById('medicineGenericName').value.trim();

    if (!genericName) {
        alert('请输入药品通用名称');
        document.getElementById('medicineGenericName').focus();
        return;
    }

    // 收集表单数据 - 使用正确的字段名
    const formData = {
        generic_name: genericName,
        indication: document.getElementById('medicineIndications').value.trim() || "", // 修正：indication
        contraindication: document.getElementById('medicineContraindications').value.trim() || "", // 修正：contraindication
        dosage: document.getElementById('medicineUsageDosage').value.trim() || "", // 修正：dosage
        interaction: document.getElementById('medicineDrugInteractions').value.trim() || "" // 修正：interaction
    };

    console.log('提交的药品数据:', formData);

    // 禁用提交按钮防止重复提交
    const submitBtn = document.querySelector('#addMedicineModal .btn-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '提交中...';
    submitBtn.disabled = true;

    // 发送POST请求
    fetch('http://localhost:8080/api/medicine/add', {
        method: 'POST',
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
            console.log('添加药品响应:', data);

            if (data.success) {
                alert('✅ 药品添加成功！');
                closeAddMedicineModal();
                loadMedicineList(); // 刷新列表
            } else {
                throw new Error(data.message || '添加失败');
            }
        })
        .catch(error => {
            console.error('❌ 添加药品失败:', error);
            alert('添加失败: ' + error.message);
        })
        .finally(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        });
}

// 打开编辑药品模态框
function openEditMedicineModal(medicineId) {
    console.log('打开编辑药品模态框，ID:', medicineId);

    // 先获取该药品的详细信息
    fetch(`http://localhost:8080/api/medicine/detail/${medicineId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('网络响应错误: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            if (data.success && data.data) {
                const medicine = data.data;
                fillEditMedicineForm(medicine);
                document.getElementById('editMedicineModal').style.display = 'flex';
            } else {
                throw new Error(data.message || '获取药品详情失败');
            }
        })
        .catch(error => {
            console.error('获取药品详情错误:', error);
            alert('获取药品详情失败: ' + error.message);
        });
}

// 填充编辑表单 - 使用正确的字段名
function fillEditMedicineForm(medicine) {
    document.getElementById('editMedicineId').value = medicine.medicine_id;
    document.getElementById('editMedicineGenericName').value = medicine.generic_name || '';
    document.getElementById('editMedicineIndications').value = medicine.indication || ''; // 修正：indication
    document.getElementById('editMedicineContraindications').value = medicine.contraindication || ''; // 修正：contraindication
    document.getElementById('editMedicineUsageDosage').value = medicine.dosage || ''; // 修正：dosage
    document.getElementById('editMedicineDrugInteractions').value = medicine.interaction || ''; // 修正：interaction
}

// 关闭编辑药品模态框
function closeEditMedicineModal() {
    document.getElementById('editMedicineModal').style.display = 'none';
}

// 提交编辑药品表单 - 使用正确的字段名
function submitEditMedicineForm() {
    console.log('提交编辑药品表单');

    const medicineId = document.getElementById('editMedicineId').value;
    const genericName = document.getElementById('editMedicineGenericName').value.trim();

    if (!genericName) {
        alert('请输入药品通用名称');
        document.getElementById('editMedicineGenericName').focus();
        return;
    }

    const formData = {
        medicine_id: parseInt(medicineId),
        generic_name: genericName,
        indication: document.getElementById('editMedicineIndications').value.trim(), // 修正：indication
        contraindication: document.getElementById('editMedicineContraindications').value.trim(), // 修正：contraindication
        dosage: document.getElementById('editMedicineUsageDosage').value.trim(), // 修正：dosage
        interaction: document.getElementById('editMedicineDrugInteractions').value.trim() // 修正：interaction
    };

    console.log('提交的编辑数据:', formData);

    const submitBtn = document.querySelector('#editMedicineModal .btn-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '保存中...';
    submitBtn.disabled = true;

    fetch('http://localhost:8080/api/medicine/update', {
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
                alert('✅ 药品信息更新成功！');
                closeEditMedicineModal();
                loadMedicineList(); // 刷新列表
            } else {
                throw new Error(data.message || '更新失败');
            }
        })
        .catch(error => {
            console.error('❌ 编辑失败:', error);
            alert('更新失败: ' + error.message);
        })
        .finally(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        });
}

// 显示药品详情
function showMedicineDetail(medicineId) {
    console.log('显示药品详情，ID:', medicineId);

    fetch(`http://localhost:8080/api/medicine/detail/${medicineId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('网络响应错误: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            if (data.success && data.data) {
                const medicine = data.data;
                fillMedicineDetailModal(medicine);
                document.getElementById('medicineDetailModal').style.display = 'flex';
            } else {
                throw new Error(data.message || '获取药品详情失败');
            }
        })
        .catch(error => {
            console.error('获取药品详情错误:', error);
            alert('获取药品详情失败: ' + error.message);
        });
}

// 填充药品详情模态框 - 使用正确的字段名
function fillMedicineDetailModal(medicine) {
    document.getElementById('detailMedicineId').textContent = medicine.medicine_id || '未知';
    document.getElementById('detailGenericName').textContent = medicine.generic_name || '未知';
    document.getElementById('detailIndications').textContent = medicine.indication || '无'; // 修正：indication
    document.getElementById('detailContraindications').textContent = medicine.contraindication || '无'; // 修正：contraindication
    document.getElementById('detailUsageDosage').textContent = medicine.dosage || '无'; // 修正：dosage
    document.getElementById('detailDrugInteractions').textContent = medicine.interaction || '无'; // 修正：interaction
}

// 关闭药品详情模态框
function closeMedicineDetailModal() {
    document.getElementById('medicineDetailModal').style.display = 'none';
}

// 显示删除确认对话框
function showDeleteMedicineConfirm(medicineId, medicineName) {
    const modal = document.getElementById('deleteMedicineConfirmModal');
    const medicineNameSpan = document.getElementById('deleteMedicineName');
    const confirmBtn = document.getElementById('confirmDeleteMedicineBtn');

    if (modal && medicineNameSpan) {
        medicineNameSpan.textContent = medicineName;
        modal.style.display = 'flex';

        // 更新确认按钮的点击事件
        confirmBtn.onclick = function() {
            deleteMedicine(medicineId);
        };
    }
}

// 关闭删除确认对话框
function closeDeleteMedicineConfirm() {
    const modal = document.getElementById('deleteMedicineConfirmModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// 删除药品
function deleteMedicine(medicineId) {
    console.log('开始删除药品，ID:', medicineId);

    const confirmBtn = document.getElementById('confirmDeleteMedicineBtn');
    const originalText = confirmBtn.textContent;
    confirmBtn.textContent = '删除中...';
    confirmBtn.disabled = true;

    fetch(`http://localhost:8080/api/medicine/delete/${medicineId}`, {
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
                closeDeleteMedicineConfirm();
                alert('✅ 药品删除成功！');
                loadMedicineList(); // 刷新列表
            } else {
                throw new Error(data.message || '删除失败');
            }
        })
        .catch(error => {
            console.error('❌ 删除失败:', error);
            alert('删除失败: ' + error.message);
        })
        .finally(() => {
            confirmBtn.textContent = originalText;
            confirmBtn.disabled = false;
        });
}

// 格式化日期时间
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

// 点击模态框外部关闭
window.addEventListener('click', function(event) {
    const modals = ['addMedicineModal', 'editMedicineModal', 'medicineDetailModal', 'deleteMedicineConfirmModal'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (event.target === modal) {
            if (modalId === 'addMedicineModal') closeAddMedicineModal();
            if (modalId === 'editMedicineModal') closeEditMedicineModal();
            if (modalId === 'medicineDetailModal') closeMedicineDetailModal();
            if (modalId === 'deleteMedicineConfirmModal') closeDeleteMedicineConfirm();
        }
    });
});

// 绑定回车键提交表单
document.addEventListener('DOMContentLoaded', function() {
    const forms = ['addMedicineForm', 'editMedicineForm'];
    forms.forEach(formId => {
        const form = document.getElementById(formId);
        if (form) {
            form.addEventListener('keypress', function(e) {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (formId === 'addMedicineForm') submitMedicineForm();
                    if (formId === 'editMedicineForm') submitEditMedicineForm();
                }
            });
        }
    });
});
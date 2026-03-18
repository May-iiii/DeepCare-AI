// 处方记录管理模块
let currentPrescriptionPage = 1;
let prescriptionPageSize = 10;
let totalPrescriptionRecords = 0;
let allPrescriptions = [];

// 初始化处方记录页面
function initializePrescriptionPage() {
    console.log('初始化处方记录页面...');
    bindPrescriptionEvents();
    loadPrescriptionData();
}

// 绑定事件
function bindPrescriptionEvents() {
    // 搜索按钮
    const searchBtn = document.getElementById('searchPrescriptionBtn');
    if (searchBtn) {
        searchBtn.addEventListener('click', searchPrescriptions);
    }

    // 添加按钮
    const addBtn = document.getElementById('addPrescriptionBtn');
    if (addBtn) {
        addBtn.addEventListener('click', openAddPrescriptionModal);
    }

    // 显示全部按钮
    const showAllBtn = document.getElementById('showAllPrescriptionBtn');
    if (showAllBtn) {
        showAllBtn.addEventListener('click', loadPrescriptionData);
    }

    // 搜索输入框回车事件
    const searchInput = document.getElementById('prescriptionKey');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchPrescriptions();
            }
        });
    }

    // 分页控件事件
    bindPrescriptionPaginationEvents();

    // 页面大小改变事件
    const pageSizeSelect = document.getElementById('prescriptionPageSize');
    if (pageSizeSelect) {
        pageSizeSelect.addEventListener('change', function() {
            prescriptionPageSize = parseInt(this.value);
            currentPrescriptionPage = 1;
            loadPrescriptionData();
        });
    }
}

// 绑定分页事件
function bindPrescriptionPaginationEvents() {
    const firstPageBtn = document.getElementById('prescriptionFirstPage');
    const prevPageBtn = document.getElementById('prescriptionPrevPage');
    const nextPageBtn = document.getElementById('prescriptionNextPage');
    const lastPageBtn = document.getElementById('prescriptionLastPage');

    if (firstPageBtn) firstPageBtn.addEventListener('click', () => goToPrescriptionPage(1));
    if (prevPageBtn) prevPageBtn.addEventListener('click', () => goToPrescriptionPage(currentPrescriptionPage - 1));
    if (nextPageBtn) nextPageBtn.addEventListener('click', () => goToPrescriptionPage(currentPrescriptionPage + 1));
    if (lastPageBtn) lastPageBtn.addEventListener('click', () => goToPrescriptionPage(getTotalPrescriptionPages()));
}

// 加载处方数据
function loadPrescriptionData() {
    console.log('加载处方数据...');
    showPrescriptionLoading();

    fetch('http://localhost:8080/api/prescription/all')
        .then(response => {
            if (!response.ok) {
                throw new Error('网络响应错误: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                allPrescriptions = data.data || [];
                totalPrescriptionRecords = allPrescriptions.length;
                renderPrescriptionTable();
                updatePrescriptionPagination();
            } else {
                throw new Error(data.message || '获取数据失败');
            }
        })
        .catch(error => {
            console.error('加载处方数据失败:', error);
            showPrescriptionError('加载失败: ' + error.message);
        });
}

// 搜索处方记录
function searchPrescriptions() {
    const keyword = document.getElementById('prescriptionKey').value.trim();

    if (!keyword) {
        loadPrescriptionData();
        return;
    }

    showPrescriptionLoading();

    fetch(`http://localhost:8080/api/prescription/search?keyword=${encodeURIComponent(keyword)}&page=1&size=100`)
        .then(response => {
            if (!response.ok) {
                throw new Error('搜索请求失败: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                allPrescriptions = data.data.list || [];
                totalPrescriptionRecords = data.data.total || 0;
                currentPrescriptionPage = 1;
                renderPrescriptionTable();
                updatePrescriptionPagination();
            } else {
                throw new Error(data.message || '搜索失败');
            }
        })
        .catch(error => {
            console.error('搜索处方记录失败:', error);
            showPrescriptionError('搜索失败: ' + error.message);
        });
}

// 渲染处方表格
function renderPrescriptionTable() {
    const tbody = document.getElementById('prescriptionTbody');
    if (!tbody) return;

    const startIndex = (currentPrescriptionPage - 1) * prescriptionPageSize;
    const endIndex = startIndex + prescriptionPageSize;
    const currentPageData = allPrescriptions.slice(startIndex, endIndex);

    if (currentPageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px; color: #999;">暂无处方记录</td></tr>';
        return;
    }

    tbody.innerHTML = '';

    currentPageData.forEach(prescription => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${prescription.prescriptionId || '-'}</td>
            <td>${prescription.consultationId || '-'}</td>
            <td>${prescription.name || '未知'}</td>
            <td>${prescription.medicineId || '-'}</td>
            <td title="${prescription.dosage || ''}">${truncateText(prescription.dosage, 20)}</td>
            <td>${prescription.daySupply || '-'}天</td>
            <td title="${prescription.notes || ''}">${truncateText(prescription.notes, 30)}</td>
            <td>${formatDateTime(prescription.creationTime)}</td>
            <td>
                <div class="prescription-action-buttons">
                    <button class="view-prescription-btn" onclick="showPrescriptionDetail(${prescription.prescriptionId})" title="查看详情">详情</button>
                    <button class="edit-prescription-btn" onclick="openEditPrescriptionModal(${prescription.prescriptionId})" title="编辑">编辑</button>
                    <button class="delete-prescription-btn" onclick="showDeletePrescriptionConfirm(${prescription.prescriptionId}, '${(prescription.name || '未知').replace(/'/g, "\\'")}')" title="删除">删除</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// 更新分页信息
function updatePrescriptionPagination() {
    const totalPages = getTotalPrescriptionPages();
    const startRecord = totalPrescriptionRecords === 0 ? 0 : (currentPrescriptionPage - 1) * prescriptionPageSize + 1;
    const endRecord = Math.min(currentPrescriptionPage * prescriptionPageSize, totalPrescriptionRecords);

    // 更新分页信息显示
    const startRecordEl = document.getElementById('prescriptionStartRecord');
    const endRecordEl = document.getElementById('prescriptionEndRecord');
    const totalRecordsEl = document.getElementById('prescriptionTotalRecords');

    if (startRecordEl) startRecordEl.textContent = startRecord;
    if (endRecordEl) endRecordEl.textContent = endRecord;
    if (totalRecordsEl) totalRecordsEl.textContent = totalPrescriptionRecords;

    // 更新按钮状态
    const firstPageBtn = document.getElementById('prescriptionFirstPage');
    const prevPageBtn = document.getElementById('prescriptionPrevPage');
    const nextPageBtn = document.getElementById('prescriptionNextPage');
    const lastPageBtn = document.getElementById('prescriptionLastPage');

    if (firstPageBtn) firstPageBtn.disabled = currentPrescriptionPage === 1;
    if (prevPageBtn) prevPageBtn.disabled = currentPrescriptionPage === 1;
    if (nextPageBtn) nextPageBtn.disabled = currentPrescriptionPage === totalPages;
    if (lastPageBtn) lastPageBtn.disabled = currentPrescriptionPage === totalPages;

    // 生成页码按钮
    generatePrescriptionPageNumbers(totalPages);
}

// 生成页码按钮
function generatePrescriptionPageNumbers(totalPages) {
    const pageNumbersContainer = document.getElementById('prescriptionPageNumbers');
    if (!pageNumbersContainer) return;

    pageNumbersContainer.innerHTML = '';

    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPrescriptionPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `prescription-page-number ${i === currentPrescriptionPage ? 'active' : ''}`;
        pageBtn.textContent = i;
        pageBtn.addEventListener('click', () => goToPrescriptionPage(i));
        pageNumbersContainer.appendChild(pageBtn);
    }
}

// 跳转到指定页码
function goToPrescriptionPage(page) {
    const totalPages = getTotalPrescriptionPages();
    if (page < 1 || page > totalPages || page === currentPrescriptionPage) {
        return;
    }

    currentPrescriptionPage = page;
    renderPrescriptionTable();
    updatePrescriptionPagination();
}

// 计算总页数
function getTotalPrescriptionPages() {
    return Math.max(1, Math.ceil(totalPrescriptionRecords / prescriptionPageSize));
}

// 显示加载状态
function showPrescriptionLoading() {
    const tbody = document.getElementById('prescriptionTbody');
    if (tbody) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px; color: #999;"><div class="loading-spinner"></div>数据加载中...</td></tr>';
    }
}

// 显示错误状态
function showPrescriptionError(message) {
    const tbody = document.getElementById('prescriptionTbody');
    if (tbody) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; padding: 40px; color: #ff4d4f;">${message}</td></tr>`;
    }
}

// 工具函数
function truncateText(text, maxLength) {
    if (!text) return '-';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

function formatDateTime(dateTimeStr) {
    if (!dateTimeStr) return '-';
    return dateTimeStr.replace('T', ' ').substring(0, 16);
}

// 模态框函数
function openAddPrescriptionModal() {
    const modal = document.getElementById('addPrescriptionModal');
    if (modal) {
        document.getElementById('addPrescriptionForm').reset();
        modal.style.display = 'flex';
    }
}

function closeAddPrescriptionModal() {
    const modal = document.getElementById('addPrescriptionModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function openEditPrescriptionModal(prescriptionId) {
    fetch(`http://localhost:8080/api/prescription/detail/${prescriptionId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const prescription = data.data;
                document.getElementById('editPrescriptionId').value = prescription.prescriptionId;
                document.getElementById('editPrescriptionConsultationId').value = prescription.consultationId;
                document.getElementById('editPrescriptionName').value = prescription.name;
                document.getElementById('editPrescriptionMedicineId').value = prescription.medicineId;
                document.getElementById('editPrescriptionDosage').value = prescription.dosage;
                document.getElementById('editPrescriptionDaySupply').value = prescription.daySupply;
                document.getElementById('editPrescriptionNotes').value = prescription.notes || '';

                const modal = document.getElementById('editPrescriptionModal');
                if (modal) {
                    modal.style.display = 'flex';
                }
            } else {
                alert('获取处方详情失败: ' + data.message);
            }
        })
        .catch(error => {
            console.error('获取处方详情失败:', error);
            alert('获取处方详情失败');
        });
}

function closeEditPrescriptionModal() {
    const modal = document.getElementById('editPrescriptionModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function showPrescriptionDetail(prescriptionId) {
    fetch(`http://localhost:8080/api/prescription/detail/${prescriptionId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const prescription = data.data;
                document.getElementById('detailPrescriptionId').textContent = prescription.prescriptionId;
                document.getElementById('detailConsultationId').textContent = prescription.consultationId;
                document.getElementById('patientName').textContent = prescription.name;
                document.getElementById('medicineDetailId').textContent = prescription.medicineId;
                document.getElementById('detailDosage').textContent = prescription.dosage || '无';
                document.getElementById('detailDaySupply').textContent = prescription.daySupply + '天';
                document.getElementById('detailNotes').textContent = prescription.notes || '无';
                document.getElementById('detailCreationTime').textContent = formatDateTime(prescription.creationTime);

                const modal = document.getElementById('prescriptionDetailModal');
                if (modal) {
                    modal.style.display = 'flex';
                }
            } else {
                alert('获取处方详情失败: ' + data.message);
            }
        })
        .catch(error => {
            console.error('获取处方详情失败:', error);
            alert('获取处方详情失败');
        });
}

function closePrescriptionDetailModal() {
    const modal = document.getElementById('prescriptionDetailModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function showDeletePrescriptionConfirm(prescriptionId, name) {
    document.getElementById('deletePrescriptionName').textContent = name;
    document.getElementById('deletePrescriptionId').textContent = prescriptionId;

    const confirmBtn = document.getElementById('confirmDeletePrescriptionBtn');
    confirmBtn.onclick = function() {
        deletePrescription(prescriptionId);
    };

    const modal = document.getElementById('deletePrescriptionConfirmModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function closeDeletePrescriptionConfirm() {
    const modal = document.getElementById('deletePrescriptionConfirmModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// 表单提交函数
function submitPrescriptionForm() {
    const formData = new FormData(document.getElementById('addPrescriptionForm'));
    const prescriptionData = {
        consultationId: parseInt(formData.get('consultation_id')),
        name: formData.get('name'),
        medicineId: parseInt(formData.get('medicine_id')),
        dosage: formData.get('dosage'),
        daySupply: parseInt(formData.get('day_supply')),
        notes: formData.get('notes'),
        creationTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
    };

    fetch('http://localhost:8080/api/prescription/add', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(prescriptionData)
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('处方开具成功！');
                closeAddPrescriptionModal();
                loadPrescriptionData();
            } else {
                alert('处方开具失败: ' + data.message);
            }
        })
        .catch(error => {
            console.error('处方开具失败:', error);
            alert('处方开具失败: ' + error.message);
        });
}

function submitEditPrescriptionForm() {
    const formData = new FormData(document.getElementById('editPrescriptionForm'));
    const prescriptionData = {
        prescriptionId: parseInt(formData.get('prescription_id')),
        consultationId: parseInt(formData.get('consultation_id')),
        name: formData.get('name'),
        medicineId: parseInt(formData.get('medicine_id')),
        dosage: formData.get('dosage'),
        daySupply: parseInt(formData.get('day_supply')),
        notes: formData.get('notes')
    };

    fetch('http://localhost:8080/api/prescription/update', {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(prescriptionData)
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('处方更新成功！');
                closeEditPrescriptionModal();
                loadPrescriptionData();
            } else {
                alert('处方更新失败: ' + data.message);
            }
        })
        .catch(error => {
            console.error('处方更新失败:', error);
            alert('处方更新失败: ' + error.message);
        });
}

function deletePrescription(prescriptionId) {
    fetch(`http://localhost:8080/api/prescription/delete/${prescriptionId}`, {
        method: 'DELETE'
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('处方删除成功！');
                closeDeletePrescriptionConfirm();
                loadPrescriptionData();
            } else {
                alert('处方删除失败: ' + data.message);
            }
        })
        .catch(error => {
            console.error('处方删除失败:', error);
            alert('处方删除失败: ' + error.message);
        });
}

function printPrescription() {
    window.print();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initializePrescriptionPage();
});

// 导出函数供全局使用
window.initializePrescriptionPage = initializePrescriptionPage;
window.openAddPrescriptionModal = openAddPrescriptionModal;
window.closeAddPrescriptionModal = closeAddPrescriptionModal;
window.openEditPrescriptionModal = openEditPrescriptionModal;
window.closeEditPrescriptionModal = closeEditPrescriptionModal;
window.showPrescriptionDetail = showPrescriptionDetail;
window.closePrescriptionDetailModal = closePrescriptionDetailModal;
window.showDeletePrescriptionConfirm = showDeletePrescriptionConfirm;
window.closeDeletePrescriptionConfirm = closeDeletePrescriptionConfirm;
window.submitPrescriptionForm = submitPrescriptionForm;
window.submitEditPrescriptionForm = submitEditPrescriptionForm;
window.deletePrescription = deletePrescription;
window.printPrescription = printPrescription;
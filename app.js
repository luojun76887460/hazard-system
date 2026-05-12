// 危化品企业管理系统 - 核心逻辑

// 全局数据
let enterprises = [];
let currentView = 'default';
let views = {};  // 从后端加载
let currentPage = 1;
const pageSize = 10;
let searchKeyword = ''; // 搜索关键字

// 字段定义池
const fieldPool = {
    basic: [
        { id: 'name', name: '企业名称', type: 'text', width: 200, enabled: true },
        { id: 'code', name: '统一社会信用代码', type: 'text', width: 180, enabled: true },
        { id: 'type', name: '企业类型', type: 'select', width: 120, enabled: true },
        { id: 'level', name: '企业等级', type: 'select', width: 100, enabled: true },
        { id: 'region', name: '行政区划', type: 'text', width: 150, enabled: true },
        { id: 'address', name: '详细地址', type: 'text', width: 250, enabled: false },
        { id: 'legalPerson', name: '法定代表人', type: 'text', width: 120, enabled: false },
        { id: 'phone', name: '联系电话', type: 'text', width: 130, enabled: false }
    ],
    hazard: [
        { id: 'hazardLevel', name: '重大危险源等级', type: 'select', width: 140, enabled: true },
        { id: 'hazardType', name: '危化品类型', type: 'text', width: 150, enabled: false },
        { id: 'storageCapacity', name: '储存能力', type: 'number', width: 120, enabled: false },
        { id: 'hazardCount', name: '危化品数量', type: 'number', width: 120, enabled: false }
    ],
    qualification: [
        { id: 'licenseNo', name: '许可证编号', type: 'text', width: 160, enabled: true },
        { id: 'licenseExpire', name: '许可证有效期', type: 'date', width: 140, enabled: true },
        { id: 'licenseStatus', name: '许可证状态', type: 'select', width: 120, enabled: false },
        { id: 'safetyCert', name: '安全证书', type: 'text', width: 140, enabled: false }
    ],
    personnel: [
        { id: 'safetyOfficer', name: '安全负责人', type: 'text', width: 120, enabled: false },
        { id: 'employeeCount', name: '员工数量', type: 'number', width: 100, enabled: false },
        { id: 'certifiedCount', name: '持证人數', type: 'number', width: 100, enabled: false }
    ]
};

// 初始化 - 从后端API加载数据
document.addEventListener('DOMContentLoaded', function() {
    loadViews();  // 先加载视图配置
    // renderFilterBar 会在 loadViews 完成后调用
    // loadData 会在 loadViews 完成后调用
});

// 从后端加载视图配置
function loadViews() {
    fetch('/api/views')
        .then(response => response.json())
        .then(data => {
            views = data;
            // 确保当前视图存在
            if (!views[currentView]) {
                currentView = 'default';
            }
            renderViewList();
            
            // 视图加载完成后，再加载数据和渲染筛选栏
            loadData();
            renderFilterBar();
            updateEnterpriseCount();
        })
        .catch(err => {
            console.error('加载视图失败:', err);
            // 即使视图加载失败，也尝试加载数据
            loadData();
            updateEnterpriseCount();
        });
}

// 从后端API加载数据
function loadData() {
    fetch('/api/enterprises')
        .then(response => {
            if (!response.ok) {
                throw new Error('网络响应不正常');
            }
            return response.json();
        })
        .then(data => {
            enterprises = data;
            renderTable();
            updateEnterpriseCount();
        })
        .catch(err => {
            console.error('加载数据失败:', err);
            alert('加载数据失败，请确保后端服务器已启动！');
        });
}

// 渲染筛选栏 - 根据当前视图的字段动态生成
function renderFilterBar() {
    const filterContent = document.getElementById('filterContent');
    if (!filterContent) return;
    
    filterContent.innerHTML = '';
    
    // 防御性检查：确保 views 和 currentView 存在
    if (!views || !views[currentView] || !views[currentView].fields) {
        console.error('视图配置未加载或格式错误');
        return;
    }
    
    // 根据当前视图的字段动态生成筛选条件
    const currentFields = views[currentView].fields;
    
    currentFields.forEach(fieldId => {
        const field = findFieldById(fieldId);
        if (!field) return;
        
        const filterItem = document.createElement('div');
        filterItem.className = 'filter-item';
        filterItem.dataset.fieldId = fieldId;
        
        let inputHtml = '';
        if (field.type === 'text') {
            inputHtml = `<input type="text" placeholder="输入${field.name}" oninput="applyFilters()" data-field="${fieldId}">`;
        } else if (field.type === 'select') {
            // 获取该字段的所有唯一值
            const uniqueValues = [...new Set(enterprises.map(e => e[fieldId]))].filter(Boolean);
            let optionsHtml = `<option value="">全部</option>`;
            uniqueValues.forEach(val => {
                optionsHtml += `<option value="${val}">${val}</option>`;
            });
            inputHtml = `<select onchange="applyFilters()" data-field="${fieldId}">${optionsHtml}</select>`;
        } else if (field.type === 'date') {
            inputHtml = `<input type="date" onchange="applyFilters()" data-field="${fieldId}">`;
        } else if (field.type === 'number') {
            inputHtml = `<input type="number" placeholder="输入${field.name}" oninput="applyFilters()" data-field="${fieldId}" style="min-width: 120px;">`;
        }
        
        filterItem.innerHTML = `
            <label>${field.name}</label>
            ${inputHtml}
        `;
        
        filterContent.appendChild(filterItem);
    });
}

// 应用筛选 - 根据动态生成的筛选条件
function applyFilters() {
    currentPage = 1;
    renderTable();
}

// 获取当前筛选条件
function getFilterValues() {
    const filters = {};
    const filterInputs = document.querySelectorAll('#filterContent input, #filterContent select');
    filterInputs.forEach(input => {
        if (input.dataset.field && input.value) {
            filters[input.dataset.field] = input.value;
        }
    });
    return filters;
}

// 重置筛选
function resetFilters() {
    const inputs = document.querySelectorAll('#filterContent input, #filterContent select');
    inputs.forEach(input => {
        input.value = '';
    });
    currentPage = 1;
    renderTable();
}

// 渲染表格
function renderTable() {
    const tableHeader = document.getElementById('tableHeader');
    const tableBody = document.getElementById('tableBody');
    
    // 获取当前视图的字段
    const currentFields = views[currentView].fields;
    
    // 渲染表头
    let headerHtml = '<tr>';
    currentFields.forEach(fieldId => {
        const field = findFieldById(fieldId);
        if (field) {
            headerHtml += `<th style="width: ${field.width}px">${field.name}</th>`;
        }
    });
    headerHtml += '<th style="width: 120px">操作</th></tr>';
    tableHeader.innerHTML = headerHtml;
    
    // 筛选数据 - 使用动态筛选条件
    let filteredData = [...enterprises];
    const filters = getFilterValues();
    
    for (let fieldId in filters) {
        const value = filters[fieldId];
        const field = findFieldById(fieldId);
        if (!field) continue;
        
        if (field.type === 'text' || field.type === 'number') {
            filteredData = filteredData.filter(e => 
                e[fieldId] && e[fieldId].toString().includes(value)
            );
        } else {
            filteredData = filteredData.filter(e => e[fieldId] === value);
        }
    }
    
    // 应用搜索关键字（搜索企业名称或信用代码）
    if (searchKeyword) {
        filteredData = filteredData.filter(e => 
            e.name.toLowerCase().includes(searchKeyword) || 
            e.code.toLowerCase().includes(searchKeyword)
        );
    }
    
    // 更新企业数量
    document.getElementById('enterpriseCount').textContent = `${filteredData.length} 家企业`;
    
    // 分页
    const totalPages = Math.ceil(filteredData.length / pageSize);
    const start = (currentPage -1) * pageSize;
    const end = start + pageSize;
    const pageData = filteredData.slice(start, end);
    
    // 渲染表格内容
    let bodyHtml = '';
    pageData.forEach(enterprise => {
        bodyHtml += '<tr>';
        currentFields.forEach(fieldId => {
            const field = findFieldById(fieldId);
            if (field) {
                let value = enterprise[fieldId] || '-';
                
                // 状态字段特殊处理
                if (fieldId === 'status') {
                    const statusClass = value === 'active' ? 'status-active' : 
                                      value === 'warning' ? 'status-warning' : 'status-inactive';
                    const statusText = value === 'active' ? '正常' : 
                                     value === 'warning' ? '警告' : '异常';
                    value = `<span class="status-tag ${statusClass}">${statusText}</span>`;
                }
                
                bodyHtml += `<td>${value}</td>`;
            }
        });
        
        bodyHtml += `
            <td>
                <button class="btn btn-small" onclick="viewEnterprise(${enterprise.id})">查看</button>
                <button class="btn btn-small btn-danger" onclick="deleteEnterprise(${enterprise.id})">删除</button>
            </td>
        `;
        bodyHtml += '</tr>';
    });
    
    tableBody.innerHTML = bodyHtml;
    
    // 渲染分页
    renderPagination(totalPages);
}

// 查找字段
function findFieldById(fieldId) {
    for (let category in fieldPool) {
        const field = fieldPool[category].find(f => f.id === fieldId);
        if (field) return field;
    }
    return null;
}

// 渲染分页
function renderPagination(totalPages) {
    const pagination = document.getElementById('pagination');
    let html = '';
    
    html += `<button class="page-btn" onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>上一页</button>`;
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 2) {
            html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            html += '<span>...</span>';
        }
    }
    
    html += `<button class="page-btn" onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>下一页</button>`;
    
    pagination.innerHTML = html;
}

// 切换页码
function changePage(page) {
    const totalPages = Math.ceil(enterprises.length / pageSize);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderTable();
}

// 更新企业数量
function updateEnterpriseCount() {
    const count = enterprises.length;
    document.getElementById('enterpriseCount').textContent = `${count} 家企业`;
}

// 显示字段配置
function showFieldConfig() {
    const modal = document.getElementById('fieldConfigModal');
    modal.classList.add('active');
    renderFieldConfig();
}

// 渲染字段配置
function renderFieldConfig() {
    // 渲染字段池
    renderFieldList('basicFieldList', 'basic');
    renderFieldList('hazardFieldList', 'hazard');
    renderFieldList('qualificationFieldList', 'qualification');
    renderFieldList('personnelFieldList', 'personnel');
    
    // 渲染已启用字段
    renderEnabledFields();
}

// 渲染字段列表
function renderFieldList(containerId, category) {
    const container = document.getElementById(containerId);
    const fields = fieldPool[category];
    
    let html = '';
    fields.forEach(field => {
        html += `
            <div class="field-item ${field.enabled ? 'disabled' : ''}">
                <div class="field-item-info">
                    <span>${field.name}</span>
                    <span class="badge" style="font-size: 11px; padding: 2px 6px;">${field.type}</span>
                </div>
                <div class="field-item-actions">
                    ${field.enabled ? 
                        `<button onclick="disableField('${field.id}')">禁用</button>` : 
                        `<button onclick="enableField('${field.id}')">启用</button>`
                    }
                    <button onclick="configureField('${field.id}')">配置</button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// 渲染已启用字段
function renderEnabledFields() {
    const container = document.getElementById('enabledFields');
    const enabledFields = views[currentView].fields;
    
    let html = '<div style="margin-bottom: 12px; font-size: 13px; color: #999;">拖拽排序字段显示顺序</div>';
    
    enabledFields.forEach((fieldId, index) => {
        const field = findFieldById(fieldId);
        if (field) {
            html += `
                <div class="field-item">
                    <div class="field-item-info">
                        <span style="margin-right: 8px; color: #999;">${index + 1}</span>
                        <span>${field.name}</span>
                    </div>
                    <div class="field-item-actions">
                        <button onclick="moveFieldUp(${index})">↑</button>
                        <button onclick="moveFieldDown(${index})">↓</button>
                        <button onclick="removeField('${fieldId}')">移除</button>
                    </div>
                </div>
            `;
        }
    });
    
    container.innerHTML = html;
}

// 启用字段
function enableField(fieldId) {
    const field = findFieldById(fieldId);
    if (field) {
        field.enabled = true;
        views[currentView].fields.push(fieldId);
        renderFieldConfig();
        renderTable();
        renderFilterBar(); // 实时更新筛选栏
    }
}

// 禁用字段
function disableField(fieldId) {
    const field = findFieldById(fieldId);
    if (field) {
        field.enabled = false;
        views[currentView].fields = views[currentView].fields.filter(f => f !== fieldId);
        renderFieldConfig();
        renderTable();
        renderFilterBar(); // 实时更新筛选栏
    }
}

// 配置字段
function configureField(fieldId) {
    alert(`配置字段: ${fieldId}\n（功能开发中...）`);
}

// 上移字段
function moveFieldUp(index) {
    if (index === 0) return;
    const fields = views[currentView].fields;
    [fields[index], fields[index - 1]] = [fields[index - 1], fields[index]];
    renderEnabledFields();
    renderTable();
}

// 下移字段
function moveFieldDown(index) {
    const fields = views[currentView].fields;
    if (index === fields.length - 1) return;
    [fields[index], fields[index + 1]] = [fields[index + 1], fields[index]];
    renderEnabledFields();
    renderTable();
}

// 移除字段
function removeField(fieldId) {
    const field = findFieldById(fieldId);
    if (field) {
        field.enabled = false;
        views[currentView].fields = views[currentView].fields.filter(f => f !== fieldId);
        renderFieldConfig();
        renderTable();
    }
}

// 显示筛选配置
function showFilterConfig() {
    const modal = document.getElementById('filterConfigModal');
    modal.classList.add('active');
    renderAvailableFilters();
}

// 渲染可用筛选
function renderAvailableFilters() {
    const container = document.getElementById('availableFilters');
    const currentFields = views[currentView].fields;
    
    let html = '';
    currentFields.forEach(fieldId => {
        const field = findFieldById(fieldId);
        if (field) {
            html += `<li>${field.name} - ${field.type}</li>`;
        }
    });
    
    container.innerHTML = html;
}

// 显示视图管理
function showViewManager() {
    const modal = document.getElementById('viewManagerModal');
    modal.classList.add('active');
    renderViewList();
}

// 渲染视图列表
function renderViewList() {
    const container = document.getElementById('viewList');
    
    let html = '';
    for (let viewId in views) {
        const view = views[viewId];
        const isCurrentView = viewId === currentView;
        html += `
            <div class="view-item ${isCurrentView ? 'active' : ''}" onclick="switchView('${viewId}')">
                <div class="view-item-info">
                    <div class="view-item-name">${view.name}</div>
                    <div class="view-item-type">${view.type === 'public' ? '公共视图' : '个人视图'}</div>
                </div>
                <div class="view-item-actions">
                    ${isCurrentView ? `<button class="btn btn-small" onclick="saveCurrentView(event)">保存配置</button>` : ''}
                    ${viewId !== 'default' ? `<button class="btn btn-small btn-danger" onclick="deleteView('${viewId}', event)">删除</button>` : ''}
                </div>
            </div>
        `;
    }
    
    container.innerHTML = html;
}

// 保存当前视图配置
function saveCurrentView(event) {
    event.stopPropagation();
    
    const view = views[currentView];
    if (!view) return;
    
    // 获取当前筛选条件
    const filters = getFilterValues();
    
    // 更新视图配置
    view.filters = filters;
    view.fields = [...getCurrentFields()];  // 保存当前字段顺序
    
    // 保存到后端
    fetch(`/api/views/${currentView}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(view)
    })
    .then(response => response.json())
    .then(data => {
        alert('视图配置保存成功！');
    })
    .catch(err => {
        console.error('保存视图失败:', err);
        alert('保存失败！');
    });
}

// 获取当前启用的字段（按显示顺序）
function getCurrentFields() {
    // 从表格头部获取当前显示的字段
    const headerCells = document.querySelectorAll('#tableHeader th');
    const fields = [];
    
    headerCells.forEach(cell => {
        const fieldId = cell.dataset.fieldId;
        if (fieldId) {
            fields.push(fieldId);
        }
    });
    
    // 如果表格还没有渲染，返回视图配置中的字段
    if (fields.length === 0 && views[currentView]) {
        return views[currentView].fields;
    }
    
    return fields;
}

// 切换视图 - 应用保存的字段配置和筛选条件
function switchView(viewId) {
    currentView = viewId;
    currentPage = 1;
    
    const view = views[viewId];
    if (view) {
        // 重新渲染筛选栏（根据视图保存的字段）
        renderFilterBar();
        
        // 应用保存的筛选条件
        if (view.filters) {
            applySavedFilters(view.filters);
        } else {
            // 清空筛选条件
            clearFilters();
        }
        
        // 渲染表格
        renderTable();
    }
    
    closeModal('viewManagerModal');
}

// 应用保存的筛选条件
function applySavedFilters(filters) {
    // 先清空所有筛选条件
    const allInputs = document.querySelectorAll('#filterContent input, #filterContent select');
    allInputs.forEach(input => {
        input.value = '';
    });
    
    // 应用保存的筛选条件
    for (let fieldId in filters) {
        const input = document.querySelector(`#filterContent [data-field="${fieldId}"]`);
        if (input) {
            input.value = filters[fieldId];
        }
    }
}

// 创建新视图 - 保存到后端
function createNewView() {
    const name = prompt('请输入视图名称：');
    if (!name) return;
    
    const viewId = 'view_' + Date.now();
    const newView = {
        name: name,
        type: 'private',
        fields: [...views['default'].fields],  // 复制默认视图的字段
        filters: {},
        sortBy: 'name',
        sortOrder: 'asc'
    };
    
    // 保存到后端
    fetch(`/api/views/${viewId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(newView)
    })
    .then(response => response.json())
    .then(data => {
        views[viewId] = newView;
        renderViewList();
        alert('视图创建成功！');
    })
    .catch(err => {
        console.error('创建视图失败:', err);
        alert('创建视图失败！');
    });
}

// 删除视图 - 从后端删除
function deleteView(viewId, event) {
    event.stopPropagation();
    if (!confirm('确定要删除这个视图吗？')) return;
    
    fetch(`/api/views/${viewId}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        delete views[viewId];
        if (currentView === viewId) {
            currentView = 'default';
        }
        renderViewList();
        renderFilterBar();
        renderTable();
    })
    .catch(err => {
        console.error('删除视图失败:', err);
        alert('删除失败！');
    });
}

// 保存当前视图配置（字段 + 筛选条件）
function saveCurrentView(event) {
    event.stopPropagation();
    
    const view = views[currentView];
    if (!view) return;
    
    // 获取当前启用的字段（从 views[currentView] 读取）
    const fields = [...views[currentView].fields];
    
    // 获取当前筛选条件
    const filters = getFilterValues();
    
    // 更新视图配置
    view.filters = filters;
    view.fields = fields;
    
    // 保存到后端
    fetch(`/api/views/${currentView}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(view)
    })
    .then(response => response.json())
    .then(data => {
        alert('视图配置保存成功！');
    })
    .catch(err => {
        console.error('保存视图失败:', err);
        alert('保存失败！');
    });
}

// 查看企业详情
function viewEnterprise(id) {
    const enterprise = enterprises.find(e => e.id === id);
    if (enterprise) {
        alert(`企业详情：\n\n名称：${enterprise.name}\n类型：${enterprise.type}\n等级：${enterprise.level}\n地址：${enterprise.address}\n法人：${enterprise.legalPerson}`);
    }
}

// 删除企业 - 调用后端API
function deleteEnterprise(id) {
    if (!confirm('确定要删除这家企业吗？')) return;
    
    fetch(`/api/enterprises/${id}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('删除失败');
        }
        return response.json();
    })
    .then(result => {
        loadData(); // 重新加载数据
        alert('企业删除成功！');
    })
    .catch(err => {
        console.error('删除失败:', err);
        alert('删除失败，请稍后重试！');
    });
}

// 新增企业 - 打开表单
function addEnterprise() {
    const modal = document.getElementById('addEnterpriseModal');
    modal.classList.add('active');
    // 重置表单
    document.getElementById('addEnterpriseForm').reset();
}

// 提交新增企业表单 - 发送到后端API
function submitEnterprise(event) {
    event.preventDefault();
    
    const form = document.getElementById('addEnterpriseForm');
    const formData = new FormData(form);
    
    // 创建新企业对象
    const newEnterprise = {
        name: formData.get('name') || '',
        code: formData.get('code') || '',
        type: formData.get('type') || '',
        level: formData.get('level') || '',
        region: formData.get('region') || '',
        address: formData.get('address') || '',
        legalPerson: formData.get('legalPerson') || '',
        phone: formData.get('phone') || '',
        hazardLevel: formData.get('hazardLevel') || '',
        hazardType: formData.get('hazardType') || '',
        storageCapacity: formData.get('storageCapacity') ? parseInt(formData.get('storageCapacity')) : 0,
        hazardCount: formData.get('hazardCount') ? parseInt(formData.get('hazardCount')) : 0,
        licenseNo: formData.get('licenseNo') || '',
        licenseExpire: formData.get('licenseExpire') || '',
        licenseStatus: formData.get('licenseStatus') || '有效',
        safetyOfficer: formData.get('safetyOfficer') || '',
        employeeCount: formData.get('employeeCount') ? parseInt(formData.get('employeeCount')) : 0,
        certifiedCount: formData.get('certifiedCount') ? parseInt(formData.get('certifiedCount')) : 0,
        status: 'active'
    };
    
    // 验证必填字段
    if (!newEnterprise.name || !newEnterprise.licenseNo) {
        alert('企业名称和许可证编号为必填项！');
        return;
    }
    
    // 发送到后端API
    fetch('/api/enterprises', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(newEnterprise)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('添加失败');
        }
        return response.json();
    })
    .then(result => {
        // 关闭模态框
        closeModal('addEnterpriseModal');
        
        // 重新加载数据
        loadData();
        
        // 提示成功
        alert('企业新增成功！');
    })
    .catch(err => {
        console.error('添加失败:', err);
        alert('添加失败，请稍后重试！');
    });
}

// 导出数据
function exportData() {
      // 1. 获取当前视图的字段
    const currentFields = views[currentView].fields;
    
    // 2. 获取当前筛选后的数据
    let filteredData = [...enterprises];
    const filters = getFilterValues();
    
    for (let fieldId in filters) {
        const value = filters[fieldId];
        const field = findFieldById(fieldId);
        if (!field) continue;
        
        if (field.type === 'text' || field.type === 'number') {
            filteredData = filteredData.filter(e => 
                e[fieldId] && e[fieldId].toString().includes(value)
            );
        } else {
            filteredData = filteredData.filter(e => e[fieldId] === value);
        }
    }
    
    // 应用搜索关键字
    if (searchKeyword) {
        filteredData = filteredData.filter(e => 
            e.name.toLowerCase().includes(searchKeyword) || 
            e.code.toLowerCase().includes(searchKeyword)
        );
    }
    
    if (filteredData.length === 0) {
        alert('没有数据可以导出！');
        return;
    }
    
    // 3. 生成 CSV 内容
    let csvContent = '\ufeff'; // BOM，确保中文正常显示
    
    // 表头
    let header = currentFields.map(fieldId => {
        const field = findFieldById(fieldId);
        return field ? field.name : fieldId;
    });
    csvContent += header.join(',') + '\n';
    
    // 数据行
    filteredData.forEach(e => {
        let row = currentFields.map(fieldId => {
            let value = e[fieldId] || '';
            
            // 状态字段特殊处理：将英文转换为中文
            if (fieldId === 'status') {
                value = value === 'active' ? '正常' : 
                        value === 'warning' ? '警告' : 
                        value === 'inactive' ? '异常' : value;
            }
            
            // CSV 中如果包含逗号或引号，需要用双引号包裹
            if (value.toString().includes(',') || value.toString().includes('"')) {
                value = '"' + value.toString().replace(/"/g, '""') + '"';
            }
            return value;
        });
        csvContent += row.join(',') + '\n';
    });
    
    // 4. 触发浏览器下载
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `危化品企业数据_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    alert(`导出成功！共导出 ${filteredData.length} 条数据。`);
}

// 关闭模态框
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('active');
}

// 点击模态框外部关闭
window.onclick = function(event) {
    const modals = document.getElementsByClassName('modal');
    for (let modal of modals) {
        if (event.target === modal) {
            modal.classList.remove('active');
        }
    }
}

// ==================== 搜索功能 ====================

// 显示搜索建议（输入时自动匹配）
function showSearchSuggestions() {
    const input = document.getElementById('searchInput');
    const keyword = input.value.toLowerCase().trim();
    const suggestionDiv = document.getElementById('searchSuggestions');
    
    if (!keyword) {
        suggestionDiv.classList.remove('active');
        return;
    }
    
    // 搜索匹配的企业（名称或信用代码）
    const matches = enterprises.filter(e => 
        e.name.toLowerCase().includes(keyword) || 
        e.code.toLowerCase().includes(keyword)
    ).slice(0, 10); // 最多显示10条
    
    if (matches.length === 0) {
        suggestionDiv.classList.remove('active');
        return;
    }
    
    // 渲染建议列表
    let html = '';
    matches.forEach(e => {
        // 高亮匹配的关键字
        const nameHighlighted = e.name.replace(new RegExp(keyword, 'gi'), match => `<span class="highlight">${match}</span>`);
        const codeHighlighted = e.code.replace(new RegExp(keyword, 'gi'), match => `<span class="highlight">${match}</span>`);
        html += `<div class="suggestion-item" onmousedown="selectSuggestion('${e.name.replace(/'/g, "\\'")}')">${nameHighlighted}（${codeHighlighted}）</div>`;
    });
    
    suggestionDiv.innerHTML = html;
    suggestionDiv.classList.add('active');
}

// 选择建议项（点击后填入搜索框）
function selectSuggestion(name) {
    document.getElementById('searchInput').value = name;
    document.getElementById('searchSuggestions').classList.remove('active');
}

// 延迟隐藏建议（允许点击）
function hideSuggestionsDelayed() {
    setTimeout(() => {
        const suggestionDiv = document.getElementById('searchSuggestions');
        suggestionDiv.classList.remove('active');
    }, 200);
}

// 执行搜索（点击查询按钮）
function executeSearch() {
    const input = document.getElementById('searchInput');
    searchKeyword = input.value.toLowerCase().trim();
    currentPage = 1;
    renderTable();
}

// 清除搜索
function clearSearch() {
    document.getElementById('searchInput').value = '';
    searchKeyword = '';
    currentPage = 1;
    renderTable();
}

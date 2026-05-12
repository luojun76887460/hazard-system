// JSON 文件持久化存储
// 数据保存在 data.json 文件中，服务器重启不丢失

const fs = require('fs');
const path = require('path');

// 数据文件路径
const DATA_FILE = path.join(__dirname, 'data.json');

// 演示数据（仅当 data.json 不存在时使用）
const demoData = [
    {
        id: 1,
        name: '上海化工有限公司',
        code: '91310000MA1FL2XX2X',
        type: '生产企业',
        level: 'A类',
        region: '上海市浦东新区',
        address: '浦东新区张江高科技园区',
        legalPerson: '张明',
        phone: '021-12345678',
        hazardLevel: '一级',
        hazardType: '易燃易爆液体',
        storageCapacity: 5000,
        hazardCount: 12,
        licenseNo: 'WHXK-2024-001',
        licenseExpire: '2026-12-31',
        licenseStatus: '有效',
        safetyOfficer: '李明',
        employeeCount: 200,
        certifiedCount: 50,
        status: 'active',
        createdAt: new Date().toISOString()
    },
    {
        id: 2,
        name: '北京危化品储存有限公司',
        code: '91110000MA00L3YY5Y',
        type: '储存企业',
        level: 'B类',
        region: '北京市朝阳区',
        address: '朝阳区化工路88号',
        legalPerson: '王芳',
        phone: '010-87654321',
        hazardLevel: '二级',
        hazardType: '腐蚀制品',
        storageCapacity: 3000,
        hazardCount: 8,
        licenseNo: 'WHXK-2024-002',
        licenseExpire: '2025-06-30',
        licenseStatus: '有效',
        safetyOfficer: '赵强',
        employeeCount: 150,
        certifiedCount: 35,
        status: 'active',
        createdAt: new Date().toISOString()
    },
    {
        id: 3,
        name: '广州危化化学品运输公司',
        code: '91440000MA4UK8ZZ3Z',
        type: '运输企业',
        level: 'A类',
        region: '广州市萝岗区',
        address: '黄浦区石化路100号',
        legalPerson: '陈杰',
        phone: '020-33334444',
        hazardLevel: '三级',
        hazardType: '有毒物质',
        storageCapacity: 2000,
        hazardCount: 6,
        licenseNo: 'WHXK-2024-003',
        licenseExpire: '2024-12-31',
        licenseStatus: '即将过期',
        safetyOfficer: '刘洋',
        employeeCount: 80,
        certifiedCount: 25,
        status: 'warning',
        createdAt: new Date().toISOString()
    }
];

// 加载数据（从文件或演示数据）
function loadData() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const data = fs.readFileSync(DATA_FILE, 'utf8');
            return JSON.parse(data);
        } else {
            // 文件不存在，使用演示数据并保存
            saveData(demoData);
            return demoData;
        }
    } catch (err) {
        console.error('加载数据失败:', err);
        return demoData;
    }
}

// 保存数据到文件
function saveData(data) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (err) {
        console.error('保存数据失败:', err);
        return false;
    }
}

// 获取下一个ID
function getNextId(enterprises) {
    if (enterprises.length === 0) return 1;
    const maxId = Math.max(...enterprises.map(e => e.id));
    return maxId + 1;
}

// 获取所有企业
function getAll(callback) {
    try {
        const enterprises = loadData();
        callback(null, enterprises);
    } catch (err) {
        callback(err, null);
    }
}

// 根据ID获取企业
function getById(id, callback) {
    try {
        const enterprises = loadData();
        const enterprise = enterprises.find(e => e.id === parseInt(id));
        callback(null, enterprise || null);
    } catch (err) {
        callback(err, null);
    }
}

// 创建新企业
function create(enterprise, callback) {
    try {
        const enterprises = loadData();
        const nextId = getNextId(enterprises);
        
        const newEnterprise = {
            id: nextId,
            name: enterprise.name || '',
            code: enterprise.code || '',
            type: enterprise.type || '',
            level: enterprise.level || '',
            region: enterprise.region || '',
            address: enterprise.address || '',
            legalPerson: enterprise.legalPerson || '',
            phone: enterprise.phone || '',
            hazardLevel: enterprise.hazardLevel || '',
            hazardType: enterprise.hazardType || '',
            storageCapacity: parseInt(enterprise.storageCapacity) || 0,
            hazardCount: parseInt(enterprise.hazardCount) || 0,
            licenseNo: enterprise.licenseNo || '',
            licenseExpire: enterprise.licenseExpire || '',
            licenseStatus: enterprise.licenseStatus || '有效',
            safetyOfficer: enterprise.safetyOfficer || '',
            employeeCount: parseInt(enterprise.employeeCount) || 0,
            certifiedCount: parseInt(enterprise.certifiedCount) || 0,
            status: enterprise.status || 'active',
            createdAt: new Date().toISOString()
        };
        
        enterprises.push(newEnterprise);
        saveData(enterprises);
        callback(null, newEnterprise.id);
    } catch (err) {
        callback(err, null);
    }
}

// 删除企业（不用 delete 关键字）
function deleteEnterprise(id, callback) {
    try {
        let enterprises = loadData();
        enterprises = enterprises.filter(e => e.id !== parseInt(id));
        saveData(enterprises);
        callback(null);
    } catch (err) {
        callback(err);
    }
}

// 关闭数据库（JSON文件不需要关闭）
function close(callback) {
    if (callback) callback(null);
}

module.exports = {
    getAll,
    getById,
    create,
    delete: deleteEnterprise,
    close
};

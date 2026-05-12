const express = require('express');
const cors = require('cors');
const db = require('./database.js');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 视图配置文件路径
const VIEWS_FILE = path.join(__dirname, 'views.json');

// 初始化视图配置
function initViews() {
    if (!fs.existsSync(VIEWS_FILE)) {
        const defaultViews = {
            'default': {
                name: '默认视图',
                type: 'public',
                fields: ['name', 'type', 'level', 'hazardLevel', 'licenseExpire', 'status'],
                filters: {},
                sortBy: 'name',
                sortOrder: 'asc'
            }
        };
        fs.writeFileSync(VIEWS_FILE, JSON.stringify(defaultViews, null, 2));
    }
}

// 读取视图配置
function loadViews() {
    initViews();
    const data = fs.readFileSync(VIEWS_FILE, 'utf8');
    return JSON.parse(data);
}

// 保存视图配置
function saveViews(views) {
    fs.writeFileSync(VIEWS_FILE, JSON.stringify(views, null, 2));
}

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // 提供静态文件（前端）

// API路由

// 获取所有企业
app.get('/api/enterprises', (req, res) => {
    db.getAll((err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// 获取单个企业
app.get('/api/enterprises/:id', (req, res) => {
    const id = req.params.id;
    db.getById(id, (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: '企业未找到' });
            return;
        }
        res.json(row);
    });
});

// 创建新企业
app.post('/api/enterprises', (req, res) => {
    const enterprise = req.body;
    
    // 验证必填字段
    if (!enterprise.name || !enterprise.licenseNo) {
        res.status(400).json({ error: '企业名称和许可证编号为必填项' });
        return;
    }
    
    db.create(enterprise, (err, id) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.status(201).json({ id, message: '企业添加成功' });
    });
});

// 删除企业
app.delete('/api/enterprises/:id', (req, res) => {
    const id = req.params.id;
    db.delete(id, (err) => {  // 使用 db.delete 而不是 db.deleteEnterprise
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: '企业删除成功' });
    });
});

// ==================== 视图 API ====================

// 获取所有视图
app.get('/api/views', (req, res) => {
    try {
        const views = loadViews();
        res.json(views);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 创建或更新视图
app.post('/api/views/:id', (req, res) => {
    try {
        const viewId = req.params.id;
        const viewConfig = req.body;
        
        const views = loadViews();
        views[viewId] = viewConfig;
        
        saveViews(views);
        res.json({ message: '视图保存成功', view: views[viewId] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 删除视图
app.delete('/api/views/:id', (req, res) => {
    try {
        const viewId = req.params.id;
        const views = loadViews();
        
        if (viewId === 'default') {
            res.status(400).json({ error: '不能删除默认视图' });
            return;
        }
        
        delete views[viewId];
        saveViews(views);
        res.json({ message: '视图删除成功' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
    console.log(`前端页面: http://localhost:${PORT}/index.html`);
});

// 优雅关闭
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('数据库连接已关闭');
        process.exit(0);
    });
});

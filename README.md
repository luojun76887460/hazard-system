# 危化品企业管理系统

基于 Node.js + Express 的危化品企业信息管理系统，提供企业信息的增删改查、多视图展示等功能。

## 功能特性

- ✅ 企业信息录入与编辑（12个字段）
- ✅ 29个维度筛选（支持多选）
- ✅ 3种视图模式（表格/卡片/列表）
- ✅ 视图配置保存与切换
- ✅ JSON文件持久化存储
- ✅ 响应式设计，支持移动端

## 技术栈

- **后端**: Node.js + Express
- **前端**: 原生 JavaScript + CSS3
- **数据存储**: JSON 文件（`data.json`）
- **部署**: 支持 Render 免费云平台

## 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/luojun76887460/hazard-system.git
cd hazard-system
```

### 2. 安装依赖

```bash
npm install
```

### 3. 启动服务器

```bash
node server.js
```

### 4. 访问应用

打开浏览器访问：http://localhost:3000

## 项目结构

```
hazard-system/
├── server.js          # 后端服务器
├── app.js             # 前端逻辑
├── index.html         # 主页面
├── style.css          # 样式文件
├── database.js        # 数据持久化层
├── data.json          # 企业数据（自动生成）
├── views.json         # 视图配置（自动生成）
└── package.json       # 项目配置
```

## 企业信息字段

| 字段 | 说明 |
|------|------|
| 企业名称 | 危化品企业全称 |
| 统一社会信用代码 | 18位代码 |
| 安全生产负责人 | 姓名 |
| 手机 | 联系电话 |
| 行业领域 | 化工/制药/科研等 |
| 危化品类别 | 易燃/易爆/有毒等 |
| 储存方式 | 仓库/储罐/气瓶等 |
| 年使用量 | 吨/立方米 |
| 地理位置 | 省市区 |
| 风险等级 | 高/中/低 |
| 监管状态 | 正常/整改/停业 |
| 备注 | 其他信息 |

## 筛选维度（29个）

- 行业领域、危化品类别
- 储存方式、风险等级、监管状态
- 地理位置（省/市/区）
- 年使用量范围
- 成立时间范围
- ... 等共29个筛选条件

## API接口

### 企业数据接口

- `GET /api/enterprises` - 获取所有企业
- `GET /api/enterprises/:id` - 获取单个企业
- `POST /api/enterprises` - 创建企业
- `PUT /api/enterprises/:id` - 更新企业
- `DELETE /api/enterprises/:id` - 删除企业

### 视图配置接口

- `GET /api/views` - 获取所有视图
- `POST /api/views/:id` - 保存视图
- `DELETE /api/views/:id` - 删除视图

## 部署到 Render

1. Fork 或克隆本项目到你的 GitHub
2. 访问 [Render](https://render.com)
3. 点击 "New +" → "Web Service"
4. 连接你的 GitHub 仓库
5. 配置：
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
6. 点击 "Create Web Service"
7. 等待部署完成，获得免费域名

## 许可证

MIT License

## 作者

罗军 - https://github.com/luojun76887460

## 更新日志

- **2026-05-11**: 初始版本发布
  - 实现企业信息增删改查
  - 实现29维度筛选
  - 实现3种视图模式
  - 实现视图配置保存

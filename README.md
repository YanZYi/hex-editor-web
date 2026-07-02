# HexEditor Web

一个基于 Web 的高级十六进制编辑器，使用纯前端技术构建。支持文件加载、多编码格式解析、结构化区域高亮、查找替换、字节编辑与导出等功能。

## 功能特性

### 📂 文件加载与解析
- 支持拖放或点击上传任意二进制文件
- 自动识别 **30+ 种文件格式**（PNG、JPEG、GIF、BMP、PDF、ZIP、RAR、7z、ELF、PE、Mach-O、WAV、FLAC、MP3、SQLite、XML、HTML、JSON 等）
- 自动解析常见文件结构（PNG chunks、ZIP entries、PDF objects、PE/ELF sections 等），并以可视化区域高亮展示

### 🔤 多编码格式解析
- 支持 **42 种字符编码**切换查看，包括：
  - UTF 系列（UTF-8、UTF-16 LE/BE、UTF-32 LE/BE）
  - 中文编码（GB2312、GBK、GB18030、Big5）
  - 日文编码（Shift_JIS、EUC-JP、ISO-2022-JP）
  - 韩文编码（EUC-KR）
  - ISO-8859 全系列（Latin-1 ~ Latin-16）
  - Windows 代码页（Windows-1250 ~ 1258）
- 双轨显示：十六进制区 + 编码解码文本区

### ✏️ 字节编辑
- 独立编辑输入面板，操作精确可控
- 单字节修改、指定位置插入、范围删除
- 行首/行尾追加字节
- **完整的撤销/重做机制**（支持 5 种操作类型的精确回退）
- Ctrl+S 保存编辑内容到内存

### 🔍 查找与替换
- 十六进制模式搜索（支持通配符 `??`）
- 文本模式搜索，按当前编码查找
- 查找结果高亮，支持上下导航
- **批量替换**功能，逐次或全部替换
- 智能等长校验，防止数据损坏

### 🚀 导出与下载
- 导出原始二进制文件
- 按指定编码格式导出为文本（UTF-8、ASCII、UTF-16 等）
- Hex Dump 格式导出
- 支持自定义文件名和导出范围（全文件/选中区域/自定义偏移）

### 🎨 界面与交互
- 深色/浅色主题切换
- 虚拟滚动，流畅处理大文件（100MB+）
- 主从式四区布局：工具栏 | 十六进制主视图 + 结构树 | 编辑面板 | 状态栏
- 丰富的键盘快捷键：
  - `Ctrl+O` 打开文件
  - `Ctrl+F` 搜索
  - `Ctrl+H` 替换
  - `Ctrl+G` 跳转到偏移
  - `Ctrl+I` 插入
  - `Ctrl+E` 导出
  - `Ctrl+S` 保存
  - `Ctrl+Z` / `Ctrl+Y` 撤销/重做

## 技术栈

| 类别 | 技术 | 说明 |
|------|------|------|
| 前端框架 | **React 18** + TypeScript | 函数组件 + Hooks |
| 构建工具 | **Vite 5** | 快速开发与构建 |
| UI 组件库 | **MUI (Material UI) v5** | 对话框、工具栏、图标等 |
| 样式方案 | **Tailwind CSS 3.4** + Emotion | 原子化 CSS + CSS-in-JS 双轨 |
| 状态管理 | **Zustand** | 轻量级、无模板代码 |
| 虚拟滚动 | **@tanstack/react-virtual** | 大文件流畅渲染 |
| 编码支持 | **TextDecoder API** + 自定义映射表 | 42 种编码全覆盖 |

## 项目结构

```
hex_editor_web/
├── public/                     # 静态资源
├── src/
│   ├── main.tsx                # 应用入口
│   ├── App.tsx                 # 根组件（主题提供者）
│   │
│   ├── components/             # UI 组件
│   │   ├── common/             #   通用组件（对话框包装器、提示框）
│   │   ├── DecodePanel/        #   解码面板（编码视图）
│   │   ├── HexEditor/          #   核心编辑器（十六进制行、单元格、虚拟列表）
│   │   ├── StatusBar/          #   状态栏（偏移量、文件信息）
│   │   ├── StructureTree/      #   文件结构树（区域导航）
│   │   └── Toolbar/            #   工具栏（搜索、替换、插入、导出、编码选择、主题切换）
│   │
│   ├── config/                 # 配置模块
│   │   ├── encodingMap.ts      #   42 种编码映射表
│   │   ├── magicNumbers.ts     #   30+ 种文件签名识别
│   │   ├── structureParsers.ts #   文件结构解析器（PNG/ZIP/PDF/ELF/PE 等）
│   │   └── themeConfig.ts      #   MUI + Tailwind 主题配置
│   │
│   ├── hooks/                  # 自定义 Hooks
│   │   ├── useFileDrop.ts      #   文件拖放处理
│   │   ├── useHexNavigation.ts #   十六进制导航逻辑
│   │   └── useKeyboardShortcuts.ts # 键盘快捷键绑定
│   │
│   ├── layouts/                # 布局组件
│   │   └── MainLayout.tsx      #   主四区布局
│   │
│   ├── services/               # 服务层
│   │   ├── encodingService.ts  #   编码解码服务
│   │   ├── exportService.ts    #   导出服务（多格式 + 自定义文件名）
│   │   ├── fileLoader.ts       #   文件加载服务
│   │   ├── saveService.ts      #   文件保存服务
│   │   ├── searchService.ts    #   搜索服务（Hex/Text/通配符）
│   │   └── structureRecognizer.ts # 文件结构识别服务
│   │
│   ├── stores/                 # Zustand 状态管理
│   │   ├── useEditorStore.ts   #   编辑器状态（字节数据 + 撤销/重做）
│   │   ├── useFileStore.ts     #   文件状态（原始文件数据）
│   │   ├── useStructureStore.ts #  结构状态（文件区域）
│   │   └── useViewStore.ts     #   视图状态（主题、对话框、光标等）
│   │
│   ├── styles/                 # 样式文件
│   │   ├── globals.css         #   全局样式
│   │   └── hex-theme.css       #   Hex 编辑器主题样式
│   │
│   ├── types/                  # TypeScript 类型定义
│   │   ├── editorTypes.ts      #   编辑操作类型（5 种操作枚举 + 接口）
│   │   ├── encodingTypes.ts    #   编码配置类型
│   │   ├── fileTypes.ts        #   文件/区域/搜索结果类型
│   │   └── index.ts            #   类型汇总导出
│   │
│   └── utils/                  # 工具函数
│       ├── byteUtils.ts        #   字节操作工具
│       ├── formatUtils.ts      #   格式化工具
│       └── hexUtils.ts         #   十六进制转换工具
│
├── index.html                  # HTML 入口
├── vite.config.ts              # Vite 配置
├── tsconfig.json               # TypeScript 配置
├── tailwind.config.ts          # Tailwind CSS 配置
├── package.json                # 项目依赖
└── README.md                   # 项目说明
```

## 快速开始

### 环境要求

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0

### 安装

```bash
# 克隆仓库
git clone https://github.com/YanZYi/hex-editor-web.git
cd hex-editor-web

# 安装依赖
npm install
```

### 开发

```bash
# 启动开发服务器
npm run dev

# 浏览器自动打开 http://localhost:3000
```

### 构建

```bash
# 类型检查 + 生产构建
npm run build

# 输出到 dist/ 目录
```

### 预览生产构建

```bash
npm run preview
```

## 使用说明

### 基本操作

1. **打开文件**：点击工具栏「打开文件」按钮，或直接将文件拖放到编辑区域
2. **浏览数据**：使用鼠标或键盘方向键在十六进制区域中导航
3. **切换编码**：通过工具栏的编码选择器切换字符编码，右侧文本区域同步更新

### 编辑操作

1. **修改字节**：点击十六进制单元格选中位置，在底部编辑面板输入新的十六进制值
2. **插入字节**：点击「插入」按钮（或 `Ctrl+I`），选择插入位置和方式，输入十六进制字节串
3. **删除范围**：在编辑面板输入起止偏移，点击删除
4. **撤销/重做**：`Ctrl+Z` 撤销，`Ctrl+Y` 重做

### 搜索与替换

1. **搜索**：`Ctrl+F` 打开搜索对话框，支持十六进制模式和文本模式
2. **替换**：`Ctrl+H` 打开替换对话框，逐步替换或全部替换
3. **跳转**：`Ctrl+G` 输入偏移量快速跳转

### 导出

1. `Ctrl+E` 打开导出对话框
2. 自定义文件名和编码格式（binary / hex-dump / UTF-8 / ASCII 等）
3. 选择导出范围（全文件 / 选中区域 / 自定义偏移范围）

## 架构设计

项目采用分层架构，各层职责清晰：

```
┌─────────────────────────────────────────┐
│              视图层 (Components)          │
│   Toolbar / HexEditor / StructureTree    │
│   DecodePanel / StatusBar / Dialogs      │
├─────────────────────────────────────────┤
│              状态层 (Stores)              │
│  useEditorStore / useFileStore          │
│  useViewStore / useStructureStore       │
├─────────────────────────────────────────┤
│              服务层 (Services)            │
│  encodingService / searchService         │
│  exportService / saveService             │
│  fileLoader / structureRecognizer       │
├─────────────────────────────────────────┤
│           工具/配置层 (Utils & Config)     │
│  hexUtils / byteUtils / formatUtils      │
│  encodingMap / magicNumbers              │
│  structureParsers / themeConfig          │
├─────────────────────────────────────────┤
│              类型层 (Types)               │
│  editorTypes / encodingTypes             │
│  fileTypes                               │
└─────────────────────────────────────────┘
```

- **视图层**通过 Zustand hooks 获取状态，不直接操作服务层
- **服务层**封装纯业务逻辑，可在组件间复用
- **状态层**管理全局状态，组件间通信仅通过 Store 进行
- **工具/配置层**提供无状态的工具函数和静态配置数据

## 贡献指南

欢迎贡献！请遵循以下流程：

1. **Fork** 本仓库
2. 创建特性分支：`git checkout -b feature/your-feature`
3. 编写代码，遵循项目代码风格：
   - 使用 TypeScript 严格模式
   - 组件使用函数式声明 + React Hooks
   - 接口类型使用 `export type` 导出
   - 枚举和类使用 `export` 导出
4. 确保类型检查和构建通过：
   ```bash
   npm run build
   ```
5. 提交更改：`git commit -m 'feat: 添加某某功能'`
6. 推送分支：`git push origin feature/your-feature`
7. 创建 **Pull Request**

### 提交规范

本项目使用约定式提交：
- `feat:` 新功能
- `fix:` Bug 修复
- `refactor:` 代码重构
- `style:` 样式修改
- `docs:` 文档更新
- `chore:` 构建/工具变更

## License

MIT

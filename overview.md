# VocabMaster — 智能背单词 APP

## 项目概述

一个功能完整的在线背单词应用，支持照片 OCR 识别、词典查询、词源拆解、发音朗读和卡通翻转单词卡。

## 技术栈

- **框架**: React 18 + TypeScript + Vite 5
- **样式**: Tailwind CSS 3（自定义 brand 配色 + Outfit/Lora 字体）
- **动画**: Framer Motion（页面切换、卡片翻转、列表入场）
- **OCR**: Tesseract.js（客户端图片文字识别）
- **发音**: Web Speech API（SpeechSynthesis）+ 词典 API 音频
- **词典**: dictionaryapi.dev（免费词典 API，提供音标/释义/例句/音频）
- **存储**: LocalStorage（本地持久化，无需后端）

## 核心功能

### 1. 自动识别与发音
- 上传/拖拽单词照片，Tesseract.js 客户端 OCR 识别
- 自动提取英文单词，去重后批量导入
- 词典 API 获取 IPA 音标，支持音频播放 + TTS 朗读
- 支持手动输入单词

### 2. 词源拆解
- 内置 50+ 前缀、70+ 词根、40+ 后缀的本地词源数据库
- 自动拆分单词为 `前缀 + 词根 + 后缀` 三段结构
- 每段标注含义和语源（拉丁语/希腊语/古英语）
- 生成可读的拆解说明文本

### 3. 单词卡记忆
- 3D 翻转动画的单词卡（CSS perspective + transform）
- 正面：单词 + 音标 + 发音按钮
- 背面：卡通风格插图（emoji + SVG 装饰 + 渐变背景）
- 每个单词根据 hash 生成独特的配色方案
- 浮动动画 + 闪光装饰元素

### 4. 辅助例句
- 每个单词自动从词典获取例句
- 支持朗读例句
- 释义按词性分类展示

### 5. 学习模式
- 翻转卡片式学习，左右滑动切换
- 进度条跟踪学习进度
- "已掌握" 标记，自动从待学列表移除
- 全部掌握时的庆祝状态

### 6. 单词库管理
- 搜索、筛选（全部/未掌握/已掌握）
- 单词详情弹窗（词源 + 释义 + 例句 + 操作）
- 数据本地持久化，刷新不丢失
- 一键清空

## 项目结构

```
vocab-master/
├── src/
│   ├── components/
│   │   ├── Header.tsx          # 顶部导航（三标签切换）
│   │   ├── UploadPanel.tsx     # 上传 + OCR + 手动输入
│   │   ├── Flashcard.tsx       # 翻转单词卡（正面/背面）
│   │   ├── WordDetail.tsx      # 单词详情弹窗
│   │   ├── WordList.tsx        # 单词库列表 + 搜索筛选
│   │   └── StudyMode.tsx       # 学习模式
│   ├── hooks/
│   │   ├── useOCR.ts           # Tesseract.js OCR 封装
│   │   ├── useSpeech.ts        # Web Speech API 发音
│   │   └── useWordData.ts      # 单词数据管理（查词/词源/存储）
│   ├── lib/
│   │   ├── dictionary.ts       # 词典 API 查询
│   │   ├── etymology.ts        # 词源拆解引擎
│   │   ├── storage.ts          # LocalStorage 持久化
│   │   └── wordArt.ts          # emoji 映射 + 配色生成
│   ├── types/index.ts          # TypeScript 类型定义
│   ├── App.tsx                 # 主应用
│   ├── main.tsx                # 入口
│   └── index.css               # Tailwind + 自定义样式
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## 运行方式

```bash
cd vocab-master
npm install
npm run dev
# 打开 http://localhost:5173
```

## 设计亮点

- **配色**: 暖色系 brand 橙 + ink 灰，避免 AI 紫/蓝
- **字体**: Outfit (标题) + Lora (音标斜体)
- **毛玻璃**: Header 和卡片使用 backdrop-blur 玻璃质感
- **微交互**: 按钮 scale 反馈、列表错峰入场、卡片浮动动画
- **响应式**: 移动端底部弹窗，桌面端居中弹窗
- **无障碍**: 语义化 HTML、键盘可达、prefers-reduced-motion 支持

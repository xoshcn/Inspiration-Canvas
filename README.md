# Inspiration Canvas

Inspiration Canvas 是与 `ImageStudio-Setup-21.0.0.exe` 对应的 Windows 图像生成工作台源码项目。

## 包含内容

- `src/` 包含 Electron 主进程、预加载桥接、渲染器、界面样式、模板、集合工具、参考图流程和应用资源。
- `package.json` 是已清理本地路径后的公开构建配置。
- `.gitignore` 排除依赖、发布输出、本地设置、历史记录和日志。

## 从源码运行

1. 安装 Node.js 和 npm。
2. 在仓库根目录运行 `npm install`。
3. 运行 `npm start` 启动开发版本。
4. 运行 `npm run build:win` 构建 Windows 安装包。

软件会在设置中要求用户填写 API Key 和端点地址，密钥由软件通过 Windows 安全存储保存。本仓库没有包含 API Key、个人配置、本地历史记录、发布目录或 `node_modules`。

## 发行版

- [下载 ImageStudio-Setup-21.0.0.exe](https://github.com/x787699251/Inspiration-Canvas/releases/tag/v21.0.0)

## 源码来源

本仓库基于 the V21 source directory。公开构建配置已移除本机路径和原始本地依赖路径。安装包和源码未经过独立安全审计。

[Switch to English](README.en.md)


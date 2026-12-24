# Inspiration Canvas

Inspiration Canvas is a Windows workbench for image creation and prompt management.

[中文](README.md) · [English](README.en.md)

## Interface

### Creation workspace

![Inspiration Canvas creation workspace](docs/main-interface.png)

### Connection settings

![Inspiration Canvas connection settings](docs/connection-settings.png)

The local work directory is masked in the published second screenshot. No API key is shown.

## How to use

### 1. Configure the connection

1. Click “接口设置” (Connection settings) in the lower-left corner.
2. Enter an API key and endpoint. Enter the endpoint through its version path, such as `https://api.openai.com/v1`, without a trailing `/`.
3. Click “获取模型” (Get models) to sync available models. You can then select a prompt optimizer model, and use “测试模型（可选）” (Test model, optional) to verify it.
4. Choose an image model under “生图模型” (Image model), then use “获取生图模型” (Get image models) to refresh the list.
5. Choose the work directory where generated images will be saved.
6. Click “保存并开始创作” (Save and start creating). The application stores the API key through Windows secure storage and keeps it on the local computer.

### 2. Describe the image

1. Stay on the “创作工作台” (Creation workspace) page.
2. Describe the subject, scene, composition, lighting, materials, and size requirements in “描述画面” (Describe the image). The field accepts up to 4,000 characters.
3. Use “一键清空” (Clear) to start over, or “优化提示词” (Optimize prompt) to let the configured prompt model organize the description.
4. Click “加入生成队列” (Add to generation queue). The task appears in “任务队列” (Task queue).

### 3. Add reference images

Drag images into the reference area, paste with Ctrl+V, or use “上传图片” (Upload images) and “选择文件夹” (Choose folder).

- With one reference image, the application uses it automatically.
- With multiple references, use `@图1`, `@图2`, and similar markers in the description to identify them.
- You can click a thumbnail to insert a reference. Reordering thumbnails does not rewrite the existing description.

### 4. Set prompt tags and output size

In the “提示词” (Prompt) area, choose categories such as “规格尺寸” (Format and size), “产品场景” (Product scene), “表现细节” (Appearance details), “光线风格” (Lighting style), “构图与留白” (Composition and space), “材质工艺” (Material and craft), and “外贸电商规范” (E-commerce requirements). Then choose the aspect ratio, resolution, and other output options before adding the task to the queue.

### 5. Review and manage results

- “创作预览” (Creation preview) on the right shows generated results. Available actions include select, inspect details, copy, download, edit, favorite, and delete.
- “历史作品” (History) shows previous results.
- “收藏夹” (Collections) shows favorited results.
- “任务队列” (Task queue) shows waiting tasks.

## Run from source

1. Install Node.js and npm.
2. Run `npm install` in the repository root.
3. Run `npm start` for development.
4. Run `npm run build:win` to create a Windows installer.

## Download

- [Download ImageStudio-Setup-21.0.0.exe](https://github.com/x787699251/Inspiration-Canvas/releases/tag/v21.0.0)
- [Browse source code](https://github.com/x787699251/Inspiration-Canvas/tree/main/src)

[切换到中文](README.md)
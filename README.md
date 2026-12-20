<h1 align="center">
  <img src="docs/project-overview/assets/lyle-web.webp" width="100%" alt="Lyle Web">
</h1>

<p align="center">
  <strong>Lyle 个人助理的网页端</strong><br>
  在对话中编辑文档、管理知识库和跟进任务。基于 Vue 3、TypeScript 和 Pinia 构建。
</p>

<p align="center">
  <a href="#快速开始">快速开始</a> ·
  <a href="#功能与源码">功能与源码</a> ·
  <a href="docs/development.md">开发指南</a> ·
  <a href="https://github.com/luckzll/lyle-backend-java#readme">Java 后端</a> ·
  <a href="https://github.com/luckzll/lyle-ai-service-python#readme">AI 服务</a>
</p>

## 从周会纪要到一份周报

登录后，在聊天里附上周会纪要，试着这样提问。

> 把这份纪要整理成周报，分为本周进展、阻塞项和下周计划。没有明确负责人的事项标为待确认。

<p>
  <img src="docs/project-overview/assets/web-flow.gif" width="100%" alt="改写流程示意。选中周报中的一句话，预览精简建议，确认应用后下载 Word 文件。">
  <br><sub>文档编辑示意 · 选中、改写、确认应用，再下载新文件</sub>
</p>

1. **打开草稿**。点击回复里的文档卡片，在工作区里对照原对话编辑正文。
2. **只改一段**。选中「本周进展」里的一句话，点击「引用选区 / 全文提问」，请 Lyle 精简表述并保留截止时间。检查回复后点击「应用到引用范围」。
3. **下载周报**。可以恢复修改前的版本，也可以将定稿下载为 Word、PDF 或 Markdown 文件。

草稿和最近 20 个版本仅保留在当前页面，离开或刷新前请先下载。读取文件会把内容发送到解析服务，下载时由浏览器生成新文件。[查看文档格式和转换限制](docs/DOCUMENT_WORKSPACE.md)

## 功能与源码

<table>
  <thead>
    <tr><th width="96">功能</th><th>从哪里开始读</th></tr>
  </thead>
  <tbody>
    <tr>
      <td>流式对话</td>
      <td><a href="src/api/app.ts">接口层</a>分别接收回答片段、执行步骤和工具调用事件，<a href="src/views/ChatView.vue">聊天页</a>展示回答和进度。</td>
    </tr>
    <tr>
      <td>文档工作区</td>
      <td><a href="src/composables/useDocumentWorkspace.ts">草稿管理</a>跟踪引用范围和版本，<a href="src/domain/document-export.ts">导出模块</a>按格式生成文件。</td>
    </tr>
    <tr>
      <td>知识与记忆</td>
      <td>在<a href="src/views/KnowledgeBaseView.vue">知识库</a>查看文件入库状态，在<a href="src/views/MemoryView.vue">记忆页</a>核对、纠正或停用记忆。</td>
    </tr>
    <tr>
      <td>任务与自动化</td>
      <td>在<a href="src/views/DashboardView.vue">工作台</a>查看今日事项，从<a href="src/views/AutomationHomeView.vue">自动化</a>创建定时任务，在<a href="src/views/ExecutionCenterView.vue">执行中心</a>查看运行结果、确认或拒绝操作。</td>
    </tr>
  </tbody>
</table>

## 快速开始

建议使用 Node.js 22.19 或更新的 22.x 版本。在仓库根目录执行以下命令。

```bash
npm ci
npm run dev
```

打开 [本地首页](http://127.0.0.1:5173/)。开发服务器默认监听所有网卡，端口占用时以终端输出为准。

登录、聊天和文档解析需要后端服务。[Vite](vite.config.ts) 默认将 `/api` 请求转发到 `http://localhost:8080`。如需连接其他 Java 服务，在启动前设置环境变量 `LYLE_BACKEND_PROXY`。

## 本地验证

```bash
npm run test:unit
npm run build
```

构建命令先运行 `vue-tsc` 检查类型，再由 Vite 生成 `dist/`。只想验证上面的草稿流程，可以单独运行 [工作区测试](tests/unit/document-workspace.spec.ts)。

```bash
npx vitest run tests/unit/document-workspace.spec.ts
```

[开发与测试指南](docs/development.md) · [设计规范](docs/V4.2-DESIGN-SYSTEM.md) · [路由配置](src/router/index.ts)

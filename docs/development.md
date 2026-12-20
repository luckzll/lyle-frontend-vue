# Lyle Web 开发与测试指南

[返回首页](../README.md)

## 工程约定

- [设计变量](../src/design/)定义颜色、间距、焦点和减少动态效果的规则。新组件使用语义变量，旧页面兼容样式保留在 [styles.css](../src/styles.css)。
- [基础组件](../src/components/ui/)、[反馈组件](../src/components/feedback/)和[布局组件](../src/components/layout/)负责通用交互。[业务组件](../src/components/domain/)封装自动化、确认、结果和状态展示。
- [应用外壳](../src/app/)组织导航和页面容器。[路由](../src/router/index.ts)声明登录要求与管理员权限，服务端仍需独立校验权限。
- [接口适配器](../src/api/adapters/)整理页面所需的数据。[Pinia](../src/stores/)用于跨页面共享状态，列表、筛选和抽屉状态优先留在页面内。

## 数据处理

- [工作区状态](../src/stores/workspace.ts)在内存中传递一次性聊天正文和自动化意图。聊天跳转自动化时，URL 携带一次性 `handoffId`，接收页读取意图后移除该参数。一次性聊天跳转只将意图和项目标识写入 `sessionStorage`，消费后清除。
- [聊天元数据处理](../src/domain/chat-safety.ts)按字段筛选和脱敏。新增工具返回值时同步检查[历史记录还原](../src/domain/chat-history.ts)路径。
- 本地偏好只保存侧栏折叠等界面状态。产品事件使用已允许的事件名和元数据，避免写入聊天、任务、文件正文、凭据或原始执行记录。

## 类型检查和依赖审计

```bash
npx vue-tsc --noEmit
npm run test:unit
npm run build
npm run audit:dependencies
npm run audit:dependencies:production
```

完整审计包含开发和测试依赖，中等及以上漏洞会使命令失败。生产审计排除开发依赖，失败阈值为高危。具体配置见 [package.json](../package.json)。

## 浏览器测试

[Playwright 配置](../playwright.config.ts)默认在 4173 端口启动测试服务器。首次运行 Chromium 用例前，先安装对应浏览器。

```bash
npx playwright install chromium
npx playwright test tests/e2e/v42-core-workflows.spec.ts --project=chromium
```

以下用例使用模拟接口，可按需选择执行。

| 关注点 | 用例 |
| --- | --- |
| 工作台与导航 | [v42-dashboard-shell](../tests/e2e/v42-dashboard-shell.spec.ts) |
| 核心操作 | [v42-core-workflows](../tests/e2e/v42-core-workflows.spec.ts) |
| 自动化与确认 | [v42-execution-automation](../tests/e2e/v42-execution-automation.spec.ts) |
| 移动端 | [v42-mobile-critical](../tests/e2e/v42-mobile-critical.spec.ts) |
| 任务异常恢复 | [v42-tasks-resilience](../tests/e2e/v42-tasks-resilience.spec.ts) |
| 视觉回归 | [v42-visual-regression](../tests/e2e/v42-visual-regression.spec.ts) |
| 无障碍 | [v42-core-accessibility](../tests/e2e/v42-core-accessibility.spec.ts) |

部分视觉基线按操作系统区分。执行 `npm run test:e2e` 前，用 `npx playwright install` 安装配置中的全部浏览器，并准备好集成用例依赖的 Java 和 Python 服务。

## 账户与用量集成测试

`npm run test:e2e:v64-real` 调用 [Bash 脚本](../scripts/run-v64-real-e2e.sh)启动前端、Java 和 Python 服务，覆盖会话轮换、重放撤销、账户隔离、额度和管理员权限。运行前确认以下条件。

- 将 `backend-java` 和 `ai-service-python` 与本仓库放在同一父目录，在 Python 项目中准备好 `.venv312`。
- 准备 Bash、Maven、Java、MySQL 客户端、PostgreSQL 的 `createdb` 和 `dropdb`、curl 和 Chromium。
- 连接有建库和删库权限的本地测试实例。脚本创建临时 MySQL、PostgreSQL 数据库，执行 Flyway 和 Alembic 迁移，并在退出时清理测试服务、数据库及临时文件。

历史资料可查阅 [V4.2 页面清单](V4.2-PAGE-INVENTORY.md)和 [V4.2 发布说明](../V4.2_RELEASE_NOTES.md)。

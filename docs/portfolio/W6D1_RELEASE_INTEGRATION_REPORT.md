# W6-D.1 正式维护分支与发布整合

整合分支为 `review/portfolio-v21-release`，由核实的 `origin/master` 提交 `e5484169269d6be570a676e27b0bbcaa3e6647dc` 建立。V2.0 实际已上线的源码候选为 `aea4593ed1b1b08541405abc41013be419abfcc7`。Analytics 工作树的分支也基于该候选，其 30 个已批准 W6-A/B/C 变更通过明确文件列表导入，原工作树保留。[Draft PR #1](https://github.com/joopererer/joopererer.github.io/pull/1)

| 提交 | 内容 |
| --- | --- |
| `d83ca14` | 引入已签收的 V2.0 源码提交历史、PR 检查和冻结制品清单。 |
| `787ef71` | 引入 Analytics、三语隐私说明、业务事件与 W6 验收测试及报告。 |
| `384ed47` | 日常发布工作流、制品完整性检查、失败关闭测试，以及 README、维护、统计和发布文档。 |
| 本报告所在提交 | 补充验收证据。 |

项目 README 保留在仓库，W4 实际归档、七文件旧站回滚包与验收证据留在既有归档位置。项目公开素材随源码纳入，发布归档、构建目录、截图输出、临时文件与凭证留在 Git 之外。

## 发布和审批

PR 和普通推送都运行只读的 Linux CI，分别验证 Analytics 两种配置。独立发布工作流只接受正式仓库在 `refs/heads/master` 的首次手动运行，核对检出的 HEAD 与 `github.sha`。Action 固定至提交 SHA，生产部署共用并发组，运行中的部署不会被后续请求取消。

`deploy` 与 `analytics_enabled` 均为独立布尔输入，默认 `false`。前者控制是否申请生产部署，后者只控制构建。生产启用统计还需维护者完成账户及三语文案确认，并核对同一受审提交的 `PORTFOLIO_ANALYTICS_APPROVED_SHA`。只读复核 `github-pages` 环境 ID 为 `13276129309`，仅允许 `master`，审批人为 `joopererer`，管理员不可绕过。

每次构建验证公开文件范围、统计模式、五项保护文件以及已核准的素材和 PDF，并生成路径、字节数与 SHA-256 清单。上传保留隐点文件。从本次运行实际分配的 Artifact ID 下载 ZIP，验证原摘要、内层 TAR 及全量文件树。短暂不可见和临时网络错误有界重试。鉴权、归属、摘要及归档异常失败关闭。部署前同时核对本运行的审批记录与唯一同名 Artifact 的 ID、归属、有效期和 ZIP 摘要。

## 本地和远程验证

在独立干净克隆使用锁定的 Node 24.19.0、npm 11.17.0 重新安装并验证整合提交。两种生产配置均为 **45 条内容路由、46 个页面（含 404）、119 项制品文件**。相对 V2.0 的 115 项，新增三份隐私页和 `portfolio/analytics.js`，无删除。两种新构建只有 45 个内容 HTML 文件的字节不同，404 与静态资源一致。

| 检查 | 结果 |
| --- | --- |
| 类型与单元测试 | 32 个文件类型检查通过。原有 17 项单元测试、2 项 YAML 工作流守卫测试、6 项 Python 制品测试通过。 |
| 两种构建 | 预览、默认关闭和显式启用的本地测试构建，以及对应路由与 SEO 集成检查通过。两份本地 TAR 均通过逐文件验证，错用统计模式会拒绝生成清单。 |
| Chromium 拦截测试 | 三语隐私说明及偏好、首访同意和撤回、跨标签页同步、33 个项目详情、14 个 CTA 映射、图库、视频和五份 PDF 预览及下载通过。统计脚本被拦截、收集端离线和返回 503 的降级通过。收集请求均由测试拦截。 |
| 桌面及模拟移动 | 四个视口、两种主题、45 条路由共 360 次页面检查通过，另验证无 JS 三语导航、项目筛选、键盘与触摸图库、视频和简历。回归完成后重建默认关闭的本地产物并再次通过 119 项制品校验。 |
| 保护文件及简历 | CNAME、.nojekyll、App Links JSON、两份 EasySave HTML 和五份公开 PDF 在两种模式下均匹配 W4 字节数与 SHA-256。 |
| 历史回滚证据 | V2.0 原 TAR 的 115 项清单复验通过，实际 ZIP、原 TAR 与迁移前七文件回滚包均匹配历史 SHA-256。 |

| CV ID | 字节数 | 两种模式的实际 SHA-256 |
| --- | ---: | --- |
| `general-en` | 48075 | `252530306b2282bf22669cea0643be5af77ca7e2705447c2df7ad8dbc4296ab6` |
| `general-zh` | 505473 | `9b7367b8a02588d2e40fd39d493f22dddc6ccfc4848d32c2f25bc0939629e788` |
| `mobile` | 43931 | `7657c26d425f96b29293258fec3a4506a151a0f5bc2d8acb25db374cf287b0c9` |
| `systems` | 27980 | `44fb33974691d5f94b3a8782683eba9bf6925420315f50b3f21a2a1d981f1e3e` |
| `web` | 27666 | `71df54970d7e9448fd009d43dc12bb49ad18abccd7d7c038e8c279a4b8629506` |

| Ubuntu 24.04 CI | 统计关闭 | 统计启用 |
| --- | --- | --- |
| 审查分支 push [51490503273](https://github.com/joopererer/joopererer.github.io/actions/runs/51490503273) | 通过 | 通过 |
| Draft PR [51490555433](https://github.com/joopererer/joopererer.github.io/actions/runs/51490555433) | 通过 | 通过 |

上述两次 CI 验证发布实现提交 `384ed470adf1289e614f1779577bd078560be1fb`，严格使用锁定 Node 24.19.0 和 npm 11.17.0。日常发布入口还通过了 YAML 结构、shell 语法与本地模拟错误验证。发布工作流的 GitHub 制品上传和环境审批待合并后的受授权运行验证。[PR 当前检查](https://github.com/joopererer/joopererer.github.io/pull/1/checks)

## 发布、关停和回滚

最终操作步骤见[发布与回滚](../RELEASE.md)。人工合并后，先从已审查的 `master` 做仅构建验证。正式发布另行授权，通过环境审批发布该运行已验证的包。若只需关停 Analytics，以 `analytics_enabled=false` 构建并审批上线关闭版，保留 V2.1 的三语隐私设置和其他功能。

完整回滚先核对上一稳定版的来源仓库、Run、Artifact、Deployment、归档摘要和原清单。经另行审查的专用受保护恢复运行，使用原始 TAR 原字节作为该次运行自己的制品，并重新验证其摘要、文件树和审批记录。日常发布入口目前只构建当前 `master`，历史制品恢复是待授权实施的方案，没有其他运行制品的静默回退。V2.0 生产 Run `51350942111`、Artifact `17669717798`、Deployment `8793085062` 的摘要留在[发布手册](../RELEASE.md)。

## 启用统计前的交接

维护者仍需确认实际 Umami Hobby 账户、Website ID、网站域名、存储地区、保留期限、适用条款与 DPA 版本，并配置私有简体中文 Board。确认数据处理负责人及现有公开邮箱是否用于数据权利请求，再同步三语隐私说明。真机复核清单沿用 W6-C。[统计配置与 Dashboard](../ANALYTICS.md) · [W6-C 验收及真机清单](W6C_DASHBOARD_PRIVACY_REPORT.md)

本轮只推进审查分支和 CI。未合并、未触发正式发布流程，正式统计保持关闭。原生产 Deployment `8793085062` 仍为成功，Pages Source、DNS、域名与 HTTPS 配置未修改。

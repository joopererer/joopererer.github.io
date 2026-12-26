# Portfolio 日常发布与回滚

这套流程在发布整合 PR 经人工合并后生效。发起前确认目标是已审查的 `master`，并确认 GitHub Pages 环境仍只接受 `master`、审批人仅为 `joopererer`、管理员不可绕过。PR 和普通推送只运行检查。[GitHub 手动工作流](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)

## 仅构建和正式候选

在 Actions 中对 `Portfolio Pages release` 选择 `master`，或在已授权的时点使用以下命令做仅构建验证。

```sh
gh workflow run portfolio-release.yml --ref master -f deploy=false -f analytics_enabled=false
```

| 输入 | 默认 | 生效位置 |
| --- | --- | --- |
| `deploy` | `false` | 仅显式设为 `true` 才请求 `github-pages` 审批。 |
| `analytics_enabled` | `false` | 仅控制构建变量 `PUBLIC_ANALYTICS_ENABLED`。可用 `deploy=false` 构建启用模式作测试。 |

每次运行以其 `github.sha` 检出源码。工作流生成路径、字节数、SHA-256 清单，校验公开文件范围与统计模式，将隐点文件一并打包。从同一次运行按实际 Artifact ID 下载 ZIP，验证摘要及 TAR 文件树。临时错误有界重试。鉴权、归属、摘要和文件树异常均终止。失败后新发起一次人工运行，已部署过的运行也用同样规则。保留 `github-pages` 和 `pages-release-evidence` 两个 Artifact 的用途区别。前者是实际可部署包，后者含清单和 `release.json`。

正式发布需另外获授权。触发前核对 `master` SHA 与 PR 审查记录。通常选择 `deploy=true`、`analytics_enabled=false`。确需正式启用统计时，先确认 Umami 账户、存储地区和期限、三语隐私联系人及文案，取得明确授权，并在 `github-pages` 环境将 `PORTFOLIO_ANALYTICS_APPROVED_SHA` 设为该次已审查的完整提交 SHA。随后才请求两个开关均为 `true` 的发布。环境审核者核对当前运行、制品摘要和两项输入后审批。部署作业会读取同一运行的审批记录并再次核对唯一同名 Artifact 的 ID 和 ZIP 摘要。

成功后记录运行、Commit、Artifact 和 Deployment ID，以及 ZIP、TAR 与清单摘要。检查三语、隐私页、五份 PDF、EasySave、App Links、www 跳转、独立项目入口和 sitemap。把已验证的实际 ZIP、原始 TAR、`release.json`、逐文件清单及验收证据放到受控长期存储，覆盖 Actions 的有限保留期。当前 Pages 制品保留 7 天，证据保留 30 天。

## 独立关闭 Analytics

经授权后，选择仍有 Portfolio V2.1 功能的已审查 `master` 提交，手动以 `analytics_enabled=false` 构建。先检查关闭版，确认三语隐私页仍提供撤回入口，统计脚本没有被加载，再按正常流程请求部署并审核同一运行。已另存的关闭版可作为恢复备选。这个流程通过发布关闭版生效。

## 完整回滚

从当前版本退回上一稳定版时，选择该版实际生产归档和相应发布证据。复核来源仓库、成功的 Run ID 与 Deployment ID、原 Artifact ID、原 ZIP 和 TAR SHA-256，以及原逐文件清单。

```sh
sha256sum verified-original-artifact.zip artifact.tar original-SHA256SUMS.json
python3 scripts/verify-pages-archive.py artifact.tar original-SHA256SUMS.json
```

V2.0 有单独的恢复模式，先在 `master` 手动选择 `restore_v20=true`、`deploy=false`、`analytics_enabled=false` 演练。默认只使用代码锁定的 W4 原运行与 Artifact。原 Artifact 过期后，维护者可经授权把原始 ZIP 保存在同仓库受控的 Release 资产中，并明确填写 `restore_archive_asset_id`。两种来源是互斥选择，下载失败会停止。恢复代码核对原 ZIP、TAR 和清单摘要及全量文件，将原始 `artifact.tar` 保持原字节上传为当前运行自己的 `github-pages` Artifact，再下载和验证当前运行实际上传的 ZIP 与 TAR。

真正需要回滚时，另行授权新的恢复运行，显式选择 `deploy=true` 并审查同一运行的制品和 `restore-source.json`。仍使用原 `github-pages` 环境及审批记录验证。V2.0 的恢复模式拒绝 `analytics_enabled=true`。正常构建模式拒绝提供恢复资产 ID。恢复后记录新 Deployment ID 并重跑保护路径和静态文件验收。

截至 W6-D.1，已上线的 V2.0 证据为 Run `51350942111`、Artifact `17669717798`、Deployment `8793085062`。实际 ZIP SHA-256 为 `af1a2a54d033c30d62b2a583080e920254e69b65fd72308072929a42b04b8629`，内层 TAR SHA-256 为 `7ad0b6ceb3c67d50a64b1e50474a82b88bee18bcce050568456afa86f1c8d91e`。迁移前七文件旧站归档另行保存。[V2.0 运行](https://github.com/joopererer/joopererer.github.io/actions/runs/51350942111) · [V2.0 原清单](portfolio/W4A1_PRODUCTION_SHA256SUMS.json)


## V2.1.1 正式生产记录（W6-G）

- Tag / Release：[`v2.1.1`](https://github.com/joopererer/joopererer.github.io/releases/tag/v2.1.1)（Asset ID `943968193`，`5,334,922` 字节）
- Source Commit：`f450b7bae8f627b7314fbfdcd45554b45ab6b431`
- Run ID / Deployment ID：`51881564157` / `8854208040`
- Artifact ID：`17885389379`（`github-pages`）· `17885743699`（`pages-release-evidence`）
- ZIP SHA-256：`4e231f7fc2542664b64f45e099074db4f792bd6d408985f3df3910c02b7ade14`
- TAR SHA-256：`31c4fe6270d8580d5e643aa3e001bf32890fc48753f0e4ada61efa1a8adb7ee1`
- 清单 SHA-256：`29c71081b2ef8eb51a1e45cb1b9e77f179373eb7a0023b3f188905755388bde7`
- V2.0.0 长期回滚资产：Release [`v2.0.0`](https://github.com/joopererer/joopererer.github.io/releases/tag/v2.0.0)（Asset ID `943782870`）

# dsh-skill-rules

[中文](README.md) · [English](README.en.md)

为 DeepSeek Harness 侧边栏增加一个 **“技能与规则”** 一级面板：

- **技能**：按来源列出当前会话实际可见的 skill，搜索、过滤、逐项开关，展开可看 `SKILL.md` 正文。
- **规则**：按加载顺序查看全局 / 项目 AGENTS.md 链，直接编辑保存，或创建缺失的 `AGENTS.md`。

## 安装

要求：DeepSeek Harness `>= 0.2.2-rc.5`，Node.js `>= 22`。

从 GitHub 安装：

```bash
dsh plugin --profile desktop add github:Shaws414/dsh-skill-rules
```

装完打开 **插件** 页确认 `dsh-skill-rules` 已启用，刷新页面后侧边栏出现「技能与规则」图标。之前装过本地版本先移除：

```bash
dsh plugin --profile desktop remove dsh-skill-rules
```

从本地目录安装（开发用）：在 DSH 的 **Plugins → Add plugin** 中选择本目录，或让 Agent 调用 `plugin_manager` 的 `install_bundle`，目标填本目录的绝对路径。

客户端与 Host 都会随插件激活，不需要重启。

## 上传到 GitHub

- [docs/UPLOAD.md](docs/UPLOAD.md)：网页版建仓库并上传；
- [docs/API-UPLOAD.md](docs/API-UPLOAD.md)：`github.com` 很慢时，用 `scripts/publish-github.mjs` 走 `api.github.com` 发布。

## 开关是怎么实现的

DSH 没有“技能启用列表”配置，技能可见性由 `SKILL.md` frontmatter 的两个官方字段控制：

```yaml
disable-model-invocation: true   # 不进入模型目录
user-invocable: false            # 不进入 / 斜杠菜单
```

面板启用时删除这两个键（默认即允许），停用时写 `true/false`。

对于打包在 `app.asar` 里、但仍能被用户目录覆盖的只读技能，面板会在 `~/.dsh/skills/<name>/` 放一个同名的停用占位。按 `dsh-skill-filesystem` 的优先级，用户目录（rank 400）覆盖内置目录（rank 600），因此这些技能会被隐藏；启用时删除占位。占位目录带 `.dsh-skill-rules.json` 标记，面板只会清理自己创建的占位。

由插件在运行时注册、没有文件路径的技能（例如 `office`、`office-docx` 等）无法单独停用：它们既没有可写文件，也无法用用户目录占位覆盖。面板会把它们标为只读并说明原因。

## AGENTS.md 到底在哪

不是单个文件，而是一条链：

- 全局：`~/.dsh/AGENTS.md`，然后 `~/.agents/AGENTS.md`。
- 项目：从项目根（最近含 `.git` 的祖先，否则当前目录）到当前工作目录，逐级读取 `AGENTS.md`、`CLAUDE.md`、`AGENTS.local.md`、`CLAUDE.local.md`。

所以它既不是“每会话一份”，也不是“只在工作区”：用户级文件对所有工作区生效，项目级文件按目录层级叠加。面板会把这条链按实际顺序列出来。

## 生效时机

- 技能开关：下一轮对话重新读取技能目录时生效。
- AGENTS.md 保存：新会话必然生效；当前会话要等下一次成功的文件读取/编辑或恢复会话。

## 限制

- 运行时注册且无文件路径的 skill 不能停用。
- 不删除规则文件，只编辑内容。
- 规则文件上限 1 MiB。
- 项目根识别只认 `.git`。

## 文件

- `index.js` — Host：技能目录读取、frontmatter/占位切换、AGENTS.md 链读写、`/skill-rules/api`。
- `client.js` — 浏览器：侧边栏入口和主面板。
- `cordis.patch.yml` — bundle 插入。
- `locale/*.json` — 插件列表标题、描述和详情页入口。
- `docs/DETAIL.md` — 补充说明（插件详情页未配置 `meta.detail`，展示的是本 README）。

## License

MIT

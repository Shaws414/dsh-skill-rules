# 上传到 GitHub（网页版）

这份指南假设你从没用过 GitHub。全程只需要浏览器。

> 如果 `github.com` 打开或上传很慢，改用 [API-UPLOAD.md](API-UPLOAD.md)：它只依赖 `api.github.com`。

## 0. 账号

1. 打开 <https://github.com> 注册并验证邮箱；
2. 登录后头像菜单里显示用户名，本仓库按 `Shaws414` 配置；
3. 建议先在 **Settings → Emails** 勾选 **Keep my email addresses private**。这样之后的提交都用 `…@users.noreply.github.com`，真实邮箱不会出现在公开历史里。

## 1. 仓库地址

`package.json` 的 `repository`、`homepage`、`bugs` 以及 README 里的安装命令已经指向 `Shaws414/dsh-skill-rules`，通常不用改。

只有换用户名或仓库名时才需要同步修改这四处，以及 README 里的 `github:...`。

## 2. 新建仓库

1. 右上角 **+** → **New repository**；
2. Repository name 填 `dsh-skill-rules`；
3. 选 **Public**（私有仓库安装时需要额外配置 token）；
4. **不要**勾选 "Add a README file"、"Add .gitignore"、"Choose a license"——仓库里已经有了；
5. 点 **Create repository**。

## 3. 上传文件

1. 在空仓库页面点 **uploading an existing file**；
2. 打开本地的 `dsh-skill-rules` 文件夹，选中里面的文件和文件夹（不是外层文件夹本身）；
3. 确认 `package.json`、`index.js`、`client.js`、`README.md` 直接在仓库根目录，不能多套一层；
4. 底部 Commit 填 `init: dsh-skill-rules 0.1.0`，点 **Commit changes**。

网页上传会把选中的文件都放在根目录，`locale/`、`scripts/` 这类子目录里的文件要用 **Add file → Create new file** 指定路径，或者直接走 [API-UPLOAD.md](API-UPLOAD.md)。

不要上传 `.git/`、`node_modules/`、`*.tgz` 或本地缓存；`.gitignore` 已经挡住常见情况。

## 4. 加标签（可选）

仓库首页右侧 **About** 齿轮 → Topics：

```
dsh-plugin
deepseek-harness
dsh
sidebar
skill
agents-md
```

## 5. 在 DSH 里安装

```bash
dsh plugin --profile desktop add github:Shaws414/dsh-skill-rules
```

装完打开 **插件** 页确认 `dsh-skill-rules` 已启用，刷新页面后左侧栏出现「技能与规则」图标。

之前装过本地版本，先移除再装：

```bash
dsh plugin --profile desktop remove dsh-skill-rules
```

## 6. 以后怎么更新

- 网页：点开文件 → 铅笔图标 → 提交；或者重新拖拽覆盖；
- 本机：改完文件后运行 `node scripts/publish-github.mjs`，会在 GitHub 上追加一个提交。

> 本目录里的 `git log` 只是本机存档，与 GitHub 上的提交是两条独立的线。更新统一走脚本，不要直接 `git push`。

## 7. 常见问题

| 问题 | 原因 / 解决 |
| --- | --- |
| 安装报 "no package.json" | 文件被套了一层文件夹，`package.json` 必须在仓库根目录 |
| 装完侧栏没有入口 | 插件没启用，或页面没刷新 |
| 私有仓库安装失败 | 需要 GitHub token；先用 Public |
| 想发 npm | 先 `npm login`，补 `publishConfig` 后 `npm publish`（本仓库目前只走 GitHub 安装） |

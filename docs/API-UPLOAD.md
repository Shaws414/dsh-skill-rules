# GitHub 很慢时：用 API 发布

`github.com` 的网页和 git 传输在部分网络下会很慢甚至超时，但 **`api.github.com` 通常仍然可用**。这份说明用 REST API 完成建仓库 + 上传，不需要打开仓库页面，也不需要 `git push`。

## 1. 创建 Token

1. 浏览器打开 <https://github.com/settings/tokens/new>；
2. Note 填 `dsh-skill-rules publish`，Expiration 选 7 天或 30 天；
3. 勾选 scope **`repo`**（公开仓库用 `public_repo` 也够）；
4. 点 **Generate token**，复制 `ghp_` 开头的字符串（只显示一次）。

> Token 等同于密码：不要发到聊天里、不要提交进仓库。用完可以在同一页面 Revoke。

## 2. 运行发布脚本

在仓库目录打开终端。

PowerShell：

```powershell
$env:GITHUB_TOKEN="ghp_你的token"
node scripts/publish-github.mjs
```

cmd：

```bat
set GITHUB_TOKEN=ghp_你的token
node scripts/publish-github.mjs
```

bash：

```bash
GITHUB_TOKEN=ghp_你的token node scripts/publish-github.mjs
```

也可以把 token 单独存成一行文本，脚本会自动读取，避免写进命令历史：

```text
%USERPROFILE%\.dsh-github-token
```

```bash
node scripts/publish-github.mjs
```

脚本会：

1. 校验 token，从 `package.json` 的 `repository.url` 读出 `Shaws414/dsh-skill-rules`；
2. 仓库不存在就创建（Public，带 description，不自动初始化）；
3. 上传目录下所有文件，自动跳过 `.git`、`node_modules`、`*.tgz`、日志；
4. 生成 tree、commit，创建或更新 `main` 分支；
5. 设置 homepage 和 Topics（失败只警告，不影响发布）。

成功后会打印：

```
Published: https://github.com/Shaws414/dsh-skill-rules
Commit: <sha>
Files: 19
```

仓库已存在时再次运行会**追加一个新提交**，适合日常更新。

提交作者统一写成 `<账号ID>+<用户名>@users.noreply.github.com`，真实邮箱不会出现在提交历史里。

可选环境变量：

| 变量 | 作用 |
| --- | --- |
| `GITHUB_OWNER` / `GITHUB_REPO` | 覆盖 owner / 仓库名 |
| `GITHUB_BRANCH` | 目标分支，默认 `main` |
| `GITHUB_PRIVATE=1` | 创建私有仓库 |
| `GITHUB_COMMIT_NAME` / `GITHUB_COMMIT_EMAIL` | 覆盖提交作者 |

## 3. 在 DSH 里安装

```bash
dsh plugin --profile desktop add github:Shaws414/dsh-skill-rules
```

这一步走 `git clone`（`github.com`），如果本机网络仍然很慢，可以：

- 直接用本地目录安装（开发时最省事）：`dsh plugin --profile desktop add <本目录的绝对路径>`；
- 或发到 npm 后 `dsh plugin add dsh-skill-rules`，走 npm registry。

## 常见错误

| 报错 | 原因 |
| --- | --- |
| `401 Bad credentials` | token 复制不完整或已过期 |
| `403 Resource not accessible` | token 没有 `repo` scope |
| `404 Not Found`（建仓库时） | 组织名写错，或 token 无权在该组织建仓 |
| `422 Reference already exists` | 分支状态异常；确认 `GITHUB_BRANCH` |

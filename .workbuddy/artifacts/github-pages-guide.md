# GitHub Pages + 自定义域名 chengguanzhao.com 手动操作手册

> 适用对象：首次部署、不熟悉 GitHub 的同学
> 目标：把「程冠肇个人主页」发布到 `https://chengguanzhao.com`
> 当前进度：代码本地已就绪，`build/CNAME` 已自动生成为 `chengguanzhao.com`，只差「推到 GitHub + 后台开关 + DNS」三步。

---

## 前置确认（你现在已经有的东西）

| 项目 | 状态 |
|------|------|
| 本地项目路径 | `/Users/cccgz/Desktop/程冠肇的网站` |
| 自动构建脚本 | `freeze.py` 已配置好，会生成 `build/` 并写入 `CNAME` |
| GitHub Actions 工作流 | `.github/workflows/deploy.yml` 已存在，push 到 `main` 自动部署 |
| 自定义域名 | 已在 `site.yaml` 设为 `chengguanzhao.com` |

---

## 第一部分：把项目推送到 GitHub

### 第 1 步：在 GitHub 上新建仓库
1. 打开 https://github.com ，登录你的账号。
2. 右上角点 **「+」→「New repository」**。
3. 填写：
   - **Repository name**：随便起，比如 `chengguanzhao-home`（这是仓库名，不影响你的域名 `chengguanzhao.com`）。
   - **Description**（可选）：程冠肇个人主页。
   - **Visibility**：选 **Public**（免费且能正常用 GitHub Pages；Private 现在也支持，但建议 Public 省心）。
   - **不要**勾选 "Add a README file" / "Add .gitignore" / "Choose a license"（项目里已经有了，避免冲突）。
4. 点 **「Create repository」**。
5. 创建后会看到一个快速上手页面，**复制里面的仓库地址**（形如 `https://github.com/你的用户名/chengguanzhao-home.git`）。

### 第 2 步：在本地终端推送代码
打开 macOS 终端（Terminal），逐行粘贴执行：

```bash
cd /Users/cccgz/Desktop/程冠肇的网站

# 初始化（如果之前没初始化过；若提示已存在可跳过此句）
git init

# 关联远程仓库，把下面 URL 换成你刚复制的地址
git remote add origin https://github.com/你的用户名/chengguanzhao-home.git

# 添加所有文件
git add .

# 提交
git commit -m "初始提交：程冠肇个人主页"

# 推送到 main 分支
git branch -M main
git push -u origin main
```

> 第一次 push 会弹窗让你输入 GitHub 账号密码——**密码处要填 Personal Access Token（不是登录密码）**。
> 获取 Token：GitHub 右上角头像 → **Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token**，勾选 `repo` 权限，生成后**复制保存好**（只显示一次）。

推送成功后，回到 GitHub 仓库页面刷新，就能看到项目文件了。

---

## 第二部分：启用 GitHub Pages（GitHub Actions 方式）

1. 进入你的 GitHub 仓库页面。
2. 点顶部的 **「Settings」**（仓库设置，不是账号设置）。
3. 左侧菜单拉到最下面，点 **「Pages」**。
4. 在 **「Build and deployment」→「Source」** 处，下拉选择 **「GitHub Actions」**。
   - 选这个是因为你项目里已经有 `deploy.yml` 工作流，GitHub 会自动识别并用于发布。
   - **不要**选 "Deploy from a branch"。
5. 选择后页面会提示已启用，无需其他配置。

> 此时 GitHub 会自动读取 `main` 分支上的 `deploy.yml`，首次触发一次部署（见第三部分验证）。

---

## 第三部分：绑定自定义域名 chengguanzhao.com

1. 仍在 **Settings → Pages** 页面。
2. 找到 **「Custom domain」** 输入框，填入：
   ```
   chengguanzhao.com
   ```
3. 点 **「Save」**。
   - 因为你的 `build/CNAME` 已经是 `chengguanzhao.com`，GitHub 会匹配成功。
   - 保存后会出现一个 **「Enforce HTTPS」** 的勾选框（一开始可能是灰色/未勾选，等 DNS 生效后才能勾，见第五部分）。
4. 保存后 GitHub 会在仓库根目录自动维护一个 `CNAME` 文件（和你 freeze 生成的那个内容一致），**不要手删**。

---

## 第四部分：在域名注册商后台配置 DNS

你要去**买域名的地方**（阿里云/腾讯云/GoDaddy/Namecheap 等）操作。以下以通用界面为例：

1. 登录你的域名注册商控制台，找到 **「域名解析 / DNS 解析 / DNS Management」**。
2. 进入 `chengguanzhao.com` 的解析设置页。
3. 添加 **4 条 A 记录**（主机记录填 `@`，代表根域名）：

| 记录类型 | 主机记录 | 记录值（IPv4 地址） | TTL |
|----------|----------|----------------------|-----|
| A | @ | 185.199.108.153 | 默认(10分钟) |
| A | @ | 185.199.109.153 | 默认(10分钟) |
| A | @ | 185.199.110.153 | 默认(10分钟) |
| A | @ | 185.199.111.153 | 默认(10分钟) |

> 如果表里已有旧的 `@` 的 A 记录（比如指向某个虚拟主机），**先删掉旧的**，再添加上面 4 条，避免冲突。
> 这是根域名（apex）的标准做法，**用 A 记录而不是 CNAME**。

（可选）如果你还想让 `www.chengguanzhao.com` 也指向这里，再加一条：
| 记录类型 | 主机记录 | 记录值 | TTL |
|----------|----------|--------|-----|
| CNAME | www | 你的用户名.github.io. | 默认 |

---

## 第五部分：等待生效 + 开启 HTTPS

1. **DNS 生效时间**：通常几分钟到几小时（最长 48 小时，多数情况 10 分钟内）。
2. 回到 GitHub **Settings → Pages**，观察 **Custom domain** 下方：
   - 原来可能显示 `Not yet verified` 或黄色警告。
   - DNS 生效后，会变为 **「✓ DNS check successful」**（绿色）。
3. 出现绿色对勾后，**勾选「Enforce HTTPS」**，强制全站 HTTPS。
   - HTTPS 证书由 GitHub 用 Let's Encrypt **自动签发**，从 DNS 验证通过到证书就绪一般还要等 **十几分钟到 1 小时**，请耐心刷新页面查看。
4. 全部完成后，浏览器访问 **https://chengguanzhao.com** 即可看到你的主页。

---

## 验证部署是否成功

- 在 GitHub 仓库点顶部 **「Actions」** 标签，能看到一条名为 **「Deploy to GitHub Pages」** 的工作流记录：
  - 绿色 ✓ = 部署成功；
  - 黄色 ● = 进行中；
  - 红色 ✗ = 失败，点进去看日志（常见原因：依赖安装失败 / Python 版本问题）。
- 部署成功后，`https://你的用户名.github.io/仓库名/` 这个默认地址也能先访问（用来确认站点本身没问题），再切到自定义域名。

---

## 以后改内容怎么更新？

1. 在本地改好内容（比如改 `app/content/site.yaml`、换图片等）。
2. 重新生成静态文件（本地可选，GitHub 会自动跑，但本地跑能提前发现问题）：
   ```bash
   cd /Users/cccgz/Desktop/程冠肇的网站
   .venv/bin/python freeze.py
   ```
3. 提交并推送：
   ```bash
   git add .
   git commit -m "更新内容"
   git push
   ```
4. GitHub Actions 会自动重新构建并发布，通常 1–2 分钟上线。

> 换域名也同理：改 `site.yaml` 的 `custom_domain` → 提交推送 → 去 GitHub Pages 后台改 Custom domain → 改 DNS。

---

## 常见问题排查

| 现象 | 原因 / 解决办法 |
|------|----------------|
| 访问域名显示「域名未绑定 / DNS 解析错误」 | DNS 还没生效，或 A 记录填错/旧的没删。等 10 分钟再查；用 https://dnschecker.org 输入 `chengguanzhao.com` 看是否指向那 4 个 IP。 |
| GitHub Pages 显示 `Custom domain: not verified` | DNS 未正确生效。确认 4 条 A 记录都在、主机记录是 `@`、没有多余冲突记录。 |
| 网站能打开但地址栏不是小绿锁（HTTP） | 还没勾 Enforce HTTPS，或证书还在签发中。等 HTTPS 就绪后勾选即可。 |
| Actions 工作流红色失败 | 点进日志看报错；多半是 `pip install` 超时或 Python 版本。可在 `deploy.yml` 里把 `python-version` 改成 `"3.11"`（当前已是）。 |
| 页面样式/图片丢失 | 确认 `freeze.py` 生成的 `build/static/` 存在且完整；本地用 `python -m http.server` 在 build 目录自测。 |

---

## 一句话总结流程

**本地 push 到 GitHub → Settings→Pages 选 GitHub Actions → 填 Custom domain: chengguanzhao.com → 域名后台加 4 条 A 记录 → 等 DNS + 勾 Enforce HTTPS → 完成。**

# 程冠肇 · 个人主页

一个用 **Flask + Jinja2 + Three.js** 打造的 Premium 个人主页框架，设计干净、可维护，且**可以直接用 PyCharm 打开运行**。

## ✨ 框架亮点

- **零构建步骤**：CSS / JS 直接手写，Three.js 通过 CDN 引入，打开即跑，不需要 Node / 打包工具。
- **内容驱动**：所有文案、项目、链接都放在 `app/content/*.yaml`，改内容不碰代码。
- **Premium 设计系统**：玻璃拟态卡片、渐变光晕背景、明暗主题切换、滚动揭示动画、磁性按钮。
- **Three.js 英雄区**：轻量粒子星座背景，跟随鼠标视差，自动适配明暗主题，尊重「减少动效」偏好。
- **蓝图化结构**：`home` / `projects` / `contact` 各为独立蓝图，扩展页面非常清晰。
- **PyCharm 友好**：标准 Python 包结构 + `pyproject.toml`，一键识别为项目。

## 🚀 在 PyCharm 中运行

1. **打开项目**：PyCharm → `Open` → 选择本文件夹（`程冠肇的网站`）。
2. **建虚拟环境**：`Python Interpreter` → `Add Interpreter` → `Virtualenv`（Python 3.10+）。
3. **装依赖**：在 PyCharm 终端运行
   ```bash
   pip install -r requirements.txt
   ```
4. **运行**：右键 `run.py` → `Run 'run.py'`，控制台会打印访问地址（默认 `http://127.0.0.1:8000`），浏览器打开它即可。

> macOS 的 5000 端口常被「AirPlay 接收器」占用，所以默认用 8000。
> 也可用命令行：`python run.py`，或指定端口：`PORT=9000 python run.py`。
> 若端口被占用，框架会**自动切换到下一个空闲端口**，控制台会显示实际地址。

## 🎨 怎么改成你自己的

| 想改什么 | 改哪个文件 |
| --- | --- |
| 名字 / 简介 / 邮箱 / 社交链接 | `app/content/site.yaml` |
| 项目列表 | `app/content/projects.yaml` |
| 配色 / 主题 | `app/static/css/style.css` 顶部的 `:root` 变量 |
| 新增页面 | 在 `app/blueprints/` 新建蓝图并在 `app/__init__.py` 注册 |
| 英雄区粒子效果 | `app/static/js/hero.js` |

## 📁 项目结构

```
程冠肇的网站/
├── run.py                 # 开发入口（PyCharm 直接运行）
├── wsgi.py                # 生产 WSGI 入口
├── freeze.py              # 冻结成静态站（python freeze.py → ./build）
├── requirements.txt
├── pyproject.toml
├── app/
│   ├── __init__.py        # 应用工厂
│   ├── config.py          # 配置
│   ├── blueprints/        # 页面：home / projects / contact
│   ├── utils/content.py   # 加载 YAML 内容
│   ├── templates/         # Jinja2 模板（base + 各页）
│   ├── static/            # css / js（含 Three.js 英雄区）
│   └── content/           # ✏️ 你的内容数据（YAML）
└── README.md
```

## 🌐 部署

生产环境用任意 WSGI 服务器，例如：

```bash
pip install gunicorn
gunicorn wsgi:app -b 0.0.0.0:8000
```

记得通过环境变量设置 `SECRET_KEY`。

## 📦 发布成静态站（推荐 · 零成本 · 加载快）

把整套站点冻结成纯 HTML/CSS/JS，部署到任意免费静态托管即可。一条命令生成：

```bash
pip install -r requirements.txt
python freeze.py        # 输出到 ./build
```

`build/` 里的文件可直接上传到 GitHub Pages / Netlify / Vercel / 腾讯云 COS / CloudStudio 等。

### 方式一：GitHub Pages（最稳，免费永久）

1. 把项目推到 GitHub 仓库。
2. 本仓库已包含 `.github/workflows/deploy.yml`：推送 `main` 分支会自动冻结并发布。
3. 仓库 `Settings → Pages → Build and deployment → Source` 选 **GitHub Actions**。
4. 稍等片刻，访问 `https://<用户名>.github.io/<仓库名>/`。

> 想用根域名（不带仓库名）就建一个 `<用户名>.github.io` 仓库，或在 Pages 里绑定自定义域名。

### 方式二：Netlify / Vercel（拖拽即上线）

- **Netlify**：把 `build/` 文件夹直接拖到 [app.netlify.com/drop](https://app.netlify.com/drop)；或连仓库，已配好 `netlify.toml`。
- **Vercel**：导入仓库即可，已配好 `vercel.json`；或命令行 `vercel deploy build`。

### 方式三：腾讯云 COS（国内访问快）

1. 建一个存储桶，开启「静态网站托管」。
2. 把 `build/` 下所有文件上传到桶根目录。
3. 绑定自定义域名（可选），国内访问稳定快速。

> 小提示：本地改完内容后，重新跑一遍 `python freeze.py` 再上传即可更新。


# 本次更新概要

## 完成内容
1. **更换联系页照片**：将 `app/static/images/contact-head/contact-portrait.jpg` 替换为新照片（樱花树毛绒玩具，1706×1280，4:3 横构图）。页面仍保持原比例、无裁切显示。
2. **配置自定义域名**：将 `app/content/site.yaml` 的 `custom_domain` 设为 `chengguanzhao.com`，`freeze.py` 已自动生成 `build/CNAME`。
3. **重新构建并部署**：运行 `freeze.py` 生成静态站点，重新部署到 CloudStudio 预览。

## 验证结果
- 联系页新照片渲染尺寸 268×201.56，比例 1.333，与原图 1706×1280 比例一致，无裁切。
- `build/CNAME` 内容确认为 `chengguanzhao.com`。
- CloudStudio 预览链接：https://0164d923cf2e486c911463d99c8102bd.gz3.agentos-app.net

## 后续需要你手动完成（GitHub Pages 绑定域名）
1. 将项目 push 到 GitHub 仓库；
2. 仓库 **Settings → Pages → Source** 选择 "GitHub Actions"；
3. **Settings → Pages → Custom domain** 填写 `chengguanzhao.com`（CNAME 已自动生成，也可手动填）；
4. 在域名注册商后台配置 DNS：
   - 根域名 `chengguanzhao.com` → 4 条 A 记录：
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
5. 等待 DNS 生效，GitHub 会自动签发 HTTPS 证书。

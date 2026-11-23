# 个人主页

Hongkai Zhou（周宏锴）的学术个人主页。纯静态站点，零依赖、零构建。双击 `index.html` 就能看，也可以直接丢到 GitHub Pages。

## 目录

```
page/
├─ index.html                 # 页面外壳 + 图标 sprite
├─ assets/
│  ├─ css/style.css           # 全部样式
│  ├─ js/data.js              # ★ 唯一内容源，改这里
│  ├─ js/main.js              # 渲染逻辑（一般不用动）
│  └─ images/
│     ├─ avatar.svg           # 占位头像（当前未使用，见「换头像」）
│     └─ favicon.svg
└─ README.md
```

## 三个最常做的操作

**1. 改文字/链接** —— 只改 `assets/js/data.js`，页面里没有硬编码的内容。
文字字段支持 HTML，例如 `'One paper accepted by <b>NeurIPS 2026</b>.'`。

**2. 删掉不要的模块** —— 两种写法效果一样：

```js
projects: {
  show: false,        // ← 方式一：关掉
  ...
}
```

```js
honors: {
  items: [],          // ← 方式二：内容清空
  ...
}
```

模块一隐藏，正文里对应的那一节也会跟着消失。（侧栏的页内导航目前是关掉的，见 `profile.nav`。）

**3. 换配色** —— `data.js` 顶部只改两个值：

```js
site: {
  accent:  '#3b82f6',   // 主色
  accent2: '#8b5cf6',   // 渐变第二色
}
```

## 现有模块

当前**启用 4 个**，其余 5 个保留在代码里但 `show: false`，填了内容改回 `true` 就能启用：

| key | 说明 | 状态 |
| --- | --- | --- |
| `about` | 自我介绍段落 | ✅ 启用 |
| `research` | 研究方向（标题 + 一句话） | ✅ 启用 |
| `publications` | 论文，按年份分组 | ✅ 启用 |
| `education` | 教育经历时间线（含导师） | ✅ 启用 |
| `news` | 动态列表，超过 `previewCount` 条自动折叠 | ⏸ 停用（已备一条真实数据） |
| `projects` | 项目卡片 | ⏸ 停用 |
| `experience` | 实习/工作经历时间线 | ⏸ 停用 |
| `service` | 审稿 / 助教 | ⏸ 停用 |
| `honors` | 荣誉、奖学金 | ⏸ 停用 |

停用/启用只需改一个布尔值：

```js
news: {
  show: true,     // ← 改这里
  items: [...]
}
```

## 换头像

当前 `profile.avatar` 是空字符串，侧栏不显示头像（没有占位图）。想加照片时把图放进 `assets/images/`，改一行即可：

```js
profile: {
  avatar: 'assets/images/me.jpg',
}
```

建议正方形、600×600 以上，页面会自动裁成圆形。图片加载失败时自动退回姓名首字母方块。

## 其它

- **侧栏页内导航**：默认关闭（`data.js` 里 `profile.nav: false`）。想恢复就改成 `true`，会自动列出所有启用模块。
- **深浅色**：右上角按钮切换，跟随系统偏好，选择记在 localStorage。
- **响应式**：>980px 双栏，以下单栏；手机上导航变成顶部横向滚动条。
- **无障碍**：有 skip-link、`aria-current`、键盘焦点环；尊重 `prefers-reduced-motion`。
- **打印**：样式已适配，打印时会展开被折叠的 News 并隐藏交互控件。
- **论文那一行小字**：由 `venue` + `track` + `note` 三段拼成，比如 `NeurIPS 2026, Evaluations & Datasets Track (Oral)`。`track` 和 `note` 留空就不出现；`venueFull` 只用于鼠标悬停提示，不显示在页面上。
- **论文脚注**：`publications.footnote` 控制列表末尾小字，现在是空串（不显示）。想加图例说明就填一句话。
- **中文字体**：侧栏中文名用的是 `--font-serif`，按 `行楷 → 楷体 → Noto Serif SC` 顺序回退；想换字体改 `style.css` 里的这个变量即可。

## 发布到 GitHub Pages

纯静态站点，不需要任何构建步骤。一共三件事：

**1. 建仓库。** 想让它成为 `https://<你的用户名>.github.io/`（不带路径），仓库名必须**恰好**是 `<你的用户名>.github.io`。按你的 GitHub 账号 `MorganLFXx`，仓库名就是：

```
MorganLFXx.github.io
```

（GitHub 的域名不区分大小写，实际地址是 `https://morganlfxx.github.io/`。）

如果仓库名取成别的（比如 `homepage`），也能发布，但地址会变成 `https://morganlfxx.github.io/homepage/`，此时 `index.html` 里那些 `assets/...` 相对路径要靠 `<base>` 或改成绝对路径才行——直接用同名仓库最省事。

**2. 推代码。** 在 `D:\Code\page` 里：

```powershell
git init
git add .
git commit -m "init personal homepage"
git branch -M main
git remote add origin https://github.com/MorganLFXx/MorganLFXx.github.io.git
git push -u origin main
```

`git add .` 不会带上 `.preview/`——`.gitignore` 已经把本地截图挡在外面（那个目录有 190MB+）。

**3. 开 Pages。** 仓库 → Settings → Pages → Source 选 **Deploy from a branch**，Branch 选 `main`、目录选 `/ (root)`，Save。等 1～2 分钟，`https://morganlfxx.github.io/` 就能访问了。

以后改内容只要改 `assets/js/data.js`，然后：

```powershell
git add -A
git commit -m "update publications"
git push
```

推送后 Pages 会自动重新构建，通常几十秒生效；没更新就等一会儿或按 Ctrl+F5 强刷（浏览器缓存）。

### 可能踩到的坑

- **第一次 push 要认证**：GitHub 早就不收密码了。会弹出浏览器登录窗（Git Credential Manager）就走它；要手动填的话，密码处填 **Personal Access Token**（Settings → Developer settings → Personal access tokens → 勾选 `repo`），不是账号密码。
- **git 没在 PATH 里**：本机 git 在 `D:\Git\cmd\git.exe`，如果终端提示找不到 `git`，用这个全路径，或把 `D:\Git\cmd` 加进环境变量 `Path`。
- **没配身份**：`git commit` 报 "Author identity unknown" 就先跑一次
  `git config --global user.name "Hongkai Zhou"` 和 `git config --global user.email "你的GitHub邮箱"`。
- **仓库名写错想改**：Settings → General → Repository name 直接改名即可，Pages 地址会跟着变。

### 想用自定义域名

买个域名后，在仓库 Settings → Pages → Custom domain 填进去，并在域名服务商那里按 GitHub 给的记录配 CNAME。生成 `CNAME` 文件后**别删**，它是域名绑定的凭据。


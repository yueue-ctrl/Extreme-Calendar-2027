# Life Asterisk

[English](README.md)


Life Asterisk 是一个把人生时间变成星号的 Mac 桌面挂件。从出生到此刻，你走过的每一天都会留下一颗星号。不同的人生阶段拥有不同的形状，随着时间推移，在桌面上慢慢长成属于你的图案。

你可以拉近到正在过去的一秒，也可以退远看看这些年。它安静地待在桌面上，不需要账号，也不需要联网。

![深色时间轴](docs/screenshots/timeline-dark.png)

## 安装与更新

**[下载 Life Asterisk v0.1.0 · Apple Silicon Mac](https://github.com/yueue-ctrl/Extreme-Calendar-2027/releases/download/v0.1.0/Life-Asterisk-macOS-AppleSilicon.zip)**

适用于 M 系列芯片、macOS 13 或更新系统。[版本说明与下载附件](https://github.com/yueue-ctrl/Extreme-Calendar-2027/releases/tag/v0.1.0)。目前没有 Intel、Windows 或手机版安装包。GitHub 的 **Code → Download ZIP** 下载的是源码，请使用上面的安装包链接。

下载 `Life-Asterisk-macOS-AppleSilicon.zip` 后：

1. 双击 ZIP 解压，找到 **Life Asterisk.app**。
2. 把整个 `.app` 拖进 Finder 的「应用程序」，双击打开。不要进入 `.app/Contents` 单独运行里面的可执行文件。
3. 应用不显示 Dock 图标；在屏幕顶部菜单栏找星号，点击 **Show Life Asterisk** 显示窗口。
4. 更新前先从星号菜单选择 **Quit Life Asterisk**，替换 `.app` 后重新打开。重复打开多份会产生多个菜单栏图标。

<details>
<summary>Mac 本地应用实拍</summary>

<img src="docs/screenshots/overview.png" alt="Mac 原生窗口实拍" width="420">

</details>

本项目在工作目录生成的应用位于 `build/Life Asterisk.app`，压缩包位于 `build/Life-Asterisk-macOS.zip`。这两个产物不提交到 Git；发布的安装包单独附在 GitHub Releases 中。

### 首次打开被系统拦截怎么办？

当前版本尚未经过 Apple 签名和公证。如果看到「Apple 无法验证 Life Asterisk 是否包含恶意软件」的提示，确认安装包来自本仓库后：

1. 点击 **完成（Done）**，不要点 **移到废纸篓（Move to Trash）**。
2. 打开 **系统设置 → 隐私与安全性**。
3. 找到 Life Asterisk 被阻止的提示，点击 **仍要打开（Open Anyway）**，按提示确认，可能需要管理员验证。

以上针对未经验证的提示；如果是明确检测到恶意软件，或公司设备策略不允许，不要关闭系统安全保护来绕过。[Apple 官方说明](https://support.apple.com/en-us/102445)。

### 哪些设备能用？

| 设备 / 系统 | 当前状态 |
| --- | --- |
| Apple Silicon Mac（M 系列），macOS 13+ | 唯一现成构建类型：arm64 `.app` / ZIP；已在开发用 Mac 启动验证，未逐一测试所有系统版本 |
| Intel Mac | 没有 x86_64 或 Universal 安装包；当前 arm64 包不能运行 |
| Windows / Linux | 没有桌面安装包；只能尝试网页预览，无法贴桌面或透出壁纸 |
| iPhone / iPad / Android | 没有 App，也没有桌面小组件；网页可尝试打开，但未作为移动端产品测试 |
| macOS 12 或更早 | 不支持当前构建 |

最低构建目标为 macOS 13，并不代表所有旧系统、显示器或系统辅助功能组合都已验证。不同系统可能有不同的毛玻璃表现。

## 菜单栏与窗口操作

点击 Mac 顶部菜单栏的星号，打开下面的菜单（本地 Mac 实拍）：

![菜单栏设置](docs/screenshots/menu-bar.png)

| 菜单项 | 作用 |
| --- | --- |
| **Show Life Asterisk** | 显示并激活普通窗口；从桌面层返回前面 |
| **Keep on Desktop** | 勾选后放到桌面层，其他应用窗口可以盖住它；再次点击取消 |
| **Quit Life Asterisk** | 完全退出应用和菜单栏图标 |

- **移动：**拖动顶部空白处，或按住 **Option ⌥** 在任意位置拖动。
- **调整宽高：**拖动四边或四角，自由改变比例；最小尺寸 500 × 400。
- **浏览：**滚轮 / 触控板上下滑动只滚动网格，不改变单位。
- **多桌面：**窗口配置为可出现在各个 Space；全屏应用、Stage Manager 等组合尚未全面测试。

## 功能说明

下列功能图为本地网页预览截图，控件与 Mac 应用相同；网页的背景是模拟壁纸，真正的桌面毛玻璃仅存在于 `.app`。

### 时间尺度、尺寸与此刻

| 位置 | 操作 |
| --- | --- |
| **Unit** | 只通过滑条切换 Year → Month → Day → Hour → Minute → Second；每 Cell 对应一个标准单位 |
| **Cell** | 选择 4、8、12、16、24、32、48、64 个物理像素的尺寸，默认 48 |
| **太阳 / 月亮图标** | 切换 Light / Dark Mode |
| **数量** | `目前所在单元 / 时间轴总单元数 + 单位`，不是已完成单元数；今天仍在进行中 |
| **实心圆图标** | 跳到此刻，保留当前单位 |
| **动画星号图标** | 打开 Life stages |

![浅色时间轴与顶部控件](docs/screenshots/timeline-light.png)

格子位置不随尺度切换做缩放变形，时间填充边界以约 380ms 过渡。空间不足时向下滚动，空间有余时留白；为对齐窗口边缘，基础间距之外的余量均分到行、列间隙。每条星号线保持固定方向，两端以独立平滑噪声轻微伸缩；系统开启“减少动态效果”时停止呼吸动画。

截图中为了展示圆点与星号结构，镜头位于时间轴后段，因此可见的星号可能属于同一阶段。向上滚动能看到早期阶段，不是所有阶段都使用同一种图形。

### 人生阶段

![阶段编辑](docs/screenshots/life-stages.png)

- 编辑 **Date of Birth**，时间轴起点同步变化。
- 每行可修改阶段名称、开始和结束日期，× 删除阶段。
- **Add stage** 添加下一阶段，可把日期改到未来。
- 相邻阶段共享切换日期；改动边界会同步到相邻阶段，日期必须递增。
- 最后阶段可填写计划结束日期，或点击 **Ongoing** 持续到现在。
- **Save** 保存阶段数据。关闭窗口不会自动保存阶段编辑；只有透明度和明暗模式自动保存。
- 星号依次使用 1、2、3…条穿过中心的均匀交叉线，不按年份重置。

默认演示：2002-10-18 出生，依次为 Childhood、Primary School、Middle School、High School、Undergraduate、Graduate School，计划结束于 2027-06-30。可以全部修改。

### 日期选择

![日期选择器](docs/screenshots/date-picker.png)

点击日期旁的日历图标，选择年份、月份和具体日期，也可以直接在日期输入框内编辑。日期弹层选择后立即更新预览；仍需 **Save** 才永久保存阶段数据。

### 透明度与滚动标题

![透明度与固定标题](docs/screenshots/appearance-scroll.png)

**Background opacity** 位于 Add stage / Save 下方，0–100%，默认 65%。只改变背景材质，星号与文字保持清晰；调整后自动保存。标题和关闭叉号保持在浮层顶部，重叠区域渐变模糊。

## 当前限制与注意事项

- **时间按纽约时区计算**，尚无时区和出生时刻设置。出生日期按当天零点处理。
- 年、月按出生日期的周年 / 周月累计；不足的月日会落到当月末日。日按日历日期，小时及更细单位按实际经过的秒数累计，因此夏令时切换日可能是 23 或 25 小时。
- 一个 Cell 跨越阶段时，使用 **该 Cell 开始时**所属阶段的图形；粗尺度不会把一个 Cell 拆成多个阶段。
- 总数包括今天这个未完成单元，并延伸到已填写的未来边界。它是计划时间轴，不代表预计寿命；没有预设死亡日期或剩余寿命推算。
- 数据只存在本机；Mac 应用与浏览器预览各自保存，**不互相同步**。没有云同步、登录、导入导出或备份按钮。清理浏览器数据会丢失网页设置，原生偏好也应自行备份。
- 阶段编辑的即时预览不等于保存；明暗模式和透明度则实时保存。删除阶段后需保存才持久化。
- 不是系统 Widget、动态壁纸或始终置顶工具；桌面模式会被其他窗口覆盖。没有开机自启、自动更新、通知、日程提醒。
- 窗口位置、大小和桌面模式尚未持久化；重启后恢复默认窗口。
- 小 Cell / 高密度屏幕会增加绘制负担。已有约 30fps 限制、光线纹理与可见格子缓存；打开设置或隐藏页面时暂停动画，但没有完整的遮挡检测，也未完成长期功耗基准测试。
- 没有触控板缩放切换单位或秒以下的时间尺度。调单位只用 Unit 滑条。
- 应用本身没有远程 API、账号和遥测；离线即可使用。照片示例不是读取你的桌面壁纸，原生背景由 macOS 材质提供。

## 从源码构建

不想使用安装包，也可以在自己的 Mac 上编译。**不一定要用 Git**：在仓库点击 **Code → Download ZIP**，下载完整源码并解压即可。

需要 Apple Silicon Mac、Xcode Command Line Tools（包含 Swift），测试另需 Node.js。先运行 `xcode-select --install` 安装 Apple 开发工具，再进入解压后的项目文件夹，运行 `bash macos/build.sh`。不需要服务器部署。

如果使用 Git 克隆，则执行：

```bash
git clone https://github.com/yueue-ctrl/Extreme-Calendar-2027.git
cd Extreme-Calendar-2027
bash macos/build.sh
open "build/Life Asterisk.app"
```

不需要 npm 依赖、账号或运行网页服务器。构建脚本自动完成资源复制和本地签名。打包分享文件：

```bash
ditto -c -k --sequesterRsrc --keepParent \
  "build/Life Asterisk.app" "build/Life-Asterisk-macOS.zip"
```

## 开发与检查

```bash
node --test *.test.js
bash macos/build.sh
codesign --verify --deep --strict "build/Life Asterisk.app"
```

纯 HTML / CSS / JavaScript + Swift AppKit / WKWebView，无前端框架。`macos/` 是应用外壳，`docs/screenshots/` 保存说明截图，`build/` 是忽略提交的本地产物。

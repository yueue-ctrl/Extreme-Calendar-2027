# Life Asterisk

[English](README.md)


Life Asterisk 是一个把人生时间变成星号的 Mac 桌面挂件。从出生到此刻，你走过的每一天都会留下一颗星号。不同的人生阶段拥有不同的形状，随着时间推移，在桌面上慢慢长成属于你的图案。

你可以拉近到正在过去的一秒，也可以退远看看这些年。它安静地待在桌面上，不需要账号，也不需要联网。

![深色时间轴](docs/screenshots/timeline-dark.png)

## 安装与更新：推荐本地构建

**推荐在自己的 Mac 上从源码构建。** 下载的预览安装包尚未经过 Apple Developer ID 签名和公证，可能被系统拦截，不能作为稳定的“一键安装”方式。

需要 **M 系列芯片的 Mac，macOS 13 或更新系统**。

1. 打开终端，运行下面的命令安装 Apple 开发工具，等待安装完成：

   ```bash
   xcode-select --install
   ```

2. 在本仓库点击 **Code → Download ZIP**，下载完整源码并解压。**不一定要用 Git 克隆。**
3. 在终端进入解压后的项目文件夹，执行：

   ```bash
   bash macos/build.sh
   open "build/Life Asterisk.app"
   ```

4. 生成的 `.app` 位于 `build` 文件夹，可以把整个 **Life Asterisk.app** 拖进「应用程序」。打开后在顶部菜单栏找到星号，选择 **Show Life Asterisk**。

不需要 npm 依赖或部署服务器；只有运行测试时才需要 Node.js。更新时先 **Quit Life Asterisk**，下载最新源码后重新构建。设置仍按本机偏好保存。

本地构建生成的是自己的临时签名应用，不等于 Apple 公证，也不能保证通过公司管理设备的限制。[Releases](https://github.com/yueue-ctrl/Extreme-Calendar-2027/releases) 中的 ZIP 只作为测试预览保留，不再推荐直接下载作为主要安装方法。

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

Life Asterisk 的入口在 **Mac 屏幕右上角的系统菜单栏**，与其他状态图标放在一起，应用不显示 Dock 图标。下方菜单栏局部图已标出星号位置：

![菜单栏星号的位置](docs/screenshots/menu-bar-location.png)

点击这个星号，打开下面的菜单：

![点击星号后出现的操作菜单](docs/screenshots/menu-window.png)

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

下列功能图使用 Mac 原生应用截图，主要展示深色模式，最后补充浅色模式；保留完整窗口与圆角，并统一垫上中性深色背景；菜单栏位置和操作菜单以局部图单独展示。

### 时间尺度、尺寸与此刻

| 位置 | 操作 |
| --- | --- |
| **Unit** | 只通过滑条切换 Yr（年）→ Mo（月）→ Day（日）→ Hr（小时）→ Min（分钟）→ Sec（秒）；每 Cell 对应一个标准单位 |
| **Cell** | 选择 4、8、12、16、24、32、48、64 个物理像素的尺寸，默认 48 |
| **太阳 / 月亮图标** | 切换 Light / Dark Mode |
| **数量** | `目前所在单元 / 时间轴总单元数 + 单位`，不是已完成单元数；今天仍在进行中 |
| **实心圆图标** | 跳到此刻，保留当前单位 |
| **动画星号图标** | 打开 Life stages |

![深色时间轴与顶部控件](docs/screenshots/timeline-controls.png)

格子位置不随尺度切换做缩放变形，时间填充边界以约 380ms 过渡。空间不足时向下滚动，空间有余时留白；为对齐窗口边缘，基础间距之外的余量均分到行、列间隙。星号保持静止，不再进行呼吸伸缩；系统开启“减少动态效果”时不播放尺度切换动画。

截图中为了展示圆点与星号结构，镜头位于时间轴后段，因此可见的星号可能属于同一阶段。向上滚动能看到早期阶段，不是所有阶段都使用同一种图形。

### 人生阶段

![阶段编辑](docs/screenshots/life-stages.png)

- 编辑 **Date of Birth**，时间轴起点同步变化。
- 每行可修改阶段名称、开始和结束日期，× 删除阶段。
- **Add stage** 添加下一阶段，可把日期改到未来。
- 相邻阶段共享切换日期；改动边界会同步到相邻阶段，日期必须递增。
- 最后阶段可填写计划结束日期，或点击 **Ongoing** 持续到现在。
- **Save** 保存阶段数据。关闭窗口不会自动保存阶段编辑；星号发光强度、透明度和明暗模式自动保存。
- 星号依次使用 1、2、3…条穿过中心的均匀交叉线，不按年份重置。

默认演示：2002-10-18 出生，依次为 Childhood、Primary School、Middle School、High School、Undergraduate、Graduate School，计划结束于 2027-06-30。可以全部修改。

### 日期选择

![日期选择器](docs/screenshots/date-picker.png)

点击日期旁的日历图标，选择年份、月份和具体日期，也可以直接在日期输入框内编辑。日期弹层选择后立即更新预览；仍需 **Save** 才永久保存阶段数据。

### 星号发光强度、透明度与滚动标题

![深色模式下的发光、透明度与固定标题](docs/screenshots/appearance-scroll.png)

点击右上角星号打开 **Life stages**，向下滚动到 **Add stage / Save** 下方，即可找到 **Asterisk glow**。它位于 Background opacity 前，用于调节星号的发光强度，范围为 0–100%。0% 不加模糊或光晕，保留清晰线条；非零时叠加更亮的光晕与线芯，星号结构保持静止；拖动滑条时，编辑窗口背后的网格同步预览，调整后自动保存。

**发光关闭 · 0%**

![无发光星号](docs/screenshots/asterisk-glow-off.png)

**发光开启 · 100%**

![完整发光星号](docs/screenshots/asterisk-glow-on.png)

**Background opacity** 位于 Add stage / Save 下方，范围为 0–100%，两端都可以拖到，默认 65%。只改变背景材质，星号与文字保持清晰；调整后自动保存。标题和关闭叉号保持在浮层顶部，重叠区域渐变模糊。

### 浅色模式

喜欢明亮的背景时，点击顶部月亮 / 太阳图标切换到 **Light Mode**。浅色界面使用黑色星号，时间轴与发光调节保持相同。

![Life Asterisk 浅色模式](docs/screenshots/timeline-light.png)

## 当前限制与注意事项

- **时间按纽约时区计算**，尚无时区和出生时刻设置。出生日期按当天零点处理。
- 年、月按出生日期的周年 / 周月累计；不足的月日会落到当月末日。日按日历日期，小时及更细单位按实际经过的秒数累计，因此夏令时切换日可能是 23 或 25 小时。
- 一个 Cell 跨越阶段时，使用 **该 Cell 开始时**所属阶段的图形；粗尺度不会把一个 Cell 拆成多个阶段。
- 总数包括今天这个未完成单元，并延伸到已填写的未来边界。它是计划时间轴，不代表预计寿命；没有预设死亡日期或剩余寿命推算。
- 数据只存在本机；Mac 应用与浏览器预览各自保存，**不互相同步**。没有云同步、登录、导入导出或备份按钮。清理浏览器数据会丢失网页设置，原生偏好也应自行备份。
- 阶段编辑的即时预览不等于保存；星号发光强度、明暗模式和透明度则实时保存。删除阶段后需保存才持久化。
- 不是系统 Widget、动态壁纸或始终置顶工具；桌面模式会被其他窗口覆盖。没有开机自启、自动更新、通知、日程提醒。
- 窗口位置、大小和桌面模式尚未持久化；重启后恢复默认窗口。
- 小 Cell / 高密度屏幕会增加绘制负担。尺度切换动画限制约 30fps，并缓存光线纹理与可见格子；静止星号不再持续播放动画，但没有完整的遮挡检测，也未完成长期功耗基准测试。
- 没有触控板缩放切换单位或秒以下的时间尺度。调单位只用 Unit 滑条。
- 应用本身没有远程 API、账号和遥测；离线即可使用。照片示例不是读取你的桌面壁纸，原生背景由 macOS 材质提供。

## 可选：使用 Git 克隆

如果使用 Git，执行：

```bash
git clone https://github.com/yueue-ctrl/Extreme-Calendar-2027.git
cd Extreme-Calendar-2027
bash macos/build.sh
open "build/Life Asterisk.app"
```

打包测试 ZIP：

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

# LiXinchen 的积木小站

首页由六张独立的积木渲染图组成。按一下胸前的橙色按钮，零件就会散开，再按一下就能拼回。也可以把手臂、头盔或脚向外拉开，向内推回。点击零件或旁边的标注打开相应内容。键盘可用 Tab 选择，Enter 确认，Esc 返回。开启系统“减少动态效果”时跳过自动装配。

- 头盔 [关于我](https://lxc097.github.io/#about)
- 机身与鞋子 [CATIA 三维建模](https://lxc097.github.io/#cad)
- 叶轮 [STAR-CCM+ 流体仿真](https://lxc097.github.io/#cfd)
- 相机 [摄影](https://lxc097.github.io/#photos)

原来的 [工程作品](https://lxc097.github.io/#work) 链接仍然可用。

## 编辑

- 在 content.js 编辑作品。category 用 cad 或 cfd。上传封面到 assets 并在 image 里填相对路径。真实项目用 sample: false，此时会显示 title、description 和 sections 中的内容。
- 在 album.js 中按展示顺序写入图片路径，例如 `const photos = ["photos/sunset.jpg"];`，同步上传对应图片。空列表会显示胶卷插画。
- 在 inside.js 中编辑介绍和示例图。bench.js 控制拆装、标注和导航。首页和内页样式分别在 bench.css 和 inside.css。

## 预览和发布

无需安装依赖。直接打开 index.html 或运行 `python -m http.server 8080 --bind 127.0.0.1`。GitHub Pages 从 main 分支的根目录自动发布。

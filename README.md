# 圣诞夜

[打开圣诞夜](https://junchen19.github.io/x/) · [交互设计](./设计方案.md) · [素材来源](./assets/素材说明.md)

点「点亮圣诞」播放开场音乐和灯光秀。可在雪夜鎏金、壁炉暖冬、极光星树之间切换，双指缩放，双击看近景。「全屏」与「沉浸」可以单独使用。车内请驻车后体验。

相册和寄语只在当前页面使用，刷新后清除。页面不需要账号或后台服务。

## 本地运行

直接用浏览器打开 `index.html`，保留旁边的 `assets/` 目录。运行 `node build.mjs` 可生成独立的 `圣诞夜.html`，无需安装第三方依赖。

## GitHub Pages

源码保存在本仓库。线上版本由 [JunChen19/junchen19.github.io](https://github.com/JunChen19/junchen19.github.io/tree/main/x) 的 `main` 分支发布，入口为 `x/index.html`。更新网站时，重新生成单文件，将它复制到该路径并提交到站点仓库。只推送源码不会更新线上版本。

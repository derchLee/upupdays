# upupdays
Little tools And Little games

[UpUpDays](https://upupdays.com/) 的静态主站，包含在线工具、小游戏、每日挑战和七种语言的攻略。

## 构建与检查

使用 Node.js 22，在项目根目录运行以下命令，无需安装构建依赖。

```sh
node build.cjs
node seo-check.cjs
```

默认克隆目录 upupdays 的构建产物位于 dist/。原开发目录名为 upupdays-src 时，沿用同级 upupdays/ 作为输出目录。可用环境变量 UPUPDAYS_OUT 为两个命令指定同一个独立目录。

## 部署

将构建产物目录内的文件发布到静态站点根目录，保留子目录结构。请勿直接部署源码目录。站点地图、各语言页面和规范链接由 build.cjs 生成。config.js 只应包含公开客户端配置。

## 测试

seo-check.cjs 检查站点地图、规范链接、语言互链和游戏页面。浏览器测试依赖本地 Chrome 和 Playwright，部分测试沿用原开发目录布局。check-events.cjs 还需要同级的埋点服务工程。

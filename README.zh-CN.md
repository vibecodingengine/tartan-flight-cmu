# Tartan Flight · 校园穿环赛

[开始飞行](https://tartan-flight-cmu.vercel.app/) · [English](README.md)

从日落时分的 Hunt Library 屋顶出发，在卡内基梅隆大学校园里自由选路。穿过 11 个光环中的任意 3 个，最后降落在 Hamerschlag 塔顶。每多穿一环，成绩减 3 秒。绕路能不能更快？

## 用一条提示词复现游戏

打开[英文提示词](PROMPT.md)，复制整个代码块，在空目录里交给编程智能体执行。提示词包含地标坐标、飞行规则、贴图来源和试玩测试。

## 操作

| 动作 | 键盘 |
|---|---|
| 加速和转向 | W 和 A / D，也可以用方向键 |
| 刹车 | S 或 ↓ |
| 上升或俯冲 | 空格或 Shift |
| 打开图鉴并选择目的地 | M |
| 暂停或重开 | Esc 或 R |

手机上按住加速键，同时转向或调整高度。飞行中可以切换中英文。语言、个人纪录和地标收集进度保存在浏览器里。

第一次玩可以沿 CFA 草坪、围栏、中央大道飞。升到塔顶上方，对准金圈，松开上升和俯冲，按住刹车。落点要在离圆心 5 米以内，水平速度不超过 6 米每秒，下降速度不超过 5 米每秒。25 秒内拿金牌，40 秒内拿银牌。

## 运行和测试

游戏使用 WebGL 2，已包含 Three.js 和全部贴图，无需安装前端依赖或配置密钥。在项目根目录运行以下命令，然后在浏览器访问服务器的 8080 端口。使用静态托管服务时，把 `dist/` 内的文件发布到站点根目录。

```sh
python3 -m http.server 8080 --directory dist
```

使用 Node.js 22.18 或更新版本运行测试，覆盖转向、起飞、速度限制、塔顶解锁和两条完整路线。

```sh
node test-flight.mjs
```

## 修改校园和航线

- [pilot.js](dist/pilot.js) 定义光环、碰撞范围、飞行规则和计分。X 正方向朝东，Y 朝上，Z 朝南。
- [campus.js](dist/campus.js) 搭建校园。调整建筑时记得同步更新碰撞范围。
- [courier.js](dist/courier.js) 定义角色模型和动作。
- [game.js](dist/game.js) 管理输入、镜头、声音、导航和双语提示。[index.html](dist/index.html) 与 [game.css](dist/game.css) 定义界面。

## 授权

原创代码和项目素材采用 [MIT 许可证](LICENSE)。随附的 Three.js r187 保留其[原始许可证](dist/vendor/THREE-LICENSE.txt)。9 张 WebP 贴图使用 OpenAI 图像生成工具为本游戏制作。校园地图等参考资料见[英文说明](README.md#credits-and-license)。

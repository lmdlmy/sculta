# Sculta 浏览器建模

在浏览器运行 Sculta-Pipe 脚本，预览模型并导出 GLB、STL、OBJ 或 STEP。页面通过 npm 发布的 Sculta WASM 包计算模型。

## 本地启动

在 `web` 目录使用 Node.js 22.12 或更高的 22.x 版本，也可用 Node.js 24。

```sh
npm ci
npm run dev
```

## EdgeOne Pages

| 设置 | 值 |
| --- | --- |
| 根目录 | `web` |
| 安装命令 | `npm ci` |
| 构建命令 | `npm run build` |
| 输出目录 | `dist` |
| Node.js | `22.17.1` 或 `24.5.0` |

先用 Pages 提供的项目域名确认页面可用，再在 Pages 中绑定自定义域名。DNSPod 中，把子域名的默认线路 CNAME 指向 Pages 为该域名分配的目标。

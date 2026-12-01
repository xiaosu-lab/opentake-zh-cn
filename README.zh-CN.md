# OpenTake v1.3.0 简体中文版

这是基于 [OpenTake 官方 v1.3.0](https://github.com/Svrubio7/Opentake/tree/v1.3.0) 的社区汉化构建，对应上游提交 `1fa7d241f36424f2ddcee7fe6f4a163c30ef9b92`。OpenTake 由 Quetzal 开发。原始 MIT 许可和第三方声明见 `LICENSE` 和 `THIRD_PARTY_NOTICES.md`。

## Windows x64 使用

- `OpenTake-1.3.0-zh-CN-win-x64-setup.exe` 是安装版，`OpenTake-1.3.0-zh-CN-win-x64-portable.exe` 是免安装版。
- 在初始设置或「设置 → 语言」选择「简体中文」。默认跟随系统首选语言，识别简体中文区域和书写系统。英语和西班牙语仍可手动选择。
- 汉化版使用独立的 Windows 安装标识与应用数据目录，默认录制保存到「文档」中的 `OpenTake zh-CN recordings`。可在设置中选择录制目录。
- 提词器的语音跟读和编辑器的自动字幕继续使用原有的英语和西班牙语模型。中文脚本可用于手动提词。
- 汉化版已关闭官方自动更新。EXE 未使用代码签名证书，Windows 可能显示未知发布者。

## 从源码构建

在 Windows x64 上用 Node.js 24 与 npm 11 构建。解压源码后，在包含 `package.json` 的目录运行以下命令。

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run typecheck
$env:CSC_IDENTITY_AUTO_DISCOVERY = "false"
npm.cmd run dist:win -- --x64 --publish never
```

构建结果位于 `release/1.3.0`。简体中文词典位于 `src/shared/i18n/zh-CN`，按原有的 12 个模块组织。测试逐语言检查键覆盖、每个复数分支的占位符和运行时语言解析。

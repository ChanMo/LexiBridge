---
layout: page
title: 隐私政策
lede: LexiBridge 没有服务器，不需要账号，不收集、也不上传任何个人信息。你的词库和设置只保存在你自己的浏览器里。
description: LexiBridge 不收集任何个人信息，所有数据只保存在本地浏览器中。
---

本政策适用于 Microsoft Edge 加载项商店和 Chrome 应用商店中的 LexiBridge 扩展，两个版本的功能和数据处理方式完全相同。

## 保存在你浏览器里的数据

LexiBridge 用浏览器（Microsoft Edge 或 Chrome）提供的扩展存储保存以下内容，它们不会离开你的设备：

- 你的词库：单词和释义
- 你选择的释义语言和英语水平
- 禁用的网站列表
- 高亮样式设置

你可以随时在 **单词库** 页面导出或清空词库。卸载扩展时，这些数据会一并删除。

## 权限说明

| 权限 | 用途 |
| --- | --- |
| 读取网页内容 | 在你打开的网页上找出词库里的单词并标出来。网页内容只在你的浏览器里处理，不会被发送到任何地方。 |
| `storage` | 保存上面列出的词库和设置。 |
| `tabs` | 在扩展的弹出面板里显示当前网站，用于开关该网站的标记，并统计本页的生词数。 |
| `tts` | 朗读单词。发音由浏览器的语音合成功能完成，使用的是浏览器和操作系统提供的语音。 |
| `webRequest` 和网站访问权限 | 根据顶层页面的响应类型识别在线 PDF。点击「打开并高亮」后，从原地址读取文件。 |
| 访问文件 URL | 用户允许后，打开原生查看器中正在阅读的本地 PDF。也可以在 LexiBridge 阅读页手动选择文件。 |

## 网络请求

释义和分级来自扩展内置的词典。点击打开在线 PDF 时，扩展会向文件来源重新请求文档。PDF、词库和查词内容都在浏览器内处理，不会上传给 LexiBridge。

LexiBridge 不包含广告，也不包含任何统计或分析代码。

## 数据来源

扩展内置的英汉词典、音标和考试分级来自开源项目 [ECDICT](https://github.com/skywind3000/ECDICT)，按 MIT 许可证使用；繁体中文释义由 [OpenCC](https://github.com/BYVoid/OpenCC) 转换，繁体中文版和日文版的分级参考东京外国语大学投野研究室的 [CEFR-J Wordlist](https://www.cefr-j.org/download.html)；日文释义来自公有领域的英日词典 [EJDict-hand](https://github.com/kujirahand/EJDict)。完整的第三方许可证见扩展包和 [GitHub 仓库]({{ site.github_url }}) 里的 `THIRD_PARTY_NOTICES.md`。

## 本网站

本网站托管在 GitHub Pages 上，不使用 Cookie，也不包含统计代码。GitHub 可能会记录访问日志，详见 [GitHub 隐私声明](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement)。

## 联系方式

关于隐私的任何问题，请发邮件到 [chan.mo@outlook.com](mailto:chan.mo@outlook.com)，或在 [GitHub]({{ site.github_url }}/issues) 上反馈。

本政策如有更新，会在这个页面上发布。

<p class="updated">最后更新：2026 年 12 月</p>

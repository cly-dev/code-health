Code Health – Unused File Analyzer

一个面向现代前端工程的未使用文件分析工具，支持：

✅ 真实依赖分析（AST + Graph）

✅ 约定式路由 / 框架自动使用文件

✅ dynamic import / require(variable) 兜底处理

✅ Next.js / Vite / React / Node 项目

✨ 为什么需要它？

在真实项目中，“文件是否被使用”远比 grep import 复杂：

Next.js / Nuxt 的 pages、app 目录是框架约定入口

dynamic(() => import('xxx')) 是运行时加载

require(variable) / import(variable) 无法静态解析

CLI / 配置文件 / runtime loader 会间接使用文件

👉 本工具的目标不是“极端严格”，而是“可信、可解释、低误伤”

🚀 快速开始
pnpm add @code-health/cli -D

pnpm code-health analyze

📁 项目配置（.code-health.js）

在项目根目录创建：

module.exports = {
  include: ['src/**/*.{ts,tsx,js,jsx}'],
  exclude: ['**/*.test.*', '**/__tests__/**'],

  /**
   * 路径别名（用于 import 解析）
   */
  aliases: {
    '@': 'src',
    '@components': 'src/components',
  },

  /**
   * 约定式入口目录（非常重要）
   */
  convention: [
    'src/pages',   // Next.js pages
    'src/app',     // Next.js app router
    'src/routes',  // Remix / React Router
  ],
}

🧠 核心设计说明（强烈建议阅读）
1️⃣ 什么是「入口文件（Entry Files）」

入口文件是 依赖图遍历的起点，来源包括：

类型	说明
default	src/main.ts(x) / src/index.ts(x)
convention	框架约定式目录下的文件
user	用户显式指定

⚠️ 入口 ≠ import

有些文件没有被 import，但依然会被框架加载。

2️⃣ 为什么要配置 convention

像下面这些文件：

src/pages/cart.tsx
src/app/dashboard/page.tsx


它们：

❌ 没有被 import

✅ 却一定会被使用

如果不配置 convention，这些文件会被误判为 unused。

3️⃣ dynamic import 的处理策略（重要）

支持以下写法：

import('@/components/Modal')

dynamic(() => import('@/components/Cart/CartCheckerModal'))


分析行为：

✅ 解析字符串字面量形式

🟡 标记为 dynamic

🟡 参与依赖展开

⚠️ 降低置信度（非强依赖）

4️⃣ wildcard import（不可静态分析）

包括：

import(variable)
require(variable)


处理策略：

❌ 无法确定具体依赖

✅ 标记当前文件为 已使用

❌ 不展开依赖

⚠️ 降低整个文件链路的 confidence

这是刻意设计的“安全兜底”机制，避免误删。

📊 分析结果字段说明
interface UnusedFileResult {
  file: string
  score: number
  confidence: 'high' | 'medium' | 'low'
  importers: string[]
  reason: string
}

confidence 含义
值	含义
high	静态依赖 + 可达性明确
medium	dynamic import / 约定式入口
low	wildcard import 影响，默认不报

⚠️ 低置信度结果默认不会输出

🧪 示例输出
Unused files detected:

- src/utils/old-format.ts
  confidence: high
  reason: Very low usage score

- src/components/LegacyModal.tsx
  confidence: medium
  reason: Limited usage detected

⚠️ 已知限制（诚实说明）

无法解析运行时拼接路径

不执行代码（无 runtime tracing）

不保证 100% 准确（但尽量避免误删）

👉 这是一个“工程辅助工具”，不是编译器

✅ 推荐使用方式

先运行分析

查看 confidence = high

手动确认

再删除

永远不要盲删。
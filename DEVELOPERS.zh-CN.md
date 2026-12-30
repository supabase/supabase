# 开发 Supabase

- [开发 Supabase](#开发-supabase)
  - [入门](#入门)
    - [安装依赖](#安装依赖)
  - [本地开发](#本地开发)
    - [Fork 仓库](#fork-仓库)
    - [克隆仓库](#克隆仓库)
    - [安装依赖](#安装依赖-1)
      - [单独运行各个站点](#单独运行各个站点)
      - [共享组件](#共享组件)
      - [安装软件包](#安装软件包)
  - [为 Supabase Studio 运行 Docker](#为-supabase-studio-运行-docker)
    - [前置条件](#前置条件)
    - [开始使用](#开始使用)
  - [创建 Pull Request](#创建-pull-request)
  - [Issue 分配](#issue-分配)
  - [常见任务](#常见任务)
    - [添加重定向](#添加重定向)
    - [联邦文档](#联邦文档)
  - [社区渠道](#社区渠道)
  - [贡献者](#贡献者)

- [社区渠道](#社区渠道)

## 入门

感谢你对 [Supabase](https://supabase.com) 的关注以及参与贡献的意愿！

为了确保一个积极、包容的环境，请阅读我们的[行为准则](https://github.com/supabase/.github/blob/main/CODE_OF_CONDUCT.md)。我们鼓励你浏览现有的 [issues](https://github.com/supabase/supabase/issues)，看看如何做出有意义的贡献。本文档将帮助你搭建开发环境。

### 安装依赖

为了构建 [Supabase](https://supabase.com)，你需要在你的机器上安装并配置以下依赖：

- [**Git**](https://git-scm.com/)
- [**Node.js**](https://nodejs.org)（版本记录在 [`.nvmrc`](./.nvmrc) 中）
- [**pnpm**](https://pnpm.io/)（版本记录在 [`package.json`](./package.json) 的 `packageManager` 字段中）
- [**make**](https://www.gnu.org/software/make/)（或对应你操作系统的 `build-essentials`）
- [**Docker**](https://docs.docker.com/get-started/get-docker/)（用于在本地运行 studio）

## 本地开发

本仓库使用 [Turborepo](https://turborepo.org/docs)。

我们所有的应用都在这个 [Turborepo](https://turborepo.org/docs) 中，这样可以方便地在项目之间共享软件包和配置。

### Fork 仓库

要向 [Supabase](https://supabase.com) 贡献代码，你必须 fork [Supabase 仓库](https://github.com/supabase/supabase)。

### 克隆仓库

1. 克隆你 fork 的 GitHub 仓库：

   ```sh
   git clone https://github.com/<github_username>/supabase.git
   ```

2. 进入 Supabase 目录：
   ```sh
   cd supabase
   ```

### 安装依赖

1. 在仓库根目录安装依赖：

   ```sh
   pnpm install # install dependencies
   ```

2. 将示例 `.env.local.example` 复制为 `.env.local`

   ```sh
   cp apps/www/.env.local.example apps/www/.env.local
   ```

3. 之后你可以同时运行各个应用：
   ```sh
   pnpm dev # start all the applications
   ```

然后访问并编辑以下任意站点：

| 站点                                                     | 目录           | 作用域名称 | 描述                                 | 本地开发服务器             |
| -------------------------------------------------------- | -------------- | ---------- | ------------------------------------ | -------------------------- |
| [supabase.com](https://supabase.com)                     | `/apps/www`    | www        | 主网站                               | http://localhost:3000      |
| [supabase.com/dashboard](https://supabase.com/dashboard) | `/apps/studio` | studio     | Studio 仪表盘（需要 Docker，见下文） | http://localhost:8082      |
| [supabase.com/docs](https://supabase.com/docs)           | `/apps/docs`   | docs       | 指南和参考（基于 Next.js）           | http://localhost:3001/docs |

#### 单独运行各个站点

你可以使用作用域名称单独运行任意站点。例如：

```sh
pnpm dev:www
```

注意：尤其是对于 `www`，请确保已将 `apps/www/.env.local.example` 复制为 `apps/www/.env.local`。关于 `docs`，请参阅 [`apps/docs/DEVELOPERS.md`](./apps/docs/DEVELOPERS.md)。

#### 共享组件

该 monorepo 在 `/packages` 下有一组共享组件：

- `/packages/ai-commands`：用于 AI 相关功能的辅助工具/命令
- `/packages/common`：所有站点共享的通用 React 组件
- `/packages/config`：所有共享配置
- `/packages/shared-data`：可在所有应用中使用的共享数据
- `/packages/tsconfig`：共享的 TypeScript 设置
- `/packages/ui`：通用 UI 组件

#### 安装软件包

在特定工作区中安装软件包需要先移动到该工作区，然后运行安装命令。

例如：

1. `cd apps/studio`：移动到 `studio` 工作区。
2. `pnpm add react`：将 `react` 安装到 `studio` 工作区。

---

## 为 Supabase Studio 运行 Docker

要在本地运行 Studio，除了 NextJS 前端之外，你还需要配置 Docker。

#### 前置条件

首先，请确保你的设备已安装 Docker。你可以从[这里](https://docs.docker.com/get-started/get-docker/)下载并安装。

#### 开始使用

1. 进入你 fork 的仓库中的 `docker` 目录

   ```sh
   cd docker
   ```

2. 复制示例 `env` 文件

   ```sh
   cp .env.example .env
   ```

3. 运行 docker：

   ```sh
   docker compose up
   ```

该命令会初始化 `docker-compose.yml` 文件中指定的容器。根据你的计算机和网络连接情况，可能需要几分钟才能完成。

容器启动完成后，你应该就有一个在 Docker 容器中运行的本地 Supabase 实例了。你可以通过 `http://localhost:8000` 访问它。如果你使用开发模式（`docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up -d`），Studio 会通过 `http://localhost:8082` 访问。

请记得在使用本地 Supabase 实例期间保持 Docker 应用和 `docker compose up` 命令处于运行状态。

## 创建 Pull Request

完成任何更改后，请打开一个 pull request。提交 pull request 后，Supabase 团队会与你一起评审。

你的 PR 合并后，你将会光荣地出现在[贡献者图表](https://github.com/supabase/supabase/graphs/contributors)中！

## Issue 分配

我们没有为贡献者分配 issue 的流程。请随意参与仓库中任何你有能力帮助的 issue。我们的初衷是鼓励大家参与帮助，而不会因被分配了任务而感到负担。生活有时会带来意外，我们不希望贡献者在时间有限或有其他突发事务时感到有义务完成 issue。

我们也认识到，没有分配流程有时会导致竞争或重复的 PR。这里没有完美的解决方案。我们鼓励你尽早、经常在 issue 中沟通，表明你正在积极处理该 issue。如果你看到某个 issue 已经有 PR，请尝试与该 PR 的作者合作，而不是自己再写一个。

我们按照提交顺序评审 PR。我们会尽量接受最早提交且最接近可合并状态的那个。

---

## 常见任务

### 添加重定向

重定向的去向取决于 URL：

- **`/docs` URL：** 将条目添加到 [`apps/docs/lib/redirects/`](https://github.com/supabase/supabase/blob/master/apps/docs/lib/redirects/README.md)。静态的一对一条目放入 `static-redirects.json`，带参数、splat 或条件的条目放入 `dynamic-redirects.js`。
- **所有其他 URL：** 将条目添加到主站点的 [`apps/www/lib/redirects/`](https://github.com/supabase/supabase/blob/master/apps/www/lib/redirects/README.md)。静态的一对一条目放入 `static-redirects.json`，带参数、splat 或条件的条目放入 `dynamic-redirects.js`。

---

### 联邦文档

我们支持对文档进行“联邦”（federating），这意味着文档内容可以直接来自 [`supabase/supabase`](https://github.com/supabase/supabase) 之外的外部仓库。

- 这非常适合客户端库等拥有自己一套文档、而我们不希望它们在官方 Supabase 文档中重复的情况（例如 [`supabase/vecs`](https://github.com/supabase/vecs)）。
- 无需重复或手动步骤——会在文档构建流水线中自动抓取并生成。
- 它很灵活——你可以将外部文档“嵌入”到 Supabase 文档中几乎任何层级，而且它们用起来会像原生内容一样。
- 如果你维护的仓库中的文档你认为也可以放到 Supabase 文档中，欢迎创建 issue，我们可以一起进行集成。

联邦文档使用 Next.js 的构建流水线工作。我们在构建时使用 `getStaticProps()` 获取远程文档（即 markdown），经过处理后再传递给文档中相应的页面。

查看 [Vecs Python 源代码](https://github.com/supabase/supabase/tree/master/apps/docs/app/guides/ai/python/%5Bslug%5D)，了解我们是如何为 [`supabase/vecs`](https://github.com/supabase/vecs) 实现这一点的。你可以以此为起点来联邦其他文档。

一些需要考虑的事项：

- 链接通常需要转换。例如，如果你引入外部 markdown 内容，其中的相对链接在 Supabase 文档中渲染后可能无法一一对应。请使用 [Link Transform](https://github.com/supabase/supabase/blob/master/apps/docs/lib/mdx/plugins/rehypeLinkTransform.ts) rehype 插件来转换链接。
- 外部 markdown 可能包含 Supabase 文档默认不支持的语法扩展（例如 [mkdocs-material 扩展](https://squidfunk.github.io/mkdocs-material/setup/extensions/python-markdown)）。我们已经构建了一些 remark 插件来支持这些扩展（例如 [MkDocs Admonition](https://github.com/supabase/supabase/blob/master/apps/docs/lib/mdx/plugins/remarkAdmonition.ts)）。如果你需要的 markdown 扩展尚未构建，欢迎创建 issue，我们可以一起创建它。

---

## 社区渠道

如果你在某个地方卡住了或有任何问题，请加入我们的 [Discord 社区服务器](https://discord.supabase.com/) 或 [GitHub Discussions](https://github.com/supabase/supabase/discussions)。我们随时乐于提供帮助！

## 贡献者

<a href="https://github.com/supabase/supabase/graphs/contributors">
   <img src="https://contributors.deno.dev/supabase/supabase?height=1200&width=1200&count=90" width="1200" height="1200" alt="contributors">
</a>

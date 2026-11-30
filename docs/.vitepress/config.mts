import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { UNPUBLISHED_PAGES, isUnpublished } from './publishing.mjs'

// ---------------------------------------------------------------------------
// 发布控制（AdSense 内容质量）
// ---------------------------------------------------------------------------
// docs 目录的绝对路径
const DOCS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// 不对外发布的页面列表见 ./publishing.mjs

// 把站内链接解析为 docs 下的 Markdown 文件；外链返回 'external'，找不到返回 null
function resolveLink(link: string): string | null {
  if (!link.startsWith('/')) return 'external'
  let route = link.split('#')[0].split('?')[0]
  try { route = decodeURI(route) } catch { /* keep raw */ }
  if (route === '') return 'external'
  if (/\.[a-z0-9]+$/i.test(route) && !route.endsWith('.html')) {
    // 静态资源（如 /rss.xml）
    return fs.existsSync(path.join(DOCS_DIR, 'public', route)) ? 'external' : null
  }
  route = route.replace(/\.html$/, '').replace(/^\//, '')
  const candidates = route === '' || route.endsWith('/')
    ? [`${route}index.md`]
    : [`${route}.md`, `${route}/index.md`]
  return candidates.find(c => fs.existsSync(path.join(DOCS_DIR, c))) ?? null
}

const isPublishedLink = (link: string) => {
  const file = resolveLink(link)
  return file === 'external' || (file !== null && !isUnpublished(file))
}

// 移除导航/侧边栏中指向未发布或不存在页面的条目，避免死链和空壳入口
function pruneItems<T extends { link?: string; items?: T[] }>(items: T[]): T[] {
  const result: T[] = []
  for (const item of items) {
    const next = { ...item }
    if (next.items) next.items = pruneItems(next.items)
    const linkOk = !next.link || isPublishedLink(next.link)
    const hasChildren = !!next.items && next.items.length > 0
    if (next.link && !linkOk) {
      if (!hasChildren) continue
      delete next.link
    }
    if (next.items && !hasChildren && !next.link) continue
    result.push(next)
  }
  return result
}

const pruneNav = <T extends { link?: string; items?: T[] }>(nav: T[]) => pruneItems(nav)

function pruneSidebar<T extends { link?: string; items?: T[] }>(sidebar: Record<string, T[]>) {
  const result: Record<string, T[]> = {}
  for (const [base, groups] of Object.entries(sidebar)) {
    const pruned = pruneItems(groups)
    if (pruned.length > 0) result[base] = pruned
  }
  return result
}

// 读取 frontmatter 中标记了 noindex: true 的页面（转成站点路由）
function collectNoindexRoutes(): Set<string> {
  const routes = new Set<string>()
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === 'public' || entry.name === 'node_modules') continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) { walk(full); continue }
      if (!entry.name.endsWith('.md')) continue
      const text = fs.readFileSync(full, 'utf-8')
      const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
      if (fm && /^noindex:\s*true\s*$/m.test(fm[1])) {
        routes.add(path.relative(DOCS_DIR, full).split(path.sep).join('/'))
      }
    }
  }
  walk(DOCS_DIR)
  return routes
}
const NOINDEX_PAGES = collectNoindexRoutes()

// sitemap 中的 url（如 'tutorials/es/' 或 'articles/foo'）→ 对应的 md 相对路径
function sitemapUrlToFile(url: string): string {
  let route = url.replace(/^https?:\/\/[^/]+/, '').replace(/^\//, '').replace(/\.html$/, '')
  try { route = decodeURIComponent(route) } catch { /* keep raw */ }
  return route === '' || route.endsWith('/') ? `${route}index.md` : `${route}.md`
}


// 根据部署环境自动设置 base 路径
// GitHub Pages 使用自定义域名: www.poeticcoder.cn
// Netlify 使用自定义域名: www.poeticcoder.com 等
// 两个平台都使用自定义域名，所以 base 都是根路径
const base = '/'

// Brand identity — 以诗心写代码，以匠心走人生 · Build with logic. Live with poetry.
const SITE_TITLE = 'PoeticCoder'
const SITE_DESCRIPTION = 'PoeticCoder · 境焕的个人数字品牌：以诗心写代码，以匠心走人生。关于 Java 与 AI 工程、自研开发者工具、独立创造与长期主义的写作。Build with logic. Live with poetry.'
const BRAND_FONTS_URL = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Noto+Sans+SC:wght@400;500;600&family=Noto+Serif+SC:wght@500;600;700&display=swap'

// https://vitepress.dev/reference/site-config
export default withMermaid(defineConfig({
  base,

  // SEO 优化配置
  cleanUrls: true,
  // 未完成/测试/模板页面不参与构建，也就不会出现在网站和 sitemap 中
  srcExclude: UNPUBLISHED_PAGES,

  sitemap: {
    hostname: 'https://www.poeticcoder.com',
    // sitemap 中排除 noindex 页面
    transformItems: (items) => items.filter(item => !NOINDEX_PAGES.has(sitemapUrlToFile(item.url)))
  },

  lang: 'zh-CN',
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  head: [
    ['link', { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' }],
    ['meta', { name: 'theme-color', content: '#F8F7F2', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#151A18', media: '(prefers-color-scheme: dark)' }],
    ['meta', { name: 'author', content: '境焕 · PoeticCoder' }],
    ['meta', { property: 'og:site_name', content: 'PoeticCoder' }],
    // Brand typography: Noto Serif SC (标题) · Noto Sans SC (正文) · Inter (英文) · JetBrains Mono (代码)
    // Loaded non-blocking; system CJK fonts are the fallback when Google Fonts is unreachable.
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { rel: 'preload', as: 'style', href: BRAND_FONTS_URL, onload: "this.onload=null;this.rel='stylesheet'" }],
    ['noscript', {}, `<link rel="stylesheet" href="${BRAND_FONTS_URL}">`],
    // RSS Feed
    ['link', { rel: 'alternate', type: 'application/rss+xml', href: 'https://www.poeticcoder.com/rss.xml', title: 'PoeticCoder RSS Feed' }],
    // Google AdSense
    ['script', {
      async: '',
      src: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8453754288657802',
      crossorigin: 'anonymous'
    }],
    // 百度统计
    ['script', {},
      "var _hmt = _hmt || [];(function(){var hm = document.createElement(\"script\");hm.src = \"https://hm.baidu.com/hm.js?dcaa1737f45a913780e610c5fbca5c42\";var s = document.getElementsByTagName(\"script\")[0];s.parentNode.insertBefore(hm, s);})();"
    ]
  ],
  // 移除css配置，改用theme方式引入
  themeConfig: {
    // 网站logo
    logo: { light: '/brand/mark.svg', dark: '/brand/mark-dark.svg', alt: 'PoeticCoder' },
    siteTitle: 'PoeticCoder',
    // 导航栏
    nav: pruneNav([
      { text: '文章', link: '/articles/' },
      { text: '专栏', items: [
        { text: '思考与人生', items: [
          { text: '代码与人生', link: '/tutorials/insights/' },
          { text: '漫思录', link: '/tutorials/musings/' },
          { text: '拾遗录', link: '/tutorials/explorations/' }
        ] },
        { text: '技术专栏', items: [
          { text: 'Java核心', link: '/tutorials/java/' },
          { text: 'Spring全家桶', link: '/tutorials/spring/' },
          { text: '微服务架构', link: '/tutorials/microservice/' },
          { text: '设计模式', link: '/tutorials/design-pattern/' },
          { text: 'Elasticsearch', link: '/tutorials/es/' },
          { text: 'RAG从入门到精通', link: '/tutorials/rag/' },
          { text: '每周一道算法题', link: '/tutorials/algorithm/' },
          { text: '筑·匠', link: '/tutorials/architecture/' },
          { text: '登科录', link: '/tutorials/certifications/' },
          { text: '境焕', link: '/tutorials/jinghuan-ai/' }
        ] }
      ] },
      { text: '作品', items: [
        { text: '实战项目', link: '/projects/' },
        { text: '我的工具', link: '/tools/' }
      ] },
      { text: '阅读', items: [
        { text: '拾珍录', link: '/tutorials/treasures/' },
        { text: '书单推荐', link: '/recommendations/' },
        { text: '面试宝典', link: '/interview/' }
      ] },
      { text: '关于', items: [
        { text: '关于我', link: '/about/' },
        { text: '关注公众号', link: '/about/wechat' },
        { text: 'RSS 订阅', link: '/rss/' },
        { text: '网站政策', items: [
          { text: '隐私政策', link: '/policies/privacy-policy' },
          { text: '服务条款', link: '/policies/terms' },
          { text: '免责声明', link: '/policies/disclaimer' },
          { text: '联系我们', link: '/policies/contact' }
        ] }
      ] }
    ]),

    // 侧边栏（自动剔除未发布/不存在的页面）
    sidebar: pruneSidebar({
      '/articles/MyBatis-Log-Panda': [
        {
          text: '版本日志',
          collapsed: false,
          items: [
            { text: 'v2025.9.8 (敬请期待)', link: '/articles/MyBatis-Log-Panda#v2025-9-8-敬请期待' },
            { text: 'v2025.9.7 (2026-01-28)', link: '/articles/MyBatis-Log-Panda#v2025-9-7-2026-01-28' },
            { text: 'v2025.9.6 (2026-01-23)', link: '/articles/MyBatis-Log-Panda#v2025-9-6-2026-01-23' },
            { text: 'v2025.9.5 (2026-01-20)', link: '/articles/MyBatis-Log-Panda#v2025-9-5-2026-01-20' },
            { text: 'v2025.9.4 (2026-01-17)', link: '/articles/MyBatis-Log-Panda#v2025-9-4-2026-01-17' },
            { text: 'v2025.9.3 (2026-01-13)', link: '/articles/MyBatis-Log-Panda#v2025-9-3-2026-01-13' },
            { text: 'v2025.9.2 (2025-12-05)', link: '/articles/MyBatis-Log-Panda#v2025-9-2-2025-12-05' },
            { text: 'v2025.9.1 (2025-12-05)', link: '/articles/MyBatis-Log-Panda#v2025-9-1-2025-12-05' },
            { text: 'v2025.8.1 (2025-12-03)', link: '/articles/MyBatis-Log-Panda#v2025-8-1-2025-12-03' },
            { text: 'v2025.7.1 (2025-12-02)', link: '/articles/MyBatis-Log-Panda#v2025-7-1-2025-12-02' },
            { text: 'v2025.6.1 (2025-11-28)', link: '/articles/MyBatis-Log-Panda#v2025-6-1-2025-11-28' }
          ]
        }
      ],
      '/articles/elasticsearch-log-info': [
        {
          text: '版本日志',
          collapsed: false,
          items: [
            { text: 'v2025.7.1 (敬请期待)', link: '/articles/elasticsearch-log-info#v2025-7-1-敬请期待' },
            { text: 'v2025.6.1 (2026-01-17)', link: '/articles/elasticsearch-log-info#v2025-6-1-2026-01-17' },
            { text: 'v2025.5.1 (2025-12-08)', link: '/articles/elasticsearch-log-info#v2025-5-1-2025-12-08' },
            { text: 'v2025.4.1 (2025-12-05)', link: '/articles/elasticsearch-log-info#v2025-4-1-2025-12-05' }
          ]
        }
      ],
      '/articles/gitpulse-intro': [
        {
          text: '版本日志',
          collapsed: false,
          items: [
            { text: 'v1.7.0 (敬请期待)', link: '/articles/gitpulse-intro#v1-7-0-敬请期待' },
            { text: 'v1.6.0 (2026-01-27)', link: '/articles/gitpulse-intro#v1-6-0-2026-01-27' },
            { text: 'v1.5.0 (2026-01-26)', link: '/articles/gitpulse-intro#v1-5-0-2026-01-26' },
            { text: 'v1.4.0 (2026-01-22)', link: '/articles/gitpulse-intro#v1-4-0-2026-01-22' },
            { text: 'v1.3.0 (2026-01-21)', link: '/articles/gitpulse-intro#v1-3-0-2026-01-21' },
            { text: 'v1.2.0 (2025-12-05)', link: '/articles/gitpulse-intro#v1-2-0-2025-12-05' }
          ]
        }
      ],
      '/articles/panda-coder-intro': [
        {
          text: '重构说明',
          collapsed: false,
          items: [
            { text: 'PandaCoder的解构与新生', link: '/articles/pandacoder-refactoring' }
          ]
        },
        {
          text: 'PandaCoder介绍',
          collapsed: false,
          items: [
            { text: '插件简介', link: '/articles/panda-coder-intro#插件简介' },
            { text: '主要功能', link: '/articles/panda-coder-intro#主要功能' },
            { text: '技术特点', link: '/articles/panda-coder-intro#技术特点' },
            { text: '使用场景', link: '/articles/panda-coder-intro#使用场景' },
            { text: '安装与配置', link: '/articles/panda-coder-intro#安装与配置' }
          ]
        },
        {
          text: '版本日志',
          collapsed: false,
          items: [
            { text: 'v2.4.8 (敬请期待)', link: '/articles/panda-coder-intro#v2-4-8-敬请期待' },
            { text: 'v2.4.7 (2025-11-19)', link: '/articles/panda-coder-intro#v2-4-7-2025-11-19' },
            { text: 'v2.4.6 (2025-11-14)', link: '/articles/panda-coder-intro#v2-4-6-2025-11-14' },
            { text: 'v2.4.5 (2025-11-4)', link: '/articles/panda-coder-intro#v2-4-5-2025-11-4' },
            { text: 'v2.4.4 (2025-11-1)', link: '/articles/panda-coder-intro#v2-4-4-2025-11-1' },
            { text: 'v2.4.3 (2025-10-31)', link: '/articles/panda-coder-intro#v2-4-3-2025-10-31' },
            { text: 'v2.4.2 (2025-10-29)', link: '/articles/panda-coder-intro#v2-4-2-2025-10-29' },
            { text: 'v2.4.1 (2025-10-28)', link: '/articles/panda-coder-intro#v2-4-1-2025-10-28' },
            { text: 'v2.4.0 (2025-10-25)', link: '/articles/panda-coder-intro#v2-4-0-2025-10-25' },
            { text: 'v2.3.0 (2025-10-25)', link: '/articles/panda-coder-intro#v2-3-0-2025-10-25' },
            { text: 'v2.2.0 (2025-10-23)', link: '/articles/panda-coder-intro#v2-2-0-2025-10-23' },
            { text: 'v2.1.0 (2025-10-23)', link: '/articles/panda-coder-intro#v2-1-0-2025-10-23' },
            { text: 'v2.0.0 (2025-10-19)', link: '/articles/panda-coder-intro#v2-0-0-2025-10-19' },
            { text: 'v1.1.9 (2024-12-21)', link: '/articles/panda-coder-intro#v1-1-9-2024-12-21' },
            { text: 'v1.1.8 (2024-12-20)', link: '/articles/panda-coder-intro#v1-1-8-2024-12-20' },
            { text: 'v1.1.7 (2024-12-19)', link: '/articles/panda-coder-intro#v1-1-7-2024-12-19' },
            { text: 'v1.1.6 (2024-11-15)', link: '/articles/panda-coder-intro#v1-1-6-2024-11-15' },
            { text: 'v1.1.5 (2024-10-20)', link: '/articles/panda-coder-intro#v1-1-5-2024-10-20' },
            { text: 'v1.1.4 (2024-09-25)', link: '/articles/panda-coder-intro#v1-1-4-2024-09-25' },
            { text: 'v1.1.3 (2024-08-30)', link: '/articles/panda-coder-intro#v1-1-3-2024-08-30' },
            { text: 'v1.1.2 (2024-08-15)', link: '/articles/panda-coder-intro#v1-1-2-2024-08-15' },
            { text: 'v1.1.1 (2024-08-01)', link: '/articles/panda-coder-intro#v1-1-1-2024-08-01' },
            { text: 'v1.1.0 (2024-07-15)', link: '/articles/panda-coder-intro#v1-1-0-2024-07-15' },
            { text: 'v1.0.0 (2024-06-01)', link: '/articles/panda-coder-intro#v1-0-0-2024-06-01' }
          ]
        }
      ],
      '/tutorials/java/': [
        {
          text: 'Java核心',
          collapsed: false,
          items: [
            { text: 'Java基础语法', link: '/tutorials/java/basics' },
            { text: '面向对象编程', link: '/tutorials/java/oop' },
            { text: '集合框架详解', link: '/tutorials/java/collections' },
            { text: '并发编程', link: '/tutorials/java/concurrency' },
          ]
        }
      ],
      '/tutorials/spring/': [
        {
          text: 'Spring框架',
          collapsed: false,
          items: [
            { text: 'Spring核心概念', link: '/tutorials/spring/core' },
            { text: 'Spring Boot入门', link: '/tutorials/spring/boot' },
            { text: 'Spring Cloud实战', link: '/tutorials/spring/cloud' },
          ]
        }
      ],
      '/projects/': [
        {
          text: '实战项目',
          collapsed: false,
          items: [
            { text: 'shuyixiao-agent：AI Agent 项目', link: '/projects/shuyixiao-agent' },
            { text: 'TorchV Unstructured：强大的文档解析库', link: '/projects/torchv-unstructured' },
            { text: 'TorchV Unstructured 优化建议', link: '/projects/torchv-unstructured-optimization' }
          ]
        }
      ],
      '/interview/': [
        {
          text: '面试题集',
          collapsed: false,
          items: [
            { text: 'Java面试题', link: '/interview/java' },
            { text: '数据库面试题', link: '/interview/database' },
            { text: '系统设计面试题', link: '/interview/system-design' },
          ]
        }
      ],
      '/tutorials/rag/': [
        {
          text: 'RAG从入门到精通',
          collapsed: false,
          items: [
            { text: '专栏介绍', link: '/tutorials/rag/' },
            {
              text: 'RAG基础概念',
              collapsed: true,
              items: [
                { text: '什么是RAG', link: '/tutorials/rag/basics/what-is-rag' },
                { text: 'RAG的核心组件', link: '/tutorials/rag/basics/core-components' },
                { text: 'RAG vs 传统搜索', link: '/tutorials/rag/basics/rag-vs-traditional-search' },
                { text: 'RAG的应用场景', link: '/tutorials/rag/basics/use-cases' }
              ]
            },
            {
              text: '文档处理与向量化',
              collapsed: true,
              items: [
                { text: '文档解析技术', link: '/tutorials/rag/document-processing/document-parsing' },
                { text: '文本分块策略', link: '/tutorials/rag/document-processing/text-chunking' },
                { text: '向量化模型选择', link: '/tutorials/rag/document-processing/embedding-models' },
                { text: '向量数据库选型', link: '/tutorials/rag/document-processing/vector-databases' }
              ]
            },
            {
              text: '检索技术进阶',
              collapsed: true,
              items: [
                { text: '相似度检索算法', link: '/tutorials/rag/retrieval/similarity-search' },
                { text: '混合检索策略', link: '/tutorials/rag/retrieval/hybrid-search' },
                { text: '重排序技术', link: '/tutorials/rag/retrieval/reranking' },
                { text: '检索优化技巧', link: '/tutorials/rag/retrieval/optimization' }
              ]
            },
            {
              text: '生成与优化',
              collapsed: true,
              items: [
                { text: '提示工程实践', link: '/tutorials/rag/generation/prompt-engineering' },
                { text: '上下文管理', link: '/tutorials/rag/generation/context-management' },
                { text: '生成质量控制', link: '/tutorials/rag/generation/quality-control' },
                { text: '幻觉问题解决', link: '/tutorials/rag/generation/hallucination-prevention' }
              ]
            },
            {
              text: '系统架构设计',
              collapsed: true,
              items: [
                { text: 'RAG系统架构模式', link: '/tutorials/rag/architecture/system-patterns' },
                { text: '微服务RAG架构', link: '/tutorials/rag/architecture/microservice-rag' },
                { text: '性能优化策略', link: '/tutorials/rag/architecture/performance-optimization' },
                { text: '监控与运维', link: '/tutorials/rag/architecture/monitoring' }
              ]
            },
            {
              text: '实战案例',
              collapsed: true,
              items: [
                { text: '企业知识库问答', link: '/tutorials/rag/cases/enterprise-kb' },
                { text: '代码助手实现', link: '/tutorials/rag/cases/code-assistant' },
                { text: '客服机器人', link: '/tutorials/rag/cases/customer-service' },
                { text: '文档智能分析', link: '/tutorials/rag/cases/document-analysis' }
              ]
            },
            {
              text: '工具与框架',
              collapsed: true,
              items: [
                { text: 'LangChain实战', link: '/tutorials/rag/tools/langchain' },
                { text: 'LlamaIndex应用', link: '/tutorials/rag/tools/llamaindex' },
                { text: 'RAGFlow使用指南', link: '/tutorials/rag/tools/ragflow' },
                { text: '开源RAG框架对比', link: '/tutorials/rag/tools/framework-comparison' }
              ]
            },
            {
              text: '进阶话题',
              collapsed: true,
              items: [
                { text: '多模态RAG', link: '/tutorials/rag/advanced/multimodal-rag' },
                { text: 'Agent与RAG结合', link: '/tutorials/rag/advanced/agent-rag' },
                { text: 'RAG评估体系', link: '/tutorials/rag/advanced/evaluation' },
                { text: '未来发展趋势', link: '/tutorials/rag/advanced/future-trends' }
              ]
            }
          ]
        }
      ],
      '/tutorials/es/': [
        {
          text: 'Elasticsearch',
          collapsed: false,
          items: [
            {
              text: '基础入门',
              collapsed: true,
              items: [
                { text: 'ES基础概念', link: '/tutorials/es/ES基础概念' },
                { text: 'Elasticsearch安装配置', link: '/tutorials/es/basics/installation' },
                { text: 'Elasticsearch如何查看索引列表', link: '/tutorials/es/basics/Elasticsearch如何查看索引列表' },
                { text: 'Elasticsearch分片的基本策略', link: '/tutorials/es/basics/Elasticsearch分片的基本策略' },
                { text: 'Elasticsearch健康值检查', link: '/tutorials/es/basics/Elasticsearch健康值检查' },
                { text: '为什么在ES不能简单地说索引等于表', link: '/tutorials/es/basics/为什么在ES不能简单地说索引等于表' },
                { text: 'Elasticsearch元数据与源数据详解', link: '/tutorials/es/basics/Elasticsearch元数据与源数据详解' },
                { text: '映射的基本概念', link: '/tutorials/es/basics/映射的基本概念' },
                { text: 'ES字段数据类型讲解基础版', link: '/tutorials/es/basics/ES字段数据类型讲解基础版' },
                { text: 'ES常用数字类型故事版', link: '/tutorials/es/basics/ES常用数字类型故事版' },
                { text: 'ES常用基本数据类型故事版', link: '/tutorials/es/basics/ES常用基本数据类型故事版' },
                { text: 'ES常用Keywords类型故事版', link: '/tutorials/es/basics/ES常用Keywords类型故事版' },
                { text: 'ES常用Dates（时间类型）故事版', link: '/tutorials/es/basics/ES常用Dates（时间类型）故事版' },
                { text: 'ES常用对象类型故事版', link: '/tutorials/es/basics/ES常用对象类型故事版' },
                { text: 'ES常用空间数据类型故事版', link: '/tutorials/es/basics/ES常用空间数据类型故事版' },
                { text: 'ES常用文档排名类型故事版', link: '/tutorials/es/basics/ES常用文档排名类型故事版' },
                { text: 'ES常用文本搜索类型故事版', link: '/tutorials/es/basics/ES常用文本搜索类型故事版' },
                { text: 'ES动态映射（Dynamic Field Mapping）故事版', link: '/tutorials/es/basics/ES动态映射（Dynamic Field Mapping）故事版' },
                { text: 'ES中Text vs Keyword故事版', link: '/tutorials/es/basics/ES中Text vs Keyword故事版' },
                { text: 'ES中映射参数故事版', link: '/tutorials/es/basics/ES中映射参数故事版' },
                { text: 'ES中分析器（Analyzer）故事版', link: '/tutorials/es/basics/ES中分析器（Analyzer）故事版' },
                { text: 'ES中Boost 参数故事版', link: '/tutorials/es/basics/ES中Boost参数故事版' },
                { text: 'ES中Coerce 参数故事版', link: '/tutorials/es/basics/ES中Coerce参数故事版' },
                { text: 'ES中Copy_to 参数故事版', link: '/tutorials/es/basics/ES中Copy_to参数故事版' },
                { text: 'ES中Doc_Values 与 Fielddata 故事版', link: '/tutorials/es/basics/ES中Doc_Values 与 Fielddata 故事版' },
                { text: 'ES中Dynamic 参数故事版', link: '/tutorials/es/basics/ES中Dynamic 参数故事版' },
                { text: 'ES中ignore_above参数故事版', link: '/tutorials/es/basics/ES中ignore_above参数故事版' },
                { text: 'ES中ignore_malformed参数故事版', link: '/tutorials/es/basics/ES中ignore_malformed参数故事版' },
                { text: 'ES中index参数故事版', link: '/tutorials/es/basics/ES中index参数故事版' },
                { text: 'ES中index_options参数故事版', link: '/tutorials/es/basics/ES中index_options参数故事版' },
                { text: 'ES中norms参数故事版', link: '/tutorials/es/basics/ES中norms参数故事版' },
                { text: 'ES中null_value参数故事版', link: '/tutorials/es/basics/ES中null_value参数故事版' },
                { text: 'ES中position_increment_gap参数故事版', link: '/tutorials/es/basics/ES中position_increment_gap参数故事版' },
                { text: 'ES中similarity参数故事版', link: '/tutorials/es/basics/ES中similarity参数故事版' },
                { text: 'ES中fields参数故事版', link: '/tutorials/es/basics/ES中fields参数故事版' },
                { text: 'ES中enable参数故事版', link: '/tutorials/es/basics/ES中enable参数故事版' },
                { text: 'ES中动态模板故事版', link: '/tutorials/es/basics/ES中动态模板故事版' },
                { text: 'ES中分词器故事版', link: '/tutorials/es/basics/ES中分词器故事版' },
                { text: 'ES中_analyze API故事版', link: '/tutorials/es/basics/ES中_analyze API故事版' },
                { text: 'ES中分词器组成故事版', link: '/tutorials/es/basics/ES中分词器组成故事版' },
                { text: 'ES中在映射中定义分词器故事版', link: '/tutorials/es/basics/ES中在映射中定义分词器故事版' },
                { text: 'ES客户端', link: '/tutorials/es/basics/ES客户端' },
                { text: 'ES聚合查询', link: '/tutorials/es/basics/ES聚合查询' }
              ]
            },
            {
              text: '索引与文档',
              collapsed: true,
              items: [
                { text: '索引命名规范', link: '/tutorials/es/index-document/索引命名规范' },
                { text: '索引的不可变性解决方案', link: '/tutorials/es/index-document/索引的不可变性解决方案' },
                { text: '查询索引&特定索引', link: '/tutorials/es/index-document/查询索引&特定索引' },
                { text: '索引CRUD操作', link: '/tutorials/es/index-document/索引CRUD操作' },
                { text: '映射与字段类型', link: '/tutorials/es/index-document/mapping-types' }
              ]
            },
            {
              text: '查询与搜索',
              collapsed: true,
              items: [
                { text: '查询和搜索', link: '/tutorials/es/query-search' },
                { text: 'DSL查询语法详解', link: '/tutorials/es/query-search/dsl-query' },
                { text: '全文搜索与匹配', link: '/tutorials/es/query-search/full-text-search' },
                { text: '复合查询与过滤器', link: '/tutorials/es/query-search/compound-queries' }
              ]
            },
            {
              text: '聚合分析',
              collapsed: true,
              items: [
                { text: '聚合分析', link: '/tutorials/es/aggregation' },
                { text: '指标聚合详解', link: '/tutorials/es/aggregation/metric-aggregations' },
                { text: '桶聚合与分组', link: '/tutorials/es/aggregation/bucket-aggregations' },
                { text: '管道聚合应用', link: '/tutorials/es/aggregation/pipeline-aggregations' }
              ]
            },
            {
              text: '性能优化',
              collapsed: true,
              items: [
                { text: '性能优化', link: '/tutorials/es/performance' },
                { text: '索引性能调优', link: '/tutorials/es/performance/index-optimization' },
                { text: '查询性能优化', link: '/tutorials/es/performance/query-optimization' },
                { text: '集群监控与运维', link: '/tutorials/es/performance/cluster-monitoring' }
              ]
            }
          ]
        }
      ],
      '/tutorials/algorithm/': [
        {
          text: '每周一道算法题',
          collapsed: false,
          items: [
            {
              text: '数组与字符串',
              collapsed: true,
              items: [
                { text: '加一', link: '/tutorials/algorithm/array-string/加一' },
                { text: '二进制求和', link: '/tutorials/algorithm/array-string/二进制求和' },
                { text: '两数之和', link: '/tutorials/algorithm/array-string/two-sum' },
                { text: '最长无重复子串', link: '/tutorials/algorithm/array-string/longest-substring' },
                { text: '盛最多水的容器', link: '/tutorials/algorithm/array-string/container-with-most-water' },
                { text: '三数之和', link: '/tutorials/algorithm/array-string/three-sum' }
              ]
            },
            {
              text: '链表操作',
              collapsed: true,
              items: [
                { text: '反转链表', link: '/tutorials/algorithm/linked-list/reverse-linked-list' },
                { text: '合并两个有序链表', link: '/tutorials/algorithm/linked-list/merge-two-sorted-lists' },
                { text: '环形链表检测', link: '/tutorials/algorithm/linked-list/linked-list-cycle' },
                { text: '删除链表的倒数第N个节点', link: '/tutorials/algorithm/linked-list/remove-nth-node' }
              ]
            },
            {
              text: '树与图',
              collapsed: true,
              items: [
                { text: '二叉树的最大深度', link: '/tutorials/algorithm/tree-graph/maximum-depth-of-binary-tree' },
                { text: '验证二叉搜索树', link: '/tutorials/algorithm/tree-graph/validate-binary-search-tree' },
                { text: '路径总和', link: '/tutorials/algorithm/tree-graph/path-sum' },
                { text: '岛屿数量', link: '/tutorials/algorithm/tree-graph/number-of-islands' }
              ]
            },
            {
              text: '动态规划',
              collapsed: true,
              items: [
                { text: '爬楼梯问题', link: '/tutorials/algorithm/dynamic-programming/爬楼梯问题' },
                { text: '最长递增子序列', link: '/tutorials/algorithm/dynamic-programming/longest-increasing-subsequence' },
                { text: '零钱兑换', link: '/tutorials/algorithm/dynamic-programming/coin-change' },
                { text: '编辑距离', link: '/tutorials/algorithm/dynamic-programming/edit-distance' }
              ]
            },
            {
              text: '贪心算法',
              collapsed: true,
              items: [
                { text: '买卖股票的最佳时机', link: '/tutorials/algorithm/greedy/best-time-to-buy-and-sell-stock' },
                { text: '跳跃游戏', link: '/tutorials/algorithm/greedy/jump-game' },
                { text: '加油站', link: '/tutorials/algorithm/greedy/gas-station' },
                { text: '分发饼干', link: '/tutorials/algorithm/greedy/assign-cookies' }
              ]
            },
            {
              text: '回溯算法',
              collapsed: true,
              items: [
                { text: '全排列', link: '/tutorials/algorithm/backtracking/permutations' },
                { text: '组合总和', link: '/tutorials/algorithm/backtracking/combination-sum' },
                { text: 'N皇后问题', link: '/tutorials/algorithm/backtracking/n-queens' },
                { text: '单词搜索', link: '/tutorials/algorithm/backtracking/word-search' }
              ]
            },
            {
              text: '排序与搜索',
              collapsed: true,
              items: [
                { text: '快速排序实现', link: '/tutorials/algorithm/sort-search/quick-sort' },
                { text: '归并排序实现', link: '/tutorials/algorithm/sort-search/merge-sort' },
                { text: '二分查找', link: '/tutorials/algorithm/sort-search/binary-search' },
                { text: '寻找旋转排序数组中的最小值', link: '/tutorials/algorithm/sort-search/find-minimum-in-rotated-sorted-array' }
              ]
            }
          ]
        }
      ],
      '/tutorials/insights/': [
        {
          text: '代码与人生',
          collapsed: false,
          items: [
            {
              text: '技术成长感悟',
              collapsed: true,
              items: [
                { text: '超越编码：程序员的核心竞争力思考', link: '/tutorials/insights/growth/beyond-coding-core-competitiveness' },
                { text: '从菜鸟到架构师的成长之路', link: '/tutorials/insights/growth/from-junior-to-architect' },
                { text: '迷茫不是病，是探索期的馈赠', link: '/tutorials/insights/growth/confusion-and-focus' },
                { text: '磨刀之道：从打工者到超级个体的修炼', link: '/tutorials/insights/growth/sharpen-the-blade' },
                { text: '产品化思维：如何让自己成为RAG领域的稀缺资产', link: '/tutorials/insights/growth/rag-product-thinking' },
                { text: 'RAG开源之路：在解析与检索之间寻找你的第一性原理', link: '/tutorials/insights/growth/rag-opensource-journey' },
                { text: '大模型时代的程序员成长悖论', link: '/tutorials/insights/growth/ai-copilot-era-growth' },
                { text: '技术选型的艺术与哲学', link: '/tutorials/insights/growth/technology-selection' },
                { text: '代码重构的智慧', link: '/tutorials/insights/growth/code-refactoring' },
                { text: '技术债务的思考', link: '/tutorials/insights/growth/technical-debt' },
                { text: '程序员如何学习技术', link: '/tutorials/insights/growth/程序员如何学习技术' },
                { text: '在低配云服务器上实现自动化部署：Drone CI + Gitee Webhook 的轻量级实践', link: '/tutorials/insights/growth/在低配云服务器上实现自动化部署：Drone CI + Gitee Webhook 的轻量级实践' },
                { text: '告别 Windows 原生桌面的平庸：深度解析 Seelen UI —— 为效率与颜值而生的开源桌面革命', link: '/tutorials/insights/growth/告别 Windows 原生桌面的平庸：深度解析 Seelen UI —— 为效率与颜值而生的开源桌面革命' },
                { text: '信号量（Semaphore）深度解析：从原理到实战', link: '/tutorials/insights/growth/信号量（Semaphore）深度解析：从原理到实战' },
                { text: 'Java 虚拟线程（Virtual Threads）深度解析', link: '/tutorials/insights/growth/Java 虚拟线程（Virtual Threads）深度解析' },
                { text: 'Claude Skills 深度解析报告：AI 代理生态中的新积木与工作流革命', link: '/tutorials/insights/growth/Claude Skills 深度解析报告：AI 代理生态中的新积木与工作流革命' },
                { text: '2026 智能体编程趋势报告', link: '/tutorials/insights/growth/2026 智能体编程趋势报告' },
                { text: 'MCP工具构建心得分享', link: '/tutorials/insights/growth/MCP工具构建心得分享' },
                { text: 'MCP、Function Call、业务接口（API） 三者的关系', link: '/tutorials/insights/growth/MCP、Function Call、业务接口（API） 三者的关系' },
                { text: 'MCP Inspector（v0.19.0）能力标签页解读', link: '/tutorials/insights/growth/MCP Inspector（v0.19.0）能力标签页解读' },
                { text: 'RESTful，JSON-RPC，HTTP之前的关系', link: '/tutorials/insights/growth/RESTful，JSON-RPC，HTTP之前的关系' },
                { text: '程序员在 AI 时代如何打磨技能、实现财富增长飞轮', link: '/tutorials/insights/growth/程序员在 AI 时代如何打磨技能、实现财富增长飞轮' },
                { text: 'RESTful，JSON-RPC，HTTP之前的关系', link: '/tutorials/insights/growth/RESTful，JSON-RPC，HTTP之前的关系' },
                { text: 'MCP工具模块开发的心得记录V1.0', link: '/tutorials/insights/growth/MCP工具模块开发的心得记录V1.0' },
                { text: 'Claude Code 插件市场项目详细文档', link: '/tutorials/insights/growth/Claude Code 插件市场项目详细文档' },
                { text: '实习生“听多了反而更乱”——服务端开发的自救方法论', link: '/tutorials/insights/growth/实习生“听多了反而更乱”——服务端开发的自救方法论' },
                { text: '代码迁移和重组的心得体会', link: '/tutorials/insights/growth/代码迁移和重组的心得体会' },
                { text: '旧互联网正在退场，Agent 才是未来的常住人口', link: '/tutorials/insights/growth/旧互联网正在退场，Agent 才是未来的常住人口' },
                { text: '数据智能时代下SaaS的“去意义化”与企业软件重构', link: '/tutorials/insights/growth/数据智能时代下SaaS的“去意义化”与企业软件重构' },
                { text: '算法效率与自主算力：中国AI正在探索一条差异化发展路径', link: '/tutorials/insights/growth/算法效率与自主算力：中国AI正在探索一条差异化发展路径' },
                { text: '赛博时代的“情人节葬礼”：GPT-4o停服背后的那场集体失恋', link: '/tutorials/insights/growth/赛博时代的“情人节葬礼”：GPT-4o停服背后的那场集体失恋' },
                { text: '大年初一AI界“开年第一炸”：OpenClaw之父入驻OpenAI，小扎马年首败！', link: '/tutorials/insights/growth/大年初一AI界“开年第一炸”：OpenClaw之父入驻OpenAI，小扎马年首败！' },
                { text: 'AI 上春晚：一场十四亿人的验收', link: '/tutorials/insights/growth/AI 上春晚：一场十四亿人的验收' },
                { text: '大年初四迎财神：春节之后中国AI应用竞争的新分水岭', link: '/tutorials/insights/growth/大年初四迎财神：春节之后中国AI应用竞争的新分水岭' },
                { text: '从DAU奴隶到TPD指挥官：春节复工，职场升维指南', link: '/tutorials/insights/growth/从DAU奴隶到TPD指挥官：春节复工，职场升维指南' },
                { text: '别再盯着反编译的.class发呆了！IDEA 一招让断点直跳源码', link: '/tutorials/insights/growth/别再盯着反编译的.class发呆了！IDEA 一招让断点直跳源码' },
                { text: '客户现场没网，Docker 镜像怎么快速部署？我把离线导入导出做成了一键化', link: '/tutorials/insights/growth/客户现场没网，Docker 镜像怎么快速部署？我把离线导入导出做成了一键化' },
                { text: '年入百万跃迁实战指南', link: '/tutorials/insights/growth/年入百万跃迁实战指南' },
                { text: '我用 Rust 做了一个跨平台护眼提醒工具 BlinkSpark', link: '/tutorials/insights/growth/我用 Rust 做了一个跨平台护眼提醒工具 BlinkSpark' },
                { text: 'AI 系统落地难的，从来不只是模型：一次企业级部署实施复盘', link: '/tutorials/insights/growth/AI 系统落地难的，从来不只是模型：一次企业级部署实施复盘' },
                { text: '技术圈爆火新词：Harness 工程，OpenAI 和 Anthropic 都在卷这个！', link: '/tutorials/insights/growth/技术圈爆火新词：Harness 工程，OpenAI 和 Anthropic 都在卷这个！' },
                { text: '一文讲透：大模型推理到底在做什么？从 Prefill 到 vLLM，全链路拆解', link: '/tutorials/insights/growth/一文讲透：大模型推理到底在做什么？从 Prefill 到 vLLM，全链路拆解' },
                { text: '重磅！Google 昨晚官宣桌面神器：Alt + Space 一键召唤 AI + 全局搜索，Windows 用户直接起飞！', link: '/tutorials/insights/growth/重磅！Google 昨晚官宣桌面神器：Alt + Space 一键召唤 AI + 全局搜索，Windows 用户直接起飞！' },
                { text: '为什么你的AI Agent聊着聊着就“跑偏”了？不是模型笨，是7大机制在“作妖”！附8大架构神器，彻底治愈“老年痴呆”', link: '/tutorials/insights/growth/为什么你的AI Agent聊着聊着就“跑偏”了？不是模型笨，是7大机制在“作妖”！附8大架构神器，彻底治愈“老年痴呆”' },
                { text: '为什么很多人的高蛋白饮食，像一个只配了 Elasticsearch、却没做重排的 RAG 系统？', link: '/tutorials/insights/growth/为什么很多人的高蛋白饮食，像一个只配了 Elasticsearch、却没做重排的 RAG 系统？' },
                { text: 'RAG评估必备 | Recall@K、MRR、NDCG 三指标，一文彻底讲透', link: '/tutorials/insights/growth/Recall@K、MRR、NDCG 三指标，一文彻底讲透' },
                { text: '我把设备指纹生成逻辑拆开了：它到底凭什么区分不同设备？', link: '/tutorials/insights/growth/我把设备指纹生成逻辑拆开了：它到底凭什么区分不同设备？' },
                { text: '一个 YML 开关，搞定 Chat 接口透明转发：支持跨环境调用的轻量级网关实践', link: '/tutorials/insights/growth/一个 YML 开关，搞定 Chat 接口透明转发：支持跨环境调用的轻量级网关实践' },
                { text: '一个 YML 开关，搞定 Chat 接口透明转发：支持跨环境调用的轻量级网关实践', link: '/tutorials/insights/growth/Avernet_WSL_Windows版本手册.md' }
              ]
            },
            {
              text: '职场人生思考',
              collapsed: true,
              items: [
                { text: '程序员的职业规划', link: '/tutorials/insights/career/career-planning' },
                { text: '在非理想工作中找到成长', link: '/tutorials/insights/career/growth-from-non-ideal-work' },
                { text: '25岁的选择：从平台思维到个人资产构建', link: '/tutorials/insights/career/25-years-choice' },
                { text: '罗振宇2025跨年演讲：在显白教诲之下，我们错过了哪些隐微真相', link: '/tutorials/insights/career/罗振宇2025跨年演讲：在显白教诲之下，我们错过了哪些隐微真相' },
                { text: '团队协作的艺术', link: '/tutorials/insights/career/team-collaboration' },
                { text: '职场沟通技巧', link: '/tutorials/insights/career/workplace-communication' }
              ]
            },
            {
              text: '学习心得分享',
              collapsed: true,
              items: [
                { text: '如何高效学习新技术', link: '/tutorials/insights/learning/learn-new-tech' },
                { text: '阅读源码的正确姿势', link: '/tutorials/insights/learning/read-source-code' },
                { text: '技术博客写作心得', link: '/tutorials/insights/learning/tech-blog-writing' },
                { text: '知识体系的构建', link: '/tutorials/insights/learning/knowledge-system' }
              ]
            },
            {
              text: '生活智慧点滴',
              collapsed: true,
              items: [
                { text: '认知边界：为何我们省不了认知之外的钱', link: '/tutorials/insights/life-wisdom/cognitive-money-management' },
                { text: '注意力守护：如何摆脱算法诱导的消费陷阱', link: '/tutorials/insights/life-wisdom/algorithmic-attention-trap' },
                { text: '工作与生活的平衡', link: '/tutorials/insights/life-wisdom/work-life-balance' },
                { text: '时间管理的艺术', link: '/tutorials/insights/life-wisdom/time-management' },
                { text: '兴趣爱好的培养', link: '/tutorials/insights/life-wisdom/hobbies' },
                { text: '自我驯化：喧嚣中守住专注', link: '/tutorials/insights/life-wisdom/self-mastery-focus-in-noise' }
              ]
            },
            {
              text: '创业与梦想',
              collapsed: true,
              items: [
                { text: '技术创业的思考', link: '/tutorials/insights/entrepreneurship/tech-startup' },
                { text: '产品思维的重要性', link: '/tutorials/insights/entrepreneurship/product-thinking' },
                { text: '产品思维的重要性之技术文章', link: '/tutorials/insights/entrepreneurship/产品思维的重要性之技术文章' },
                { text: '从技术到商业的转变', link: '/tutorials/insights/entrepreneurship/tech-to-business' },
                { text: '创业路上的坑与收获', link: '/tutorials/insights/entrepreneurship/startup-journey' },
                { text: '零后端、零数据库——我做了一个让 10000+ 人成功告白的开源工具', link: '/tutorials/insights/entrepreneurship/零后端、零数据库——我做了一个让 10000+ 人成功告白的开源工具' }
              ]
            },
            {
              text: '时间与效率',
              collapsed: true,
              items: [
                { text: 'AI 协作编程复盘：一次需求交付的效率提升', link: '/tutorials/insights/time-efficiency/AI协作编程复盘-一次需求交付的效率提升' },
                { text: 'Claude Code + Firecrawl MCP：让 AI 成为能上网查资料的“全栈搭档”', link: '/tutorials/insights/time-efficiency/Claude Code + Firecrawl MCP：让 AI 成为能上网查资料的“全栈搭档”' },
                { text: '任务优先级管理', link: '/tutorials/insights/time-efficiency/task-priority' },
                { text: '效率工具的使用心得', link: '/tutorials/insights/time-efficiency/efficiency-tools' }
              ]
            },
            {
              text: '心态与格局',
              collapsed: true,
              items: [
                { text: '被困局中的突破：当代码搬砖遇见人生迷茫', link: '/tutorials/insights/mindset/breaking-through-confusion' },
                { text: '程序员的格局修炼', link: '/tutorials/insights/mindset/developer-mindset' },
                { text: '面对挫折的心态调整', link: '/tutorials/insights/mindset/dealing-with-failure' },
                { text: '持续学习的内驱力', link: '/tutorials/insights/mindset/continuous-learning' },
                { text: '技术人的价值观', link: '/tutorials/insights/mindset/tech-values' }
              ]
            },
            {
              text: '财富与自由思维',
              collapsed: true,
              items: [
                { text: '纳瓦尔宝典：技术人的财富自由之路', link: '/tutorials/insights/wealth/naval-ravikant-guide' },
                { text: '专长与杠杆：程序员的核心资产', link: '/tutorials/insights/wealth/leverage-and-expertise' },
                { text: '从打工思维到资产思维', link: '/tutorials/insights/wealth/asset-mindset' },
                { text: '构建被动收入系统', link: '/tutorials/insights/wealth/passive-income' },
                { text: '技术博客项目的营利分析：纳瓦尔思维实战', link: '/tutorials/insights/wealth/project-monetization-naval' }
              ]
            }
          ]
        }
      ],
      '/tutorials/explorations/': [
        {
          text: '拾遗录',
          collapsed: false,
          items: [
            { text: '专栏介绍', link: '/tutorials/explorations/' },
            { text: '文章模板', link: '/tutorials/explorations/template' },
            { text: '如何使用LangGraph开发Agent', link: '/tutorials/explorations/如何使用LangGraph开发Agent' },
            { text: '初探 Rust', link: '/tutorials/explorations/rust-first-try' }
          ]
        }
      ],
      '/tutorials/architecture/': [
        {
          text: '筑·匠',
          collapsed: false,
          items: [
            { text: '专栏介绍', link: '/tutorials/architecture/' },
            {
              text: '系统架构设计',
              collapsed: true,
              items: [
                { text: '分布式系统架构设计', link: '/tutorials/architecture/system/distributed-system' },
                { text: '微服务架构设计实践', link: '/tutorials/architecture/system/microservice-design' },
                { text: '高并发系统架构方案', link: '/tutorials/architecture/system/high-concurrency' },
                { text: '领域驱动设计(DDD)实战', link: '/tutorials/architecture/system/ddd-practice' }
              ]
            },
            {
              text: '技术选型与方案',
              collapsed: true,
              items: [
                { text: '缓存架构设计', link: '/tutorials/architecture/solution/cache-architecture' },
                { text: '消息队列选型与实践', link: '/tutorials/architecture/solution/message-queue' },
                { text: '数据库架构设计', link: '/tutorials/architecture/solution/database-architecture' },
                { text: '搜索引擎架构方案', link: '/tutorials/architecture/solution/search-engine' }
              ]
            },
            {
              text: '性能优化实战',
              collapsed: true,
              items: [
                { text: 'JVM性能调优实践', link: '/tutorials/architecture/performance/jvm-tuning' },
                { text: '数据库性能优化方案', link: '/tutorials/architecture/performance/database-optimization' },
                { text: '接口性能优化实战', link: '/tutorials/architecture/performance/api-optimization' },
                { text: '前端性能优化方案', link: '/tutorials/architecture/performance/frontend-optimization' }
              ]
            },
            {
              text: '稳定性保障',
              collapsed: true,
              items: [
                { text: '限流降级熔断设计', link: '/tutorials/architecture/stability/rate-limit-downgrade' },
                { text: '灰度发布方案设计', link: '/tutorials/architecture/stability/gray-release' },
                { text: '容灾与高可用设计', link: '/tutorials/architecture/stability/disaster-recovery' },
                { text: '监控告警体系建设', link: '/tutorials/architecture/stability/monitoring-system' }
              ]
            },
            {
              text: '安全架构设计',
              collapsed: true,
              items: [
                {
                  text: '认证授权体系设计',
                  collapsed: true,
                  items: [
                    { text: '认证授权概述', link: '/tutorials/architecture/security/auth-system/' },
                    { text: 'SSO单点网页内嵌登录设计', link: '/tutorials/architecture/security/auth-system/SSO单点网页内嵌登录设计' },
                    { text: 'Session认证机制', link: '/tutorials/architecture/security/auth-system/session-auth' },
                    { text: 'JWT令牌认证实践', link: '/tutorials/architecture/security/auth-system/jwt-auth' },
                    { text: 'OAuth2.0授权框架', link: '/tutorials/architecture/security/auth-system/oauth2' },
                    { text: 'SSO单点登录设计', link: '/tutorials/architecture/security/auth-system/sso' },
                    { text: 'RBAC权限模型设计', link: '/tutorials/architecture/security/auth-system/rbac' },
                    { text: 'ABAC属性访问控制', link: '/tutorials/architecture/security/auth-system/abac' },
                    { text: '多因素认证(MFA)', link: '/tutorials/architecture/security/auth-system/mfa' },
                    { text: '第三方登录集成', link: '/tutorials/architecture/security/auth-system/third-party-login' },
                    { text: '微服务认证授权方案', link: '/tutorials/architecture/security/auth-system/microservice-auth' }
                  ]
                },
                { text: '数据加密方案设计', link: '/tutorials/architecture/security/data-encryption' },
                { text: '接口安全防护方案', link: '/tutorials/architecture/security/api-security' },
                { text: '安全审计系统设计', link: '/tutorials/architecture/security/audit-system' }
              ]
            },
            {
              text: '项目实战案例',
              collapsed: true,
              items: [
                { text: '电商系统架构设计', link: '/tutorials/architecture/cases/ecommerce-system' },
                { text: '社交平台架构方案', link: '/tutorials/architecture/cases/social-platform' },
                { text: '支付系统架构设计', link: '/tutorials/architecture/cases/payment-system' },
                { text: '内容管理系统设计', link: '/tutorials/architecture/cases/cms-system' }
              ]
            }
          ]
        }
      ],
      '/tutorials/musings/': [
        {
          text: '漫思录',
          collapsed: false,
          items: [
            { text: '专栏介绍', link: '/tutorials/musings/' },
            {
              text: '思考笔记',
              collapsed: true,
              items: [
                { text: '示例：技术思考的艺术', link: '/tutorials/musings/thoughts/example' },
                { text: '如何用AI的方式给自己助力', link: '/tutorials/musings/thoughts/如何用AI的方式给自己助力' },
                { text: 'AGI 前夜的 22 分钟：GPT-5.3-Codex 与 Claude Opus 4.6 的代理化巅峰决战与全球生产力重置深度研究报告', link: '/tutorials/musings/thoughts/AGI 前夜的 22 分钟：GPT-5.3-Codex 与 Claude Opus 4.6 的代理化巅峰决战与全球生产力重置深度研究报告' }
              ]
            },
            {
              text: '随笔草稿',
              collapsed: true,
              items: [
                { text: '示例：写作草稿存放', link: '/tutorials/musings/drafts/example' },
                { text: '草稿存放', link: '/tutorials/musings/drafts/草稿存放' }
              ]
            },
            {
              text: '灵感瞬间',
              collapsed: true,
              items: [
                { text: '示例：捕捉灵感的瞬间', link: '/tutorials/musings/inspirations/example' }
              ]
            }
          ]
        }
      ],
      '/tutorials/certifications/': [
        {
          text: '登科录',
          collapsed: false,
          items: [
            { text: '专栏介绍', link: '/tutorials/certifications/' },
            {
              text: '系统架构设计师（高级）',
              collapsed: true,
              items: [
                { text: '考试概述与备考规划', link: '/tutorials/certifications/system-architect/' },
                {
                  text: '综合知识',
                  collapsed: true,
                  items: [
                    { text: '计算机组成与体系结构', link: '/tutorials/certifications/system-architect/comprehensive/computer-architecture' },
                    { text: '操作系统', link: '/tutorials/certifications/system-architect/comprehensive/operating-system' },
                    { text: '数据库系统', link: '/tutorials/certifications/system-architect/comprehensive/database-system' },
                    { text: '计算机网络', link: '/tutorials/certifications/system-architect/comprehensive/computer-network' },
                    { text: '系统安全', link: '/tutorials/certifications/system-architect/comprehensive/system-security' },
                    { text: '软件工程', link: '/tutorials/certifications/system-architect/comprehensive/software-engineering' },
                    { text: '项目管理', link: '/tutorials/certifications/system-architect/comprehensive/project-management' }
                  ]
                },
                {
                  text: '案例分析',
                  collapsed: true,
                  items: [
                    { text: '系统架构设计案例', link: '/tutorials/certifications/system-architect/case-study/system-design' },
                    { text: '软件架构设计案例', link: '/tutorials/certifications/system-architect/case-study/software-architecture' },
                    { text: '数据库设计案例', link: '/tutorials/certifications/system-architect/case-study/database-design' },
                    { text: '网络架构设计案例', link: '/tutorials/certifications/system-architect/case-study/network-architecture' }
                  ]
                },
                {
                  text: '论文写作',
                  collapsed: true,
                  items: [
                    { text: '论文写作技巧与模板', link: '/tutorials/certifications/system-architect/thesis/writing-skills' },
                    { text: '历年真题范文赏析', link: '/tutorials/certifications/system-architect/thesis/sample-papers' }
                  ]
                },
                {
                  text: '历年真题',
                  collapsed: true,
                  items: [
                    { text: '综合知识真题', link: '/tutorials/certifications/system-architect/exam-papers/comprehensive' },
                    { text: '案例分析真题', link: '/tutorials/certifications/system-architect/exam-papers/case-study' }
                  ]
                }
              ]
            }
          ]
        }
      ],
      '/tutorials/jinghuan-ai/': [
        {
          text: '境焕',
          collapsed: false,
          items: [
            { text: '专栏介绍', link: '/tutorials/jinghuan-ai/' },
            { text: 'ChatGPT Images 2.6 到咪咪的生活日记', link: '/tutorials/jinghuan-ai/mimi-sticker-making' }
          ]
        }
      ],
      '/tutorials/treasures/': [
        {
          text: '拾珍录',
          collapsed: false,
          items: [
            { text: '专栏介绍', link: '/tutorials/treasures/' },
            {
              text: '开发利器',
              collapsed: true,
              items: [
                { text: '编程工具推荐', link: '/tutorials/treasures/tools/dev-tools' },
                { text: '效率神器集锦', link: '/tutorials/treasures/tools/productivity-tools' },
                { text: '在线工具箱', link: '/tutorials/treasures/tools/online-tools' }
              ]
            },
            {
              text: '优质站点',
              collapsed: true,
              items: [
                { text: '技术社区精选', link: '/tutorials/treasures/websites/tech-communities' },
                { text: '学习资源站', link: '/tutorials/treasures/websites/learning-sites' },
                { text: '设计素材库', link: '/tutorials/treasures/websites/design-resources' }
              ]
            },
            {
              text: '精选文章',
              collapsed: true,
              items: [
                { text: '技术好文分享', link: '/tutorials/treasures/articles/tech-articles' },
                { text: '架构设计案例', link: '/tutorials/treasures/articles/architecture-cases' },
                { text: '职场成长心得', link: '/tutorials/treasures/articles/career-insights' }
              ]
            },
            {
              text: '资源宝库',
              collapsed: true,
              items: [
                { text: '开源项目推荐', link: '/tutorials/treasures/resources/open-source' },
                { text: '电子书资源', link: '/tutorials/treasures/resources/ebooks' },
                { text: '视频教程精选', link: '/tutorials/treasures/resources/video-courses' }
              ]
            }
          ]
        }
      ],
      '/recommendations/': [
        {
          text: '书单推荐',
          collapsed: false,
          items: [
            { text: '📚 书单首页', link: '/recommendations/' },
            {
              text: '技术成长类',
              collapsed: false,
              items: [
                { text: '深入理解Java虚拟机', link: '/recommendations/books/understanding-jvm' },
                { text: '设计模式', link: '/recommendations/books/design-patterns' },
                { text: '重构', link: '/recommendations/books/refactoring' },
                { text: '代码整洁之道', link: '/recommendations/books/clean-code' },
                { text: 'Elasticsearch权威指南', link: '/recommendations/books/elasticsearch-guide' },
                { text: '微服务架构设计模式', link: '/recommendations/books/microservices-patterns' }
              ]
            },
            {
              text: 'AI与大模型',
              collapsed: false,
              items: [
                { text: '动手学深度学习', link: '/recommendations/books/dive-into-deep-learning' },
                { text: '大规模语言模型', link: '/recommendations/books/large-language-models' }
              ]
            },
            {
              text: '职场与成长',
              collapsed: false,
              items: [
                { text: '程序员修炼之道', link: '/recommendations/books/pragmatic-programmer' },
                { text: '软技能', link: '/recommendations/books/soft-skills' },
                { text: '凤凰架构', link: '/recommendations/books/phoenix-architecture' }
              ]
            },
            {
              text: '思维与人生',
              collapsed: false,
              items: [
                { text: '纳瓦尔宝典', link: '/recommendations/books/naval-almanack' },
                { text: '黑客与画家', link: '/recommendations/books/hackers-and-painters' },
                { text: '穷查理宝典', link: '/recommendations/books/poor-charlies-almanack' },
                { text: '原则', link: '/recommendations/books/principles' },
                { text: '认知觉醒', link: '/recommendations/books/cognitive-awakening' }
              ]
            },
            {
              text: '阅读指南',
              collapsed: false,
              items: [
                { text: '如何选书', link: '/recommendations/#如何选书' },
                { text: '如何读书', link: '/recommendations/#如何读书' },
                { text: '阅读习惯', link: '/recommendations/#阅读建议' }
              ]
            }
          ]
        }
      ],
    }),

    // 社交链接
    socialLinks: [
      { icon: 'github', link: 'https://github.com/shuyixiao-better' },
      {
        icon: {
          svg: '<svg t="1632200514682" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2880" width="200" height="200"><path d="M512 1024C229.222 1024 0 794.778 0 512S229.222 0 512 0s512 229.222 512 512-229.222 512-512 512z m259.149-568.883h-290.74a25.293 25.293 0 0 0-25.292 25.293l-0.026 63.206c0 13.952 11.315 25.293 25.267 25.293h177.024c13.978 0 25.293 11.315 25.293 25.267v12.646a75.853 75.853 0 0 1-75.853 75.853h-240.23a25.293 25.293 0 0 1-25.267-25.293V417.203a75.853 75.853 0 0 1 75.827-75.853h353.946a25.293 25.293 0 0 0 25.267-25.292l0.077-63.207a25.293 25.293 0 0 0-25.268-25.293H417.152a189.62 189.62 0 0 0-189.62 189.645V771.15c0 13.977 11.316 25.293 25.294 25.293h372.94a170.65 170.65 0 0 0 170.65-170.65V480.384a25.293 25.293 0 0 0-25.293-25.267z" fill="currentColor"></path></svg>'
        }, link: 'https://gitee.com/shuyixiao-only'
      }
    ],

    // 页脚
    footer: {
      message: '<span class="footer-brand">PoeticCoder</span> · 以诗心写代码，以匠心走人生 · <a href="/about/">关于我</a> · <a href="/policies/privacy-policy">隐私政策</a> · <a href="/policies/terms">服务条款</a> · <a href="/policies/disclaimer">免责声明</a> · <a href="/policies/contact">联系我们</a>',
      copyright: '© 2023–present 境焕 · PoeticCoder<span id="site-runtime"></span><span id="site-visits-container"></span><span class="footer-motto">他日卧龙终得雨 今朝放鹤且冲天</span>'
    },

    // 搜索
    search: {
      provider: 'local'
    },

    // 大纲设置（从h2到h4）
    outline: {
      level: [2, 4],
      label: '目录'
    },

    // 文章元数据
    lastUpdated: {
      text: '最后更新于'
    },

    // 文章导航
    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },

    // 编辑链接（已禁用）
    // editLink: {
    //   pattern: 'https://github.com/shuyixiao-better/shuyixiao-studio/edit/main/docs/:path',
    //   text: '在 GitHub 上编辑此页'
    // }
  },

  // Markdown 配置
  markdown: {
    // 启用语法高亮
    theme: {
      light: 'github-light',
      dark: 'github-dark'
    },
    // 代码块配置
    lineNumbers: true
  },

  // Mermaid 配置
  mermaid: {
    // 可选配置项
  },
  mermaidPlugin: {
    class: "mermaid my-class" // 设置额外类名，可选
  },

  // 动态注入 SEO 元数据
  transformHead({ pageData }) {
    const head: any[] = []

    // 0. noindex：frontmatter 中设置 noindex: true 的页面告诉搜索引擎不要收录
    if (pageData.frontmatter.noindex) {
      head.push(['meta', { name: 'robots', content: 'noindex, follow' }])
    }

    // 1. Canonical URL (规范链接)
    // 移除 .md 后缀，处理 index.md
    const relativePath = pageData.relativePath.replace(/index\.md$/, '').replace(/\.md$/, '')
    const url = `https://www.poeticcoder.com/${relativePath}`
    head.push(['link', { rel: 'canonical', href: url }])

    // 2. Open Graph (社交媒体分享)
    head.push(['meta', { property: 'og:url', content: url }])
    head.push(['meta', { property: 'og:title', content: pageData.title || SITE_TITLE }])
    head.push(['meta', { property: 'og:description', content: pageData.description || SITE_DESCRIPTION }])
    // 使用默认封面图，如果有文章特定封面图可以在 frontmatter 中指定 cover 字段
    const image = pageData.frontmatter.cover || 'https://www.poeticcoder.com/logo.png'
    head.push(['meta', { property: 'og:image', content: image }])

    // 3. Twitter Card
    head.push(['meta', { name: 'twitter:card', content: 'summary_large_image' }])
    head.push(['meta', { name: 'twitter:title', content: pageData.title || SITE_TITLE }])
    head.push(['meta', { name: 'twitter:description', content: pageData.description || SITE_DESCRIPTION }])
    head.push(['meta', { name: 'twitter:image', content: image }])

    // 4. JSON-LD (结构化数据)
    if (pageData.frontmatter.layout !== 'home') {
      const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": pageData.title,
        "image": [image],
        "datePublished": pageData.frontmatter.date ? new Date(pageData.frontmatter.date).toISOString() : undefined,
        "dateModified": pageData.lastUpdated ? new Date(pageData.lastUpdated).toISOString() : undefined,
        "author": [{
          "@type": "Person",
          "name": pageData.frontmatter.author || "境焕",
          "url": "https://www.poeticcoder.com/about/"
        }]
      }
      // 只有当有日期时才添加，避免无效数据
      if (jsonLd.datePublished) {
        head.push(['script', { type: 'application/ld+json' }, JSON.stringify(jsonLd)])
      }
    }

    return head
  }
}))

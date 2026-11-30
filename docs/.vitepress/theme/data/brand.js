/**
 * PoeticCoder brand content model.
 * Homepage sections read from here so copy, links and products can be maintained
 * without touching layout code. All links point to existing routes.
 */

export const brand = {
  name: 'PoeticCoder',
  author: '境焕',
  sloganZh: '以诗心写代码，以匠心走人生。',
  sloganEn: 'Build with logic. Live with poetry.',
  since: 2023,
  location: 'Hangzhou',
  coords: 'N30°15′ · E120°10′'
}

/** 五个核心入口：技术 · 产品 · 商业 · 思想 · 阅读 */
export const pillars = [
  {
    key: 'engineering', zh: '技术', en: 'Engineering', icon: 'engineering', link: '/articles/',
    desc: 'Java、架构、检索与 AI 工程。把复杂系统拆开，讲清楚。',
    links: [['RAG 从入门到精通', '/tutorials/rag/'], ['Elasticsearch', '/tutorials/es/'], ['筑·匠 架构', '/tutorials/architecture/']]
  },
  {
    key: 'product', zh: '产品', en: 'Products', icon: 'product', link: '/projects/',
    desc: '从真实痛点出发的开发者工具、IDE 插件与开源项目。',
    links: [['GitPulse', '/articles/gitpulse-intro'], ['MyBatis Log Panda', '/articles/MyBatis-Log-Panda'], ['实战项目', '/projects/']]
  },
  {
    key: 'business', zh: '商业', en: 'Business', icon: 'business', link: '/tools/',
    desc: '独立创造的另一半：服务、定价、交付与 AI 产品化实践。',
    links: [['工具与服务', '/tools/'], ['境焕 · AI 实践', '/tutorials/jinghuan-ai/'], ['合作咨询', '/policies/contact']]
  },
  {
    key: 'thinking', zh: '思想', en: 'Essays', icon: 'thinking', link: '/tutorials/insights/',
    desc: '代码之外的长期主义：关于工作、成长与生活的慢思考。',
    links: [['代码与人生', '/tutorials/insights/'], ['漫思录', '/tutorials/musings/'], ['拾遗录', '/tutorials/explorations/']]
  },
  {
    key: 'reading', zh: '阅读', en: 'Library', icon: 'reading', link: '/recommendations/',
    desc: '读过并愿意推荐的书，以及工作中遇见的珍贵资源。',
    links: [['书单推荐', '/recommendations/'], ['拾珍录', '/tutorials/treasures/'], ['每周算法', '/tutorials/algorithm/']]
  }
]

/** 自研产品与开源作品 */
export const works = [
  {
    name: 'GitPulse', kind: 'IntelliJ 插件 · 自研', link: '/articles/gitpulse-intro',
    desc: '把 Git 提交转化为可量化的工作证明。周报、复盘与面试，用数据说话。',
    tags: ['Git 分析', '效率', '免费']
  },
  {
    name: 'MyBatis Log Panda', kind: 'IntelliJ 插件 · 自研', link: '/articles/MyBatis-Log-Panda',
    desc: '实时还原可执行 SQL。线上排障时，五秒定位问题语句。',
    tags: ['MyBatis', 'SQL', '排障']
  },
  {
    name: 'PandaCoder', kind: 'IntelliJ 插件 · 自研', link: '/articles/panda-coder-intro',
    desc: '面向中文开发者的编码助手：中文转命名、模板与 Bug 记录。',
    tags: ['中文编程', '命名', '模板']
  },
  {
    name: 'Elasticsearch Log', kind: 'IntelliJ 插件 · 自研', link: '/articles/elasticsearch-log-info',
    desc: '捕获并格式化 ES 查询 DSL，让搜索调试像读日志一样直观。',
    tags: ['Elasticsearch', 'DSL', '调试']
  },
  {
    name: 'BlinkSpark', kind: 'Rust · 开源', link: 'https://github.com/shuyixiao-better/BlinkSpark', external: true,
    desc: '轻量、安静的跨平台护眼提醒。把 20-20-20 变成可持续的日常节奏。',
    tags: ['Rust', '跨平台', '开源']
  },
  {
    name: 'shuyixiao-agent', kind: 'Python · 开源', link: '/projects/shuyixiao-agent',
    desc: '基于 LangGraph 的智能 Agent 工程实践，记录从原型到可用的全过程。',
    tags: ['LangGraph', 'Agent', 'AI']
  }
]

/** 专业能力 */
export const capabilities = [
  { no: '01', title: '后端架构与工程化', desc: 'Java · Spring · 微服务 · Elasticsearch。高可用系统设计、性能治理与代码质量体系。' },
  { no: '02', title: 'AI 应用落地', desc: 'RAG · Agent · LLM 工程。从知识库检索到智能体编排，关注可用、可评估、可维护。' },
  { no: '03', title: '开发者工具', desc: 'IntelliJ 平台插件与效率工具。从个人痛点出发，打磨成可长期维护的产品。' },
  { no: '04', title: '技术写作与咨询', desc: '体系化专栏、方案评审与技术咨询。把经验整理成他人可复用的方法。' }
]

/** 订阅与社交渠道 */
export const channels = [
  { key: 'rss', label: 'RSS', desc: '用阅读器订阅全部更新', link: '/rss/', icon: 'rss' },
  { key: 'wechat', label: '公众号', desc: '每周的思考与实践', link: '/about/wechat', icon: 'message' },
  { key: 'github', label: 'GitHub', desc: '开源代码与作品', link: 'https://github.com/shuyixiao-better', icon: 'github', external: true },
  { key: 'gitee', label: 'Gitee', desc: '国内镜像仓库', link: 'https://gitee.com/shuyixiao-only', icon: 'code', external: true }
]

/** 文章路径 → 栏目名 */
const sections = {
  articles: '技术文章', projects: '实战项目', recommendations: '书单', tools: '工具',
  rag: 'RAG', es: 'Elasticsearch', algorithm: '算法', architecture: '筑·匠', certifications: '登科录',
  explorations: '拾遗录', insights: '代码与人生', 'jinghuan-ai': 'AI 实践', musings: '漫思录', treasures: '拾珍录'
}
export function sectionOf(url = '') {
  const parts = url.split('/').filter(Boolean)
  const key = parts[0] === 'tutorials' ? parts[1] : parts[0]
  return sections[key] || '随笔'
}
export function readingMinutes(words = 0) {
  return Math.max(1, Math.round(words / 400))
}
export function formatDate(value) {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10)
}

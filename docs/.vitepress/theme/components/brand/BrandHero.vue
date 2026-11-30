<script setup>
import { withBase } from 'vitepress'
import { data as posts } from '../../utils/posts.data.js'
import { brand, works, pillars } from '../../data/brand.js'
import LineIcon from '../LineIcon.vue'
import InkLandscape from './InkLandscape.vue'

const stats = [
  { value: posts.length, label: '篇原创文章' },
  { value: 10, label: '个专栏' },
  { value: works.length, label: '件自研作品' },
  { value: new Date().getFullYear() - brand.since + 1, label: '年持续写作' }
]
</script>

<template>
  <section class="pc-hero" aria-labelledby="pc-hero-title">
    <div class="pc-hero__copy">
      <p class="pc-label"><span class="pc-label__dot" aria-hidden="true"></span>PoeticCoder · 境焕的数字花园</p>
      <h1 id="pc-hero-title" class="pc-hero__title">
        <span>以诗心写代码，</span><span>以匠心走人生。</span>
      </h1>
      <p class="pc-hero__en" lang="en">{{ brand.sloganEn }}</p>
      <p class="pc-hero__lead">
        我是境焕，一名在杭州写代码的工程师。多年深耕 Java 与 AI 工程，打磨自己的开发者工具，
        也在交易、Web3 与身体管理中实践长期主义。这里收藏我的写作、作品与思考。
      </p>
      <div class="pc-hero__actions">
        <a class="pc-btn pc-btn--primary" :href="withBase('/articles/')">开始阅读<LineIcon name="arrow" /></a>
        <a class="pc-btn pc-btn--ghost" :href="withBase('/projects/')">浏览作品</a>
        <a class="pc-btn pc-btn--text" :href="withBase('/about/')">关于我</a>
      </div>
    </div>

    <div class="pc-hero__art">
      <InkLandscape variant="hero" :coords="`${brand.location} · ${brand.coords}`" />
    </div>

    <dl class="pc-hero__stats">
      <div v-for="s in stats" :key="s.label" class="pc-stat">
        <dt class="pc-stat__label">{{ s.label }}</dt>
        <dd class="pc-stat__value">{{ s.value }}</dd>
      </div>
    </dl>
  </section>
</template>

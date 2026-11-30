<script setup>
import { withBase } from 'vitepress'
import { data as posts } from '../../utils/posts.data.js'
import { sectionOf, readingMinutes, formatDate } from '../../data/brand.js'
import LineIcon from '../LineIcon.vue'
import SectionHead from './SectionHead.vue'

// Curated first (frontmatter `featured: true`), then the newest writing.
const ordered = [...posts.filter(p => p.featured), ...posts.filter(p => !p.featured)]
const [lead, ...rest] = ordered.slice(0, 6)
</script>

<template>
  <section class="pc-section" aria-labelledby="pc-featured-title">
    <SectionHead
      id="pc-featured-title"
      index="02"
      kicker="Writing"
      title="精选文章"
      desc="写给未来的自己，也写给同路的你。"
      link="/articles/"
      link-text="全部文章"
    />
    <div v-if="lead" class="pc-featured">
      <article class="pc-lead">
        <p class="pc-meta">
          <span class="pc-tag">{{ sectionOf(lead.url) }}</span>
          <time :datetime="formatDate(lead.date)">{{ formatDate(lead.date) }}</time>
          <span>约 {{ readingMinutes(lead.wordCount) }} 分钟</span>
        </p>
        <h3 class="pc-lead__title"><a :href="withBase(lead.url)">{{ lead.title }}</a></h3>
        <p v-if="lead.description" class="pc-lead__desc">{{ lead.description }}</p>
        <a class="pc-link" :href="withBase(lead.url)" :aria-label="`阅读全文：${lead.title}`">阅读全文<LineIcon name="arrow" /></a>
      </article>
      <ol class="pc-list">
        <li v-for="post in rest" :key="post.url" class="pc-list__item">
          <a :href="withBase(post.url)">
            <span class="pc-meta">
              <span class="pc-tag pc-tag--quiet">{{ sectionOf(post.url) }}</span>
              <time :datetime="formatDate(post.date)">{{ formatDate(post.date) }}</time>
            </span>
            <span class="pc-list__title">{{ post.title }}</span>
          </a>
        </li>
      </ol>
    </div>
  </section>
</template>

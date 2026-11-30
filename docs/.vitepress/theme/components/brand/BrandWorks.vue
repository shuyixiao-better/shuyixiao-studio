<script setup>
import { withBase } from 'vitepress'
import { works } from '../../data/brand.js'
import LineIcon from '../LineIcon.vue'
import SectionHead from './SectionHead.vue'
const href = w => (w.external ? w.link : withBase(w.link))
</script>

<template>
  <section class="pc-section" aria-labelledby="pc-works-title">
    <SectionHead
      id="pc-works-title"
      index="03"
      kicker="Works"
      title="自研产品与开源作品"
      desc="每一件作品都始于一个真实的麻烦，终于一个可以长期维护的工具。"
      link="/tools/"
      link-text="全部工具与服务"
    />
    <ul class="pc-works">
      <li v-for="w in works" :key="w.name" class="pc-work">
        <a
          :href="href(w)"
          :target="w.external ? '_blank' : undefined"
          :rel="w.external ? 'noopener noreferrer' : undefined"
        >
          <span class="pc-work__kind">{{ w.kind }}</span>
          <span class="pc-work__name" lang="en">
            {{ w.name }}
            <LineIcon :name="w.external ? 'external' : 'arrow'" />
            <span v-if="w.external" class="sr-only">（在新窗口打开）</span>
          </span>
          <span class="pc-work__desc">{{ w.desc }}</span>
          <span class="pc-work__tags">
            <span v-for="t in w.tags" :key="t">{{ t }}</span>
          </span>
        </a>
      </li>
    </ul>
  </section>
</template>

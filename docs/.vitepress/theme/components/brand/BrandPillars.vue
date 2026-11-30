<script setup>
import { withBase } from 'vitepress'
import { pillars } from '../../data/brand.js'
import LineIcon from '../LineIcon.vue'
import SectionHead from './SectionHead.vue'
</script>

<template>
  <section class="pc-section" aria-labelledby="pc-pillars-title">
    <SectionHead
      id="pc-pillars-title"
      index="01"
      kicker="Index"
      title="五个入口，一条长路"
      desc="技术是骨架，产品与商业是双手，思想与阅读是呼吸。"
    />
    <ol class="pc-pillars">
      <li v-for="(p, i) in pillars" :key="p.key" class="pc-pillar">
        <a class="pc-pillar__main" :href="withBase(p.link)">
          <span class="pc-pillar__top">
            <LineIcon :name="p.icon" />
            <span class="pc-pillar__no">0{{ i + 1 }}</span>
          </span>
          <span class="pc-pillar__zh">{{ p.zh }}</span>
          <span class="pc-pillar__en" lang="en">{{ p.en }}</span>
          <span class="pc-pillar__desc">{{ p.desc }}</span>
        </a>
        <ul class="pc-pillar__links" :aria-label="`${p.zh}相关栏目`">
          <li v-for="[text, href] in p.links" :key="href">
            <a :href="withBase(href)">{{ text }}</a>
          </li>
        </ul>
      </li>
    </ol>
  </section>
</template>

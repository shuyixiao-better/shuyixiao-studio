<script setup>
import { withBase } from 'vitepress'
import explorations from '../../data/explorations.js'
import { data as posts } from '../../utils/posts.data.js'
import { formatDate, sectionOf } from '../../data/brand.js'
import LineIcon from '../LineIcon.vue'
import SectionHead from './SectionHead.vue'

const latest = posts[0]
</script>

<template>
  <section class="pc-section" aria-labelledby="pc-now-title">
    <SectionHead
      id="pc-now-title"
      index="04"
      kicker="Thoughts & Now"
      title="思想与近况"
      desc="慢一点想清楚，再快一点去做。"
    />
    <div class="pc-now">
      <figure class="pc-essay">
        <blockquote class="pc-essay__quote">
          <p>人生是一个长期项目，<br />值得认真记录。</p>
        </blockquote>
        <div class="pc-essay__body">
          <p>
            每一篇笔记，都是时光的印记。从多年工程实践，到交易、身体与生活里的新尝试，
            我希望留下真实的观察，而不是漂亮的结论。
          </p>
          <p>
            并非每次投入都能立竿见影。但持续记录、认真复盘，时间会给出答案。
            愿这些文字，为同行的你提供一点参考。
          </p>
        </div>
        <figcaption class="pc-essay__sign">
          <span>—— 境焕</span>
          <a class="pc-link" :href="withBase('/tutorials/insights/')">读更多随笔<LineIcon name="arrow" /></a>
        </figcaption>
      </figure>

      <aside class="pc-nowlist" aria-labelledby="pc-nowlist-title">
        <h3 id="pc-nowlist-title" class="pc-nowlist__title">
          <span class="pc-pulse" aria-hidden="true"></span>此刻正在
        </h3>
        <ul>
          <li v-for="item in explorations" :key="item.title">
            <LineIcon :name="item.icon" />
            <div>
              <p class="pc-nowlist__name">{{ item.title }}</p>
              <p class="pc-nowlist__desc">{{ item.desc }}</p>
            </div>
          </li>
        </ul>
        <p v-if="latest" class="pc-nowlist__foot">
          最近更新 · <time :datetime="formatDate(latest.date)">{{ formatDate(latest.date) }}</time>
          <a :href="withBase(latest.url)">{{ sectionOf(latest.url) }}：{{ latest.title }}</a>
        </p>
      </aside>
    </div>
  </section>
</template>

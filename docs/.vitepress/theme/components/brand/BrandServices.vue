<script setup>
import { withBase } from 'vitepress'
import { capabilities } from '../../data/brand.js'
import { getFeaturedProducts } from '../../../data/affiliate'
import LineIcon from '../LineIcon.vue'
import SectionHead from './SectionHead.vue'

// Commercial links stay quiet, clearly disclosed, and never interrupt reading.
const kit = getFeaturedProducts(4)
</script>

<template>
  <section id="cooperate" class="pc-section" aria-labelledby="pc-services-title">
    <SectionHead
      id="pc-services-title"
      index="05"
      kicker="Capabilities"
      title="专业能力与合作"
      desc="如果你在做一件需要工程判断与长期投入的事，我们或许可以聊聊。"
    />
    <div class="pc-services">
      <ol class="pc-caps">
        <li v-for="c in capabilities" :key="c.no" class="pc-cap">
          <span class="pc-cap__no">{{ c.no }}</span>
          <div>
            <h3 class="pc-cap__title">{{ c.title }}</h3>
            <p class="pc-cap__desc">{{ c.desc }}</p>
          </div>
        </li>
      </ol>

      <aside class="pc-cta" aria-labelledby="pc-cta-title">
        <h3 id="pc-cta-title" class="pc-cta__title">一起做点<br />值得长期做的事</h3>
        <p class="pc-cta__desc">技术咨询 · 定制开发 · 方案评审 · 内容合作</p>
        <div class="pc-cta__actions">
          <a class="pc-btn pc-btn--primary" :href="withBase('/policies/contact')"><LineIcon name="mail" />发起合作</a>
          <a class="pc-btn pc-btn--ghost" :href="withBase('/tools/')">查看服务</a>
        </div>
        <p class="pc-cta__note">通常在 48 小时内回复。</p>
      </aside>
    </div>

    <div v-if="kit.length" class="pc-kit">
      <p class="pc-kit__label">我正在使用</p>
      <ul class="pc-kit__list">
        <li v-for="p in kit" :key="p.id">
          <a :href="p.link" target="_blank" rel="sponsored noopener noreferrer">{{ p.title }}</a>
        </li>
      </ul>
      <p class="pc-kit__disclosure"><LineIcon name="info" />含推广链接，收益用于本站长期运营；推荐与否只取决于是否真正好用。</p>
    </div>
  </section>
</template>

<script setup>
import { withBase } from 'vitepress'
import { channels } from '../../data/brand.js'
import LineIcon from '../LineIcon.vue'
import InkLandscape from './InkLandscape.vue'
const href = c => (c.external ? c.link : withBase(c.link))
</script>

<template>
  <section class="pc-subscribe" aria-labelledby="pc-subscribe-title">
    <div class="pc-subscribe__art"><InkLandscape variant="band" /></div>
    <div class="pc-subscribe__inner">
      <div class="pc-subscribe__copy">
        <p class="pc-label pc-label--inverse"><span class="pc-label__no">06</span><span>Subscribe</span></p>
        <h2 id="pc-subscribe-title" class="pc-subscribe__title">慢慢写，长期读。</h2>
        <p class="pc-subscribe__desc">
          没有算法推荐，也不追热点。通过 RSS 或公众号订阅 PoeticCoder，新文章与作品更新会安静地抵达。
        </p>
        <div class="pc-subscribe__qr">
          <img :src="withBase('/images/WechatOfficialAccount.png')" width="88" height="88" alt="PoeticCoder 微信公众号二维码" loading="lazy" decoding="async" />
          <p>微信扫码关注公众号<br /><span>每周一篇，宁缺毋滥</span></p>
        </div>
      </div>
      <ul class="pc-channels">
        <li v-for="c in channels" :key="c.key">
          <a
            :href="href(c)"
            :target="c.external ? '_blank' : undefined"
            :rel="c.external ? 'noopener noreferrer' : undefined"
          >
            <LineIcon :name="c.icon" />
            <span class="pc-channels__label" lang="en">{{ c.label }}</span>
            <span class="pc-channels__desc">{{ c.desc }}</span>
            <LineIcon class="pc-channels__go" :name="c.external ? 'external' : 'arrow'" />
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>

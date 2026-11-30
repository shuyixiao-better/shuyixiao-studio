<script setup>
import { withBase } from 'vitepress'
import { brand } from '../../data/brand.js'
import LineIcon from '../LineIcon.vue'

const columns = [
  { title: '阅读', links: [['全部文章', '/articles/'], ['代码与人生', '/tutorials/insights/'], ['Elasticsearch', '/tutorials/es/'], ['每周算法', '/tutorials/algorithm/']] },
  { title: '作品', links: [['实战项目', '/projects/'], ['工具与服务', '/tools/'], ['GitPulse', '/articles/gitpulse-intro'], ['MyBatis Log Panda', '/articles/MyBatis-Log-Panda']] },
  { title: '关于', links: [['关于我', '/about/'], ['公众号', '/about/wechat'], ['RSS 订阅', '/rss/'], ['合作联系', '/policies/contact']] },
  { title: '政策', links: [['隐私政策', '/policies/privacy-policy'], ['服务条款', '/policies/terms'], ['免责声明', '/policies/disclaimer']] }
]
</script>

<template>
  <footer class="pc-footer" aria-label="站点导航">
    <div class="pc-footer__brand">
      <a class="pc-footer__mark" :href="withBase('/')" aria-label="PoeticCoder 首页">
        <img :src="withBase('/brand/mark.svg')" width="28" height="28" alt="" class="pc-only-light" />
        <img :src="withBase('/brand/mark-dark.svg')" width="28" height="28" alt="" class="pc-only-dark" />
        <span lang="en">PoeticCoder</span>
      </a>
      <p class="pc-footer__zh">{{ brand.sloganZh }}</p>
      <p class="pc-footer__en" lang="en">{{ brand.sloganEn }}</p>
      <p class="pc-footer__access"><LineIcon name="globe" />站点部署于海外，国内访问较慢时可稍候片刻。</p>
    </div>
    <nav v-for="col in columns" :key="col.title" class="pc-footer__col" :aria-label="col.title">
      <p class="pc-footer__title">{{ col.title }}</p>
      <ul>
        <li v-for="[text, href] in col.links" :key="href"><a :href="withBase(href)">{{ text }}</a></li>
      </ul>
    </nav>
  </footer>
</template>

<script setup>
import { withBase } from 'vitepress'
import LineIcon from '../LineIcon.vue'
defineProps({
  id: { type: String, required: true },
  index: { type: String, default: '' },
  kicker: { type: String, default: '' },
  title: { type: String, required: true },
  desc: { type: String, default: '' },
  link: { type: String, default: '' },
  linkText: { type: String, default: '' }
})
</script>

<template>
  <header class="pc-head">
    <p class="pc-label">
      <span v-if="index" class="pc-label__no">{{ index }}</span>
      <span>{{ kicker }}</span>
    </p>
    <div class="pc-head__row">
      <div>
        <h2 :id="id" class="pc-head__title">{{ title }}</h2>
        <p v-if="desc" class="pc-head__desc">{{ desc }}</p>
      </div>
      <a v-if="link" class="pc-link" :href="withBase(link)">
        {{ linkText }}<LineIcon name="arrow" />
      </a>
    </div>
  </header>
</template>

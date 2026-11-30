<script setup>
/**
 * InkLandscape — abstract mountain linework.
 * Ridgelines are drawn as contour lines (等高线): equally a landscape and a data plot,
 * the meeting point of 山水 and 代码. Purely decorative (aria-hidden).
 */
defineProps({
  variant: { type: String, default: 'hero' }, // hero | band
  coords: { type: String, default: '' }
})
const contours = [0, 9, 18, 27, 36]
</script>

<template>
  <svg
    class="pc-ink"
    :class="`pc-ink--${variant}`"
    viewBox="0 0 600 440"
    fill="none"
    aria-hidden="true"
    focusable="false"
    preserveAspectRatio="xMidYMid meet"
  >
    <!-- sun -->
    <circle class="pc-ink__sun" cx="438" cy="112" r="38" />
    <circle class="pc-ink__sun-ring" cx="438" cy="112" r="54" />

    <!-- far peak, drawn as contour lines -->
    <g class="pc-ink__far">
      <path
        v-for="(o, i) in contours"
        :key="o"
        :style="{ '--i': i }"
        :transform="`translate(0 ${o})`"
        d="M40 318 C 96 300, 128 252, 170 238 S 238 196, 268 158 S 318 112, 344 128 S 392 192, 432 206 S 520 236, 572 246"
      />
    </g>

    <!-- middle ridge -->
    <path
      class="pc-ink__mid"
      d="M0 346 C 54 336, 92 306, 140 300 S 214 268, 262 276 S 342 316, 398 296 S 478 258, 528 270 S 584 292, 600 290"
    />
    <!-- near ridge -->
    <path
      class="pc-ink__near"
      d="M0 386 C 72 374, 132 352, 196 356 S 296 384, 356 366 S 462 334, 516 344 S 578 362, 600 360"
    />
    <!-- water lines -->
    <g class="pc-ink__water">
      <path d="M86 412 H 214" />
      <path d="M262 412 H 316" />
      <path d="M360 412 H 520" />
      <path d="M148 426 H 238" />
      <path d="M404 426 H 470" />
    </g>
    <!-- a single flying crane-like stroke, very small -->
    <path class="pc-ink__bird" d="M196 120 q 7 -6 14 0 q 7 -6 14 0" />

    <text v-if="coords" class="pc-ink__coords" x="600" y="438" text-anchor="end">{{ coords }}</text>
  </svg>
</template>

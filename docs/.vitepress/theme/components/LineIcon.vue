<script setup>
/**
 * PoeticCoder icon system — backed by Lucide (https://lucide.dev, ISC).
 * Keeps the legacy `name` API used across markdown pages, and adds brand semantics.
 * Icons are imported individually so the bundle only ships what is used.
 */
import { computed } from 'vue'
import {
  X, Search, Lock, User, ChartLine, Network, Dumbbell, Scale, BookOpen, CodeXml,
  FolderGit2, Wrench, Bookmark, Globe, Rss, MessageCircle, Moon, ArrowRight, ArrowUpRight,
  Boxes, TrendingUp, Feather, Github, Mail, Sparkles, PenLine, Layers, Compass, Cpu,
  Puzzle, Workflow, QrCode, Sprout, Telescope, Package, BookMarked, Lightbulb, Handshake,
  Terminal, Mountain, Leaf, Copy, Check, Info, Clock, Calendar, Hash, Star
} from 'lucide-vue-next'

const props = defineProps({
  name: { type: String, default: 'book' },
  size: { type: [Number, String], default: undefined },
  strokeWidth: { type: [Number, String], default: 1.5 },
  label: { type: String, default: '' }
})

const icons = {
  // legacy names (kept for existing pages)
  close: X, search: Search, lock: Lock, person: User, chart: ChartLine, network: Network,
  fitness: Dumbbell, balance: Scale, book: BookOpen, code: CodeXml, project: FolderGit2,
  tools: Wrench, bookmark: Bookmark, globe: Globe, rss: Rss, message: MessageCircle, moon: Moon,
  // brand pillars
  engineering: CodeXml, product: Boxes, business: TrendingUp, thinking: Feather, reading: BookMarked,
  // utility
  arrow: ArrowRight, external: ArrowUpRight, github: Github, mail: Mail, sparkles: Sparkles,
  pen: PenLine, layers: Layers, compass: Compass, cpu: Cpu, puzzle: Puzzle, workflow: Workflow,
  qrcode: QrCode, sprout: Sprout, telescope: Telescope, package: Package, idea: Lightbulb,
  handshake: Handshake, terminal: Terminal, mountain: Mountain, leaf: Leaf, copy: Copy,
  check: Check, info: Info, clock: Clock, calendar: Calendar, hash: Hash, star: Star
}

const component = computed(() => icons[props.name] || BookOpen)
</script>

<template>
  <component
    :is="component"
    class="ui-icon"
    :size="size"
    :stroke-width="strokeWidth"
    :aria-hidden="label ? undefined : 'true'"
    :aria-label="label || undefined"
    :role="label ? 'img' : undefined"
    focusable="false"
  />
</template>

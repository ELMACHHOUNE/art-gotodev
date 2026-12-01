export const SITE = {
  name: 'GoToDev Art',
  parent: 'GoToDev',
  domain: 'art.gotodev.ma',
  url: 'https://art.gotodev.ma',
  repo: 'gotodev-art',
}

export const NAV_ITEMS = [
  { to: '/studio', labelKey: 'nav.studio' },
  { to: '/gallery', labelKey: 'nav.gallery' },
  { to: '/character-lab', labelKey: 'nav.characterLab' },
  { to: '/about', labelKey: 'nav.about' },
]

export const STYLE_CATEGORIES = ['All', 'Character', 'Illustration', 'Heritage']

export const FALLBACK_STYLES = [
  {
    id: 'three-dimensional',
    name: '3D Character',
    category: 'Character',
    description: 'Sculpted forms, soft studio light and a tactile digital presence.',
    accent: '#2439C9',
    preview: '/demo/style-three-dimensional.jpg',
    tags: ['volume', 'studio light', 'sculpture'],
  },
  {
    id: 'anime',
    name: 'Anime',
    category: 'Character',
    description: 'Graphic linework, luminous colour and expressive animation language.',
    accent: '#C2452D',
    preview: '/demo/style-anime.jpg',
    tags: ['linework', 'cel shading', 'key visual'],
  },
  {
    id: 'graphic-novel',
    name: 'Graphic Novel',
    category: 'Character',
    description: 'High-contrast ink, halftone texture and cinematic panel framing.',
    accent: '#171717',
    preview: '/demo/style-graphic-novel.jpg',
    tags: ['ink', 'halftone', 'contrast'],
  },
  {
    id: 'clay',
    name: 'Clay Animation',
    category: 'Character',
    description: 'Hand-shaped surfaces, warm light and the charm of stop-motion.',
    accent: '#B06A3B',
    preview: '/demo/style-clay.jpg',
    tags: ['tactile', 'stop-motion', 'craft'],
  },
  {
    id: 'illustration',
    name: 'Digital Illustration',
    category: 'Illustration',
    description: 'Editorial colour fields, graphic shapes and deliberate imperfection.',
    accent: '#2439C9',
    preview: '/demo/style-illustration.jpg',
    tags: ['editorial', 'graphic', 'colour field'],
  },
  {
    id: 'watercolor',
    name: 'Watercolour',
    category: 'Illustration',
    description: 'Pigment bleed, paper grain and translucent washes of colour.',
    accent: '#3E7C8A',
    preview: '/demo/style-watercolor.jpg',
    tags: ['wash', 'paper', 'pigment'],
  },
  {
    id: 'moroccan-heritage',
    name: 'Moroccan Heritage',
    category: 'Heritage',
    description: 'Zellige geometry, Majorelle blue and a modern Moroccan sensibility.',
    accent: '#2439C9',
    preview: '/demo/style-moroccan-heritage.jpg',
    tags: ['zellige', 'Majorelle', 'tessellation'],
  },
]

export const FALLBACK_META = {
  app_name: 'GoToDev Art',
  version: '1.0.0',
  environment: 'development',
  provider: 'studio-local',
  model: 'art-studio-local-v1',
  ai_configured: false,
  provider_note: null,
  database_mode: 'memory',
  storage_mode: 'local-filesystem',
  max_upload_size_mb: 10,
  allowed_formats: ['JPEG', 'PNG', 'WebP'],
  session_persistence: false,
}

export const DEMO_SOURCE = '/demo/portrait-source.jpg'
export const DEMO_RESULT = '/demo/style-moroccan-heritage.jpg'
export const DEMO_CHARACTER = '/demo/portrait-character.jpg'
export const DEMO_CONTACT_SHEET = '/demo/character-sheet.jpg'

export const DEMO_WORKS = [
  {
    id: 'work-01',
    image: '/demo/work-01.jpg',
    styleId: 'moroccan-heritage',
    titleKey: 'styleNames.moroccan-heritage',
  },
  {
    id: 'work-02',
    image: '/demo/work-02.jpg',
    styleId: 'three-dimensional',
    titleKey: 'styleNames.three-dimensional',
  },
  {
    id: 'work-03',
    image: '/demo/work-03.jpg',
    styleId: 'anime',
    titleKey: 'styleNames.anime',
  },
  {
    id: 'work-04',
    image: '/demo/work-04.jpg',
    styleId: 'clay',
    titleKey: 'styleNames.clay',
  },
  {
    id: 'work-05',
    image: '/demo/work-05.jpg',
    styleId: 'watercolor',
    titleKey: 'styleNames.watercolor',
  },
  {
    id: 'work-06',
    image: '/demo/work-06.jpg',
    styleId: 'graphic-novel',
    titleKey: 'styleNames.graphic-novel',
  },
]

export const HERITAGE_ITEMS = [
  { id: 'zellige', image: '/demo/heritage-zellige.svg', titleKey: 'heritage.items.0.title', bodyKey: 'heritage.items.0.body' },
  { id: 'marrakech', image: '/demo/heritage-marrakech.svg', titleKey: 'heritage.items.1.title', bodyKey: 'heritage.items.1.body' },
  { id: 'andalusian', image: '/demo/heritage-andalusian.svg', titleKey: 'heritage.items.2.title', bodyKey: 'heritage.items.2.body' },
  { id: 'atlas', image: '/demo/heritage-atlas.svg', titleKey: 'heritage.items.3.title', bodyKey: 'heritage.items.3.body' },
  { id: 'sahara', image: '/demo/heritage-sahara.svg', titleKey: 'heritage.items.4.title', bodyKey: 'heritage.items.4.body' },
  { id: 'poster', image: '/demo/heritage-poster.svg', titleKey: 'heritage.items.5.title', bodyKey: 'heritage.items.5.body' },
]

export const ASPECT_OPTIONS = [
  { id: 'square', value: '1:1', labelKey: 'options.aspect.square', width: 1400, height: 1400 },
  { id: 'portrait', value: '4:5', labelKey: 'options.aspect.portrait', width: 1120, height: 1400 },
  { id: 'classic', value: '3:4', labelKey: 'options.aspect.classic', width: 1050, height: 1400 },
  { id: 'landscape', value: '16:9', labelKey: 'options.aspect.landscape', width: 1400, height: 788 },
  { id: 'story', value: '9:16', labelKey: 'options.aspect.story', width: 788, height: 1400 },
]

export const CLOTHING_OPTIONS = [
  { value: '', labelKey: 'options.clothing.default' },
  { value: 'tailored indigo jacket', labelKey: 'options.clothing.tailored' },
  { value: 'contemporary streetwear', labelKey: 'options.clothing.streetwear' },
  { value: 'modern Moroccan tailoring', labelKey: 'options.clothing.traditional' },
  { value: 'minimal monochrome outfit', labelKey: 'options.clothing.minimal' },
]

export const EXPRESSION_OPTIONS = [
  { value: '', labelKey: 'options.expression.neutral' },
  { value: 'calm and composed', labelKey: 'options.expression.calm' },
  { value: 'quiet confidence', labelKey: 'options.expression.confident' },
  { value: 'subtle smile', labelKey: 'options.expression.smile' },
  { value: 'thoughtful', labelKey: 'options.expression.thoughtful' },
  { value: 'serious and cinematic', labelKey: 'options.expression.cinematic' },
]

export const BACKGROUND_OPTIONS = [
  { value: 'studio neutral', labelKey: 'options.background.neutral' },
  { value: 'warm paper', labelKey: 'options.background.paper' },
  { value: 'Majorelle blue', labelKey: 'options.background.blue' },
  { value: 'carbon black', labelKey: 'options.background.black' },
  { value: 'terracotta', labelKey: 'options.background.terracotta' },
  { value: 'transparent', labelKey: 'options.background.transparent' },
]

export const COLOR_OPTIONS = [
  { value: '', labelKey: 'options.colors.default' },
  { value: 'Majorelle blue and warm stone', labelKey: 'options.colors.blue' },
  { value: 'warm terracotta and sand', labelKey: 'options.colors.warm' },
  { value: 'monochrome', labelKey: 'options.colors.monochrome' },
  { value: 'sage and stone', labelKey: 'options.colors.sage' },
  { value: 'earth tones', labelKey: 'options.colors.earth' },
]

export const COMPOSITION_OPTIONS = [
  { value: 'editorial portrait', labelKey: 'options.composition.editorial' },
  { value: 'close-up portrait', labelKey: 'options.composition.close' },
  { value: 'medium shot', labelKey: 'options.composition.medium' },
  { value: 'three-quarter composition', labelKey: 'options.composition.threeQuarter' },
  { value: 'full-body composition', labelKey: 'options.composition.full' },
]

export const DETAIL_OPTIONS = [
  { value: 'subtle', labelKey: 'options.detail.subtle' },
  { value: 'balanced', labelKey: 'options.detail.balanced' },
  { value: 'rich', labelKey: 'options.detail.rich' },
]

export const DEFAULT_SETTINGS = {
  clothing: '',
  expression: '',
  background: 'studio neutral',
  colors: '',
  composition: 'editorial portrait',
  detail: 'balanced',
  aspect_ratio: '4:5',
  preserve_face: true,
  remove_background: false,
}

export const CHARACTER_VIEWS = [
  { id: 'front', labelKey: 'lab.views.front', descriptionKey: 'lab.viewDescriptions.front' },
  { id: 'three-quarter', labelKey: 'lab.views.three-quarter', descriptionKey: 'lab.viewDescriptions.three-quarter' },
  { id: 'profile', labelKey: 'lab.views.profile', descriptionKey: 'lab.viewDescriptions.profile' },
  { id: 'full-body', labelKey: 'lab.views.full-body', descriptionKey: 'lab.viewDescriptions.full-body' },
  { id: 'expressions', labelKey: 'lab.views.expressions', descriptionKey: 'lab.viewDescriptions.expressions' },
]

export const CHARACTER_POSES = [
  { value: 'neutral standing pose', labelKey: 'lab.poses.neutral' },
  { value: 'editorial three-quarter stance', labelKey: 'lab.poses.editorial' },
  { value: 'seated portrait', labelKey: 'lab.poses.seated' },
  { value: 'walking, mid-motion', labelKey: 'lab.poses.walking' },
  { value: 'arms crossed, confident', labelKey: 'lab.poses.arms' },
  { value: 'looking over the shoulder', labelKey: 'lab.poses.shoulder' },
]

export const CHARACTER_EXPRESSIONS = [
  { value: 'calm and composed', labelKey: 'lab.expressions.calm' },
  { value: 'quiet confidence', labelKey: 'lab.expressions.confident' },
  { value: 'subtle smile', labelKey: 'lab.expressions.smile' },
  { value: 'thoughtful', labelKey: 'lab.expressions.thoughtful' },
  { value: 'serious and cinematic', labelKey: 'lab.expressions.serious' },
  { value: 'curious', labelKey: 'lab.expressions.curious' },
]

export const MAX_HISTORY = 30

export const DEFAULT_CHARACTER = {
  view: 'front',
  pose: 'neutral standing pose',
  contact_sheet: false,
}


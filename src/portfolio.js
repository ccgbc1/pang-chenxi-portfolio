const media = (file) => `${import.meta.env.BASE_URL}media/${file}`

function art(slug, alt) {
  return {
    full: media(`gallery/${slug}.webp`),
    thumb: media(`gallery/${slug}-thumb.webp`),
    alt,
  }
}

const poster = (slug) => media(`posters/${slug}.webp`)
// Size the player to the picture inside the encoded frame.
const film = (slug, duration, frameAspect, cover = poster(slug)) => ({
  src: media(__PORTFOLIO_STREAM_FILMS__
    ? `films/streams/${slug}/index.m3u8`
    : `films/${slug}-4k.mp4`),
  poster: cover,
  duration,
  frameAspect,
})

export function sceneLink(id) {
  return `#work/${id}`
}

export const profile = {
  name: '庞晨曦',
  role: '场景地编 / 场景美术',
  portrait: media('portrait.jpg'),
  summary: '环境设计背景，专注 UE5 场景地编与场景美术，关注古风叙事、空间动线与环境光影。',
  skills: ['场景搭建', '地形与植被', '光影氛围', 'PBR 材质'],
  emails: [
    { label: 'Gmail', address: 'pangchenxi321@gmail.com' },
    { label: 'QQ 邮箱', address: '2531183403@qq.com' },
  ],
}

export const heroMedia = {
  poster: poster('hero-reel'),
  video: media('films/hero-reel.mp4'),
  clips: ['wuxian', 'rift', 'ginkgo-courtyard', 'stranded', 'cyberhouse'],
  clipSeconds: 3.8,
}

export const toolLogos = [
  { name: 'Substance 3D Painter', file: 'substance-painter.svg' },
  { name: 'Unreal Engine', file: 'unreal-engine.svg', tone: 'light' },
  { name: 'Premiere Pro', file: 'premiere-pro.svg' },
  { name: 'RizomUV', file: 'rizomuv.png' },
  { name: '3ds Max', file: '3ds-max.svg' },
  { name: 'SpeedTree', file: 'marks/speedtree.png' },
  { name: 'Eagle', file: 'eagle.png' },
  { name: 'ZBrush', file: 'zbrush.svg' },
  { name: 'Photoshop', file: 'photoshop.svg' },
  { name: 'ChatGPT', file: 'chatgpt.png', tone: 'on-white' },
  { name: 'Epic Games', file: 'epic-games.svg', tone: 'light' },
  { name: 'Blender', file: 'blender-app.svg' },
  { name: 'Marmoset Toolbag', file: 'marmoset.webp' },
].map(({ file, ...logo }) => ({ ...logo, src: media(`tools/${file}`) }))

export const social = {
  qrContacts: [
    { id: 'wechat', label: '微信', icon: media('social/wechat.svg'), qr: media('social/wechat-qr.png'), size: 764 },
    { id: 'qq', label: 'QQ', icon: media('social/qq.svg'), qr: media('social/qq-qr.png'), size: 1093 },
  ],
  links: [
    { label: '小红书', icon: media('social/xiaohongshu.svg'), href: 'https://www.xiaohongshu.com/user/profile/613b0b10000000001f03ecbd' },
    { label: '哔哩哔哩', icon: media('social/bilibili.svg'), href: 'https://space.bilibili.com/321593651' },
    { label: 'ArtStation', icon: media('social/artstation.svg'), href: 'https://www.artstation.com/cicx' },
  ],
}

const cloudedSummit = art('clouded-summit', '露出层层云雾的雪峰')
const strandedCover = poster('stranded-shipwreck-ravine')
export const contactBackdrop = cloudedSummit.full

export const scenes = [
  {
    id: 'wuxian',
    title: '雾现',
    video: film('wuxian', '2:13', '3840 / 1608'),
    creation: '个人创作',
    productionTime: '4 周',
    notes: [
      { label: '场景定位', text: '藏在山野林间的一处隐秘遗迹。' },
      { label: '四处核心场景', text: '河边 → 村庄 → 洞穴 → 寺庙' },
      { label: '参考与资产', text: '参考 AI 场景概念图，自制部分植被与寺庙构件。' },
    ],
    production: [
      {
        id: 'planning',
        title: '制作规划',
        description: '用地形白模梳理四处场景的衔接与高差，并整理建筑、植被和雾天光影参考。',
        previewAspect: '1280 / 537',
        images: [art('wuxian-plan-board', '雾现的湖边、村庄、山洞与寺庙分区，以及白模与概念参考')],
      },
      {
        id: 'assets',
        title: '自制资产',
        description: '多种古树与寺庙建筑，以及拆分展示的瓦屋面、门窗和木构件。',
        previewAspect: '1280 / 536',
        images: [art('wuxian-custom-assets', '雾现的自制古树、寺庙建筑与拆分构件')],
      },
    ],
    images: [
      art('temple-entrance', '雾中亮灯的寺庙山门与前院'),
      art('ancient-tree-courtyard', '古树下的石阶通往林雾中的寺院'),
      art('misty-pond', '雾带掠过池面，古树从水岸探向远处的灯光'),
      art('wuxian-village-path', '石灯照亮古树与竹林间通往村落的小路'),
      art('misty-shrine', '林间石路和山崖下的古建筑'),
      art('torchlight-passage', '火光照出石壁，狭长山道通往林雾'),
      art('stone-pagoda', '树根、石塔与掩映在后方的建筑'),
      art('temple-in-mist', '从屋檐下望向林雾中的高塔'),
      art('wuxian-bamboo-pond-path', '临水的竹径与雾中的木屋'),
      art('wuxian-pagoda-arcade', '从挂灯的回廊望向雾中的塔院'),
      art('wuxian-temple-stone-approach', '石板路通向雾中亮灯的寺庙'),
      art('wuxian-bamboo-gate', '雾中的竹林小路与亮灯的木门'),
      art('wuxian-temple-rooftops', '从屋顶俯瞰雾中的寺庙庭院'),
    ],
  },
  {
    id: 'rift',
    title: '裂谷',
    video: film('rift', '0:27', '3840 / 1956'),
    creation: '单帧临摹与个人创作',
    productionTime: '2 周',
    notes: [
      { label: '场景定位', text: '海浪侵蚀小岛形成的山谷。' },
      { label: '场景调整', text: '在原作基础上沿山势增设梯田，并重新组织村落排布，让山谷更有生活气息。' },
    ],
    production: [
      {
        id: 'planning',
        title: '制作规划',
        description: '用峡谷白模与道路流线图梳理村落和梯田的布局，并整理冷灰夜雾的光影参考。',
        previewAspect: '1280 / 595',
        images: [art('rift-plan-board', '裂谷的梯田村落分区、峡谷白模、道路流线与夜雾参考')],
      },
    ],
    images: [
      art('moonlit-passage', '月光下的峡谷、山间石阶与沿途灯火'),
      art('rift-village-path', '山谷里的村道、木屋与石砌梯田'),
      art('rift-twin-peaks', '夜雾中耸立的双峰与山间村落的灯火'),
    ],
  },
  {
    id: 'ginkgo-courtyard',
    title: '荒林寺',
    video: film('ginkgo-courtyard', '0:32', '3840 / 1424'),
    creation: '个人创作',
    productionTime: '8 周',
    notes: [
      { label: '场景定位', text: '位于山顶的荒废寺庙。' },
      { label: '自制资产', text: '场景中的核心植被与建筑均为自制资产。' },
    ],
    production: [
      {
        id: 'planning',
        title: '制作规划',
        description: '用白模梳理山顶寺院与林间野道的衔接，并整理秋日银杏和林间薄雾的参考。',
        previewAspect: '1280 / 559',
        images: [art('ginkgo-courtyard-plan-board', '荒林寺的山顶选址、寺院白模与秋日银杏参考')],
      },
      {
        id: 'assets',
        title: '自制资产',
        description: '金色银杏古树与寺庙建筑，以及拆分展示的屋面、门窗和木构件。',
        previewAspect: '1280 / 536',
        images: [art('ginkgo-courtyard-custom-assets', '荒林寺的自制金色银杏、寺庙建筑与拆分构件')],
      },
    ],
    images: [
      art('ginkgo-courtyard', '金色银杏旁的古院台阶与建筑'),
      art('forest-path', '树影落在通往古建的林间道路'),
      art('bamboo-courtyard', '竹林旁的长廊与院落小径'),
      art('golden-ginkgo', '越过屋顶的金色银杏树冠'),
    ],
  },
  {
    id: 'stranded',
    title: '搁浅',
    video: film('stranded', '0:29', '3840 / 1424', strandedCover),
    creation: '个人创作',
    productionTime: '4 天',
    notes: [
      { label: '场景定位', text: '风暴过后留在海滩上的遗迹。' },
    ],
    images: [
      {
        full: strandedCover,
        thumb: media('gallery/stranded-shipwreck-ravine-thumb.webp'),
        alt: '雾气笼罩的峡湾中，帆船搁浅在岩壁之间',
      },
      art('shipwreck-cove', '从临海洞口望向海湾、沉船桅杆和远山'),
    ],
  },
  {
    id: 'cyberhouse',
    title: 'Cyberhouse',
    video: film('cyberhouse', '0:24', '3840 / 1608'),
    creation: '临摹',
    images: [art('riverside-structure', '林雾与浅水环绕的黄色模块建筑')],
  },
]

export const photographs = [
  art('sunrise-summit', '日出前后，雪峰山尖映出暖光'),
  art('last-light', '远处雪岭与深色前景山坡'),
  art('river-at-dusk', '冷色暮光中流向雪山的河流'),
  art('mountain-reflection', '静水倒映粉色雪峰'),
  art('meandering-river', '草地中的弯曲河道与连绵雪山'),
  art('green-ridges', '日光斜照起伏的绿色丘陵'),
  art('snow-mountain-and-tree', '阳光透过树梢照向雪山'),
  cloudedSummit,
  art('forest-waterfall', '林间瀑布冲过青苔覆盖的岩石'),
  art('afterglow-beacon', '晚霞下海岸礁石上的红色航标'),
  art('sunset-tide', '夕照里沿海岸礁石流动的白浪'),
  art('bridge-and-boulders', '暮光里从礁石岸边望向亮灯的大桥'),
  art('golden-bridge', '金色桥塔在水面形成倒影'),
  art('blue-hour-bridge', '蓝调时刻的跨水大桥与水面灯光'),
  art('rocky-shore', '暮色下的细浪和岸边岩石'),
  art('blue-tide', '蓝色长曝光海水环绕礁石'),
  art('coastal-beacon', '海岸航标与天边的橙色余光'),
  { ...art('snow-mountain-panorama', '蓝天和云层下的连绵雪山全景'), panorama: true },
]

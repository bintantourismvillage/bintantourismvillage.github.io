/*
 * Mandarin (Simplified Chinese) translation of the website.
 *
 *   ui     Labels and buttons used on every page.
 *   home   The home page (index.html): each line is [ English text, translation ].
 *          The English must match index.html exactly. If you change English text on the
 *          home page, change it here too, or the build will tell you which line no longer matches.
 *          (The headline, intro, map text and photo are not here: they are in content/home.json.)
 *   sites  Left empty: each site's text is in content/sites/ (edited in Pages CMS).
 *
 * After editing, run:  node tools/build.js
 */
(function (root) {
  const LANG = {
  "ui": {
    "home": "首页",
    "sites": "景点",
    "skip": "跳到正文",
    "language": "语言",
    "titleSuffix": " — 探索民丹",
    "galLabel": "{name} 的照片。使用方向键左右浏览。",
    "prevPic": "上一张",
    "nextPic": "下一张",
    "illustrations": "在获得认可的照片之前，暂以插图代替。",
    "about": "简介",
    "aboutName": "关于 {name}",
    "stepsDefault": "体验内容",
    "flyer": "宣传单",
    "flyerPage": "{title}，第{n}页",
    "flyerDownload": "下载宣传单（PDF）",
    "draft": "草稿介绍，将替换为审核通过的内容。",
    "sideLabel": "位置与联系方式",
    "whereItIs": "位置",
    "miniMap": "地图：圈出 {name} 在民丹岛上的位置",
    "videoSoon": "视频即将推出：{caption}。",
    "videoSoonDefault": "前往路线",
    "directions": "打开前往 {name} 的路线",
    "opensMaps": "（在 Google 地图中打开）",
    "startAt": "从 {name} 出发",
    "visitWebsite": "访问 {name} 官网",
    "hours": "营业时间",
    "source": "信息来源：{source}",
    "getInTouch": "联系方式",
    "contactsTbd": "{name} 的联系方式将在项目团队确认后添加。",
    "opsHoursChange": "营业时间可能会变动（例如公共假日），价格、名额和预订安排也可能变化。",
    "opsAllChange": "营业时间、价格、名额和预订安排可能会变动。",
    "opsCheckWebsite": "出发前请通过官网或上方的联系方式直接向 {name} 确认。",
    "opsCheckContacts": "出发前请通过上方的联系方式直接向 {name} 确认。",
    "moreSites": "更多景点",
    "backToMap": "← 返回地图",
    "labels": {
      "phone": "电话",
      "whatsapp": "WhatsApp",
      "email": "电子邮件",
      "instagram": "Instagram",
      "facebook": "Facebook",
      "other": "联系"
    },
    "close": "关闭",
    "viewSite": "查看景点 →",
    "mapFail": "地图无法加载。",
    "mapFailLink": "请在下方列表中浏览所有景点。"
  },
  "home": [
    [
      "Discover Bintan: nature, culture and community tourism",
      "探索民丹：自然、文化与社区旅游"
    ],
    [
      "Find six nature, culture and community tourism sites on Bintan island, Indonesia, on one map, and get in touch with the people who run them.",
      "在一张地图上找到印度尼西亚民丹岛的六个自然、文化与社区旅游景点，并直接联系当地的经营者。"
    ],
    [
      "Discover Bintan",
      "探索民丹"
    ],
    [
      "Nature, culture and community tourism sites on Bintan island, Indonesia.",
      "印度尼西亚民丹岛的自然、文化与社区旅游景点。"
    ],
    [
      "Skip to the list of sites",
      "跳到景点列表"
    ],
    [
      "Bintan Tourism Village: Forkom Deswita Bintan on Instagram (opens in a new tab)",
      "民丹旅游村：Forkom Deswita Bintan 的 Instagram（在新标签页中打开）"
    ],
    [
      "Main",
      "主菜单"
    ],
    [
      "Menu",
      "菜单"
    ],
    [
      "Browse all sites",
      "浏览所有景点"
    ],
    [
      "About Bintan",
      "关于民丹"
    ],
    [
      "Hover over a pin to see the name, or tap it to learn more.",
      "将鼠标移到图钉上可查看名称，点击图钉可了解更多。"
    ],
    [
      "See all sites",
      "查看所有景点"
    ],
    [
      "Illustrated map of Bintan island with site pins",
      "标有各景点图钉的民丹岛插画地图"
    ],
    [
      "The map needs JavaScript. All sites are listed below.",
      "地图需要启用 JavaScript。所有景点都列在下方。"
    ],
    [
      "Nature, culture and community tourism in Bintan, Indonesia.",
      "印度尼西亚民丹岛的自然、文化与社区旅游。"
    ],
    [
      "Opening hours, prices and bookings are handled by each site directly.",
      "营业时间、价格和预订均由各景点直接负责。"
    ]
  ],
  "sites": {
  }
};
  root.BINTAN_LANG = root.BINTAN_LANG || {};
  // Site text comes from content/sites/ (through js/sites-data.js), so keep it.
  root.BINTAN_LANG['zh'] = Object.assign({}, LANG, { sites: (root.BINTAN_LANG['zh'] || {}).sites || {} });
  if (typeof module !== 'undefined' && module.exports) module.exports = LANG;
})(typeof window !== 'undefined' ? window : globalThis);

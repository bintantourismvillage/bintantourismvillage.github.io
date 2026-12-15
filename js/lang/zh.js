/*
 * Mandarin (Simplified Chinese) translation of the website.
 *
 *   ui     Labels and buttons used on every page.
 *   home   The home page (index.html): each line is [ English text, translation ].
 *          The English must match index.html exactly. If you change English text on the
 *          home page, change it here too, or the build will tell you which line no longer matches.
 *   sites  Each site's text, by slug. Leave a field out to show the English.
 *          photos = the photo descriptions (alt text), in the same order as in js/sites-data.js.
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
      "Bintan Tourism Village, Desa Wisata Bintan: home",
      "Bintan Tourism Village（民丹旅游村），Desa Wisata Bintan：首页"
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
      "Low tide on Bintan's coast at sunset, with wet sand, palm trees and a cloudy sky",
      "日落时分民丹海岸退潮，湿润的沙滩、椰子树和多云的天空"
    ],
    [
      "Nature · Culture · Community",
      "自然 · 文化 · 社区"
    ],
    [
      "Find the quieter side of Bintan",
      "发现民丹更宁静的一面"
    ],
    [
      "Six local places across the island, run by the people who live there. Pick a site to read about it, see where it is and get in touch with its hosts.",
      "岛上六个由当地居民经营的去处。选择一个景点，了解它的故事、查看位置，并联系当地的主人。"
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
      "Where to find each site",
      "各景点的位置"
    ],
    [
      "Bintan is a short ferry ride from Singapore, in Indonesia’s Riau Islands. Away from the resorts, villages look after mangrove forests, keep bees, roast coffee over fire and draw batik by hand.",
      "民丹岛位于印度尼西亚廖内群岛，从新加坡乘渡轮即可轻松抵达。远离度假村，这里的村庄守护着红树林，养蜂、用柴火烘焙咖啡，并手工绘制蜡染。"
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
      "Six places to visit",
      "六个值得一游的地方"
    ],
    [
      "Every place on the map, listed here too.",
      "地图上的每个景点，也都列在这里。"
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
    "gudem-bee-farm": {
      "summary": "由社区经营的无刺蜂养蜂场和科普园，位于 Kampung Pasiran，以酸爽的百花蜜闻名。",
      "description": [
        "Gudem Bee Farm 位于民丹县，成立于 2020 年新冠疫情期间，旨在帮助当地居民维持生计。这是一个社区项目，由印尼空军（TNI Angkatan Udara）成员 Meldi Wahyuda 带领，与 14 位来自 Kampung Pasiran 的居民共同经营，他们分别来自农业、酒店业和私营企业等不同领域。",
        "这里不仅是游客学习无刺蜂养殖的科普旅游园，更以产量丰富、品质上乘的百花蜜而闻名。这种蜂蜜口感酸爽，风味随季节变化，蜜源来自周边的天然森林以及自 2020 年起持续种植的蜜源植物。",
        "蜂场饲养七种无刺蜂，占印度尼西亚 70 种本土无刺蜂的 10%，包括 Heterotrigona itama、Lepidotrigona terminata、Tetragonula biroi、Tetragonula fuscobalteata、Lophotrigona canifrons、Tetrigona apicalis 和 Tetragonula laeviceps。",
        "蜂场位于 Sri Bintan 村（Teluk Sebong 区）Kampung Pasiran 第 50 公里处。凭借在社区科普旅游和蜜蜂保护方面的贡献，蜂场获得了多项地方和国家级奖项，其中包括 2023 年的 Soedirman 奖。"
      ],
      "photos": [
        "Gudem Bee Farm 入口，树林间有圆形蜜蜂标志和写着“Welcome to Gudem Bee Farm”的木牌",
        "一只手掀开无刺蜂木制蜂箱的盖子，露出里面的蜂巢",
        "挂在茅草棚下、形似蜂巢的木制灯",
        "特写：无刺蜂在蜂巢里筑成的小圆蜜罐",
        "有人用小刀割橡胶树，下面挂着接胶乳的杯子",
        "木柜台上出售的瓶装蜂蜜和其他产品"
      ]
    },
    "kopi-sangit-bawah-langit": {
      "summary": "本地咖啡园：了解咖啡如何种植和烘焙，品尝纯正的民丹咖啡，还能体验射箭或骑全地形车（ATV）。",
      "description": [
        "Kopi Sangit Bawah Langit 是一家本地咖啡企业，拥有面积超过五公顷的自家咖啡园，咖啡在“开阔的天空下”生长。七年多来，团队亲自种植、采摘、加工和烘焙咖啡豆，制成不含任何添加剂的纯咖啡粉。",
        "在咖啡园里，游客可以认识不同的咖啡品种，看看成熟的咖啡果如何手工采摘，并尝试用传统方法烘焙咖啡。还可以买些带回家：招牌产品有 Kopi Sangit Regular（中度烘焙）、Kopi Sangit Dark（深度烘焙）以及带有果香和花香的本地品种 Kopi Sangit Excelsa。",
        "想换换节奏的话，这里还提供射箭和全地形车（ATV）等活动。"
      ],
      "photos": [
        "咖啡豆在柴火上的锅里烘焙，冒着烟",
        "Kopi Sangit 的活动海报板：气枪和气手枪射击、射箭对战（archery tag）、彩弹射击和弹弓射击",
        "摊在木制晾架上晒干的咖啡豆",
        "木托盘上一排排带盖的棕色陶制咖啡壶",
        "咖啡树叶间一簇簇青绿色的咖啡果",
        "木架上的 Kopi Sangit 袋装咖啡和挂耳咖啡盒"
      ]
    },
    "rumah-batik-bintan": {
      "summary": "在 Ekang Anculai 村，跟着当地工匠用两小时亲手制作自己的蜡染作品。",
      "description": [
        "Rumah Batik Bintan 是位于 Ekang Anculai 村的科普旅游中心，当地工匠会带你了解传统蜡染（batik）工艺。首先认识民丹的蜡染图案及其含义，例如本馆的木薯叶图案 Batik Manes Bintan，象征朴实、坚韧与乡村生活。其图案系列还包括 Manes Lestari、Manes Anculai、Surya Kencana、Kembang Sari 和 Sulur Kembar。",
        "然后设计属于你的作品：用蜡笔（canting）手绘（batik tulis），用馆内手工制作的印章盖印（batik cap），或两者结合（batik kombinasi）。在约两小时的工作坊中，你将上蜡、给布料染色，待晾干后即可把作品带回家。",
        "这里还出售带有民丹图案的手工蜡染布、服装和纪念品，并接受定制。",
        "欢迎初学者、儿童、家庭和团体参加。"
      ],
      "steps": {
        "title": "蜡染工作坊步骤",
        "items": [
          [
            "了解",
            "认识工匠，听听木薯叶图案 Batik Manes Bintan 的故事。"
          ],
          [
            "绘图",
            "在棉布上画出图案，或用手工印章拼出图案。"
          ],
          [
            "上蜡",
            "用传统蜡染笔 canting 蘸热蜡描出线条。"
          ],
          [
            "染色并带回家",
            "给布料染色，晾干后即可把作品带回家。"
          ]
        ]
      },
      "hours": {
        "text": "每天营业，06:00 – 23:00（西印尼时间 WIB）",
        "source": "Google 地图，2026 年 12 月 14 日查询"
      },
      "flyerTitle": "Rumah Batik Bintan 宣传单",
      "photos": [
        "Rumah Batik Bintan 店铺，陈列着色彩缤纷的蜡染衬衫、连衣裙和布料",
        "工坊内晾在绳子上的鲜艳手绘蜡染布",
        "游客用蜡笔 canting 在绷架上的布料上描绘蜡图案",
        "小炉子上加热着一锅蜡染用蜡，旁边放着蜡笔和绷架",
        "摆满金属蜡染印章的架子，用于盖印蜡染（batik cap）",
        "用棕色蜡印满一排排木薯叶图案的白布"
      ]
    },
    "pengudang-mangrove-tours": {
      "summary": "生态旅游村：乘船游览红树林、划皮划艇，还能亲手种下一棵红树。",
      "description": [
        "Pengudang 村发展旅游业是为了推广生态旅游。对村民来说，旅游不仅是收入来源，也是让游客和当地人了解红树林、海草床和珊瑚礁等沿海生态系统生态价值的方式。",
        "当地人可以砍伐和利用红树，但必须持续补种，让森林得以永续。生态旅游的收入用于资助红树林修复，村子也在把这些知识传给下一代。",
        "游客可以参加红树林之旅、划皮划艇，并亲手种植红树。"
      ],
      "photos": [
        "平静的河流蜿蜒穿过红树林形成的“隧道”，倒映在水中",
        "椰林间建在水上的木制高脚屋，门前停着小船",
        "戴遮阳帽的导游举着红树叶进行讲解",
        "标题为“Jelajah Bersama Rambo”的手绘路线图牌，标出红树林河道路线",
        "多云天空下，滩涂上成排种植的红树幼苗",
        "陈列着贝壳、手工艺品和证书的玻璃展柜"
      ]
    },
    "dcamils-bamboo": {
      "summary": "在动手工作坊里，亲手制作一根竹吸管。",
      "description": [
        "在 D’Camils Bamboo，你可以参加动手工作坊，亲手制作一根可重复使用的竹吸管。",
        "游客通常由 Pengudang Mangrove 的导游带领前来，行程之后会继续前往 Madun Castle。"
      ],
      "steps": {
        "title": "四步做一根竹吸管",
        "items": [
          [
            "切割",
            "把竹子切成合适的长度。具体做法请看下方视频。"
          ],
          [
            "清理",
            "清理竹子内部。"
          ],
          [
            "打磨",
            "把竹子内外打磨光滑。"
          ],
          [
            "清洗晾干",
            "用清水洗净，然后晾干。"
          ]
        ],
        "video": {
          "label": "第 1 步视频：切割竹子"
        }
      },
      "accessNote": "D’Camils Bamboo 暂时还没有地图定位。游客通常跟随 Pengudang Mangrove 的导游 Pak Iwan 前往，行程从 Pengudang Mangrove 出发，先到 D’Camils Bamboo，再前往 Madun Castle。请联系 Pengudang Mangrove 安排行程。",
      "photos": [
        "用绳子拼出“d’Camils bamboo”字样的漂流木招牌，下方是摆满竹制工艺品的架子",
        "桌上装满竹吸管成品的罐子",
        "户外生长的一丛细竹，正是用来做吸管的竹子",
        "横放在工作台上、等待切割的长竹竿",
        "有人用电动工具加工竹子，旁边的木桌上堆着切好的竹吸管",
        "工作台上放着电钻、砂纸和刚切好的竹吸管"
      ]
    },
    "madun-castle": {
      "summary": "Pak Madun 花了 20 年，用在海滩上捡来的垃圾建成的城堡。",
      "description": [
        "20 年来，Pak Madun 一直从海滩上收集垃圾，用来建造他的城堡。每一件作品都源于他独特的艺术感和想象力，尽管他从未见过外面的世界，也没有受过正规的艺术训练。",
        "这座城堡是他以自己的方式保护大自然，也让人深刻意识到有多少垃圾被冲上民丹的海岸。"
      ],
      "video": {
        "caption": "如何前往 Pak Madun 的城堡"
      },
      "photos": [
        "Pak Madun 的木屋前摆满漂流木雕塑和旧浮球，屋顶挂着橙色救生圈，后面是椰子树",
        "用漂流木和木板搭成的小屋，装饰着从海滩捡来的救生圈、浮标和标牌",
        "穿过高草和椰林、通往城堡的草地小路",
        "由扭曲的漂流木、蓝色水桶和一个篮球堆成的高塔，顶上有一间小屋，四周是棕榈树",
        "四周围着漂流木栅栏和小屋的草地庭院",
        "特写：嵌在城堡里的漂流木、彩色渔网浮球和其他被冲上岸的物品"
      ]
    }
  }
};
  (root.BINTAN_LANG = root.BINTAN_LANG || {})['zh'] = LANG;
  if (typeof module !== 'undefined' && module.exports) module.exports = LANG;
})(typeof window !== 'undefined' ? window : globalThis);

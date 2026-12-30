/* ===== v2.74 全学科动态模型精修模块 =====
   目标（对应用户四点反馈）：
   1) 取消「为滑动而设」的假联动：离散分类改中文选项按钮、阶段过程改自动演示、
      无物理意义或自相矛盾的滑块直接删除；保留并强化真正驱动图形几何的滑块。
   2) 互斥多选一用开关组（如板块运动：陆陆碰撞 / 陆洋碰撞 / 张裂三个互斥开关）。
   3) 表述严谨：划定面积内精确计数、补真实单位与基准、精确幂次/细胞数不乱加「约」、
      生理过程符合教材规律（如高温酶变性、正常终尿无葡萄糖）。
   4) 图形更形象、动画/计算/文字/读数一致；所有箭头 tip 在终点。 */
(function () {
  var A = window.SCI_ANIM;
  var V = window.SCI_ANIM_V272;
  if (!A || !V) return;
  var P = A.P;
  var HEAD = V.HEAD, NOTE = V.NOTE, SVG = V.SVG, T = V.T, L = V.L, AR = V.AR,
    C = V.C, EL = V.EL, B = V.B, POLY = V.POLY, PATH = V.PATH,
    linear = V.linear, radial = V.radial, DEFS = V.DEFS, gid = V.gid,
    kvs = V.kvs, n = V.n, clamp = V.clamp, sgn = V.sgn,
    BLUE = V.BLUE, ORANGE = V.ORANGE, GREEN = V.GREEN, PURPLE = V.PURPLE,
    RED = V.RED, GRAY = V.GRAY, LGRAY = V.LGRAY, CYAN = V.CYAN, GOLD = V.GOLD,
    BROWN = V.BROWN, NAVY = V.NAVY, TEAL = V.TEAL;
  var TAU = Math.PI * 2, RAD = Math.PI / 180;

  var CFG = {
 "choice": {
  "phy-circuit": {
   "mode": {
    "label": "接法",
    "def": 0,
    "options": [
     {
      "label": "串联",
      "v": 0
     },
     {
      "label": "并联",
      "v": 1
     },
     {
      "label": "混联",
      "v": 2
     }
    ]
   }
  },
  "che-metal": {
   "metal": {
    "label": "金属（放入）",
    "def": 1,
    "options": [
     {
      "label": "Mg",
      "v": 0
     },
     {
      "label": "Zn",
      "v": 1
     },
     {
      "label": "Fe",
      "v": 2
     },
     {
      "label": "Cu",
      "v": 3
     },
     {
      "label": "Ag",
      "v": 4
     },
     {
      "label": "Na",
      "v": 5
     }
    ]
   }
  },
  "phy-momentum": {
   "kind": {
    "label": "碰撞类型",
    "def": 0,
    "options": [
     {
      "label": "弹性",
      "v": 0
     },
     {
      "label": "完全非弹性",
      "v": 1
     }
    ]
   }
  },
  "phy-faraday": {
   "mode": {
    "label": "变化方式",
    "def": 0,
    "options": [
     {
      "label": "B 变大",
      "v": 0
     },
     {
      "label": "B 变小",
      "v": 1
     }
    ]
   }
  },
  "che-gas-laws": {
   "kind": {
    "label": "变化类型",
    "def": 0,
    "options": [
     {
      "label": "等温",
      "v": 0
     },
     {
      "label": "等容",
      "v": 1
     },
     {
      "label": "等压",
      "v": 2
     }
    ]
   }
  },
  "che-equilibrium": {
   "cond": {
    "label": "改变的条件",
    "def": 0,
    "options": [
     {
      "label": "增大反应物",
      "v": 0
     },
     {
      "label": "减小反应物",
      "v": 1
     },
     {
      "label": "加压",
      "v": 2
     },
     {
      "label": "减压",
      "v": 3
     },
     {
      "label": "升温",
      "v": 4
     },
     {
      "label": "降温",
      "v": 5
     },
     {
      "label": "加催化剂",
      "v": 6
     }
    ]
   }
  },
  "che-cell": {
   "zn": {
    "label": "负极材料",
    "def": 0,
    "options": [
     {
      "label": "Zn",
      "v": 0
     },
     {
      "label": "Fe",
      "v": 1
     },
     {
      "label": "Mg",
      "v": 2
     }
    ]
   },
   "cu": {
    "label": "正极材料",
    "def": 0,
    "options": [
     {
      "label": "Cu",
      "v": 0
     },
     {
      "label": "Ag",
      "v": 1
     },
     {
      "label": "C",
      "v": 2
     }
    ]
   }
  },
  "che-hess": {
   "target": {
    "label": "目标反应",
    "def": 0,
    "options": [
     {
      "label": "碳不完全燃烧",
      "v": 0
     },
     {
      "label": "碳完全燃烧",
      "v": 1
     },
     {
      "label": "CO 燃烧",
      "v": 2
     }
    ]
   }
  },
  "math-sequence": {
   "kind": {
    "label": "类型",
    "def": 0,
    "options": [
     {
      "label": "等差",
      "v": 0
     },
     {
      "label": "等比",
      "v": 1
     }
    ]
   }
  },
  "math-solid": {
   "shape": {
    "label": "几何体",
    "def": 0,
    "options": [
     {
      "label": "圆柱",
      "v": 0
     },
     {
      "label": "圆锥",
      "v": 1
     },
     {
      "label": "球",
      "v": 2
     },
     {
      "label": "圆台",
      "v": 3
     }
    ]
   }
  },
  "math-conic": {
   "kind": {
    "label": "曲线",
    "def": 0,
    "options": [
     {
      "label": "圆",
      "v": 0
     },
     {
      "label": "椭圆",
      "v": 1
     }
    ]
   }
  },
  "m99-func-parity": {
   "type": {
    "label": "类型",
    "def": 0,
    "options": [
     {
      "label": "f=x²−2（偶）",
      "v": 0
     },
     {
      "label": "f=x³−3x（奇）",
      "v": 1
     },
     {
      "label": "f=x²+x−1（非奇非偶）",
      "v": 2
     }
    ]
   }
  },
  "m99-func-power": {
   "alpha": {
    "label": "指数 α",
    "def": 1,
    "options": [
     {
      "label": "1",
      "v": 0
     },
     {
      "label": "2",
      "v": 1
     },
     {
      "label": "3",
      "v": 2
     },
     {
      "label": "−1",
      "v": 3
     },
     {
      "label": "½",
      "v": 4
     }
    ]
   }
  },
  "m99-solid-net": {
   "shape": {
    "label": "形体",
    "def": 0,
    "options": [
     {
      "label": "正方体",
      "v": 0
     },
     {
      "label": "圆柱",
      "v": 1
     },
     {
      "label": "三棱柱",
      "v": 2
     }
    ]
   },
   "type": {
    "label": "展开方式",
    "def": 0,
    "options": [
     {
      "label": "一四一型",
      "v": 0
     },
     {
      "label": "二三一型",
      "v": 1
     },
     {
      "label": "二二二型",
      "v": 2
     }
    ]
   }
  },
  "m99-solid-section": {
   "shape": {
    "label": "几何体",
    "def": 0,
    "options": [
     {
      "label": "正方体",
      "v": 0
     },
     {
      "label": "圆柱",
      "v": 1
     }
    ]
   }
  },
  "m99-solid-rotation": {
   "shape": {
    "label": "母线图形",
    "def": 1,
    "options": [
     {
      "label": "矩形",
      "v": 0
     },
     {
      "label": "直角三角形",
      "v": 1
     },
     {
      "label": "半圆",
      "v": 2
     },
     {
      "label": "直角梯形",
      "v": 3
     }
    ]
   }
  },
  "m99-analytic-lineform": {
   "form": {
    "label": "形式",
    "def": 0,
    "options": [
     {
      "label": "点斜",
      "v": 0
     },
     {
      "label": "一般",
      "v": 1
     },
     {
      "label": "截距",
      "v": 2
     }
    ]
   }
  },
  "m99-analytic-parab": {
   "form": {
    "label": "开口",
    "def": 0,
    "options": [
     {
      "label": "y² = 2px",
      "v": 0
     },
     {
      "label": "y² = −2px",
      "v": 1
     },
     {
      "label": "x² = 2py",
      "v": 2
     },
     {
      "label": "x² = −2py",
      "v": 3
     }
    ]
   }
  },
  "phy-j41": {
   "mat": {
    "label": "材料",
    "def": 0,
    "options": [
     {
      "label": "铁",
      "v": 0
     },
     {
      "label": "铝",
      "v": 1
     },
     {
      "label": "铜",
      "v": 2
     }
    ]
   }
  },
  "phy-j60": {
   "op": {
    "label": "操作方式",
    "def": 0,
    "options": [
     {
      "label": "竖直切半",
      "v": 0
     },
     {
      "label": "水平切半",
      "v": 1
     },
     {
      "label": "两物叠放",
      "v": 2
     },
     {
      "label": "顶部加压",
      "v": 3
     }
    ]
   }
  },
  "phy-j24": {
   "type": {
    "label": "表面",
    "def": 0,
    "options": [
     {
      "label": "镜面",
      "v": 0
     },
     {
      "label": "漫反射",
      "v": 1
     }
    ]
   }
  },
  "phy-j26": {
   "med": {
    "label": "介质",
    "def": 0,
    "options": [
     {
      "label": "水",
      "v": 0
     },
     {
      "label": "玻璃",
      "v": 1
     }
    ]
   }
  },
  "phy-j27": {
   "mode": {
    "label": "情景",
    "def": 0,
    "options": [
     {
      "label": "硬币视深",
      "v": 0
     },
     {
      "label": "筷子变弯",
      "v": 1
     }
    ]
   }
  },
  "phy-j28": {
   "mode": {
    "label": "情景",
    "def": 0,
    "options": [
     {
      "label": "色散",
      "v": 0
     },
     {
      "label": "三原色",
      "v": 1
     }
    ]
   }
  },
  "phy-j29": {
   "mode": {
    "label": "类型",
    "def": 0,
    "options": [
     {
      "label": "红外线",
      "v": 0
     },
     {
      "label": "紫外线",
      "v": 1
     }
    ]
   }
  },
  "phy-j31": {
   "ray": {
    "label": "光线",
    "def": 0,
    "options": [
     {
      "label": "全部",
      "v": 0
     },
     {
      "label": "平行",
      "v": 1
     },
     {
      "label": "光心",
      "v": 2
     },
     {
      "label": "过焦点",
      "v": 3
     }
    ]
   }
  },
  "phy-j32": {
   "dev": {
    "label": "仪器",
    "def": 0,
    "options": [
     {
      "label": "照相机",
      "v": 0
     },
     {
      "label": "投影仪",
      "v": 1
     },
     {
      "label": "放大镜",
      "v": 2
     }
    ]
   }
  },
  "phy-j33": {
   "type": {
    "label": "类型",
    "def": 0,
    "options": [
     {
      "label": "近视",
      "v": 0
     },
     {
      "label": "远视",
      "v": 1
     }
    ]
   }
  },
  "phy-j35": {
   "method": {
    "label": "方法",
    "def": 0,
    "options": [
     {
      "label": "平行光聚焦",
      "v": 0
     },
     {
      "label": "成像法",
      "v": 1
     }
    ]
   }
  },
  "phy-j83": {
   "mode": {
    "label": "方式",
    "def": 0,
    "options": [
     {
      "label": "做功",
      "v": 0
     },
     {
      "label": "热传递",
      "v": 1
     }
    ]
   }
  },
  "phy-j85": {
   "fuel": {
    "label": "燃料",
    "def": 1,
    "options": [
     {
      "label": "干木柴",
      "v": 0
     },
     {
      "label": "汽油",
      "v": 1
     },
     {
      "label": "氢",
      "v": 2
     }
    ]
   }
  },
  "phy-j86": {
   "stroke": {
    "label": "冲程",
    "def": 2,
    "options": [
     {
      "label": "吸气",
      "v": 0
     },
     {
      "label": "压缩",
      "v": 1
     },
     {
      "label": "做功",
      "v": 2
     },
     {
      "label": "排气",
      "v": 3
     }
    ]
   }
  },
  "phy-j87": {
   "fault": {
    "label": "故障",
    "def": 0,
    "options": [
     {
      "label": "正常",
      "v": 0
     },
     {
      "label": "L1断路",
      "v": 1
     },
     {
      "label": "L1短路",
      "v": 2
     },
     {
      "label": "L2断路",
      "v": 3
     },
     {
      "label": "电源短路",
      "v": 4
     }
    ]
   }
  },
  "phy-j95": {
   "mode": {
    "label": "接法",
    "def": 0,
    "options": [
     {
      "label": "串联",
      "v": 0
     },
     {
      "label": "并联",
      "v": 1
     }
    ]
   }
  },
  "phy-j98": {
   "mode": {
    "label": "接法",
    "def": 0,
    "options": [
     {
      "label": "正确",
      "v": 0
     },
     {
      "label": "开关接零线",
      "v": 1
     }
    ]
   }
  },
  "phy-j99": {
   "mode": {
    "label": "情景",
    "def": 0,
    "options": [
     {
      "label": "磁感线",
      "v": 0
     },
     {
      "label": "磁极作用",
      "v": 1
     }
    ]
   },
   "same": {
    "label": "磁极",
    "def": 1,
    "options": [
     {
      "label": "异名",
      "v": 0
     },
     {
      "label": "同名",
      "v": 1
     }
    ]
   }
  },
  "phy-j101": {
   "dir": {
    "label": "电流方向",
    "def": 0,
    "options": [
     {
      "label": "正面电流向下",
      "v": 0
     },
     {
      "label": "向上",
      "v": 1
     }
    ]
   }
  },
  "phy-j102": {
   "I": {
    "label": "电流方向",
    "def": 0,
    "options": [
     {
      "label": "向右",
      "v": 0
     },
     {
      "label": "向左",
      "v": 1
     }
    ]
   },
   "B": {
    "label": "磁场方向",
    "def": 0,
    "options": [
     {
      "label": "N上S下",
      "v": 0
     },
     {
      "label": "反向",
      "v": 1
     }
    ]
   }
  },
  "phy-j14": {
   "stage": {
    "label": "控制环节",
    "def": 1,
    "options": [
     {
      "label": "声源处",
      "v": 0
     },
     {
      "label": "传播过程中",
      "v": 1
     },
     {
      "label": "人耳处",
      "v": 2
     }
    ]
   }
  },
  "phy-j15": {
   "type": {
    "label": "应用类型",
    "def": 0,
    "options": [
     {
      "label": "声呐测距（船 → 海底）",
      "v": 0
     },
     {
      "label": "B超检查（探头 → 人体）",
      "v": 1
     },
     {
      "label": "超声波清洗（清洗槽）",
      "v": 2
     }
    ]
   }
  },
  "jm-congruent": {
   "method": {
    "label": "判定方法",
    "def": 1,
    "options": [
     {
      "label": "SSS",
      "v": 0
     },
     {
      "label": "SAS",
      "v": 1
     },
     {
      "label": "ASA",
      "v": 2
     },
     {
      "label": "AAS",
      "v": 3
     },
     {
      "label": "HL",
      "v": 4
     }
    ]
   }
  },
  "jm-special-quad": {
   "type": {
    "label": "图形类型",
    "def": 0,
    "options": [
     {
      "label": "矩形",
      "v": 0
     },
     {
      "label": "菱形",
      "v": 1
     },
     {
      "label": "正方形",
      "v": 2
     }
    ]
   }
  },
  "jc-particles": {
   "type": {
    "label": "粒子类型",
    "def": 0,
    "options": [
     {
      "label": "分子 H₂O",
      "v": 0
     },
     {
      "label": "原子 Fe",
      "v": 1
     },
     {
      "label": "离子 Na⁺Cl⁻",
      "v": 2
     }
    ]
   }
  },
  "phy-s109": {
   "mode": {
    "label": "状态",
    "def": 0,
    "options": [
     {
      "label": "接电源 U不变",
      "v": 0
     },
     {
      "label": "断电源 Q不变",
      "v": 1
     }
    ]
   }
  },
  "phy-s111": {
   "kind": {
    "label": "粒子",
    "def": 0,
    "options": [
     {
      "label": "电子",
      "v": 0
     },
     {
      "label": "质子",
      "v": 1
     }
    ]
   }
  },
  "phy-s116": {
   "mode": {
    "label": "改装目标",
    "def": 1,
    "options": [
     {
      "label": "电流表",
      "v": 0
     },
     {
      "label": "电压表",
      "v": 1
     }
    ]
   }
  },
  "phy-s117": {
   "mode": {
    "label": "接法",
    "def": 0,
    "options": [
     {
      "label": "外接",
      "v": 0
     },
     {
      "label": "内接",
      "v": 1
     }
    ]
   }
  },
  "phy-s119": {
   "mode": {
    "label": "过程",
    "def": 0,
    "options": [
     {
      "label": "充电",
      "v": 0
     },
     {
      "label": "放电",
      "v": 1
     }
    ]
   }
  },
  "phy-s120": {
   "type": {
    "label": "电流形状",
    "def": 2,
    "options": [
     {
      "label": "直线",
      "v": 0
     },
     {
      "label": "环形",
      "v": 1
     },
     {
      "label": "螺线管",
      "v": 2
     }
    ]
   },
   "dir": {
    "label": "线圈前侧电流方向",
    "def": 0,
    "options": [
     {
      "label": "向下（磁场向右）",
      "v": 0
     },
     {
      "label": "向上（磁场向左）",
      "v": 1
     }
    ]
   }
  },
  "phy-s123": {
   "q": {
    "label": "电荷",
    "def": 0,
    "options": [
     {
      "label": "正",
      "v": 0
     },
     {
      "label": "负",
      "v": 1
     }
    ]
   }
  },
  "phy-s301": {
   "state": {
    "label": "物态",
    "def": 1,
    "options": [
     {
      "label": "固",
      "v": 0
     },
     {
      "label": "液",
      "v": 1
     },
     {
      "label": "气",
      "v": 2
     }
    ]
   }
  },
  "phy-s304": {
   "mode": {
    "label": "过程",
    "def": 0,
    "options": [
     {
      "label": "自发传热",
      "v": 0
     },
     {
      "label": "制冷机",
      "v": 1
     }
    ]
   }
  },
  "phy-s306": {
   "law": {
    "label": "定律",
    "def": 0,
    "options": [
     {
      "label": "玻意耳",
      "v": 0
     },
     {
      "label": "查理",
      "v": 1
     },
     {
      "label": "盖-吕萨克",
      "v": 2
     }
    ]
   }
  },
  "phy-s307": {
   "liq": {
    "label": "液体",
    "def": 0,
    "options": [
     {
      "label": "水",
      "v": 0
     },
     {
      "label": "水银",
      "v": 1
     }
    ]
   }
  },
  "phy-s308": {
   "mode": {
    "label": "方向",
    "def": 0,
    "options": [
     {
      "label": "空气→介质",
      "v": 0
     },
     {
      "label": "介质→空气",
      "v": 1
     }
    ]
   }
  },
  "phy-s312": {
   "mode": {
    "label": "现象",
    "def": 0,
    "options": [
     {
      "label": "单缝衍射",
      "v": 0
     },
     {
      "label": "偏振",
      "v": 1
     }
    ]
   }
  },
  "phy-s317": {
   "type": {
    "label": "衰变类型",
    "def": 0,
    "options": [
     {
      "label": "α",
      "v": 0
     },
     {
      "label": "β",
      "v": 1
     }
    ]
   }
  },
  "phy-s318": {
   "type": {
    "label": "反应",
    "def": 0,
    "options": [
     {
      "label": "核聚变",
      "v": 0
     },
     {
      "label": "核裂变",
      "v": 1
     }
    ]
   }
  },
  "phy-s322": {
   "type": {
    "label": "粒子",
    "def": 0,
    "options": [
     {
      "label": "电子",
      "v": 0
     },
     {
      "label": "质子",
      "v": 1
     },
     {
      "label": "小球1g",
      "v": 2
     }
    ]
   }
  },
  "phy-s143": {
   "mode": {
    "label": "模式",
    "def": 0,
    "options": [
     {
      "label": "聚焦",
      "v": 0
     },
     {
      "label": "发散",
      "v": 1
     }
    ]
   }
  },
  "phy-s167": {
   "type": {
    "label": "类型",
    "def": 0,
    "options": [
     {
      "label": "光敏",
      "v": 0
     },
     {
      "label": "热敏",
      "v": 1
     },
     {
      "label": "霍尔",
      "v": 2
     }
    ]
   }
  },
  "chem-j-op-drug": {
   "way": {
    "label": "取用方式",
    "def": 0,
    "options": [
     {
      "label": "块状固体",
      "v": 0
     },
     {
      "label": "粉末状固体",
      "v": 1
     },
     {
      "label": "液体倾倒",
      "v": 2
     }
    ]
   },
   "std": {
    "label": "操作规范",
    "def": 1,
    "options": [
     {
      "label": "错误操作",
      "v": 0
     },
     {
      "label": "规范操作",
      "v": 1
     }
    ]
   }
  },
  "chem-j-op-heat": {
   "part": {
    "label": "火焰部位",
    "def": 0,
    "options": [
     {
      "label": "外焰",
      "v": 0
     },
     {
      "label": "内焰",
      "v": 1
     },
     {
      "label": "焰心",
      "v": 2
     }
    ]
   }
  },
  "chem-j-op-lamp": {
   "part": {
    "label": "加热部位",
    "def": 0,
    "options": [
     {
      "label": "外焰",
      "v": 0
     },
     {
      "label": "内焰",
      "v": 1
     },
     {
      "label": "焰心",
      "v": 2
     }
    ]
   }
  },
  "chem-j-metal-acid": {
   "metal": {
    "label": "金属",
    "def": 1,
    "options": [
     {
      "label": "Mg",
      "v": 0
     },
     {
      "label": "Zn",
      "v": 1
     },
     {
      "label": "Fe",
      "v": 2
     }
    ]
   }
  },
  "chem-j-candle": {
   "test": {
    "label": "检验方式",
    "def": 0,
    "options": [
     {
      "label": "干冷烧杯（水雾）",
      "v": 0
     },
     {
      "label": "石灰水（变浑浊）",
      "v": 1
     },
     {
      "label": "点燃白烟（复燃）",
      "v": 2
     }
    ]
   }
  },
  "chem-j-carbon": {
   "form": {
    "label": "碳单质",
    "def": 1,
    "options": [
     {
      "label": "金刚石",
      "v": 0
     },
     {
      "label": "石墨",
      "v": 1
     },
     {
      "label": "C₆₀",
      "v": 2
     }
    ]
   }
  },
  "chem-j-fuel": {
   "fuel": {
    "label": "燃料",
    "def": 0,
    "options": [
     {
      "label": "煤",
      "v": 0
     },
     {
      "label": "天然气",
      "v": 1
     },
     {
      "label": "氢气",
      "v": 2
     }
    ]
   }
  },
  "chem-h1-electrolyte": {
   "kind": {
    "label": "电解质",
    "def": 0,
    "options": [
     {
      "label": "强电解质",
      "v": 0
     },
     {
      "label": "弱电解质",
      "v": 1
     },
     {
      "label": "非电解质",
      "v": 2
     }
    ]
   }
  },
  "chem-h1-flame": {
   "ion": {
    "label": "金属离子",
    "def": 1,
    "options": [
     {
      "label": "Na⁺",
      "v": 0
     },
     {
      "label": "K⁺",
      "v": 1
     },
     {
      "label": "Cu²⁺",
      "v": 2
     }
    ]
   }
  },
  "chem-h1-al": {
   "med": {
    "label": "介质",
    "def": 0,
    "options": [
     {
      "label": "稀盐酸",
      "v": 0
     },
     {
      "label": "NaOH",
      "v": 1
     },
     {
      "label": "冷浓硫酸",
      "v": 2
     }
    ]
   }
  },
  "chem-h1-cl2": {
   "mode": {
    "label": "实验",
    "def": 0,
    "options": [
     {
      "label": "H₂+Cl₂ 燃烧",
      "v": 0
     },
     {
      "label": "Cl₂+NaOH 尾气",
      "v": 1
     },
     {
      "label": "AgNO₃ 检 Cl⁻",
      "v": 2
     }
    ]
   }
  },
  "chem-h1-s-valence": {
   "step": {
    "label": "转化",
    "def": 2,
    "options": [
     {
      "label": "H₂S→S",
      "v": 0
     },
     {
      "label": "S→SO₂",
      "v": 1
     },
     {
      "label": "SO₂→SO₃",
      "v": 2
     },
     {
      "label": "SO₃→H₂SO₄",
      "v": 3
     }
    ]
   }
  },
  "chem-s1-lechatelier": {
   "act": {
    "label": "条件改变",
    "def": 0,
    "options": [
     {
      "label": "增大压强",
      "v": 0
     },
     {
      "label": "升高温度",
      "v": 1
     },
     {
      "label": "增加 N₂",
      "v": 2
     },
     {
      "label": "加催化剂",
      "v": 3
     }
    ]
   }
  },
  "chem-s1-hydrolysis": {
   "salt": {
    "label": "盐",
    "def": 0,
    "options": [
     {
      "label": "CH₃COO⁻",
      "v": 0
     },
     {
      "label": "NH₄⁺",
      "v": 1
     },
     {
      "label": "无",
      "v": 2
     },
     {
      "label": "CH₃COO⁻、NH₄⁺",
      "v": 3
     }
    ]
   }
  },
  "chem-s1-corrosion": {
   "prot": {
    "label": "防护",
    "def": 0,
    "options": [
     {
      "label": "无",
      "v": 0
     },
     {
      "label": "牺牲阳极 Zn",
      "v": 1
     },
     {
      "label": "外加电流",
      "v": 2
     }
    ]
   }
  },
  "chem-s2-orbital": {
   "orb": {
    "label": "轨道",
    "def": 2,
    "options": [
     {
      "label": "1s",
      "v": 0
     },
     {
      "label": "2s",
      "v": 1
     },
     {
      "label": "2pₓ",
      "v": 2
     },
     {
      "label": "2p_z",
      "v": 3
     }
    ]
   }
  },
  "chem-s3-aldehyde-test": {
   "test": {
    "label": "反应",
    "def": 0,
    "options": [
     {
      "label": "银镜反应",
      "v": 0
     },
     {
      "label": "新制 Cu(OH)₂",
      "v": 1
     },
     {
      "label": "催化加氢",
      "v": 2
     }
    ]
   }
  },
  "chem-s3-protein": {
   "ph": {
    "label": "溶液酸碱性（净电荷）",
    "def": 1,
    "options": [
     {
      "label": "强酸性（+1 阳离子）",
      "v": 0
     },
     {
      "label": "近中性（0 两性离子）",
      "v": 1
     },
     {
      "label": "强碱性（−1 阴离子）",
      "v": 2
     }
    ]
   },
   "proc": {
    "label": "蛋白质结构状态",
    "def": 0,
    "options": [
     {
      "label": "天然构象",
      "v": 0
     },
     {
      "label": "变性（不可逆）",
      "v": 1
     }
    ]
   }
  },
  "geo-j36": {
   "step": {
    "label": "高亮阶梯",
    "def": 0,
    "options": [
     {
      "label": "全部",
      "v": 0
     },
     {
      "label": "第一阶梯",
      "v": 1
     },
     {
      "label": "第二阶梯",
      "v": 2
     },
     {
      "label": "第三阶梯",
      "v": 3
     }
    ]
   }
  },
  "bio-j32": {
   "t": {
    "label": "心动周期",
    "def": 1,
    "options": [
     {
      "label": "心房收缩",
      "v": 0
     },
     {
      "label": "心室收缩",
      "v": 1
     },
     {
      "label": "全心舒张",
      "v": 2
     }
    ]
   }
  },
  "bio-j38": {
   "k": {
    "label": "受损部位",
    "def": 0,
    "options": [
     {
      "label": "无（完整）",
      "v": 0
     },
     {
      "label": "感受器",
      "v": 1
     },
     {
      "label": "传入神经",
      "v": 2
     },
     {
      "label": "神经中枢",
      "v": 3
     },
     {
      "label": "传出神经",
      "v": 4
     },
     {
      "label": "效应器",
      "v": 5
     }
    ]
   }
  },
  "bio-j58": {
   "k": {
    "label": "分类等级",
    "def": 6,
    "options": [
     {
      "label": "界",
      "v": 0
     },
     {
      "label": "门",
      "v": 1
     },
     {
      "label": "纲",
      "v": 2
     },
     {
      "label": "目",
      "v": 3
     },
     {
      "label": "科",
      "v": 4
     },
     {
      "label": "属",
      "v": 5
     },
     {
      "label": "种",
      "v": 6
     }
    ]
   }
  },
  "bio-j59": {
   "k": {
    "label": "与猫的共同分类等级（比较动物）",
    "def": 0,
    "options": [
     {
      "label": "海绵（同界）",
      "v": 0
     },
     {
      "label": "蝗虫（同门）",
      "v": 1
     },
     {
      "label": "龟（同纲）",
      "v": 2
     },
     {
      "label": "狼（同目）",
      "v": 3
     },
     {
      "label": "猎豹（同科）",
      "v": 4
     },
     {
      "label": "野猫（同属）",
      "v": 5
     },
     {
      "label": "家猫（同种）",
      "v": 6
     }
    ]
   }
  },
  "bio-s04": {
   "k": {
    "label": "方式",
    "def": 1,
    "options": [
     {
      "label": "自由扩散",
      "v": 0
     },
     {
      "label": "协助扩散",
      "v": 1
     }
    ]
   }
  },
  "bio-s06": {
   "k": {
    "label": "方式",
    "def": 0,
    "options": [
     {
      "label": "胞吞",
      "v": 0
     },
     {
      "label": "胞吐",
      "v": 1
     }
    ]
   }
  },
  "bio-s08": {
   "k": {
    "label": "底物类型",
    "def": 0,
    "options": [
     {
      "label": "淀粉",
      "v": 0
     },
     {
      "label": "蔗糖",
      "v": 1
     },
     {
      "label": "蛋白质",
      "v": 2
     }
    ]
   }
  },
  "bio-s09": {
   "k": {
    "label": "转化方向",
    "def": 0,
    "options": [
     {
      "label": "ATP 水解",
      "v": 0
     },
     {
      "label": "ATP 合成",
      "v": 1
     }
    ]
   }
  },
  "bio-s11": {
   "k": {
    "label": "产物类型",
    "def": 0,
    "options": [
     {
      "label": "酒精发酵",
      "v": 0
     },
     {
      "label": "乳酸发酵",
      "v": 1
     }
    ]
   }
  },
  "bio-s14": {
   "k": {
    "label": "光照条件",
    "def": 1,
    "options": [
     {
      "label": "光照减弱",
      "v": 0
     },
     {
      "label": "光照稳定",
      "v": 1
     },
     {
      "label": "光照增强",
      "v": 2
     }
    ]
   }
  },
  "bio-s24": {
   "k": {
    "label": "核酸类型",
    "def": 0,
    "options": [
     {
      "label": "DNA",
      "v": 0
     },
     {
      "label": "RNA",
      "v": 1
     }
    ]
   }
  },
  "bio-s35": {
   "k": {
    "label": "读取密码子",
    "def": 1,
    "options": [
     {
      "label": "AUG（起始）",
      "v": 1
     },
     {
      "label": "GCU（丙氨酸）",
      "v": 2
     },
     {
      "label": "UUC（苯丙氨酸）",
      "v": 3
     },
     {
      "label": "GGA（甘氨酸）",
      "v": 4
     },
     {
      "label": "CAU（组氨酸）",
      "v": 5
     },
     {
      "label": "UAA（终止）",
      "v": 6
     }
    ]
   }
  },
  "bio-s45": {
   "k": {
    "label": "细胞类型",
    "def": 0,
    "options": [
     {
      "label": "原核细胞",
      "v": 0
     },
     {
      "label": "真核细胞",
      "v": 1
     }
    ]
   }
  },
  "bio-s54": {
   "k": {
    "label": "遗传方式",
    "def": 0,
    "options": [
     {
      "label": "伴 X 显性遗传",
      "v": 0
     },
     {
      "label": "伴 Y 遗传",
      "v": 1
     }
    ]
   }
  },
  "bio-s57": {
   "k": {
    "label": "控制途径",
    "def": 0,
    "options": [
     {
      "label": "间接控制（通过控制酶的合成）",
      "v": 0
     },
     {
      "label": "直接控制（通过控制结构蛋白）",
      "v": 1
     }
    ]
   }
  },
  "bio-s60": {
   "k": {
    "label": "育种方式",
    "def": 0,
    "options": [
     {
      "label": "单倍体育种",
      "v": 0
     },
     {
      "label": "多倍体育种",
      "v": 1
     }
    ]
   }
  },
  "bio-s66": {
   "k": {
    "label": "神经递质类型",
    "def": 0,
    "options": [
     {
      "label": "兴奋性递质（如乙酰胆碱）",
      "v": 0
     },
     {
      "label": "抑制性递质（如 GABA）",
      "v": 1
     }
    ]
   }
  },
  "bio-s67": {
   "k": {
    "label": "反射类型",
    "def": 0,
    "options": [
     {
      "label": "非条件反射",
      "v": 0
     },
     {
      "label": "条件反射",
      "v": 1
     }
    ]
   }
  },
  "bio-s69": {
   "k": {
    "label": "兴奋的神经",
    "def": 0,
    "options": [
     {
      "label": "交感神经",
      "v": 0
     },
     {
      "label": "副交感神经",
      "v": 1
     }
    ]
   }
  },
  "bio-s83": {
   "k": {
    "label": "调查方法",
    "def": 1,
    "options": [
     {
      "label": "样方法",
      "v": 0
     },
     {
      "label": "标记重捕法",
      "v": 1
     }
    ]
   }
  },
  "bio-s87": {
   "k": {
    "label": "空间结构",
    "def": 0,
    "options": [
     {
      "label": "垂直结构",
      "v": 0
     },
     {
      "label": "水平结构",
      "v": 1
     }
    ]
   }
  },
  "bio-s88": {
   "k": {
    "label": "演替类型",
    "def": 0,
    "options": [
     {
      "label": "初生演替",
      "v": 0
     },
     {
      "label": "次生演替",
      "v": 1
     }
    ]
   }
  },
  "phy-j71": {
   "type": {
    "label": "滑轮类型",
    "def": 0,
    "options": [
     {
      "label": "定滑轮（等臂杠杆）",
      "v": 0
     },
     {
      "label": "动滑轮（省力杠杆）",
      "v": 1
     }
    ]
   }
  },
  "phy-s57": {
   "type": {
    "label": "传动方式",
    "def": 0,
    "options": [
     {
      "label": "皮带连接",
      "v": 0
     },
     {
      "label": "齿轮啮合",
      "v": 1
     }
    ]
   }
  },
  "chem-j-solubility": {
   "kind": {
    "label": "溶质种类",
    "def": 0,
    "options": [
     {
      "label": "硝酸钾 KNO₃",
      "v": 0
     },
     {
      "label": "氯化钠 NaCl",
      "v": 1
     }
    ]
   }
  },
  "chem-s2-hybrid": {
   "type": {
    "label": "杂化类型",
    "def": 2,
    "options": [
     {
      "label": "sp",
      "v": 0
     },
     {
      "label": "sp²",
      "v": 1
     },
     {
      "label": "sp³",
      "v": 2
     }
    ]
   }
  },
  "chem-s2-crystal-mol": {
   "kind": {
    "label": "分子晶体",
    "def": 0,
    "options": [
     {
      "label": "干冰（CO₂）",
      "v": 0
     },
     {
      "label": "冰（H₂O）",
      "v": 1
     }
    ]
   }
  },
  "chem-s3-condpoly": {
   "kind": {
    "label": "缩聚类型",
    "def": 0,
    "options": [
     {
      "label": "聚酯（PET）",
      "v": 0
     },
     {
      "label": "聚酰胺（尼龙-66）",
      "v": 1
     }
    ]
   }
  },
  "geo-j24": {
   "kind": {
    "label": "降水类型",
    "def": 1,
    "options": [
     {
      "label": "对流雨",
      "v": 0
     },
     {
      "label": "地形雨",
      "v": 1
     },
     {
      "label": "锋面雨",
      "v": 2
     },
     {
      "label": "台风雨",
      "v": 3
     }
    ]
   }
  },
  "geo-j25": {
   "cl": {
    "label": "气候类型",
    "def": 0,
    "options": [
     {
      "label": "热带雨林气候",
      "v": 0
     },
     {
      "label": "热带草原气候",
      "v": 1
     },
     {
      "label": "热带沙漠气候",
      "v": 2
     },
     {
      "label": "地中海气候",
      "v": 3
     },
     {
      "label": "温带海洋性气候",
      "v": 4
     },
     {
      "label": "温带季风气候",
      "v": 5
     }
    ]
   }
  },
  "geo-j38": {
   "cl": {
    "label": "气候类型",
    "def": 1,
    "options": [
     {
      "label": "热带季风气候",
      "v": 0
     },
     {
      "label": "亚热带季风气候",
      "v": 1
     },
     {
      "label": "温带季风气候",
      "v": 2
     },
     {
      "label": "温带大陆性气候",
      "v": 3
     },
     {
      "label": "高原山地气候",
      "v": 4
     }
    ]
   }
  },
  "geo-j42": {
   "type": {
    "label": "土地类型",
    "def": 0,
    "options": [
     {
      "label": "耕地",
      "v": 0
     },
     {
      "label": "林地",
      "v": 1
     },
     {
      "label": "草地",
      "v": 2
     },
     {
      "label": "难利用土地",
      "v": 3
     }
    ]
   }
  },
  "geo-s27": {
   "k": {
    "label": "锋面类型",
    "def": 0,
    "options": [
     {
      "label": "冷锋",
      "v": 0
     },
     {
      "label": "暖锋",
      "v": 1
     },
     {
      "label": "准静止锋",
      "v": 2
     }
    ]
   }
  },
  "geo-s45": {
   "k": {
    "label": "扰动要素",
    "def": 0,
    "options": [
     {
      "label": "植被破坏",
      "v": 0
     },
     {
      "label": "气候变干",
      "v": 1
     },
     {
      "label": "地形抬升",
      "v": 2
     }
    ]
   }
  },
  "geo-s50": {
   "k": {
    "label": "典型案例",
    "def": 0,
    "options": [
     {
      "label": "沙漠绿洲",
      "v": 0
     },
     {
      "label": "巴塔哥尼亚高原",
      "v": 1
     },
     {
      "label": "雅鲁藏布江谷地",
      "v": 2
     },
     {
      "label": "马达加斯加岛东侧",
      "v": 3
     }
    ]
   }
  },
  "geo-s52": {
   "k": {
    "label": "主导因素",
    "def": 0,
    "options": [
     {
      "label": "经济",
      "v": 0
     },
     {
      "label": "政治/政策",
      "v": 1
     },
     {
      "label": "生态环境",
      "v": 2
     },
     {
      "label": "社会文化",
      "v": 3
     }
    ]
   }
  },
  "geo-s57": {
   "k": {
    "label": "地域文化案例",
    "def": 0,
    "options": [
     {
      "label": "江南水乡",
      "v": 0
     },
     {
      "label": "黄土高原窑洞",
      "v": 1
     },
     {
      "label": "福建土楼",
      "v": 2
     },
     {
      "label": "西亚平顶房",
      "v": 3
     }
    ]
   }
  },
  "geo-s59": {
   "k": {
    "label": "主导因素",
    "def": 0,
    "options": [
     {
      "label": "光照与温差",
      "v": 0
     },
     {
      "label": "水源",
      "v": 1
     },
     {
      "label": "市场",
      "v": 2
     },
     {
      "label": "交通冷链",
      "v": 3
     },
     {
      "label": "科技",
      "v": 4
     }
    ]
   }
  },
  "geo-s60": {
   "k": {
    "label": "工业导向型",
    "def": 0,
    "options": [
     {
      "label": "原料导向型",
      "v": 0
     },
     {
      "label": "市场导向型",
      "v": 1
     },
     {
      "label": "动力导向型",
      "v": 2
     },
     {
      "label": "劳动力导向型",
      "v": 3
     },
     {
      "label": "技术导向型",
      "v": 4
     }
    ]
   }
  },
  "geo-s65": {
   "k": {
    "label": "农业地域类型",
    "def": 0,
    "options": [
     {
      "label": "季风水田农业",
      "v": 0
     },
     {
      "label": "商品谷物农业",
      "v": 1
     },
     {
      "label": "大牧场放牧业",
      "v": 2
     },
     {
      "label": "乳畜业",
      "v": 3
     },
     {
      "label": "混合农业",
      "v": 4
     }
    ]
   }
  },
  "geo-s68": {
   "k": {
    "label": "调配工程",
    "def": 0,
    "options": [
     {
      "label": "西气东输",
      "v": 0
     },
     {
      "label": "西电东送",
      "v": 1
     },
     {
      "label": "北煤南运",
      "v": 2
     },
     {
      "label": "南水北调",
      "v": 3
     }
    ]
   }
  },
  "geo-s69": {
   "k": {
    "label": "生态问题",
    "def": 0,
    "options": [
     {
      "label": "土地荒漠化",
      "v": 0
     },
     {
      "label": "石漠化",
      "v": 1
     },
     {
      "label": "水土流失",
      "v": 2
     }
    ]
   }
  },
  "geo-s73": {
   "k": {
    "label": "功能区",
    "def": 0,
    "options": [
     {
      "label": "核心区",
      "v": 0
     },
     {
      "label": "缓冲区",
      "v": 1
     },
     {
      "label": "实验区",
      "v": 2
     }
    ]
   }
  },
  "geo-s75": {
   "k": {
    "label": "开发层次",
    "def": 0,
    "options": [
     {
      "label": "海面及上空",
      "v": 0
     },
     {
      "label": "水体中层",
      "v": 1
     },
     {
      "label": "海底",
      "v": 2
     }
    ]
   }
  },
  "geo-s78": {
   "k": {
    "label": "合作领域",
    "def": 0,
    "options": [
     {
      "label": "贸易与投资",
      "v": 0
     },
     {
      "label": "基础设施联通",
      "v": 1
     },
     {
      "label": "气候变化",
      "v": 2
     },
     {
      "label": "公共卫生",
      "v": 3
     }
    ]
   }
  },
  "geo-s83": {
   "k": {
    "label": "技术",
    "def": 0,
    "options": [
     {
      "label": "RS 遥感",
      "v": 0
     },
     {
      "label": "GNSS 全球卫星导航",
      "v": 1
     },
     {
      "label": "GIS 地理信息系统",
      "v": 2
     }
    ]
   }
  },
  "bio-j02": {
   "k": {
    "label": "高亮结构",
    "def": 2,
    "options": [
     {
      "label": "细胞壁",
      "v": 0
     },
     {
      "label": "细胞膜",
      "v": 1
     },
     {
      "label": "细胞核",
      "v": 2
     },
     {
      "label": "液泡",
      "v": 3
     },
     {
      "label": "叶绿体",
      "v": 4
     },
     {
      "label": "细胞质",
      "v": 5
     }
    ]
   }
  },
  "bio-j03": {
   "k": {
    "label": "高亮结构",
    "def": 0,
    "options": [
     {
      "label": "细胞膜",
      "v": 0
     },
     {
      "label": "细胞质",
      "v": 1
     },
     {
      "label": "细胞核",
      "v": 2
     },
     {
      "label": "线粒体",
      "v": 3
     }
    ]
   }
  },
  "bio-j08": {
   "k": {
    "label": "物质类型",
    "def": 0,
    "options": [
     {
      "label": "水、无机盐等",
      "v": 0
     },
     {
      "label": "CO₂、尿素等代谢废物",
      "v": 1
     },
     {
      "label": "蛋白质等大分子",
      "v": 2
     },
     {
      "label": "部分病菌、病毒",
      "v": 3
     }
    ]
   }
  },
  "bio-j09": {
   "k": {
    "label": "经典实验",
    "def": 0,
    "options": [
     {
      "label": "伞藻嫁接",
      "v": 0
     },
     {
      "label": "美西螈核移植",
      "v": 1
     },
     {
      "label": "克隆羊多莉",
      "v": 2
     }
    ]
   }
  },
  "bio-j11": {
   "k": {
    "label": "器官实例",
    "def": 0,
    "options": [
     {
      "label": "叶",
      "v": 0
     },
     {
      "label": "心脏",
      "v": 1
     },
     {
      "label": "花",
      "v": 2
     }
    ]
   }
  },
  "bio-j12": {
   "k": {
    "label": "系统",
    "def": 0,
    "options": [
     {
      "label": "消化系统",
      "v": 0
     },
     {
      "label": "循环系统",
      "v": 1
     },
     {
      "label": "呼吸系统",
      "v": 2
     },
     {
      "label": "泌尿系统",
      "v": 3
     },
     {
      "label": "神经系统",
      "v": 4
     }
    ]
   }
  },
  "bio-j14": {
   "k": {
    "label": "根尖区域",
    "def": 1,
    "options": [
     {
      "label": "根冠",
      "v": 0
     },
     {
      "label": "分生区",
      "v": 1
     },
     {
      "label": "伸长区",
      "v": 2
     },
     {
      "label": "成熟区",
      "v": 3
     }
    ]
   }
  },
  "bio-j25": {
   "k": {
    "label": "植物类群",
    "def": 0,
    "options": [
     {
      "label": "藻类植物",
      "v": 0
     },
     {
      "label": "苔藓植物",
      "v": 1
     },
     {
      "label": "蕨类植物",
      "v": 2
     }
    ]
   }
  },
  "bio-j30": {
   "k": {
    "label": "营养物质",
    "def": 0,
    "options": [
     {
      "label": "淀粉",
      "v": 0
     },
     {
      "label": "蛋白质",
      "v": 1
     },
     {
      "label": "脂肪",
      "v": 2
     }
    ]
   }
  },
  "bio-j36": {
   "k": {
    "label": "组成",
    "def": 0,
    "options": [
     {
      "label": "整体组成",
      "v": 0
     },
     {
      "label": "大脑",
      "v": 1
     },
     {
      "label": "小脑",
      "v": 2
     },
     {
      "label": "脑干 / 脊髓",
      "v": 3
     }
    ]
   }
  },
  "bio-j39": {
   "k": {
    "label": "视力状态",
    "def": 1,
    "options": [
     {
      "label": "正常眼",
      "v": 0
     },
     {
      "label": "近视眼",
      "v": 1
     },
     {
      "label": "远视眼",
      "v": 2
     }
    ]
   }
  },
  "bio-j41": {
   "k": {
    "label": "激素",
    "def": 0,
    "options": [
     {
      "label": "生长激素",
      "v": 0
     },
     {
      "label": "甲状腺激素",
      "v": 1
     },
     {
      "label": "胰岛素",
      "v": 2
     },
     {
      "label": "肾上腺素",
      "v": 3
     }
    ]
   }
  },
  "bio-j43": {
   "k": {
    "label": "免疫防线",
    "def": 2,
    "options": [
     {
      "label": "第一道防线",
      "v": 0
     },
     {
      "label": "第二道防线",
      "v": 1
     },
     {
      "label": "第三道防线",
      "v": 2
     }
    ]
   }
  },
  "bio-j44": {
   "k": {
    "label": "预防措施",
    "def": 1,
    "options": [
     {
      "label": "隔离治疗病人",
      "v": 0
     },
     {
      "label": "戴口罩、勤洗手、消毒",
      "v": 1
     },
     {
      "label": "接种疫苗、锻炼",
      "v": 2
     }
    ]
   }
  },
  "bio-j48": {
   "k": {
    "label": "类群",
    "def": 5,
    "options": [
     {
      "label": "腔肠动物",
      "v": 0
     },
     {
      "label": "扁形动物",
      "v": 1
     },
     {
      "label": "线形动物",
      "v": 2
     },
     {
      "label": "环节动物",
      "v": 3
     },
     {
      "label": "软体动物",
      "v": 4
     },
     {
      "label": "节肢动物",
      "v": 5
     }
    ]
   }
  },
  "bio-j49": {
   "k": {
    "label": "类群",
    "def": 4,
    "options": [
     {
      "label": "鱼类",
      "v": 0
     },
     {
      "label": "两栖类",
      "v": 1
     },
     {
      "label": "爬行类",
      "v": 2
     },
     {
      "label": "鸟类",
      "v": 3
     },
     {
      "label": "哺乳类",
      "v": 4
     }
    ]
   }
  },
  "bio-j53": {
   "k": {
    "label": "观察项目",
    "def": 0,
    "options": [
     {
      "label": "体表被毛 + 体温恒定",
      "v": 0
     },
     {
      "label": "胎生、哺乳",
      "v": 1
     },
     {
      "label": "牙齿分化",
      "v": 2
     },
     {
      "label": "膈 + 高度发达神经系统",
      "v": 3
     }
    ]
   }
  },
  "bio-j57": {
   "k": {
    "label": "发酵类型",
    "def": 0,
    "options": [
     {
      "label": "乳酸菌 · 无氧",
      "v": 0
     },
     {
      "label": "酵母菌 · 有氧",
      "v": 1
     },
     {
      "label": "酵母菌 · 无氧",
      "v": 2
     }
    ]
   }
  },
  "bio-j60": {
   "k": {
    "label": "繁殖方式",
    "def": 0,
    "options": [
     {
      "label": "扦插",
      "v": 0
     },
     {
      "label": "嫁接",
      "v": 1
     },
     {
      "label": "压条",
      "v": 2
     },
     {
      "label": "组织培养",
      "v": 3
     }
    ]
   }
  },
  "bio-j68": {
   "k": {
    "label": "亲本组合",
    "def": 2,
    "options": [
     {
      "label": "F1 全为高茎（Dd）",
      "v": 0
     },
     {
      "label": "F2 高茎 : 矮茎 ≈ 3 : 1",
      "v": 1
     },
     {
      "label": "Dd × dd（测交）",
      "v": 2
     }
    ]
   }
  },
  "bio-j70": {
   "k": {
    "label": "变异类型",
    "def": 0,
    "options": [
     {
      "label": "基因突变（可遗传）",
      "v": 0
     },
     {
      "label": "基因重组（可遗传）",
      "v": 1
     },
     {
      "label": "环境引起（不可遗传）",
      "v": 2
     }
    ]
   }
  },
  "bio-j75": {
   "k": {
    "label": "保护层次/措施",
    "def": 0,
    "options": [
     {
      "label": "基因（遗传）多样性",
      "v": 0
     },
     {
      "label": "物种多样性",
      "v": 1
     },
     {
      "label": "生态系统多样性",
      "v": 2
     },
     {
      "label": "就地保护（最有效）",
      "v": 3
     },
     {
      "label": "迁地保护（补充）",
      "v": 4
     }
    ]
   }
  },
  "bio-s03": {
   "k": {
    "label": "核质交换方向",
    "def": 1,
    "options": [
     {
      "label": "结构总览",
      "v": 0
     },
     {
      "label": "mRNA 出核",
      "v": 1
     },
     {
      "label": "蛋白质入核",
      "v": 2
     }
    ]
   }
  },
  "bio-s25": {
   "k": {
    "label": "物质类别",
    "def": 0,
    "options": [
     {
      "label": "单糖",
      "v": 0
     },
     {
      "label": "二糖",
      "v": 1
     },
     {
      "label": "多糖",
      "v": 2
     },
     {
      "label": "脂肪",
      "v": 3
     },
     {
      "label": "磷脂",
      "v": 4
     },
     {
      "label": "固醇",
      "v": 5
     }
    ]
   }
  },
  "bio-s26": {
   "k": {
    "label": "杂交组合",
    "def": 1,
    "options": [
     {
      "label": "子一代全为显性（Dd）",
      "v": 0
     },
     {
      "label": "子二代显性 : 隐性 ≈ 3 : 1",
      "v": 1
     },
     {
      "label": "Dd × dd（测交）",
      "v": 2
     }
    ]
   }
  },
  "bio-s27": {
   "k": {
    "label": "F₂ 表现型",
    "def": 0,
    "options": [
     {
      "label": "黄色圆粒",
      "v": 0
     },
     {
      "label": "黄色皱粒",
      "v": 1
     },
     {
      "label": "绿色圆粒",
      "v": 2
     },
     {
      "label": "绿色皱粒",
      "v": 3
     }
    ]
   }
  },
  "bio-s31": {
   "k": {
    "label": "母亲基因型",
    "def": 1,
    "options": [
     {
      "label": "XᴮXᴮ",
      "v": 0
     },
     {
      "label": "XᴮXᵇ",
      "v": 1
     },
     {
      "label": "XᵇXᵇ",
      "v": 2
     }
    ]
   }
  },
  "bio-s36": {
   "k": {
    "label": "遗传信息流",
    "def": 2,
    "options": [
     {
      "label": "DNA 复制",
      "v": 0
     },
     {
      "label": "转录",
      "v": 1
     },
     {
      "label": "翻译",
      "v": 2
     },
     {
      "label": "RNA 复制",
      "v": 3
     },
     {
      "label": "逆转录",
      "v": 4
     }
    ]
   }
  },
  "bio-s37": {
   "k": {
    "label": "突变类型",
    "def": 2,
    "options": [
     {
      "label": "碱基替换",
      "v": 0
     },
     {
      "label": "碱基增添",
      "v": 1
     },
     {
      "label": "碱基缺失",
      "v": 2
     }
    ]
   }
  },
  "bio-s38": {
   "k": {
    "label": "重组方式",
    "def": 0,
    "options": [
     {
      "label": "交叉互换",
      "v": 0
     },
     {
      "label": "自由组合",
      "v": 1
     },
     {
      "label": "基因工程重组",
      "v": 2
     }
    ]
   }
  },
  "bio-s39": {
   "k": {
    "label": "变异类型",
    "def": 0,
    "options": [
     {
      "label": "缺失",
      "v": 0
     },
     {
      "label": "重复",
      "v": 1
     },
     {
      "label": "倒位",
      "v": 2
     },
     {
      "label": "易位",
      "v": 3
     }
    ]
   }
  },
  "bio-s40": {
   "k": {
    "label": "数目变异类型",
    "def": 0,
    "options": [
     {
      "label": "21 三体综合征",
      "v": 0
     },
     {
      "label": "单体（2n−1）",
      "v": 1
     },
     {
      "label": "多倍体",
      "v": 2
     },
     {
      "label": "单倍体",
      "v": 3
     }
    ]
   }
  },
  "bio-s41": {
   "k": {
    "label": "遗传病类别",
    "def": 0,
    "options": [
     {
      "label": "单基因遗传病",
      "v": 0
     },
     {
      "label": "多基因遗传病",
      "v": 1
     },
     {
      "label": "染色体异常遗传病",
      "v": 2
     }
    ]
   }
  },
  "bio-s43": {
   "k": {
    "label": "检测对象",
    "def": 0,
    "options": [
     {
      "label": "还原糖（斐林试剂）",
      "v": 0
     },
     {
      "label": "脂肪（苏丹Ⅲ）",
      "v": 1
     },
     {
      "label": "蛋白质（双缩脲）",
      "v": 2
     }
    ]
   }
  },
  "bio-s46": {
   "k": {
    "label": "膜联系路径",
    "def": 0,
    "options": [
     {
      "label": "核膜 ↔ 内质网",
      "v": 0
     },
     {
      "label": "内质网 → 高尔基体",
      "v": 1
     },
     {
      "label": "高尔基体 → 细胞膜",
      "v": 2
     }
    ]
   }
  },
  "bio-s47": {
   "k": {
    "label": "色素带（自上而下）",
    "def": 2,
    "options": [
     {
      "label": "胡萝卜素",
      "v": 0
     },
     {
      "label": "叶黄素",
      "v": 1
     },
     {
      "label": "叶绿素 a",
      "v": 2
     },
     {
      "label": "叶绿素 b",
      "v": 3
     }
    ]
   }
  },
  "bio-s50": {
   "k": {
    "label": "应用场景",
    "def": 0,
    "options": [
     {
      "label": "粮食储存",
      "v": 0
     },
     {
      "label": "果蔬保鲜",
      "v": 1
     },
     {
      "label": "农田松土",
      "v": 2
     },
     {
      "label": "酿酒 / 制醋",
      "v": 3
     },
     {
      "label": "慢跑与剧烈运动",
      "v": 4
     }
    ]
   }
  },
  "bio-s61": {
   "k": {
    "label": "协同进化实例",
    "def": 0,
    "options": [
     {
      "label": "捕食者与被捕食者",
      "v": 0
     },
     {
      "label": "互利共生",
      "v": 1
     },
     {
      "label": "生物与无机环境",
      "v": 2
     }
    ]
   }
  },
  "bio-s64": {
   "k": {
    "label": "观察交换路径",
    "def": 0,
    "options": [
     {
      "label": "内环境三种成分",
      "v": 0
     },
     {
      "label": "血浆 ⇄ 组织液",
      "v": 1
     },
     {
      "label": "淋巴循环路径",
      "v": 2
     },
     {
      "label": "细胞与内环境交换",
      "v": 3
     }
    ]
   }
  },
  "bio-s68": {
   "k": {
    "label": "神经中枢",
    "def": 0,
    "options": [
     {
      "label": "大脑皮层",
      "v": 0
     },
     {
      "label": "小脑",
      "v": 1
     },
     {
      "label": "脑干",
      "v": 2
     },
     {
      "label": "脊髓",
      "v": 3
     }
    ]
   }
  },
  "bio-s74": {
   "k": {
    "label": "防线",
    "def": 2,
    "options": [
     {
      "label": "第一道防线",
      "v": 0
     },
     {
      "label": "第二道防线",
      "v": 1
     },
     {
      "label": "第三道防线",
      "v": 2
     }
    ]
   }
  },
  "bio-s77": {
   "k": {
    "label": "免疫失调类型",
    "def": 0,
    "options": [
     {
      "label": "过敏反应",
      "v": 0
     },
     {
      "label": "自身免疫病",
      "v": 1
     },
     {
      "label": "免疫缺陷病",
      "v": 2
     }
    ]
   }
  },
  "bio-s79": {
   "k": {
    "label": "胚芽鞘实验处理",
    "def": 0,
    "options": [
     {
      "label": "完整尖端（单侧光）",
      "v": 0
     },
     {
      "label": "锡箔罩住尖端",
      "v": 1
     },
     {
      "label": "切除尖端",
      "v": 2
     },
     {
      "label": "插入云母片",
      "v": 3
     }
    ]
   }
  },
  "bio-s81": {
   "k": {
    "label": "植物激素",
    "def": 0,
    "options": [
     {
      "label": "赤霉素（GA）",
      "v": 0
     },
     {
      "label": "细胞分裂素（CTK）",
      "v": 1
     },
     {
      "label": "脱落酸（ABA）",
      "v": 2
     },
     {
      "label": "乙烯",
      "v": 3
     }
    ]
   }
  },
  "bio-s86": {
   "k": {
    "label": "种间关系",
    "def": 0,
    "options": [
     {
      "label": "互利共生",
      "v": 0
     },
     {
      "label": "原始合作",
      "v": 1
     },
     {
      "label": "捕食",
      "v": 2
     },
     {
      "label": "寄生",
      "v": 3
     },
     {
      "label": "种间竞争",
      "v": 4
     }
    ]
   }
  },
  "bio-s89": {
   "k": {
    "label": "组成成分",
    "def": 0,
    "options": [
     {
      "label": "非生物的物质和能量",
      "v": 0
     },
     {
      "label": "生产者（自养生物）",
      "v": 1
     },
     {
      "label": "消费者（异养）",
      "v": 2
     },
     {
      "label": "分解者（异养）",
      "v": 3
     }
    ]
   }
  },
  "bio-s90": {
   "k": {
    "label": "营养级",
    "def": 3,
    "options": [
     {
      "label": "第一营养级（生产者）",
      "v": 1
     },
     {
      "label": "第二营养级（初级消费者）",
      "v": 2
     },
     {
      "label": "第三营养级（次级消费者）",
      "v": 3
     },
     {
      "label": "第四营养级（三级消费者）",
      "v": 4
     }
    ]
   }
  },
  "bio-s94": {
   "k": {
    "label": "氮转化环节",
    "def": 0,
    "options": [
     {
      "label": "生物固氮",
      "v": 0
     },
     {
      "label": "硝化作用",
      "v": 1
     },
     {
      "label": "氨化作用",
      "v": 2
     },
     {
      "label": "反硝化作用",
      "v": 3
     }
    ]
   }
  },
  "bio-s95": {
   "k": {
    "label": "信息类型",
    "def": 0,
    "options": [
     {
      "label": "物理信息",
      "v": 0
     },
     {
      "label": "化学信息",
      "v": 1
     },
     {
      "label": "行为信息",
      "v": 2
     }
    ]
   }
  },
  "bio-s98": {
   "k": {
    "label": "价值或措施",
    "def": 1,
    "options": [
     {
      "label": "直接价值",
      "v": 0
     },
     {
      "label": "间接价值（生态功能）",
      "v": 1
     },
     {
      "label": "潜在价值",
      "v": 2
     },
     {
      "label": "保护措施",
      "v": 3
     }
    ]
   }
  },
  "bio-s100": {
   "k": {
    "label": "环境问题",
    "def": 0,
    "options": [
     {
      "label": "全球气候变化（变暖）",
      "v": 0
     },
     {
      "label": "酸雨",
      "v": 1
     },
     {
      "label": "臭氧层破坏",
      "v": 2
     },
     {
      "label": "土地荒漠化",
      "v": 3
     },
     {
      "label": "海洋污染",
      "v": 4
     }
    ]
   }
  },
  "bio-s101": {
   "k": {
    "label": "发酵食品",
    "def": 0,
    "options": [
     {
      "label": "果酒",
      "v": 0
     },
     {
      "label": "果醋",
      "v": 1
     },
     {
      "label": "腐乳",
      "v": 2
     },
     {
      "label": "泡菜",
      "v": 3
     }
    ]
   }
  },
  "bio-s102": {
   "k": {
    "label": "操作对象",
    "def": 0,
    "options": [
     {
      "label": "培养基",
      "v": 0
     },
     {
      "label": "接种环/涂布器",
      "v": 1
     },
     {
      "label": "玻璃器皿（吸管/培养皿）",
      "v": 2
     },
     {
      "label": "双手 / 超净台面",
      "v": 3
     }
    ]
   }
  },
  "bio-s105": {
   "k": {
    "label": "培养基与对象",
    "def": 0,
    "options": [
     {
      "label": "尿素唯一氮源（选细菌）",
      "v": 0
     },
     {
      "label": "纤维素唯一碳源",
      "v": 1
     },
     {
      "label": "刚果红染色鉴别",
      "v": 2
     },
     {
      "label": "伊红美蓝鉴别大肠杆菌",
      "v": 3
     }
    ]
   }
  },
  "bio-s113": {
   "k": {
    "label": "工具",
    "def": 0,
    "options": [
     {
      "label": "限制性内切核酸酶",
      "v": 0
     },
     {
      "label": "DNA 连接酶",
      "v": 1
     },
     {
      "label": "载体",
      "v": 2
     }
    ]
   }
  },
  "bio-s115": {
   "k": {
    "label": "主题",
    "def": 0,
    "options": [
     {
      "label": "蛋白质工程：反向设计路线",
      "v": 0
     },
     {
      "label": "转基因生物安全：理性评价",
      "v": 1
     }
    ]
   }
  },
  "phy-j12": {
   "med": {
    "label": "介质",
    "def": 0,
    "options": [
     {
      "label": "气体（空气）",
      "v": 0
     },
     {
      "label": "液体（水）",
      "v": 1
     },
     {
      "label": "固体（钢铁）",
      "v": 2
     }
    ]
   }
  },
  "phy-j20": {
   "chg": {
    "label": "物态变化",
    "def": 0,
    "options": [
     {
      "label": "熔化",
      "v": 0
     },
     {
      "label": "凝固",
      "v": 1
     },
     {
      "label": "汽化",
      "v": 2
     },
     {
      "label": "液化",
      "v": 3
     },
     {
      "label": "升华",
      "v": 4
     },
     {
      "label": "凝华",
      "v": 5
     }
    ]
   }
  },
  "jc-metal-acid": {
   "metal": {
    "label": "金属",
    "def": 2,
    "options": [
     {
      "label": "Mg",
      "v": 0
     },
     {
      "label": "Al",
      "v": 1
     },
     {
      "label": "Zn",
      "v": 2
     },
     {
      "label": "Fe",
      "v": 3
     }
    ]
   }
  },
  "chem-j-valence": {
   "pair": {
    "label": "元素组合",
    "def": 0,
    "options": [
     {
      "label": "NaCl",
      "v": 0
     },
     {
      "label": "MgO",
      "v": 1
     },
     {
      "label": "Al₂O₃",
      "v": 2
     },
     {
      "label": "Ca(OH)₂",
      "v": 3
     }
    ]
   }
  },
  "chem-s2-hbond": {
   "mol": {
    "label": "氢化物",
    "def": 0,
    "options": [
     {
      "label": "H₂O",
      "v": 0
     },
     {
      "label": "H₂S",
      "v": 1
     },
     {
      "label": "HF",
      "v": 2
     },
     {
      "label": "HCl",
      "v": 3
     }
    ]
   }
  },
  "chem-s2-crystal-ion": {
   "ion": {
    "label": "统计离子",
    "def": 0,
    "options": [
     {
      "label": "Na⁺",
      "v": 0
     },
     {
      "label": "Cl⁻",
      "v": 1
     }
    ]
   }
  },
  "chem-s2-unitcell": {
   "type": {
    "label": "堆积方式",
    "def": 2,
    "options": [
     {
      "label": "简单立方",
      "v": 0
     },
     {
      "label": "体心立方",
      "v": 1
     },
     {
      "label": "面心立方",
      "v": 2
     }
    ]
   }
  },
  "geo-j18": {
   "line": {
    "label": "洲际分界线",
    "def": 0,
    "options": [
     {
      "label": "亚欧分界",
      "v": 0
     },
     {
      "label": "亚非分界",
      "v": 1
     },
     {
      "label": "南北美洲分界",
      "v": 2
     },
     {
      "label": "亚北美洲分界",
      "v": 3
     },
     {
      "label": "南美洲与南极洲分界",
      "v": 4
     }
    ]
   }
  },
  "geo-j28": {
   "cause": {
    "label": "等温线弯曲成因",
    "def": 0,
    "options": [
     {
      "label": "暖流经过",
      "v": 0
     },
     {
      "label": "寒流经过",
      "v": 1
     },
     {
      "label": "夏季陆地",
      "v": 2
     },
     {
      "label": "冬季陆地",
      "v": 3
     }
    ]
   }
  },
  "geo-j34": {
   "r": {
    "label": "人种",
    "def": 0,
    "options": [
     {
      "label": "白色人种",
      "v": 0
     },
     {
      "label": "黄色人种",
      "v": 1
     },
     {
      "label": "黑色人种",
      "v": 2
     }
    ]
   }
  },
  "geo-j35": {
   "idx": {
    "label": "语言",
    "def": 0,
    "options": [
     {
      "label": "汉语",
      "v": 0
     },
     {
      "label": "英语",
      "v": 1
     },
     {
      "label": "阿拉伯语",
      "v": 2
     }
    ]
   }
  },
  "geo-j44": {
   "line": {
    "label": "调水线路",
    "def": 1,
    "options": [
     {
      "label": "东线",
      "v": 0
     },
     {
      "label": "中线",
      "v": 1
     },
     {
      "label": "西线",
      "v": 2
     }
    ]
   }
  },
  "geo-j45": {
   "z": {
    "label": "温度带",
    "def": 1,
    "options": [
     {
      "label": "热带",
      "v": 0
     },
     {
      "label": "亚热带",
      "v": 1
     },
     {
      "label": "暖温带",
      "v": 2
     },
     {
      "label": "中温带",
      "v": 3
     },
     {
      "label": "寒温带",
      "v": 4
     },
     {
      "label": "青藏高原区",
      "v": 5
     }
    ]
   }
  },
  "geo-j54": {
   "layer": {
    "label": "区位图层",
    "def": 0,
    "options": [
     {
      "label": "江海交汇",
      "v": 0
     },
     {
      "label": "地形与水网",
      "v": 1
     },
     {
      "label": "交通干线",
      "v": 2
     },
     {
      "label": "城市与市场",
      "v": 3
     }
    ]
   }
  },
  "geo-s37": {
   "sea": {
    "label": "海区环流",
    "def": 0,
    "options": [
     {
      "label": "北半球中低纬",
      "v": 0
     },
     {
      "label": "南半球中低纬",
      "v": 1
     },
     {
      "label": "北半球中高纬",
      "v": 2
     },
     {
      "label": "北印度洋季风洋流",
      "v": 3
     }
    ]
   }
  },
  "geo-s44": {
   "mode": {
    "label": "海气状态",
    "def": 1,
    "options": [
     {
      "label": "正常",
      "v": 0
     },
     {
      "label": "厄尔尼诺",
      "v": 1
     },
     {
      "label": "拉尼娜",
      "v": 2
     }
    ]
   }
  },
  "jc-balance-eq": {
   "rxn": {
    "label": "反应",
    "def": 0,
    "options": [
     {
      "label": "氢气燃烧",
      "v": 0
     },
     {
      "label": "铁燃烧",
      "v": 1
     },
     {
      "label": "红磷燃烧",
      "v": 2
     }
    ]
   }
  },
  "jc-valence": {
   "pos": {
    "label": "正价元素化合价",
    "def": 1,
    "options": [
     {
      "label": "+1 价",
      "v": 1
     },
     {
      "label": "+2 价",
      "v": 2
     },
     {
      "label": "+3 价",
      "v": 3
     },
     {
      "label": "+4 价",
      "v": 4
     }
    ]
   },
   "neg": {
    "label": "负价元素绝对值",
    "def": 2,
    "options": [
     {
      "label": "−1 价",
      "v": 1
     },
     {
      "label": "−2 价",
      "v": 2
     },
     {
      "label": "−3 价",
      "v": 3
     },
     {
      "label": "−4 价",
      "v": 4
     }
    ]
   }
  },
  "phy-s131": {
   "mode": {
    "label": "电流表接法",
    "def": 0,
    "options": [
     {
      "label": "内接法",
      "v": 0
     },
     {
      "label": "外接法",
      "v": 1
     }
    ]
   }
  },
  "phy-s222": {
   "dir": {
    "label": "波传播方向",
    "def": 0,
    "options": [
     {
      "label": "向右传播",
      "v": 0
     },
     {
      "label": "向左传播",
      "v": 1
     }
    ]
   }
  },
  "chem-h1-na-oxide": {
   "heat": {
    "label": "反应条件",
    "def": 0,
    "options": [
     {
      "label": "常温",
      "v": 0
     },
     {
      "label": "点燃",
      "v": 1
     }
    ]
   }
  },
  "chem-h1-cl2-bleach": {
   "wet": {
    "label": "有色布条状态",
    "def": 0,
    "options": [
     {
      "label": "干燥",
      "v": 0
     },
     {
      "label": "湿润",
      "v": 1
     }
    ]
   }
  },
  "chem-h1-h2so4-cu": {
   "conc": {
    "label": "硫酸浓度",
    "def": 1,
    "options": [
     {
      "label": "稀硫酸",
      "v": 0
     },
     {
      "label": "浓硫酸（加热）",
      "v": 1
     }
    ]
   }
  },
  "chem-h2-ballstick": {
   "iso": {
    "label": "丁烷异构体",
    "def": 0,
    "options": [
     {
      "label": "正丁烷",
      "v": 0
     },
     {
      "label": "异丁烷（2-甲基丙烷）",
      "v": 1
     }
    ]
   }
  },
  "chem-h2-periodic": {
   "dir": {
    "label": "比较方向",
    "def": 0,
    "options": [
     {
      "label": "同周期左→右",
      "v": 0
     },
     {
      "label": "同主族上→下",
      "v": 1
     }
    ]
   }
  },
  "chem-s2-isoelectronic": {
   "grp": {
    "label": "等电子体组",
    "def": 0,
    "options": [
     {
      "label": "N₂ / CO（10 电子）",
      "v": 0
     },
     {
      "label": "CO₂ / N₂O / N₃⁻（16 电子）",
      "v": 1
     },
     {
      "label": "SO₂ / O₃（18 电子）",
      "v": 2
     }
    ]
   }
  },
  "chem-s2-pauli-hund": {
   "wrong": {
    "label": "轨道排布",
    "def": 0,
    "options": [
     {
      "label": "遵循洪特规则",
      "v": 0
     },
     {
      "label": "违背洪特规则",
      "v": 1
     }
    ]
   }
  },
  "chem-s3-alkane-name": {
   "dir": {
    "label": "编号方向",
    "def": 0,
    "options": [
     {
      "label": "从左端（2,3 位）",
      "v": 0
     },
     {
      "label": "从右端（3,4 位，错误）",
      "v": 1
     }
    ]
   }
  },
  "chem-s3-alkene-add": {
   "reagent": {
    "label": "加成试剂",
    "def": 0,
    "options": [
     {
      "label": "溴水 Br₂",
      "v": 0
     },
     {
      "label": "水 H₂O",
      "v": 1
     },
     {
      "label": "氢气 H₂",
      "v": 2
     }
    ]
   }
  },
  "chem-s3-alkyne": {
   "reagent": {
    "label": "加成试剂与程度",
    "def": 1,
    "options": [
     {
      "label": "H₂（加 1 分子成烯）",
      "v": 0
     },
     {
      "label": "HCl（加 1 分子）",
      "v": 1
     },
     {
      "label": "足量 H₂（加成成烷）",
      "v": 2
     }
    ]
   }
  },
  "chem-s3-benzene": {
   "sub": {
    "label": "二氯取代位置",
    "def": 1,
    "options": [
     {
      "label": "苯（未取代）",
      "v": 0
     },
     {
      "label": "邻位（邻二氯苯）",
      "v": 1
     },
     {
      "label": "间位（间二氯苯）",
      "v": 2
     },
     {
      "label": "对位（对二氯苯）",
      "v": 3
     }
    ]
   },
   "rep": {
    "label": "苯环结构表示",
    "def": 1,
    "options": [
     {
      "label": "凯库勒式",
      "v": 0
     },
     {
      "label": "离域大 π 键",
      "v": 1
     }
    ]
   }
  },
  "chem-s3-phenol": {
   "test": {
    "label": "苯酚性质实验",
    "def": 0,
    "options": [
     {
      "label": "与 NaOH 反应",
      "v": 0
     },
     {
      "label": "苯酚钠通 CO₂",
      "v": 1
     },
     {
      "label": "与 FeCl₃ 显色",
      "v": 2
     },
     {
      "label": "浓溴水取代",
      "v": 3
     }
    ]
   }
  },
  "chem-s3-esterification": {
   "mark": {
    "label": "¹⁸O 标记位置",
    "def": 0,
    "options": [
     {
      "label": "标记乙酸（进入水）",
      "v": 0
     },
     {
      "label": "标记乙醇（进入酯）",
      "v": 1
     }
    ]
   }
  },
  "chem-s3-ester-hydrolysis": {
   "cond": {
    "label": "水解条件",
    "def": 0,
    "options": [
     {
      "label": "酸性水解（可逆）",
      "v": 0
     },
     {
      "label": "碱性皂化（不可逆）",
      "v": 1
     }
    ]
   }
  },
  "chem-s3-addpoly": {
   "mono": {
    "label": "加聚产物",
    "def": 0,
    "options": [
     {
      "label": "聚乙烯 PE",
      "v": 0
     },
     {
      "label": "聚氯乙烯 PVC",
      "v": 1
     },
     {
      "label": "聚丙烯 PP",
      "v": 2
     }
    ]
   }
  },
  "chem-s3-carbohydrate": {
   "sugar": {
    "label": "糖类",
    "def": 0,
    "options": [
     {
      "label": "葡萄糖",
      "v": 0
     },
     {
      "label": "蔗糖",
      "v": 1
     },
     {
      "label": "淀粉",
      "v": 2
     }
    ]
   }
  },
  "bio-j69": {
   "s": {
    "label": "参与受精的精子",
    "def": 0,
    "options": [
     {
      "label": "含 X 染色体的精子",
      "v": 0
     },
     {
      "label": "含 Y 染色体的精子",
      "v": 1
     }
    ]
   }
  },
  "bio-s23": {
   "s": {
    "label": "结构层次",
    "def": 3,
    "options": [
     {
      "label": "氨基酸",
      "v": 0
     },
     {
      "label": "脱水缩合（肽键）",
      "v": 1
     },
     {
      "label": "多肽链",
      "v": 2
     },
     {
      "label": "蛋白质空间结构",
      "v": 3
     }
    ]
   }
  },
  "m99-set-venn": {
   "show": {
    "label": "高亮区域",
    "def": 0,
    "options": [
     {
      "label": "A∩B（交集）",
      "v": 0
     },
     {
      "label": "A∪B（并集）",
      "v": 1
     },
     {
      "label": "(A∪B)ᶜ（补集）",
      "v": 2
     }
    ]
   }
  },
  "m99-prob-classic": {
   "k": {
    "label": "第一阶段高亮分支",
    "def": 1,
    "options": [
     {
      "label": "第 1 分支",
      "v": 1
     },
     {
      "label": "第 2 分支",
      "v": 2
     },
     {
      "label": "第 3 分支",
      "v": 3
     },
     {
      "label": "第 4 分支",
      "v": 4
     },
     {
      "label": "第 5 分支",
      "v": 5
     },
     {
      "label": "第 6 分支",
      "v": 6
     }
    ]
   }
  },
  "phy-j57": {
   "shape": {
    "label": "支管形状",
    "def": 0,
    "options": [
     {
      "label": "等粗直管",
      "v": 0
     },
     {
      "label": "左细右粗",
      "v": 1
     },
     {
      "label": "左粗右细",
      "v": 2
     }
    ]
   }
  },
  "phy-j61": {
   "shape": {
    "label": "容器形状",
    "def": 0,
    "options": [
     {
      "label": "柱形（直壁）",
      "v": 0
     },
     {
      "label": "上窄下宽",
      "v": 1
     },
     {
      "label": "上宽下窄",
      "v": 2
     }
    ]
   }
  },
  "geo-s28": {
   "low": {
    "label": "气压系统",
    "def": 0,
    "options": [
     {
      "label": "低压（气旋）",
      "v": 0
     },
     {
      "label": "高压（反气旋）",
      "v": 1
     }
    ]
   }
  },
  "bio-j65": {
   "s": {
    "label": "繁殖行为",
    "def": 0,
    "options": [
     {
      "label": "求偶",
      "v": 0
     },
     {
      "label": "交配",
      "v": 1
     },
     {
      "label": "筑巢",
      "v": 2
     },
     {
      "label": "产卵",
      "v": 3
     },
     {
      "label": "孵卵",
      "v": 4
     },
     {
      "label": "育雏",
      "v": 5
     }
    ]
   }
  },
  "bio-s55": {
   "s": {
    "label": "因果链环节",
    "def": 0,
    "options": [
     {
      "label": "基因突变（DNA）",
      "v": 0
     },
     {
      "label": "mRNA 密码子改变",
      "v": 1
     },
     {
      "label": "氨基酸替换",
      "v": 2
     },
     {
      "label": "镰刀型红细胞",
      "v": 3
     }
    ]
   }
  },
  "phy-osted": {
   "dir": {
    "label": "电流方向",
    "def": 0,
    "options": [
     {
      "label": "从左向右",
      "v": 0
     },
     {
      "label": "从右向左",
      "v": 1
     }
    ]
   },
   "wind": {
    "label": "螺线管绕向",
    "def": 0,
    "options": [
     {
      "label": "正绕",
      "v": 0
     },
     {
      "label": "反绕",
      "v": 1
     }
    ]
   }
  },
  "phy-magnet": {
   "poles": {
    "label": "相对的两磁极",
    "def": 0,
    "options": [
     {
      "label": "同名磁极（相斥）",
      "v": 0
     },
     {
      "label": "异名磁极（相吸）",
      "v": 1
     }
    ]
   }
  },
  "phy-motor": {
   "mode": {
    "label": "工作模式",
    "def": 0,
    "options": [
     {
      "label": "电动机（电→机）",
      "v": 0
     },
     {
      "label": "发电机（机→电）",
      "v": 1
     }
    ]
   }
  },
  "math-combinatorics": {
   "show": {
    "label": "二项式展开式",
    "def": 0,
    "options": [
     {
      "label": "收起展开式",
      "v": 0
     },
     {
      "label": "展开二项式",
      "v": 1
     }
    ]
   }
  },
  "m99-analytic-parallel": {
   "v1": {
    "label": "直线 l₁ 是否竖直",
    "def": 0,
    "options": [
     {
      "label": "否（有斜率）",
      "v": 0
     },
     {
      "label": "是（斜率不存在）",
      "v": 1
     }
    ]
   },
   "v2": {
    "label": "直线 l₂ 是否竖直",
    "def": 0,
    "options": [
     {
      "label": "否（有斜率）",
      "v": 0
     },
     {
      "label": "是（斜率不存在）",
      "v": 1
     }
    ]
   }
  },
  "phy-j66": {
   "mode": {
    "label": "物体浮沉状态",
    "def": 0,
    "options": [
     {
      "label": "漂浮（部分露出）",
      "v": 0
     },
     {
      "label": "悬浮（全部浸没）",
      "v": 1
     }
    ]
   }
  },
  "phy-s24": {
   "typ": {
    "label": "绳结类型",
    "def": 0,
    "options": [
     {
      "label": "活结（两侧等力）",
      "v": 0
     },
     {
      "label": "死结（两侧不等力）",
      "v": 1
     }
    ]
   }
  },
  "phy-s25": {
   "typ": {
    "label": "杆的类型",
    "def": 0,
    "options": [
     {
      "label": "固定杆（弹力看平衡）",
      "v": 0
     },
     {
      "label": "铰接动杆（弹力沿杆）",
      "v": 1
     }
    ]
   }
  },
  "phy-s42": {
   "cut": {
    "label": "瞬间剪断对象",
    "def": 0,
    "options": [
     {
      "label": "剪断细绳",
      "v": 0
     },
     {
      "label": "剪断弹簧",
      "v": 1
     }
    ]
   }
  },
  "phy-s52": {
   "src": {
    "label": "向心力来源",
    "def": 0,
    "options": [
     {
      "label": "绳的拉力",
      "v": 0
     },
     {
      "label": "静摩擦力",
      "v": 1
     }
    ]
   }
  },
  "phy-s59": {
   "mode": {
    "label": "桥面类型",
    "def": 0,
    "options": [
     {
      "label": "凸桥顶部（失重）",
      "v": 0
     },
     {
      "label": "凹桥底部（超重）",
      "v": 1
     }
    ]
   }
  },
  "phy-s60": {
   "model": {
    "label": "最高点击模型",
    "def": 0,
    "options": [
     {
      "label": "轻绳 / 内侧轨道",
      "v": 0
     },
     {
      "label": "轻杆 / 管道",
      "v": 1
     }
    ]
   }
  },
  "phy-s201": {
   "pole": {
    "label": "磁铁近端磁极",
    "def": 0,
    "options": [
     {
      "label": "N 极靠近线圈",
      "v": 0
     },
     {
      "label": "S 极靠近线圈",
      "v": 1
     }
    ]
   },
   "motion": {
    "label": "磁铁运动方向",
    "def": 0,
    "options": [
     {
      "label": "靠近线圈（增磁通）",
      "v": 0
     },
     {
      "label": "远离线圈（减磁通）",
      "v": 1
     }
    ]
   }
  },
  "phy-s130": {
   "mode": {
    "label": "电表改装类型",
    "def": 0,
    "options": [
     {
      "label": "改装电流表（并联）",
      "v": 0
     },
     {
      "label": "改装电压表（串联）",
      "v": 1
     }
    ]
   }
  },
  "chem-j-o2-prep": {
   "method": {
    "label": "发生装置类型",
    "def": 0,
    "options": [
     {
      "label": "固固加热型",
      "v": 0
     },
     {
      "label": "固液常温型",
      "v": 1
     }
    ]
   }
  },
  "chem-j-co2-prep": {
   "acid": {
    "label": "加入的酸",
    "def": 0,
    "options": [
     {
      "label": "稀盐酸（可持续反应）",
      "v": 0
     },
     {
      "label": "稀硫酸（很快停止）",
      "v": 1
     }
    ]
   }
  },
  "chem-j-indicator": {
   "ind": {
    "label": "滴加的指示剂",
    "def": 0,
    "options": [
     {
      "label": "石蕊",
      "v": 0
     },
     {
      "label": "酚酞",
      "v": 1
     }
    ]
   }
  },
  "chem-h1-na2o2": {
   "mode": {
    "label": "与 Na₂O₂ 反应的物质",
    "def": 0,
    "options": [
     {
      "label": "H₂O（水）",
      "v": 0
     },
     {
      "label": "CO₂（二氧化碳）",
      "v": 1
     }
    ]
   }
  },
  "chem-s3-halide": {
   "cond": {
    "label": "卤代烃反应条件",
    "def": 0,
    "options": [
     {
      "label": "NaOH 水溶液、加热（水解）",
      "v": 0
     },
     {
      "label": "NaOH 醇溶液、加热（消去）",
      "v": 1
     }
    ]
   }
  }
 },
 "stage": {
  "chem-h1-n-cycle": {
   "step": {
    "min": 0,
    "max": 3,
    "label": "反应步骤",
    "names": [
     "合成氨",
     "氨催化氧化",
     "NO 氧化",
     "NO₂ 吸收"
    ]
   }
  },
  "chem-s3-alcohol-ox": {
   "stage": {
    "min": 0,
    "max": 2,
    "label": "氧化阶段",
    "names": [
     "乙醇",
     "乙醛",
     "乙酸"
    ]
   }
  },
  "chem-s3-route": {
   "step": {
    "min": 0,
    "max": 3,
    "label": "合成步骤",
    "names": [
     "H₂O / H⁺，加热加压",
     "O₂ / Cu(Ag)，加热",
     "O₂ / 催化剂，加热",
     "+ C₂H₅OH，浓 H₂SO₄，Δ"
    ]
   }
  },
  "geo-j49": {
   "stage": {
    "min": 0,
    "max": 3,
    "label": "农事阶段",
    "names": [
     "育秧",
     "插秧",
     "生长期",
     "收割"
    ]
   }
  },
  "geo-s51": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "发展阶段",
    "names": [
     "原始型",
     "传统型",
     "过渡型",
     "现代型"
    ]
   }
  },
  "geo-s64": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "转移阶段",
    "names": [
     "日本",
     "亚洲四小龙",
     "中国东部沿海",
     "中西部/东南亚"
    ]
   }
  },
  "geo-s77": {
   "s": {
    "min": 0,
    "max": 4,
    "label": "发展阶段",
    "names": [
     "初期",
     "工业化前期",
     "工业化中期",
     "后工业化",
     "发达阶段"
    ]
   }
  },
  "bio-j01": {
   "step": {
    "min": 0,
    "max": 4,
    "label": "操作步骤",
    "names": [
     "取镜安放",
     "对光",
     "放片",
     "调焦",
     "观察"
    ]
   }
  },
  "bio-j04": {
   "t": {
    "min": 0,
    "max": 3,
    "label": "分裂阶段",
    "names": [
     "分裂前",
     "染色体复制",
     "均分两极",
     "形成两个细胞"
    ]
   }
  },
  "bio-j13": {
   "t": {
    "min": 0,
    "max": 3,
    "label": "萌发阶段",
    "names": [
     "吸水膨胀",
     "胚根突破",
     "胚轴伸长",
     "幼苗出土"
    ]
   }
  },
  "bio-j17": {
   "t": {
    "min": 0,
    "max": 3,
    "label": "发育阶段",
    "names": [
     "花粉落柱头",
     "花粉管伸长",
     "受精",
     "果实种子形成"
    ]
   }
  },
  "bio-j27": {
   "t": {
    "min": 0,
    "max": 5,
    "label": "生活阶段",
    "names": [
     "种子",
     "萌发",
     "幼苗",
     "开花",
     "传粉受精",
     "结果"
    ]
   }
  },
  "bio-j28": {
   "t": {
    "min": 0,
    "max": 3,
    "label": "发育阶段",
    "names": [
     "受精（输卵管）",
     "着床（子宫）",
     "胚胎发育",
     "分娩"
    ]
   }
  },
  "bio-j51": {
   "s": {
    "min": 0,
    "max": 4,
    "label": "发育阶段",
    "names": [
     "蝌蚪",
     "长出后肢",
     "长出前肢",
     "幼蛙（尾缩短）",
     "成蛙"
    ]
   }
  },
  "bio-j54": {
   "s": {
    "min": 0,
    "max": 4,
    "label": "侵染阶段",
    "names": [
     "吸附",
     "注入遗传物质",
     "合成蛋白质与核酸",
     "组装新病毒",
     "裂解释放"
    ]
   }
  },
  "bio-j61": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "发育阶段",
    "names": [
     "开花",
     "传粉",
     "双受精",
     "果实与种子形成"
    ]
   }
  },
  "bio-j62": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "发育阶段",
    "names": [
     "卵",
     "幼虫（蚕）",
     "蛹（茧中）",
     "成虫（蚕蛾）"
    ]
   }
  },
  "bio-j63": {
   "s": {
    "min": 0,
    "max": 2,
    "label": "发育阶段",
    "names": [
     "受精卵",
     "若虫（跳蝻）",
     "成虫"
    ]
   }
  },
  "bio-j64": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "生殖步骤",
    "names": [
     "雌雄抱对",
     "精子与卵细胞排入水中",
     "水中体外受精",
     "受精卵发育为蝌蚪"
    ]
   }
  },
  "bio-j67": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "传递阶段",
    "names": [
     "父/母体细胞（23 对）",
     "精子/卵细胞（23 条）",
     "受精作用",
     "子代体细胞（23 对）"
    ]
   }
  },
  "bio-j71": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "化学进化阶段",
    "names": [
     "原始大气",
     "有机小分子",
     "有机大分子",
     "原始生命"
    ]
   }
  },
  "bio-j74": {
   "s": {
    "min": 0,
    "max": 4,
    "label": "演化阶段",
    "names": [
     "森林古猿",
     "直立行走",
     "制造和使用工具",
     "用火、语言与大脑发达",
     "现代人"
    ]
   }
  },
  "bio-s02": {
   "s": {
    "min": 0,
    "max": 4,
    "label": "运输阶段",
    "names": [
     "核糖体",
     "粗面内质网",
     "高尔基体",
     "囊泡",
     "细胞膜"
    ]
   }
  },
  "bio-s06": {
   "s": {
    "min": 0,
    "max": 2,
    "label": "过程阶段",
    "names": [
     "阶段 1",
     "阶段 2",
     "阶段 3"
    ]
   }
  },
  "bio-s10": {
   "s": {
    "min": 1,
    "max": 3,
    "label": "呼吸阶段",
    "names": [
     "第一阶段（糖酵解）",
     "第二阶段（柠檬酸循环）",
     "第三阶段（氧化磷酸化）"
    ]
   }
  },
  "bio-s15": {
   "s": {
    "min": 0,
    "max": 4,
    "label": "细胞周期时期",
    "names": [
     "间期",
     "前期",
     "中期",
     "后期",
     "末期"
    ]
   }
  },
  "bio-s18": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "凋亡阶段",
    "names": [
     "诱导启动",
     "细胞皱缩、染色质凝聚",
     "膜内陷形成凋亡小体",
     "邻近细胞吞噬清除"
    ]
   }
  },
  "bio-s28": {
   "s": {
    "min": 0,
    "max": 5,
    "label": "分裂时期",
    "names": [
     "减Ⅰ前期",
     "减Ⅰ中期",
     "减Ⅰ后期",
     "减Ⅰ末期",
     "减Ⅱ中期",
     "减Ⅱ后期"
    ]
   }
  },
  "bio-s29": {
   "s": {
    "min": 0,
    "max": 2,
    "label": "受精阶段",
    "names": [
     "识别与接触",
     "精子进入卵细胞",
     "雌雄原核融合"
    ]
   }
  },
  "bio-s30": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "实验步骤",
    "names": [
     "P：红眼雌 × 白眼雄",
     "F1：全为红眼",
     "性状表现与性别相关联",
     "假说与测交验证"
    ]
   }
  },
  "bio-s51": {
   "s": {
    "min": 0,
    "max": 4,
    "label": "实验步骤",
    "names": [
     "解离",
     "漂洗",
     "染色",
     "制片",
     "镜检"
    ]
   }
  },
  "bio-s52": {
   "s": {
    "min": 0,
    "max": 4,
    "label": "研究步骤",
    "names": [
     "观察现象",
     "提出假说",
     "演绎推理",
     "测交实验",
     "得出结论"
    ]
   }
  },
  "bio-s59": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "实验与分析阶段",
    "names": [
     "低温培养（4℃ 36 h）",
     "卡诺氏液固定 + 95% 酒精冲洗",
     "解离→漂洗→染色→制片",
     "镜检分析"
    ]
   }
  },
  "bio-s62": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "物种形成阶段",
    "names": [
     "同一物种",
     "地理隔离",
     "基因频率分化",
     "生殖隔离"
    ]
   }
  },
  "bio-s75": {
   "s": {
    "min": 0,
    "max": 4,
    "label": "免疫阶段",
    "names": [
     "抗原呈递",
     "辅助性 T 细胞活化",
     "B 细胞增殖分化",
     "浆细胞分泌抗体",
     "二次免疫应答"
    ]
   }
  },
  "bio-s76": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "免疫阶段",
    "names": [
     "识别靶细胞",
     "增殖分化",
     "裂解靶细胞",
     "释放并清除抗原"
    ]
   }
  },
  "bio-s108": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "操作阶段",
    "names": [
     "酶解除壁",
     "诱导融合",
     "再生细胞壁",
     "组织培养"
    ]
   }
  },
  "bio-s110": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "制备阶段",
    "names": [
     "阶段 1",
     "阶段 2",
     "阶段 3",
     "阶段 4"
    ]
   }
  },
  "bio-s111": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "核移植步骤",
    "names": [
     "采集卵母细胞并去核",
     "注入体细胞核",
     "激活并早期胚胎培养",
     "胚胎移植与妊娠"
    ]
   }
  },
  "bio-s112": {
   "s": {
    "min": 0,
    "max": 3,
    "label": "胚胎工程环节",
    "names": [
     "体外受精",
     "早期胚胎培养",
     "胚胎移植",
     "胚胎分割"
    ]
   }
  }
 },
 "scale": {
  "phy-speed": [
   "s"
  ],
  "phy-circuit": [
   "r1",
   "r2",
   "r3",
   "u"
  ],
  "phy-pulley": [
   "G",
   "g"
  ],
  "phy-measure-density": [
   "m"
  ],
  "phy-power": [
   "U",
   "I",
   "t"
  ],
  "che-metal": [
   "sol"
  ],
  "phy-mech-conserve": [
   "m"
  ],
  "phy-closed-circuit": [
   "E"
  ],
  "phy-faraday": [
   "S",
   "n",
   "dt"
  ],
  "phy-ac": [
   "R"
  ],
  "phy-motor": [
   "B"
  ],
  "che-gas-laws": [
   "p0"
  ],
  "che-gas-eq": [
   "p",
   "t"
  ],
  "che-hess": [
   "h1",
   "h2"
  ],
  "math-combinatorics": [
   "m"
  ],
  "math-probability": [
   "k"
  ],
  "math-solid": [
   "r2"
  ],
  "math-extrema": [
   "x0"
  ],
  "m99-seq-arith-sum": [
   "a1",
   "d"
  ],
  "m99-seq-geo": [
   "a1"
  ],
  "m99-seq-geo-sum": [
   "a1"
  ],
  "m99-seq-recur": [
   "p",
   "q",
   "a1"
  ],
  "m99-seq-stagger": [
   "q"
  ],
  "m99-seq-limit": [
   "a1"
  ],
  "m99-solid-views": [
   "form",
   "layers"
  ],
  "m99-prob-conditional": [
   "pab"
  ],
  "m99-prob-bayes": [
   "pa",
   "ba",
   "bn"
  ],
  "m99-prob-independent": [
   "pab"
  ],
  "phy-j08": [
   "L"
  ],
  "phy-j12": [
   "t"
  ],
  "phy-j40": [
   "m"
  ],
  "phy-j41": [
   "m"
  ],
  "phy-j47": [
   "m"
  ],
  "phy-j49": [
   "sp"
  ],
  "phy-j52": [
   "mu2"
  ],
  "phy-j55": [
   "rho"
  ],
  "phy-j59": [
   "v",
   "k"
  ],
  "phy-j60": [
   "G",
   "S",
   "Fp"
  ],
  "phy-j61": [
   "rho",
   "h",
   "S"
  ],
  "phy-j62": [
   "rho"
  ],
  "phy-j68": [
   "G2"
  ],
  "phy-j71": [
   "G",
   "Gd"
  ],
  "phy-j72": [
   "G",
   "Gd",
   "h"
  ],
  "phy-j73": [
   "G"
  ],
  "phy-j83": [
   "amt"
  ],
  "phy-j85": [
   "m",
   "W"
  ],
  "phy-j89": [
   "R1",
   "R2",
   "U"
  ],
  "phy-j90": [
   "R1",
   "R2",
   "U"
  ],
  "phy-j94": [
   "U"
  ],
  "phy-j95": [
   "R1",
   "R2"
  ],
  "phy-j101": [
   "I"
  ],
  "phy-j10": [
   "s",
   "t"
  ],
  "phy-j13": [
   "v"
  ],
  "phy-j15": [
   "t"
  ],
  "jm-linear-eq": [
   "a",
   "b",
   "c"
  ],
  "jm-factorize": [
   "p"
  ],
  "jm-fraction": [
   "A",
   "B",
   "k"
  ],
  "jc-air": [
   "V"
  ],
  "jc-co2": [
   "m"
  ],
  "jc-metal-acid": [
   "m"
  ],
  "jc-neutralization": [
   "acid",
   "base"
  ],
  "phy-s10": [
   "T",
   "g"
  ],
  "phy-s17": [
   "m"
  ],
  "phy-s24": [
   "W"
  ],
  "phy-s26": [
   "R",
   "g"
  ],
  "phy-s32": [
   "t"
  ],
  "phy-s34": [
   "m",
   "g"
  ],
  "phy-s37": [
   "m"
  ],
  "phy-s38": [
   "m"
  ],
  "phy-s52": [
   "mu"
  ],
  "phy-s53": [
   "mu"
  ],
  "phy-s59": [
   "m"
  ],
  "phy-s61b": [
   "R",
   "g"
  ],
  "phy-s63": [
   "h"
  ],
  "phy-s65": [
   "R",
   "g"
  ],
  "phy-s66": [
   "L"
  ],
  "phy-s67": [
   "m",
   "a"
  ],
  "phy-s70": [
   "s"
  ],
  "phy-s72": [
   "m"
  ],
  "phy-s73": [
   "v"
  ],
  "phy-s74": [
   "m",
   "h",
   "f",
   "s"
  ],
  "phy-s76": [
   "m"
  ],
  "phy-s104": [
   "q"
  ],
  "phy-s106": [
   "q"
  ],
  "phy-s107": [
   "E"
  ],
  "phy-s108": [
   "C",
   "U"
  ],
  "phy-s113": [
   "rho"
  ],
  "phy-s114": [
   "E",
   "R1",
   "R2"
  ],
  "phy-s115": [
   "R1",
   "R2"
  ],
  "phy-s116": [
   "Ig",
   "Rg",
   "Ur",
   "Ir"
  ],
  "phy-s117": [
   "Rx",
   "Ra",
   "Rv"
  ],
  "phy-s118": [
   "E"
  ],
  "phy-s119": [
   "E"
  ],
  "phy-s121": [
   "I",
   "L"
  ],
  "phy-s122": [
   "m"
  ],
  "phy-s123": [
   "v",
   "B"
  ],
  "phy-s128": [
   "U",
   "B"
  ],
  "phy-s129": [
   "B",
   "q",
   "m",
   "R"
  ],
  "phy-s201": [
   "v"
  ],
  "phy-s202": [
   "B",
   "L",
   "vel"
  ],
  "phy-s203": [
   "n",
   "S",
   "dB",
   "dt"
  ],
  "phy-s206": [
   "B",
   "R"
  ],
  "phy-s208": [
   "L",
   "M"
  ],
  "phy-s210": [
   "t"
  ],
  "phy-s211": [
   "N",
   "B",
   "S"
  ],
  "phy-s212": [
   "Im"
  ],
  "phy-s215": [
   "n1",
   "n2",
   "U1",
   "R"
  ],
  "phy-s216": [
   "P",
   "U1",
   "k1",
   "R",
   "k2"
  ],
  "phy-s217": [
   "L",
   "C",
   "Q"
  ],
  "phy-s219": [
   "L",
   "g"
  ],
  "phy-s223": [
   "A"
  ],
  "phy-s224": [
   "lam"
  ],
  "phy-s226": [
   "f0"
  ],
  "phy-s304": [
   "Th",
   "Tc"
  ],
  "phy-s307": [
   "p0"
  ],
  "phy-s317": [
   "N0"
  ],
  "phy-s318": [
   "dm"
  ],
  "phy-s94": [
   "d",
   "a"
  ],
  "phy-s130": [
   "Ig",
   "Rg",
   "range"
  ],
  "phy-s131": [
   "Rx",
   "RA",
   "RV"
  ],
  "phy-s132": [
   "E"
  ],
  "phy-s157": [
   "B",
   "L",
   "v",
   "R",
   "r"
  ],
  "phy-s159": [
   "B",
   "v"
  ],
  "phy-s167": [
   "B"
  ],
  "phy-s133": [
   "C",
   "U",
   "R"
  ],
  "phy-m06": [
   "Q"
  ],
  "phy-m07": [
   "Q"
  ],
  "phy-m14": [
   "n",
   "T0"
  ],
  "chem-j-mass-conserve": [
   "prog"
  ],
  "chem-j-solubility": [
   "m"
  ],
  "chem-j-indicator": [
   "pH"
  ],
  "chem-j-co-reduce": [
   "prog"
  ],
  "chem-j-crude-salt": [
   "crude",
   "imp",
   "loss"
  ],
  "chem-j-ph-test": [
   "pH"
  ],
  "chem-j-fuel": [
   "m"
  ],
  "chem-h1-distill": [
   "bp2"
  ],
  "chem-h1-extract": [
   "ratio",
   "shake"
  ],
  "chem-h1-molar-sol": [
   "m"
  ],
  "chem-h1-electrolyte": [
   "conc"
  ],
  "chem-h1-ion-react": [
   "type",
   "n"
  ],
  "chem-h1-redox": [
   "prog"
  ],
  "chem-h1-fe-io": [
   "act",
   "n"
  ],
  "chem-h1-feoh2": [
   "t"
  ],
  "chem-h1-cl2-bleach": [
   "light"
  ],
  "chem-h1-so2": [
   "so2"
  ],
  "chem-h1-h2so4-cu": [
   "m"
  ],
  "chem-h2-ethene": [
   "c2h4"
  ],
  "chem-h2-ethanol": [
   "cycle"
  ],
  "chem-h2-ester": [
   "t"
  ],
  "chem-s1-activation": [
   "T"
  ],
  "chem-s1-lechatelier": [
   "k"
  ],
  "chem-s1-weak-ion": [
   "dil",
   "Ka"
  ],
  "chem-s1-ksp": [
   "ag"
  ],
  "chem-s2-electron-config": [
   "Z"
  ],
  "chem-s2-pauli-hund": [
   "n"
  ],
  "chem-s2-unitcell": [
   "a",
   "M"
  ],
  "chem-s3-alkene-add": [
   "p"
  ],
  "chem-s3-esterification": [
   "p"
  ],
  "geo-j01": [
   "t",
   "dec"
  ],
  "geo-j03": [
   "tilt"
  ],
  "geo-j05": [
   "bj"
  ],
  "geo-j06": [
   "den"
  ],
  "geo-j11": [
   "dec"
  ],
  "geo-j20": [
   "t"
  ],
  "geo-j46": [
   "rain"
  ],
  "geo-j52": [
   "mech"
  ],
  "geo-s05": [
   "t",
   "dec"
  ],
  "geo-s06": [
   "t1"
  ],
  "geo-s09": [
   "dec"
  ],
  "geo-s41": [
   "day"
  ],
  "geo-s43": [
   "sst"
  ],
  "geo-s53": [
   "tech"
  ],
  "geo-s71": [
   "co2"
  ],
  "bio-j21": [
   "t"
  ],
  "bio-j22": [
   "p"
  ],
  "bio-j37": [
   "s"
  ],
  "bio-j40": [
   "v"
  ],
  "bio-j42": [
   "g"
  ],
  "bio-j47": [
   "f"
  ],
  "bio-j50": [
   "v"
  ],
  "bio-j57": [
   "temp"
  ],
  "bio-j66": [
   "e"
  ],
  "bio-j72": [
   "t"
  ],
  "bio-j73": [
   "p"
  ],
  "bio-s13": [
   "c"
  ],
  "bio-s42": [
   "s"
  ],
  "bio-s44": [
   "f"
  ],
  "bio-s70": [
   "h"
  ],
  "bio-s71": [
   "g"
  ],
  "bio-s72": [
   "o"
  ],
  "bio-s73": [
   "t"
  ],
  "bio-s78": [
   "t"
  ],
  "bio-s82": [
   "r"
  ],
  "bio-s93": [
   "b"
  ],
  "bio-s96": [
   "c"
  ],
  "bio-s99": [
   "c"
  ],
  "bio-s103": [
   "a"
  ],
  "bio-s106": [
   "p"
  ],
  "bio-s107": [
   "r"
  ]
 },
 "removed": {
  "phy-j57": [
   "rho"
  ],
  "phy-j77": [
   "W"
  ],
  "math99-g70": [
   "N"
  ],
  "phy-shm": [
   "t"
  ],
  "phy-ac": [
   "t"
  ],
  "phy-s207": [
   "t"
  ]
 },
 "showIf": {
  "phy-circuit|r3": "v.mode===2",
  "math-solid|r2": "v.shape===3",
  "math-solid|h": "v.shape!==2",
  "m99-solid-views|len": "v.shape!==2",
  "m99-solid-views|wid": "v.shape===0",
  "m99-solid-views|hgt": "v.shape!==2",
  "m99-solid-views|form": "v.shape===2",
  "m99-solid-views|layers": "v.shape===2",
  "phy-j60|Fp": "v.op===3",
  "phy-s167|B": "v.type===2",
  "phy-s116|Ur": "v.mode===1",
  "phy-s116|Ir": "v.mode===0",
  "bio-s83|m": "v.k===1"
 },
 "badge": {
  "m99-deriv-rules": [
   "sin"
  ],
  "phy-j36": [
   "place"
  ],
  "phy-j40": [
   "state"
  ],
  "geo-j15": [
   "kind"
  ],
  "geo-j32": [
   "dir"
  ],
  "geo-s25": [
   "hemi"
  ],
  "geo-s29": [
   "area"
  ],
  "bio-j24": [
   "day"
  ]
 },
 "toToggle": {
  "chem-j-op-heat": {
   "pre": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-j-op-airtight": {
   "tight": {
    "onText": "是",
    "offText": "否"
   },
   "grip": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-j-op-filter": {
   "std": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-j-op-evap": {
   "stir": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-j-op-lamp": {
   "cap": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-j-burn-cond": {
   "fuel": {
    "onText": "是",
    "offText": "否"
   },
   "o2": {
    "onText": "是",
    "offText": "否"
   },
   "temp": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-j-atom-struct": {
   "shell": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-j-iron-rust": {
   "water": {
    "onText": "是",
    "offText": "否"
   },
   "o2": {
    "onText": "是",
    "offText": "否"
   },
   "salt": {
    "onText": "是",
    "offText": "否"
   },
   "coat": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-j-dissolve": {
   "soap": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-j-ph-test": {
   "wet": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-h1-flame": {
   "glass": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-h1-feoh2": {
   "iso": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-h1-fountain": {
   "drop": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-h2-rate": {
   "cat": {
    "onText": "是",
    "offText": "否"
   },
   "area": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-h2-ester": {
   "cat": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-s1-activation": {
   "cat": {
    "onText": "是",
    "offText": "否"
   }
  },
  "chem-s2-crystal-metal": {
   "E": {
    "onText": "是",
    "offText": "否"
   }
  }
 }
};

  function byId(id) { return A.byId ? A.byId(id) : (A._models || []).filter(function (m) { return m.id === id; })[0]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function kv(a, b) { return P.kv(a, b); }
  function fmt(x, d) {
    if (x == null || isNaN(x)) return '—';
    var r = Number(Number(x).toFixed(d == null ? 2 : d));
    return String(r);
  }
  function setModel(id, spec) {
    var m = byId(id); if (!m) return null;
    for (var k in spec) if (Object.prototype.hasOwnProperty.call(spec, k)) m[k] = spec[k];
    return m;
  }
  function ensureTick(m) {
    if (!m) return;
    m.run = function () { return true; };
    var oldTick = m.tick;
    m.tick = function (v, dt) {
      var d = (dt > 0 ? Math.min(0.05, dt) : 0.016);
      var st = A.sim(m.id), before = st.t || 0;
      if (oldTick) { try { oldTick.call(this, v, d); } catch (e) {} }
      if (Math.abs((st.t || 0) - before) < 1e-9) st.t = before + d;
      v._t = st.t;
      return true;
    };
  }
  function mulberry(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function flowArrow(x1, y1, x2, y2, col, w) {
    /* 统一走 P.arrow：箭头尖严格在终点 (x2,y2) */
    return AR(x1, y1, x2, y2, col, w || 2.4);
  }

  /* =====================================================================
     一、点名单模型精修
     ===================================================================== */

  /* ---------- 1. geo-j19 板块碰撞与张裂：三互斥开关 + 三套精细动态剖面 ---------- */
  (function () {
    function groupP(key, label, def) {
      return { key: key, label: label, type: 'toggle', group: 'plateMode', groupLabel: '板块运动方式（三选一，互斥开关）',
        groupRequired: true, def: def, onText: '✓ 当前方式', offText: '未选' };
    }
    var params = [
      groupP('cc', '陆陆碰撞', true),
      groupP('oc', '陆洋碰撞（俯冲）', false),
      groupP('div', '张裂分离', false)
    ];
    function modeOf(v) { return v.div ? 'div' : (v.oc ? 'oc' : 'cc'); }
    var INFO = {
      cc: { name: '陆陆碰撞（两大陆板块相向挤压）', boundary: '消亡边界（汇聚型）',
        result: '岩层褶皱隆起，形成高大褶皱山脉，地壳显著增厚（底部形成地壳根）',
        example: '印度洋板块与亚欧板块碰撞 → 喜马拉雅山脉',
        motion: '左板块向右、右板块向左（两箭头相向指向碰撞带）' },
      oc: { name: '陆洋碰撞（大洋板块俯冲到大陆板块之下）', boundary: '消亡边界（汇聚型）',
        result: '大洋板块俯冲处形成海沟；大陆边缘形成海岸山脉或岛弧，多火山与地震',
        example: '太平洋板块俯冲亚欧板块 → 马里亚纳海沟与日本群岛；纳斯卡板块俯冲 → 安第斯山脉',
        motion: '大洋板块向右下方俯冲；大陆板块向左推挤（相向汇聚）' },
      div: { name: '张裂分离（两板块相背运动）', boundary: '生长边界（离散型）',
        result: '大陆张裂处地壳减薄、正断层发育，陷落成裂谷（常积水成湖）；大洋处形成大洋中脊',
        example: '东非大裂谷（陆地裂谷典型）；大西洋中脊（海底洋壳诞生处）',
        motion: '左板块向左、右板块向右（两箭头相背背离裂谷中心）' }
    };
    function strataPath(x0, x1, fn, dy, closeTo) {
      var d = '', x;
      for (x = x0; x <= x1; x += 4) d += (x === x0 ? 'M ' : ' L ') + n(x, 1) + ' ' + n(fn(x) + dy, 1);
      if (closeTo != null) {
        for (x = x1; x >= x0; x -= 4) d += ' L ' + n(x, 1) + ' ' + n(closeTo(x), 1);
        d += ' Z';
      }
      return d;
    }
    function drawCC(t) {
      var s = '', i;
      function surf(x) { var q = (x - 270) / 62; return 150 - 48 * Math.exp(-q * q) - 6 * Math.exp(-q * q * 2) * Math.cos((x - 270) / 11); }
      function moho(x) { var q = (x - 270) / 52; return 212 + 38 * Math.exp(-q * q); }
      /* 软流层背景 */
      s += B(26, 212, 488, 70, '#fbe3cf', '#e2a66e', 1, 2);
      /* 地幔对流环流箭头（循环闭合） */
      s += PATH('M 60 268 C 60 232, 120 232, 130 258', 'none', '#e08a45', 1.4, true) + AR(126, 252, 130, 258, '#e08a45', 1.4);
      s += PATH('M 480 268 C 480 232, 420 232, 410 258', 'none', '#e08a45', 1.4, true) + AR(414, 252, 410, 258, '#e08a45', 1.4);
      /* 地壳整体（填充基底） */
      s += PATH(strataPath(26, 514, surf, 0, moho), '#e6cfa3', BROWN, 1.4);
      /* 四层褶皱岩层（平行变形曲线，颜色区分） */
      var cols = ['#d9b578', '#f1e1bd', '#cfa568', '#f7ecd4'];
      for (i = 0; i < 4; i++) {
        var dTop = function (x, k) { return surf(x) + (k + 1) * (moho(x) - surf(x)) / 5; };
        (function (k) {
          s += PATH(strataPath(26, 514, function (x) { return surf(x) + (k + 1) * (moho(x) - surf(x)) / 5; }, 0, null), 'none', cols[k], 3.4);
          s += PATH(strataPath(26, 514, function (x) { return surf(x) + (k + 1) * (moho(x) - surf(x)) / 5; }, 0, null), 'none', '#8f6b3a', 0.8);
        })(i);
      }
      /* 雪顶高山（中央隆起顶部超过雪线画白色积雪） */
      var snowPts = [];
      for (var x = 205; x <= 335; x += 3) { if (surf(x) < 117) snowPts.push([x, surf(x)]); }
      if (snowPts.length > 3) {
        var baseY = 122, sp = '';
        snowPts.forEach(function (p, j) { sp += (j ? ' L ' : 'M ') + n(p[0], 1) + ' ' + n(p[1] - 1, 1); });
        var first = snowPts[0][0], last = snowPts[snowPts.length - 1][0];
        sp += ' L ' + last + ' ' + baseY + ' L ' + first + ' ' + baseY + ' Z';
        s += PATH(sp, '#ffffff', '#b8cfe8', 1);
      }
      /* 汇聚方向大箭头（箭头尖朝中央碰撞带，方向正确） */
      var pulse = Math.sin(t * 2.2) * 5;
      s += flowArrow(52, 130, 198 + pulse, 130, RED, 4);
      s += flowArrow(488, 130, 342 - pulse, 130, RED, 4);
      s += T(122, 121, '板块移动（挤压）', RED, 10, 800, 'middle');
      s += T(418, 121, '板块移动（挤压）', RED, 10, 800, 'middle');
      /* 岩层受挤压的微小颗粒内移 */
      for (i = 0; i < 5; i++) {
        var u = ((t * 0.18 + i * 0.2) % 1);
        var xl = 46 + u * 135, xr = 494 - u * 135;
        s += C(xl, 174 + (i % 2) * 8, 2.6, ORANGE, '#fff', 0.6) + C(xr, 174 + (i % 2) * 8, 2.6, ORANGE, '#fff', 0.6);
      }
      /* 标注 */
      s += T(270, 74, '褶皱高山（雪峰）', NAVY, 10.5, 800, 'middle');
      s += L(270, 78, 270, surf(270) - 2, NAVY, 1, true);
      s += T(76, 198, '褶皱岩层（背斜、向斜相间）', '#6b4c23', 9.6, 800);
      s += T(270, 268, '地壳根：受挤压地壳增厚、底部向下加深', BROWN, 9.8, 800, 'middle');
      s += T(490, 228, '软流层', '#a4541a', 9, 700, 'end');
      return s;
    }
    function drawOC(t) {
      var s = '', i;
      /* 天空与软流层 */
      s += B(26, 214, 488, 68, '#fbe3cf', '#e2a66e', 1, 2);
      /* 大陆板块（右侧）：地表与莫霍面 */
      var topD = '', mohoD = '';
      for (var x = 248; x <= 514; x += 4) {
        var ty = x < 268 ? 168 - (x - 248) * 1.2 : 144 - 16 * Math.exp(-Math.pow((x - 380) / 70, 2));
        topD += (x === 248 ? 'M ' : ' L ') + n(x, 1) + ' ' + n(ty, 1);
      }
      for (var x2 = 514; x2 >= 248; x2 -= 4) {
        var my = 206 - (x2 - 248) * 0.06 + 18 * Math.exp(-Math.pow((x2 - 360) / 60, 2));
        mohoD += ' L ' + n(x2, 1) + ' ' + n(my, 1);
      }
      s += PATH(topD + mohoD + ' Z', '#e3c58f', BROWN, 1.4);
      /* 大洋水体（左侧海平面 y=146 到洋壳顶 y=168） */
      s += PATH('M 26 146 L 252 146 L 248 170 L 26 170 Z', 'rgba(65,150,230,.55)', BLUE, 1);
      for (var wx = 34; wx < 240; wx += 22) s += PATH('M ' + wx + ' 150 Q ' + (wx + 5) + ' 146 ' + (wx + 10) + ' 150', 'none', '#fff', 1.1);
      s += T(36, 140, '海洋（海平面）', BLUE, 9.4, 800);
      /* 俯冲大洋板片：从海沟 (250,168) 斜向右下俯冲至 (446,268) */
      s += POLY([[248, 164], [448, 262], [440, 278], [242, 176]], '#b8d0c4', '#4e7c6d', 1.5);
      s += L(250, 170, 444, 266, '#3c6b5c', 1.4, true);
      /* 增生楔（海沟靠大陆侧小三角） */
      s += POLY([[252, 168], [268, 156], [274, 176]], '#d7b87e', BROWN, 1);
      s += T(258, 192, '海沟', BLUE, 10.2, 800);
      s += L(254, 174, 258, 184, BLUE, 1.2);
      /* 贝尼奥夫带震源（沿俯冲带由浅到深分布） */
      for (i = 0; i < 6; i++) {
        var uq = 0.12 + i * 0.14;
        var ex = 254 + (442 - 254) * uq, ey = 170 + (268 - 170) * uq;
        s += C(ex, ey - 3, 3.2, RED, '#fff', 0.8);
      }
      s += T(466, 258, '震源带', RED, 9.2, 800, 'middle');
      s += T(452, 270, '（俯冲板片边缘）', GRAY, 7.6, 600, 'middle');
      /* 岩浆房与火山通道、两座火山锥 */
      var vpos = [[354, 96, 32], [398, 102, 26]];
      vpos.forEach(function (vp, idx) {
        var vx = vp[0], vy = vp[1], hw = vp[2];
        s += POLY([[vx - hw - 12, 136], [vx - 7, vy], [vx + 7, vy], [vx + hw + 12, 136]], idx ? '#9b7b62' : '#8c6d54', '#5d4534', 1.2);
        s += POLY([[vx - 11, 136], [vx - 3, vy + 2], [vx + 3, vy + 2], [vx + 12, 136]], '#d9532b', '#b53a17', 0.8);
        /* 火山口烟雾团（随时间上冒并扩散） */
        for (var k = 0; k < 4; k++) {
          var ph = ((t * 0.42 + k * 0.25 + idx * 0.3) % 1);
          s += C(vx + Math.sin(k * 3 + t) * 5 + ph * 8, vy - 6 - ph * 24, 3.5 + ph * 5.5, 'rgba(130,135,145,' + (0.5 * (1 - ph)).toFixed(2) + ')', 'none', 0);
        }
        s += T(vx, vy - 32, idx ? '火山' : '活火山', ORANGE, 9, 800, 'middle');
      });
      /* 岩浆房 */
      s += EL(366, 238, 28, 11, '#ff7b33', RED, 1.5) + EL(366, 238, 15, 5, '#ffd34d', 'none', 0);
      s += T(312, 241, '岩浆房', RED, 9.2, 800, 'end');
      /* 岩浆上升粒子（岩浆房 → 火山口） */
      vpos.forEach(function (vp) {
        var vx = vp[0], vy = vp[1];
        for (var j = 0; j < 3; j++) {
          var q = ((t * 0.55 + j / 3) % 1);
          var yy = 234 - q * (234 - vy - 4), xx = 366 + (vx - 366) * q;
          s += C(xx, yy, 2.8, '#ffcf40', RED, 0.7);
        }
        s += flowArrow(vx - 18, 168, vx - 8, vy + 14, RED, 1.8);
      });
      /* 大洋板块运动箭头（向右指向海沟）+ 大陆推挤箭头（向左，相向） */
      var pu = Math.sin(t * 2) * 4;
      s += flowArrow(58, 158, 205 + pu, 158, NAVY, 3.4);
      s += flowArrow(496, 128, 422 - pu, 128, RED, 3);
      s += T(132, 178, '大洋板块密度大，俯冲下插', NAVY, 9.4, 800);
      s += T(462, 118, '大陆板块', RED, 9, 800, 'middle');
      s += T(500, 228, '软流层', '#a4541a', 9, 700, 'end');
      return s;
    }
    function drawDIV(t) {
      var s = '';
      /* 软流层与上涌热柱 */
      s += B(26, 210, 488, 72, '#fbe3cf', '#e2a66e', 1, 2);
      var plumeW = 22 + Math.sin(t * 2.6) * 4;
      s += POLY([[270 - plumeW - 12, 280], [270 - plumeW * 0.5, 204], [270 + plumeW * 0.5, 204], [270 + plumeW + 12, 280]], 'rgba(244,112,42,.65)', 'none', 0);
      for (var i = 0; i < 6; i++) {
        var q = ((t * 0.5 + i / 6) % 1);
        s += C(270 + Math.sin(i * 2.4) * 8 * (1 - q * 0.4), 274 - q * 66, 3.6 - q, '#ffbe3b', RED, 0.6);
      }
      s += flowArrow(270, 256, 270, 214, RED, 2.6);
      /* 左、右陆块（带正断层陷落中央地堑） */
      /* 左盘：断层线从 (232,132) 斜到 (244,206)；右盘从 (308,132) 到 (296,206) */
      var leftPoly = [[26, 132], [232, 132], [244, 206], [26, 206]];
      var rightPoly = [[308, 132], [514, 132], [514, 206], [296, 206]];
      s += POLY(leftPoly, '#e6cfa3', BROWN, 1.5) + POLY(rightPoly, '#e6cfa3', BROWN, 1.5);
      /* 水平岩层线：两侧同层在断层处垂直错断（清晰体现断层错位） */
      [150, 168, 186].forEach(function (yy, idx) {
        var col = ['#b58d52', '#cfa56b', '#a87c44'][idx];
        s += L(28, yy, 232 + (yy - 132) * (12 / 74), yy, col, 2.4);
        s += L(308 - (yy - 132) * (12 / 74), yy + 0, 512, yy, col, 2.4);
      });
      /* 中央地堑陷落体（顶部较低 y=172，侧界为正断层） */
      s += POLY([[232, 132], [244, 206], [296, 206], [308, 132], [298, 172], [242, 172]], '#d9b57c', BROWN, 1.2);
      /* 裂谷内湖泊（水体位于裂谷底部低处） */
      s += PATH('M 248 172 L 292 172 L 290 184 Q 270 190 250 184 Z', '#5db5ef', BLUE, 1.1);
      s += T(270, 166, '裂谷湖泊', BLUE, 8.8, 800, 'middle');
      /* 断层线加粗标注 */
      s += L(232, 132, 244, 206, RED, 2.2) + L(308, 132, 296, 206, RED, 2.2);
      s += T(204, 224, '正断层', RED, 9, 800, 'middle') + L(214, 218, 238, 192, RED, 1);
      s += T(340, 224, '正断层', RED, 9, 800, 'middle') + L(330, 218, 302, 192, RED, 1);
      /* 张裂方向箭头（向左、向右相背离开中心） */
      var pu = Math.sin(t * 2.4) * 5;
      s += flowArrow(196, 112, 84 - pu, 112, RED, 4);
      s += flowArrow(344, 112, 456 + pu, 112, RED, 4);
      s += T(130, 101, '板块张裂（向左）', RED, 9.8, 800, 'middle');
      s += T(410, 101, '板块张裂（向右）', RED, 9.8, 800, 'middle');
      s += T(270, 92, '地壳拉张减薄 → 断裂陷落成裂谷', NAVY, 10, 800, 'middle');
      s += T(270, 276, '软流层地幔物质沿裂隙上涌、冷却形成新洋壳', '#a4541a', 9.6, 800, 'middle');
      return s;
    }
    function draw(v) {
      var m = modeOf(v), t = v._t || 0, inf = INFO[m];
      var s = DEFS(linear('gbg274', 0, 0, 0, 100, [[0, '#e5f1ff'], [100, '#ffffff']])) +
        '<rect x="20" y="52" width="500" height="234" rx="8" fill="url(#gbg274)"/>';
      s += HEAD('板块碰撞与张裂：' + (m === 'cc' ? '陆陆碰撞' : m === 'oc' ? '陆洋碰撞（俯冲）' : '张裂分离'), '地质剖面示意（非等比例）：箭头指向代表板块运动方向；岩浆、流体与震源均为动态演示');
      if (m === 'cc') s += drawCC(t);
      else if (m === 'oc') s += drawOC(t);
      else s += drawDIV(t);
      s += NOTE(22, 288, 496, 40, [
        ['形成结果', inf.result, BLUE, 9.6],
        ['典型实例', inf.example, GREEN, 9.6]
      ]);
      return SVG(s);
    }
    setModel('geo-j19', {
      params: params,
      calc: function (v) { var m = modeOf(v); return { mode: m, name: INFO[m].name, boundary: INFO[m].boundary, result: INFO[m].result, example: INFO[m].example, motion: INFO[m].motion }; },
      draw: draw,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>当前运动方式</b>', c.name) + kv('边界类型', c.boundary) + kv('板块运动方向', c.motion) +
          kv('形成地貌', c.result) + kv('典型实例', c.example) +
          kv('易错提醒', '海沟是大洋板块俯冲形成的，位于大洋一侧或岛弧外侧；张裂边界除陆地裂谷外，大洋中脊也是最典型的张裂边界');
      },
      hint: '右侧「陆陆碰撞 / 陆洋碰撞 / 张裂分离」三个开关互斥，任选其一，剖面与运动箭头随之切换。'
    });
    ensureTick(byId('geo-j19'));
  })();

  /* ---------- 2. geo-j33 城市聚落形成：2 km×2 km 划定面积、房屋栋数 1:1 精确 ---------- */
  (function () {
    var X0 = 26, Y0 = 58, SZ = 228, HALF = SZ / 2; /* 228 px = 2 km，1 km = 114 px */
    function riverY(x) { return 255 + 6 * Math.sin((x - X0) / 38); }
    function roadY(x) { return 166 + (x - X0) * 0.03; }
    var slotCache = {};
    function slots(kind) {
      if (slotCache[kind]) return slotCache[kind];
      var rnd = mulberry(kind ? 9301 : 4207), out = [], tries = 0;
      function far(x, y) {
        if (x < X0 + 13 || x > X0 + SZ - 13 || y < Y0 + 14 || y > Y0 + SZ - 14) return false;
        if (Math.abs(y - riverY(x)) < 17) return false;
        if (Math.abs(y - roadY(x)) < 12) return false;
        for (var i = 0; i < out.length; i++) {
          var dx = out[i][0] - x, dy = out[i][1] - y;
          if (dx * dx + dy * dy < 20.5 * 20.5) return false;
        }
        return true;
      }
      while (out.length < 30 && tries < 40000) {
        tries++;
        var x, y;
        if (kind === 0) {
          /* 平原团块状：围绕中心团聚分布 */
          var a = rnd() * TAU, r = Math.sqrt(rnd()) * 98;
          x = X0 + 114 + Math.cos(a) * r; y = 156 + Math.sin(a) * r * 0.95;
        } else {
          /* 沿河谷与交通干线呈带状：沿道路两侧条带分布 */
          x = X0 + 14 + rnd() * (SZ - 28);
          var side = rnd() < 0.5 ? -1 : 1;
          y = roadY(x) + side * (22 + rnd() * 34);
        }
        if (far(x, y)) out.push([x, y]);
      }
      /* 若候选不足 30，放宽最小间距下限（仍保证不重叠：最小中心距 16px > 房宽 12px） */
      tries = 0;
      while (out.length < 30 && tries < 60000) {
        tries++;
        var x2 = X0 + 14 + rnd() * (SZ - 28), y2 = Y0 + 14 + rnd() * (SZ - 28), ok = true, i;
        if (Math.abs(y2 - riverY(x2)) < 16 || Math.abs(y2 - roadY(x2)) < 11) continue;
        for (i = 0; i < out.length; i++) {
          var dx = out[i][0] - x2, dy = out[i][1] - y2;
          if (dx * dx + dy * dy < 17 * 17) { ok = false; break; }
        }
        if (ok) out.push([x2, y2]);
      }
      slotCache[kind] = out;
      return out;
    }
    function house(x, y, s) {
      /* 2.5D 独栋小屋：左墙、右墙、屋顶两面；占地约 12×11 px，精确代表 1 栋住宅 */
      return '<g class="g33-house"><ellipse cx="' + n(x, 1) + '" cy="' + n(y + 5.5, 1) + '" rx="7.5" ry="2.5" fill="rgba(40,60,80,.16)"/>' +
        POLY([[x - 5.5, y - 1], [x + 1.5, y + 1.5], [x + 1.5, y + 7], [x - 5.5, y + 4.5]], '#fff7e6', '#7a5a36', 0.8) +
        POLY([[x + 1.5, y + 1.5], [x + 6, y - 1.5], [x + 6, y + 4], [x + 1.5, y + 7]], '#ead7b5', '#7a5a36', 0.8) +
        POLY([[x - 6.5, y - 1], [x - 1.5, y - 6.5], [x + 6.8, y - 4], [x + 1.5, y + 1.5]], '#d95338', '#8f2d1d', 0.8) +
        POLY([[x - 1.5, y - 6.5], [x + 4, y - 7.5], [x + 6.8, y - 4], [x + 1.5, y + 1.5]], '#b83d27', '#8f2d1d', 0.6) +
        '<rect x="' + n(x - 3.5, 1) + '" y="' + n(y + 2.4, 1) + '" width="2.4" height="3.4" fill="#6b4c30"/></g>';
    }
    var params = [
      { key: 'shape', label: '聚落平面形态', type: 'choice', def: 0,
        options: [{ label: '平原团块状', v: 0 }, { label: '河谷 / 交通线带状', v: 1 }] },
      { key: 't', label: '图示 4 km² 范围内房屋栋数', min: 4, max: 30, step: 1, def: 12,
        labelFn: function () { return '房屋栋数（图中每栋小屋 = 1 栋）'; } }
    ];
    function draw(v) {
      var N = Math.round(clamp(v.t, 4, 30)), kind = Math.round(clamp(v.shape || 0, 0, 1));
      var pos = slots(kind), t = v._t || 0, i;
      var s = DEFS(linear('g33sky', 0, 0, 0, 100, [[0, '#eef6ec'], [100, '#f8fbf2']])) + HEAD('城市与聚落的形成：划定区域内的精确栋数',
        '划定正方形样区：边长 2 km × 边长 2 km ＝ 面积 4 km²；图中画出几栋小屋，读数就是几栋（逐栋真实计数）');
      s += B(X0, Y0, SZ, SZ, 'url(#g33sky)', NAVY, 1.8, 3);
      /* 0.5 km 间隔经纬网格（每 0.5 km = 57 px） */
      for (var g = 1; g < 4; g++) {
        var gg = X0 + g * 57, gy = Y0 + g * 57;
        s += L(gg, Y0, gg, Y0 + SZ, '#b8cfb5', 0.8, true) + L(X0, gy, X0 + SZ, gy, '#b8cfb5', 0.8, true);
      }
      /* 绿地斑块（装饰性自然背景，明确不表示房屋） */
      s += EL(X0 + 52, Y0 + 52, 32, 18, 'rgba(120,185,100,.22)', 'none', 0) +
           EL(X0 + 178, Y0 + 182, 36, 22, 'rgba(120,185,100,.22)', 'none', 0);
      /* 河流（贯穿样区下部，流向右下） */
      var rd = '';
      for (var x = X0; x <= X0 + SZ; x += 6) rd += (x === X0 ? 'M ' : ' L ') + n(x, 1) + ' ' + n(riverY(x), 1);
      s += PATH(rd, 'none', '#64b5f6', 12) + PATH(rd, 'none', '#bfe3ff', 5);
      var rp = [X0 + 80, riverY(X0 + 80)], rp2 = [X0 + 104, riverY(X0 + 104)];
      s += flowArrow(rp[0], rp[1], rp2[0], rp2[1], BLUE, 1.8);
      /* 水流粒子顺流移动 */
      for (i = 0; i < 3; i++) {
        var wx = X0 + ((t * 28 + i * 76) % SZ);
        s += C(wx, riverY(wx), 2, '#fff', BLUE, 0.6);
      }
      /* 交通干线（道路） */
      s += L(X0, roadY(X0), X0 + SZ, roadY(X0 + SZ), '#9aa3b0', 5);
      s += L(X0, roadY(X0), X0 + SZ, roadY(X0 + SZ), '#fff', 1.2, true);
      /* 精确 N 栋房屋（严格 1:1，不多画不少画） */
      for (i = 0; i < N && i < pos.length; i++) s += house(pos[i][0], pos[i][1]);
      /* 房屋序号标识（可选轻量序号点，保证学生能数清栋数） */
      for (i = 0; i < N && i < pos.length; i++) {
        var px = pos[i][0], py = pos[i][1] - 12;
        s += C(px, py, 4.2, 'rgba(255,255,255,.92)', NAVY, 0.7) + T(px, py + 2.6, String(i + 1), NAVY, 6.2, 800, 'middle');
      }
      /* 指北针 */
      var nx = X0 + SZ - 18, ny = Y0 + 24;
      s += C(nx, ny, 11, '#ffffff', NAVY, 1) + flowArrow(nx, ny + 7, nx, ny - 7, NAVY, 1.8) + T(nx, ny - 14, 'N', NAVY, 8.5, 800, 'middle');
      /* 边长 2 km 标注与比例尺（1 km = 114 px） */
      s += B(X0 + SZ - 82, Y0 + 5, 74, 16, 'rgba(255,255,255,.9)', NAVY, 0.8, 4) + T(X0 + SZ - 45, Y0 + 17, '边长 2 km', NAVY, 8.4, 800, 'middle');
      s += L(X0 - 7, Y0, X0 - 7, Y0 + SZ, NAVY, 1);
      s += T(X0 + 12, Y0 + SZ + 13, '比例尺：', GRAY, 8.6, 700);
      s += L(X0 + 56, Y0 + SZ + 10, X0 + 56 + 114, Y0 + SZ + 10, NAVY, 2.4) + L(X0 + 56, Y0 + SZ + 6, X0 + 56, Y0 + SZ + 14, NAVY, 1.2) + L(X0 + 113, Y0 + SZ + 6, X0 + 113, Y0 + SZ + 14, NAVY, 1.2) + L(X0 + 170, Y0 + SZ + 6, X0 + 170, Y0 + SZ + 14, NAVY, 1.2);
      s += T(X0 + 56, Y0 + SZ + 25, '0', GRAY, 8, 700, 'middle') + T(X0 + 113, Y0 + SZ + 25, '0.5', GRAY, 8, 700, 'middle') + T(X0 + 170, Y0 + SZ + 25, '1 km', GRAY, 8, 700, 'middle');
      s += T(X0 + 22, Y0 + 20, '河流', BLUE, 9, 800);
      s += T(X0 + 20, roadY(X0 + 20) - 7, '交通干线', GRAY, 8.4, 700);
      /* 右侧精确数据面板 */
      var rx = 270, dens = N / 4;
      s += B(rx, 58, 256, 64, '#eef5ff', BLUE, 1.4, 8);
      s += T(rx + 12, 76, '划定统计范围（方形样区）', BLUE, 10.5, 800);
      s += T(rx + 12, 100, '2 km × 2 km = 4 km²', NAVY, 15, 800);
      s += T(rx + 12, 115, '每格边长 0.5 km、面积 0.25 km²（共 16 格）', GRAY, 8.8, 600);
      s += B(rx, 130, 256, 88, '#fffaf2', ORANGE, 1.4, 8);
      s += T(rx + 12, 149, '逐栋精确计数（图中上方圆圈内为栋号）', ORANGE, 9.6, 800);
      s += T(rx + 12, 175, '房屋总数 N = ' + N + ' 栋', NAVY, 14, 800);
      s += T(rx + 12, 200, '密度 = ' + N + ' ÷ 4 = ' + fmt(dens, 2) + ' 栋/km²', RED, 12.5, 800);
      s += B(rx, 226, 256, 56, '#f3faf1', GREEN, 1.2, 8);
      s += T(rx + 12, 244, '当前形态：' + (kind === 0 ? '平原团块状' : '沿交通线 / 河谷带状'), GREEN, 10.5, 800);
      s += T(rx + 12, 263, kind === 0 ? '地形平坦开阔，房屋向中心集中连片' : '受河谷或交通线约束，沿线路延伸分布', GRAY, 9, 600);
      s += NOTE(rx, 290, 256, 38, [['单位提醒', '栋/km² = 房屋栋数 ÷ 样区面积（km²）', RED, 9]]);
      return SVG(s);
    }
    setModel('geo-j33', {
      params: params,
      calc: function (v) {
        var N = Math.round(clamp(v.t, 4, 30)), kind = Math.round(clamp(v.shape || 0, 0, 1));
        return { N: N, area: 4, dens: N / 4, shape: kind, shapeName: kind === 0 ? '平原团块状' : '河谷/交通线带状' };
      },
      draw: draw,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>划定统计面积</b>', '边长 2 km × 2 km = <b>4 km²</b>（0.5 km 网格，共 16 格）') +
          kv('<b>范围内房屋总数</b>', '图中画出 ' + c.N + ' 栋小屋（编号 1～' + c.N + '），实际读数就是 <b>' + c.N + ' 栋</b>') +
          kv('<b>房屋建筑密度</b>', 'N / S = ' + c.N + ' ÷ 4 = <b>' + fmt(c.dens, 2) + ' 栋/km²</b>（精确计算结果）') +
          kv('聚落平面形态', c.shapeName) +
          kv('形成条件', '地形平坦、气候适宜、水源充足、交通便利、土壤肥沃；河流交汇处与河口易形成大聚落') +
          kv('表述规范', '密度必须同时说明统计面积；本图已明确划定 4 km² 范围，且图内房屋数与栋数严格 1:1');
      },
      hint: '拖动「房屋栋数」可观察 4 km² 样区内栋数与栋号一一对应；切换形态按钮比较团块状与带状布局。'
    });
    /* geo/bio 通用 tick 已提供 _t（驱动河水流动），此处保留轻量推进 */
    ensureTick(byId('geo-j33'));
  })();

  /* ---------- 3. geo-j10 经纬线：取消「显现比例%」假滑块，改为「显示经线 / 显示纬线」开关 ---------- */
  (function () {
    var sph = V.sph, EARTH3 = V.EARTH3, movingDotAlong = V.movingDotAlong;
    function graticule(cx, cy, R, rotLon, rotLat, lonOn, latOn) {
      var s = '', lo, la, p, pts, i, started;
      if (lonOn) {
        for (lo = -180; lo < 180; lo += 30) {
          pts = []; started = false;
          for (la = -88; la <= 88; la += 3) {
            p = sph(lo, la, rotLon, rotLat, cx, cy, R);
            if (p[2] >= -0.01) pts.push([p[0], p[1]]); else pts.push(null);
          }
          /* 按可见连续段画路径，保证极区闭合准确 */
          var d = '', pen = false;
          for (i = 0; i < pts.length; i++) {
            if (pts[i]) { d += (pen ? ' L ' : ' M ') + n(pts[i][0], 1) + ' ' + n(pts[i][1], 1); pen = true; }
            else pen = false;
          }
          s += PATH(d, 'none', lo === 0 ? GOLD : PURPLE, lo === 0 ? 2.5 : 1.4);
        }
      }
      if (latOn) {
        for (la = -60; la <= 60; la += 30) {
          var d2 = '', pen2 = false;
          for (lo = -180; lo <= 180; lo += 3) {
            p = sph(lo, la, rotLon, rotLat, cx, cy, R);
            if (p[2] >= -0.01) { d2 += (pen2 ? ' L ' : ' M ') + n(p[0], 1) + ' ' + n(p[1], 1); pen2 = true; }
            else pen2 = false;
          }
          s += PATH(d2, 'none', la === 0 ? ORANGE : GREEN, la === 0 ? 3 : 1.4);
        }
      }
      return s;
    }
    var params = [
      { key: 'spin', label: '地球仪视角转动（经度偏移）', min: -90, max: 90, step: 5, def: 20, unit: '°' },
      { key: 'lonOn', label: '显示经线（紫线，金色为本初子午线）', type: 'toggle', def: true, onText: '显示', offText: '隐藏' },
      { key: 'latOn', label: '显示纬线（绿线，橙色为赤道）', type: 'toggle', def: true, onText: '显示', offText: '隐藏' }
    ];
    function draw(v) {
      var spin = clamp(v.spin || 0, -90, 90), lonOn = v.lonOn !== false && v.lonOn !== 0, latOn = v.latOn !== false && v.latOn !== 0;
      var t = v._t || 0, cx = 142, cy = 146, R = 78;
      var s = HEAD('地球仪上的经纬线', '横纬竖经：经线是连接两极的半圆（等长、指南北）；纬线是与赤道平行的圆圈（赤道最长、指东西）');
      s += EARTH3({ cx: cx, cy: cy, R: R, rotLon: spin, rotLat: 14, land: true, grid: false, glow: false, bands: false, axis: true, t: t });
      s += graticule(cx, cy, R - 0.6, spin, 14, lonOn, latOn);
      /* 经线圈条数/纬线周长对比卡片 */
      s += B(268, 58, 258, 108, '#f8f5ff', PURPLE, 1.2, 8);
      s += T(280, 76, '经线（子午线）形状与长度', PURPLE, 10.5, 800);
      s += C(300, 116, 30, 'none', PURPLE, 2.2) + EL(300, 116, 15, 30, 'none', PURPLE, 1.4) + EL(300, 116, 7, 30, 'none', PURPLE, 1.2) + L(268, 116, 332, 116, LGRAY, 0.8);
      s += T(340, 98, '① 都是半圆，交于南、北两极', PURPLE, 9.4, 800);
      s += T(340, 115, '② 所有经线长度相等（约 2 万 km）', GRAY, 9, 700);
      s += T(340, 132, '③ 画 12 条经线（间隔 30°）', PURPLE, 8.8, 700);
      s += T(340, 150, '0° 经线＝本初子午线（金色线）', GOLD, 8.8, 800);
      s += B(268, 174, 258, 102, '#f3fbf5', GREEN, 1.2, 8);
      s += T(280, 192, '纬线长度比较（精确比例 Lφ / L赤道 = cos φ）', GREEN, 10, 800);
      var lats = [[0, '0°（赤道）', '#e8592a'], [30, '30°', '#3d9b52'], [60, '60°', '#177f79']];
      lats.forEach(function (q, idx) {
        var yy = 210 + idx * 20, full = 108, w = full * Math.cos(q[0] * RAD);
        if (latOn) {
          s += L(278 + (full - w) / 2, yy, 278 + (full + w) / 2, yy, q[2], idx === 0 ? 3.2 : 2.2);
          s += T(392, yy + 3.5, 'φ=' + q[0] + '°：赤道的 ' + Math.round(Math.cos(q[0] * RAD) * 100) + '%（cos=' + fmt(Math.cos(q[0] * RAD), 2) + '）', GRAY, 8.1, 700);
        }
      });
      if (!latOn) s += T(280, 236, '纬线当前已隐藏——打开「显示纬线」开关查看', GRAY, 9.2, 700);
      s += T(280, 268, '纬线圈互相平行；越靠近两极周长越短', GREEN, 9, 800);
      s += NOTE(24, 282, 502, 46, [
        ['当前显示', (lonOn ? '经线开（12 条，间隔 30°）' : '经线关') + '；' + (latOn ? '纬线开（含赤道）' : '纬线关') + '；自转方向自西向东（紫色箭头沿赤道向东）', BLUE, 9.4],
        ['易错', '东西半球分界是 20°W 与 160°E，不是 0° 与 180° 经线', RED, 9.4]
      ]);
      /* 自西向东自转方向箭头（沿赤道可见弧向东，PURPLE） */
      var eqd = '', pen = false;
      for (var lo = -180; lo <= 180; lo += 3) {
        var pe = sph(lo, 0, spin, 14, cx, cy, R + 2);
        if (pe[2] >= 0.12) { eqd += (pen ? ' L ' : ' M ') + n(pe[0], 1) + ' ' + n(pe[1], 1); pen = true; } else pen = false;
      }
      if (eqd) s += movingDotAlong(eqd, PURPLE, t, 0.22, 2.2);
      s += T(cx, 260, '自西向东自转（沿赤道轨迹）', PURPLE, 9.2, 800, 'middle');
      return SVG(s);
    }
    setModel('geo-j10', {
      params: params,
      calc: function (v) { return { spin: v.spin || 0, lonOn: v.lonOn !== false && v.lonOn !== 0, latOn: v.latOn !== false && v.latOn !== 0 }; },
      draw: draw,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('经线', '半圆、全部等长、相交于南北两极、指示南北方向') + kv('纬线', '圆圈、互相平行、赤道最长，长度 Lφ = L赤道·cos φ，指示东西方向') +
          kv('当前开关与视角', (c.lonOn ? '经线显示（12 条）' : '经线隐藏') + '；' + (c.latOn ? '纬线显示' : '纬线隐藏') + '；视角转动 ' + n(c.spin, 0) + '°') +
          kv('特殊线', '0° 纬线＝赤道（最长纬线）；0° 经线＝本初子午线；东西半球以 20°W 和 160°E 划分');
      }
    });
  })();

  /* ---------- 4. bio-j16 开花与传粉：旋转花瓣（修正椭圆角度参数误用）+ 花粉管萌发 + 方式选项按钮 ---------- */
  (function () {
    function rotEL(x, y, rx, ry, deg, fill, stroke, w) {
      return '<ellipse cx="' + n(x, 1) + '" cy="' + n(y, 1) + '" rx="' + n(rx, 1) + '" ry="' + n(ry, 1) +
        '" transform="rotate(' + n(deg, 1) + ' ' + n(x, 1) + ' ' + n(y, 1) + ')" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + w + '"/>';
    }
    function flower(cx, cy, sc, vivid) {
      var q = '', i;
      q += L(cx, cy + 30 * sc, cx, cy + 72 * sc, GREEN, 3.4 * sc);
      /* 叶片 */
      q += rotEL(cx - 12 * sc, cy + 52 * sc, 12 * sc, 5 * sc, -28, '#7ec47a', GREEN, 1.2 * sc);
      q += rotEL(cx + 13 * sc, cy + 58 * sc, 12 * sc, 5 * sc, 28, '#7ec47a', GREEN, 1.2 * sc);
      /* 花瓣 6 片：沿径向旋转椭圆，组成真正的放射状花冠 */
      for (i = 0; i < 6; i++) {
        var a = i * TAU / 6 - Math.PI / 2, deg = a * 180 / Math.PI;
        var px = cx + 30 * sc * Math.cos(a), py = cy + 6 * sc + 24 * sc * Math.sin(a);
        q += rotEL(px, py, 22 * sc, 12.5 * sc, deg, vivid ? '#ffcfda' : '#ffe6ec', RED, 1.2 * sc);
        q += rotEL(cx + 24 * sc * Math.cos(a), cy + 6 * sc + 18 * sc * Math.sin(a), 11 * sc, 5 * sc, deg, 'rgba(255,255,255,.55)', 'none', 0);
      }
      /* 萼片与花托 */
      q += PATH('M ' + n(cx - 16 * sc, 1) + ' ' + n(cy + 22 * sc, 1) + ' Q ' + n(cx, 1) + ' ' + n(cy + 38 * sc, 1) + ' ' + n(cx + 16 * sc, 1) + ' ' + n(cy + 22 * sc, 1), '#8fd189', GREEN, 1.5 * sc);
      if (vivid) q += C(cx, cy + 18 * sc, 4.5 * sc, GOLD, ORANGE, 0.9);
      /* 雌蕊：柱头、花柱、子房与胚珠 */
      q += L(cx, cy - 8 * sc, cx, cy + 24 * sc, GREEN, 3 * sc);
      q += EL(cx, cy - 11 * sc, 9 * sc, 5 * sc, '#d4f2cb', GREEN, 1.5 * sc);
      q += EL(cx, cy + 25 * sc, 13 * sc, 10 * sc, '#d8efd2', GREEN, 1.4 * sc);
      q += C(cx - 4 * sc, cy + 25 * sc, 2.4 * sc, '#ffe6c8', ORANGE, 0.7) + C(cx + 4 * sc, cy + 26 * sc, 2.4 * sc, '#ffe6c8', ORANGE, 0.7);
      /* 雄蕊 4 枚：花丝 + 花药 */
      [-1, 1].forEach(function (d, idx) {
        q += L(cx + d * 6 * sc, cy + 14 * sc, cx + d * 23 * sc, cy - 14 * sc, GREEN, 1.8 * sc);
        q += L(cx + d * 4 * sc, cy + 16 * sc, cx + d * 15 * sc, cy - 10 * sc, GREEN, 1.3 * sc);
        q += rotEL(cx + d * 24 * sc, cy - 17 * sc, 7 * sc, 4.5 * sc, -15 * d, GOLD, ORANGE, 1.2 * sc);
        q += rotEL(cx + d * 16 * sc, cy - 13 * sc, 5.5 * sc, 3.5 * sc, -10 * d, GOLD, ORANGE, 1 * sc);
      });
      return q;
    }
    function bee(x, y, t) {
      var q = '', wing = 4 + 4 * Math.abs(Math.sin(t * 18));
      q += rotEL(x - 9, y - wing - 3, 10, Math.max(3, wing), -24, 'rgba(190,225,255,.82)', BLUE, 0.9);
      q += rotEL(x + 2, y - wing - 3, 10, Math.max(3, wing), 18, 'rgba(190,225,255,.82)', BLUE, 0.9);
      q += EL(x, y, 15, 9, '#ffd34d', NAVY, 1.3);
      q += L(x - 4, y - 8, x - 4, y + 8, NAVY, 2.8) + L(x + 4, y - 8, x + 4, y + 8, NAVY, 2.8);
      q += C(x + 12, y - 2, 4.2, NAVY, '#fff', 0.7);
      q += L(x + 15, y - 4, x + 22, y - 9, NAVY, 1.1) + L(x + 15, y, x + 22, y - 1, NAVY, 1.1);
      q += L(x - 6, y + 8, x - 10, y + 14, NAVY, 1.1) + L(x + 2, y + 8, x + 1, y + 14, NAVY, 1.1);
      q += C(x - 9, y + 6, 3.4, GOLD, ORANGE, 0.7) + C(x + 7, y + 7, 3.2, GOLD, ORANGE, 0.7);
      return q;
    }
    var params = [{ key: 'k', label: '传粉方式（点击切换）', type: 'choice', def: 0,
      options: [{ label: '自花传粉', v: 0 }, { label: '异花传粉（昆虫传粉）', v: 1 }] }];
    function draw(v) {
      var self = !(v.k == 1 || v.k === true), t = v._t || 0;
      var s = HEAD('开花与传粉：完整花结构与传粉过程', self ? '自花传粉：同一朵花的花药开裂，花粉落到同一朵花的柱头上' : '异花传粉（虫媒）：蜜蜂从花 A 花药沾附花粉，飞到花 B 并把花粉带到柱头');
      s += flower(176, 150, 1.12, !self);
      s += T(138, 112, '花药（雄蕊）', GOLD, 9.4, 800, 'middle');
      s += T(176, 126, '柱头', GREEN, 9.4, 800, 'middle');
      s += T(176, 232, '子房（内含胚珠）', GREEN, 9.4, 800, 'middle');
      var u = ((t * 0.24) % 1 + 1) % 1;
      if (self) {
        /* 自花：花药花粉落向自身柱头 */
        for (var k = 0; k < 3; k++) {
          var uu = (u + k / 3) % 1;
          var sx = 146 + (176 - 146) * uu, sy = 130 + (138 - 130) * uu + Math.sin(uu * Math.PI) * (-8);
          var sx2 = 206 + (176 - 206) * uu, sy2 = 130 + (138 - 130) * uu + Math.sin(uu * Math.PI) * (-8);
          s += C(sx, sy, 3.2, GOLD, ORANGE, 0.8) + C(sx2, sy2, 3.2, GOLD, ORANGE, 0.8);
        }
        s += flowArrow(144, 122, 171, 135, ORANGE, 2) + flowArrow(208, 122, 181, 135, ORANGE, 2);
      } else {
        s += flower(60, 152, 0.62, true) + flower(292, 152, 0.62, true);
        /* 两朵完整花重画在左右，中央大图标主要结构？不，保持主花左侧+右侧两花可能拥挤。
           改布局：上方主花展示解剖（仅自花模式用），异花模式画左右两朵大花+蜜蜂。 */
        return drawCross(t, flower, bee, s0Head());
      }
      /* 右侧结构图与底部说明 */
      s += B(300, 68, 224, 198, '#f8fcf7', '#c7e0c7', 1.1, 8);
      s += T(312, 88, '花的主要结构（解剖位置图）', GREEN, 10.5, 800);
      s += L(328, 122, 328, 198, GREEN, 3.2) + EL(328, 117, 11, 6, '#d4f2cb', GREEN, 1.5) + EL(328, 205, 15, 11, '#d8efd2', GREEN, 1.5);
      s += T(348, 118, '柱头：表面有黏液，接受花粉', GREEN, 9.2, 800);
      s += T(348, 156, '花柱：花粉管由此向下生长', GREEN, 9.2, 800);
      s += T(348, 206, '子房：胚珠完成受精后发育成种子', GREEN, 9.2, 800);
      s += L(408, 166, 428, 126, GREEN, 2) + EL(430, 122, 8, 5.5, GOLD, ORANGE, 1.2);
      s += T(414, 184, '花丝', GRAY, 8.8, 700) + T(436, 116, '花药', GOLD, 9.2, 800);
      s += T(312, 232, '雄蕊＝花药＋花丝；雌蕊＝柱头＋花柱＋子房', ORANGE, 9, 800);
      s += T(312, 250, '一朵花最主要的结构是雄蕊和雌蕊（花蕊）', RED, 9.4, 800);
      /* 花粉管萌发示意（自花完成传粉后的下一步，标注传粉≠受精） */
      s += NOTE(24, 282, 502, 46, [
        ['传粉完成', '花粉落到柱头（上一步已完成）；随后柱头萌发花粉管，精子与卵细胞结合才是受精', GREEN, 9.4],
        ['易错', '传粉 ≠ 受精；自花传粉不依赖昆虫或风，异花传粉需要媒介（昆虫或风）', RED, 9.4]
      ]);
      return SVG(s);
    }
    function s0Head() { return HEAD('开花与传粉：异花传粉（虫媒花）', '蜜蜂访花过程：① 在花 A 花药处沾附花粉 → ② 携粉飞行 → ③ 落到花 B 柱头 → ④ 柱头萌发花粉管'); }
    function drawCross(t, flowerFn, beeFn, headHtml) {
      var s = headHtml;
      s += flowerFn(122, 158, 1.08, true) + flowerFn(414, 158, 1.08, true);
      s += T(122, 244, '花 A（花粉供应方）', GRAY, 9.8, 800, 'middle') + T(414, 244, '花 B（接受花粉方）', GRAY, 9.8, 800, 'middle');
      s += T(80, 120, '花药', GOLD, 9, 800) + T(402, 130, '柱头', GREEN, 9, 800);
      var x0 = 102, y0 = 140, x1 = 410, y1 = 146;
      function bz(q) {
        var mx = 258, my = 62;
        return [(1 - q) * (1 - q) * x0 + 2 * (1 - q) * q * mx + q * q * x1,
          (1 - q) * (1 - q) * y0 + 2 * (1 - q) * q * my + q * q * y1];
      }
      var d = '', k;
      for (k = 0; k <= 30; k++) { var p = bz(k / 30); d += (k ? ' L ' : 'M ') + n(p[0], 1) + ' ' + n(p[1], 1); }
      s += PATH(d, 'none', 'rgba(232,89,42,.42)', 1.8, true);
      var pa = bz(0.08), pb = bz(0.18);
      s += flowArrow(pa[0], pa[1], pb[0], pb[1], ORANGE, 2.4);
      var u = ((t * 0.2) % 1 + 1) % 1, pos = bz(u);
      /* 花粉粒沾附在蜜蜂身上（飞行前半程携带） */
      s += beeFn(pos[0], pos[1], t);
      if (u > 0.45) {
        var fall = clamp((u - 0.45) / 0.45, 0, 1);
        s += C(pos[0] + (x1 - pos[0]) * fall * 0.5, pos[1] + (y1 - pos[1]) * fall + 4, 3.2, GOLD, ORANGE, 0.8);
      }
      if (u > 0.8) {
        var g = (u - 0.8) / 0.2, len = 26 * g;
        s += L(x1, y1, x1, y1 + len, GREEN, 2) + T(x1 - 6, y1 + 34, '花粉管萌发', GREEN, 9, 800, 'end');
      }
      s += T(270, 62, '蜜蜂飞行携粉轨迹（方向：花 A → 花 B）', ORANGE, 10, 800, 'middle');
      s += NOTE(24, 282, 502, 46, [
        ['虫媒花特点', '花大色艳、有蜜腺分泌花蜜与香气；花粉较大且有黏性，易粘在昆虫体表', ORANGE, 9.4],
        ['对比风媒花', '花小、无蜜腺与鲜艳花冠，花粉轻而多、柱头分叉有黏液（教材对比）', BLUE, 9.4]
      ]);
      return SVG(s);
    }
    var m = setModel('bio-j16', {
      params: params,
      calc: function (v) { var self = !(v.k == 1 || v.k === true); return { self: self, name: self ? '自花传粉' : '异花传粉（昆虫传粉）', agent: self ? '同一朵花的花粉落到自身柱头上' : '借助昆虫把花粉从一朵花传到另一朵花的柱头' }; },
      draw: draw,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>传粉方式</b>', '<b>' + c.name + '</b>：' + c.agent) +
          kv('花的主要结构', '<b>雄蕊（花药、花丝）</b>和<b>雌蕊（柱头、花柱、子房）</b>，与果实和种子的形成有直接关系') +
          kv('虫媒花适应', '花大色艳、有香气和蜜腺；花粉有黏性；风媒花则花粉多而轻、柱头分叉有黏液') +
          kv('易错辨析', '传粉＝花粉从花药落到柱头；受精＝精子与卵细胞融合。先有传粉，后完成受精');
      }
    });
    if (m) ensureTick(m);
  })();

  /* ---------- 5. geo-j29 大气受热过程：白天/夜晚按钮 + 云量决定云体与辐射通量 W/m² ---------- */
  (function () {
    var params = [
      { key: 'day', label: '时段（白天有太阳短波，夜晚只有长波）', type: 'choice', def: 1, options: [{ label: '白天', v: 1 }, { label: '夜晚', v: 0 }] },
      { key: 'cloud', label: '云量（天空被云覆盖的比例）', min: 0, max: 100, step: 5, def: 40, unit: '%' }
    ];
    function flux(v) {
      var f = v.cloud / 100, isDay = v.day == 1 || v.day === true;
      var S_in = 600, S_ref = Math.round(600 * (0.2 + 0.4 * f)), S_g = S_in - S_ref;
      if (!isDay) { S_ref = 0; S_g = 0; }
      var L_up = isDay ? 320 : 240;            /* 地面长波辐射（典型地表温度估算） */
      var L_down = Math.round(210 + 130 * f);   /* 大气逆辐射：云/水汽/温室气体越多越强 */
      var net = S_g + L_down - L_up;            /* 地面净辐射收支：>0 增温，<0 降温 */
      return { isDay: isDay, f: f, S_in: S_in, S_ref: S_ref, S_g: S_g, L_up: L_up, L_down: L_down, net: net };
    }
    function cloudPuff(cx, cy, sc, op) {
      return '<g opacity="' + n(op, 2) + '">' +
        C(cx - 24 * sc, cy + 4 * sc, 15 * sc, '#ffffff', '#c4d2e0', 1) +
        C(cx, cy - 4 * sc, 22 * sc, '#ffffff', '#c4d2e0', 1) +
        C(cx + 25 * sc, cy + 4 * sc, 16 * sc, '#ffffff', '#c4d2e0', 1) +
        EL(cx, cy + 12 * sc, 40 * sc, 11 * sc, '#ffffff', '#c4d2e0', 1) + '</g>';
    }
    function wavyUp(x, y0, y1, col, w) {
      var d = '', yy, k = 0;
      for (yy = y0; yy >= y1; yy -= 6) d += (yy === y0 ? 'M ' : ' L ') + n(x + ((k++ % 2) ? -4 : 4), 1) + ' ' + yy;
      return PATH(d, 'none', col, w) + flowArrow(x, y1 + 10, x, y1, col, w);
    }
    function badge(x, y, num, col) {
      return C(x, y, 7.5, '#ffffff', col, 1.5) + T(x, y + 3.3, String(num), col, 9.5, 800, 'middle');
    }
    function draw(v) {
      var c = flux(v), f = c.f, i;
      var skyId = c.isDay ? 'g29day' : 'g29night';
      var sky = c.isDay ? linear(skyId, 0, 0, 0, 100, [[0, '#8ec8ff'], [100, '#e6f3ff']]) :
        linear(skyId, 0, 0, 0, 100, [[0, '#10203f'], [100, '#294878']]);
      var s = DEFS(sky) + '<rect x="20" y="52" width="336" height="226" rx="8" fill="url(#' + skyId + ')"/>';
      s += HEAD('大气受热过程：三段辐射能量传递', c.isDay ? '白天：太阳短波射向地面，地面吸收升温后放长波，大气逆辐射返还热量' : '夜晚：没有太阳短波！只有地面长波散热与大气逆辐射保温（编号①~④对应右侧图例）');
      var t = v._t || 0;
      if (!c.isDay) {
        var rnd = mulberry(77);
        for (i = 0; i < 30; i++) s += C(26 + rnd() * 322, 56 + rnd() * 64, 0.8 + rnd() * 1.1, 'rgba(255,244,190,' + (0.45 + 0.55 * Math.abs(Math.sin(t * 1.5 + i))).toFixed(2) + ')', 'none', 0);
        s += C(58, 86, 18, '#ffe98a', 'none', 0) + C(64, 81, 16, '#172c52', 'none', 0) + T(58, 116, '夜间无太阳直射', '#e8f0ff', 8.8, 800, 'middle');
      } else {
        s += C(56, 86, 26, 'rgba(255,210,60,.25)', 'none', 0) + C(56, 86, 17, '#ffd43b', ORANGE, 1.6);
        for (i = 0; i < 8; i++) { var a = i * TAU / 8 + t * 0.2; s += L(56 + 21 * Math.cos(a), 86 + 21 * Math.sin(a), 56 + 26 * Math.cos(a), 86 + 26 * Math.sin(a), GOLD, 1.5); }
      }
      /* 大气层顶线 */
      s += T(352, 62, '大气层顶', c.isDay ? NAVY : '#e8f0ff', 8.8, 700, 'end');
      s += L(24, 64, 352, 64, c.isDay ? 'rgba(30,60,110,.28)' : 'rgba(200,220,255,.28)', 1, true);
      /* 地面与地表植被 */
      s += PATH('M 20 232 Q 110 222 200 230 Q 286 236 356 226 L 356 278 L 20 278 Z', '#8b6d4b', '#5e472e', 1.4);
      s += PATH('M 20 232 Q 110 222 200 230 Q 286 236 356 226 L 356 236 Q 286 246 200 240 Q 110 232 20 242 Z', '#6ea957', 'none', 0);
      /* 云团（数量与大小随云量变化） */
      var clouds = Math.round(f * 5);
      if (clouds > 0) {
        var bx = [92, 168, 246, 318, 206];
        for (i = 0; i < clouds; i++) s += cloudPuff(bx[i], 110 + (i % 2) * 8, 0.66 + f * 0.3, 0.68 + 0.3 * f);
      } else s += T(190, 112, '晴空少云', c.isDay ? BLUE : '#d5e3ff', 10, 700, 'middle');

      /* ① 太阳短波（白天）：两条黄色向下箭头，编号徽标在线侧 */
      if (c.isDay) {
        s += flowArrow(104, 108, 138, 220, GOLD, 2.2 + c.S_g / 130);
        s += flowArrow(120, 106, 154, 220, GOLD, 1.6 + c.S_g / 160);
        s += badge(154, 166, 1, '#b57000');
        if (c.S_ref > 8) {
          /* ② 云反射：向上回大气层外箭头 */
          s += flowArrow(186, 98, 162, 68, '#e59a00', 1.5 + c.S_ref / 90);
          s += badge(188, 78, 2, '#b57000');
        }
      }
      /* ③ 地面长波（红色波浪上升箭头） */
      function wavy(x, y0, y1, w) {
        var d = '', k = 0;
        for (var yy = y0; yy >= y1; yy -= 7) d += (yy === y0 ? 'M ' : ' L ') + n(x + ((k++ % 2) ? -3.5 : 3.5), 1) + ' ' + yy;
        return PATH(d, 'none', '#d9381e', w);
      }
      s += wavy(236, 228, 128, 2 + c.L_up / 130) + flowArrow(236, 136, 236, 126, RED, 2.2);
      s += wavy(252, 228, 132, 1.6 + c.L_up / 150) + flowArrow(252, 140, 252, 130, RED, 1.8);
      s += badge(268, 164, 3, RED);
      /* ④ 大气逆辐射（橙色向下箭头） */
      s += flowArrow(310, 122, 310, 222, ORANGE, 1.8 + c.L_down / 110);
      s += flowArrow(326, 122, 326, 222, ORANGE, 1.4 + c.L_down / 140);
      s += badge(336, 174, 4, ORANGE);

      /* 右侧图例与通量数值（不压任何箭头） */
      var lx = 364, lw = 164;
      s += B(lx, 54, lw, 222, '#ffffff', '#c3d4ea', 1.2, 8);
      s += T(lx + 10, 72, '辐射通量对照（W/m²）', NAVY, 10.5, 800);
      function item(num, name, val, col, y) {
        var o = badge(lx + 16, y - 4, num, col) + T(lx + 30, y - 5, name, GRAY, 9.2, 700);
        o += T(lx + 30, y + 12, (!c.isDay && (num === 1 || num === 2)) ? '0 W/m²' : fmt(val, 0) + ' W/m²', col, 11.5, 800);
        return o;
      }
      s += item(1, '① 太阳短波到地面', c.S_g, '#b57000', 96);
      s += item(2, '② 云反射削弱短波', c.S_ref, '#d98c00', 136);
      s += item(3, '③ 地面长波向上', c.L_up, RED, 176);
      s += item(4, '④ 大气逆辐射向下', c.L_down, ORANGE, 216);
      s += B(lx + 8, 236, lw - 16, 34, c.net > 0 ? '#fff1ec' : '#edf5ff', c.net > 0 ? ORANGE : BLUE, 1, 5);
      s += T(lx + 14, 249, '净辐射 ' + (c.net > 0 ? '+' : '') + c.net + ' W/m²', c.net > 0 ? RED : BLUE, 10, 800);
      s += T(lx + 14, 263, c.net > 0 ? '地面热量净收入→升温' : '地面热量净支出→降温', GRAY, 8.6, 700);
      s += NOTE(24, 282, 502, 46, [
        ['估算基准', '典型辐射收支简化模型：白天晴天入射 600 W/m²、地面长波 320（夜 240）、大气逆辐射 210＋130×云量', GRAY, 9],
        ['学生要点', '太阳短波暖地面 → 地面长波暖大气 → 大气逆辐射还大地；夜间云多逆辐射强，故降温慢', BLUE, 9.4]
      ]);
      return SVG(s);
    }
    setModel('geo-j29', {
      params: params,
      calc: function (v) { return flux(v); },
      draw: draw,
      readouts: function (v) {
        var c = flux(v);
        return kv('<b>当前时段与云量</b>', (c.isDay ? '白天（有太阳短波）' : '夜晚（无太阳短波）') + '，云量 <b>' + v.cloud + '%</b>') +
          (c.isDay ? kv('太阳短波收支', '入射 ' + c.S_in + ' W/m² − 云与大气反射 ' + c.S_ref + ' = 到达地面 <b>' + c.S_g + ' W/m²</b>') : kv('太阳短波', '<b>0 W/m²</b>（夜间太阳位于地平线以下，无直接太阳辐射到达地面）')) +
          kv('长波辐射收支', '地面长波向上 ' + c.L_up + ' W/m²；大气逆辐射向下 <b>' + c.L_down + ' W/m²</b>') +
          kv('<b>地面净辐射</b>', '（' + c.S_g + ' + ' + c.L_down + '）− ' + c.L_up + ' = <b>' + (c.net > 0 ? '+' : '') + c.net + ' W/m²</b> → ' + (c.net > 0 ? '热量净收入，地面趋于增温' : '热量净支出，地面趋于降温')) +
          kv('易错辨析', '近地面大气直接热源是地面（地面长波），不是太阳；夜间云多降温慢是大气逆辐射保温增强所致');
      },
      hint: '点击「白天 / 夜晚」按钮，夜间太阳与直射箭头消失；拖动「云量」观察云层厚薄、反射短波与大气逆辐射箭头粗细同步变化。'
    });
    ensureTick(byId('geo-j29'));

    /* geo-s23 大气受热辐射收支：复用同一能量收支场景但更突出百分比分配条（与自身 calc 严格一致） */
    function s23Calc(v) {
      var f = v.cloud / 100, reflect = 20 + 30 * f, reach = 80 - 30 * f;
      return { f: f, solarIn: 100, reflect: reflect, reach: reach, groundRad: reach, absorb: reach * (0.75 + 0.2 * f), back: reach * (0.35 + 0.45 * f) };
    }
    setModel('geo-s23', {
      calc: s23Calc,
      params: [{ key: 'cloud', label: '云量 / 温室气体含量水平 (%)', min: 0, max: 100, step: 10, def: 40, unit: '%' }],
      draw: function (v) {
        var c = s23Calc(v), t = v._t || 0, f = c.f, i;
        var s = DEFS(linear('s23sky', 0, 0, 0, 100, [[0, '#9cccf8'], [100, '#eef7ff']])) + '<rect x="20" y="52" width="310" height="226" rx="8" fill="url(#s23sky)"/>';
        s += HEAD('大气受热过程（辐射收支图）', '以到达大气上界的太阳辐射为 100 个相对单位；箭头粗细与条形长度严格按数值比例绘制');
        s += C(52, 82, 17, '#ffd43b', ORANGE, 1.4);
        s += B(20, 230, 310, 48, '#8b6d4b', '#5e472e', 1) + T(175, 264, '地面（吸收长波后释放地面辐射）', '#fff6e6', 9.2, 800, 'middle');
        var cn = Math.max(1, Math.round(f * 4));
        for (i = 0; i < cn; i++) s += cloudPuff(96 + i * 62, 108, 0.7, 0.75);
        function bdg(x, y, num, col) { return C(x, y, 7, '#fff', col, 1.4) + T(x, y + 3, String(num), col, 9, 800, 'middle'); }
        /* ① 太阳短波向下 */
        s += flowArrow(72, 96, 146, 222, GOLD, 2.4 + 0.022 * 100);
        s += bdg(128, 166, 1, '#b57000');
        /* ② 反射削弱向上 */
        s += flowArrow(212, 98, 184, 68, '#d98c00', 1.2 + c.reflect * 0.05);
        s += bdg(220, 78, 2, '#b57000');
        /* ③ 地面长波向上 */
        s += flowArrow(258, 226, 258, 130, RED, 1.2 + c.groundRad * 0.04);
        s += bdg(274, 178, 3, RED);
        /* ④ 大气逆辐射向下 */
        s += flowArrow(84, 128, 84, 220, ORANGE, 1.2 + c.back * 0.06);
        s += bdg(62, 178, 4, ORANGE);
        /* 右侧定量条 */
        var bx = 342, bwMax = 172;
        s += B(bx - 8, 58, 192, 220, '#f8fbff', '#c3d6ee', 1.2, 8);
        s += T(bx + 4, 76, '辐射通量定量条（相对单位）', NAVY, 10, 800);
        function bar(label, val, col, y, maxV) {
          var w = bwMax * clamp(val / maxV, 0, 1);
          return T(bx, y, label, GRAY, 9.2, 700) + T(bx + bwMax, y, fmt(val, 1), col, 9.6, 800, 'end') +
            B(bx, y + 4, bwMax, 12, '#e9eef6', 'none', 0, 3) + B(bx, y + 4, Math.max(2, w), 12, col, 'none', 0, 3);
        }
        s += bar('太阳入射（基准）', c.solarIn, GOLD, 98, 100);
        s += bar('② 反射削弱', c.reflect, '#d98c00', 140, 100);
        s += bar('到达地面', c.reach, BLUE, 182, 100);
        s += bar('④ 大气逆辐射', c.back, ORANGE, 224, 100);
        s += T(bx + 2, 270, '③ 大气吸收地面长波 ' + fmt(c.absorb, 1), PURPLE, 8.8, 800);
        s += NOTE(24, 282, 502, 46, [
          ['收支恒等', '反射削弱 ' + fmt(c.reflect, 1) + ' ＋ 到达地面 ' + fmt(c.reach, 1) + ' ＝ 100（简化相对单位模型，非实测 W/m²）', BLUE, 9.2],
          ['保温原理', '云量 / 温室气体增多 → 大气逆辐射增强 → 把更多热量返还给地面（保温作用加强）', RED, 9.4]
        ]);
        return SVG(s);
      },
      readouts: function (v) {
        var c = this.calc(v);
        return kv('辐射分配（相对单位）', '太阳入射 100 → 反射削弱 <b>' + fmt(c.reflect, 1) + '</b> → 到达地面 <b>' + fmt(c.reach, 1) + '</b>（两者相加恒为 100）') +
          kv('地面与大气', '地面长波辐射 ' + fmt(c.groundRad, 1) + ' → 大气吸收 ' + fmt(c.absorb, 1) + '（水汽、CO₂、云吸收长波）') +
          kv('大气逆辐射', '<b>' + fmt(c.back, 1) + ' 相对单位</b>返还地面保温；云量/温室气体越多，逆辐射越强') +
          kv('单位与模型说明', '此处为教学简化的「相对单位」模型（以入射辐射=100 归一化），不是某地实测 W/m²');
      }
    });
    ensureTick(byId('geo-s23'));
  })();



  /* =====================================================================
     二、地理重点过程模型具象精修（热力环流 / 三力平衡 / 水循环 / 热岛）
     ===================================================================== */

  /* ---------- 6. geo-j30 热力环流：温差驱动气温计、等压面弯曲度、风速与气流粒子 ---------- */
  (function () {
    function paramsCalc(v) {
      var d = clamp(v.diff, 2, 20);
      /* 以 18 ℃ 为平均背景温度，左右对称分布，保证 T右 - T左 = d 精确 */
      return { d: d, tCold: 18 - d / 2, tHot: 18 + d / 2, curve: d * 0.55, speed: d };
    }
    function thermo(x, y, tval, col, name) {
      /* 温度计 0~40 ℃ 映射高度 0~56 px */
      var h = clamp(tval / 40 * 56, 3, 56);
      return B(x - 5, y - 60, 10, 62, '#ffffff', '#6b778c', 1.2, 5) +
        B(x - 2.6, y - 58 + (56 - h), 5.2, h + 6, col, 'none', 0, 2) + C(x, y + 3, 7, col, '#6b778c', 1) +
        T(x + 12, y - 44, name, col, 10, 800) + T(x + 12, y - 28, fmt(tval, 1) + ' ℃', col, 11, 800) +
        T(x - 10, y - 62, '40°', GRAY, 7.5, 600, 'end');
    }
    function draw(v) {
      var c = paramsCalc(v), t = v._t || 0, d = c.d, bend = c.curve;
      var s = HEAD('热力环流：地面冷热不均引起的空气环流', '左冷右热（平均 18 ℃）：热处空气上升、冷处空气下沉；同一高度比较气压高低');
      /* 天空与地表 */
      s += B(24, 56, 492, 206, '#f2f8ff', '#c8d8ee', 1, 8);
      /* 冷处蓝色冷区光晕与热处红色热源光晕 */
      s += EL(116, 246, 62, 24, 'rgba(47,111,237,.14)', 'none', 0) + EL(424, 246, 62, 24, 'rgba(232,89,42,.18)', 'none', 0);
      s += PATH('M 24 250 L 516 250 L 516 262 L 24 262 Z', '#a88458', '#7c5d39', 1.2);
      s += T(270, 259, '地面（热源在右侧：受热空气膨胀上升；冷源在左侧：空气冷却收缩下沉）', '#fff8ee', 8.8, 700, 'middle');
      /* 等压线：近地面冷处凸（向上拱 y 变小）、热处凹；高空相反 */
      var levels = [92, 112, 132, 200, 218, 236], i, x;
      levels.forEach(function (base, idx) {
        var highAlt = idx < 3, dstr = '', start = false;
        for (x = 32; x <= 508; x += 8) {
          var coldBump = -bend * Math.exp(-Math.pow((x - 116) / 58, 2));
          var hotBump = bend * Math.exp(-Math.pow((x - 424) / 58, 2));
          /* 近地面：冷处高压→等压面上凸（向上 y 减）-> coldBump 已负；热处低压→向下凹（y 增）-> hotBump 已正
             高空：热处高空高压→向上凸（y 减），冷处高空低压→向下凹（y 增） */
          var yy = highAlt ? base + (-coldBump) + (-hotBump) : base + coldBump + hotBump;
          dstr += (!start ? 'M ' : ' L ') + n(x, 1) + ' ' + n(yy, 1); start = true;
        }
        s += PATH(dstr, 'none', highAlt ? '#9b8ad0' : '#7aa2d8', 1.1, true);
      });
      s += T(42, 80, '等压面（虚线）', PURPLE, 9.2, 800);
      s += T(272, 80, '高空：热处上方为高压（面向上凸），冷处上方为低压（面向下凹）', PURPLE, 9.2, 800, 'middle');
      /* 环流四支主箭头 */
      var wV = 2.2 + d * 0.13, wH = 2.2 + d * 0.13;
      s += flowArrow(424, 236, 424, 128, RED, wV);          /* 热处上升 */
      s += flowArrow(116, 128, 116, 236, BLUE, wV);         /* 冷处下沉 */
      s += flowArrow(404, 106, 136, 106, PURPLE, wH);       /* 高空 热上空→冷上空 */
      s += flowArrow(138, 232, 402, 232, TEAL, wH);         /* 近地面 冷→热 */
      /* 沿闭合环流路径运动的气流粒子（左下→右下→右上→左上→左下） */
      var corners = [[116, 232], [424, 232], [424, 106], [116, 106]];
      var segLens = [308, 126, 308, 126], totalLen = 868;
      for (i = 0; i < 8; i++) {
        var dist = ((t * (28 + d * 3.2) + i * totalLen / 8) % totalLen), cxp, cyp;
        if (dist < 308) { cxp = 116 + dist; cyp = 232; }
        else if ((dist -= 308) < 126) { cxp = 424; cyp = 232 - dist; }
        else if ((dist -= 126) < 308) { cxp = 424 - dist; cyp = 106; }
        else { dist -= 308; cxp = 116; cyp = 106 + dist; }
        s += C(cxp, cyp, 3.6, '#ffffff', i % 2 ? ORANGE : TEAL, 1.4);
      }
      /* 气压高低标注牌（同高度比较） */
      s += B(68, 200, 44, 24, '#eef4ff', BLUE, 1.2, 5) + T(90, 216, '高压', BLUE, 10, 800, 'middle');
      s += B(452, 200, 44, 24, '#fff0ec', RED, 1.2, 5) + T(474, 216, '低压', RED, 10, 800, 'middle');
      s += B(64, 118, 44, 22, '#f4f0ff', PURPLE, 1.1, 5) + T(86, 133, '低压', PURPLE, 9.5, 800, 'middle');
      s += B(456, 118, 44, 22, '#f4f0ff', PURPLE, 1.1, 5) + T(478, 133, '高压', PURPLE, 9.5, 800, 'middle');
      /* 左右温度计 */
      s += thermo(58, 248, c.tCold, BLUE, '冷处');
      s += thermo(484, 248, c.tHot, RED, '热处');
      s += NOTE(24, 282, 502, 46, [
        ['温差驱动', '左右温差 ΔT = ' + n(d, 1) + ' ℃（左 ' + fmt(c.tCold, 1) + ' ℃，右 ' + fmt(c.tHot, 1) + ' ℃）→ 温差越大，等压面弯曲越明显、环流箭头越粗、粒子流动越快', BLUE, 9.2],
        ['形成链条', '冷热不均 → 垂直升降运动 → 同一水平面气压差 → 水平气压梯度力 → 水平风（近地面 冷处→热处）', RED, 9.4]
      ]);
      return SVG(s);
    }
    setModel('geo-j30', {
      params: [{ key: 'diff', label: '左右地面温差 ΔT (℃)', min: 2, max: 20, step: 2, def: 10, unit: ' ℃' }],
      calc: function (v) { return paramsCalc(v); },
      draw: draw,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>地面温度设定</b>', '冷处 <b>' + fmt(c.tCold, 1) + ' ℃</b>、热处 <b>' + fmt(c.tHot, 1) + ' ℃</b>，精确温差 ΔT = <b>' + n(c.d, 1) + ' ℃</b>') +
          kv('热处（右侧）', '空气受热膨胀上升；近地面形成低压、其正上方高空形成高压') +
          kv('冷处（左侧）', '空气冷却收缩下沉；近地面形成高压、其正上方高空形成低压') +
          kv('水平气流方向', '近地面风：左冷处（高压）→ 右热处（低压）；高空：右热处上空（高压）→ 左冷处上空（低压）') +
          kv('易错辨析', '比较气压高低必须在<b>同一高度</b>；高空等压面凹凸与地面相反；等压面为原理示意');
      }
    });
    ensureTick(byId('geo-j30'));
  })();

  /* ---------- 7. geo-s28 气旋与反气旋：三力精确闭合三角形 + 风向偏角与摩擦力联动 ---------- */
  (function () {
    function calcV(v) {
      var isLow = !(v.low == 1 || v.low === true), f = clamp(v.fric, 0, 100) / 100;
      var alphaDeg = f * 45, a = alphaDeg * RAD, ca = Math.cos(a), sa = Math.sin(a);
      /* 北半球正东点 P：低压地转风向正北 t=(0,-1)、气压梯度力指向中心 g=(-1,0)；
         高压地转风向正南 t=(0,1)、气压梯度力由中心向外 g=(1,0)。 */
      var g = isLow ? [-1, 0] : [1, 0], t = isLow ? [0, -1] : [0, 1];
      var wind = [ca * t[0] + sa * g[0], ca * t[1] + sa * g[1]];
      var cor = [-wind[1], wind[0]]; /* 风向右侧垂直单位向量（北半球地转偏向力方向） */
      return { isLow: isLow, f: f, f100: v.fric, alphaDeg: alphaDeg, ca: ca, sa: sa, g: g, t: t, wind: wind, cor: cor,
        grad: isLow ? '由外围高压指向中心低压' : '由中心高压指向外围低压', spin: isLow ? '逆时针辐合（气旋）' : '顺时针辐散（反气旋）' };
    }
    function draw(v) {
      var c = calcV(v), t = v._t || 0, cx = 110, cy = 166, s = '';
      s += HEAD('北半球' + (c.isLow ? '气旋（低压）' : '反气旋（高压）') + '：近地面三力平衡',
        '左：等压线环流与旋转方向；右：正东点 P 的三力合成（G＋Cor＋Ff＝0，矢量三角形精确闭合）');
      /* 左：等压线与环流图（干净独立） */
      s += B(16, 58, 194, 212, '#fbfcff', '#c9d6e8', 1.2, 8);
      var radii = [24, 42, 60, 78];
      radii.forEach(function (r, i) {
        s += C(cx, cy, r, i === 0 ? (c.isLow ? 'rgba(232,89,42,.1)' : 'rgba(47,111,237,.1)') : 'none', c.isLow ? '#e89179' : '#8fb5e8', 1.2);
      });
      s += C(cx, cy, 17, c.isLow ? '#e8592a' : '#2f6fed', '#fff', 2) + T(cx, cy + 5, c.isLow ? '低' : '高', '#fff', 12, 800, 'middle');
      for (var k = 0; k < 3; k++) {
        var a0 = -0.4 + k * TAU / 3, dirSign = c.isLow ? -1 : 1, a1 = a0 + dirSign * 0.48, r0 = 70;
        s += flowArrow(cx + r0 * Math.cos(a0), cy + r0 * Math.sin(a0), cx + r0 * Math.cos(a1), cy + r0 * Math.sin(a1), c.isLow ? '#e8592a' : '#2f6fed', 2.2);
      }
      /* 研究点 P 标在正东等压线上 */
      s += C(cx + 60, cy, 4, '#1f2a3d', '#fff', 1.2) + T(cx + 64, cy - 8, 'P', '#1f2a3d', 9.5, 800);
      s += T(cx, 80, c.isLow ? '逆时针向中心辐合' : '顺时针向外围辐散', c.isLow ? RED : BLUE, 9.6, 800, 'middle');
      s += T(cx, 260, '正东等压线上取研究点 P（黑点）', GRAY, 8.6, 700, 'middle');

      /* 右：大矢量图，P0 为共同起点 */
      s += B(220, 58, 308, 212, '#ffffff', '#c9d6e8', 1.2, 8);
      s += T(374, 76, '三力矢量合成图（力的大小与方向同比例）', NAVY, 9.6, 800, 'middle');
      var P0x = 366, P0y = 198, LG = 100;
      var G = [c.g[0] * LG, c.g[1] * LG], LC = LG * c.ca, LF = LG * c.sa;
      var Cor = [c.cor[0] * LC, c.cor[1] * LC], Ff = [-c.wind[0] * LF, -c.wind[1] * LF];
      /* 等压线切线虚线 */
      s += L(P0x, 96, P0x, 254, '#94a3b8', 1.1, true) + T(P0x + 4, 98, '等压线切线', GRAY, 8, 700);
      /* 闭合三角形辅助虚线 */
      s += L(P0x + G[0], P0y + G[1], P0x + G[0] + Cor[0], P0y + G[1] + Cor[1], '#cbd5e1', 1, true);
      /* 梯度力 G：紫色 */
      s += flowArrow(P0x, P0y, P0x + G[0], P0y + G[1], PURPLE, 3.2);
      /* 地转偏向力 Cor：从 G 尖端首尾相接（橙色） */
      s += flowArrow(P0x + G[0], P0y + G[1], P0x + G[0] + Cor[0], P0y + G[1] + Cor[1], ORANGE, 2.8);
      /* 摩擦力 Ff：从 Cor 尖端回到 P（绿色） */
      s += flowArrow(P0x + G[0] + Cor[0], P0y + G[1] + Cor[1], P0x + G[0] + Cor[0] + Ff[0], P0y + G[1] + Cor[1] + Ff[1], GREEN, 2.8);
      /* 风向 V：从 P0 画出（青色粗箭头） */
      var LV = 78 * c.ca + 10;
      s += flowArrow(P0x, P0y, P0x + c.wind[0] * LV, P0y + c.wind[1] * LV, '#0e8f8a', 3.2);
      s += C(P0x, P0y, 4.5, '#1f2a3d', '#fff', 1.2) + T(P0x + 6, P0y + 15, 'P', NAVY, 10, 800);

      /* 白底小标签：保证文字清晰、绝不与箭头线糊在一起 */
      function pill(x, y, txt, col, an, sz) {
        sz = sz || 8.8; var wd = txt.length * sz * 0.95 + 8, bx = an === 'end' ? x - wd + 4 : an === 'middle' ? x - wd / 2 : x - 4;
        return B(bx, y - sz - 2, wd, sz + 5, 'rgba(255,255,255,.92)', 'none', 0, 3) + T(x, y, txt, col, sz, 800, an || 'start');
      }
      var gxM = P0x + G[0] * 0.5, gyM = P0y + G[1] * 0.5;
      s += pill(gxM, gyM + 17, '梯度力 G（指向低压）', PURPLE, 'middle', 8.8);
      var corX = P0x + G[0] + Cor[0] * 0.55, corY = P0y + G[1] + Cor[1] * 0.55;
      s += pill(corX + 10, corY - 4, '地转偏向力 Cor', ORANGE, 'start', 8.8);
      var ffX = P0x + G[0] + Cor[0] + Ff[0] * 0.5, ffY = P0y + G[1] + Cor[1] + Ff[1] * 0.5;
      s += pill(ffX + 4, ffY + 17, '摩擦力 Ff（与风反向）', GREEN, 'middle', 8.8);
      s += pill(P0x + c.wind[0] * (LV + 10), P0y + c.wind[1] * (LV + 10) - 4, '风向 V', '#0e8f8a', 'middle', 9.2);
      /* 底部数据行 */
      s += T(234, 264, 'α = ' + fmt(c.alphaDeg, 0) + '°　摩擦 = ' + c.f100 + '%　风速相对比例 cosα = ' + fmt(c.ca, 2), BLUE, 8.6, 800);

      s += NOTE(24, 282, 502, 46, [
        ['三力方向口诀', '梯度力垂直等压线由高压指向低压；地转偏向力垂直风向（北半球在风向右侧）；摩擦力与风向相反', PURPLE, 9.2],
        ['模型设定', 'α = 45°×摩擦/100；摩擦 0 时 α=0（高空风平行等压线）；三力首尾闭合即合力为 0', GRAY, 8.8]
      ]);
      return SVG(s);
    }
    setModel('geo-s28', {
      params: [
        { key: 'low', label: '气压系统类型', type: 'choice', def: 0, options: [{ label: '低压（气旋）', v: 0 }, { label: '高压（反气旋）', v: 1 }] },
        { key: 'fric', label: '地面摩擦力强度（0 为无摩擦高空状态）', min: 0, max: 100, step: 5, def: 60, unit: '%' }
      ],
      calc: function (v) { return calcV(v); },
      draw: draw,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>气压系统</b>', c.isLow ? '<b>低压（气旋）</b>' : '<b>高压（反气旋）</b>') +
          kv('水平气压梯度力', c.grad + '，始终垂直等压线') +
          kv('<b>近地面风向</b>', '北半球' + c.spin + '，斜穿等压线；风向与等压线切线夹角 α = <b>' + fmt(c.alphaDeg, 0) + '°</b>') +
          kv('摩擦力与风速', '摩擦设定 ' + c.f100 + '% → 风速相对比例 cos α = <b>' + fmt(c.ca, 2) + '</b>（摩擦越大，风越慢、夹角越大）') +
          kv('模型与易错', 'α = 45°×(摩擦/100) 为教学映射模型；高空无摩擦时风平行等压线（仅梯度力与地转偏向力平衡）');
      }
    });
    ensureTick(byId('geo-s28'));
  })();

  /* ---------- 8. geo-s35 / geo-s36 水循环：共用精致海陆剖面模板 + 严格水量守恒计算 ---------- */
  (function () {
    /* mode='s35': e 控制海洋蒸发量 E=e；mode='s36': 蒸发基准 E=100，tr% 控制输送效率 */
    function s35Calc(v) {
      var E = Number(v.e), W = Number((E * 0.35).toFixed(4)), P_sea = E - W; /* 精确守恒 */
      var R_s = Number((W * 0.6).toFixed(4)), R_sub = Number((W * 0.4).toFixed(4));
      return { mode: 's35', E: E, W: W, P_land: W, P_sea: P_sea, P_total: P_sea + W, R_s: R_s, R_sub: R_sub, R_back: R_s + R_sub,
        oceanBal: Number((P_sea + R_s + R_sub).toFixed(4)), ctrl: E };
    }
    function s36Calc(v) {
      var tr = Number(v.tr), E = 100, W = Number((E * tr / 100).toFixed(4)), P_sea = E - W;
      var R_s = Number((W * 0.65).toFixed(4)), R_sub = Number((W * 0.35).toFixed(4));
      return { mode: 's36', E: E, tr: tr, W: W, P_land: W, P_sea: P_sea, P_total: P_sea + W, R_s: R_s, R_sub: R_sub, R_back: R_s + R_sub,
        oceanBal: Number((P_sea + R_s + R_sub).toFixed(4)), ctrl: tr };
    }
    function waterDraw(c, t) {
      var E = c.E, W = c.W, s = DEFS(linear('wcSky', 0, 0, 0, 100, [[0, '#bfe2ff'], [100, '#eef8ff']])) + HEAD(
        c.mode === 's35' ? '水循环过程：蒸发驱动与水量守恒' : '海陆间水循环（大循环）：水汽输送效率的作用',
        '简化稳态模型（相对水量单位）：海洋蒸发 E = 海上降水＋陆地径流回海；箭头粗细、雨滴数与流速随参数实时变化');
      s += '<rect x="20" y="52" width="506" height="226" rx="8" fill="url(#wcSky)"/>';
      /* 太阳（左上） */
      s += C(52, 78, 16, '#ffd43b', ORANGE, 1.4);
      s += flowArrow(66, 90, 96, 146, GOLD, 2.4);
      s += T(22, 120, '太阳辐射', '#9a5c00', 8.6, 800);
      /* 山体陆地（右侧，山脊轮廓） */
      s += POLY([[236, 214], [318, 126], [352, 118], [392, 150], [442, 142], [526, 186], [526, 278], [236, 278]], '#a98f67', '#6e5a3c', 1.4);
      s += POLY([[236, 214], [318, 126], [352, 118], [392, 150], [442, 142], [526, 186], [526, 198], [442, 154], [392, 162], [352, 130], [318, 138], [240, 226]], '#79b56b', 'none', 0);
      /* 海洋水体（左侧 x=20..228，海面 y=192） */
      s += PATH('M 20 192 Q 60 187 100 192 Q 140 197 180 192 Q 206 189 230 193 L 236 278 L 20 278 Z', 'rgba(58,152,232,.78)', BLUE, 1.3);
      for (var wx = 30; wx < 220; wx += 26) {
        var wy = 196 + Math.sin(t * 2 + wx * 0.08) * 2;
        s += PATH('M ' + wx + ' ' + n(wy, 1) + ' Q ' + (wx + 6) + ' ' + n(wy - 4, 1) + ' ' + (wx + 12) + ' ' + n(wy, 1), 'none', '#e4f4ff', 1.5);
      }
      s += T(44, 224, '海洋', '#ffffff', 12, 800);
      /* 陆地地下水层与地下径流回海（右下向左流动回海） */
      s += PATH('M 232 258 L 512 258 L 512 276 L 232 276 Z', '#d9c59a', 'none', 0);
      var gw = 2 + 8 * (c.R_sub / 100);
      s += flowArrow(456, 271, 224, 271, '#1b83c4', gw);
      s += T(372, 265, '地下径流 ' + fmt(c.R_sub, 1), '#0b3d91', 8.4, 800, 'middle');
      /* 下渗箭头（山坡与山脚向下入土） */
      s += flowArrow(362, 168, 352, 248, '#2b8fd6', 1.4 + c.R_sub * 0.04) + flowArrow(392, 174, 384, 250, '#2b8fd6', 1.4 + c.R_sub * 0.04);
      s += T(404, 246, '下渗', '#eaf6ff', 8.8, 800);
      /* 海洋蒸发箭头（向上水汽箭头，数量与粗细随 E） */
      var evN = Math.max(2, Math.round(E / 10)), evW = 1.5 + E / 45;
      for (var i = 0; i < evN; i++) {
        var ex = 34 + i * (180 / Math.max(1, evN - 1));
        var lift = Math.sin(t * 2.2 + i) * 3;
        s += flowArrow(ex, 186, ex + 4, 140 + lift, '#f2fbff', evW);
      }
      s += T(116, 131, '海洋蒸发 E = ' + fmt(E, 0), NAVY, 9.4, 800, 'middle');
      /* 水汽输送：云层由海洋上空向右飘向陆地，移动云团 + 风向箭头 */
      var drift = ((t * (8 + W * 0.5)) % 70);
      var cx1 = 140 + drift, cx2 = 236 + drift * 0.7;
      function puff(x, y, sc) {
        return C(x - 16 * sc, y + 3 * sc, 11 * sc, '#ffffff', '#9fb6ce', 1) + C(x, y - 4 * sc, 15 * sc, '#ffffff', '#9fb6ce', 1) +
          C(x + 18 * sc, y + 3 * sc, 12 * sc, '#ffffff', '#9fb6ce', 1) + EL(x, y + 9 * sc, 28 * sc, 8 * sc, '#ffffff', '#9fb6ce', 1);
      }
      s += puff(cx1, 94, 1.0) + puff(cx2, 90, 0.9) + puff(364 + drift * 0.3, 96, 0.85);
      var trW = 2 + W / 22;
      s += flowArrow(168, 70, 328, 66, PURPLE, trW);
      s += T(248, 61, '水汽输送 W = ' + fmt(W, 1) + '（箭头越粗输送越强）', PURPLE, 9, 800, 'middle');
      /* 陆地降水（雨滴下落动画，数量随陆地降水量） */
      var drops = Math.max(4, Math.round(c.P_land * 0.55));
      for (i = 0; i < drops; i++) {
        var rx0 = 306 + ((i * 23) % 112), prog = ((t * (0.7 + W * 0.012) + i * 0.13) % 1);
        var ry0 = 126 + prog * 46;
        s += L(rx0, ry0, rx0 - 2, ry0 + 7, BLUE, 1.6);
      }
      s += T(474, 112, '陆地降水 ' + fmt(c.P_land, 1), BLUE, 9.4, 800, 'middle');
      /* 山地树木蒸腾（小提示箭头向上） */
      s += L(468, 168, 468, 156, GREEN, 2) + C(468, 166, 6, '#4f9d52', GREEN, 1) + T(484, 160, '蒸腾', GREEN, 8.2, 700);
      /* 地表径流：山涧河流自高处流向海洋（沿河道动点速度随径流量） */
      var riverPath = 'M 352 132 L 334 152 L 312 168 L 282 192 L 254 210 L 226 214';
      s += PATH(riverPath, 'none', '#2496e8', 2.5 + c.R_s * 0.12);
      var rpPts = [[352, 132], [334, 152], [312, 168], [282, 192], [254, 210], [226, 214]];
      for (i = 0; i < 4; i++) {
        var u = ((t * (0.12 + c.R_s * 0.004) + i * 0.25) % 1) * 5, idx = Math.min(4, Math.floor(u)), f = u - idx;
        var p1 = rpPts[idx], p2 = rpPts[idx + 1];
        s += C(p1[0] + (p2[0] - p1[0]) * f, p1[1] + (p2[1] - p1[1]) * f, 2.6, '#ffffff', BLUE, 0.8);
      }
      s += T(286, 206, '地表径流', '#fff', 8.8, 800);
      /* 海上降水（海洋上空的雨滴） */
      var seaDrops = Math.round(c.P_sea * 0.2);
      for (i = 0; i < seaDrops; i++) {
        var sx0 = 24 + ((i * 29) % 150), sy0 = 126 + ((t * 42 + i * 9) % 56);
        s += L(sx0, sy0, sx0 - 1.5, sy0 + 6, '#5aa9e6', 1.3);
      }
      /* 底部守恒核对条 */
      s += NOTE(24, 282, 502, 46, [
        ['水量守恒核对', '海上降水 ' + fmt(c.P_sea, 1) + '＋地表径流 ' + fmt(c.R_s, 1) + '＋地下径流 ' + fmt(c.R_sub, 1) + '＝' + fmt(c.oceanBal, 1) + '＝海洋蒸发 ' + fmt(c.E, 1) + '（收支相等）', GREEN, 9.2],
        ['模型简化', '单位为相对水量单位；假设陆地降水全部经地表与地下径流回海', GRAY, 9]
      ]);
      return SVG(s);
    }
    setModel('geo-s35', {
      params: [{ key: 'e', label: '海洋蒸发强度 E（相对水量单位）', min: 20, max: 100, step: 5, def: 70 }],
      calc: function (v) { return s35Calc(v); },
      draw: function (v) { return waterDraw(this.calc(v), v._t || 0); },
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>海洋蒸发 E</b>', '<b>' + fmt(c.E, 0) + '</b> 相对水量单位（设定 35% 输送至陆地，65% 在海洋上空直接成雨）') +
          kv('水汽输送与陆地降水', '输送到陆地水汽 = 陆地降水 <b>' + fmt(c.P_land, 2) + '</b>；海上降水 = ' + fmt(c.P_sea, 2) + '（总降水 = ' + fmt(c.P_total, 2) + ' = E）') +
          kv('径流返回海洋', '地表径流 <b>' + fmt(c.R_s, 2) + '</b> ＋ 地下径流 <b>' + fmt(c.R_sub, 2) + '</b> ＝ <b>' + fmt(c.R_back, 2) + '</b>') +
          kv('<b>水量守恒</b>', '海洋收入 ' + fmt(c.oceanBal, 2) + ' ＝ 蒸发支出 ' + fmt(c.E, 2) + '；蒸发强度越大，各环节通量同步增大（单位均为相对水量单位）');
      }
    });
    ensureTick(byId('geo-s35'));

    setModel('geo-s36', {
      params: [{ key: 'tr', label: '水汽输送效率（输送到陆地的水汽占蒸发比例）', min: 20, max: 100, step: 5, def: 70, unit: '%' }],
      calc: function (v) { return s36Calc(v); },
      draw: function (v) { return waterDraw(this.calc(v), v._t || 0); },
      readouts: function (v) {
        var c = this.calc(v);
        return kv('海洋蒸发基准', 'E = <b>100</b> 相对水量单位，水汽输送效率 <b>' + c.tr + '%</b>') +
          kv('<b>输送到陆地 / 陆地降水</b>', 'W = 100 × ' + c.tr + '% = <b>' + fmt(c.W, 2) + '</b>（陆地降水同步变为 ' + fmt(c.P_land, 2) + '）') +
          kv('径流回海（地表＋地下）', '地表径流 ' + fmt(c.R_s, 2) + ' ＋ 地下径流 ' + fmt(c.R_sub, 2) + ' ＝ <b>' + fmt(c.R_back, 2) + '</b>（恰等于陆地降水）') +
          kv('<b>海洋水量守恒</b>', '海上降水 ' + fmt(c.P_sea, 2) + ' ＋ 径流回海 ' + fmt(c.R_back, 2) + ' ＝ <b>' + fmt(c.oceanBal, 2) + '</b> ＝ 蒸发 100（输送越多，陆地获得的淡水越多）');
      }
    });
    ensureTick(byId('geo-s36'));
  })();

  /* ---------- 9. geo-s56 城市热岛效应 & geo-s32 城市热岛环流 ---------- */
  (function () {
    /* geo-s56：green 直接改变公园绿地斑块数与面积、水体面积、树冠密度、热岛穹顶高度与通风箭头 */
    function s56Calc(v) {
      var g = clamp(v.green, 0, 60), d = Number((5.2 - g * 0.085).toFixed(3));
      return { green: g, d: d, level: d > 3 ? '强热岛（相对分级）' : d > 1.5 ? '中等热岛（相对分级）' : '弱热岛（相对分级）',
        tCity: Number((26 + d).toFixed(3)), tSub: 26, patches: Math.round(g / 5) };
    }
    function drawS56(v) {
      var c = s56Calc(v), g = c.green, t = v._t || 0;
      var s = HEAD('城市热岛效应：绿地与水体对热岛的缓解作用', '模型估算（相对设定基准）：郊区参考温度 26.0 ℃，热岛强度随绿地/水体率升高而减弱');
      /* 城市地面与硬化路面 */
      s += B(20, 222, 504, 56, '#9aa0ab', '#6e7480', 1, 4);
      s += T(272, 270, '灰色硬化地面（比热容小、蓄热多）', '#f7f8fa', 8.8, 700, 'middle');
      /* 热岛暖穹顶（半透明红罩，高度随温差 d） */
      var domeH = 20 + c.d * 15;
      s += PATH('M 156 222 Q 318 ' + n(222 - domeH * 2, 1) + ' 488 222 Z', 'rgba(232,89,42,' + n(0.12 + c.d * 0.025, 2) + ')', 'none', 0);
      /* 城市建筑群（高低错落的 3D 楼体） */
      var blds = [[210, 44, 34], [250, 68, 32], [288, 88, 36], [330, 74, 34], [370, 56, 36], [412, 62, 32], [452, 38, 30]];
      blds.forEach(function (q, idx) {
        var x = q[0], h = q[1], w = q[2], y = 222 - h;
        s += B(x, y, w, h, idx % 2 ? '#c9d0dc' : '#dde3ee', '#6f7c92', 1, 1) +
          POLY([[x, y], [x + 6, y - 6], [x + w + 6, y - 6], [x + w, y]], '#eef2f8', '#6f7c92', 1);
        for (var wy = y + 8; wy < 216; wy += 11) for (var wx = x + 5; wx < x + w - 5; wx += 9) s += B(wx, wy, 4.5, 5, 'rgba(255,222,130,' + (0.5 + 0.3 * Math.sin(t + wx)).toFixed(2) + ')', 'none', 0, 0.5);
      });
      /* 郊区绿地与树木（左侧）+ 城市公园绿地斑块（数量与面积随 green） */
      s += B(24, 210, 152, 12, '#77b66a', 'none', 0, 4);
      function tree(x, y, sc) {
        return L(x, y, x, y - 12 * sc, '#7b5430', 2.2 * sc) + C(x, y - 18 * sc, 10 * sc, '#4f9d4c', '#2e6d2d', 1);
      }
      for (var i = 0; i < 6; i++) s += tree(34 + i * 24, 212, 0.95);
      /* 水体池塘：宽度随 green 增大 */
      var pondW = 14 + g * 1.6;
      s += EL(102, 222, pondW / 2, 4.5, '#5ec2f2', '#247ab5', 1);
      /* 城市内部公园绿地斑块 patches = round(green/5) 个（每个代表约 5% 绿地率） */
      for (i = 0; i < c.patches; i++) {
        var gx = 184 + (i % 6) * 52, gy = 216 - Math.floor(i / 6) * 0; /* 均匀排在建筑间隙地面 */
        /* 放在建筑前方地面条带上，清晰可数 */
        gx = 184 + i * (304 / Math.max(1, c.patches)) * 0.92 + 6;
        s += B(gx - 10, 214, 22, 8, '#58ad52', GREEN, 0.8, 3);
        s += tree(gx, 216, 0.62);
      }
      /* 热空气上升箭头（城区） */
      for (i = 0; i < 3; i++) {
        var ax = 286 + i * 42, ay = 144 - ((t * 14 + i * 17) % 34);
        s += flowArrow(ax, 188, ax, 132, ORANGE, 1.8 + c.d * 0.3) + C(ax, ay, 3, ORANGE, 'none', 0);
      }
      s += T(334, 116, '城区暖空气上升', RED, 9.6, 800, 'middle');
      /* 近地面凉风从郊区/绿地吹向城市中心 */
      var breezeW = 2 + g * 0.06;
      s += flowArrow(40, 244, 186, 244, BLUE, breezeW);
      s += T(108, 234, '郊区/绿地凉风', '#1d4ed8', 8.8, 800, 'middle');
      /* 城区与郊区温度计牌 */
      s += B(26, 58, 158, 48, '#eef6ff', BLUE, 1.2, 6) + T(36, 77, '郊区参考温度 ' + fmt(c.tSub, 1) + ' ℃', BLUE, 10.5, 800) + T(36, 96, '绿地/水体率基准对照区', GRAY, 8.8, 600);
      s += B(348, 58, 176, 48, '#fff2ec', ORANGE, 1.2, 6) + T(358, 77, '城区估算温度 ' + fmt(c.tCity, 2) + ' ℃', RED, 10.5, 800) + T(358, 96, '模型估算温差 ΔT = ' + fmt(c.d, 3) + ' ℃', ORANGE, 9.2, 800);
      /* 城市公园块数说明 */
      s += T(332, 246, '绿地斑块 ' + c.patches + ' 处（每处≈5%绿地率）＋水体面积', GREEN, 8.8, 800, 'middle');
      s += NOTE(24, 282, 502, 46, [
        ['模型关系', 'ΔT = 5.2 − 0.085×绿地率（%）（模型估算式）→ 当前 ΔT = ' + fmt(c.d, 3) + ' ℃，' + c.level, BLUE, 9.4],
        ['缓解措施', '增加绿地与水体、建设城市通风廊道、提高能源利用效率（热岛一般夜间强于白天）', GREEN, 9.4]
      ]);
      return SVG(s);
    }
    setModel('geo-s56', {
      params: [{ key: 'green', label: '城市绿地 / 水体率 (%)', min: 0, max: 60, step: 5, def: 20, unit: '%' }],
      calc: function (v) { return s56Calc(v); },
      draw: drawS56,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>绿地 / 水体率</b>', '<b>' + c.green + '%</b>（图中画出 ' + c.patches + ' 处城市绿地斑块及扩大的水体）') +
          kv('<b>估算城郊温差 ΔT</b>', '5.2 − 0.085×' + c.green + ' = <b>' + fmt(c.d, 3) + ' ℃</b>（模型公式精确计算值，<b>' + c.level + '</b>）') +
          kv('温度对照（模型估算）', '郊区 ' + fmt(c.tSub, 1) + ' ℃，城区估算 ' + fmt(c.tCity, 3) + ' ℃（温差 ΔT = ' + fmt(c.d, 3) + ' ℃）') +
          kv('成因与易错', '城市人为热排放多、硬化面比热容小蓄热快、通风差；绿地与水体蒸发吸热、比热容大，可缓解热岛');
      }
    });
    ensureTick(byId('geo-s56'));

    /* geo-s32 城市热岛环流：d 改变环流四支箭头长短、气流粒子速度、穹顶高度与地表温度 */
    function drawS32(v) {
      var d = clamp(v.d, 1, 8), t = v._t || 0, tSub = 26, tCity = Number((26 + d).toFixed(2));
      var s = HEAD('城市热岛环流（城市风）', '温差驱动热力环流：近地面风由郊区吹向城区（箭头长度与流速随温差 d 增大而增大）');
      s += B(24, 56, 494, 206, '#eef6ff', '#c8d8ee', 1, 8);
      /* 郊区地面与城区地面 */
      s += B(24, 236, 494, 26, '#a3845c', '#7d6142', 1, 2);
      s += B(28, 226, 170, 10, '#74b46a', 'none', 0, 4);
      /* 郊区和城区气温 */
      s += T(52, 250, '郊区 ' + fmt(tSub, 1) + ' ℃', '#fff', 10, 800);
      s += T(452, 250, '城区 ' + fmt(tCity, 2) + ' ℃', '#fff2cc', 10, 800, 'end');
      /* 郊区树木 */
      for (var i = 0; i < 4; i++) { var tx = 44 + i * 30; s += L(tx, 226, tx, 214, BROWN, 2) + C(tx, 209, 9, GREEN, '#2e6d2d', 1); }
      /* 城区楼房 */
      var hs = [34, 56, 46, 62, 38];
      hs.forEach(function (h, j) { s += B(382 + j * 26, 236 - h, 22, h, '#c9d2e2', '#6f7c92', 1, 1); });
      /* 热岛环流四支箭头 */
      var w = 2.2 + d * 0.35;
      s += flowArrow(430, 228, 430, 118, RED, w);             /* 城区上升 */
      s += flowArrow(108, 118, 108, 228, BLUE, w);            /* 郊区下沉 */
      s += flowArrow(408, 108, 130, 108, PURPLE, w);          /* 高空 城区→郊区 */
      s += flowArrow(130, 220, 408, 220, TEAL, w);            /* 近地面 郊区→城区 */
      s += T(441, 168, '上升', RED, 10, 800, 'start') + T(97, 168, '下沉', BLUE, 10, 800, 'end');
      s += T(270, 98, '高空风：城区上空 → 郊区上空', PURPLE, 9.4, 800, 'middle');
      s += B(126, 190, 288, 15, '#eef6ff', 'none', 0, 4) + T(270, 201, '近地面城市风：郊区 → 城区（污染企业布局在环流圈外）', TEAL, 8.8, 800, 'middle');
      /* 环流运动粒子 */
      for (i = 0; i < 7; i++) {
        var per = (t * (0.12 + d * 0.035) + i / 7) % 1, cxp, cyp;
        if (per < 0.35) { cxp = 130 + (408 - 130) * (per / 0.35); cyp = 220; }
        else if (per < 0.5) { cxp = 408; cyp = 220 - 102 * ((per - 0.35) / 0.15); }
        else if (per < 0.85) { cxp = 408 - 278 * ((per - 0.5) / 0.35); cyp = 108; }
        else { cxp = 108; cyp = 108 + 122 * ((per - 0.85) / 0.15); }
        s += C(cxp, cyp, 3.4, '#fff', ORANGE, 1.3);
      }
      /* 热力环流强度定性提示（不伪造 m/s） */
      s += B(194, 142, 152, 40, '#fff6ef', ORANGE, 1.1, 6) + T(270, 158, '热岛温差 d = ' + n(d, 1) + ' ℃', RED, 10.2, 800, 'middle') + T(270, 174, '温差越大，热力环流驱动力越强', GRAY, 8.4, 700, 'middle');
      s += NOTE(24, 282, 502, 46, [
        ['环流方向', '城区热空气上升（形成低气压），近地面郊区空气流向城区补充；高空再由城区上空流向郊区上空', BLUE, 9.4],
        ['箭头说明', '箭头粗细与粒子移动速度仅表示「驱动力相对强弱」，不直接对应实测风速 m/s（实际风速还受气压梯度与摩擦影响）', GRAY, 9]
      ]);
      return SVG(s);
    }
    setModel('geo-s32', {
      params: [{ key: 'd', label: '城郊温差（热岛强度）d (℃)', min: 1, max: 8, step: 0.5, def: 3, unit: ' ℃' }],
      calc: function (v) { var d = clamp(v.d, 1, 8); return { d: d, tSub: 26, tCity: Number((26 + d).toFixed(2)), drive: d }; },
      draw: drawS32,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>城郊温差（热岛强度）</b>', 'ΔT = <b>' + n(c.d, 1) + ' ℃</b>（郊区 26.0 ℃ → 城区模型估算 ' + fmt(c.tCity, 1) + ' ℃）') +
          kv('热力环流方向', '城区空气上升、郊区空气下沉；近地面风<b>郊区 → 城区</b>，高空风<b>城区上空 → 郊区上空</b>') +
          kv('温差与环流强弱', 'd 增大 → 近地面水平温度/气压梯度驱动力增大，图中环流箭头加粗、粒子流速加快（示意相对强弱，非风速 m/s 实测值）') +
          kv('规划应用', '排放废气的工厂应布局在城市热岛环流圈之外，避免污染物随近地面风被带回城区');
      }
    });
    ensureTick(byId('geo-s32'));
  })();



  /* =====================================================================
     三、生物重点过程模型具象精修（一）
     ===================================================================== */

  /* ---------- 10. bio-j19 光合作用过程：光响应曲线 + 叶绿体基粒 + 真实气体分子与气泡 ---------- */
  (function () {
    /* 典型指数饱和光响应模型：Pn = Pmax*(1-exp(-k*L)) - R，单位 mg CO₂/(dm²·h) */
    var PMAX = 36, K = 0.028, RESP = 5;
    var LCP = Math.log(PMAX / (PMAX - RESP)) / K; /* 光补偿点（净光合为 0 时的光照相对强度） */
    function photoCalc(v) {
      var lightV = clamp(Number(v.light), 0, 100);
      var Pg = PMAX * (1 - Math.exp(-K * lightV)), Pn = Pg - RESP;
      return { light: lightV, Pg: Pg, Pn: Pn, rate: Pn, lcp: LCP, resp: RESP, pmax: PMAX, satL: 1 / K * 3 };
    }
    function moleculeCO2(x, y, s) {
      return C(x - 4.4 * s, y, 3.4 * s, '#d9534f', '#8f2b28', 0.7) + C(x, y, 2.7 * s, '#4b5563', '#1f2937', 0.6) + C(x + 4.4 * s, y, 3.4 * s, '#d9534f', '#8f2b28', 0.7);
    }
    function moleculeO2(x, y, s) {
      return C(x - 2.7 * s, y, 3.1 * s, '#e8654f', '#a32c1b', 0.7) + C(x + 2.7 * s, y, 3.1 * s, '#e8654f', '#a32c1b', 0.7);
    }
    function draw(v) {
      var c = photoCalc(v), lightV = c.light, t = v._t || 0;
      var s = HEAD('光合作用过程：光强度如何决定光合速率', '净光合速率 Pn = 真光合 Pg − 呼吸消耗 R；单位 mg CO₂/(dm²·h)（光响应模型估算值）');
      /* 左侧：叶片、气孔、太阳光、气体交换 */
      s += B(20, 54, 304, 222, '#f3fbf2', '#b9dfbe', 1.2, 8);
      /* 太阳光与光线箭头：数量随 lightV 变化（0 光照则无太阳光线箭头） */
      var sunN = Math.floor(lightV / 20);
      if (lightV > 0) s += C(48, 76, 14, '#ffd43b', ORANGE, 1.3);
      for (var i = 0; i < sunN; i++) {
        var sx = 74 + i * 42;
        s += flowArrow(sx, 68, sx - 12, 124, GOLD, 2 + lightV * 0.018);
      }
      s += T(40, 108, lightV === 0 ? '光照 0%（无光合光反应）' : '光照 ' + lightV + '%', ORANGE, 9.4, 800);
      /* 叶片横切面（栅栏组织与海绵组织）与气孔 */
      s += PATH('M 42 156 Q 168 124 296 156 Q 168 188 42 156 Z', '#7fc76f', '#3a7d36', 1.6);
      s += PATH('M 50 156 Q 168 134 288 156', 'none', '#d8f2cd', 2.2);
      /* 叶脉导管 */
      s += L(90, 158, 246, 158, '#e8f6d8', 3.2);
      /* 海绵组织细胞间隙（气孔腔） */
      s += EL(258, 150, 12, 6, '#e9f8e4', GREEN, 1);
      /* 放大的叶绿体剖面（右下叠加圆）：外膜、内膜、基粒类囊体堆叠 */
      s += C(128, 214, 38, '#d6f3d0', GREEN, 2) + C(128, 214, 33, '#eafbe6', '#58a85b', 1);
      for (var g = 0; g < 3; g++) {
        var gx = 106 + g * 21;
        for (var k = 0; k < 4; k++) s += EL(gx, 204 + k * 6, 8, 2.6, '#3b9e4d', '#256e35', 0.6);
      }
      s += T(128, 253, '叶绿体（基粒类囊体）', GREEN, 8.6, 800, 'middle');
      /* CO₂ 进入箭头（气孔 → 叶绿体）与分子：仅净光合为正时画吸收 CO₂ 的净通量箭头，低光呼吸时反向 */
      var ph = ((t * 0.35) % 1);
      if (c.Pn >= 0) {
        s += flowArrow(276, 118, 166, 194, BLUE, 2 + clamp(c.Pn / 12, 0, 3));
        s += moleculeCO2(276, 106, 0.95);
        s += T(270, 92, 'CO₂ 进入', BLUE, 9.2, 800, 'middle');
        for (i = 0; i < 2; i++) { var u = (ph + i * 0.5) % 1; s += moleculeCO2(262 + (176 - 262) * u, 124 + (188 - 124) * u, 0.7); }
        /* O₂ 释放（气泡/分子逸出叶片气孔） */
        var o2n = Math.max(1, Math.min(5, Math.round(c.Pn / 6)));
        for (i = 0; i < o2n; i++) {
          var uo = ((t * 0.32 + i / o2n) % 1);
          s += moleculeO2(286 + uo * 22, 140 - uo * 70, 0.85) + C(286 + uo * 22, 140 - uo * 70, 6, 'none', 'rgba(47,111,237,.35)', 0.8);
        }
        s += T(268, 66, 'O₂ 释放（来自水光解）', RED, 8.6, 800, 'middle');
      } else {
        /* 光照极弱：呼吸大于光合，净释放 CO₂ */
        s += flowArrow(176, 190, 276, 116, GRAY, 2.4);
        s += moleculeCO2(284, 106, 0.95);
        s += T(268, 90, '净释放 CO₂（呼吸＞光合）', GRAY, 9, 800, 'middle');
      }
      /* 水沿叶脉进入（水滴） */
      s += flowArrow(64, 164, 106, 194, BLUE, 2) + T(44, 182, 'H₂O', BLUE, 9.2, 800);
      /* 有机物合成星标 */
      var prod = clamp(c.Pn / 25, 0, 1);
      s += POLY([[196, 214], [205, 208], [214, 214], [214, 224], [205, 230], [196, 224]], prod > 0.05 ? '#f6b93b' : '#d7dee8', ORANGE, 1);
      s += T(218, 223, prod > 0.05 ? '合成有机物' : '几乎无积累', ORANGE, 8.6, 800);

      /* 右侧：净光合速率—光照强度光响应曲线（曲线公式与 readouts 完全一致） */
      var gx = 344, gy = 246, gw = 178, gh = 158;
      s += B(330, 54, 198, 222, '#ffffff', '#c8d6ea', 1.2, 8);
      s += T(340, 72, '光响应曲线（模型曲线）', NAVY, 10.2, 800);
      function X(l) { return gx + l / 100 * gw; }
      function Y(p) { return gy - (p + 8) / 46 * gh; }
      s += L(gx, Y(0), gx + gw, Y(0), '#9aa6b8', 1, true); /* Pn=0 线 */
      s += L(gx, gy - gh, gx, gy, GRAY, 1.5) + flowArrow(gx + gw - 8, gy, gx + gw, gy, GRAY, 1.5);
      s += L(gx, Y(-8), gx + gw, Y(-8), GRAY, 1.2);
      /* 坐标刻度标签 */
      s += T(gx - 4, Y(30) + 3, '30', GRAY, 8, 700, 'end') + L(gx - 3, Y(30), gx + 3, Y(30), GRAY, 1);
      s += T(gx - 4, Y(15) + 3, '15', GRAY, 8, 700, 'end') + L(gx - 3, Y(15), gx + 3, Y(15), GRAY, 1);
      s += T(gx - 4, Y(0) + 3, '0', GRAY, 8, 700, 'end');
      s += T(gx - 4, Y(-5) + 3, '−5', GRAY, 8, 700, 'end');
      s += T(gx + gw / 2, gy + 14, '光照强度（相对值 0~100）', GRAY, 8.6, 700, 'middle');
      s += T(gx + gw, gy - gh - 4, 'Pn', GRAY, 9, 800, 'end');
      /* 呼吸线 Pn=-R */
      s += L(gx, Y(-RESP), gx + gw, Y(-RESP), '#cbd5e1', 0.8, true);
      /* 曲线本体 */
      var pts = [];
      for (var ll = 0; ll <= 100; ll += 2) pts.push([X(ll), Y(PMAX * (1 - Math.exp(-K * ll)) - RESP)]);
      s += PATH(pts.map(function (p, i) { return (i ? 'L ' : 'M ') + n(p[0], 1) + ' ' + n(p[1], 1); }).join(' '), 'none', GREEN, 2.6);
      /* 光补偿点虚线 */
      s += L(X(LCP), Y(0), X(LCP), gy, ORANGE, 1.1, true) + T(X(LCP) + 2, gy - 6, '补偿点' + fmt(LCP, 1), ORANGE, 7.8, 800);
      /* 当前工作点（带竖向引导线） */
      var px = X(lightV), py = Y(c.Pn);
      s += L(px, py, px, gy, BLUE, 1, true) + C(px, py, 5.5, BLUE, '#fff', 1.8);
      s += NOTE(24, 282, 502, 46, [
        ['当前计算', '光照 ' + lightV + '% → 真光合 Pg = ' + fmt(c.Pg, 2) + '、呼吸 R = 5 → 净光合 Pn = ' + fmt(c.Pn, 2) + ' mg CO₂/(dm²·h)', BLUE, 9.4],
        ['光补偿点', 'Pn = 0 对应光照相对强度 ≈ ' + fmt(LCP, 2) + '（约 ' + fmt(LCP, 1) + '%，理论交点值）：低于它呼吸大于光合，高于它才开始净积累有机物', RED, 9]
      ]);
      return SVG(s);
    }
    setModel('bio-j19', {
      params: [{ key: 'light', label: '光照强度（相对值 0~100）', min: 0, max: 100, step: 2, def: 70, unit: '%' }],
      calc: function (v) { return photoCalc(v); },
      draw: draw,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>光照强度</b>', c.light + '%（模型相对光照水平）') +
          kv('真光合 / 呼吸消耗', '真光合 Pg = <b>' + fmt(c.Pg, 2) + '</b>、呼吸消耗 R = <b>5</b> mg CO₂/(dm²·h)') +
          kv('<b>净光合速率 Pn</b>', 'Pg − R = <b>' + fmt(c.Pn, 2) + ' mg CO₂/(dm²·h)</b>（模型估算；正值表示净吸收 CO₂、释放 O₂）') +
          kv('光补偿点', 'Pn = 0 时的光照相对强度 = <b>' + fmt(c.lcp, 2) + '</b>（约 ' + fmt(c.lcp, 1) + '%）；当前' + (c.Pn > 0 ? '高于补偿点，有净有机物积累' : c.Pn < 0 ? '低于补偿点，呼吸强于光合' : '恰在补偿点')) +
          kv('教材原理', '场所：<b>叶绿体</b>；光反应在类囊体薄膜（水光解产生 O₂、形成 ATP 与 [H]），暗反应在叶绿体基质固定 CO₂；O₂ 来自水')
      },
      hint: '拖动光照强度：上方太阳光箭头数量、进入叶绿体的 CO₂ 与释放的 O₂ 分子、右侧光响应曲线工作点同步变化。'
    });
    ensureTick(byId('bio-j19'));
  })();

  /* ---------- 11. bio-j20 呼吸作用过程：温度—酶活性先升后降（修正原单调上升的错误）+ 线粒体嵴与 ATP ---------- */
  (function () {
    function actAt(T) {
      /* 最适温度 35 ℃：低温段缓慢抑制（宽度 22），高温段酶变性快速下降（宽度 9.5） */
      var w = T <= 35 ? 22 : 9.5;
      return 100 * Math.exp(-Math.pow((T - 35) / w, 2));
    }
    function calcR(v) {
      var tempV = clamp(Number(v.temp), 0, 45), a = actAt(tempV);
      return { temp: tempV, act: a, rate: a, Topt: 35, denat: tempV >= 42, way: tempV < 35 ? '温度未达最适：酶活性受抑制（升温可恢复）' : tempV <= 38 ? '接近最适温度：酶促呼吸效率高' : '超过最适温度：高温使酶空间结构破坏、活性骤降' };
    }
    function draw(v) {
      var c = calcR(v), tempV = c.temp, t = v._t || 0, a = c.act / 100;
      var s = HEAD('呼吸作用过程：温度通过酶活性影响细胞呼吸', '模型以典型呼吸酶最适温度 35 ℃ 为例：低温只抑制活性，高温破坏酶空间结构导致变性');
      /* 左侧细胞与线粒体场景 */
      s += B(20, 54, 296, 222, '#fff8f2', '#efd4bd', 1.2, 8);
      /* 细胞质基质背景分子（热运动速度随温度） */
      var jSpeed = 1.2 + tempV * 0.12;
      for (var i = 0; i < 8; i++) {
        var mx = 42 + ((i * 31) % 240) + Math.sin(t * jSpeed + i) * (3 + tempV * 0.08);
        var my = 76 + ((i * 29) % 50) + Math.cos(t * jSpeed * 0.8 + i) * 4;
        s += C(mx, my, 3.2, '#f3c48d', '#c27d35', 0.8);
      }
      s += T(34, 72, '细胞质基质（分子热运动随温度加快）', '#9c6225', 8.8, 800);
      /* 葡萄糖酵解图标 */
      s += POLY([[48, 108], [58, 103], [68, 108], [68, 118], [58, 123], [48, 118]], '#ffd88a', ORANGE, 1.2) + T(58, 135, '葡萄糖', GRAY, 8.6, 800, 'middle');
      s += flowArrow(70, 113, 96, 113, ORANGE, 2);
      s += T(84, 104, '酶', GRAY, 8, 700, 'middle');
      /* 线粒体外膜与内膜嵴（双层膜结构） */
      s += rotEllipsePath(196, 180, 86, 56, '#ffe8cf', '#c96d2c', 3);
      s += rotEllipsePath(196, 180, 79, 49, '#fff5e9', '#e08a45', 1.6);
      /* 嵴：内膜向内折叠形成的波浪隔片 */
      for (var cidx = 0; cidx < 4; cidx++) {
        var cx0 = 146 + cidx * 30;
        var dcr = 'M ' + (cx0 - 8) + ' 158 Q ' + (cx0 + 14) + ' 166 ' + (cx0 - 4) + ' 178 L ' + (cx0 + 4) + ' 200';
        s += PATH(dcr, 'none', '#d9732f', 4.2) + PATH(dcr, 'none', '#ffd3a3', 1.6);
      }
      s += T(196, 174, '线粒体基质', '#8f4b1c', 9.5, 800, 'middle');
      s += B(84, 226, 224, 15, 'rgba(255,248,241,.94)', 'none', 0, 4) + T(196, 237, '线粒体：内膜折叠成嵴（有氧呼吸主要场所）', BROWN, 9.2, 800, 'middle');
      /* ATP 能量粒子释放：数量与涌出频率严格随酶活性 a 变化 */
      var atpN = Math.max(1, Math.round(a * 8));
      for (i = 0; i < atpN; i++) {
        var ph = ((t * (0.15 + a * 0.45) + i / atpN) % 1);
        var ax = 158 + (i % 4) * 24 + Math.sin(i * 2) * 4, ay = 190 - ph * 68;
        s += C(ax, ay, 8, '#ffe066', ORANGE, 1) + T(ax, ay + 2.8, 'A', '#8f4b00', 7.5, 800, 'middle');
      }
      s += T(260, 118, 'ATP', GOLD, 9.5, 800) + T(240, 72, '产生 ATP', ORANGE, 9.4, 800);
      /* 有氧呼吸气体交换箭头：O₂ 进入线粒体、CO₂ 排出 */
      s += flowArrow(64, 160, 112, 168, BLUE, 2.2) + T(56, 152, 'O₂', BLUE, 9.5, 800);
      s += flowArrow(112, 212, 62, 224, GRAY, 2.2) + T(48, 236, 'CO₂', GRAY, 9.5, 800);

      /* 右侧温度—酶活性曲线 */
      var gx = 346, gy = 244, gw = 174, gh = 158;
      s += B(330, 54, 198, 222, '#ffffff', '#c8d6ea', 1.2, 8);
      s += T(340, 72, '温度—呼吸酶活性曲线', NAVY, 10.2, 800);
      function X(tp) { return gx + tp / 45 * gw; }
      function Y(ac) { return gy - ac / 110 * gh; }
      /* 低温区与高温变性区背景色带 */
      s += POLY([[gx, gy - gh], [X(20), gy - gh], [X(20), gy], [gx, gy]], 'rgba(47,111,237,.06)', 'none', 0);
      s += POLY([[X(38), gy - gh], [gx + gw, gy - gh], [gx + gw, gy], [X(38), gy]], 'rgba(232,89,42,.08)', 'none', 0);
      s += L(gx, gy - gh, gx, gy, GRAY, 1.4) + flowArrow(gx + gw - 8, gy, gx + gw, gy, GRAY, 1.4);
      [0, 15, 35, 45].forEach(function (tv) { s += T(X(tv), gy + 12, String(tv), GRAY, 8.2, 700, 'middle'); });
      s += T(gx - 4, Y(100) + 3, '100%', GRAY, 7.8, 700, 'end') + L(gx - 3, Y(100), gx + 3, Y(100), GRAY, 1);
      s += T(gx - 4, Y(50) + 3, '50%', GRAY, 7.8, 700, 'end');
      /* 最适温度虚线 */
      s += L(X(35), gy, X(35), Y(100), GREEN, 1.1, true) + T(X(35) - 2, Y(100) - 5, '最适 35℃', GREEN, 8, 800, 'end');
      var cp = [];
      for (var tt = 0; tt <= 45; tt += 0.5) cp.push([X(tt), Y(actAt(tt))]);
      s += PATH(cp.map(function (p, idx) { return (idx ? 'L ' : 'M ') + n(p[0], 1) + ' ' + n(p[1], 1); }).join(' '), 'none', ORANGE, 2.6);
      var px = X(tempV), py = Y(c.act);
      s += L(px, py, px, gy, RED, 1.1, true) + C(px, py, 5.5, RED, '#fff', 1.8);
      s += T(px + 6, py - 8, '活性 ' + fmt(c.act, 1) + '%', RED, 9.2, 800, 'middle');
      s += T(434, 96, '低温抑制区', BLUE, 8.2, 700, 'middle') + T(488, 96, '高温变性', RED, 8.2, 700, 'middle');
      s += NOTE(24, 282, 502, 46, [
        ['当前结果', '环境温度 ' + tempV + ' ℃ → 呼吸酶相对活性（相对呼吸速率）= ' + fmt(c.act, 1) + '%（以最适温度下最大速率为 100%）', ORANGE, 9.4],
        ['教材结论', c.way + '；呼吸作用白天黑夜都在进行（并非只在线粒体：第一阶段在细胞质基质）', RED, 9.2]
      ]);
      return SVG(s);
    }
    function rotEllipsePath(cx, cy, rx, ry, fill, stroke, sw) {
      return EL(cx, cy, rx, ry, fill, stroke, sw);
    }
    setModel('bio-j20', {
      params: [{ key: 'temp', label: '环境温度 (℃)', min: 0, max: 45, step: 1, def: 25, unit: ' ℃' }],
      calc: function (v) { return calcR(v); },
      draw: draw,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>环境温度</b>', '<b>' + c.temp + ' ℃</b>') +
          kv('<b>相对呼吸速率 / 酶活性</b>', '<b>' + fmt(c.act, 1) + '%</b>（以本模型最适温度 35 ℃ 时的最大速率为 100%，模型估算值）') +
          kv('温度效应解释', c.way) +
          kv('有氧呼吸反应式', 'C₆H₁₂O₆ ＋ 6O₂ ＋ 6H₂O —酶→ 6CO₂ ＋ 12H₂O ＋ 能量（场所：细胞质基质和线粒体，线粒体是主要场所）') +
          kv('易错辨析', '低温只抑制酶活性、不破坏空间结构（升温可恢复）；高温使酶变性失活（不可逆）。呼吸作用白天黑夜均进行');
      }
    });
    ensureTick(byId('bio-j20'));
  })();

  /* ---------- 12. bio-s04 被动运输：磷脂双分子层 + 通道蛋白（仅协助扩散出现）+ 两侧精确分子数 ---------- */
  (function () {
    function calcP(v) {
      var k = Math.round(clamp(v.k, 0, 1)), d = clamp(Number(v.d), 10, 100);
      /* 每 5 单位浓度差对应 1 个分子的图示差额：d 取 5 的倍数时两侧分子数均为整数 */
      var NR = 6, NL = NR + d / 5;
      return { k: k, d: d, NL: NL, NR: NR, diff: NL - NR, modeName: k === 1 ? '协助扩散' : '自由扩散' };
    }
    function phospholipid(x, y, dir, bob) {
      /* dir=1 上排头部朝下尾；dir=-1 下排头部朝上尾 */
      var yy = y + bob;
      return C(x, yy, 4.2, '#f5b94c', '#b57716', 0.9) +
        L(x - 1.6, yy + dir * 4, x - 1.6, yy + dir * 15, '#8a6433', 1.5) + L(x + 1.6, yy + dir * 4, x + 1.6, yy + dir * 15, '#8a6433', 1.5);
    }
    function draw(v) {
      var c = calcP(v), t = v._t || 0, k = c.k;
      var s = HEAD('被动运输：' + c.modeName, '顺浓度梯度扩散（高浓度侧 → 低浓度侧），不消耗 ATP；图示瞬时分子数与读数完全一致');
      s += B(22, 56, 496, 222, k === 1 ? '#f5f9ff' : '#fbfcff', '#c6d6ee', 1.2, 8);
      s += T(34, 74, '膜外（高浓度侧）', BLUE, 11, 800) + T(34, 90, '分子数 N₁ = ' + c.NL + ' 个', BLUE, 10.5, 800);
      s += T(34, 214, '膜内（低浓度侧）', TEAL, 11, 800) + T(34, 230, '分子数 N₂ = ' + c.NR + ' 个', TEAL, 10.5, 800);
      s += T(34, 250, '瞬时浓度差对应分子差额 = ' + c.diff + ' 个', PURPLE, 9.4, 800);
      /* 磷脂双分子层：横向 x=90..512，两排头与尾相对，中间留出通道位置 */
      var yTop = 152, yBot = 182, chX = 320;
      for (var i = 0; i < 32; i++) {
        var px = 96 + i * 13.2, bob = Math.sin(t * 2 + i * 0.6) * 0.8;
        /* 协助扩散时在 x≈chX 处留出蛋白嵌入位置（跳过 3 个磷脂分子） */
        if (k === 1 && Math.abs(px - chX) < 23) continue;
        s += phospholipid(px, yTop, 1, bob) + phospholipid(px, yBot, -1, -bob);
      }
      /* 协助扩散画嵌入通道蛋白；自由扩散不画任何转运蛋白，改画磷脂间隙提示 */
      if (k === 1) {
        s += PATH('M ' + (chX - 20) + ' 140 C ' + (chX - 8) + ' 140 ' + (chX - 10) + ' 196 ' + (chX - 22) + ' 196 L ' + (chX - 28) + ' 192 C ' + (chX - 20) + ' 178 ' + (chX - 22) + ' 156 ' + (chX - 28) + ' 144 Z', '#9b8cf0', '#5b48b8', 1.4);
        s += PATH('M ' + (chX + 20) + ' 140 C ' + (chX + 8) + ' 140 ' + (chX + 10) + ' 196 ' + (chX + 22) + ' 196 L ' + (chX + 28) + ' 192 C ' + (chX + 20) + ' 178 ' + (chX + 22) + ' 156 ' + (chX + 28) + ' 144 Z', '#9b8cf0', '#5b48b8', 1.4);
        
      } else {
        s += L(chX - 12, 196, chX - 24, 262, BLUE, 1.2, true) + B(chX - 136, 260, 238, 20, '#eef7ff', BLUE, 1, 5) + T(chX - 17, 274, '自由扩散：无通道蛋白，直接穿膜', BLUE, 9.2, 800, 'middle');
      }
      /* 上方高浓度侧：精确 N₁ 个橙色分子（网格排列 + 热运动抖动，计数准确） */
      var cols = 8;
      for (i = 0; i < c.NL; i++) {
        var r = Math.floor(i / cols), col = i % cols;
        var mx = 170 + col * 44 + Math.sin(t * 2.5 + i * 1.7) * 3;
        var my = 90 + r * 12 + Math.cos(t * 2.1 + i) * 1.2;
        s += C(mx, my, 4.4, '#ff8f3d', '#c9570b', 1);
      }
      /* 下方低浓度侧：精确 N₂=6 个分子 */
      for (i = 0; i < c.NR; i++) {
        var bx = 124 + i * 52 + Math.sin(t * 2.2 + i) * 4, by = 210 + (i % 2) * 14 + Math.cos(t * 2 + i) * 2;
        s += C(bx, by, 4.4, '#ff8f3d', '#c9570b', 1);
      }
      /* 净扩散方向主箭头与运动示踪分子 */
      var passX = k === 1 ? chX : 200;
      var speed = 0.35 + c.d * 0.0045;
      for (i = 0; i < 3; i++) {
        var u = ((t * speed + i / 3) % 1);
        var yy = 118 + u * 98;
        if (yy > 142 && yy < 192 && k === 0) {
          /* 自由扩散分子在磷脂尾部间穿行，x 略偏间隙 */
        }
        s += C(passX + (k === 1 ? 0 : (i - 1) * 3), yy, 5.2, '#ff5f2b', '#fff', 1.2);
      }
      s += flowArrow(passX + 36, 134, passX + 36, 198, BLUE, 2.6);
      s += B(passX + 40, 159, 66, 15, 'rgba(255,255,255,.94)', 'none', 0, 4) + T(passX + 73, 171, '净移动方向', BLUE, 8.8, 800, 'middle');
      /* 右侧 ATP 卡片 */
      s += B(404, 204, 104, 56, '#f3faf1', GREEN, 1.2, 6) + T(456, 224, '能量消耗：0', GREEN, 10.5, 800, 'middle') + T(456, 242, '不需要 ATP', GRAY, 9, 700, 'middle') + T(456, 255, '顺浓度梯度自发进行', GRAY, 7.8, 600, 'middle');
      s += NOTE(24, 282, 502, 46, [
        ['方式辨析', k === 1 ? '协助扩散：需通道/载体蛋白协助（图中紫色蛋白），不耗 ATP；例：葡萄糖进红细胞、离子经通道' : '自由扩散：直接穿过磷脂双分子层（图中无蛋白通道）；例：O₂、CO₂、水分子自由穿膜', PURPLE, 9.4],
        ['图示计数', '瞬时快照：上方高浓度侧画 ' + c.NL + ' 个分子、下方低浓度侧画 ' + c.NR + ' 个分子（浓度差 d=' + c.d + ' 每 5 单位对应 1 个图示分子差）', BLUE, 9.2]
      ]);
      return SVG(s);
    }
    setModel('bio-s04', {
      params: [
        { key: 'k', label: '被动运输方式', type: 'choice', def: 1, options: [{ label: '自由扩散', v: 0 }, { label: '协助扩散', v: 1 }] },
        { key: 'd', label: '膜两侧浓度差 d（相对浓度单位）', min: 10, max: 100, step: 5, def: 70 }
      ],
      calc: function (v) { return calcP(v); },
      draw: draw,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>运输方式</b>', '<b>' + c.modeName + '</b>（顺浓度梯度，不消耗 ATP）') +
          kv('转运蛋白需求', c.k === 1 ? '<b>需要</b>通道蛋白或载体蛋白（图中有紫色通道蛋白），有专一性；协助扩散还可能饱和' : '<b>不需要</b>任何转运蛋白（图中无通道蛋白），直接穿过磷脂双分子层') +
          kv('图示瞬时分子数', '高浓度侧 <b>' + c.NL + ' 个</b>、低浓度侧 <b>' + c.NR + ' 个</b>，图示分子数差 = <b>' + c.diff + ' 个</b>') +
          kv('浓度差与速率关系', '浓度差 d = ' + c.d + '（每 5 单位对应 1 个图示分子差额）→ 浓度差越大，净扩散箭头移动越快；载体参与时达饱和后速率不再随浓度无限增大');
      }
    });
    ensureTick(byId('bio-s04'));
  })();

  /* ---------- 13. bio-j18 蒸腾作用：保卫细胞开度随光照改变气孔间隙，水蒸气经气孔逸出 ---------- */
  (function () {
    function calcT(v) {
      var lightV = clamp(Number(v.light), 0, 100), open = lightV > 12;
      var apUm = open ? Number(((lightV - 12) / 88 * 8).toFixed(2)) : 0; /* 开度 0~8 μm（典型气孔开度范围） */
      var rate = open ? Math.round(20 + (lightV - 12) / 88 * 80) : 4;      /* 相对蒸腾强度 %（模型最大为 100%） */
      return { light: lightV, open: open, ap: apUm, rate: rate };
    }
    function draw(v) {
      var c = calcT(v), lightV = c.light, t = v._t || 0;
      var s = HEAD('蒸腾作用：光照强弱如何控制气孔开闭', '气孔由一对肾形保卫细胞围成；开度以气孔内缘间距（μm）精确标定，蒸腾强度为模型相对值');
      s += B(20, 54, 500, 222, '#f5fbf4', '#c3e0c4', 1.2, 8);
      /* 太阳与光线箭头（放右上晴空区，避开左上指标牌） */
      if (lightV > 0) s += C(476, 74, 15, '#ffd43b', ORANGE, 1.4);
      var rays = Math.floor(lightV / 20);
      for (var i = 0; i < rays; i++) { var rx = 452 - i * 34; s += flowArrow(rx + 12, 64, rx - 4, 100, GOLD, 1.8 + lightV * 0.016); }
      s += T(476, 50, '光照 ' + lightV + '%', ORANGE, 9.4, 800, 'middle');
      /* 下表皮细胞马赛克（不规则多边形表皮细胞） */
      var epid = [[24, 132, 82, 128], [108, 126, 182, 126], [336, 126, 414, 126], [418, 128, 510, 128], [24, 230, 90, 262], [90, 236, 176, 264], [344, 238, 434, 264], [432, 234, 510, 262]];
      epid.forEach(function (p) {
        s += POLY([[p[0], p[1] + 14], [p[2], p[1]], [p[2] + 4, p[3] - 12], [p[0] + 4, p[3]]], '#cbe8b9', '#7ab368', 1.2);
        s += EL((p[0] + p[2]) / 2, (p[1] + p[3]) / 2 + 8, 7, 5, '#a3d48d', GREEN, 0.8);
      });
      /* 保卫细胞：中间气孔间隙随 ap 变化（apUm 0~8 μm -> 像素间隙 0~52 px） */
      var gap = c.ap / 8 * 52, cx = 262;
      var innerL = cx - gap / 2, innerR = cx + gap / 2;
      var leftD = 'M ' + innerL + ' 126 C ' + (innerL - 68) + ' 120 ' + (innerL - 72) + ' 238 ' + innerL + ' 232 C ' + (innerL - 34) + ' 224 ' + (innerL - 32) + ' 134 ' + innerL + ' 126 Z';
      var rightD = 'M ' + innerR + ' 126 C ' + (innerR + 68) + ' 120 ' + (innerR + 72) + ' 238 ' + innerR + ' 232 C ' + (innerR + 34) + ' 224 ' + (innerR + 32) + ' 134 ' + innerR + ' 126 Z';
      s += PATH(leftD, '#6fbf5e', '#2f7a30', 2) + PATH(rightD, '#6fbf5e', '#2f7a30', 2);
      /* 保卫细胞叶绿体小点与细胞核 */
      [[innerL - 24, 156], [innerL - 28, 184], [innerL - 22, 208], [innerR + 24, 156], [innerR + 28, 184], [innerR + 22, 208]].forEach(function (p) { s += C(p[0], p[1], 4, '#2f8f3c', '#1b5e25', 0.7); });
      s += C(innerL - 44, 178, 8, '#b8e3a0', GREEN, 1) + C(innerR + 44, 178, 8, '#b8e3a0', GREEN, 1);
      /* 气孔腔背景亮光与开度双向标尺 */
      s += B(innerL - 1, 128, Math.max(1.5, gap + 2), 102, gap > 1 ? 'rgba(190,235,255,.75)' : 'rgba(70,110,60,.35)', 'none', 0, 2);
      if (gap >= 8) {
        s += L(innerL, 244, innerR, 244, RED, 1.4) + T(cx, 256, '开度 ' + fmt(c.ap, 2) + ' μm', RED, 8.6, 800, 'middle');
      }
      s += T(cx, 118, c.open ? '气孔张开' : '气孔关闭', c.open ? BLUE : GRAY, 10.5, 800, 'middle');
      /* 水蒸气逸出（沿气孔向上运动的蓝色水汽分子，数量与速率随 rate） */
      if (c.open) {
        var vn = Math.max(2, Math.round(c.rate / 14));
        for (i = 0; i < vn; i++) {
          var u = ((t * (0.35 + c.rate * 0.005) + i / vn) % 1);
          var vx = cx + Math.sin(u * 8 + i) * (3 + (1 - u) * 4), vy = 214 - u * 126;
          s += C(vx - 2.4, vy, 2.6, '#8ad4ff', BLUE, 0.6) + C(vx + 2.4, vy, 2.6, '#8ad4ff', BLUE, 0.6) + C(vx, vy - 2.6, 2.6, '#e3f5ff', BLUE, 0.5);
        }
        s += flowArrow(cx + 116, 208, cx + 116, 138, BLUE, 2.4) + T(cx + 124, 172, '水蒸气逸出', BLUE, 9.2, 800);
        s += flowArrow(cx - 116, 208, cx - 116, 150, PURPLE, 2) + T(cx - 120, 226, 'CO₂ 进入', PURPLE, 8.8, 700, 'middle');
      } else {
        s += T(400, 174, '光照弱，保卫细胞失水', GRAY, 9, 700) + T(400, 190, '气孔关闭，蒸腾很弱', GRAY, 9, 700);
      }
      /* 左侧指标牌 */
      s += B(24, 62, 196, 46, '#ffffff', '#9ec7e8', 1.1, 6) + T(32, 80, '气孔开度 ' + fmt(c.ap, 2) + ' μm（光照 ' + lightV + '%）', BLUE, 9.2, 800) + T(32, 97, '蒸腾相对强度 ' + c.rate + '%', GREEN, 9.4, 800);
      s += NOTE(24, 282, 502, 46, [
        ['当前状态', '光照 ' + lightV + '% → 保卫细胞' + (c.open ? '吸水膨胀、气孔张开（开度 ' + fmt(c.ap, 2) + ' μm）' : '失水收缩、气孔关闭') + '；蒸腾相对强度 ' + c.rate + '%（模型相对值）', BLUE, 9.4],
        ['教材要点', '植物吸收的水分约 99% 通过蒸腾作用散失（合理经验近似值）；蒸腾拉力促进根吸水和木质部水分运输、降低叶温', RED, 9.4]
      ]);
      return SVG(s);
    }
    setModel('bio-j18', {
      params: [{ key: 'light', label: '光照强度（相对值 0~100）', min: 0, max: 100, step: 2, def: 80, unit: '%' }],
      calc: function (v) { return calcT(v); },
      draw: draw,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>光照与气孔状态</b>', '光照 <b>' + c.light + '%</b> → 气孔<b>' + (c.open ? '张开' : '关闭') + '</b>') +
          kv('<b>气孔开度</b>', '<b>' + fmt(c.ap, 2) + ' μm</b>（模型设定最大开度 8 μm；保卫细胞吸水膨胀时内壁间距拉大）') +
          kv('<b>蒸腾强度（相对值）</b>', '<b>' + c.rate + '%</b>（以本模型光照 100% 时的蒸腾速率为 100%，光强 ≤12% 时接近关闭态）') +
          kv('蒸腾作用意义', '促进根吸收水分及水和无机盐在木质部导管中向上运输；降低叶片表面温度；参与生物圈水循环');
      }
    });
    ensureTick(byId('bio-j18'));
  })();

  /* ---------- 14. bio-j33 肺泡与血液气体交换：肺泡呼吸扩张 + 膈肌同步升降 + O₂/CO₂ 跨膜扩散 ---------- */
  (function () {
    function calcG(v) {
      var vent = clamp(Number(v.v), 10, 100);
      return { v: vent, o2: 20 + vent * 0.7, o2idx: Number((20 + vent * 0.7).toFixed(1)) };
    }
    function draw(v) {
      var c = calcG(v), t = v._t || 0;
      var w = 2.2, ph = t * w, sinp = Math.sin(ph), cosp = Math.cos(ph);
      var inhale = cosp >= 0; /* d/dt sin = cos：相位上行（sin 增大）时为吸气，肺泡半径增大 */
      var amp = 2 + c.v * 0.09, r = 54 + amp * sinp;
      var cx = 174, cy = 154, diaphY = 242 + 13 * sinp;
      var s = HEAD('肺泡与血液的气体交换（呼吸运动＋扩散）', '当前：' + (inhale ? '吸气（膈肌收缩下降、肺泡扩张，新鲜空气入肺）' : '呼气（膈肌舒张上升、肺泡回缩，废气排出）') + ' —— 扩张幅度与通气量成正比');
      s += B(20, 54, 502, 222, '#f3f8ff', '#c4d6ef', 1.2, 8);
      /* 气管与支气管 */
      s += PATH('M 150 56 L 150 90 L 166 108', 'none', '#b7d3ee', 12);
      s += PATH('M 150 56 L 150 90 L 166 108', 'none', '#5c89b8', 2);
      /* 主肺泡囊（半径 r 动态变化） */
      s += C(cx, cy, r, '#ffe4dc', '#d96d55', 2.4) + C(cx, cy, r - 5, '#fff5f0', 'none', 0);
      /* 小肺泡簇（三个相邻小泡一起呼吸胀缩） */
      s += C(cx - r * 0.95, cy - r * 0.5, r * 0.32, '#ffe8de', '#d96d55', 1.5);
      s += C(cx + r * 0.95, cy - r * 0.45, r * 0.32, '#ffe8de', '#d96d55', 1.5);
      s += C(cx, cy - r * 1.02, r * 0.28, '#ffe8de', '#d96d55', 1.5);
      /* 肺泡内 O₂ 分子（红色双球）与 CO₂ 分子（灰蓝球） */
      for (var i = 0; i < 8; i++) {
        var a = i * TAU / 8 + t * 0.3, rr = r * (0.35 + (i % 2) * 0.3);
        var ox = cx + rr * Math.cos(a), oy = cy + rr * Math.sin(a);
        s += C(ox - 2.5, oy, 2.8, '#ef4b3a', 'none', 0) + C(ox + 2.5, oy, 2.8, '#ef4b3a', 'none', 0);
      }
      s += T(cx, cy - 6, '肺泡腔', RED, 10, 800, 'middle') + T(cx, cy + 12, 'O₂ 分压高', RED, 9, 700, 'middle');
      /* 包绕肺泡的毛细血管网（环形血管通道，血细胞流动） */
      var capR = r + 13;
      s += C(cx, cy, capR, 'none', '#9b8fd0', 11) + C(cx, cy, capR, 'none', '#6f5fc4', 1.2);
      for (i = 0; i < 10; i++) {
        var ba = i * TAU / 10 + t * (0.4 + c.v * 0.004);
        var bx = cx + capR * Math.cos(ba), by = cy + capR * Math.sin(ba);
        /* 左侧（入肺端）偏紫=静脉血，右侧（出肺端）鲜红=动脉血 */
        var bloodCol = Math.cos(ba) < -0.1 ? '#8b4bb8' : '#d62828';
        s += EL(bx, by, 5.2, 3.4, bloodCol, '#4a1d4e', 0.6);
      }
      /* 膈肌穹顶（呼吸升降，与肺泡半径同步） */
      s += PATH('M 42 ' + n(diaphY, 1) + ' Q ' + cx + ' ' + n(diaphY - 34, 1) + ' 312 ' + n(diaphY, 1) + ' L 312 ' + n(diaphY + 12, 1) + ' L 42 ' + n(diaphY + 12, 1) + ' Z', '#d98b6c', '#9e563c', 1.5);
      s += B(168, diaphY - 2, 188, 15, 'rgba(255,248,235,.94)', 'none', 0, 4) + T(262, diaphY + 9, '膈肌（' + (inhale ? '收缩下移 ↓' : '舒张上移 ↑') + '）', '#5c2d1b', 8.8, 800, 'middle');
      /* O₂ 跨膜扩散箭头（肺泡内 → 毛细血管）：箭头从肺泡边界指向外侧血管 */
      var diffN = 2 + Math.round(c.v / 25);
      for (i = 0; i < diffN; i++) {
        var ang = -0.55 + i * 0.32;
        var x1 = cx + (r - 16) * Math.cos(ang), y1 = cy + (r - 16) * Math.sin(ang);
        var x2 = cx + (capR + 12) * Math.cos(ang), y2 = cy + (capR + 12) * Math.sin(ang);
        s += flowArrow(x1, y1, x2, y2, RED, 2 + c.v / 60);
      }
      /* CO₂ 扩散箭头（毛细血管 → 肺泡内）方向相反 */
      for (i = 0; i < 3; i++) {
        var ang2 = Math.PI - 0.35 + i * 0.36;
        var cx1 = cx + (capR + 14) * Math.cos(ang2), cy1 = cy + (capR + 14) * Math.sin(ang2);
        var cx2 = cx + (r - 14) * Math.cos(ang2), cy2 = cy + (r - 14) * Math.sin(ang2);
        s += flowArrow(cx1, cy1, cx2, cy2, '#5b6b8c', 2.2);
      }
      s += flowArrow(cx + r + 6, cy - r - 26, cx + r + 26, cy - r - 26, RED, 1.8) + T(cx + r + 32, cy - r - 22, 'O₂：肺泡→血液', RED, 9.4, 800);
      s += flowArrow(cx - r - 44, cy + 4, cx - r - 12, cy + 4, '#5b6b8c', 1.8) + T(cx - r - 26, cy - 10, 'CO₂ 入肺泡', '#4a5875', 8.4, 800, 'middle');
      /* 右侧说明与指标卡 */
      var rx = 358;
      s += B(rx, 62, 158, 206, '#ffffff', '#c4d6ef', 1.2, 8);
      s += T(rx + 12, 82, '交换结果（血流变化）', NAVY, 10, 800);
      s += C(rx + 24, 108, 8, '#8b4bb8', '#5c2c7d', 1) + T(rx + 38, 112, '入肺前：静脉血', PURPLE, 9.4, 800);
      s += flowArrow(rx + 24, 122, rx + 24, 142, RED, 2);
      s += C(rx + 24, 156, 8, '#d62828', '#8f1616', 1) + T(rx + 38, 160, '出肺后：动脉血', RED, 9.4, 800);
      s += T(rx + 12, 186, '肺通气相对强度 v = ' + c.v, BLUE, 9.4, 800);
      s += T(rx + 12, 206, '血液含氧相对指数', GRAY, 9, 700);
      s += T(rx + 12, 224, fmt(c.o2idx, 1), RED, 14, 800);
      s += T(rx + 12, 248, '（模型相对指数，无物理单位）', GRAY, 8, 600);
      s += NOTE(24, 282, 502, 46, [
        ['扩散动力与结构', '靠<b>气体分压差</b>扩散：O₂ 肺泡→血液、CO₂ 血液→肺泡；肺泡壁与毛细血管壁均仅一层上皮细胞，共穿 2 层细胞（4 层膜）', BLUE, 9.3],
        ['易错辨析', '静脉血变动脉血发生在肺泡处；若计算进入红细胞与血红蛋白结合，氧气共穿 5 层膜（教材常见拓展）', RED, 9.2]
      ]);
      return SVG(s);
    }
    setModel('bio-j33', {
      params: [{ key: 'v', label: '肺通气量（相对强度 10~100）', min: 10, max: 100, step: 5, def: 70 }],
      calc: function (v) { return calcG(v); },
      draw: draw,
      readouts: function (v) {
        var c = this.calc(v);
        return kv('<b>通气量相对设定</b>', '<b>' + c.v + '</b>（通气量越大，图中肺泡呼吸胀缩幅度越大、O₂ 跨膜箭头越粗且越多）') +
          kv('血液含氧相对指数', '<b>' + fmt(c.o2idx, 1) + '</b>（原模型自定义相对指标 20＋0.7v，用于相对比较，<b>不是</b>血氧浓度或分压单位）') +
          kv('交换方向与方式', 'O₂：肺泡 → 血液；CO₂：血液 → 肺泡，均通过<b>扩散作用</b>（顺分压梯度，不耗能量）') +
          kv('结构适应', '肺泡多、表面积大；肺泡外包毛细血管；肺泡壁和毛细血管壁都仅由<b>一层上皮细胞</b>构成') +
          kv('血液成分变化', '肺泡处气体交换后：静脉血 → 动脉血（氧气增多、二氧化碳减少）');
      }
    });
    ensureTick(byId('bio-j33'));
  })();



  /* =====================================================================
     二、生物学科严谨性与具象化精修（续）
     ===================================================================== */

  /* ---------- bio-j35 尿液形成：正常水重吸收率、葡萄糖 100% 重吸收 ---------- */
  (function () {
    var m = byId('bio-j35'); if (!m) return;
    var params = [
      { key: 'r', label: '肾小管对水的重吸收率 (%)', min: 98, max: 99.8, step: 0.1, def: 99 }
    ];
    function calc(v) {
      var r = Math.round(clamp(v.r, 98, 99.8) * 10) / 10;
      var orig = 180; /* 教材常用每天形成原尿约 180 L（成人） */
      var urine = Number((orig * (1 - r / 100)).toFixed(3));
      var reWater = Number((orig - urine).toFixed(3));
      var state = r >= 99.4 ? '饮水较少或出汗多：抗利尿激素作用较强，重吸收多、尿量偏少'
        : r <= 98.5 ? '饮水较多等情况：重吸收相对减少，尿量偏多' : '正常生理调节范围内的尿量变化';
      return { r: r, orig: orig, urine: urine, reWater: reWater, state: state,
        gluRe: 100, gluUrine: 0 };
    }
    function draw(v) {
      var c = calc(v), s = '', t = v._t || 0;
      s += HEAD('尿液的形成：肾小球滤过 → 肾小管重吸收 → 终尿',
        '每天原尿约 ' + c.orig + ' L；水重吸收 ' + c.r + '% → 重吸收水 ' + c.reWater + ' L → 终尿 ' + c.urine + ' L/天');
      /* 左：肾小球毛细血管团（红）+ 肾小囊（黄） */
      s += B(22, 62, 156, 152, '#f8fbff', '#c9d6e8', 1.2, 8);
      s += T(100, 78, '① 肾小球与肾小囊', NAVY, 10.5, 800, 'middle');
      s += PATH('M 40 126 C 52 76 140 76 152 126 C 152 168 134 182 100 182 C 66 182 40 164 40 126', '#fff6d8', GOLD, 2);
      s += PATH('M 40 126 C 52 84 140 84 146 126 C 146 162 130 176 100 176 C 70 176 46 160 40 126', 'none', ORANGE, 1.2, true);
      /* 毛细血管球盘曲 */
      var gl = 'M 52 128 C 58 96 92 96 96 118 C 100 140 70 152 72 128 C 74 104 118 100 122 124 C 126 150 94 160 108 134 C 120 110 136 124 128 144';
      s += PATH(gl, 'none', RED, 6);
      s += PATH('M 28 132 L 56 128', 'none', RED, 5) + AR(28, 132, 54, 128, RED, 3);
      /* 血细胞与大分子蛋白质留在血管内（大蓝圈+大圆核） */
      for (var i = 0; i < 4; i++) {
        var bx = 70 + i * 15, by = 124 + Math.sin(i * 2) * 12;
        s += C(bx, by, 4.2, '#d93025', '#fff', 1);
      }
      /* 滤过小分子（尿素/水/无机盐/葡萄糖小蓝点）穿过滤过膜 */
      for (var j = 0; j < 6; j++) {
        var u = ((t * 0.45 + j / 6) % 1), fx = 112 + u * 44, fy = 122 - u * 22;
        s += C(fx, fy, 2.6, BLUE, 'none', 0);
      }
      s += AR(126, 114, 162, 104, BLUE, 2);
      s += T(100, 198, '滤过屏障：血细胞、大分子蛋白质留在血内', RED, 8.8, 700, 'middle');
      /* 中：原尿进入盘曲肾小管 */
      s += AR(166, 128, 196, 128, ORANGE, 3) + T(182, 118, '原尿', ORANGE, 9, 800, 'middle');
      var tub = 'M 196 128 C 214 108 232 108 244 126 C 258 148 224 160 232 184 C 240 208 286 208 292 178 C 296 158 272 150 282 126 C 292 102 318 104 326 128';
      s += PATH(tub, 'none', '#9fd0ff', 17) + PATH(tub, 'none', '#2f6fed', 1.3, true);
      s += T(262, 76, '② 肾小管（细长盘曲）', NAVY, 10.5, 800, 'middle');
      /* 管外毛细血管网 */
      s += PATH('M 210 96 C 250 86 310 88 338 104', 'none', RED, 2.5);
      s += PATH('M 206 204 C 250 214 310 210 336 192', 'none', RED, 2.5);
      /* 重吸收：水（数量随 r）、全部葡萄糖、部分无机盐回到周围毛细血管 */
      var nw = Math.max(2, Math.round(c.r - 96)); /* 98→2, 99→3, 99.8→4 条上箭头 */
      for (var k = 0; k < nw; k++) {
        var xx = 218 + k * 30;
        s += AR(xx, 162, xx, 98, BLUE, 1.6 + (c.r - 98) * 2.2);
        var up = ((t * 0.8 + k * 0.27) % 1);
        s += C(xx, 162 - up * 60, 2.5, '#7cc4ff', '#fff', 0.6);
      }
      s += B(172, 81, 180, 15, '#ffffff', 'none', 0, 4) + T(262, 92, '水、全部葡萄糖等回血液', BLUE, 9, 800, 'middle');
      /* 葡萄糖 100% 标记小圆 */
      s += C(246, 118, 3.4, GOLD, '#8a5a00', 0.8) + C(276, 138, 3.4, GOLD, '#8a5a00', 0.8);
      s += T(258, 224, '金黄色点＝葡萄糖：重吸收 100%，正常终尿中 0', BROWN, 8.6, 700, 'middle');
      /* 右：终尿导出与量筒 */
      s += AR(330, 128, 366, 128, BLUE, 2.8);
      s += B(372, 82, 62, 132, '#eef7ff', BLUE, 1.8, 5);
      s += L(380, 108, 392, 108, GRAY, 1) + L(380, 132, 392, 132, GRAY, 1) + L(380, 156, 392, 156, GRAY, 1);
      /* 相对原尿的终尿液位（1.8/180=1%，用放大标尺柱显示） */
      s += B(456, 62, 68, 152, '#fff', '#c9d6e8', 1.2, 6);
      s += T(490, 78, '终尿量标尺', NAVY, 9.2, 800, 'middle');
      s += T(490, 92, '(L/天)', GRAY, 8.2, 600, 'middle');
      var maxU = 4, hh = clamp(c.urine / maxU, 0, 1) * 100;
      s += B(478, 196 - hh, 24, Math.max(1.5, hh), BLUE, '#1d4ed8', 0.8, 2);
      s += L(471, 151, 478, 151, GRAY, 1.2) + T(468, 154, '1.5 L', GRAY, 7.5, 600, 'end');
      s += L(471, 106, 478, 106, GRAY, 1.2) + T(468, 109, '3.0 L', GRAY, 7.5, 600, 'end');
      s += T(490, 206, c.urine + ' L', BLUE, 10, 800, 'middle');
      s += T(403, 222, '含尿素、水、无机盐', GRAY, 8.4, 700, 'middle');
      s += T(403, 234, '正常：不含葡萄糖', GREEN, 8.6, 800, 'middle');
      /* 底部结论 NOTE */
      s += NOTE(22, 244, 502, 80, [
        ['滤过结果', '原尿中约 180 L/天，含葡萄糖但无血细胞、无大分子蛋白质', ORANGE, 9.6],
        ['重吸收守恒', '回吸水 ' + c.reWater + ' L + 终尿 ' + c.urine + ' L = 原尿 180 L；葡萄糖重吸收 100%', BLUE, 9.6],
        ['尿糖原因', '尿糖高多因血糖过高超过肾小管重吸收能力（或肾小管病变），不是水重吸收率低导致', RED, 9.4]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return kvs([
        ['原尿（每天）', '约 <b>180 L</b>（肾小球滤过形成；血细胞与大分子蛋白质不能滤过）'],
        ['水重吸收率 / 回吸水量', '<b>' + c.r + '%</b> → 回吸收水 <b>' + c.reWater + ' L</b>（占原尿水的比例按模型设定）'],
        ['终尿量（每天）', '180 × (1 − ' + c.r + '%) = <b>' + c.urine + ' L</b>（液体体积精确计算值）'],
        ['尿液葡萄糖', '<b>正常为 0（阴性）</b>：肾小管对葡萄糖重吸收率为 100%，只要血糖未超肾糖阈'],
        ['当前状态解读', c.state],
        ['易错辨析', '原尿含葡萄糖、正常尿液不含；尿中出现葡萄糖常见于血糖过高超过肾小管重吸收上限']
      ]);
    }
    setModel('bio-j35', { params: params, calc: calc, draw: draw, readouts: readouts,
      presets: [
        { id: 'r1', label: '平衡（99.0%）', vals: { r: 99 } },
        { id: 'r2', label: '出汗多（99.6%）', vals: { r: 99.6 } },
        { id: 'r3', label: '饮水多（98.4%）', vals: { r: 98.4 } }
      ], hint: '肾小管重吸收的是「大部分水」而非固定 90%：成人通常重吸收原尿水的约 99%，每天排出约 1.5～2 L 尿液。' });
  })();

  /* ---------- bio-j41 激素调节：人体腺体定位 + 激素经血液循环作用于靶器官 ---------- */
  (function () {
    var m = byId('bio-j41'); if (!m) return;
    var INFO = [
      { name: '生长激素', gland: '垂体（脑底部）', gx: 118, gy: 79, tx: 120, ty: 190, tname: '骨骼（长骨骨骺）', func: '促进生长，尤其促进蛋白质合成和骨的生长', less: '幼年不足→侏儒症（身材矮小，智力一般正常）', more: '幼年过多→巨人症；成年过多→肢端肥大症', color: ORANGE },
      { name: '甲状腺激素', gland: '甲状腺（颈部喉下方）', gx: 118, gy: 106, tx: 168, ty: 168, tname: '几乎全身组织细胞', func: '促进新陈代谢和生长发育，提高神经系统兴奋性', less: '幼年不足→呆小症（身材矮小且智力低下）；成年缺碘易甲状腺肿', more: '分泌过多→甲状腺功能亢进（食量大、消瘦、易激动）', color: GOLD },
      { name: '胰岛素', gland: '胰岛（胰腺内散布）', gx: 128, gy: 150, tx: 104, ty: 142, tname: '肝脏、肌肉等组织', func: '促进血糖合成糖原、加速血糖分解利用，从而降低血糖', less: '胰岛素分泌不足→血糖升高，可能患糖尿病', more: '分泌过多→血糖过低，出现低血糖症状', color: GREEN },
      { name: '肾上腺素', gland: '肾上腺（双肾上方）', gx: 98, gy: 160, tx: 112, ty: 124, tname: '心脏、血管及肝脏', func: '应急反应：使心跳加快、血压升高、肝糖原分解血糖升高', less: '应急反应能力减弱', more: '情绪激动或遇到紧急情况时分泌明显增多', color: PURPLE }
    ];
    var params = [{ key: 'k', label: '选择激素（同步切换分泌腺与靶器官）', type: 'choice', def: 0,
      options: INFO.map(function (q, i) { return { label: q.name, v: i }; }) }];
    function idx(v) { return Math.round(clamp(v.k, 0, 3)); }
    function draw(v) {
      var k = idx(v), c = INFO[k], t = v._t || 0, s = '';
      s += HEAD('激素调节：内分泌腺 → 毛细血管 → 靶器官 / 靶细胞',
        c.gland + '分泌「' + c.name + '」→ 直接入血随血流运输 → 作用于靶细胞（靶细胞有特异性受体）');
      /* 左：人体轮廓（头、躯干、四肢） */
      var body = 'M 118 58 C 98 58 96 82 108 92 C 100 98 84 102 80 116 L 66 168 C 64 176 72 178 76 170 L 92 126 L 96 182 L 94 226 C 94 232 104 232 106 226 L 116 186 L 124 226 C 126 232 136 232 136 226 L 138 182 L 142 126 L 158 170 C 162 178 170 176 168 168 L 154 116 C 150 102 136 98 128 92 C 140 82 138 58 118 58 Z';
      s += PATH(body, '#fff4e8', '#c9a27e', 1.8);
      /* 脊柱与长骨示意 */
      s += L(117, 98, 117, 182, '#e5d4c3', 4) + L(103, 186, 100, 224, '#e5d4c3', 4) + L(130, 186, 130, 224, '#e5d4c3', 4);
      s += T(117, 52, '人体主要内分泌腺与靶部位', NAVY, 10, 800, 'middle');
      /* 双肾 */
      s += EL(101, 162, 5, 8, '#e8b4b8', '#b76e79', 1) + EL(133, 162, 5, 8, '#e8b4b8', '#b76e79', 1);
      /* 血管循环：上行红主动脉与下行蓝腔静脉 */
      s += PATH('M 112 124 C 108 150 110 174 110 196 M 112 124 L 106 186 M 124 124 L 130 186', 'none', '#e57373', 2);
      s += PATH('M 124 122 C 128 150 126 174 126 196 M 124 122 L 102 186 M 124 122 L 132 186', 'none', '#64b5f6', 2);
      s += C(118, 122, 8, '#ff8a80', RED, 1.4) + T(118, 125, '心', '#fff', 8, 800, 'middle');
      /* 肝脏/胰腺/骨骼靶标 */
      s += EL(108, 142, 12, 7, '#d7ccc8', '#8d6e63', 1);
      s += PATH('M 116 148 L 136 152', 'none', '#ffb74d', 4);
      /* 腺体高亮光晕 */
      s += '<circle cx="' + c.gx + '" cy="' + c.gy + '" r="' + n(13 + Math.sin(t * 4) * 2, 1) + '" fill="' + c.color + '" fill-opacity="0.24"/>';
      s += C(c.gx, c.gy, 6, c.color, '#fff', 1.5);
      /* 激素分子沿血管循环移动并奔向靶器官 */
      var u = (t * 0.35) % 1;
      for (var j = 0; j < 5; j++) {
        var uu = (u + j * 0.2) % 1, hx, hy;
        if (uu < 0.5) { var q = uu * 2; hx = c.gx + (118 - c.gx) * q; hy = c.gy + (124 - c.gy) * q; }
        else { var q2 = (uu - 0.5) * 2; hx = 118 + (c.tx - 118) * q2; hy = 124 + (c.ty - 124) * q2; }
        s += C(hx, hy, 3.1, c.color, '#fff', 1);
      }
      /* 靶器官高亮框 */
      s += EL(c.tx, c.ty, 17, 11, 'none', c.color, 2.2, true);
      s += AR(c.tx + 16, c.ty, 198, c.ty - 8, c.color, 2) + T(202, c.ty - 12, '靶部位', c.color, 9, 800);
      /* 其余腺体小点（弱显） */
      INFO.forEach(function (q, i) {
        if (i !== k) s += C(q.gx, q.gy, 3, '#b0bec5', '#fff', 0.8);
      });
      /* 右：信息卡 */
      s += B(248, 62, 276, 174, '#ffffff', '#c9d6e8', 1.2, 8);
      s += B(248, 62, 276, 28, c.color, 'none', 0, 8) + T(260, 81, c.name + '｜分泌：' + c.gland, '#fff', 10.2, 800);
      s += T(258, 108, '靶部位：' + c.tname, NAVY, 9.6, 800);
      s += T(258, 126, '作用：促进生长/代谢等（详见右侧）', GRAY, 8.8, 700);
      /* 作用简述手动换行（短句） */
      var shortFn = ['促进骨生长、蛋白质合成', '促代谢、促发育、提高兴奋性', '降血糖（促糖原合成与分解）', '心跳加快、血压升高、升血糖'][k];
      s = s.replace('作用：促进生长/代谢等（详见右侧）', '作用：' + shortFn);
      s += L(258, 136, 512, 136, '#e5eaf2', 1);
      s += T(258, 152, '不足：' + (k === 0 ? '幼年侏儒症（智力正常）' : k === 1 ? '幼年呆小症（智力低下）' : k === 2 ? '血糖升高 → 糖尿病' : '应激反应能力减弱'), RED, 9, 700);
      s += T(258, 172, '过多：' + (k === 0 ? '幼年巨人症 / 成年肢端肥大' : k === 1 ? '甲亢（代谢旺盛、易激动）' : k === 2 ? '低血糖症状' : '紧张激动时分泌常增多'), BLUE, 9, 700);
      s += T(258, 198, '内分泌特点：无导管、微量高效', NAVY, 9.4, 800);
      s += T(258, 215, '激素随血液循环运输到全身', PURPLE, 9, 700);
      s += NOTE(22, 246, 502, 78, [
        ['运输途径', '激素进入腺体内的毛细血管，随血液循环到达全身，只作用于有相应受体的靶细胞', BLUE, 9.6],
        ['调节关系', '体液调节（激素等化学物质参与）与神经调节相互配合，神经调节占主导', ORANGE, 9.6]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = INFO[idx(v)];
      return kvs([
        ['激素与分泌腺', '<b>' + c.name + '</b> —— 由<b>' + c.gland + '</b>分泌'],
        ['靶器官 / 靶细胞', c.tname],
        ['主要生理作用', c.func],
        ['分泌不足', c.less], ['分泌过多或异常', c.more],
        ['共同特点', '内分泌腺<b>无导管</b>，激素直接进入血液；含量<b>微量</b>、作用效率<b>高</b>'],
        ['经典辨析', '侏儒症（幼年生长激素不足，智力正常）≠ 呆小症（幼年甲状腺激素不足，智力低下）']
      ]);
    }
    setModel('bio-j41', { params: params, calc: function (v) { return Object.assign({}, INFO[idx(v)]); },
      draw: draw, readouts: readouts });
  })();

  /* ---------- bio-j58 生物分类单位：嵌套分类阶元 + 家猫实例（无伪百分比/假物种数） ---------- */
  (function () {
    var m = byId('bio-j58'); if (!m) return;
    var LV = [
      { lv: '界', taxon: '动物界', feat: '能自由运动（一般）、异养、多细胞真核等共同特征范围最宽', examples: ['动物界内还有昆虫、鱼类、鸟类、兽类等极多类群'] },
      { lv: '门', taxon: '脊索动物门', feat: '具有脊索或脊椎等门级共同特征，家猫属脊椎动物亚门', examples: ['鱼类', '两栖类', '爬行类', '鸟类', '哺乳类'] },
      { lv: '纲', taxon: '哺乳纲', feat: '体表被毛、胎生（绝大多数）、哺乳、体温恒定', examples: ['食肉目', '偶蹄目', '灵长目', '啮齿目'] },
      { lv: '目', taxon: '食肉目', feat: '犬齿发达、适合肉食（多数）等目级共同特征', examples: ['猫科', '犬科', '熊科', '鼬科'] },
      { lv: '科', taxon: '猫科', feat: '体型灵活、爪可伸缩（多数猫科）、肉食性强', examples: ['猫属', '豹属', '猞猁属'] },
      { lv: '属', taxon: '猫属', feat: '同属形态与解剖结构高度相近', examples: ['猫', '荒漠猫', '野猫等近缘种'] },
      { lv: '种', taxon: '猫（家猫）', feat: '同种个体形态结构最相似，能自然交配并产生可育后代', examples: ['家猫 Felis catus（一个物种）'] }
    ];
    var params = [{ key: 'k', label: '选中分类单位（0 界 → 6 种，滑块向右等级越小）', min: 0, max: 6, step: 1, def: 4 }];
    function calc(v) {
      var k = Math.round(clamp(v.k, 0, 6)), q = LV[k];
      return { k: k, lv: q.lv, name: q.lv, taxon: q.taxon, feat: q.feat,
        scopeText: k === 0 ? '最大（7 个单位中最大）' : k === 6 ? '最小、最基本' : '比「' + LV[k - 1].lv + '」小、比「' + LV[k + 1].lv + '」大' };
    }
    function draw(v) {
      var c = calc(v), k = c.k, s = '', t = v._t || 0;
      s += HEAD('生物分类的 7 个单位：家猫的分类位置（嵌套包含关系）',
        '从「界」到「种」逐级缩小：' + LV.slice(0, k + 1).map(function (x) { return x.lv; }).join(' → ') + ' ［当前：' + c.lv + '］');
      /* 左：7 级阶梯条，宽度逐级收窄，当前级高亮 */
      var colors = ['#dbeafe', '#e0e7ff', '#ede9fe', '#f3e8ff', '#fce7f3', '#fef3c7', '#dcfce7'];
      for (var i = 0; i < 7; i++) {
        var w = 250 - i * 26, x = 22 + (250 - w) / 2, y = 66 + i * 24, on = i === k, passed = i < k;
        s += B(x, y, w, 21, on ? '#2563eb' : (passed ? colors[i] : '#f5f7fb'), on ? '#1d4ed8' : '#cbd5e1', on ? 2.2 : 1, 4);
        s += T(x + 10, y + 15, (i + 1) + '. ' + LV[i].lv + '：' + LV[i].taxon, on ? '#fff' : (passed ? NAVY : GRAY), on ? 10 : 9.4, on ? 800 : 600);
        if (on) s += AR(x + w + 4, y + 10, 304, y + 10, BLUE, 2);
      }
      s += T(147, 244, '色阶越深/越窄：范围越小（图形宽度示意范围大小）', GRAY, 8.6, 600, 'middle');
      /* 右：当前等级的同心包含圈 + 并列类群小圆点 */
      s += B(308, 64, 216, 176, '#ffffff', '#c9d6e8', 1.2, 8);
      s += T(416, 82, '当前：' + c.name + ' — ' + c.taxon, NAVY, 10, 800, 'middle');
      /* 画「大类群 → 当前类群」的同心圆包含示意（圈右侧留足间距给并列类群框） */
      for (var j = 0; j <= 3; j++) {
        var idxLv = Math.max(0, k - 3 + j), rr = 46 - j * 10.5, cx = 362, cy = 152;
        var isCur = (idxLv === k);
        s += C(cx, cy, rr, isCur ? '#dbeafe' : 'none', isCur ? BLUE : '#b6c4d8', isCur ? 2.2 : 1);
      }
      s += C(362, 150, 4 + Math.sin(t * 4) * 1, RED, '#fff', 1) + T(362, 172, '当前：' + c.lv, BLUE, 8.4, 800, 'middle');
      /* 同级并列类群标签（独立右列，绝不压圆环） */
      var ex = LV[k].examples, ey = 106;
      s += T(468, ey - 15, k === 0 ? '最高阶元' : '并列类群举例', GRAY, 8.6, 700, 'middle');
      ex.slice(0, 5).forEach(function (name, ii) {
        var yy = ey + ii * 22;
        s += B(420, yy - 10, 96, 18, ii === 0 && k === 6 ? '#dcfce7' : '#f1f5f9', '#cbd5e1', 0.8, 5);
        s += T(468, yy + 3, name.length > 9 ? name.slice(0, 8) + '…' : name, NAVY, 8.3, 700, 'middle');
      });
      s += T(416, 228, '圆环为阶元嵌套示意，非物种数统计', GRAY, 8, 600, 'middle');
      s += NOTE(22, 250, 502, 74, [
        ['大小规律', '分类单位越小 → 包含生物种类越少 → 共同特征越多、亲缘关系越近（定性规律，不用虚构百分比）', BLUE, 9.5],
        ['双名法', '林奈双名法：属名 + 种加词（拉丁文斜体），如家猫 Felis catus；「种」是最基本的分类单位', ORANGE, 9.4]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return kvs([
        ['当前选中单位', '<b>' + c.name + '</b>（家猫属于「<b>' + c.taxon + '</b>」）'],
        ['范围大小', c.scopeText],
        ['该等级共同特征', c.feat],
        ['等级大小顺序', '界 → 门 → 纲 → 目 → 科 → 属 → 种（由大到小；种最基本）'],
        ['科学规律（定性）', '分类单位<b>越大</b>，包含的生物种类越多、共同特征越少、亲缘关系越远；单位<b>越小</b>则相反'],
        ['双名法', '瑞典科学家林奈创立：属名 + 种加词，拉丁文斜体书写，如家猫 <i>Felis catus</i>'],
        ['说明', '本模型不编造「共同特征百分比」或「物种数」：不同类群的物种数会随分类修订变化，教材只要求掌握定性大小规律']
      ]);
    }
    setModel('bio-j58', { params: params, calc: calc, draw: draw, readouts: readouts });
  })();

  /* ---------- bio-s53 性状分离比的模拟实验：真随机序列 + 精确整数统计 ---------- */
  (function () {
    var m = byId('bio-s53'); if (!m) return;
    var SEQ_A = [], SEQ_B = [], rng = mulberry(2024053), i;
    /* 每 20 球一组中严格 10 D + 10 d 并打乱（桶内 D:d 精确 1:1，抽样为抓后放回） */
    for (var g = 0; g < 110; g++) {
      var bag = [];
      for (i = 0; i < 20; i++) bag.push(i < 10 ? 0 : 1);
      for (i = bag.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp; }
      for (i = 0; i < 20; i++) { SEQ_A.push(bag[i]); SEQ_B.push(Math.floor(rng() * 2)); }
    }
    function stOf() {
      var st = A.sim('bio-s53');
      if (st.done == null) st.done = 100;
      return st;
    }
    function stats(done) {
      var DD = 0, Dd = 0, dd = 0;
      for (var i = 0; i < done; i++) {
        var a = SEQ_A[i % SEQ_A.length], b = SEQ_B[i % SEQ_B.length];
        if (a === 0 && b === 0) DD++; else if (a === 1 && b === 1) dd++; else Dd++;
      }
      return { DD: DD, Dd: Dd, dd: dd, dom: DD + Dd, done: done };
    }
    var params = [
      { key: 'n', label: '目标抓取次数 n（调大继续真随机抓取，调小回看前 n 次）', min: 20, max: 400, step: 20, def: 100 }
    ];
    function calc(v) {
      var target = Math.round(clamp(v.n, 20, 400) / 20) * 20, st = stOf();
      if (st.done > target || st.done < 0) st.done = target;
      var done = st.done, s = stats(done);
      var pDom = done ? (s.dom / done * 100) : 0, pRec = done ? (s.dd / done * 100) : 0;
      return { n: target, done: done, DD: s.DD, Dd: s.Dd, dd: s.dd, dom: s.dom,
        pDom: pDom, pRec: pRec, finRatio: s.dd ? (s.dom / s.dd) : 0 };
    }
    function tick(v, dt) {
      var st = stOf(), target = Math.round(clamp(v.n, 20, 400) / 20) * 20;
      if (st.done > target) st.done = target;
      st.acc = (st.acc || 0) + (dt > 0 ? Math.min(0.05, dt) : 0.016);
      var stepN = target >= 300 ? 2 : 1;
      while (st.acc >= 0.06 && st.done < target) {
        st.acc -= 0.06; st.done = Math.min(target, st.done + stepN);
      }
      st.t = (st.t || 0) + (dt > 0 ? Math.min(0.05, dt) : 0.016);
      v._t = st.t;
      return st.done < target || (st.flash = Math.max(0, (st.flash || 0) - 0.05)) > 0 || true;
    }
    function bucket(cx, cy, label, sub) {
      var s = PATH('M ' + (cx - 44) + ' ' + (cy - 36) + ' L ' + (cx - 38) + ' ' + (cy + 44) +
        ' Q ' + cx + ' ' + (cy + 54) + ' ' + (cx + 38) + ' ' + (cy + 44) + ' L ' + (cx + 44) + ' ' + (cy - 36) + ' Z', '#fff7e6', ORANGE, 2);
      var pts = [[-22, -14], [0, -20], [22, -12], [-14, 6], [10, 4], [26, 18], [-24, 22], [0, 26]];
      pts.forEach(function (p, idx) {
        var isD = idx % 2 === 0;
        s += C(cx + p[0], cy + p[1], 7, isD ? ORANGE : '#fff', isD ? '#b45309' : GRAY, 1.3) +
          T(cx + p[0], cy + p[1] + 3.5, isD ? 'D' : 'd', isD ? '#fff' : GRAY, 8.5, 800, 'middle');
      });
      s += T(cx, cy - 44, label, NAVY, 10, 800, 'middle') + T(cx, cy + 66, sub, GRAY, 8.6, 600, 'middle');
      return s;
    }
    function draw(v) {
      var c = calc(v), s = '';
      s += HEAD('性状分离比的模拟实验（真随机抽样、抓后放回）',
        '已完成 ' + c.done + ' 次抓取：DD ' + c.DD + ' 次、Dd ' + c.Dd + ' 次、dd ' + c.dd + ' 次（三次数之和 = ' + c.done + '）');
      /* 左上：两个小桶与抓球示意 */
      s += B(20, 62, 236, 156, '#f8fbff', '#c9d6e8', 1.2, 8);
      s += bucket(82, 134, '甲桶（雌/雄配子）', 'D 与 d 各占一半');
      s += bucket(196, 134, '乙桶（雌/雄配子）', '两桶总球数可不同');
      var st = stOf(), moving = st.done < c.n, mx = moving ? (82 + 114 * ((st.t * 1.4) % 1)) : 139;
      if (moving) s += C(mx, 78 + Math.sin(st.t * 8) * 4, 5, ORANGE, '#fff', 1.2) + T(139, 210, '随机抓取 → 组合 → 放回摇匀', RED, 8.8, 800, 'middle');
      else s += T(139, 210, '已达目标次数（调大 n 继续抓）', GREEN, 8.8, 800, 'middle');
      /* 右：实际频率柱 vs 理论 25/50/25% 虚线 */
      s += B(268, 62, 256, 156, '#ffffff', '#c9d6e8', 1.2, 8);
      var baseY = 198, maxH = 104, vals = [['DD', c.DD, '#2563eb', 0.25], ['Dd', c.Dd, '#0ea5e9', 0.5], ['dd', c.dd, '#f59e0b', 0.25]];
      s += L(284, baseY, 510, baseY, GRAY, 1.4);
      vals.forEach(function (q, i) {
        var bx = 296 + i * 74, pct = c.done ? q[1] / c.done : 0, hh = pct / 0.65 * maxH;
        s += B(bx, baseY - hh, 46, hh, q[2], 'none', 0, 3);
        s += T(bx + 23, baseY - hh - 6, q[1] + ' 次', q[2], 10, 800, 'middle');
        s += T(bx + 23, baseY - hh + 12, c.done ? (pct * 100).toFixed(1) + '%' : '—', '#fff', 8.4, 800, 'middle');
        /* 理论频率虚线刻度 */
        var ty = baseY - q[3] / 0.65 * maxH;
        s += L(bx - 5, ty, bx + 51, ty, RED, 1.5, true);
        s += T(bx + 23, baseY + 16, q[0] + '（理论 ' + (q[3] * 100) + '%）', NAVY, 8.8, 700, 'middle');
      });
      s += T(396, 74, '柱＝实测频率　红虚线＝理论 1 : 2 : 1', GRAY, 8.4, 700, 'middle');
      s += NOTE(20, 226, 504, 98, [
        ['本次统计', 'DD=' + c.DD + '、Dd=' + c.Dd + '、dd=' + c.dd + ' → 显性（DD+Dd）' + c.dom + ' 次、隐性 dd ' + c.dd + ' 次', BLUE, 9.8],
        ['理论 vs 实测', '理论比 DD:Dd:dd = 1:2:1（显性:隐性 = 3:1）；有限次实测有随机波动，次数越多越趋近', ORANGE, 9.6],
        ['实验铁律', '必须随机抓取、抓后放回并摇匀；小桶代表雌/雄生殖器官，桶内 D:d 必须 1:1', RED, 9.5]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return kvs([
        ['完成次数 / 目标次数', '<b>' + c.done + ' / ' + c.n + ' 次</b>（真随机抽样，非预先按比例凑数）'],
        ['基因型实测次数', 'DD：<b>' + c.DD + '</b> 次；Dd：<b>' + c.Dd + '</b> 次；dd：<b>' + c.dd + ' 次</b>（合计 = ' + (c.DD + c.Dd + c.dd) + '）'],
        ['实测频率', 'DD ' + ((c.DD / (c.done || 1)) * 100).toFixed(1) + '%、Dd ' + ((c.Dd / (c.done || 1)) * 100).toFixed(1) + '%、dd ' + ((c.dd / (c.done || 1)) * 100).toFixed(1) + '%'],
        ['显性与隐性实测次数比', (c.dom) + ' : ' + c.dd + '（显性实测比例 ' + c.pDom.toFixed(1) + '%，理论值为 75%）'],
        ['为什么有偏差', '随机试验存在偶然性；样本量 n 越大，实测频率通常越接近理论频率 1 : 2 : 1 与 3 : 1'],
        ['操作要点', '抓后必须放回并摇匀，保证每次抓取 D、d 概率各 1/2；两桶球数可不同，但同桶 D:d 必为 1:1']
      ]);
    }
    stOf().done = 100;
    setModel('bio-s53', { params: params, calc: calc, draw: draw, readouts: readouts, tick: tick,
      run: function () { return true; },
      presets: [
        { id: 'n1', label: '抓到 50 次', vals: { n: 40 } },
        { id: 'n2', label: '抓到 200 次', vals: { n: 200 } },
        { id: 'n3', label: '抓到 400 次', vals: { n: 400 } }
      ],
      onParam: function (v) { var st = stOf(), target = Math.round(clamp(v.n, 20, 400) / 20) * 20; if (v.n < st.done) st.done = target; } });
    /* 修正 preset 文本 */
    m.presets[0].label = 'n = 40 次'; m.presets[0].vals = { n: 40 };
  })();

  /* ---------- bio-s83 种群密度调查：真实个体点 + 边界计数规则 + 精确红标数 ---------- */
  (function () {
    var m = byId('bio-s83'); if (!m) return;
    /* 固定种子在 10m×10m 样地生成 N_TRUE=56 株植物坐标（米） */
    var PR = mulberry(8831), PLANTS = [];
    while (PLANTS.length < 56) {
      var x = 0.15 + PR() * 9.7, y = 0.15 + PR() * 9.7, ok = true;
      for (var i = 0; i < PLANTS.length; i++) if (Math.hypot(PLANTS[i][0] - x, PLANTS[i][1] - y) < 0.42) { ok = false; break; }
      if (ok) PLANTS.push([x, y]);
    }
    /* 5 个样方：[x0,y0]，大小 1.5m×1.5m；边界规则：计上边与左边（含左上角），不计下边与右边 */
    var QUADS = [[1.2, 1.3], [6.8, 1.6], [4.2, 4.2], [1.5, 7.0], [6.6, 6.8]], QL = 1.5;
    var QCOUNT = QUADS.map(function (q) {
      var cnt = 0;
      PLANTS.forEach(function (p) {
        if (p[0] >= q[0] && p[0] < q[0] + QL && p[1] >= q[1] && p[1] < q[1] + QL) cnt++;
      });
      return cnt;
    });
    var QSUM = QCOUNT.reduce(function (a, b) { return a + b; }, 0), QMEAN = QSUM / 5;
    var QDENS = QMEAN / (QL * QL), QEST = QDENS * 100;

    var ARNG = mulberry(9917), ANIMALS = [];
    var triesA = 0;
    while (ANIMALS.length < 100 && triesA < 60000) {
      triesA++;
      var ax = 36 + ARNG() * 256, ay = 92 + ARNG() * 114, ok2 = true;
      var minD = triesA < 30000 ? 14 : 11;
      for (var j = 0; j < ANIMALS.length; j++) if (Math.hypot(ANIMALS[j][0] - ax, ANIMALS[j][1] - ay) < minD) { ok2 = false; break; }
      if (ok2) ANIMALS.push([ax, ay]);
    }
    while (ANIMALS.length < 100) { var k2 = ANIMALS.length; ANIMALS.push([40 + (k2 * 37) % 248, 94 + (k2 * 23) % 108]); }
    /* 首次标记 M=40 只固定为前 40 只（集合内位置均匀再排序） */
    var MARKED = {}; ANIMALS.slice(0, 40).forEach(function (_, i) { MARKED[i] = 1; });

    var params = [
      { key: 'k', label: '调查方法', type: 'choice', def: 1,
        options: [{ label: '样方法（植物）', v: 0 }, { label: '标记重捕法（动物）', v: 1 }] },
      { key: 'm', label: '重捕 n=40 只中已标记的只数 m', min: 2, max: 20, step: 2, def: 8, showIf: function (v) { return Number(v.k) === 1; } }
    ];
    function calc(v) {
      var k = Number(v.k) === 0 ? 0 : 1, m = clamp(Math.round(v.m / 2) * 2, 2, 20), M = 40, n = 40;
      var est = 40 * 40 / m;
      return { k: k, m: m, M: M, n: n, est: est, estRound: Math.round(est),
        method: k === 0 ? '样方法' : '标记重捕法', trueN: k === 0 ? 56 : 100,
        quadCounts: QCOUNT, quadSum: QSUM, quadArea: QL * QL, meanPerQuad: QMEAN, density: QDENS, quadEst: QEST };
    }
    function draw(v) {
      var c = calc(v), t = v._t || 0, s = '';
      if (c.k === 0) {
        s += HEAD('样方法调查种群密度（10 m × 10 m 模拟样地，五点取样）',
          '5 个 1.5 m × 1.5 m 样方计数：' + QCOUNT.join('、') + ' → 平均 ' + QMEAN.toFixed(1) + ' 株/样方');
        /* 样地：x 28..302（274px 代表 10m），y 62..232（170px 等比例 17px/m → 10m=170px，10m=170px 宽用 170px 正方形） */
        var X0 = 62, Y0 = 60, S = 16.4, L10 = S * 10;
        s += B(X0, Y0, L10, L10, '#eff8e9', GREEN, 1.8, 3);
        /* 网格每 1m */
        for (var g = 1; g < 10; g++) { s += L(X0 + g * S, Y0, X0 + g * S, Y0 + L10, '#d9ebd0', 0.6) + L(X0, Y0 + g * S, X0 + L10, Y0 + g * S, '#d9ebd0', 0.6); }
        QUADS.forEach(function (q, qi) {
          var qx = X0 + q[0] * S, qy = Y0 + q[1] * S, qs = QL * S;
          s += '<rect x="' + n(qx, 1) + '" y="' + n(qy, 1) + '" width="' + n(qs, 1) + '" height="' + n(qs, 1) + '" fill="rgba(255,255,255,0.35)"/>';
          /* 上、左实线（计入），下、右虚线（不计入） */
          s += L(qx, qy, qx + qs, qy, RED, 2) + L(qx, qy, qx, qy + qs, RED, 2);
          s += L(qx, qy + qs, qx + qs, qy + qs, BLUE, 1.6, true) + L(qx + qs, qy, qx + qs, qy + qs, BLUE, 1.6, true);
        });
        PLANTS.forEach(function (p, idx) {
          var px = X0 + p[0] * S, py = Y0 + p[1] * S, inQ = -1;
          QUADS.forEach(function (q, qi) {
            if (p[0] >= q[0] && p[0] < q[0] + QL && p[1] >= q[1] && p[1] < q[1] + QL) inQ = qi;
          });
          s += C(px, py, 3.2, inQ >= 0 ? ORANGE : GREEN, '#fff', 0.6);
        });
        /* 比例尺与边界说明 */
        s += L(X0, 232, X0 + S * 5, 232, NAVY, 2.5) + T(X0 + S * 2.5, 228, '5 m', NAVY, 8.5, 700, 'middle');
        /* 右侧各样方计数表 */
        s += B(256, 60, 268, 174, '#ffffff', '#c9d6e8', 1.2, 8);
        s += T(390, 78, '样方计数结果（5 个样方）', NAVY, 10.2, 800, 'middle');
        QCOUNT.forEach(function (cnt, i) {
          var xx = 272 + (i % 3) * 84, yy = 90 + Math.floor(i / 3) * 34;
          s += B(xx, yy, 72, 26, '#fff7e6', ORANGE, 1, 4) + T(xx + 36, yy + 17, '样方' + (i + 1) + '：' + cnt, NAVY, 9.5, 800, 'middle');
        });
        s += B(272, 160, 236, 32, '#eaf3ff', BLUE, 1, 5) +
          T(390, 180, '平均密度 = ' + QMEAN.toFixed(1) + ' ÷ ' + (QL * QL).toFixed(2) + ' = ' + QDENS.toFixed(2) + ' 株/m²', BLUE, 9.4, 800, 'middle');
        s += T(390, 212, '估算 100 m² 约 ' + Math.round(QEST) + ' 株（实有 56 株）', RED, 9.6, 800, 'middle');
        s += NOTE(22, 240, 502, 84, [
          ['计数规则', '样方内的全计；压边线个体「计上不计下、计左不计右」（红实线计入、蓝虚线不计）', RED, 9.6],
          ['随机取样', '五点取样/等距取样，关键是随机，不能故意挑植物密集处取样', BLUE, 9.6]
        ]);
      } else {
        /* 标记重捕：左草地 100 只个体（40 红标），右放大重捕样本 n=40 其中 m 只红标 */
        s += HEAD('标记重捕法：N = M × n ÷ m',
          '初捕标记 M=' + c.M + ' 只放回；重捕 n=' + c.n + ' 只中带标记 m=' + c.m + ' 只 → 估算 N = ' + (c.estRound === c.est ? c.est : fmt(c.est, 1)) + ' 只（本模拟种群真实值 100 只）');
        s += B(20, 62, 288, 168, '#f2fbf3', '#b9dfc0', 1.4, 8) + T(164, 77, '自然生境中的 100 只个体（红点＝初捕已标记 M=40）', NAVY, 9.2, 800, 'middle');
        ANIMALS.forEach(function (p, i) {
          var dx = Math.sin(t * 1.3 + i) * 2.2, dy = Math.cos(t * 1.1 + i * 0.7) * 2.2, x = p[0] + dx, y = p[1] + dy;
          var mk = i < 40;
          s += EL(x, y, 4.4, 3.1, mk ? '#ff6b6b' : '#c7d6e8', mk ? '#b91c1c' : '#64748b', 0.8);
          if (mk) s += C(x - 1, y - 1, 1.4, '#7f1d1d', 'none', 0);
        });
        /* 右：重捕放大样本框，精确画 m 只红标、n-m 只未标 */
        s += B(318, 62, 206, 168, '#fff', '#c9d6e8', 1.2, 8) + T(421, 78, '重捕样本放大（n = 40 只）', NAVY, 9.8, 800, 'middle');
        for (var r = 0; r < 5; r++) for (var col = 0; col < 8; col++) {
          var idx2 = r * 8 + col, isM = idx2 < c.m, cx = 338 + col * 23, cy = 102 + r * 24;
          s += EL(cx, cy, 6.2, 4.5, isM ? '#ef4444' : '#e2e8f0', isM ? '#991b1b' : '#94a3b8', 1);
          s += C(cx - 1.8, cy - 0.6, 0.8, '#334155', 'none', 0) + C(cx + 1.8, cy - 0.6, 0.8, '#334155', 'none', 0);
        }
        s += T(421, 224, '红色带标：' + c.m + ' 只　灰色未标：' + (c.n - c.m) + ' 只', RED, 9, 800, 'middle');
        s += NOTE(20, 238, 504, 86, [
          ['计算结果', 'N = M×n÷m = 40×40÷' + c.m + ' = ' + fmt(c.est, 2) + ' 只（本模拟真实 N=100 只）', BLUE, 9.8],
          ['偏差规律', '重捕时标记数 m 偏少 → 估算 N 偏大；m=16 时估算恰为 100 只。随机抽样下 m 本身是随机变量', ORANGE, 9.5],
          ['使用前提', '标记不影响动物存活与被捕概率，调查期内无大规模出生死亡与迁入迁出', RED, 9.5]
        ]);
      }
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      if (c.k === 0) return kvs([
        ['调查方法', '<b>样方法</b>（适用于植物或活动范围小的生物）'],
        ['5 个样方计数', QCOUNT.map(function (x, i) { return '样方' + (i + 1) + '：<b>' + x + '</b> 株'; }).join('；')],
        ['平均密度计算', '每样方面积 ' + (QL * QL).toFixed(2) + ' m²；平均 ' + QMEAN.toFixed(1) + ' 株/样方 → 密度 = <b>' + QDENS.toFixed(2) + ' 株/m²</b>'],
        ['样地估算与实际', '100 m² 样地估算 <b>' + Math.round(QEST) + ' 株</b>，本固定样地实际画出 <b>56 株</b>（样方抽样存在抽样误差）'],
        ['边界规则', '计数样方内及相邻两边（本图红实线）及其夹角上的个体；「计上不计下、计左不计右」']
      ]);
      return kvs([
        ['调查方法', '<b>标记重捕法</b>（适用于活动能力强、活动范围大的动物）'],
        ['标记与重捕', '初次标记 M = <b>40</b> 只；重捕 n = <b>40</b> 只，其中带标记 m = <b>' + c.m + '</b> 只'],
        ['估算公式', 'N = M×n/m = 40×40÷' + c.m + ' = <b>' + fmt(c.est, 2) + ' 只</b>'],
        ['与真实值对照', '图中真实个体共 <b>100 只</b>（初标 40 只）；当前估算为 <b>' + Math.round(c.est) + ' 只</b>，' + (c.m < 16 ? '高估' : c.m > 16 ? '低估' : '恰好等于真实值')],
        ['图中核对', '右侧重捕框中红色带标个体精确画出 <b>' + c.m + ' 只</b>，未标个体 <b>' + (c.n - c.m) + ' 只</b>，合计 40 只']
      ]);
    }
    setModel('bio-s83', { params: params, calc: calc, draw: draw, readouts: readouts });
  })();

  /* ---------- bio-s91 生态系统能量流动：严格守恒的能量分配（kJ） ---------- */
  (function () {
    var m = byId('bio-s91'); if (!m) return;
    var params = [
      { key: 'r', label: '呼吸散失占本营养级同化量的比例 (%)', min: 30, max: 80, step: 5, def: 60 },
      { key: 'e', label: '向下一营养级的能量传递效率 e (%)', min: 10, max: 20, step: 1, def: 10 }
    ];
    function calc(v) {
      var r = clamp(Math.round(v.r / 5) * 5, 30, 80), e = clamp(Math.round(v.e), 10, 20), A0 = 1000;
      var R = A0 * r / 100, G = A0 - R, N1 = A0 * e / 100;
      /* G = N1 + 分解者 D + 未利用 U，令 D = 0.4*(G-N1)，保证 N1+D ≤ G */
      var D = Number(((G - N1) * 0.4).toFixed(2)), U = Number((G - N1 - D).toFixed(2));
      return { r: r, e: e, A: A0, R: R, G: G, N1: N1, D: D, U: U, sum: Number((R + N1 + D + U).toFixed(2)) };
    }
    function draw(v) {
      var c = calc(v), s = '', t = v._t || 0;
      s += HEAD('本营养级同化量（' + c.A + ' kJ）的完整去向',
        '呼吸散失 ' + c.R + ' + 流入下一营养级 ' + c.N1 + ' + 分解者 ' + c.D + ' + 未利用 ' + c.U + ' = ' + c.sum + ' kJ（严格守恒）');
      /* 顶：同化量总条（长度 100% = 480px） */
      var X0 = 30, W = 480, y = 72;
      s += T(X0, y - 8, '本营养级同化量 A = 摄入量 − 粪便量 = ' + c.A + ' kJ', NAVY, 10.4, 800);
      var segs = [
        { label: '呼吸散失（热能散失，不能再被生物利用）', val: c.R, col: RED, y: y },
        { label: '生长、发育和繁殖（净积累）', val: c.G, y: y }
      ];
      /* 第一级分支条：R 与 G 并列无缝拼成 100% 宽度 */
      var rw = W * c.R / c.A, gw = W - rw;
      s += B(X0, y + 6, rw, 38, '#fde8e8', RED, 1.4, 3) + T(X0 + rw / 2, y + 21, '呼吸散失 ' + c.r + '%', RED, 9.2, 800, 'middle') + T(X0 + rw / 2, y + 36, c.R + ' kJ', RED, 9.2, 800, 'middle');
      s += B(X0 + rw, y + 6, gw, 38, '#fff3d6', ORANGE, 1.4, 3) + T(X0 + rw + gw / 2, y + 21, '生长繁殖 ' + (100 - c.r) + '%', BROWN, 9.2, 800, 'middle') + T(X0 + rw + gw / 2, y + 36, c.G + ' kJ', BROWN, 9.2, 800, 'middle');
      /* 分解箭头到第二级细分条（与 G 左对齐、宽度=gw，内部三段按比例） */
      s += AR(X0 + rw + gw / 2, y + 46, X0 + rw + gw / 2, y + 76, ORANGE, 2.4);
      var n1w = W * c.N1 / c.A, dw = W * c.D / c.A, uw = gw - n1w - dw, y2 = 148;
      s += T(X0, y2 - 10, '「生长繁殖 ' + c.G + ' kJ」的进一步去向（下方条宽与上方橙色条等宽对齐）', GRAY, 8.8, 700);
      s += B(X0 + rw, y2, n1w, 40, '#dbeafe', BLUE, 1.4, 3);
      if (n1w > 78) s += T(X0 + rw + n1w / 2, y2 + 24, '下一营养级 ' + c.N1, BLUE, 9.2, 800, 'middle');
      s += B(X0 + rw + n1w, y2, dw, 40, '#ede9fe', PURPLE, 1.2, 3);
      s += B(X0 + rw + n1w + dw, y2, uw, 40, '#f1f5f9', GRAY, 1.2, 3);
      if (dw > 40) s += T(X0 + rw + n1w + dw / 2, y2 + 24, '分解', PURPLE, 9, 800, 'middle');
      if (uw > 50) s += T(X0 + rw + n1w + dw + uw / 2, y2 + 24, '未利用 ' + c.U, GRAY, 8.8, 700, 'middle');
      /* 用 kJ 绝对刻度线性比例条（0~1000 kJ）保证宽度严格正比能量 */
      s += T(X0, 206, '统一 kJ 比例条（轨道全长 = 1000 kJ）：', NAVY, 9.2, 800);
      var bars = [['呼吸 R', c.R, RED], ['下一级 N₁', c.N1, BLUE], ['分解者 D', c.D, PURPLE], ['未利用 U', c.U, GRAY]];
      bars.forEach(function (b, i) {
        var yy = 214 + i * 24, bw = b[1] / 1000 * 132, bx = X0 + 66;
        s += T(bx - 5, yy + 11, b[0], NAVY, 8.4, 700, 'end');
        s += B(bx, yy + 2, 132, 12, '#eef2f8', '#cbd5e1', 0.6, 2);
        s += B(bx, yy + 2, Math.max(1.5, bw), 12, b[2], 'none', 0, 2);
        s += T(bx + 136, yy + 11, String(b[1]) + ' kJ', b[2], 8.8, 800);
      });
      s += L(X0 + 66, 310, X0 + 198, 310, GRAY, 1) + T(X0 + 66, 322, '0', GRAY, 7.8, 600, 'middle') + T(X0 + 198, 322, '1000 kJ', GRAY, 7.8, 600, 'middle');
      s += NOTE(322, 198, 200, 124, [
        ['传递效率', 'e = N₁ ÷ A = ' + c.e + '%（按同化量定义）', BLUE, 9],
        ['守恒检验', '四项之和 = ' + c.sum + ' kJ = A', GREEN, 9],
        ['注意', '粪便能量属于上一营养级，未计入本营养级同化量 A', ORANGE, 8.6]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return kvs([
        ['本营养级同化量 A', '<b>' + c.A + ' kJ</b>（同化量 = 摄入量 − 粪便量）'],
        ['呼吸散失 R', c.A + ' × ' + c.r + '% = <b>' + c.R + ' kJ</b>（以热能形式散失）'],
        ['生长、发育和繁殖 G', 'A − R = <b>' + c.G + ' kJ</b>（占 ' + (100 - c.r) + '%）'],
        ['流入下一营养级 N₁', '按传递效率 ' + c.e + '%（= N₁÷A）计算：<b>' + c.N1 + ' kJ</b>'],
        ['流向分解者 D / 未利用 U', '本演示模型在 G−N₁ 中按 4:6 划分：D = <b>' + c.D + ' kJ</b>、U = <b>' + c.U + ' kJ</b>（划分比例为演示假设）'],
        ['能量守恒检验', c.R + ' + ' + c.N1 + ' + ' + c.D + ' + ' + c.U + ' = <b>' + c.sum + ' kJ</b>（与同化量完全相等）'],
        ['易错', '粪便中的能量属于<b>上一营养级</b>流向分解者的部分；能量单向流动、逐级递减']
      ]);
    }
    setModel('bio-s91', { params: params, calc: calc, draw: draw, readouts: readouts });
  })();

  /* ---------- bio-s92 能量传递效率计算：精确小数 + 线性比例刻度条 ---------- */
  (function () {
    var m = byId('bio-s92'); if (!m) return;
    var params = [{ key: 'e', label: '相邻营养级传递效率 e (%)', min: 10, max: 20, step: 1, def: 15 }];
    function calc(v) {
      var e = clamp(Math.round(v.e), 10, 20), e1 = 1000;
      var e2 = Number((e1 * e / 100).toFixed(2)), e3 = Number((e2 * e / 100).toFixed(4));
      return { e: e, e1: e1, e2: e2, e3: e3, e3s: String(Number(e3.toFixed(2))),
        min3: 10, max3: 40, lost12: e1 - e2, lost23: Number((e2 - e3).toFixed(2)) };
    }
    function draw(v) {
      var c = calc(v), s = '', baseY = 224, maxBarW = 270;
      s += HEAD('相邻营养级能量传递效率（以同化量计算）',
        '效率 e = ' + c.e + '% → 第一营养级 ' + c.e1 + ' kJ → 第二 ' + c.e2 + ' kJ → 第三 ' + c.e3s + ' kJ');
      var rows = [['第一营养级（生产者）', c.e1, GREEN], ['第二营养级（初级消费者）', c.e2, BLUE], ['第三营养级（次级消费者）', c.e3, ORANGE]];
      s += T(30, 70, '横向条长度严格与能量 kJ 成正比（下方标有 0～1000 kJ 精确刻度）：', NAVY, 9.6, 800);
      rows.forEach(function (r, i) {
        var yy = 84 + i * 48, bw = r[1] / 1000 * maxBarW;
        s += T(196, yy + 23, r[0], NAVY, 9.6, 700, 'end');
        s += B(202, yy + 6, Math.max(2, bw), 26, r[2], 'none', 0, 3);
        s += T(206 + bw, yy + 24, r[1] === c.e3 ? c.e3s + ' kJ' : r[1] + ' kJ', r[2], 10.5, 800);
        if (i < 2) {
          var nextV = i === 0 ? c.e2 : c.e3;
          s += AR(202, yy + 36, 202, yy + 50, ORANGE, 2.2) + T(214, yy + 48, '传递效率 ' + c.e + '%（' + r[1] + ' → ' + (i === 0 ? c.e2 : c.e3s) + ' kJ）', ORANGE, 8.6, 700);
        }
      });
      /* 精确横轴刻度 0..1000 */
      var ax = 202, ay = 238;
      s += L(ax, ay, ax + maxBarW, ay, GRAY, 1.2);
      [0, 250, 500, 750, 1000].forEach(function (kv) {
        var xx = ax + kv / 1000 * maxBarW;
        s += L(xx, ay, xx, ay + 5, GRAY, 1.2) + T(xx, ay + 17, String(kv), GRAY, 8.4, 600, 'middle');
      });
      s += NOTE(22, 266, 502, 58, [
        ['最多 / 最少', '1000 kJ 生产者最多供养第三营养级 1000×20%×20% = 40 kJ，最少 1000×10%×10% = 10 kJ', BLUE, 9.3]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return kvs([
        ['传递效率 e', '<b>' + c.e + '%</b>（下一营养级同化量 ÷ 上一营养级同化量 × 100%）'],
        ['第二营养级 E₂', '1000 × ' + c.e + '% = <b>' + c.e2 + ' kJ</b>'],
        ['第三营养级 E₃', c.e2 + ' × ' + c.e + '% = <b>' + c.e3s + ' kJ</b>（精确计算 ' + c.e3 + '）'],
        ['未传递给下一级', '第一→第二未传递 ' + c.lost12 + ' kJ（呼吸散失、分解者利用等）；第二→第三未传递 ' + c.lost23 + ' kJ'],
        ['求「最多 / 最少」', '生产者 1000 kJ 时，第三营养级最多 <b>40 kJ</b>（按 20% 连乘），最少 <b>10 kJ</b>（按 10% 连乘）'],
        ['逆推公式', '若问「最高营养级获得某能量至少需要多少生产者」，用<b>除法</b>按 20% 往上除；计算必须用同化量']
      ]);
    }
    setModel('bio-s92', { params: params, calc: calc, draw: draw, readouts: readouts });
  })();

  /* ---------- bio-s97 生态平衡与负反馈：Lotka–Volterra 逻辑斯蒂阻尼振荡 RK4 ---------- */
  (function () {
    var m = byId('bio-s97'); if (!m) return;
    var R_G = 0.9, K = 400, A_C = 0.012, B_C = 0.0018, D_P = 0.27;
    var NS = D_P / B_C, PS = R_G * (1 - NS / K) / A_C; /* N* = 150, P* = 45 */
    function deriv(N, P) { return [R_G * N * (1 - N / K) - A_C * N * P, B_C * N * P - D_P * P]; }
    function rk4(N, P, dt) {
      var k1 = deriv(N, P), k2 = deriv(N + k1[0] * dt / 2, P + k1[1] * dt / 2),
        k3 = deriv(N + k2[0] * dt / 2, P + k2[1] * dt / 2), k4 = deriv(N + k3[0] * dt, P + k3[1] * dt);
      return [N + (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) * dt / 6, P + (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) * dt / 6];
    }
    var cache = {};
    function traj(d0) {
      if (cache[d0]) return cache[d0];
      var N = NS * (1 + d0 / 100), P = PS, arr = [[0, N, P]], dt = 0.2;
      for (var i = 1; i <= 800; i++) { var np = rk4(N, P, dt); N = np[0]; P = np[1]; if (i % 5 === 0) arr.push([i * dt, N, P]); }
      /* 前 60 时间单位内猎物峰值及捕食者随后峰值 */
      var maxN = N, tN = 0, maxPAfter = 0, tP = 0, foundP = false;
      for (var j = 0; j < arr.length && arr[j][0] <= 60; j++) {
        if (arr[j][1] > maxN) { maxN = arr[j][1]; tN = arr[j][0]; }
      }
      for (var k2 = 0; k2 < arr.length && arr[k2][0] <= 60; k2++) {
        if (arr[k2][0] >= tN) {
          if (!foundP || arr[k2][2] > maxPAfter) { maxPAfter = arr[k2][2]; tP = arr[k2][0]; foundP = true; }
        }
      }
      cache[d0] = { arr: arr, maxN: maxN, tN: tN, maxP: maxPAfter, tP: tP };
      return cache[d0];
    }
    var params = [{ key: 'd', label: '猎物初始数量相对平衡值的上调幅度 (%)', min: 10, max: 80, step: 10, def: 40 }];
    function calc(v) {
      var d = Math.round(clamp(v.d, 10, 80) / 10) * 10, tr = traj(d);
      var tNow = (A.sim('bio-s97').t || 0) * 4 % 80, N = NS, P = PS;
      for (var i = 0; i < tr.arr.length - 1; i++) {
        if (tr.arr[i][0] <= tNow && tr.arr[i + 1][0] >= tNow) {
          var f = (tNow - tr.arr[i][0]) / (tr.arr[i + 1][0] - tr.arr[i][0]);
          N = tr.arr[i][1] + (tr.arr[i + 1][1] - tr.arr[i][1]) * f;
          P = tr.arr[i][2] + (tr.arr[i + 1][2] - tr.arr[i][2]) * f; break;
        }
      }
      return { d: d, N0: Number((NS * (1 + d / 100)).toFixed(1)), NS: Number(NS.toFixed(1)), PS: Number(PS.toFixed(1)),
        tNow: Number(tNow.toFixed(1)), Nt: Number(N.toFixed(1)), Pt: Number(P.toFixed(1)),
        maxN: Number(tr.maxN.toFixed(1)), tN: Number(tr.tN.toFixed(1)), maxP: Number(tr.maxP.toFixed(1)), tP: Number(tr.tP.toFixed(1)),
        lag: Number((tr.tP - tr.tN).toFixed(1)),
        chain: '猎物↑ → 捕食者食物充足而增多 → 捕食压力增大使猎物减少 → 猎物减少又使捕食者减少（负反馈）' };
    }
    function draw(v) {
      var c = calc(v), tr = traj(c.d), s = '', t = v._t || 0;
      s += HEAD('生态平衡与负反馈：猎物—捕食者种群振荡（模型数值解）',
        '平衡值 N* = ' + c.NS + '、P* = ' + c.PS + '（相对个体单位）→ 受扰后阻尼振荡回归，振幅逐次减小');
      /* 左：两条曲线图（统一模型个体数纵轴 0..320） */
      var gx = 46, gy = 68, gw = 282, gh = 162;
      s += B(gx, gy, gw, gh, '#fbfdff', '#d5e0ee', 1);
      for (var val = 0; val <= 300; val += 100) {
        var yy = gy + gh - val / 320 * gh;
        s += L(gx, yy, gx + gw, yy, '#e8eef6', 0.8) + T(gx - 5, yy + 3, String(val), GRAY, 8, 600, 'end');
      }
      [0, 20, 40, 60, 80].forEach(function (tv) {
        var xx = gx + tv / 80 * gw;
        s += T(xx, gy + gh + 12, String(tv), GRAY, 8, 600, 'middle');
      });
      function X(tt) { return gx + tt / 80 * gw; }
      function Y(vv) { return gy + gh - clamp(vv, 0, 320) / 320 * gh; }
      /* 平衡虚线 */
      s += L(gx, Y(c.NS), gx + gw, Y(c.NS), GREEN, 1, true) + L(gx, Y(c.PS), gx + gw, Y(c.PS), ORANGE, 1, true);
      var pN = '', pP = '';
      tr.arr.forEach(function (pt, i) {
        if (pt[0] > 80) return;
        pN += (i ? ' L ' : 'M ') + n(X(pt[0]), 1) + ' ' + n(Y(pt[1]), 1);
        pP += (i ? ' L ' : 'M ') + n(X(pt[0]), 1) + ' ' + n(Y(pt[2]), 1);
      });
      s += PATH(pN, 'none', GREEN, 2.2) + PATH(pP, 'none', ORANGE, 2.2);
      /* 当前游标 */
      s += L(X(c.tNow), gy, X(c.tNow), gy + gh, '#94a3b8', 1.2, true) +
        C(X(c.tNow), Y(c.Nt), 4.2, GREEN, '#fff', 1.2) + C(X(c.tNow), Y(c.Pt), 4.2, ORANGE, '#fff', 1.2);
      s += T(gx + 8, gy + 13, '绿＝猎物 N　橙＝捕食者 P', NAVY, 9, 800);
      s += T(gx + gw / 2, gy + gh + 26, '时间 t（模型时间单位，自动推进）', GRAY, 8.5, 700, 'middle');
      /* 右：负反馈环 + 实时数量条 */
      s += B(342, 62, 182, 172, '#fff', '#c9d6e8', 1.2, 8);
      s += T(433, 80, '实时数量（模型单位）', NAVY, 9.6, 800, 'middle');
      s += T(352, 102, '猎物 N = ' + c.Nt, GREEN, 10, 800) + B(352, 108, 150 * clamp(c.Nt / 320, 0, 1), 9, GREEN, 'none', 0, 2);
      s += T(352, 132, '捕食者 P = ' + c.Pt, ORANGE, 10, 800) + B(352, 138, 150 * clamp(c.Pt / 320, 0, 1), 9, ORANGE, 'none', 0, 2);
      s += L(352, 154, 514, 154, '#e5eaf2', 1);
      s += T(433, 168, '负反馈闭环', PURPLE, 9.4, 800, 'middle');
      s += T(352, 184, '猎物↑ → 捕食者食物↑', NAVY, 8.8, 700);
      s += T(352, 198, '↓ 捕食压力↑', PURPLE, 8.8, 700);
      s += T(352, 212, '猎物↓ ← 捕食加强', RED, 8.8, 700);
      s += T(352, 226, '捕食者随之↓ → 回到平衡', NAVY, 8.6, 700);
      s += NOTE(22, 256, 502, 68, [
        ['曲线含义', '猎物先因初始增多而上升，捕食者滞后 ' + c.lag + ' 时间单位才达峰值；捕食压力反使猎物回落', GREEN, 9.3],
        ['生态平衡', '负反馈使系统回到动态平衡（数量围绕平衡点波动，而非绝对不变）；自我调节能力有一定限度', BLUE, 9.2]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return kvs([
        ['初始扰动', '猎物初始数量 N₀ = 平衡值 × (1 + ' + c.d + '%) = <b>' + c.N0 + '</b>（模型相对个体单位），捕食者初始 P₀ = ' + c.PS],
        ['模型平衡点', 'N* = ' + c.NS + '、P* = ' + c.PS + '（模型参数计算出的不动点）'],
        ['当前时刻 t = ' + c.tNow, '猎物 N(t) = <b>' + c.Nt + '</b>，捕食者 P(t) = <b>' + c.Pt + '</b>（与图上游标读数完全一致）'],
        ['首峰与滞后', '猎物首次峰值 ' + c.maxN + '（t=' + c.tN + '）；捕食者随后峰值 ' + c.maxP + '（t=' + c.tP + '），滞后 <b>' + c.lag + '</b> 个模型时间单位'],
        ['调节链', c.chain],
        ['严谨说明', '曲线由 Lotka–Volterra（含环境容纳量 K）微分方程 RK4 数值积分求得；个体数为模型相对单位，不冒充野外实测数据']
      ]);
    }
    setModel('bio-s97', { params: params, calc: calc, draw: draw, readouts: readouts });
  })();

  /* ---------- bio-s114 基因工程与 PCR：精确 2^n 个双链 DNA 图标 + 温度循环演示 ---------- */
  (function () {
    var m = byId('bio-s114'); if (!m) return;
    var params = [{ key: 'n', label: 'PCR 循环次数 n（DNA 双链分子数 = 2ⁿ）', min: 1, max: 8, step: 1, def: 5 }];
    function stageOf(t) {
      /* 每个温度阶段 2.4 s 自动循环（与循环次数 n 无关） */
      var u = ((t || 0) % 7.2) / 2.4, si = Math.floor(u);
      return { si: si, u: u - si,
        name: ['变性：94℃ 左右，氢键断裂，双链解开为单链', '复性（退火）：50～60℃ 左右，两种引物与模板结合', '延伸：72℃ 左右，耐高温 Taq 酶合成互补子链'][si],
        short: ['变性 94℃', '复性 ~55℃', '延伸 72℃'][si], col: [RED, BLUE, GREEN][si] };
    }
    function calc(v) {
      var n = Math.round(clamp(v.n, 1, 8)), copies = Math.pow(2, n), st = stageOf(A.sim('bio-s114').t || 0);
      return { n: n, copies: copies, stage: st.name, stageShort: st.short, stageCol: st.col, si: st.si };
    }
    function dnaIcon(x, y, w) {
      /* 双链 DNA：上下两条骨架线 + 中间 3 道碱基对横杠 */
      var s = L(x, y - 3, x + w, y - 3, BLUE, 1.3) + L(x, y + 3, x + w, y + 3, ORANGE, 1.3);
      for (var k = 1; k <= 3; k++) s += L(x + k * w / 4, y - 3, x + k * w / 4, y + 3, '#64748b', 1);
      return s;
    }
    function draw(v) {
      var c = calc(v), s = '', t = v._t || 0, st = stageOf(t);
      s += HEAD('PCR 扩增与基因工程流程（理想条件：起始 1 个双链 DNA 模板）',
        '循环 n = ' + c.n + ' 次 → 双链 DNA 分子数 = 2^' + c.n + ' = ' + c.copies + ' 个（图中精确画出 ' + c.copies + ' 个）');
      /* 顶部：PCR 三步温度曲线与当前阶段高亮 */
      s += B(22, 58, 500, 44, '#f8fafc', '#c9d6e8', 1.2, 6);
      s += T(34, 73, '单次循环温度过程', NAVY, 9.2, 800);
      for (var i = 0; i < 3; i++) {
        var bx = 154 + i * 118, on = i === st.si;
        s += B(bx, 64, 112, 32, on ? st.col : '#e2e8f0', on ? st.col : '#cbd5e1', 1, 5);
        s += T(bx + 56, 85, ['① 变性 94℃', '② 复性 50~60℃', '③ 延伸 72℃'][i], on ? '#fff' : GRAY, 9.2, 800, 'middle');
      }
      s += T(34, 96, st.short, st.col, 8.6, 800);
      /* 中部：2^n 个 DNA 精确矩阵（最多 16×16 = 256） */
      s += B(22, 108, 336, 154, '#ffffff', '#c9d6e8', 1.2, 6);
      s += T(190, 123, 'n = ' + c.n + ' 次循环后的双链 DNA：精确 ' + c.copies + ' 个（每个图标 = 1 个双链 DNA 分子）', NAVY, 9.2, 800, 'middle');
      var cols = c.copies <= 16 ? 4 : c.copies <= 64 ? 8 : 16, rows = Math.ceil(c.copies / cols);
      var cw = Math.min(34, 300 / cols), chh = Math.min(20, 118 / rows), dw = Math.min(24, cw * 0.72);
      var startX = 190 - (cols * cw) / 2, startY = 138;
      for (var j = 0; j < c.copies; j++) {
        var col = j % cols, row = Math.floor(j / cols), xx = startX + col * cw + (cw - dw) / 2, yy = startY + row * chh + chh * 0.55;
        s += '<g class="pcr-dna">' + dnaIcon(xx, yy, dw) + '</g>';
      }
      /* 右侧：当前循环内分子过程示意（三条链状态随阶段变化） */
      s += B(368, 108, 154, 154, '#fffbeb', GOLD, 1.2, 6);
      s += T(445, 125, '当前温度阶段：' + st.short, st.col, 9.4, 800, 'middle');
      if (st.si === 0) {
        /* 两条分开的单链 */
        s += PATH('M 386 146 C 410 134 424 160 448 144 C 466 134 482 142 502 136', 'none', BLUE, 2);
        s += PATH('M 386 182 C 410 194 424 168 448 184 C 466 194 482 186 502 192', 'none', ORANGE, 2);
        s += T(445, 222, '两条链分开（不需解旋酶）', RED, 8.6, 800, 'middle');
      } else if (st.si === 1) {
        s += PATH('M 386 150 C 420 146 468 154 502 150', 'none', BLUE, 2);
        s += PATH('M 386 186 C 420 190 468 182 502 186', 'none', ORANGE, 2);
        s += B(398, 142, 22, 8, RED, 'none', 0, 2) + B(468, 182, 22, 8, RED, 'none', 0, 2);
        s += T(445, 216, '红段＝引物结合到模板端', RED, 8.8, 800, 'middle');
      } else {
        s += PATH('M 386 150 C 420 146 468 154 502 150 M 386 186 C 420 190 468 182 502 186', 'none', BLUE, 2);
        s += L(386, 155, 502, 155, GREEN, 1.8, true) + L(386, 181, 468, 181, GREEN, 2.4);
        var prog = (t * 0.6) % 1;
        s += C(390 + prog * 105, 180, 4, PURPLE, '#fff', 1) + T(445, 216, 'Taq 酶催化延伸子链（72℃）', GREEN, 8.6, 800, 'middle');
      }
      s += T(445, 246, '还需：dNTP、两种引物、缓冲液', GRAY, 8.2, 700, 'middle');
      /* 底部：基因工程四步流程 */
      var steps = ['1 目的基因获取', '2 表达载体构建（核心）', '3 导入受体细胞', '4 检测与鉴定'];
      steps.forEach(function (nm, i) {
        var bx = 22 + i * 126;
        s += B(bx, 270, 118, 24, i === 1 ? '#e0e7ff' : '#eff6ff', i === 1 ? PURPLE : BLUE, 1, 4) + T(bx + 59, 286, nm, i === 1 ? PURPLE : NAVY, 8.6, 800, 'middle');
        if (i < 3) s += AR(bx + 118, 282, bx + 125, 282, GRAY, 1.5);
      });
      s += T(270, 310, 'PCR 不需解旋酶：靠 94℃ 左右高温使氢键断裂解链；扩增倍数理想值 2ⁿ（实际中后期因原料消耗等低于 2ⁿ）', GRAY, 8.6, 700, 'middle');
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return kvs([
        ['PCR 循环次数 n', '<b>' + c.n + ' 次</b>'],
        ['理论双链 DNA 分子数', '2^' + c.n + ' = <b>' + c.copies + ' 个</b>（理想条件下从 1 个双链模板起算；图中已精确画出 ' + c.copies + ' 个图标）'],
        ['当前循环内温度阶段', '<b>' + c.stage + '</b>（自动播放，与循环次数 n 无关）'],
        ['PCR 体系四要素', '模板 DNA、<b>两种引物</b>、四种脱氧核苷酸（dNTP）、耐高温 <b>Taq DNA 聚合酶</b>'],
        ['基因工程四步', '目的基因的获取 → <b>基因表达载体的构建（核心步骤）</b> → 将目的基因导入受体细胞 → 目的基因的检测与鉴定'],
        ['易错', 'PCR 靠高温变性解链，<b>不需要解旋酶</b>；导入方法：植物常用农杆菌转化法，动物常用显微注射法，微生物常用 Ca²⁺ 转化法']
      ]);
    }
    setModel('bio-s114', { params: params, calc: calc, draw: draw, readouts: readouts,
      hint: '滑块 n 改变扩增循环次数（图标个数精确为 2ⁿ）；上方三个阶段自动播放当前一轮循环内的温度过程。' });
  })();

  /* ---------- bio-s20 癌细胞主要特征：精确画出 2^g 个细胞（DOM 组数 = 2^g） ---------- */
  (function () {
    var m = byId('bio-s20'); if (!m) return;
    var params = [{ key: 'g', label: '理想分裂增殖代数 g（1 个起始癌细胞 → 2^g 个）', min: 0, max: 10, step: 1, def: 6 }];
    function calc(v) {
      var g = Math.round(clamp(v.g, 0, 10)), cells = Math.pow(2, g);
      return { g: g, cells: cells, met: g >= 7 };
    }
    function draw(v) {
      var c = calc(v), s = '', t = v._t || 0, N = c.cells;
      s += HEAD('癌细胞的理想增殖模型：每代数量翻倍 N = 2^g',
        '代数 g = ' + c.g + ' → 精确画出 ' + N + ' 个癌细胞（图中每个圆点 = 1 个癌细胞，无省略）');
      /* 培养皿/组织区域 */
      s += B(22, 58, 500, 184, '#fff7f5', '#f0b9b2', 1.4, 10);
      s += T(38, 75, '体外理想培养模型（不受营养与空间限制时每代翻倍）', BROWN, 9.2, 800);
      /* 布局：N 个全部画出，网格自适应 */
      var cols = N <= 1 ? 1 : N <= 4 ? 2 : N <= 16 ? 4 : N <= 64 ? 8 : N <= 256 ? 16 : 32;
      var rows = Math.ceil(N / cols), availW = 450, availH = 144;
      var cw = availW / cols, chh = availH / rows, r = Math.max(1.8, Math.min(cw, chh) * 0.38);
      var startX = 272 - (cols * cw) / 2, startY = 82;
      var escaped = 0;
      for (var i = 0; i < N; i++) {
        var col = i % cols, row = Math.floor(i / cols), x = startX + col * cw + cw / 2, y = startY + row * chh + chh / 2;
        /* 少数边缘细胞在 g>=7 时沿右侧箭头方向脱离展示转移 */
        if (c.met && i % 64 === 0 && escaped < 6) {
          var shift = ((t * 18 + i * 3) % 28);
          x = 466 + shift * 0.5; y = 92 + escaped * 24; escaped++;
        }
        var body = C(x, y, r, '#fda4af', '#be123c', r < 4 ? 0.5 : 0.9);
        if (r >= 4.5) body += C(x, y, r * 0.42, '#9f1239', 'none', 0);
        s += '<g class="cancer-cell">' + body + '</g>';
      }
      if (c.met) s += AR(448, 146, 514, 146, RED, 2.2) + T(480, 138, '易转移', RED, 8.8, 800, 'middle');
      s += NOTE(22, 250, 502, 74, [
        ['三大特征', '① 适宜条件下可无限增殖；② 形态结构发生显著变化；③ 细胞膜表面糖蛋白减少，细胞间黏着性降低，易在体内分散转移', RED, 9.3],
        ['致癌原理', '物理（紫外线等）、化学（黄曲霉毒素等）、病毒致癌因子 → 原癌基因与抑癌基因发生突变并逐步累积（正常细胞也有这两类基因）', BLUE, 9.2]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return kvs([
        ['增殖代数 g', '<b>' + c.g + ' 代</b>（理想条件下每代细胞数翻倍）'],
        ['癌细胞总数（精确）', '2^' + c.g + ' = <b>' + c.cells + ' 个</b>（图中共画出 <b>' + c.cells + ' 个</b>细胞圆点，与读数严格一致）'],
        ['三大主要特征', '① 在适宜条件下能无限增殖；② 形态结构发生显著变化；③ 表面糖蛋白等物质减少，黏着性降低，容易分散和转移'],
        ['癌变的根本原因', '原癌基因和抑癌基因发生突变并累积（这两类基因在正常细胞中本来就存在，负责调控细胞周期）'],
        ['严谨说明', '2^g 是理想体外分裂模型的指数倍增数（用于演示无限增殖趋势）；体内肿瘤受营养、免疫等限制不会无限按 2^g 增长']
      ]);
    }
    setModel('bio-s20', { params: params, calc: calc, draw: draw, readouts: readouts });
  })();



  /* =====================================================================
     三、物理重点模型与严谨性硬 bug 模型重写
     ===================================================================== */

  /* ---------- m99-set-venn：补回 c.show，使交/并/补选项真正改变高亮区域 ---------- */
  (function () {
    var m = byId('m99-set-venn'); if (!m) return;
    var origCalc = m.calc, origDraw = m.draw;
    m.params = [
      { key: 'k', label: '交集元素个数 |A∩B|', min: 0, max: 7, step: 1, def: 3 },
      { key: 'show', label: '高亮区域', type: 'choice', def: 0,
        options: [{ label: 'A∩B（交集）', v: 0 }, { label: 'A∪B（并集）', v: 1 }, { label: '补集（A∪B 之外）', v: 2 }] }
    ];
    m.calc = function (v) {
      var c = origCalc.call(this, v);
      c.show = Math.round(clamp(Number(v.show) || 0, 0, 2));
      c.showName = ['交集 A∩B', '并集 A∪B', '补集（全集 U 去掉 A∪B）'][c.show];
      return c;
    };
    m.draw = function (v) {
      var c = m.calc(v), out = origDraw.call(this, v) || '';
      var col = [PURPLE, BLUE, GRAY][c.show];
      var txtStr = '当前高亮：' + c.showName + ' ＝ ' + [c.k, c.uni, c.comp][c.show] + ' 个元素（全集 U=' + c.U0 + '，|A|=' + c.A0 + '，|B|=' + c.B0 + '）';
      var extra = B(44, 304, 452, 24, '#f8fafc', col, 1, 5) + T(270, 321, txtStr, col, 10.2, 800, 'middle');
      return out.indexOf('</svg>') >= 0 ? out.replace('</svg>', extra + '</svg>') : out;
    };
    m.readouts = function (v) {
      var c = m.calc(v);
      return kv('|A∩B|', '<b>' + c.k + '</b>') + kv('|A∪B|', '<b>' + c.uni + '</b>') +
        kv('仅 A / 仅 B', c.onlyA + ' / ' + c.onlyB) + kv('补集元素个数', '<b>' + c.comp + '</b>（全集 U=' + c.U0 + ' 中不属于 A∪B 的元素）') +
        kv('当前高亮', '<b>' + c.showName + '</b>（下方横幅同步显示，图中对应区域已着色）');
    };
  })();

  /* ---------- m99-deriv-rules：四个函数改「四选一」互斥开关组 ---------- */
  (function () {
    var m = byId('m99-deriv-rules'); if (!m) return;
    var groupProps = { type: 'toggle', group: 'dFn', groupLabel: '选择函数（四选一，互斥开关）', groupRequired: true,
      onText: '✓ 当前函数', offText: '' };
    m.params = [
      Object.assign({ key: 'pow', label: '幂函数 y=x²', def: true }, groupProps),
      Object.assign({ key: 'exp', label: '指数函数 y=2ˣ', def: false }, groupProps),
      Object.assign({ key: 'log', label: '对数函数 y=ln x', def: false }, groupProps),
      Object.assign({ key: 'sin', label: '三角函数 y=sin x', def: false }, groupProps),
      { key: 'x', label: '求导点 x（ln x 要求 x＞0）', min: -2, max: 3, step: 0.1, def: 1 }
    ];
  })();

  /* ---------- phy-s221 机械波 v=λf：固定坐标量程 + 质点原地振动 + 行波传播 ---------- */
  (function () {
    var m = byId('phy-s221'); if (!m) return;
    var params = [
      { key: 'lam', label: '波长 λ (m)', min: 1, max: 8, step: 0.5, def: 4 },
      { key: 'f', label: '频率 f (Hz)', min: 1, max: 10, step: 1, def: 2, unit: ' Hz' },
      { key: 'A', label: '振幅 A (cm)', min: 2, max: 10, step: 1, def: 5 }
    ];
    function waveY(x, t, v) { return v.A * Math.sin(2 * Math.PI * v.f * t - 2 * Math.PI * x / v.lam); }
    function calc(v) {
      var st = A.sim('phy-s221'), tt = st.t || 0;
      var vv = v.lam * v.f, T = 1 / v.f;
      return { v: vv, T: T, lam: v.lam, f: v.f, A: v.A, tNow: tt,
        sampleY: [2, 6, 10, 14].map(function (x) { return waveY(x, tt, v); }) };
    }
    function draw(v) {
      var c = calc(v), s = '', t = c.tNow;
      s += HEAD('机械波的行波演示：v = λf（横轴 x/m、纵轴 y/cm 固定量程）',
        '固定坐标：x ∈ [0, 16] m，y ∈ [−12, +12] cm —— 改 λ 改变疏密、改 A 改变高低、改 f 改变振动与传播快慢');
      function X(x) { return 56 + x * 27.5; }
      function Y(y) { return 146 - y * 5.4; }
      /* 网格与固定刻度 */
      for (var xv = 0; xv <= 16; xv += 2) {
        s += L(X(xv), Y(12), X(xv), Y(-12), xv % 4 === 0 ? '#cbd5e1' : '#e8eef6', xv % 4 === 0 ? 1 : 0.7);
        s += T(X(xv), Y(-12) + 13, String(xv), GRAY, 8.4, 600, 'middle');
      }
      for (var yv = -10; yv <= 10; yv += 5) {
        s += L(X(0), Y(yv), X(16), Y(yv), yv === 0 ? '#64748b' : '#e2e8f0', yv === 0 ? 1.4 : 0.8);
        s += T(X(0) - 6, Y(yv) + 3, String(yv), GRAY, 8.2, 600, 'end');
      }
      s += T(X(0) - 28, Y(12) + 4, 'y/cm', NAVY, 8.5, 700, 'middle') + T(X(16) + 6, Y(0) + 3, 'x/m', NAVY, 8.5, 700);
      /* 波形曲线（向右传播 y = A sin(ωt − kx)） */
      var d = '';
      for (var i = 0; i <= 320; i++) {
        var xx = i * 0.05;
        d += (i ? ' L ' : 'M ') + n(X(xx), 1) + ' ' + n(Y(waveY(xx, t, v)), 1);
      }
      s += PATH(d, 'none', BLUE, 2.6);
      /* 波长标注：x=0 到 x=λ 恒为一个波长 */
      s += AR(X(0), 61, X(v.lam), 61, ORANGE, 2) + AR(X(v.lam), 61, X(0), 61, ORANGE, 2);
      s += T(X(v.lam / 2), 56, '1 个波长 λ = ' + v.lam + ' m', ORANGE, 10, 800, 'middle');
      /* 4 个固定平衡位置的质点：原地上下振动 */
      var xs = [2, 6, 10, 14];
      xs.forEach(function (px, k) {
        var yy = waveY(px, t, v), sx = X(px);
        s += L(sx, Y(0), sx, Y(yy), PURPLE, 1.3, true);
        s += C(sx, Y(0), 3.2, '#fff', PURPLE, 1.3);
        s += C(sx, Y(yy), 5.2, RED, '#fff', 1.4);
        s += T(sx, Y(yy) < Y(0) ? Y(yy) - 11 : Y(yy) + 18, 'P' + (k + 1), RED, 8.6, 800, 'middle');
      });
      /* 传播方向箭头 */
      s += AR(64, 235, 118, 235, GREEN, 2.6) + T(124, 238, '波向右传播：v = λf = ' + v.lam + '×' + v.f + ' = ' + c.v + ' m/s', GREEN, 9.6, 800);
      s += T(510, 238, '周期 T = ' + fmt(c.T, 3) + ' s', NAVY, 9.6, 800, 'end');
      s += NOTE(20, 248, 504, 78, [
        ['质点不迁移', 'P1～P4 为同一批介质质点：空心圈是平衡位置，竖虚线表示它们只在平衡位置附近上下振动，并不随波向右移动', RED, 9.4],
        ['三量决定因素', '波速 v 由介质决定；频率 f 由波源决定（波传出后 f 不变）；波长 λ = v/f 由波速和频率共同决定', BLUE, 9.4]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return P.kv('<b>波速 v = λf</b>', v.lam + ' m × ' + v.f + ' Hz = <b>' + c.v + ' m/s</b>') +
        P.kv('周期 T = 1/f', '<b>' + fmt(c.T, 4) + ' s</b>（也满足 v = λ/T）') +
        P.kv('当前振幅 / 波长', 'A = <b>' + v.A + ' cm</b>（y 轴固定 ±12 cm，不随 A 缩放）　λ = <b>' + v.lam + ' m</b>') +
        P.kv('四个标记质点瞬时位移', c.sampleY.map(function (y, i) { return 'P' + (i + 1) + '：' + fmt(y, 2) + ' cm'; }).join('，')) +
        P.kv('波的本质', '传播的是<b>振动形式和能量</b>，介质质点在平衡位置附近往复振动、<b>不随波迁移</b>');
    }
    setModel('phy-s221', { params: params, calc: calc, draw: draw, readouts: readouts,
      tick: function (v, dt) { var st = A.sim('phy-s221'); st.t = (st.t || 0) + (dt > 0 ? Math.min(0.05, dt) : 0.016); v._t = st.t; return true; },
      run: function () { return true; } });
  })();

  /* ---------- phy-s207 电磁感应 Φ-t / E-t：固定纵轴量程 + 自动推进时间游标 ---------- */
  (function () {
    var m = byId('phy-s207'); if (!m) return;
    var params = [
      { key: 'B', label: '磁感应强度 B (T)', min: 0.2, max: 2, step: 0.1, def: 1.2 },
      { key: 'S', label: '线圈面积 S (m²)', min: 0.05, max: 0.5, step: 0.05, def: 0.5 },
      { key: 'n', label: '线圈匝数 n', min: 10, max: 200, step: 10, def: 100, unit: ' 匝' },
      { key: 'w', label: '角速度 ω (rad/s)', min: 1, max: 6, step: 0.5, def: 2 }
    ];
    function calc(v) {
      var st = A.sim('phy-s207'), tRaw = st.t == null ? (st.t = 0.3) : st.t;
      var win = Math.PI * 2, tNow = tRaw % win;
      var Em = v.n * v.B * v.S * v.w, PhiMax = v.B * v.S;
      return { Em: Em, Phi: PhiMax * Math.cos(v.w * tNow), PhiMax: PhiMax,
        E: Em * Math.sin(v.w * tNow), T: Math.PI * 2 / v.w, tNow: tNow, win: win };
    }
    function draw(v) {
      var c = calc(v), s = '', W = 444, x0 = 54, tMax = c.win;
      function X(t) { return x0 + t / tMax * W; }
      s += HEAD('电磁感应图像：磁通量 Φ-t 与感应电动势 E-t',
        '横轴固定 0～2π s、Φ 纵轴固定 ±1.05 Wb、E 纵轴固定 ±130 V（B/S/n/ω 改变幅值与周期，不再自适应抹平）');
      /* 上图 Φ，下图 E */
      s += B(x0, 70, W, 82, '#fbfcff', '#cbd5e1', 1.2, 3);
      s += B(x0, 184, W, 82, '#fbfcff', '#cbd5e1', 1.2, 3);
      var yc1 = 111, yc2 = 225, half = 41;
      function Y1(phi) { return yc1 - phi / 1.05 * half; }
      function Y2(e) { return yc2 - e / 130 * half; }
      /* 精确网格线与刻度（与曲线映射严格一致） */
      [[1, Y1, 1], [100, Y2, 2]].forEach(function (cfg) {
        var val = cfg[0], Yf = cfg[1], dec = cfg[2];
        [val, 0, -val].forEach(function (vv) {
          s += L(x0, Yf(vv), x0 + W, Yf(vv), vv === 0 ? '#64748b' : '#e2e8f0', vv === 0 ? 1.3 : 0.8);
          s += T(x0 - 6, Yf(vv) + 3, (vv > 0 ? '+' : vv < 0 ? '−' : '') + Math.abs(vv), GRAY, 7.8, 600, 'end');
        });
      });
      s += T(x0 - 30, 94, 'Φ/Wb', NAVY, 8.6, 800, 'middle') + T(x0 - 26, 208, 'E/V', NAVY, 8.6, 800, 'middle');
      var d1 = '', d2 = '';
      for (var i = 0; i <= 300; i++) {
        var tt = i / 300 * tMax, ph = c.PhiMax * Math.cos(v.w * tt), ee = c.Em * Math.sin(v.w * tt);
        d1 += (i ? ' L ' : 'M ') + n(X(tt), 1) + ' ' + n(Y1(ph), 1);
        d2 += (i ? ' L ' : 'M ') + n(X(tt), 1) + ' ' + n(Y2(ee), 1);
      }
      /* 幅值参考线（精确 Em 与 PhiMax） */
      s += L(x0, Y1(c.PhiMax), x0 + W, Y1(c.PhiMax), ORANGE, 1, true) + L(x0, Y1(-c.PhiMax), x0 + W, Y1(-c.PhiMax), ORANGE, 1, true);
      s += L(x0, Y2(c.Em), x0 + W, Y2(c.Em), BLUE, 1, true) + L(x0, Y2(-c.Em), x0 + W, Y2(-c.Em), BLUE, 1, true);
      s += DEFS('<clipPath id="s207c1"><rect x="' + x0 + '" y="70" width="' + W + '" height="82"/></clipPath><clipPath id="s207c2"><rect x="' + x0 + '" y="184" width="' + W + '" height="82"/></clipPath>');
      s += '<g clip-path="url(#s207c1)">' + PATH(d1, 'none', ORANGE, 2.5) + '</g><g clip-path="url(#s207c2)">' + PATH(d2, 'none', BLUE, 2.5) + '</g>';
      /* 当前时刻游标（两图同一时刻） */
      var cx = X(c.tNow);
      s += L(cx, 70, cx, 266, PURPLE, 1.4, true) +
        C(cx, Y1(c.Phi), 4.8, ORANGE, '#fff', 1.4) + C(cx, Y2(c.E), 4.8, BLUE, '#fff', 1.4);
      s += T(x0, 64, 'Φ = BS·cos(ωt)，Φₘ = ' + fmt(c.PhiMax, 3) + ' Wb', ORANGE, 9.2, 800);
      s += T(x0 + W, 64, 't = ' + fmt(c.tNow, 2) + ' s', PURPLE, 8.8, 800, 'end');
      s += T(x0, 178, 'e = nBSω·sin(ωt)，Em = ' + fmt(c.Em, 2) + ' V（虚线为 ±幅值参考线）', BLUE, 9.2, 800);
      s += T(x0, 276, '0', GRAY, 8, 600) + T(x0 + W, 276, '2π ≈ 6.28 s', GRAY, 8, 600, 'end') + T(x0 + W / 2, 276, 'T = 2π/ω = ' + fmt(c.T, 3) + ' s' + (c.PhiMax > 1.05 || c.Em > 130 ? '（幅值超出量程已截断）' : ''), NAVY, 8.8, 800, 'middle');
      s += NOTE(20, 282, 504, 44, [
        ['相位关系', 'e 与 Φ 相位差 90°：|Φ| 最大时变化率为 0（e=0）；Φ=0 时变化率最大（|e|=Em）', NAVY, 9.4]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return P.kv('当前时刻 t（自动循环）', '<b>' + fmt(c.tNow, 3) + ' s</b>（横轴窗口 0～2π s）') +
        P.kv('单匝磁通量 Φ = BS·cos(ωt)', '<b>' + fmt(c.Phi, 4) + ' Wb</b>（最大值 Φₘ = BS = <b>' + fmt(c.PhiMax, 3) + ' Wb</b>）') +
        P.kv('<b>感应电动势 e = nBSω·sin(ωt)</b>', 'Em = ' + fmt(c.Em, 3) + ' V，当前 e = <b>' + fmt(c.E, 3) + ' V</b>') +
        P.kv('周期 T = 2π/ω', '<b>' + fmt(c.T, 3) + ' s</b>（角速度 ω = ' + v.w + ' rad/s）') +
        P.kv('严谨说明', '图中 Φ 指<b>单匝</b>磁通量（BS），总磁链为 nΦ；电动势含匝数 n。e = −n·dΦ/dt 取正弦参考方向后写为 nBSω·sin(ωt)');
    }
    setModel('phy-s207', { params: params, calc: calc, draw: draw, readouts: readouts,
      tick: function (v, dt) { var st = A.sim('phy-s207'); st.t = (st.t == null ? 0.3 : st.t) + (dt > 0 ? Math.min(0.05, dt) : 0.016); return true; },
      run: function () { return true; } });
  })();

  /* ---------- phy-s213 交流电有效值：固定时间窗 0~60ms + 瞬时/平均功率对比 ---------- */
  (function () {
    var m = byId('phy-s213'); if (!m) return;
    var params = [
      { key: 'Um', label: '电压峰值 Um (V)', min: 10, max: 311, step: 1, def: 311, unit: ' V' },
      { key: 'f', label: '频率 f (Hz)', min: 1, max: 50, step: 1, def: 50, unit: ' Hz' },
      { key: 'R', label: '电阻 R (Ω)', min: 10, max: 500, step: 10, def: 100, unit: ' Ω' }
    ];
    function calc(v) {
      var st = A.sim('phy-s213'), tVis = ((st.t || 0) * 0.012) % 0.06;
      var U = v.Um / Math.SQRT2, I = U / v.R, P = U * I, uNow = v.Um * Math.sin(2 * Math.PI * v.f * tVis);
      return { U: U, I: I, P: P, uNow: uNow, pNow: uNow * uNow / v.R, tVis: tVis,
        w: 2 * Math.PI * v.f, T: 1 / v.f, cyclesIn60ms: v.f * 0.06 };
    }
    function draw(v) {
      var c = calc(v), s = '';
      s += HEAD('正弦交流电的有效值：U = Um/√2（固定时间窗 0～0.06 s）',
        '横轴固定 0～60 ms、纵轴固定 ±340 V —— 改 f 直接改变窗口内波形个数，改 Um 直接改变波峰高度');
      var x0 = 52, gw = 336, yc = 146, hh = 84;
      function X(t) { return x0 + t / 0.06 * gw; }
      function Y(u) { return yc - u / 340 * hh; }
      s += B(x0, yc - hh, gw, hh * 2, '#fbfcff', '#cbd5e1', 1.2, 3);
      [-300, -150, 0, 150, 300].forEach(function (uv) {
        s += L(x0, Y(uv), x0 + gw, Y(uv), uv === 0 ? '#64748b' : '#e8eef6', uv === 0 ? 1.3 : 0.8);
        s += T(x0 - 5, Y(uv) + 3, String(uv), GRAY, 8, 600, 'end');
      });
      [0, 0.02, 0.04, 0.06].forEach(function (tv) {
        s += T(X(tv), yc + hh + 12, (tv * 1000).toFixed(0) + ' ms', GRAY, 8, 600, tv === 0 ? 'start' : tv === 0.06 ? 'end' : 'middle');
      });
      var d = '';
      for (var i = 0; i <= 360; i++) { var tt = i / 360 * 0.06; d += (i ? ' L ' : 'M ') + n(X(tt), 1) + ' ' + n(Y(v.Um * Math.sin(2 * Math.PI * v.f * tt)), 1); }
      s += PATH(d, 'none', BLUE, 2.5);
      /* Um 与 U 参考线 + 白底标签 */
      [[v.Um, ORANGE, 'Um=' + v.Um + 'V', true], [-v.Um, ORANGE, '', true], [c.U, GREEN, 'U=' + fmt(c.U, 1) + 'V', false], [-c.U, GREEN, '', false]].forEach(function (q) {
        s += L(x0, Y(q[0]), x0 + gw, Y(q[0]), q[1], q[3] ? 1.2 : 1.8, true);
        if (q[2]) s += B(x0 + gw - 86, Y(q[0]) - 13, 84, 13, '#ffffff', 'none', 0, 2) + T(x0 + gw - 4, Y(q[0]) - 3, q[2], q[1], 8.6, 800, 'end');
      });
      var tx = X(c.tVis), ty = Y(c.uNow);
      s += L(tx, yc - hh, tx, yc + hh, PURPLE, 1.1, true) + C(tx, ty, 4.6, PURPLE, '#fff', 1.2);
      /* 右侧：纯电阻电路与交流/直流功率等效对比 */
      s += B(398, 62, 128, 196, '#ffffff', '#c9d6e8', 1.2, 8);
      s += T(462, 79, '纯电阻电路', NAVY, 9.6, 800, 'middle');
      s += C(424, 118, 13, '#fff', BLUE, 1.6) + T(424, 122, '~', BLUE, 15, 800, 'middle');
      s += L(437, 118, 464, 118, GRAY, 1.8) + L(498, 118, 510, 118, GRAY, 1.8);
      s += L(510, 118, 510, 130, GRAY, 1.8) + L(510, 152, 510, 162, GRAY, 1.8) + L(424, 162, 510, 162, GRAY, 1.8) + L(424, 131, 424, 162, GRAY, 1.8);
      s += B(468, 130, 42, 22, '#fff3ec', ORANGE, 1.6, 3) + T(489, 145, 'R', ORANGE, 10, 800, 'middle');
      s += T(489, 177, 'R = ' + v.R + ' Ω', NAVY, 8.8, 800, 'middle');
      /* 电流方向箭头随瞬时电流正负翻转 */
      if (c.uNow >= 0.01) s += AR(446, 118, 462, 118, RED, 2.2);
      else if (c.uNow <= -0.01) s += AR(462, 118, 446, 118, RED, 2.2);
      s += L(406, 186, 518, 186, '#e5eaf2', 1);
      s += T(406, 198, '功率对比（0~5 kW 量程）', NAVY, 8.2, 800);
      /* 功率条最大量程 5000 W（R 最小 10Ω 时 P 最大约 4838 W）：标签在上、条与数值在下同一行 */
      var wP = clamp(c.P / 5000 * 56, 0, 56), wPnow = clamp(c.pNow / 5000 * 56, 0, 56);
      s += T(406, 213, '直流等效 P', BLUE, 7.8, 700) + B(406, 216, wP, 7, BLUE, 'none', 0, 2) + T(520, 223, fmt(c.P, 0) + 'W', BLUE, 7.6, 800, 'end');
      s += T(406, 232, '交流瞬时 p', ORANGE, 7.8, 700) + B(406, 235, wPnow, 7, ORANGE, 'none', 0, 2) + T(520, 242, fmt(c.pNow, 0) + 'W', ORANGE, 7.6, 800, 'end');
      s += NOTE(20, 266, 504, 60, [
        ['有效值定义', '让交流与直流通过同一电阻 R，在相同时间内产生相同热量，则该直流电压值叫交流电压有效值：正弦交流 U = Um/√2', BLUE, 9.3],
        ['各量用途', '算电功率、电功、热量、电表读数用有效值（U=' + fmt(c.U, 1) + ' V、P=' + fmt(c.P, 1) + ' W）；电容耐压看峰值 Um', ORANGE, 9.2]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return P.kv('<b>电压有效值 U = Um/√2</b>', v.Um + ' / √2 = <b>' + fmt(c.U, 2) + ' V</b>（生活 220 V 对应峰值 220√2 ≈ 311 V）') +
        P.kv('电流有效值 I = U/R', fmt(c.U, 2) + ' / ' + v.R + ' = <b>' + fmt(c.I, 4) + ' A</b>') +
        P.kv('平均发热功率 P = U²/R = UI', '<b>' + fmt(c.P, 2) + ' W</b>（= Um²/(2R)，图中蓝条固定不闪）') +
        P.kv('当前瞬时电压 / 瞬时功率', 'u = <b>' + fmt(c.uNow, 2) + ' V</b>，p = u²/R = <b>' + fmt(c.pNow, 2) + ' W</b>（橙条随交流瞬时值变化）') +
        P.kv('频率与周期', 'f = ' + v.f + ' Hz，T = 1/f = <b>' + fmt(c.T, 4) + ' s</b>；固定 60 ms 窗口内约有 <b>' + fmt(c.cyclesIn60ms, 2) + ' 个周期</b>');
    }
    setModel('phy-s213', { params: params, calc: calc, draw: draw, readouts: readouts,
      tick: function (v, dt) { var st = A.sim('phy-s213'); st.t = (st.t || 0) + (dt > 0 ? Math.min(0.05, dt) : 0.016); return true; },
      run: function () { return true; } });
  })();

  /* ---------- phy-s205 双杆模型：真实动力学指数趋近 + 磁场疏密随 B + 共速过程动画 ---------- */
  (function () {
    var m = byId('phy-s205'); if (!m) return;
    var L_RAIL = 0.5, R_LOOP = 1.0; /* 模型固定参数：导轨间距 0.5 m、回路总电阻 1 Ω，并在读数明确声明 */
    var params = [
      { key: 'm1', label: '主动杆质量 m₁ (kg)', min: 0.5, max: 5, step: 0.5, def: 1 },
      { key: 'm2', label: '从动杆质量 m₂ (kg)', min: 0.5, max: 5, step: 0.5, def: 2 },
      { key: 'v1', label: 'm₁ 初速度 v₀ (m/s)', min: 1, max: 10, step: 1, def: 6, unit: ' m/s' },
      { key: 'B', label: '磁感应强度 B (T)', min: 0.2, max: 2, step: 0.2, def: 1 }
    ];
    function stateAt(v, te) {
      var p0 = v.m1 * v.v1, vf = p0 / (v.m1 + v.m2);
      var invSum = 1 / v.m1 + 1 / v.m2;
      var tau = R_LOOP / (v.B * v.B * L_RAIL * L_RAIL * invSum); /* τ = R / [B²L²(1/m₁+1/m₂)] */
      var dec = Math.exp(-Math.max(0, te) / tau);
      var u1 = vf + (v.v1 - vf) * dec, u2 = v.v1 - u1; /* 由动量守恒精确反解 u₂，保证 p 守恒 */
      u2 = vf * (1 - dec);
      var I = v.B * L_RAIL * (u1 - u2) / R_LOOP;
      return { p0: p0, vf: vf, tau: tau, dec: dec, u1: u1, u2: u2, I: I,
        Famp: v.B * L_RAIL * I,
        pNow: v.m1 * u1 + v.m2 * u2,
        EkNow: 0.5 * v.m1 * u1 * u1 + 0.5 * v.m2 * u2 * u2 };
    }
    function curState(v) {
      var st = A.sim('phy-s205'), t = st.t || 0;
      var ph = (t * 0.2) % 1, prog = ph < 0.85 ? ph / 0.85 : 1;
      /* 演示时间压缩映射：把 6 个 τ 压缩到 5.1 秒真实时间（te = -τ ln(1−0.9975·prog)） */
      var s0 = stateAt(v, 0), tau = s0.tau;
      var te = -tau * Math.log(Math.max(0.0025, 1 - 0.9975 * prog));
      var q = stateAt(v, te);
      q.te = te; q.holding = ph >= 0.85;
      return q;
    }
    function calc(v) {
      var q = curState(v);
      var Ek0 = 0.5 * v.m1 * v.v1 * v.v1, Ekf = 0.5 * (v.m1 + v.m2) * q.vf * q.vf;
      q.Ek0 = Ek0; q.Ekf = Ekf; q.loss = Ek0 - Ekf; q.v1_0 = v.v1; q.m1 = v.m1; q.m2 = v.m2; q.B = v.B;
      return q;
    }
    function draw(v) {
      var c = calc(v), s = '';
      s += HEAD('双杆模型：安培力耦合 → 动量守恒趋于共同速度',
        '光滑导轨间距 L = 0.5 m、回路电阻 R = 1 Ω（固定模型常数）｜初始 m₁ 向右 v₀=' + v.v1 + ' m/s，m₂ 静止');
      /* 磁场区域（× 密度随 B 严格增加） */
      s += B(36, 62, 468, 158, '#f7faff', '#c9d6e8', 1.2, 6);
      var ncol = Math.round(5 + v.B * 5); /* B=0.2→6 列，B=2→15 列 */
      for (var r = 0; r < 2; r++) for (var col = 0; col < ncol; col++) {
        var xx = 58 + (col + 0.5) * (424 / ncol), yy = 130 + r * 30;
        s += T(xx, yy, '×', '#9bbbe8', 13, 700, 'middle');
      }
      s += T(44, 75, '匀强磁场 B = ' + v.B + ' T（× 为垂直纸面向里，共 ' + (ncol * 2) + ' 个示意，B 越大越密）', BLUE, 8.8, 800);
      /* 平行导轨 */
      s += L(44, 118, 496, 118, '#7c5a3a', 3.2) + L(44, 172, 496, 172, '#7c5a3a', 3.2);
      /* 两杆位置：靠近过程动画 */
      var close = (1 - c.dec), x1 = 152 + close * 56, x2 = x1 + 216 - close * 136;
      s += L(x1, 110, x1, 180, ORANGE, 6.5) + L(x2, 110, x2, 180, BLUE, 6.5);
      /* 速度箭头（在杆上方，长度严格正比当前速度） */
      var l1 = Math.max(3, c.u1 * 12), l2 = Math.max(3, c.u2 * 12);
      if (c.u1 > 0.02) s += AR(x1, 106, x1 + l1, 106, ORANGE, 2.4);
      if (c.u2 > 0.02) s += AR(x2, 106, x2 + l2, 106, BLUE, 2.4);
      s += T(clamp(x1, 80, 240), 99, 'v₁=' + fmt(c.u1, 2) + ' m/s', ORANGE, 8.8, 800, 'middle');
      s += T(clamp(x2, 280, 470), 99, 'v₂=' + fmt(c.u2, 2) + ' m/s', BLUE, 8.8, 800, 'middle');
      /* 杆质量标签（导轨下方一排） */
      s += T(x1, 193, '杆1（m₁=' + v.m1 + ' kg）', ORANGE, 9.2, 800, 'middle') + T(x2, 193, '杆2（m₂=' + v.m2 + ' kg）', BLUE, 9.2, 800, 'middle');
      /* 安培力箭头（等大反向，画在质量标签下一排，绝不与文字重叠） */
      var fl = clamp(c.Famp * 6, 0, 58);
      if (fl > 3) {
        s += AR(x1, 211, x1 - fl, 211, RED, 2.4) + AR(x2, 211, x2 + fl, 211, GREEN, 2.4);
        s += T(x1 - fl - 5, 215, 'F安', RED, 8.6, 800, 'end') + T(x2 + fl + 5, 215, 'F安', GREEN, 8.6, 800);
      }
      s += T(270, 237, c.holding ? '已接近共同速度（安培力≈0），即将重新演示' : '杆1 安培力向左（阻力）减速，杆2 安培力向右（动力）加速，两力等大反向', PURPLE, 9.2, 800, 'middle');
      s += NOTE(22, 248, 500, 78, [
        ['共速与动量守恒', '安培力为内力（等大反向），系统动量守恒：m₁v₀ = (m₁+m₂)v共 → v共 = ' + fmt(c.vf, 3) + ' m/s', BLUE, 9.4],
        ['能量转化', '初动能 ' + fmt(c.Ek0, 2) + ' J → 共速动能 ' + fmt(c.Ekf, 2) + ' J；损失的 ' + fmt(c.loss, 2) + ' J 全部转化为回路焦耳热', ORANGE, 9.4]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return P.kv('最终共同速度 v共', 'm₁v₀/(m₁+m₂) = ' + v.m1 + '×' + v.v1 + '/' + (v.m1 + v.m2) + ' = <b>' + fmt(c.vf, 3) + ' m/s</b>') +
        P.kv('当前两杆速度（动画实时值）', 'v₁ = <b>' + fmt(c.u1, 3) + ' m/s</b>，v₂ = <b>' + fmt(c.u2, 3) + ' m/s</b>（模型演化时间 t = ' + fmt(c.te, 3) + ' s）') +
        P.kv('动量守恒实时检验', 'm₁v₁+m₂v₂ = ' + fmt(c.pNow, 4) + ' kg·m/s；初动量 m₁v₀ = <b>' + fmt(c.p0, 4) + ' kg·m/s</b>（守恒 ✓）') +
        P.kv('时间常数 τ（随 B 增大而减小）', 'τ = R/[B²L²(1/m₁+1/m₂)] = <b>' + fmt(c.tau, 4) + ' s</b>（B 越大收敛越快）') +
        P.kv('动能与焦耳热（初态→最终共速）', fmt(c.Ek0, 2) + ' J → ' + fmt(c.Ekf, 2) + ' J，共产生电热 <b>Q = ' + fmt(c.loss, 2) + ' J</b>') +
        P.kv('固定模型常数说明', '导轨间距 L = 0.5 m、回路总电阻 R = 1 Ω、导轨光滑无摩擦（固定常数保证动力学可精确计算）');
    }
    setModel('phy-s205', { params: params, calc: calc, draw: draw, readouts: readouts,
      tick: function (v, dt) { var st = A.sim('phy-s205'); st.t = (st.t || 0) + (dt > 0 ? Math.min(0.05, dt) : 0.016); v._t = st.t; return true; },
      run: function () { return true; } });
  })();

  /* ---------- bio-j01 显微镜：视野直径有真实 mm 单位，细胞随放大变大变少 ---------- */
  (function () {
    var m = byId('bio-j01'); if (!m) return;
    /* step 交给通用阶段自动演示引擎（params 只保留真正驱动视野的 mag 滑块） */
    var params = [{ key: 'mag', label: '总放大倍数 (×)', min: 40, max: 400, step: 20, def: 100, unit: '×' }];
    var STEP_NAMES = ['取镜安放', '对光', '放片', '调焦', '观察'];
    function calc(v) {
      var mag = clamp(v.mag, 40, 400), step = Math.round(clamp(v.step == null ? 2 : v.step, 0, 4));
      /* 物理光学公式：视野直径 D(mm) = 目镜视场数 FN ÷ 物镜放大倍数；取典型 FN = 18 mm、目镜 10× */
      var objMag = mag / 10, D = 18 / objMag, cellRealMm = 0.2;
      var lineN = Math.max(1, Math.floor(D / cellRealMm + 1e-9));
      return { mag: mag, step: step, stepName: STEP_NAMES[step], objMag: objMag, D: D,
        cellRealMm: cellRealMm, lineN: lineN, field: D };
    }
    function draw(v) {
      var c = calc(v), s = '';
      s += HEAD('显微镜操作与成像视野（放大倍数 = 目镜倍数 × 物镜倍数）',
        '目镜 10× × 物镜 ' + fmt(c.objMag, 1) + '× = 总放大 ' + c.mag + '× → 视野直径 D = FN(18 mm) ÷ 物镜倍数 = ' + fmt(c.D, 2) + ' mm');
      /* 左：显微镜结构示意 */
      s += PATH('M 150 92 Q 220 88 224 168 Q 224 212 196 226', 'none', GRAY, 8);
      s += B(108, 80, 34, 76, '#eef2f8', BLUE, 1.6, 3) + T(125, 74, '目镜', BLUE, 9, 800, 'middle');
      s += B(114, 156 - c.step * 3, 24, 26, '#dbeaff', BLUE, 1.4, 2);
      s += L(126, 182 - c.step * 3, 126, 198 - c.step * 3, GRAY, 3);
      s += B(70, 198, 154, 10, '#e9dfc9', BROWN, 1.2, 2) + T(78, 218, '载物台（放玻片）', BROWN, 9, 700);
      s += AR(126, 232, 126, 206, ORANGE, 2) + T(136, 228, '反光镜', ORANGE, 9, 700);
      if (c.step >= 3) s += AR(126, 156, 126, 178, RED, 2.4);
      /* 右：圆形视野，精确画出 lineN 个细胞（细胞在视野内显示直径严格 = 0.2/D × 视野像素直径） */
      var cx = 392, cy = 148, R = 70, pxPerMm = (2 * R) / c.D;
      var bgLum = Math.round(250 - (c.mag - 40) / 360 * 26);
      var bg = 'rgb(' + (bgLum - 4) + ',' + (bgLum + 2) + ',' + bgLum + ')';
      s += C(cx, cy, R, bg, GRAY, 2) + T(cx, 68, '视野（' + c.mag + '×，直径 ' + fmt(c.D, 2) + ' mm）', BLUE, 10, 800, 'middle');
      var cellR = c.cellRealMm * pxPerMm / 2, pitch = 2 * cellR, totalW = (c.lineN - 1) * pitch;
      for (var k = 0; k < c.lineN; k++) {
        var xx = cx - totalW / 2 + k * pitch;
        s += '<g class="j01-cell">' + C(xx, cy, cellR, '#cdeecb', GREEN, 1) + C(xx, cy, Math.max(0.8, cellR * 0.3), '#5a8f52', 'none', 0) + '</g>';
      }
      /* 标尺条：0.5 mm（若 D 小则按视野比例画 0.1 mm 标尺） */
      var barMm = c.D >= 3.2 ? 1 : c.D >= 1.2 ? 0.5 : 0.1, barPx = barMm * pxPerMm;
      s += L(cx - R + 8, cy + R - 12, cx - R + 8 + barPx, cy + R - 12, NAVY, 2.4) +
        T(cx - R + 8 + barPx / 2, cy + R - 16, barMm + ' mm', NAVY, 8, 700, 'middle');
      s += T(cx, 232, '沿直径一排画 ' + c.lineN + ' 个细胞（单细胞直径设 0.2 mm）', RED, 9.2, 800, 'middle');
      /* 底部 NOTE：上移留出空间，y 由 stage 包装器处理 */
      s += NOTE(22, 248, 502, 78, [
        ['当前操作步骤', c.step + '（阶段自动演示：' + c.stepName + '）→ 高倍下视野变暗、细胞变大、视野内细胞数变少', ORANGE, 9.6],
        ['关键数据', '视野直径 D = 18 ÷ ' + fmt(c.objMag, 1) + ' = ' + fmt(c.D, 2) + ' mm；图中画出 ' + c.lineN + ' 个细胞（单个细胞直径 0.2 mm）', BLUE, 9.4]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return kvs([
        ['当前操作步骤', '<b>' + c.stepName + '</b>（阶段自动演示；对光、放片、调焦等步骤在显微镜结构上同步演示）'],
        ['放大倍数', '目镜 10× × 物镜 ' + fmt(c.objMag, 1) + '× = <b>' + c.mag + '×</b>'],
        ['视野直径（真实长度单位）', 'D = 视场数 FN ÷ 物镜倍数 = 18 mm ÷ ' + fmt(c.objMag, 1) + ' = <b>' + fmt(c.D, 3) + ' mm</b>（按目镜视场数 FN=18 mm 的典型值估算）'],
        ['视野内细胞个数（精确画图）', '设单细胞直径 0.2 mm（200 μm），沿直径一排容纳 ⌊D/0.2⌋ = <b>' + c.lineN + ' 个</b>，图中精确画出 ' + c.lineN + ' 个'],
        ['规律', '放大倍数越大 → 视野直径越小、细胞像越大、看到的细胞数越少、视野越暗'],
        ['易错', '下降镜筒须从侧面看物镜，防止物镜压碎玻片；显微镜成<b>倒立</b>的像（上下、左右均颠倒），物像偏哪玻片就往哪移']
      ]);
    }
    setModel('bio-j01', { params: params, calc: calc, draw: draw, readouts: readouts });
  })();

  /* ---------- bio-s104 稀释涂布平板计数：菌落精确计数 + CFU/g 单位 + 0 菌落画空皿 ---------- */
  (function () {
    var m = byId('bio-s104'); if (!m) return;
    var params = [{ key: 'd', label: '稀释倍数指数 n（稀释倍数 = 10ⁿ）', min: 3, max: 7, step: 1, def: 5 }];
    function calc(v) {
      var n = Math.round(clamp(v.d, 3, 7)), M = Math.pow(10, n), C = Math.round(3000 / Math.pow(10, n - 3));
      var ok = C >= 30 && C <= 300, est = Math.round(C / 0.1 * M);
      var mode = C === 0 ? '未形成可计菌落（模型计算值为 0，菌液过稀）' : ok ? '菌落数在 30～300 有效范围内，可用于活菌计数'
        : C < 30 ? '菌落数少于 30 个（统计偶然误差大，不宜作为有效计数板）' : '菌落过密（超过 300 个，常连成一片，不宜直接计数）';
      return { n: n, M: M, C: C, ok: ok, est: est, mode: mode, dotsDrawn: C <= 300 ? C : 0 };
    }
    function fmtInt(x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
    function draw(v) {
      var c = calc(v), s = '';
      s += HEAD('稀释涂布平板法活菌计数（10^' + c.n + ' 稀释液，涂布 0.1 mL）',
        '模型计算菌落数 C = ' + fmtInt(c.C) + ' 个（' + (c.ok ? '在 30～300 有效计数范围内' : '不在 30～300 有效计数范围内') + '）');
      /* 培养皿 */
      s += C(132, 148, 64, '#f7fafc', BLUE, 2.2) + C(132, 148, 56, '#f1f8ee', '#cde3c8', 1);
      if (c.C <= 300) {
        /* 黄金角螺旋均匀布点，精确画 C 个菌落 */
        for (var i = 0; i < c.C; i++) {
          var r = Math.sqrt((i + 0.5) / Math.max(1, c.C)) * 52, a = i * 2.39996323;
          var rr = c.C > 120 ? 1.4 : c.C > 30 ? 2.4 : 3.6;
          s += '<g class="colony-dot">' + C(132 + Math.cos(a) * r, 148 + Math.sin(a) * r, rr, c.ok ? GREEN : ORANGE, 'none', 0) + '</g>';
        }
        s += T(132, 224, '图中精确画出 ' + c.C + ' 个菌落点', c.ok ? GREEN : RED, 9, 800, 'middle');
      } else {
        /* C > 300：密集示意纹理，明确说明不逐个点画 */
        for (var j = 0; j < 180; j++) {
          var rr2 = Math.sqrt((j + 0.3) / 180) * 51, aa = j * 2.39996;
          s += C(132 + Math.cos(aa) * rr2, 148 + Math.sin(aa) * rr2, 1.6, '#84cc16', 'none', 0);
        }
        s += B(52, 210, 160, 18, '#fff', ORANGE, 0.8, 3) + T(132, 223, '菌落过密纹理示意（非逐个数点）', ORANGE, 8.2, 800, 'middle');
      }
      /* 右侧计算卡 */
      s += B(218, 68, 306, 158, '#ffffff', '#c9d6e8', 1.2, 8);
      s += T(232, 90, '计算过程（1 g 样品制成匀液后按公式换算）', NAVY, 9.6, 800);
      s += T(232, 114, '涂布体积 V = 0.1 mL　稀释倍数 M = 10^' + c.n + ' = ' + fmtInt(c.M), BLUE, 9.4, 700);
      s += T(232, 138, '平均菌落数 C = ' + fmtInt(c.C) + ' 个', ORANGE, 10.2, 800);
      s += T(232, 162, 'CFU/g = C ÷ 0.1 × 10^' + c.n, NAVY, 10.4, 800);
      s += T(232, 188, '= ' + fmtInt(c.est) + ' CFU/g', BLUE, 12.5, 800);
      s += T(232, 213, c.mode.slice(0, 22), c.ok ? GREEN : RED, 8.8, 800);
      s += NOTE(22, 238, 502, 88, [
        ['有效计数范围', '选择菌落数在 30～300 的平板计数；n=3 时 C=3000 过密，n=6 时 C=3 过少，n=7 时 C=0', BLUE, 9.5],
        ['单位与偏差', 'CFU/g ＝菌落形成单位/克样品；结果通常比实际活菌数偏低（多个活菌可能只长成一个菌落）', ORANGE, 9.4]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return kvs([
        ['稀释倍数', '10^' + c.n + ' = <b>' + fmtInt(c.M) + ' 倍</b>'],
        ['模型设定菌落数 C', '<b>' + c.C + ' 个</b>（精确模型计算值，不加「约」；' + (c.C <= 300 ? '培养皿中已精确画出 ' + c.C + ' 个菌落点' : '因菌落过密，皿内画密集纹理示意而不逐个数点') + '）'],
        ['是否有效计数板', '<b>' + (c.ok ? '是（30～300 范围内）' : '否（不在 30～300 范围内）') + '</b> —— ' + c.mode],
        ['估算活菌浓度', 'C ÷ V × M = ' + c.C + ' ÷ 0.1 mL × 10^' + c.n + ' = <b>' + fmtInt(c.est) + ' CFU/g</b>（菌落形成单位/克样品）'],
        ['计数公式含义', '每克样品活菌数 = 平均菌落数 C ÷ 涂布体积 V(mL) × 稀释倍数 M（按 1 g 样品制备匀液的常规换算）'],
        ['易错', '稀释涂布法统计结果常<b>偏小</b>（多个细胞连成一个菌落）；显微镜直接计数含死菌故结果<b>偏大</b>']
      ]);
    }
    setModel('bio-s104', { params: params, calc: calc, draw: draw, readouts: readouts });
  })();

  /* ---------- bio-s84 种群 J 形增长：N_t = N_0 λ^t 精确值、不削平曲线、区分年增长量与瞬时速率 ---------- */
  (function () {
    var m = byId('bio-s84'); if (!m) return;
    var N0 = 10, LAM = 1.5;
    var params = [{ key: 't', label: '时间 t（整年数，λ 为年倍数）', min: 0, max: 8, step: 1, def: 5, unit: ' 年' }];
    function calc(v) {
      var t = Math.round(clamp(v.t, 0, 8)), Nt = N0 * Math.pow(LAM, t);
      var nextNt = N0 * Math.pow(LAM, t + 1), dYear = nextNt - Nt, inst = Math.log(LAM) * Nt;
      return { t: t, lam: LAM, N0: N0, Nt: Nt, NtStr: String(Number(Nt.toFixed(7))),
        dYear: dYear, dYearStr: String(Number(dYear.toFixed(8))), inst: inst };
    }
    function draw(v) {
      var c = calc(v), s = '';
      s += HEAD('种群 J 形增长模型：Nₜ = N₀ · λᵗ（理想条件）',
        'N₀ = 10 个、λ = 1.5（每年变为上一年的 1.5 倍）、t = ' + c.t + ' 年 → Nₜ = 10×1.5^' + c.t + ' = ' + c.NtStr + ' 个');
      var x0 = 48, y0 = 236, gw = 462, gh = 170;
      function X(t) { return x0 + t / 8 * gw; }
      function Y(nv) { return y0 - clamp(nv, 0, 270) / 270 * gh; }
      /* 固定纵轴 0～270 个，t=8 时 N=256.29 不削平 */
      [0, 50, 100, 150, 200, 250].forEach(function (nv) {
        s += L(x0, Y(nv), x0 + gw, Y(nv), nv === 0 ? '#64748b' : '#e8eef6', nv === 0 ? 1.3 : 0.8) + T(x0 - 6, Y(nv) + 3, String(nv), GRAY, 8, 600, 'end');
      });
      for (var tt = 0; tt <= 8; tt++) s += T(X(tt), y0 + 13, String(tt), GRAY, 8, 600, 'middle');
      s += T(x0 + gw, y0 + 26, 't / 年', GRAY, 8.2, 600, 'end') + T(x0 - 34, y0 - gh + 6, 'N / 个', NAVY, 8.4, 700, 'middle');
      /* 连续曲线与整年散点 */
      var d = '';
      for (var i = 0; i <= 160; i++) { var t0 = i / 160 * 8; d += (i ? ' L ' : 'M ') + n(X(t0), 1) + ' ' + n(Y(N0 * Math.pow(LAM, t0)), 1); }
      s += PATH(d, 'none', RED, 2.6);
      for (var k = 0; k <= 8; k++) s += C(X(k), Y(N0 * Math.pow(LAM, k)), 3, '#fff', RED, 1.4);
      /* 当前 t 工作点 */
      s += L(X(c.t), Y(0), X(c.t), Y(c.Nt), ORANGE, 1.3, true) + L(x0, Y(c.Nt), X(c.t), Y(c.Nt), ORANGE, 1.1, true) +
        C(X(c.t), Y(c.Nt), 5.4, ORANGE, '#fff', 1.6);
      s += B(64, 62, 248, 46, '#fff7ed', ORANGE, 1.2, 6) +
        T(76, 80, 't = ' + c.t + ' 年：Nₜ = ' + c.NtStr + ' 个', ORANGE, 9.8, 800) +
        T(76, 99, '下一年增长量 ΔN = ' + c.dYearStr + ' 个/年', BLUE, 8.8, 700);
      s += NOTE(22, 264, 502, 62, [
        ['J 形增长条件与特点', '食物空间充裕、气候适宜、无天敌等理想条件下 λ 保持不变；λ>1 时种群数量按指数增长', BLUE, 9.2],
        ['两个「速率」别混淆', 'ΔN = N_{t+1} − Nₜ = (λ−1)Nₜ 是下一年增长量；若按连续函数求瞬时变化率 dN/dt = (ln λ)·Nₜ', ORANGE, 9.1]
      ]);
      return SVG(s);
    }
    function readouts(v) {
      var c = calc(v);
      return kvs([
        ['时间 t', '<b>' + c.t + ' 年</b>（参数单位明确为年，λ = 1.5 为年倍数）'],
        ['当年种群数量 Nₜ（精确模型值）', 'Nₜ = N₀λ^t = 10 × 1.5^' + c.t + ' = <b>' + c.NtStr + ' 个</b>（整数年份下为精确有限小数，无四舍五入误差；图中圆点位置与公式一致）'],
        ['下一年增长量 ΔN = N_{t+1} − Nₜ', '(λ − 1)·Nₜ = 0.5 × ' + c.NtStr + ' = <b>' + c.dYearStr + ' 个/年</b>（不是瞬时速率，也不随意取整）'],
        ['连续模型的瞬时变化率（拓展）', 'dN/dt = (ln λ)·Nₜ = ln(1.5)×' + c.NtStr + ' ≈ <b>' + fmt(c.inst, 4) + ' 个/年</b>（此处才是瞬时导数值）'],
        ['增长前提与易错', '理想条件下 λ 不变、Nₜ 越来越大，故年增长量越来越大；自然条件资源有限，J 形增长通常只能短期维持']
      ]);
    }
    setModel('bio-s84', { params: params, calc: calc, draw: draw, readouts: readouts });
  })();



  /* =====================================================================
     四、表述严谨性批量修正器（同一规则同时作用于 draw SVG / calc 字符串 / readouts HTML）
     原则：
       · 精确幂次、图内实际画出个数、模型算出的确定数值 → 去掉「约」，并写明精确计数/模型值；
       · 相对指数/相对强度 → 明确写「模型相对指数 / 相对单位」，不冒充有物理单位的实测值；
       · 有真实物理量单位的（mm、kJ/mol、m、CFU/g、ppm）→ 补单位或换算式，经验估算写「模型估算约」；
       · 教材公认的经验近似（大气吸收约、蒸腾失水约 99%、最适温度范围等）合理保留「约」。
     ===================================================================== */

  function F(fn) { return fn; }
  function rule(re, to) { return { re: re, to: to }; }

  var RIGOR = {
    'geo-j52': { rules: [
      rule(/估算商品率约 ([\d.]+)%/g, function (v, m, p1) { return '商品率模型估算 ' + p1 + '%（非统计实测值）'; }),
      rule(/粮食商品率约 ([\d.]+)%/g, function (v, m, p1) { return '商品率模型估算 ' + p1 + '%（非统计实测值）'; })
    ] },
    'geo-j53': { rules: [
      rule(/水土流失强度约 ([\d.]+)%/g, '水土流失相对强度模型值 $1%（相对指标）')
    ] },
    'geo-j55': { label: {}, rules: [
      rule(/高山冰雪融水相对量约 ([\d.]+)/g, '高山冰雪融水相对量模型值 $1（相对单位）'),
      rule(/>约 ([\d.]+)（相对量）</g, '>模型值 $1（相对单位）<')
    ] },
    'geo-s12': { label: { f: '水平挤压力（相对指数）' }, rules: [
      rule(/（弯曲振幅约 ([\d.]+)）/g, '（岩层弯曲幅度模型值 $1，相对单位）'),
      rule(/岩层振幅约 ([\d.]+)/g, '岩层弯曲幅度模型值 $1（相对单位）')
    ] },
    'geo-s14': { label: { p: '喷发强度（相对指数）' }, rules: [
      rule(/火山锥高度约 ([\d.]+)、熔岩流范围约 ([\d.]+)/g, '火山锥高度模型值 $1、熔岩流范围模型值 $2（均为相对单位）'),
      rule(/火山锥高约 ([\d.]+)（相对单位）/g, '火山锥高度模型值 $1（相对单位）')
    ] },
    'geo-s15': { label: { t: '侵蚀时间（相对模型时间）' }, rules: [
      rule(/谷深约 ([\d.]+)([、，])谷宽约 ([\d.]+)/g, function (v, m, p1, p2, p3) { return '谷深模型值 ' + p1 + p2 + '谷宽模型值 ' + p3 + '（相对单位）'; })
    ] },
    'geo-s16': { label: { t: '演化进度 (%)' }, rules: [
      rule(/溶洞宽约 ([\d.]+)/g, '溶洞宽度模型值 $1（相对单位）')
    ] },
    'geo-s18': { label: { q: '河流搬运量（相对值）' }, rules: [
      rule(/冲积扇半径约 ([\d.]+)/g, '冲积扇半径模型值 $1（相对单位）'),
      rule(/扇体半径约 ([\d.]+)/g, '冲积扇半径模型值 $1（相对单位）')
    ] },
    'geo-s19': { label: { sed: '泥沙输入量（相对值）' }, rules: [
      rule(/向海推进约 ([\d.]+)/g, '向海推进模型距离 $1（相对单位）')
    ] },
    'geo-s26': { rules: [
      rule(/气压带风带北移约 ([\d.]+)°/g, '气压带模型北移量 $1°'),
      rule(/北移 约 ([\d.]+)°/g, '模型北移量 $1°')
    ] },
    'geo-s33': { rules: [
      rule(/>约 ([\d.]+)（相对单位）</g, '>模型值 $1（相对单位）<')
    ] },
    'geo-s39': { label: { w: '东南信风强度（相对指数）' }, rules: [
      rule(/上升流强度 ([\d.]+)，渔业产量指数 ([\d.]+)/g, function (v, m, p1, p2) { return '上升流模型强度指数 ' + p1 + '、渔业产量模型指数 ' + p2; }),
      rule(/ → 上升流 ([\d.]+)，渔业产量指数 ([\d.]+)/g, function (v, m, p1, p2) { return ' → 上升流模型强度指数 ' + p1 + '、渔业产量模型指数 ' + p2; }),
      rule(/>上升流 ([\d.]+)</g, '>上升流指数 $1<')
    ] },
    'geo-s40': { rules: [
      rule(/温度 ([\d.]+)℃ · 盐度 ([\d.]+)‰ · 密度 ([\d.]+) kg\/m³/g, '模型估算：温度约 $1 ℃、盐度约 $2 ‰、密度约 $3 kg/m³'),
      rule(/表层温度约 ([\d.]+) ℃、盐度约 ([\d.]+)‰、密度约 ([\d.]+) kg\/m³/g, '模型估算：温度约 $1 ℃、盐度约 $2 ‰、密度约 $3 kg/m³'),
      rule(/橙=温度  蓝=盐度  绿=密度/g, '橙温·蓝盐·绿密（各自归一化趋势）')
    ] },
    'geo-s41': { rules: [
      rule(/>潮差 ([\d.]+)</g, '>潮差相对值 $1<'),
      rule(/潮差相对值约 ([\d.]+)/g, '潮差模型相对值 $1'),
      rule(/潮差约 ([\d.]+)/g, '潮差模型相对值 $1')
    ] },
    'geo-s46': { rules: [
      rule(/热量指数：([\d.]+)%/g, '热量模型相对指数：$1%（相对单位）'),
      rule(/热量指数 ([\d.]+)%/g, '热量模型相对指数 $1%（相对单位）')
    ] },
    'geo-s48': { rules: [
      rule(/估算带谱约 (\d+) 个，雪线约 ([\d.]+) m/g, function (v, m, p1, p2) { return '模型带谱 ' + p1 + ' 个自然带（图中精确画 ' + p1 + ' 层），雪线模型估算约 ' + p2 + ' m'; }),
      rule(/>约 (\d+) 个自然带</g, '>模型带谱 $1 个自然带（图中画 $1 层）<'),
      rule(/>约 ([\d.]+) m</g, '>雪线模型估算约 $1 m<')
    ] },
    'geo-s49': { label: { rain: '年降水量 (mm)' }, rules: [
      rule(/>雪线 ([\d.]+) m</g, '>雪线模型估算 $1 m<'),
      rule(/约 ([\d.]+) m（纬度 ([\d.]+)°、降水 ([\d.]+) mm）/g, function (v, m, p1, p2, p3) { return '模型估算约 ' + p1 + ' m（纬度 ' + p2 + '°、年降水量 ' + p3 + ' mm）'; })
    ] },
    'geo-s53': { rules: [
      rule(/约 ([\d.]+)（相对指数）；合理人口容量约 ([\d.]+)/g, '模型相对指数 $1；合理容量模型指数 $2'),
      rule(/约 ([\d.]+)（相对指数，由([^）]+)）/g, function (v, m, p1, p2) { return '模型相对指数 ' + p1 + '（由' + p2 + '决定，相对单位非人口实测数）'; }),
      rule(/约 ([\d.]+)（保证合理生活水平/g, '模型相对指数 $1（保证合理生活水平')
    ] },
    'geo-s66': { rules: [
      rule(/（约 (\d+) 个协作工厂）/g, '（图中精确画出 $1 个协作工厂）'),
      rule(/工业联系 → 工业集聚 → 工业地域；发育程度取决于产业链长度与协作复杂度/g,
        function (v) { var nn = Math.max(2, Math.min(7, Math.round(v.d / 12))); return '工业联系 → 工业集聚 → 工业地域；图示协作工厂 ' + nn + ' 个（图中精确画出）'; })
    ] },
    'geo-s67': { rules: [
      rule(/装机估算 ([\d.]+)（相对单位）/g, '装机容量模型指数 $1（相对单位，非万千瓦实测值）')
    ] },
    'geo-s71': { rules: [
      rule(/大气 CO₂ 浓度：([\d.]+) ppm（工业化前约 280 ppm）→ 估算增温 ([\d.]+) ℃/g, function (v, m, p1, p2) { return '模型 CO₂ 浓度 ' + p1 + ' ppm（工业化前约 280 ppm）→ 模型估算增温 ' + p2 + ' ℃'; }),
      rule(/大气 CO₂ 约 ([\d.]+) ppm，估算增温 ([\d.]+) ℃/g, function (v, m, p1, p2) { return '模型 CO₂ 浓度 ' + p1 + ' ppm（工业化前约 280 ppm）→ 模型估算增温 ' + p2 + ' ℃'; })
    ] },
    'geo-s74': { rules: [
      rule(/粮食总产指数/g, '总产相对指数'),
      rule(/总产指数 ([\d.]+)/g, '总产相对指数 $1'),
      rule(/总产相对指数 ([\d.]+)(（[^）]*）)?/g, '总产相对指数 $1（基准值 100＝保护率 100% 且单产不提升）')
    ] },
    'geo-s76': { rules: [
      rule(/区域发展差距指数约 ([\d.]+)/g, '区域差距模型指数 $1（相对单位，越小越协调）'),
      rule(/区域差距指数约 ([\d.]+)/g, '区域差距模型指数 $1（相对单位，越小越协调）')
    ] },
    'bio-j05': { rules: [
      rule(/(\d+)% → 形成约 (\d+) 类细胞/g, function (v, m, p1, p2) { return p1 + '% → 图示 ' + p2 + ' 类代表分化细胞（举例）'; }),
      rule(/约形成 (\d+) 类不同细胞/g, '图示 $1 类代表分化细胞（举例，非人体细胞种类上限）')
    ] },
    'bio-j07': { rules: [
      rule(/运动速度指数 ([\d.]+)/g, '运动速度模型指数 $1（相对单位）'),
      rule(/>运动速度 ([\d.]+)</g, '>运动速度模型指数 $1<')
    ] },
    'bio-j21': { rules: [
      rule(/水分上升速度指数 ([\d.]+)/g, '上升速度模型指数 $1（相对单位）'),
      rule(/上升速度 ([\d.]+)/g, '上升速度模型指数 $1（相对单位）')
    ] },
    'bio-j40': { rules: [
      rule(/>([\d.]+)（声波越强鼓膜振幅越大）</g, '>模型指数 $1（非分贝 dB；声波越强鼓膜振幅越大）<'),
      rule(/响度指数 ([\d.]+)/g, '响度模型相对指数 $1（非分贝 dB 值）')
    ] },
    'bio-j47': { rules: [
      rule(/组织液 ([\d.]+) → 淋巴回流 ([\d.]+)/g, function (v, m, p1, p2) { return '组织液相对量 ' + p1 + ' → 淋巴回流量相对值 ' + p2; }),
      rule(/（相对量）/g, '（模型相对流量单位，非 mL 实测值）')
    ] },
    'bio-j50': { rules: [
      rule(/摄氧效率约 ([\d.]+)%/g, '摄氧相对效率模型估算值 $1%（非实测百分比）')
    ] },
    'bio-j56': { rules: [
      rule(/已形成约 (\d+) 个孢子/g, '图中精确画出 $1 个孢子（模型简化计数）')
    ] },
    'bio-j57': { rules: [
      rule(/发酵效率约 ([\d.]+)%/g, '模型相对发酵活性 $1%（相对活性指标，非转化率）')
    ] },
    'bio-j66': { rules: [
      rule(/蛋白质相对量 ([\d.]+)/g, '蛋白质模型相对量 $1（相对单位）'),
      rule(/蛋白质 ([\d.]+) →/g, '蛋白质模型相对量 $1（相对单位）→')
    ] },
    'bio-s05': { rules: [
      rule(/运输速率约 ([\d.]+)%/g, '相对运输速率模型值 $1%（相对指标）'),
      rule(/速率约 ([\d.]+)%/g, '相对运输速率模型值 $1%（相对指标）')
    ] },
    'bio-s07': { rules: [
      rule(/活化能约 ([\d.]+)/g, '活化能模型值 $1 kJ/mol'),
      rule(/相对速率约 ([\d.]+)%/g, '模型相对反应速率 $1%（相对单位）'),
      rule(/>活化能 ([\d.]+)</g, '>Ea = $1 kJ/mol<')
    ] },
    'bio-s12': { rules: [
      rule(/O₂ 约 ([\d.]+)、ATP 约 ([\d.]+)/g, function (v, m, p1, p2) { return 'O₂ 模型相对生成量 ' + p1 + '、ATP 模型相对生成量 ' + p2 + '（相对单位）'; }),
      rule(/>O₂ ([\d.]+)</g, '>O₂指数 $1<')
    ] },
    'bio-s16': { rules: [
      rule(/（约 (\d+) 类细胞）/g, '（图示 $1 类代表分化细胞，举例非人体细胞种类上限）')
    ] },
    'bio-s23': { rules: [
      rule(/氨基酸（至少含一个氨基和一个羧基，且连在同一个碳原子上）/g, '组成人体蛋白质的氨基酸有 21 种；结构特点：至少含一个氨基和一个羧基，且有一个氨基和一个羧基连在同一个碳原子上')
    ] },
    'bio-s44': { rules: [
      rule(/代谢强度约 ([\d.]+)%；抗寒抗旱能力约 ([\d.]+)%/g, function (v, m, p1, p2) { return '代谢相对强度模型值 ' + p1 + '%、抗逆性模型相对值 ' + p2 + '%（相对指标）'; }),
      rule(/代谢强度约 ([\d.]+)%、抗逆性约 ([\d.]+)%/g, function (v, m, p1, p2) { return '代谢相对强度模型值 ' + p1 + '%、抗逆性模型相对值 ' + p2 + '%（相对指标）'; })
    ] },
    'bio-s48': { rules: [
      rule(/净光合 ([\d.]+)/g, '净光合相对速率模型值 $1'),
      rule(/约 ([\d.]+) \/ ([\d.]+)（相对值，示意）/g, '$1 / $2（模型曲线对应光强相对值，光强为相对单位）')
    ] },
    'bio-s70': { rules: [
      rule(/负反馈抑制 ([\d.]+)%/g, '负反馈模型相对抑制强度 $1%（相对指标）'),
      rule(/负反馈强度约 ([\d.]+)%/g, '负反馈模型相对抑制强度 $1%（相对指标）')
    ] },
    'bio-s93': { rules: [
      rule(/大气 CO₂ 相对浓度约 ([\d.]+)%/g, '大气 CO₂ 模型相对指数 $1（相对单位，非大气体积分数 %）'),
      rule(/大气 CO₂ 相对指数 ([\d.]+)%/g, '大气 CO₂ 模型相对指数 $1（相对单位，非大气体积分数 %）')
    ] },
    'bio-s99': { rules: [
      rule(/生态足迹约 ([\d.]+)，承载力 ([\d.]+)/g, function (v, m, p1, p2) { return '生态足迹模型指数 ' + p1 + '、生态承载力模型指数 ' + p2 + '（相对单位）'; }),
      rule(/足迹约 ([\d.]+)、承载力 ([\d.]+)/g, function (v, m, p1, p2) { return '生态足迹模型指数 ' + p1 + '、生态承载力模型指数 ' + p2 + '（相对单位）'; }),
      rule(/生态盈余约 ([\d.]+)/g, '生态盈余模型指数差 $1'),
      rule(/（差值 ([\d.]+)）/g, '（模型指数差值 $1）')
    ] }
  };

  function applyRigor(m, spec) {
    function fixStr(s, v) {
      var out = String(s);
      spec.rules.forEach(function (r) {
        out = out.replace(r.re, function (match) {
          var args = Array.prototype.slice.call(arguments, 1, arguments.length - 2);
          if (typeof r.to === 'function') return r.to.apply(null, [v, match].concat(args));
          /* 仅做 $1..$9 数字捕获组替换（replace 内部走函数回调，避免 $& 特殊展开） */
          return r.to.replace(/\$(\d)/g, function (_, d) { return args[Number(d) - 1] != null ? String(args[Number(d) - 1]) : ''; });
        });
      });
      return out;
    }
    if (typeof m.calc === 'function') {
      var oc = m.calc;
      m.calc = function (v) {
        var c = oc.call(this, v);
        if (c && typeof c === 'object') {
          for (var k in c) if (Object.prototype.hasOwnProperty.call(c, k) && typeof c[k] === 'string') c[k] = fixStr(c[k], v);
        }
        return c;
      };
    }
    if (typeof m.draw === 'function') {
      var od = m.draw;
      m.draw = function (v, cur) { var out = od.call(this, v, cur); return typeof out === 'string' ? fixStr(out, v) : out; };
    }
    if (typeof m.readouts === 'function') {
      var oro = m.readouts;
      m.readouts = function (v) { var out = oro.call(this, v); return typeof out === 'string' ? fixStr(out, v) : out; };
    }
    if (spec.label) {
      (m.params || []).forEach(function (p) { if (spec.label[p.key]) p.label = spec.label[p.key]; });
    }
    if (m.note && typeof m.note === 'string') m.note = fixStr(m.note, {});
    if (m.hint && typeof m.hint === 'string') m.hint = fixStr(m.hint, {});
  }

  /* =====================================================================
     五、通用参数转换与底部条带包装引擎
     ===================================================================== */

  /* 我们已在 bespoke 中显式管理 params 的模型：不再套用通用 choice/removed/toToggle/scale */
  var BESPOKE_PARAMS = {};
  ['geo-j19', 'geo-j33', 'geo-j10', 'bio-j16', 'geo-j29', 'geo-s23',
    'geo-j30', 'geo-s28', 'geo-s35', 'geo-s36', 'geo-s56', 'geo-s32',
    'bio-j19', 'bio-j20', 'bio-s04', 'bio-j18', 'bio-j33',
    'bio-j35', 'bio-j41', 'bio-j58', 'bio-s53', 'bio-s83', 'bio-s91', 'bio-s92',
    'bio-s97', 'bio-s114', 'bio-s20', 'm99-set-venn', 'm99-deriv-rules',
    'phy-s221', 'phy-s207', 'phy-s213', 'phy-s205', 'bio-s104', 'bio-s84', 'bio-j01'
  ].forEach(function (id) { BESPOKE_PARAMS[id] = 1; });

  /* 1) removed 滑块移除（保留内部 calc/draw 默认值的兜底注入） */
  (function () {
    Object.keys(CFG.removed || {}).forEach(function (id) {
      var m = byId(id); if (!m || BESPOKE_PARAMS[id]) return;
      var keys = CFG.removed[id] || [], defs = {};
      (m.params || []).forEach(function (p) { defs[p.key] = p.def != null ? p.def : (p.min != null ? p.min : 0); });
      m.params = (m.params || []).filter(function (p) { return keys.indexOf(p.key) < 0; });
      function fill(v) {
        if (!v) return v;
        keys.forEach(function (k) { if (v[k] == null || isNaN(Number(v[k]))) v[k] = defs[k]; });
        return v;
      }
      var oc = m.calc, od = m.draw, oro = m.readouts;
      if (oc) m.calc = function (v) { return oc.call(this, fill(v)); };
      if (od) m.draw = function (v, cur) { return od.call(this, fill(v), cur); };
      if (oro) m.readouts = function (v) { return oro.call(this, fill(v)); };
      /* 物理时间类移除滑块的原生 tick 若读 v.t，确保初始化已填 */
      if (m.tick) {
        var ot = m.tick;
        m.tick = function (v, dt) { fill(v); return ot.call(this, v, dt); };
      }
    });
  })();

  /* 2) 分类滑块 → 中文选项按钮（choice） */
  Object.keys(CFG.choice || {}).forEach(function (id) {
    if (BESPOKE_PARAMS[id]) return;
    var m = byId(id); if (!m || !m.params) return;
    var map = CFG.choice[id];
    m.params.forEach(function (p) {
      var cc = map[p.key];
      if (!cc) return;
      p.type = 'choice';
      p.label = cc.label || p.label;
      p.options = cc.options.map(function (o) { return { label: String(o.label), v: o.v }; });
      p.def = cc.def;
      delete p.min; delete p.max; delete p.step;
    });
  });

  /* 3) 0/1 条件开关 → toggle（numeric:true 保持 0/1 写入） */
  Object.keys(CFG.toToggle || {}).forEach(function (id) {
    if (BESPOKE_PARAMS[id]) return;
    var m = byId(id); if (!m || !m.params) return;
    var map = CFG.toToggle[id];
    m.params.forEach(function (p) {
      var tc = map[p.key]; if (!tc) return;
      var dv = (p.def != null ? Number(p.def) : 0) ? 1 : 0;
      p.type = 'toggle'; p.numeric = true; p.def = dv;
      p.onText = tc.onText || '开'; p.offText = tc.offText || '关';
      delete p.min; delete p.max; delete p.step;
    });
  });

  /* 4) 条件显隐 showIf：只编译简单 v.key===num / !==num 表达式，不用 eval */
  function compileShowIf(expr) {
    var mm = /^v\.(\w+)(===|!==)(-?[\d.]+)$/.exec(String(expr).trim());
    if (!mm) return null;
    var key = mm[1], op = mm[2], num = Number(mm[3]);
    return op === '===' ? function (v) { return Number(v[key]) === num; } : function (v) { return Number(v[key]) !== num; };
  }
  Object.keys(CFG.showIf || {}).forEach(function (compound) {
    var parts = compound.split('|'), id = parts[0], key = parts[1];
    var m = byId(id); if (!m || !m.params) return;
    var fn = compileShowIf(CFG.showIf[compound]);
    m.params.forEach(function (p) { if (p.key === key && fn) p.showIf = fn; });
  });

  /* 5) 全局 toggle 数值一致性：def 为 0/1 数字的非互斥开关一律 numeric:true，避免点击后布尔/数字混用 */
  (function () {
    var specialOnOff = {
      'phy-j36|place': ['月球（g=1.6）', '地球（g=9.8）'],
      'phy-j40|state': ['水（液态）', '冰（固态）'],
      'geo-j15|kind': ['张裂分离', '碰撞挤压'],
      'geo-j32|dir': ['城市 → 乡村', '乡村 → 城市'],
      'geo-s25|hemi': ['南半球', '北半球'],
      'geo-s29|area': ['南亚季风区', '东亚季风区'],
      'bio-j24|day': ['白天', '夜晚']
    };
    (A._models || []).forEach(function (m) {
      (m.params || []).forEach(function (p) {
        if (p.type !== 'toggle' || p.group) return;
        if (typeof p.def === 'number') { p.numeric = true; p.def = p.def ? 1 : 0; }
        var pair = specialOnOff[m.id + '|' + p.key];
        if (pair) { p.onText = pair[0]; p.offText = pair[1]; }
      });
    });
  })();

  /* 6) RIGOR 包装在底部条带包装之前执行（让缩放作用于替换后的完整 SVG） */
  Object.keys(RIGOR).forEach(function (id) {
    var m = byId(id); if (m) applyRigor(m, RIGOR[id]);
  });

  function estW(s, sz) {
    var w = 0, str = String(s);
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      w += c > 255 ? sz : (c >= 65 && c <= 90 ? sz * 0.66 : sz * 0.55);
    }
    return w;
  }
  function wrapSvgBody(out, stripContent, stripH) {
    if (!out || typeof out !== 'string' || out.indexOf('</svg>') < 0) return out;
    var mOpen = out.match(/^(\s*<svg\b[^>]*>)/);
    if (!mOpen) return out;
    var openTag = mOpen[1];
    var vbM = openTag.match(/viewBox="([^"]+)"/), vb = vbM ? vbM[1].split(/\s+/).map(Number) : [0, 0, 540, 330];
    var ox = isFinite(vb[0]) ? vb[0] : 0, oy = isFinite(vb[1]) ? vb[1] : 0;
    var vw = (isFinite(vb[2]) && vb[2] > 0) ? vb[2] : 540, vh = (isFinite(vb[3]) && vb[3] > 0) ? vb[3] : 330;
    var closeIdx = out.lastIndexOf('</svg>');
    var inner = out.slice(openTag.length, closeIdx);
    /* 统一外框 viewBox 为 540×330，内部按原模型自身坐标系做等比缩放并居中于底部条带上方，绝不拉伸变形 */
    var areaH = 330 - stripH - 3;
    var s = Math.min(540 / vw, areaH / vh), tx = (540 - vw * s) / 2 - ox * s, ty = (areaH - vh * s) / 2 - oy * s;
    var body = '<g transform="translate(' + n(tx, 2) + ',' + n(ty, 2) + ') scale(' + n(s, 4) + ')">' + inner + '</g>';
    var newOpen = openTag.replace(/\s+(width|height)="[^"]*"/g, '');
    if (/viewBox="[^"]*"/.test(newOpen)) newOpen = newOpen.replace(/viewBox="[^"]*"/, 'viewBox="0 0 540 330"');
    else newOpen = newOpen.replace(/<svg\b/, '<svg viewBox="0 0 540 330"');
    return newOpen + body + stripContent + '</svg>';
  }

  /* 7) 底部条带：量程标尺（scale）与开关状态牌（badge）合并为同一个包装器（绝不嵌套两次缩放） */
  (function () {
    var allIds = {};
    Object.keys(CFG.scale || {}).forEach(function (id) { allIds[id] = 1; });
    Object.keys(CFG.badge || {}).forEach(function (id) { allIds[id] = 1; });

    Object.keys(allIds).forEach(function (id) {
      var m = byId(id); if (!m || !m.draw || BESPOKE_PARAMS[id]) return;
      var scaleKeys = (CFG.scale && CFG.scale[id]) || [];
      var badgeKeys = (CFG.badge && CFG.badge[id]) || [];
      if (!scaleKeys.length && !badgeKeys.length) return;
      var origDraw = m.draw;

      function fmtS(val, step) {
        var d = (step != null && step > 0) ? (step < 0.05 ? 3 : step < 0.5 ? 2 : step < 1 ? 1 : 0) : 2;
        if (Math.abs(val) >= 1000) d = 0;
        var r = Number(Number(val).toFixed(d));
        return String(r);
      }

      m.draw = function (v, cur) {
        var out = origDraw.call(this, v, cur);
        var params = m.params || [];
        var sParams = [];
        scaleKeys.forEach(function (k) {
          for (var i = 0; i < params.length; i++) {
            var p = params[i];
            if (p.key !== k || (p.type && p.type !== 'range')) return;
            if (p.showIf) { try { if (!p.showIf(v)) return; } catch (e) {} }
            sParams.push(p); return;
          }
        });
        var bParams = [];
        badgeKeys.forEach(function (k) {
          for (var i = 0; i < params.length; i++) {
            if (params[i].key !== k) return;
            if (params[i].showIf) { try { if (!params[i].showIf(v)) return; } catch (e) {} }
            bParams.push(params[i]); return;
          }
        });
        if (!sParams.length && !bParams.length) return out;

        /* 排布：优先把开关状态牌放第一行（若有），标尺参数每行最多 3 个 */
        var rowsArr = [], curRow = [];
        if (bParams.length) {
          bParams.forEach(function (p) {
            curRow.push({ kind: 'badge', p: p });
            if (curRow.length === 3) { rowsArr.push(curRow); curRow = []; }
          });
        }
        sParams.forEach(function (p) {
          if (curRow.length >= 3) { rowsArr.push(curRow); curRow = []; }
          curRow.push({ kind: 'scale', p: p });
        });
        if (curRow.length) rowsArr.push(curRow);
        var rowCount = rowsArr.length, stripH = rowCount <= 1 ? 36 : rowCount === 2 ? 64 : 88;
        var yStart = 330 - stripH, st = '', rowH = (stripH - 4) / rowCount;

        st += B(4, yStart + 1, 532, stripH - 3, '#f8fafc', '#cbd5e1', 1, 5);
        rowsArr.forEach(function (row, ri) {
          var cw = 520 / row.length, ry = yStart + 2 + ri * rowH;
          row.forEach(function (cell, ci) {
            var p = cell.p, cx = 10 + ci * cw, u0 = cx + 4, u1 = cx + cw - 12, uWidth = Math.max(20, u1 - u0);
            var label = String(p.label || p.key).split('（')[0].split('(')[0];
            var val = Number(v[p.key]);
            if (!isFinite(val)) val = Number(p.def) || 0;
            if (cell.kind === 'badge') {
              var on = !!val, txt = label + '：' + (on ? (p.onText || '开 / 是') : (p.offText || '关 / 否'));
              var col = on ? BLUE : PURPLE;
              st += B(u0, ry + 3, uWidth, Math.min(24, rowH - 6), on ? '#eaf2ff' : '#f5f3ff', col, 1.4, 11);
              st += C(u0 + 12, ry + 3 + Math.min(24, rowH - 6) / 2, 4.5, col, '#fff', 1);
              st += T(u0 + 22, ry + 3 + Math.min(24, rowH - 6) / 2 + 3.2, txt, col, 9, 800);
            } else {
              var min = Number(p.min), max = Number(p.max), unit = p.unit || '';
              var valStr = fmtS(val, p.step) + unit, uMin = fmtS(min, p.step), uMax = fmtS(max, p.step);
              var wL = estW(label, 8.6), wV = estW(valStr, 8.6), room = cw - 22, shrink = (wL + wV > room) ? Math.max(0.68, room / (wL + wV)) : 1;
              st += T(u0, ry + 10, label, NAVY, 8.6 * shrink, 700);
              st += T(u1, ry + 10, valStr, BLUE, 8.6 * shrink, 800, 'end');
              var ty = ry + 16.5;
              st += L(u0, ty, u1, ty, '#cbd5e1', 2.4) ;
              var frac = max > min ? clamp((val - min) / (max - min), 0, 1) : 0, px = u0 + uWidth * frac;
              if (frac > 0.01) st += L(u0, ty, px, ty, BLUE, 3.2);
              var midX = (u0 + u1) / 2;
              st += L(midX, ty - 3.5, midX, ty + 3.5, GRAY, 1) + C(px, ty, 3.6, BLUE, '#fff', 1.1);
              var ny = Math.min(ry + rowH - 1, ty + 10);
              st += T(u0, ny, uMin, GRAY, 6.9, 600);
              if (cw >= 125) st += T(midX, ny, fmtS((min + max) / 2, p.step), GRAY, 6.9, 600, 'middle');
              st += T(u1, ny, uMax, GRAY, 6.9, 600, 'end');
            }
          });
        });
        return wrapSvgBody(out, st, stripH);
      };
    });
  })();

  /* 8) 阶段过程自动演示（取消阶段滑块，2.4s 自动推进 + 定格/恢复预设按钮 + 底部阶段时间条） */
  (function () {
    Object.keys(CFG.stage || {}).forEach(function (id) {
      var m = byId(id); if (!m) return;
      Object.keys(CFG.stage[id]).forEach(function (key) {
        var sc = CFG.stage[id][key];
        var min = Math.round(sc.min), max = Math.round(sc.max);
        var count = Math.max(1, max - min + 1), names = sc.names || [];
        m.params = (m.params || []).filter(function (p) { return p.key !== key; });
        var oldTick = m.tick, origDraw = m.draw, oc = m.calc, oro = m.readouts;

        function curStageVal(v) {
          var hold = v._holdStage != null && v._holdStage !== '' ? Number(v._holdStage) : null;
          if (hold != null && isFinite(hold)) return Math.round(clamp(hold, min, max));
          if (v[key] != null && isFinite(Number(v[key]))) return Math.round(clamp(Number(v[key]), min, max));
          return min;
        }

        /* calc/draw/readouts 兜底：保证移除滑块后 v[key] 始终有值（onParam 之前或独立调用 calc 时也安全） */
        function fillKey(v) {
          if (!v) return v;
          if (v[key] == null || !isFinite(Number(v[key]))) v[key] = min;
          if (v._holdStage != null && v._holdStage !== '' && isFinite(Number(v._holdStage))) {
            v[key] = Math.round(clamp(Number(v._holdStage), min, max));
          }
          return v;
        }
        if (oc) m.calc = function (v) { return oc.call(this, fillKey(v)); };
        if (oro) m.readouts = function (v) { return oro.call(this, fillKey(v)); };

        m.run = function () { return true; };
        m.tick = function (v, dt) {
          var d = dt > 0 ? Math.min(0.05, dt) : 0.016;
          var sim = A.sim(m.id);
          var beforeT = sim.t || 0;
          if (oldTick) { try { oldTick.call(this, v, d); } catch (e) {} }
          /* 保留原 tick 的 _t 推进；若原 tick 未推进 sim.t 则补推进一次供模型动画读取 */
          if (Math.abs((sim.t || 0) - beforeT) < 1e-9) sim.t = beforeT + d;
          v._t = sim.t;

          var hold = v._holdStage != null && v._holdStage !== '' ? Number(v._holdStage) : null;
          var prevVal = v[key];
          if (hold != null && isFinite(hold)) {
            v[key] = Math.round(clamp(hold, min, max));
            sim.stageClock = 0;
            sim.wasHold = true;
          } else {
            if (sim.wasHold) {
              /* 从定格恢复自动：从当前定格阶段继续向后播 */
              sim.autoStage = Math.round(clamp(Number(v[key] != null ? v[key] : min), min, max));
              sim.stageClock = 0;
              sim.wasHold = false;
            }
            if (sim.autoStage == null) sim.autoStage = Math.round(clamp(Number(v[key] != null ? v[key] : min), min, max));
            sim.stageClock = (sim.stageClock || 0) + d;
            var changed = false;
            while (sim.stageClock >= 2.4) {
              sim.stageClock -= 2.4;
              sim.autoStage = sim.autoStage >= max ? min : sim.autoStage + 1;
              changed = true;
            }
            v[key] = sim.autoStage;
            if (prevVal !== v[key]) changed = true;
            /* 始终重绘：既让阶段及时更新，也保留模型自身 _t 驱动的连续动画流畅度 */
            return true;
          }
          return true;
        };

        m.draw = function (v, cur) {
          fillKey(v);
          var out = origDraw ? origDraw.call(this, v, cur) : '';
          var val = curStageVal(v), idx = Math.round(clamp(val, min, max)) - min;
          var isHold = v._holdStage != null && v._holdStage !== '';
          var curName = names[idx] || ('第 ' + (idx + 1) + ' 阶段');
          var st = '';
          st += B(4, 291.5, 532, 35, '#f8fafc', '#cbd5e1', 1, 5);
          st += T(13, 301.5, '阶段 ' + (idx + 1) + '/' + count + '：' + curName, NAVY, 8.8, 800);
          st += T(527, 301.5, isHold ? '已定格 · 点下方「恢复自动播放」继续' : '自动演示中（约 2.4 秒一阶段）', isHold ? PURPLE : GREEN, 8.2, 700, 'end');
          var cellW = 512 / count;
          for (var i = 0; i < count; i++) {
            var bx = 14 + i * cellW, on = i === idx, nm = names[i] || ('第 ' + (i + 1) + ' 步');
            var disp = estW(nm, 8.2) <= cellW - 7 ? nm : ('第 ' + (i + 1) + ' 步');
            st += B(bx, 305.5, cellW - 3, 17.5, on ? '#2563eb' : '#e8eef6', on ? '#1d4ed8' : '#cbd5e1', 0.9, 3) +
              T(bx + (cellW - 3) / 2, 317.5, disp, on ? '#ffffff' : '#475569', 8.2, on ? 800 : 600, 'middle');
          }
          return wrapSvgBody(out, st, 35.5);
        };

        /* 保留原有预设并追加「定格某阶段 / 恢复自动」按钮 */
        var basePresets = (m.presets || []).slice();
        for (var val = min; val <= max; val++) {
          (function (vv) {
            var nm = names[vv - min] || ('阶段 ' + (vv - min + 1));
            var shortNm = nm.length > 9 ? nm.slice(0, 8) + '…' : nm;
            var obj = { _holdStage: vv }; obj[key] = vv;
            basePresets.push({ id: 'v274_hold_' + key + '_' + vv, label: '定格：' + shortNm, vals: obj });
          })(val);
        }
        basePresets.push({ id: 'v274_auto_' + key, label: '▶ 恢复自动播放', vals: { _holdStage: null } });
        m.presets = basePresets;
      });
    });
  })();

  /* 9) 全库 SVG <text> 文本安全转义：裸 < 与 & 转为实体（保留合法 <tspan> 子标签），
        保证 m.draw 直接输出即为合法 XML，且与主循环 safeSvg 双保险、不重复转义。 */
  A._models.forEach(function (m) {
    if (m.hint && typeof m.hint === 'string') m.hint = m.hint.replace(/<\/?b>/gi, '');
    if (!m.draw || m._v274SafeDraw) return;
    m._v274SafeDraw = true;
    var od = m.draw;
    m.draw = function (v, cur) {
      var out = od.call(this, v, cur);
      if (typeof out !== 'string' || out.indexOf('<text') < 0) return out;
      return out.replace(/<text\b([^>]*)>([\s\S]*?)<\/text>/g, function (_, attrs, body) {
        var safe = body
          .replace(/&(?!(?:lt|gt|amp|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;')
          .replace(/<(?![\/]?tspan\b)/g, '&lt;');
        return '<text' + attrs + '>' + safe + '</text>';
      });
    };
  });

})();

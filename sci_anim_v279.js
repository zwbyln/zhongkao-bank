/* ============================================================
 * SCI_ANIM v2.79 —— 竞赛思维拓展专区（数据构建期注入，构建器审计通过）
 * 数学 6 专题 + 物理 3 专题 × 3 递进关卡 = 54 题，每题完整思维路径
 * 守门解锁：摸底 L3 或 压轴正确率 ≥85%·≥8 题；每周思维题限量推送
 * ============================================================ */
/* ============================================================
 * SCI_ANIM v2.79 —— 竞赛思维拓展专区（守门解锁 · 递进关卡）
 * 守门：学科须满足「摸底 L3」或「压轴正确率 ≥85%（且 ≥8 题）」其一
 * 关卡：每专题 3 关递进（奠基→提升→挑战），答对 ≥1 题解锁下一关
 * 每周思维题：按日期种子固定 1 题推送；入口默认折叠
 * 每题附完整思维路径（观察→尝试→关键→规范）
 * ============================================================ */
(function () {
  'use strict';
  if (!window.SCI_ANIM) return;
  var A = window.SCI_ANIM;
  var C = {"topics":[{"id":"int","name":"整除与奇偶分析","icon":"🔢","desc":"余数分类 · 奇偶性 · 完全平方数性质"},{"id":"chouti","name":"抽屉原理","icon":"📦","desc":"造抽屉三大手法：剩余类 / 图形分割 / 染色"},{"id":"guidi","name":"归纳与递推","icon":"🔁","desc":"小 n 探索 → 找规律 → 归纳证明"},{"id":"jihe","name":"几何变换","icon":"📐","desc":"旋转集中线段 · 对称化折为直 · 平移造形"},{"id":"zhouqi","name":"数阵与周期","icon":"🌀","desc":"幂的尾数周期 · 循环节 · 数阵定位"},{"id":"luoji","name":"逻辑推理与反证","icon":"🧠","desc":"反证法三步 · 说谎者模型 · 存在性证明"}],"physTopics":[{"id":"pgs","name":"估算与理想化模型","icon":"⚖️","desc":"数量级直觉 · 质点/光滑等理想化条件"},{"id":"ptx","name":"图像与数据建模","icon":"📈","desc":"s-t / I-U / F-浮力图像的信息提取"},{"id":"pbl","name":"组合装置与比例分析","icon":"🔗","desc":"串并联比例 · 杠杆比例 · 刻度原理"}],"items":[{"id":"int-1","topic":"int","level":1,"subject":"math","stem":"任意三个连续整数的乘积，一定能被多少整除？","opts":["4","6","8","9"],"a":1,"why":"连续三数中必有一个偶数（含因子 2），必有一个 3 的倍数 → 乘积含因子 2×3=6。","path":["观察：连续整数相邻 → 每 3 个数里恰有一个 3 的倍数","尝试：举例 3×4×5=60、5×6×7=210，都是 6 的倍数","关键：奇偶性给因子 2，余数分类给因子 3，两者互质 → 乘积整除 6","规范：设三数为 n−1、n、n+1，分别论证含 2 与含 3 即可"]},{"id":"int-2","topic":"int","level":1,"subject":"math","stem":"对任意整数 x，x²+x+1 可能是完全平方数吗？","opts":["可能","不可能","仅 x=0 时可能","仅 x 为负时可能"],"a":1,"why":"x² < x²+x+1 < x²+2x+1=(x+1)²（x≥0 时严格成立），它夹在两个相邻平方数之间 → 不是平方数。","path":["观察：证「不是平方数」常用夹逼","尝试：比较它与 x²、(x+1)² 的大小","关键：x² < x²+x+1 < (x+1)²，落在两个相邻完全平方数之间的数不是平方数","规范：分 x≥0 与 x<0 两类写严格不等式（x<0 时对 −x 同理）"]},{"id":"int-3","topic":"int","level":2,"subject":"math","stem":"任取 8 个不同的自然数，为什么必有两个数的差是 7 的倍数？","opts":["按被 7 除的余数分成 7 类，8 个数必有两数同类","因为 8>7 且都是自然数","用 8−7=1 直接推出","无法保证"],"a":0,"why":"自然数按 mod 7 的余数分成 7 类（抽屉），8 个数放入 7 个抽屉必有两数同余 → 同余则差是 7 的倍数。","path":["观察：目标「差是 7 的倍数」⟺ 两数 mod 7 同余","尝试：造抽屉——余数 0~6 共 7 类","关键：8 个数 7 个抽屉 → 鸽巢原理直接命中","规范：写「按被 7 除的余数分类」并引用抽屉原理"]},{"id":"int-4","topic":"int","level":2,"subject":"math","stem":"1~100 这 100 个整数中，既不是 3 的倍数也不是 5 的倍数的数有多少个？","opts":["53","47","50","60"],"a":0,"why":"3 的倍数 33 个、5 的倍数 20 个、15 的倍数 6 个。容斥：3 或 5 的倍数 = 33+20−6=47 → 剩 100−47=53。","path":["观察：先数「是」再取补集","尝试：3、5 各自计数，重叠部分被算两次","关键：15 的倍数恰好重复，用容斥减掉","规范：100−(33+20−6)=53"]},{"id":"int-5","topic":"int","level":3,"subject":"math","stem":"证明：任意 5 个自然数中，必有 3 个数之和是 3 的倍数。正确的分类方案是？","opts":["按 mod 3 分三类，讨论每类个数分布","按奇偶分两类","按大小分五类","按是否质数分类"],"a":0,"why":"按 mod 3 分三类：①某类≥3 → 该类取 3 个，和≡3r≡0；②恰有两类非空且每类至多 2 个 → 有两类各 ≥2 或分布为 2/2/1 → 各取 1 个三类齐（和=0+1+2≡3≡0）或同类取 3 个；逐一验证三类情形都能凑出和≡0 mod 3。","path":["观察：和是 3 的倍数 ⟺ 三个余数之和 ≡0 (mod 3)","尝试：余数只有 0、1、2，先考虑「三数余数分布」","关键：枚举分布——(3,0,0) 同类取三；(2,2,1) 或 (2,1,2)/(1,2,2) 各取一个凑齐 0+1+2≡0","规范：完整分三类情形写证明（竞赛解答的标准结构）"]},{"id":"int-6","topic":"int","level":3,"subject":"math","stem":"100 个连续整数之和，可能等于 25 吗？","opts":["可能","不可能","仅当含负数时可能","无法判断"],"a":1,"why":"设从 a 到 a+99，和 = 100×(2a+99)/2 = 50(2a+99)。2a+99 是奇数 → 50×奇数 = 偶数。25 是奇数 → 不可能。","path":["观察：求和公式直接表示总和","尝试：S=100a+4950，看奇偶性","关键：100a 是偶、4950 是偶 → 和必为偶数，25 是奇数","规范：用求和公式 + 奇偶分析给出否定证明"]},{"id":"chouti-1","topic":"chouti","level":1,"subject":"math","stem":"13 个人中，至少有多少人属相相同？","opts":["1","2","3","4"],"a":1,"why":"属相 12 种（抽屉），13 人 → 13=12+1 → 必有两人同属相。","path":["观察：识别「苹果」=人（13），「抽屉」=属相（12）","尝试：直接套用 n+1 个物品放进 n 个抽屉","关键：13 = 12×1+1 → 至少一个抽屉 ≥2","规范：指出抽屉与物品各是什么再引用原理"]},{"id":"chouti-2","topic":"chouti","level":1,"subject":"math","stem":"一副去掉大小王的扑克（52 张，4 种花色），至少抽几张才能保证有 2 张同花色？","opts":["3","5","13","14"],"a":1,"why":"4 种花色=4 个抽屉，最不利情形每色各 1 张（4 张），再抽 1 张必同色 → 5 张。","path":["观察：「保证」= 考虑最不利情形","尝试：最坏时 4 张全不同花色","关键：n 个抽屉抽 n+1 个物品必有同抽屉","规范：用最不利原则叙述：4+1=5"]},{"id":"chouti-3","topic":"chouti","level":2,"subject":"math","stem":"一副 54 张的扑克（含大小王），至少摸出多少张才能保证有 4 张花色相同？","opts":["13","15","16","39"],"a":1,"why":"最不利：先拿 2 张王（不属花色），再每花色各 3 张（12 张），此时再任摸 1 张必凑成某花色第 4 张 → 2+12+1=15。","path":["观察：王不属于任何花色，是「游离物品」","尝试：构造最不利——王全拿 + 每花色只拿 3 张","关键：15 张之后任何一张都突破某花色的 3 张","规范：2+3×4+1=15"]},{"id":"chouti-4","topic":"chouti","level":2,"subject":"math","stem":"从 1~20 中任取 11 个数，为什么必有一个数是另一个数的倍数？","opts":["按「奇数核心 × 2 的幂」分组造 10 个抽屉","按 mod 11 分类","按质数合数分类","按大小排序即可"],"a":0,"why":"每个数写成 奇数×2^k：奇数核心只有 10 个（1,3,…,19）→ 10 个组，11 个数必有两数同组，同组中 2 的幂大的数是小的数的倍数。","path":["观察：倍数关系藏在 2 的幂次中","尝试：把每个数分解为「奇数部分 × 2 的幂」","关键：奇数部分只有 10 种 → 10 个抽屉装 11 个数","规范：写分组规则并论证同组即倍数关系"]},{"id":"chouti-5","topic":"chouti","level":3,"subject":"math","stem":"竞赛 20 题：答对得 3 分、不答得 1 分、答错得 −1 分，基础分 20 分。1978 人参赛，至少有多少人得分相同？","opts":["47","48","49","50"],"a":2,"why":"每人总分 = 20+3a+b−c 且 a+b+c=20 → 总分必为偶数（3a+b−c ≡ a+b+c ≡ 0 mod 2）。得分范围 0~80 的偶数共 41 种 → 41 个抽屉，1978÷41=48 余 10 → 至少 49 人同分。","path":["观察：先证明「分数全是偶数」——奇偶分析造抽屉","尝试：每个题得分是奇数（3/1/−1），20 个奇数加减 → 偶数","关键：0~80 间偶数共 41 个 → 41 个抽屉装 1978 人","规范：1978=41×48+10 → 至少 48+1=49 人同分"]},{"id":"chouti-6","topic":"chouti","level":3,"subject":"math","stem":"6 人集会：每两人要么认识要么不认识。为什么必有 3 人互相认识或 3 人互不认识？","opts":["对甲与 5 人的关系用抽屉分色，再对 3 人小组二次染色","按年龄排序","枚举所有可能（720 种）","无法证明"],"a":0,"why":"任取甲：甲对其余 5 人「认识/不认识」两种颜色，5 人分 2 类 → 至少 3 人同类（同认识或同不认识）。若这 3 人中有两人相识（当甲与他们都不认识时）或互不相识（当甲与他们相识时）——逐情形推得必存在 3 人组（拉姆塞 R(3,3)=6）。","path":["观察：把「认识」看成染红边、「不认识」染蓝边","尝试：固定一个人先看它的 5 条边","关键：5 条边染 2 色 → 3 条同色；对这 3 人之间的 3 条边逐一讨论","规范：完整二段讨论——同色边出现即得结论，否则构成同色三角形"]},{"id":"guidi-1","topic":"guidi","level":1,"subject":"math","stem":"1+2+3+…+100 = ？","opts":["5000","5050","5100","4950"],"a":1,"why":"首尾配对：1+100=101，共 50 对 → 50×101=5050。","path":["观察：等差数列求和","尝试：首尾配对或直接套公式 n(n+1)/2","关键：100×101/2=5050","规范：写公式来源（配对思想）"]},{"id":"guidi-2","topic":"guidi","level":1,"subject":"math","stem":"n 条直线最多把平面分成多少部分？5 条直线时是多少？","opts":["1+n(n+1)/2，16 部分","n²，25 部分","2n，10 部分","1+2n，11 部分"],"a":0,"why":"第 k 条直线最多新增 k 个交点 → 新增 k+1 部分 → f(n)=1+n(n+1)/2。f(5)=1+15=16。","path":["观察：找「新增」与 n 的关系","尝试：f(1)=2、f(2)=4、f(3)=7 → 差 2,3,4,…","关键：递推 f(n)=f(n−1)+n → 叠加得 1+n(n+1)/2","规范：先递推再求和（归纳的第一课）"]},{"id":"guidi-3","topic":"guidi","level":2,"subject":"math","stem":"楼梯共 10 阶，每次只能上 1 阶或 2 阶，共有多少种不同上法？","opts":["55","89","34","144"],"a":1,"why":"f(n)=f(n−1)+f(n−2)（斐波那契）：1,2,3,5,8,13,21,34,55,89 → f(10)=89。","path":["观察：最后一步来自第 9 阶或第 8 阶","尝试：写出递推 f(n)=f(n−1)+f(n−2)","关键：逐项递推到 f(10)","规范：列初始值 f(1)=1、f(2)=2 再递推"]},{"id":"guidi-4","topic":"guidi","level":2,"subject":"math","stem":"计算 1/(1×2)+1/(2×3)+…+1/(9×10) = ？","opts":["9/10","1","10/11","8/9"],"a":0,"why":"裂项：1/[k(k+1)]=1/k−1/(k+1)， telescoping → 1−1/10=9/10。","path":["观察：分母相邻乘积 → 裂项信号","尝试：1/[k(k+1)] = 1/k − 1/(k+1)","关键：中间项全部抵消，剩首尾","规范：写裂项恒等式与相消过程"]},{"id":"guidi-5","topic":"guidi","level":3,"subject":"math","stem":"1²=1，11²=121，111²=12321，1111²=1234321……按规律，111111111² = ？","opts":["12345678987654321","123456789987654321","987654321123456789","123456789876543210"],"a":0,"why":"n 个 1 的平方 = 123…n…321（先升到 n 再降回 1）。9 个 1 → 12345678987654321（可列竖式验证进位规律）。","path":["观察：小 n 找规律（1、11、111、1111）","尝试：写竖式看数位进位结构","关键：对称塔形结构，中心位是 n","规范：归纳结论并用 n=4 等检验后推广"]},{"id":"guidi-6","topic":"guidi","level":3,"subject":"math","stem":"凸十边形有多少条对角线？","opts":["35","45","28","40"],"a":0,"why":"n 边形对角线 = n(n−3)/2（每个顶点连 n−3 条，每条计两次）。n=10 → 10×7/2=35。","path":["观察：从三角形（0 条）、四边形（2 条）找规律","尝试：n(n−3)/2 推导——n−3 排除自身与两邻点","关键：除以 2 去重复","规范：直接代入公式 35"]},{"id":"jihe-1","topic":"jihe","level":1,"subject":"math","stem":"等边三角形边长为 2，内部一点 P 到三边的距离之和为多少？","opts":["√3","√3/2","2","3√3/2"],"a":0,"why":"连接 P 与三顶点，S△ = 三个小三角形面积之和 = ½·2·(d₁+d₂+d₃)。大三角形面积 = ½·2·√3=√3 → 距离和 = √3。","path":["观察：到三边距离 → 面积法","尝试：连顶点把大三角形切成三个小的","关键：面积和不变 → 距离和 = 大三角形的高","规范：写等面积方程 ½a(d₁+d₂+d₃)=S"]},{"id":"jihe-2","topic":"jihe","level":1,"subject":"math","stem":"∠AOB=30°，P 在角内且 OP=10。在 OA、OB 上各取一点 Q、R，使 △PQR 周长最小。最小周长是多少？","opts":["10","5√3","20","10√3"],"a":0,"why":"作 P 关于 OA 的对称点 P₁、关于 OB 的对称点 P₂ → 周长 = P₁Q+QR+RP₂ ≥ P₁P₂。∠P₁OP₂=2∠AOB=60°，OP₁=OP₂=10 → P₁P₂=10（等边）。","path":["观察：折线最短 → 对称化直","尝试：分别作两边的对称点","关键：∠P₁OP₂=2×30°=60° 且两半径相等 → 等边三角形","规范：对称点作法 + 两点间线段最短"]},{"id":"jihe-3","topic":"jihe","level":2,"subject":"math","stem":"边长为 1 的正方形绕顶点 A 逆时针旋转 60°，两正方形重叠部分的面积是多少？","opts":["√3/3","√3/4","1/2","√3/2"],"a":0,"why":"经典联赛题（1996 全国初中联赛）：旋转后重叠区域由正三角形与扇形拼接计算，重叠面积 = √3/3。","path":["观察：重叠区域边界 = 原对角线与新边","尝试：画出旋转 60° 后的图，找特殊三角形","关键：重叠区域可分解为等边三角形 + 剩余三角，用正弦面积公式计算","规范：分块求和，结果 √3/3（记入经典结论）"]},{"id":"jihe-4","topic":"jihe","level":2,"subject":"math","stem":"△ABC 中 ∠B=2∠C，AD⊥BC 于 D。若 AB=5，BD=3，求 CD 的长。","opts":["6","8","9","5"],"a":1,"why":"AD=4（勾股）。tan∠B=4/3，tan2C=4/3 → 2x/(1−x²)=4/3 → x=tan∠C=1/2 → CD=AD/x=8。验证 AB+BD=5+3=8=CD ✓（截长补短定理）。","path":["观察：∠B=2∠C + 垂直 → 经典「截长补短」结构","尝试：数值化——先由勾股得 AD=4","关键：二倍角正切解出 tan∠C=1/2 → CD=8","规范：代数验证与几何证明（截长）两条路都通"]},{"id":"jihe-5","topic":"jihe","level":3,"subject":"math","stem":"凸多边形的内角和为 1440°，它是几边形？","opts":["九边形","十边形","十一边形","十二边形"],"a":1,"why":"(n−2)×180°=1440° → n−2=8 → n=10。","path":["观察：内角和公式","尝试：(n−2)·180=1440","关键：解出 n=10","规范：直接代入"]},{"id":"jihe-6","topic":"jihe","level":3,"subject":"math","stem":"边长为 6 的等边三角形，其「费马点」（到三顶点连线夹角均为 120° 的点）到三顶点的距离之和是多少？","opts":["6","6√3","12","9"],"a":1,"why":"等边三角形的费马点即中心，到每顶点距离 = 6/√3=2√3 → 距离和 = 6√3。（一般结论：费马点距离和最小 = √3×边长 / √3×a？此处恰为 √3a=6√3。）","path":["观察：等边三角形的高 = 6√3/2=3√3，中心在高 2:1 处","尝试：中心到顶点 = 2/3×高 = 2√3","关键：三段相加 3×2√3=6√3","规范：对称性论证中心即费马点"]},{"id":"zhouqi-1","topic":"zhouqi","level":1,"subject":"math","stem":"2²⁰²⁵ 的个位数字是多少？","opts":["2","4","6","8"],"a":0,"why":"2 的幂个位周期 [2,4,8,6]，2025 mod 4=1 → 个位 = 2。","path":["观察：尾数只看个位 → 找周期","尝试：2,4,8,16,32… 个位 2,4,8,6 循环","关键：周期 4，余数定位","规范：2025=4×506+1 → 第 1 位 2"]},{"id":"zhouqi-2","topic":"zhouqi","level":1,"subject":"math","stem":"今天是星期六，从今天算起第 2027 天是星期几？","opts":["星期二","星期三","星期四","星期五"],"a":1,"why":"2027 mod 7 = 4（7×289=2023）→ 从周六起第 1 天是周日…第 4 天是星期三。","path":["观察：星期是 7 为周期的循环","尝试：2027=7×289+4","关键：余数 4 → 周六后第 4 天","规范：注意「第 1 天」是紧邻的周日（数天惯例按题意取余数定位）"]},{"id":"zhouqi-3","topic":"zhouqi","level":2,"subject":"math","stem":"1/7=0.142857…（循环节 142857）。小数点后第 100 位数字是多少？","opts":["2","4","8","5"],"a":2,"why":"循环节长 6，100 mod 6 = 4 → 循环节第 4 位 = 8。","path":["观察：循环节 142857 长度 6","尝试：100=6×16+4","关键：余数 4 对应循环节第 4 个数字","规范：逐位标号后定位"]},{"id":"zhouqi-4","topic":"zhouqi","level":2,"subject":"math","stem":"斐波那契数列 1,1,2,3,5,8,13,… 的第 2026 项是奇数还是偶数？","opts":["奇数","偶数","由前两项决定","无法确定"],"a":0,"why":"奇偶性按「奇,奇,偶」周期 3 循环。2026 mod 3 = 1（2026=3×675+1）→ 与第 1 项同为奇。","path":["观察：只关心奇偶 → 写出奇偶序列","尝试：奇,奇,偶,奇,奇,偶… 周期 3","关键：2026 mod 3 = 1","规范：定位到周期第 1 位 → 奇数"]},{"id":"zhouqi-5","topic":"zhouqi","level":3,"subject":"math","stem":"3¹⁰⁰ + 4¹⁰⁰ 的个位数字是多少？","opts":["3","5","7","9"],"a":2,"why":"3 的幂个位周期 [3,9,7,1]，100 mod 4=0 → 1；4 的幂个位 [4,6] 周期 2，100 偶 → 6。1+6=7。","path":["观察：分别求两个幂的尾数","尝试：3 周期 4（余 0 取末位 1），4 周期 2（偶取 6）","关键：尾数相加只看个位 1+6=7","规范：两周期独立，先分后合"]},{"id":"zhouqi-6","topic":"zhouqi","level":3,"subject":"math","stem":"数阵排法：第 1 行 1；第 2 行 2,3；第 3 行 4,5,6；…第 n 行有 n 个数。2019 在第几行第几个？","opts":["第 63 行第 3 个","第 64 行第 3 个","第 64 行第 2 个","第 63 行第 63 个"],"a":1,"why":"前 n 行共 n(n+1)/2 个数。63 行共 2016 个 → 2019 在第 64 行第 2019−2016=3 个。","path":["观察：每行个数递增 → 用三角数计累计","尝试：n(n+1)/2 ≥ 2019 的最小 n","关键：n=63 时 2016 < 2019 ≤ n=64 时 2080","规范：行 = 64，列 = 2019−2016=3"]},{"id":"luoji-1","topic":"luoji","level":1,"subject":"math","stem":"反证法证明「√2 是无理数」的第一步矛盾推导推出的是？","opts":["p 是偶数（p²=2q² → 2|p）","q 是奇数","p+q 是偶数","p−q 是奇数"],"a":0,"why":"设 √2=p/q（最简分数）→ p²=2q² → p² 是偶 → p 是偶；设 p=2k → 4k²=2q² → q²=2k² → q 也是偶 → 与「最简」矛盾。","path":["观察：反证三步——假设、推理、矛盾","尝试：从 p²=2q² 的奇偶性下手","关键：p 偶 → q 也偶 → 约分矛盾","规范：矛盾指向「既约分数」假设"]},{"id":"luoji-2","topic":"luoji","level":1,"subject":"math","stem":"甲对乙说「乙在说谎」，乙对丙说「丙在说谎」，丙对甲说「甲和乙都在说谎」。谁说的是真话？","opts":["甲","乙","丙","三人全说谎"],"a":1,"why":"设甲真 → 乙谎 → 「丙说谎」为假 → 丙真 → 「甲乙都说谎」应真 → 甲谎，矛盾。设甲谎 → 乙真 → 丙谎 → 「甲乙都说谎」为假 ✓（甲谎、乙真，恰不都谎）→ 乙说真话。","path":["观察：谎话链 → 设一人真假逐层推","尝试：两种情形各自推到底","关键：情形一矛盾、情形二自洽","规范：唯一自洽情形 → 乙真"]},{"id":"luoji-3","topic":"luoji","level":2,"subject":"math","stem":"正方形内（含边界）任意放入 5 个点，必有两点距离不超过什么？（正方形边长 1）","opts":["√2/2","√2","1/3","1"],"a":0,"why":"连四边中点分成 4 个小正方形（边 ½），5 点入 4 格 → 两点同格 → 距离 ≤ 小格对角线 = √2/2。","path":["观察：分割图形造抽屉","尝试：田字格 4 个抽屉装 5 个点","关键：同格两点 ≤ 小格对角线 √2/2","规范：写分割方案 + 抽屉原理 + 距离上界"]},{"id":"luoji-4","topic":"luoji","level":2,"subject":"math","stem":"用反证法证明「没有最大的自然数」，关键一步是？","opts":["假设最大数为 N，构造 N+1 比它更大","用归纳法","枚举所有自然数","无法证明"],"a":0,"why":"假设存在最大自然数 N → N+1 也是自然数且 N+1>N → 矛盾。反证法的「构造反例」范式。","path":["观察：「没有最大」是全称否定 → 适合反证","尝试：假设存在最大数 N","关键：N+1 直接推翻假设","规范：三段式书写假设-推导-矛盾"]},{"id":"luoji-5","topic":"luoji","level":3,"subject":"math","stem":"甲乙丙进行循环赛（每两人赛一局，无平局）。已知甲胜 2 局。丙的战绩是？","opts":["2 胜 0 负","1 胜 1 负","0 胜 2 负","无法确定"],"a":2,"why":"共 3 局 → 总胜数=总负数=3。甲 2 胜 0 负；乙丙合计 1 胜 2 负。乙若 1 胜 1 负 → 丙 0 胜 2 负 ✓（且乙胜丙）。","path":["观察：局数与胜负守恒（总胜=总负）","尝试：先排甲（2 胜 0 负）","关键：乙丙之间恰 1 局，乙须胜丙才能凑总胜 3","规范：逐一验证三对局"]},{"id":"luoji-6","topic":"luoji","level":3,"subject":"math","stem":"证明「任意 10 个小于 100 的不同正整数中，必存在两个数，它们的差不超过 11」——以下方案正确的是？","opts":["排序后用相邻差：若相邻差都 ≥12，总和 ≥ 9×12=108>99，矛盾","按 mod 10 分类","按奇偶分类","无法证明"],"a":0,"why":"排序 a₁<…<a₁₀ ≤99。若相邻差全 ≥12 → a₁₀ ≥ a₁+9×12 ≥ 1+108=109 >99 矛盾 → 存在相邻差 ≤11。极端原理 + 反证（竞赛大纲条目）。","path":["观察：「差不超过」→ 先排序看相邻差","尝试：反设所有相邻差 ≥12","关键：叠加极端值与上界冲突","规范：反证 + 极端原理的组合范式"]},{"id":"pgs-1","topic":"pgs","level":1,"subject":"physics","stem":"估算一名普通中学生站立时对地面的压力大约是多少？","opts":["50 N","500 N","5000 N","50 000 N"],"a":1,"why":"质量约 50kg → G=mg≈50×10=500N，站立时压力=重力。","path":["观察：先估质量（数量级）","尝试：50kg 上下浮动都在 300~800N 区间","关键：压力=重力（水平地面）","规范：写出估算链条 m→G→F"]},{"id":"pgs-2","topic":"pgs","level":1,"subject":"physics","stem":"一间长 10m、宽 8m、高 4m 的教室，空气质量大约是多少？","opts":["4 kg","40 kg","400 kg","4000 kg"],"a":2,"why":"体积 320m³ × ρ空气≈1.29kg/m³ ≈ 413kg → 约 400kg。","path":["观察：先算体积","尝试：V=10×8×4=320m³","关键：空气密度 1.29kg/m³（常考常识值）","规范：320×1.29≈4.1×10²kg"]},{"id":"pgs-3","topic":"pgs","level":2,"subject":"physics","stem":"大气压强约 1.0×10⁵ Pa，它作用在 1m² 桌面上的压力约是多少？相当于多少 kg 物体的重力？","opts":["10³ N，约 100kg","10⁴ N，约 1000kg","10⁵ N，约 10 吨","10⁶ N，约 100 吨"],"a":2,"why":"F=pS=1.0×10⁵×1=10⁵N → m=F/g=10⁴kg=10 吨。","path":["观察：F=pS 直接计算","尝试：10⁵ Pa × 1 m²","关键：10⁵N ÷ 10 N/kg = 10⁴ kg","规范：体会大气压之巨大——为何人体不被压垮（内外平衡）"]},{"id":"pgs-4","topic":"pgs","level":2,"subject":"physics","stem":"研究篮球在空中的飞行轨迹时，可以把它看作质点的依据是什么？","opts":["篮球是球体","篮球的形状大小对研究轨迹的影响可忽略","篮球足够硬","任何时候都可以"],"a":1,"why":"质点是理想化模型：当物体的大小形状对所研究问题影响可忽略时才能视为质点。研究飞行轨迹（跨度远大于球直径）✓；研究其旋转则不行。","path":["观察：理想化模型有「适用条件」","尝试：比较问题尺度与物体尺度","关键：尺度悬殊 → 形状可忽略","规范：反例——研究旋转/形变时不能视为质点"]},{"id":"pgs-5","topic":"pgs","level":3,"subject":"physics","stem":"60kg 的人用 15s 匀速爬上 15m 高的楼梯，估算其输出功率（g=10N/kg）。","opts":["300 W","600 W","1200 W","60 W"],"a":1,"why":"W=Gh=600×15=9000J → P=W/t=9000/15=600W。","path":["观察：爬楼功率 = 克服重力做功的功率","尝试：W=mgh","关键：P=W/t → 9000/15","规范：600W 与常识相符（人短时功率可达数百瓦）"]},{"id":"pgs-6","topic":"pgs","level":3,"subject":"physics","stem":"雨滴接近地面时近似匀速下落。从理想化模型角度，此刻它受力满足什么关系？","opts":["重力大于空气阻力","重力等于空气阻力（二力平衡）","空气阻力为零","重力消失"],"a":1,"why":"匀速直线运动 → 合力为零 → 重力=空气阻力。「终端速度」是忽略浮力、保留阻力的理想化处理。","path":["观察：运动状态反推受力（牛顿定律）","尝试：匀速 → 平衡","关键：G=f阻力（浮力远小于重力可忽略）","规范：说明每个可忽略项的理由"]},{"id":"ptx-1","topic":"ptx","level":1,"subject":"physics","stem":"s-t 图像（s 轴纵、t 轴横）中，图线的斜率表示什么物理量？","opts":["加速度","速度","路程","时间"],"a":1,"why":"v=s/t，倾斜直线斜率 = 速度；水平线 = 静止。","path":["观察：横纵轴物理量决定斜率意义","尝试：Δs/Δt","关键：斜率→速度","规范：读图先看轴标签"]},{"id":"ptx-2","topic":"ptx","level":1,"subject":"physics","stem":"I-U 图像中某元件的图线是过原点的直线，斜率为 k（I 纵 U 横）。该元件的电阻是多少？","opts":["k","1/k","k²","无法确定"],"a":1,"why":"I=kU → R=U/I=1/k。过原点直线 = 线性元件（定值电阻）。","path":["观察：过原点直线 → 欧姆定律成立","尝试：I=U/R 对比 I=kU","关键：R=1/k（注意轴顺序）","规范：弯曲图线 = 非线性元件（如小灯）"]},{"id":"ptx-3","topic":"ptx","level":2,"subject":"physics","stem":"弹簧测力计挂物体缓缓入水的 F-深度图像中，图线由「斜线段」变「水平段」的拐点对应什么时刻？","opts":["物体刚接触水面","物体刚好完全浸没","物体触到杯底","浮力为零"],"a":1,"why":"浸没前排开体积随深度增大 → 示数线性减小；浸没后 V排 不变 → 水平。拐点 = 刚好浸没（深度 = 物体高度）。","path":["观察：斜率变化点 = 过程切换点","尝试：V排 是否继续变化","关键：浸没瞬间 V排 达最大并恒定","规范：拐点深度即物体高度（可反求密度）"]},{"id":"ptx-4","topic":"ptx","level":2,"subject":"physics","stem":"同种物质的一系列 m-V 数据点在 m-V 图（m 纵 V 横）中连成过原点直线，其斜率表示？","opts":["密度","质量","体积的倒数","密度的倒数"],"a":0,"why":"m=ρV → 斜率 = ρ。不同物质斜率不同，斜率大 → 密度大。","path":["观察：m=ρV 是正比例函数","尝试：斜率 k=Δm/ΔV","关键：k=ρ","规范：图像法测密度的数据处理依据"]},{"id":"ptx-5","topic":"ptx","level":3,"subject":"physics","stem":"甲、乙两物体的 s-t 图线相交于一点 T。交点表示什么？","opts":["甲乙速度相等","在 T 时刻甲乙相遇","甲乙路程相同但时间不同","甲乙加速度相同"],"a":1,"why":"同一时刻、同一位置 → 相遇。若两条都是过原点直线，交点也可解读为「速度不同但位置相同」。","path":["观察：交点的两个坐标都相等","尝试：t 相同 + s 相同","关键：同时同地 = 相遇","规范：区分「斜率相等」（速度相同）与「交点」（相遇）"]},{"id":"ptx-6","topic":"ptx","level":3,"subject":"physics","stem":"s-t 图像是一条曲线（非直线）。某时刻的瞬时速度应如何求？","opts":["用总路程除以总时间","作该点切线，切线斜率即瞬时速度","无法求","等于曲线起点斜率"],"a":1,"why":"瞬时速度 = 该点切线斜率；平均速度 = 割线（起点终点连线）斜率。两者只有在匀速时才相等。","path":["观察：曲线 → 变速运动","尝试：区分平均与瞬时","关键：切线（瞬时）vs 割线（平均）","规范：数学斜率与物理速度的精确对应"]},{"id":"pbl-1","topic":"pbl","level":1,"subject":"physics","stem":"串联电路中 R₁:R₂=2:3，则它们两端电压之比 U₁:U₂ 是多少？","opts":["2:3","3:2","1:1","4:9"],"a":0,"why":"串联电流相等 → U=IR → 电压比 = 电阻比 = 2:3。","path":["观察：串联 → 电流相同","尝试：U=IR","关键：分压与电阻成正比","规范：写「因 I 相同」再写比例"]},{"id":"pbl-2","topic":"pbl","level":1,"subject":"physics","stem":"并联电路中 R₁:R₂=2:3，则通过它们的电流之比 I₁:I₂ 是多少？","opts":["2:3","3:2","1:1","4:9"],"a":1,"why":"并联电压相等 → I=U/R → 电流比 = 电阻反比 = 3:2。","path":["观察：并联 → 电压相同","尝试：I=U/R","关键：分流与电阻成反比","规范：写「因 U 相同」再写比例"]},{"id":"pbl-3","topic":"pbl","level":2,"subject":"physics","stem":"滑轮组由 3 段绳承担物重，不计绳重与摩擦。物重 240N、动滑轮重 60N 时，拉力 F 与机械效率分别是？","opts":["100N、80%","120N、66.7%","100N、83.3%","90N、88.9%"],"a":0,"why":"F=(G+G动)/3=300/3=100N。η=G·h/(F·3h)=240/300=80%。","path":["观察：n=3 → 绳端移动 3h","尝试：F=(G+G动)/n","关键：η=有用功/总功=G/(G+G动)","规范：两问分开列式"]},{"id":"pbl-4","topic":"pbl","level":2,"subject":"physics","stem":"杠杆 AOB 水平平衡：支点 O，左侧 A 挂 20N 重物，OA=3 格；右侧 B 施竖直向下力，OB=1 格。力 F 是多少？","opts":["20 N","60 N","6.7 N","30 N"],"a":1,"why":"F×OB=G×OA → F×1=20×3 → F=60N。","path":["观察：标出力臂（格数即长度比）","尝试：杠杆平衡条件","关键：F=G×OA/OB","规范：力臂画图标注再计算"]},{"id":"pbl-5","topic":"pbl","level":3,"subject":"physics","stem":"密度计（漂浮的均匀细棒）从水改放到密度更大的液体中，浸入深度变小。它的刻度为什么「上密下疏、不均匀」？","opts":["因为刻度与浸入深度成反比（1/ρ 关系）","因为棒不均匀","因为液体密度恒定","刻度是均匀的"],"a":0,"why":"漂浮时 ρ液·h=常数（G 不变）→ h=c/ρ 是反比例函数 → 密度大处 h 变化小 → 刻度不均匀，且大密度值刻度靠下（浸入浅）。","path":["观察：F浮=G → ρ液 S h = 常数","尝试：h 与 ρ 是反比例关系","关键：反比例 → 线性刻度失效","规范：用反比例函数图像解释刻度分布"]},{"id":"pbl-6","topic":"pbl","level":3,"subject":"physics","stem":"R₁=6Ω、R₂=3Ω。它们串联总电阻与并联总电阻之比是多少？","opts":["9:2","2:9","3:1","1:1"],"a":0,"why":"串联 R串=6+3=9Ω；并联 R并=6×3/(6+3)=2Ω → 比 9:2。","path":["观察：分别算两种总电阻","尝试：串联相加、并联积除和","关键：9 与 2","规范：并联公式 R=R₁R₂/(R₁+R₂)"]}]};

  var CSS = ''
    + '.ct-wrap{display:flex;flex-direction:column;gap:10px}'
    + '.ct-gate{background:#fff8ec;border:1px solid #f0d9a0;border-radius:12px;padding:12px 14px;font-size:13px;color:#8a6d00;line-height:1.7}'
    + '.ct-gate b{color:#b0451f}'
    + '.ct-bar{height:8px;background:#eef2f8;border-radius:99px;overflow:hidden;margin-top:6px}'
    + '.ct-bar i{display:block;height:100%;background:linear-gradient(90deg,#f2b544,#e8901a);border-radius:99px}'
    + '.ct-topic{border:1.5px solid #d8e0ee;background:#f8fafd;border-radius:12px;padding:12px 14px;cursor:pointer;line-height:1.6}'
    + '.ct-topic:hover{border-color:#7c5cd6;background:#f5f1ff}'
    + '.ct-topic h4{margin:0;font-size:15px;color:#3b2f70}'
    + '.ct-topic p{margin:2px 0 0;font-size:12.5px;color:#7a869c}'
    + '.ct-lock{opacity:.55;filter:grayscale(.4)}'
    + '.ct-lv{display:flex;gap:6px;margin-top:8px}'
    + '.ct-lv span{font-size:11px;border-radius:99px;padding:2px 9px;font-weight:700;background:#e8e2f8;color:#5a3ea6}'
    + '.ct-lv span.done{background:#d9f2e1;color:#186a34}'
    + '.ct-week{background:linear-gradient(135deg,#f3ecff,#e8f4ff);border:1px solid #cdbcf0;border-radius:12px;padding:13px 15px;cursor:pointer}'
    + '.ct-week h4{margin:0 0 4px;font-size:14.5px;color:#4a3573}'
    + '.ct-week p{margin:0;font-size:12.5px;color:#6b5a94}'
    + '.ct-tr{border:1.5px solid #d8e0ee;border-radius:12px;padding:12px 14px;background:#f8fafd;margin-bottom:10px}'
    + '.ct-tr h4{margin:0 0 6px;font-size:14.5px;color:#1f2a3d}'
    + '.ct-tr ul{margin:0;padding-left:18px;font-size:13px;color:#33415e;line-height:1.8}'
    + '.ct-path{background:#f4f7fc;border:1px dashed #c9d4e6;border-radius:10px;padding:10px 12px;font-size:13px;color:#33415e;line-height:1.8;margin-top:10px}'
    + '.ct-path b{color:#5a3ea6}'
    + '.ct-fold{font-size:12.5px;color:#7a869c;margin-top:6px}';
  var styleEl = null;
  function ensureStyle() {
    if (styleEl) return;
    styleEl = document.createElement('style');
    styleEl.textContent = CSS;
    document.head.appendChild(styleEl);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  /* ---------- 守门判定 ---------- */
  function gate(subject) {
    var lv = (lsGet('V277_LEVEL') || {})[subject];
    if (lv === 3) return { pass: true, how: '摸底评估 L3' };
    var ax = lsGet('V278_AX') || {};
    if (ax.solved >= 8 && ax.right / ax.solved >= 0.85) return { pass: true, how: '压轴正确率 ' + Math.round(ax.right / ax.solved * 100) + '%' };
    return { pass: false, lv: lv || 0, rate: ax.solved ? Math.round(ax.right / ax.solved * 100) : null, solved: ax.solved || 0 };
  }
  /* 学科过滤：数学题只受数学守门，物理题只受物理守门 */
  function subjectOf(topicId) {
    for (var i = 0; i < C.topics.length; i++) if (C.topics[i].id === topicId) return 'math';
    for (var j = 0; j < C.physTopics.length; j++) if (C.physTopics[j].id === topicId) return 'physics';
    return 'math';
  }
  function allTopics() { return C.topics.concat(C.physTopics); }

  /* ---------- 进度 ---------- */
  function prog() { return lsGet('V279_CT') || {}; }
  function lvDone(topicId, lv) { var p = prog()[topicId] || {}; return p['L' + lv] >= 1; }
  function lvUnlocked(topicId, lv) {
    if (lv === 1) return true;
    return lvDone(topicId, lv - 1);
  }
  function setLv(topicId, lv, right) {
    var p = prog(); p[topicId] = p[topicId] || {};
    if ((p[topicId]['L' + lv] || 0) < right) p[topicId]['L' + lv] = right;
    lsSet('V279_CT', p);
  }

  /* ---------- 每周思维题 ---------- */
  function weekPick() {
    var d = new Date();
    var seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var x = seed % C.items.length;
    var q = C.items[x];
    var day = d.getDay();
    var monday = (d.getDate() - ((day === 0 ? 7 : day) - 1));
    return { q: q, weekLabel: '本周思维题（' + d.getFullYear() + ' 年第 ' + Math.ceil((d.getDate() - monday + 1) / 7) + ' 周）' };
  }

  /* ---------- 浮层 ---------- */
  var X = null;
  function root(html) {
    var old = document.getElementById('ct-root');
    if (old) old.remove();
    ensureStyle();
    var r = document.createElement('div');
    r.id = 'ct-root';
    r.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.5);z-index:950;display:flex;align-items:flex-end;justify-content:center';
    r.innerHTML = '<div style="background:#fff;border-radius:18px 18px 0 0;max-width:560px;width:100%;max-height:86vh;overflow:auto;padding:18px 16px 24px">' + html + '</div>';
    r.addEventListener('click', function (e) { if (e.target === r) { r.remove(); X = null; } });
    document.body.appendChild(r);
    return r;
  }

  function renderPath(q) {
    var names = ['👀 观察', '🔧 尝试', '💡 关键突破', '✍ 规范表述'];
    var h = '<div class="ct-path"><b>🧭 思维路径</b>';
    for (var i = 0; i < q.path.length; i++) h += '<div>' + names[i] + '：' + esc(q.path[i]) + '</div>';
    return h + '</div>';
  }

  /* ---------- 竞赛主页 ---------- */
  function contest() {
    var t = allTopics();
    var w = weekPick();
    var html = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">'
      + '<h3 style="margin:0;font-size:18px;color:#3b2f70">🧩 竞赛思维拓展</h3>'
      + '<button type="button" class="ct-x" style="border:none;background:#eef2f8;border-radius:99px;width:30px;height:30px;font-size:15px;cursor:pointer">✕</button></div>'
      + '<p style="margin:4px 0 10px;font-size:12.5px;color:#7a869c">竞赛入门：' + C.items.length + ' 题 · 9 专题 × 3 递进关卡 · 每题附完整思维路径（每周限量推送，不搞题海）</p>'
      + '<div class="ct-week" id="ct-week"><h4>⭐ ' + esc(w.weekLabel) + '</h4><p>' + esc(w.q.stem) + '</p><p style="margin-top:4px;font-size:11.5px;color:#9a8cc4">来自「' + esc(topicName(w.q.topic)) + '」· 点击作答 →</p></div>';
    var open = false;
    html += '<div style="margin-top:12px"><div style="font-size:14px;font-weight:800;color:#3b2f70;margin-bottom:8px">📚 专题（默认折叠 · 点击展开）</div>';
    html += '<div id="ct-list" class="ct-wrap" style="display:none">';
    for (var i = 0; i < t.length; i++) {
      var tp = t[i];
      var g = gate(subjectOf(tp.id));
      var l1 = lvDone(tp.id, 1), l2 = lvDone(tp.id, 2), l3 = lvDone(tp.id, 3);
      html += '<div class="ct-topic' + (g.pass ? '' : ' ct-lock') + '" data-t="' + tp.id + '">'
        + '<h4>' + tp.icon + ' ' + esc(tp.name) + '（' + itemsOf(tp.id).length + ' 题）</h4>'
        + '<p>' + esc(tp.desc) + '</p>'
        + '<div class="ct-lv"><span class="' + (l1 ? 'done' : '') + '">奠基 ' + (l1 ? '✓' : '') + '</span>'
        + '<span class="' + (l2 ? 'done' : '') + '">提升 ' + (l2 ? '✓' : '') + '</span>'
        + '<span class="' + (l3 ? 'done' : '') + '">挑战 ' + (l3 ? '✓' : '') + '</span>'
        + (g.pass ? '' : '<span style="background:#fff0e0;color:#b0451f">🔒 未解锁</span>') + '</div>'
        + '</div>';
    }
    html += '</div>';
    html += '<div class="ct-fold" id="ct-foldtip">▸ 展开专题列表</div>';
    html += '<div style="margin-top:12px"><button type="button" id="ct-trends" class="ct-topic" style="width:100%">📈 <b>出题风向标</b> · 各地中考压轴方向速览（2024–2025 真题评析整理）</button></div>';
    html += '</div>';
    var r = root(html);
    r.querySelector('.ct-x').addEventListener('click', function () { r.remove(); X = null; });
    r.querySelector('#ct-week').addEventListener('click', function () { play(w.q, 'week'); });
    r.querySelector('#ct-trends').addEventListener('click', function () { trends(); });
    r.querySelector('#ct-foldtip').addEventListener('click', function () {
      var l = r.querySelector('#ct-list');
      var tip = r.querySelector('#ct-foldtip');
      var shown = l.style.display !== 'none';
      l.style.display = shown ? 'none' : 'flex';
      tip.textContent = shown ? '▸ 展开专题列表' : '▾ 收起专题列表';
    });
    var topics = r.querySelectorAll('.ct-topic[data-t]');
    for (var k = 0; k < topics.length; k++) {
      (function (el) {
        el.addEventListener('click', function () {
          var id = el.getAttribute('data-t');
          var g = gate(subjectOf(id));
          if (!g.pass) { showGate(id, g); return; }
          topicPage(id);
        });
      })(topics[k]);
    }
  }

  function topicName(id) {
    var t = allTopics();
    for (var i = 0; i < t.length; i++) if (t[i].id === id) return t[i].name;
    return id;
  }

  function itemsOf(tid) { return C.items.filter(function (q) { return q.topic === tid; }); }

  function showGate(tid, g) {
    var sub = subjectOf(tid);
    var sn = sub === 'math' ? '数学' : '物理';
    var html = '<h3 style="margin:0 0 8px;font-size:17px;color:#b0451f">🔒 该专题未解锁</h3>'
      + '<div class="ct-gate">竞赛专区面向学有余力的同学。<b>解锁条件（满足其一）</b>：<br>'
      + '① 能力摸底达到 <b>L3 层位</b>（' + sn + '）<br>'
      + '② 压轴挑战正确率 ≥ <b>85%</b>（至少完成 8 题）</div>'
      + '<div class="ct-gate" style="margin-top:8px;background:#eef4ff;border-color:#c5d7f2;color:#2b5aa0">当前进度：<b>'
      + '摸底层位 L' + (g.lv || 0) + '</b>' + (g.rate !== null ? ' · 压轴正确率 <b>' + g.rate + '%</b>（已完成 ' + g.solved + ' 题）' : ' · 尚未完成压轴题') + '</div>'
      + '<div style="font-size:13px;color:#7a869c;margin-top:8px;line-height:1.7">建议：先去「📊 能力摸底」确认层位，或在「🏆 压轴挑战」巩固错题章节——题不在多，在吃透。</div>'
      + '<div style="margin-top:14px"><button type="button" id="ct-g-close" style="border:none;background:#3b82f6;color:#fff;border-radius:10px;padding:9px 18px;font-weight:700;cursor:pointer">我知道了</button></div>';
    var r = root(html);
    r.querySelector('#ct-g-close').addEventListener('click', function () { r.remove(); });
  }

  /* ---------- 专题页（3 关卡） ---------- */
  function topicPage(tid) {
    var items = itemsOf(tid);
    var levels = [
      { lv: 1, name: '奠基', desc: '核心思想入门' },
      { lv: 2, name: '提升', desc: '方法组合运用' },
      { lv: 3, name: '挑战', desc: '竞赛真题改编 / 高阶条目' }
    ];
    var html = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">'
      + '<h3 style="margin:0;font-size:17px;color:#3b2f70">' + esc(topicName(tid)) + '</h3>'
      + '<button type="button" class="ct-x" style="border:none;background:#eef2f8;border-radius:99px;width:30px;height:30px;font-size:15px;cursor:pointer">←</button></div>';
    for (var i = 0; i < levels.length; i++) {
      (function (L) {
        var qs = items.filter(function (q) { return q.level === L.lv; });
        var done = lvDone(tid, L.lv);
        var ok = lvUnlocked(tid, L.lv);
        html += '<div class="ct-topic' + (ok ? '' : ' ct-lock') + '" data-lv="' + L.lv + '" style="margin-top:8px">'
          + '<h4>' + (L.lv === 1 ? '🌱' : L.lv === 2 ? '🌿' : '🌳') + ' 第 ' + L.lv + ' 关 · ' + L.name + '（' + qs.length + ' 题）' + (done ? ' ✓' : ok ? '' : ' 🔒') + '</h4>'
          + '<p>' + esc(L.desc) + (ok ? ' · 答对 ≥1 题解锁下一关' : ' · 需先通过上一关') + '</p></div>';
      })(levels[i]);
    }
    var r = root(html);
    r.querySelector('.ct-x').addEventListener('click', function () { contest(); });
    var els = r.querySelectorAll('.ct-topic[data-lv]');
    for (var k = 0; k < els.length; k++) {
      (function (el) {
        el.addEventListener('click', function () {
          var lv = parseInt(el.getAttribute('data-lv'), 10);
          if (!lvUnlocked(tid, lv)) return;
          playList(items.filter(function (q) { return q.level === lv; }), tid, lv);
        });
      })(els[k]);
    }
  }

  /* ---------- 答题（复用 v278 风格 UI，含思维路径） ---------- */
  function playList(qs, tid, lv) {
    X = { mode: 'contest', tid: tid, lv: lv, qs: qs.slice(), i: 0, right: 0 };
    renderQ();
  }
  function play(q, tag) { X = { mode: tag === 'week' ? 'week' : 'single', qs: [q], i: 0, right: 0 }; renderQ(); }

  function renderQ() {
    var q = X.qs[X.i];
    var prog2 = (X.i + 1) + '/' + X.qs.length;
    var html = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">'
      + '<h3 style="margin:0;font-size:16px;color:#3b2f70">' + (X.mode === 'week' ? '⭐ 本周思维题' : '🧩 ' + esc(topicName(X.tid)) + ' · 第 ' + X.lv + ' 关') + '</h3>'
      + '<span style="font-size:12px;color:#7a869c">' + prog2 + '</span></div>'
      + '<div style="font-size:11.5px;color:#9a8cc4;margin-bottom:8px">' + esc(topicName(q.topic)) + ' · ' + (q.level === 1 ? '🌱 奠基' : q.level === 2 ? '🌿 提升' : '🌳 挑战') + '</div>'
      + '<div class="ax-card"><div class="ax-stem">' + esc(q.stem) + '</div><div class="ax-opts">';
    for (var i = 0; i < q.opts.length; i++)
      html += '<button type="button" class="ax-opt" data-i="' + i + '">' + String.fromCharCode(65 + i) + '. ' + esc(q.opts[i]) + '</button>';
    html += '</div><div id="ct-fb"></div><div id="ct-path"></div>'
      + '<div style="margin-top:12px;display:flex;gap:8px"><button type="button" class="ax-btn" id="ct-next" style="display:none">下一题</button></div></div>';
    var r = root(html);
    var opts = r.querySelectorAll('.ax-opt');
    for (var k = 0; k < opts.length; k++) {
      (function (b) {
        b.addEventListener('click', function () {
          if (r.dataset.done) return;
          r.dataset.done = '1';
          var pick = parseInt(b.getAttribute('data-i'), 10);
          var ok = pick === q.a;
          if (ok) X.right++;
          b.classList.add(ok ? 'ok' : 'bad');
          if (!ok) opts[q.a].classList.add('ok');
          for (var z = 0; z < opts.length; z++) opts[z].disabled = true;
          r.querySelector('#ct-fb').innerHTML = '<div class="ax-fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✅ 正确！' : '❌ 再看思维路径——') + esc(q.why) + '</div>';
          r.querySelector('#ct-path').innerHTML = renderPath(q);
          var nb = r.querySelector('#ct-next');
          nb.style.display = 'inline-block';
          nb.textContent = X.i + 1 < X.qs.length ? '下一题' : '完成';
        });
      })(opts[k]);
    }
    r.querySelector('#ct-next').addEventListener('click', function () {
      if (X.i + 1 < X.qs.length) { X.i++; renderQ(); return; }
      finish();
    });
  }

  function finish() {
    if (X.mode === 'contest') setLv(X.tid, X.lv, X.right);
    var qs = X.qs, right = X.right;
    var unlockedNext = X.mode === 'contest' && right >= 1 && X.lv < 3;
    var html = '<div style="text-align:center;padding:16px 0">'
      + '<div style="font-size:34px">' + (right === qs.length ? '🏆' : right >= 1 ? '🎉' : '💪') + '</div>'
      + '<h3 style="margin:8px 0;font-size:18px;color:#3b2f70">' + right + ' / ' + qs.length + ' 正确</h3>'
      + '<p style="font-size:13px;color:#7a869c;line-height:1.7">'
      + (right === qs.length ? '全部答对！这一关吃透了。' : right >= 1 ? '过关！思维路径比答案更重要——建议把「关键突破」那一步回看一遍。' : '没关系，竞赛思维需要积累。点击错题重新走一遍思维路径，比刷新题更有效。')
      + (unlockedNext ? '<br>🔓 下一关已解锁！' : '') + '</p>'
      + '<div style="margin-top:14px;display:flex;gap:8px;justify-content:center">'
      + '<button type="button" class="ax-btn" id="ct-again">再来一次</button>'
      + '<button type="button" class="ax-btn ghost" id="ct-back">返回</button></div></div>';
    var r = root(html);
    r.querySelector('#ct-again').addEventListener('click', function () {
      if (X.mode === 'contest') { X.i = 0; X.right = 0; renderQ(); }
      else { var q0 = X.qs[0]; var tag = X.mode; X = null; play(q0, tag); }
    });
    r.querySelector('#ct-back').addEventListener('click', function () {
      if (X.mode === 'contest') { var tid = X.tid; X = null; topicPage(tid); }
      else { r.remove(); X = null; }
    });
  }

  /* ---------- 出题风向标 ---------- */
  var TRENDS = {
    math: {
      title: '📈 数学压轴风向（2024–2025 各地真题评析）',
      points: [
        '北京卷 26 题：二次函数 + 点的运动产生线段长变化——数形结合与分类讨论是主旋律',
        '北京卷 27 题：几何综合以等腰/直角三角形为载体，考旋转与轴对称（2020–2026 连续七年）',
        '北京卷 28 题：新定义题常态化——「从特殊到一般 + 数学语言精准转化」',
        '上海卷 25 题：构造全等 + 相似 + 方程思想，倍长中线/8 字型相似高频',
        '广东省卷 23 题：反比例函数与几何综合（黄金分割/尺规作图），广州 24 题项目式应用（隧道限高）',
        '苏州卷：折叠勾股方程（选填压轴热点）+ 双动点数据表建模',
        '总体趋势：阅读量增大、情境化（桥梁/无人机/摩天轮）、从「解题」走向「问题解决」'
      ],
      tips: '备考三主线：二次函数综合｜旋转翻折几何综合｜新定义与项目式阅读题。几何先练「识别基本图形 + 构造辅助线（倍长中线、手拉手、截长补短）」。'
    },
    physics: {
      title: '📈 物理压轴风向（2024–2025 各地真题评析）',
      points: [
        '上海卷综合 19/20 题：浮压密三联综合计算 + 测电功率实验——抽样失分率 35%–40%，重灾区',
        '北京卷：科普阅读（天都一号激光测距/角反射器）+ 开放性说理题成特色',
        '广东卷：杠杆转动动态力臂、动态电路渗透多题、物理与数学「合体」求最值',
        '苏州卷：柱形水槽浮力测量装置（浮力+几何建模）、实验与探究占比 ≥30%',
        '跨学科实践（智能门锁/调光台灯）在新课标下分值持续上升',
        '图像题：s-t、I-U、F-浮力三类图像读取与建模是通用基本功'
      ],
      tips: '主抓两块：①浮力—压强—密度综合计算；②测电功率实验（电路连接+数据分析）。图像与数据表读取建议每天 1 题。'
    },
    chemistry: {
      title: '📈 化学压轴风向（2024–2025 各地真题评析）',
      points: [
        '广东卷 20 题：工艺流程（金属渗碳含碳量曲线）+ 21 题甲醇燃料方程式计算',
        '苏州卷 23 题：闪锌矿制备硫酸锌工业流程；26 题呼吸自救器原理',
        '南京卷 17 题：氢能（电解水制氢 + 储氢材料）——「碳中和」情境大题连年出现',
        '科学探究题比重增加：NaOH 溶解度对比实验、铁生锈速率控制变量',
        '跨学科实践活动分值上升（广东 5 分 → 12 分），古籍脱酸等文化情境入题',
        '情境化试题占比逐年上升（上海 2021 约 55% → 2025 约 70%）'
      ],
      tips: '专项三件套：工艺流程分析框架（原料→核心反应→产品分离）+ 数据曲线多维度提取 + 多步方程式计算。'
    }
  };
  function trends() {
    var html = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">'
      + '<h3 style="margin:0;font-size:17px;color:#1f2a3d">📈 出题风向标</h3>'
      + '<button type="button" class="ct-x" style="border:none;background:#eef2f8;border-radius:99px;width:30px;height:30px;font-size:15px;cursor:pointer">←</button></div>'
      + '<p style="font-size:12px;color:#7a869c;margin:0 0 10px">依据 2024–2025 年各地中考试卷、官方评析与教研解读整理，随 OTA 持续更新。</p>';
    var keys = ['math', 'physics', 'chemistry'];
    for (var i = 0; i < keys.length; i++) {
      var t = TRENDS[keys[i]];
      html += '<div class="ct-tr"><h4>' + esc(t.title) + '</h4><ul>';
      for (var j = 0; j < t.points.length; j++) html += '<li>' + esc(t.points[j]) + '</li>';
      html += '</ul><div style="margin-top:8px;background:#eaf7ee;border:1px solid #bfe6cb;border-radius:10px;padding:8px 10px;font-size:12.5px;color:#186a34">🎯 ' + esc(t.tips) + '</div></div>';
    }
    var r = root(html);
    r.querySelector('.ct-x').addEventListener('click', function () { contest(); });
  }

  /* ---------- API 与入口 ---------- */
  A.contest = contest;
  A.contestCount = function () { return C.items.length; };
  A.trends = trends;
  /* 动画库页注入入口：挂在「🏆 压轴挑战」按钮尾部（默认折叠） */
  function injectAnlibEntry() {
    var btns = document.querySelectorAll('button.mini-btn');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.textContent.indexOf('压轴挑战（') >= 0 && !b.nextElementSibling) {
        var s1 = document.createElement('button');
        s1.className = 'mini-btn';
        s1.style.marginLeft = '8px';
        s1.textContent = '🧩 竞赛拓展（' + C.items.length + ' 题 · 通关制）';
        s1.addEventListener('click', function () { contest(); });
        b.insertAdjacentElement('afterend', s1);
      }
    }
  }
  try {
    if (typeof MutationObserver === 'function' && document && document.body) {
      new MutationObserver(function () { try { injectAnlibEntry(); } catch (e) { } })
        .observe(document.body, { childList: true, subtree: true });
    }
  } catch (e) { }

  if (typeof console !== 'undefined' && console.log)
    console.log('[SCI_ANIM] v2.79: 竞赛思维拓展 ' + C.items.length + ' 题（9 专题 × 3 关卡 · 守门解锁 · 每周思维题 · 出题风向标）已就绪');
})();

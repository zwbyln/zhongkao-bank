/* ============================================================
 * SCI_ANIM v2.77 —— 能力定位摸底 + 提速大招区（三道门禁）
 * 摸底：每科 6~8 题自适应楼梯（从中等难度起，对升错降），按学科定层 L1/L2/L3，
 *       层位不展示给孩子（只决定大招区解锁），结果存 localStorage。
 * 大招：A/B 类技巧，掌握判定 = 推导步骤看完（门禁①）+ 条件判别题通过（门禁②），
 *       卡片固定显示场景纪律（门禁③）。L1 不开放，未摸底先引导摸底。
 * ============================================================ */
(function () {
  'use strict';
  if (!window.SCI_ANIM) return;
  var A = window.SCI_ANIM;
  var SKILLS = [{"id":"phy-chuanfan","sub":"physics","cat":"A","name":"串反并同","formula":"动态电路：某电阻 R 增大时，与它串联的元件「电压/电流/功率」反向变化（减小）；与它并联的元件同向变化（增大）。","derive":["① 滑片移动 → R 增大 → 总电阻 R总 = R + R其他 增大","② 总电流 I = U/R总 减小 → 干路上的元件（与 R 串联）电流减小、分压减小 → 「串反」","③ 与 R 并联的支路：U支 = U − U串联部分，U串联部分减小 → U支 增大 → 「并同」","④ 用一组数据验证：U=6V，R定=2Ω，R滑 从 2Ω 增到 4Ω：I 从 1.5A 减到 1A；并联支路电压从 3V 升到 4V ✓"],"conds":["只适用「电源电压不变」的纯电阻动态电路","判断对象必须是定值元件（滑变的对偶面）","混联电路先等效成「串联部分 + 并联部分」再用"],"disc":[{"q":"U=6V 不变，R₁=2Ω 与滑动变阻器 R 串联，R 从 3Ω 调大到 5Ω。定值电阻 R₁ 的功率怎么变？","opts":["增大","减小","不变"],"a":1,"ex":"R₁ 与 R 串联 → 「串反」：R 增大、R₁ 的电流电压都减小，P=I²R₁ 减小。"},{"q":"U=6V 不变，R₁ 与 R 并联后再与 R₂ 串联。R 调大时，并联部分的电压怎么变？","opts":["增大","减小","无法判断"],"a":0,"ex":"R 增大 → 并联部分总电阻增大 → 分压增大（并联部分相对 R₂ 是「串」的对象里占比增大的部分）。R₁ 与 R 并联，R₁ 两端电压随并联部分电压同向 → 增大。"}],"scene":"选择题、填空题可直接用；解答题必须回到 I=U/R 与串并联规律逐步书写，直接写「串反并同」不得分。"},{"id":"phy-zengsuo","sub":"physics","cat":"A","name":"增缩减扩（楞次定律速判）","formula":"磁通量增大 → 感应电流磁场阻碍它 → 表现为「缩」（回路收缩或阻碍相对运动）；磁通量减小 → 「扩」。","derive":["① 楞次定律：感应电流的效果总是阻碍磁通量的变化","② 磁通量增大时，回路通过收缩面积（或远离磁场）来「反抗增加」→ 增缩","③ 磁通量减小时，回路扩张面积（或靠近磁场）来「挽留减少」→ 增缩反之为扩","④ 验证：条形磁铁 N 极插入线圈 → 磁通量增 → 线圈表现为排斥（阻碍插入）✓"],"conds":["只用于判断「阻碍方向」类选择题","判断受力/形变方向时优先，不用于计算感应电动势大小","双磁场或导轨问题要逐段分析"],"disc":[{"q":"条形磁铁 N 极从线圈上方快速插入，线圈中感应电流的磁场方向在线圈内部指向哪里？","opts":["向上（阻碍磁通增大）","向下（顺着原磁场）","无感应磁场"],"a":0,"ex":"插入时内部磁通（向下）增大，感应磁场阻碍增大 → 内部感应磁场向上。"}],"scene":"判断类选择题专用；计算感应电动势大小必须用 E=nΔΦ/Δt。"},{"id":"phy-dengshi","sub":"physics","cat":"A","name":"等时圆","formula":"从竖直圆的最高点沿任意光滑弦滑到底端（或从底端沿弦滑到圆上各点），所用时间都等于沿竖直直径自由下落的时间：t = √(2D/g)。","derive":["① 设弦与竖直方向夹角 θ：弦长 L = D·cosθ","② 沿弦下滑加速度：a = g·cosθ（重力沿弦分量）","③ L = ½at² → D·cosθ = ½·g·cosθ·t² → 两边消去 cosθ","④ t = √(2D/g)，与 θ 无关 → 等时"],"conds":["弦必须光滑（无摩擦）","圆必须竖直放置，起点/终点在最高点（或最低点）","初速度为零"],"disc":[{"q":"竖直圆环直径 5 m，从最高点沿三条不同光滑弦同时释放小球，谁先到达圆环？","opts":["最长弦的先到","最短弦的先到","同时到达"],"a":2,"ex":"等时圆结论：光滑弦下滑时间只由直径决定，t=√(2×5/10)=1s，三球同时。"}],"scene":"选择题、填空题可直接用；解答题需写出 ①~③ 的推导链（L=½at² 消 θ），直接引用结论要扣过程分。"},{"id":"phy-fenya","sub":"physics","cat":"A","name":"串联分压 · 并联分流（比例关系）","formula":"串联分压与电阻成正比：U₁/U₂ = R₁/R₂；并联分流与电阻成反比：I₁/I₂ = R₂/R₁。","derive":["① 串联电流处处相等：I = U₁/R₁ = U₂/R₂ → U₁/U₂ = R₁/R₂","② 并联电压相等：U = I₁R₁ = I₂R₂ → I₁/I₂ = R₂/R₁","③ 记忆：串联「大电阻分大电压」，并联「小电阻走大电流」","④ 验证：2Ω 与 6Ω 串联接 12V → 分压 3V : 9V = 1:3 = 2:6 ✓"],"conds":["只适用纯电阻（理想电表视为导线/断路后）","比例两端必须对应同一电路状态"],"disc":[{"q":"R₁=4Ω 与 R₂=2Ω 并联接在电源上，总电流 3A。通过 R₁ 的电流是多少？","opts":["2A","1A","1.5A"],"a":1,"ex":"并联分流与电阻成反比：I₁:I₂ = 2:4 = 1:2，总 3A 分成 1A + 2A，R₁ 电阻大走小电流 1A。"}],"scene":"选择填空可直接用；解答题先写 I=U/R 或 U=IR 的原式再化比例。"},{"id":"phy-lianggang","sub":"physics","cat":"B","name":"理想电表处理（电流表当导线 · 电压表当断路）","formula":"理想电流表内阻≈0 → 简化为导线；理想电压表内阻→∞ → 简化为断路（拆掉）。","derive":["① 电流表串联接入，内阻 ≈0：两端电压 U=IR≈0，等同导线","② 电压表并联接入，内阻极大：流过电流 ≈0，等同断路","③ 化简顺序：先拆电压表 → 再用导线代替电流表 → 识别串并联","④ 验证：R₁、R₂ 之间接电压表 → 拆表后若两电阻仍成回路，则电压表测的是「拆表处两端」的电势差"],"conds":["题目没说「理想电表」时不能直接简化（实表要计入内阻）","简化只用于分析结构，读数仍要按原位置还原"],"disc":[{"q":"R₁ 与 R₂ 串联，电压表并在 R₁ 两端，电流表串联在干路。用「理想电表法」化简后，R₁ 和 R₂ 是什么关系？","opts":["仍是串联（电压表拆掉、电流表变导线）","变成并联","无法确定"],"a":0,"ex":"电压表当断路拆掉、电流表当导线短接后，R₁、R₂ 仍是唯一通路 → 串联。"}],"scene":"通法，任何题型都要先用；注意题目若给出电表内阻（非理想），必须计入计算。"},{"id":"phy-jiduan","sub":"physics","cat":"B","name":"极端值检验（动态电路/图像题）","formula":"把变量推到端点（滑片推到头、时间取 0 或很大）看结果是否合理，快速排除错误选项。","derive":["① 找出可变量的两个极端（最小/最大）","② 按公式算出极端情况的结果","③ 与选项比对：极端都不符的选项直接淘汰","④ 例：I=U/(R+r)，R→∞ 时 I→0；凡说「R 增大 I 不变」的选项立即排除"],"conds":["变量必须单调（推到极端不会越过临界翻转）","有临界值的题（如恰好浮动）不能用，要老老实实算临界"],"disc":[{"q":"用极端法判断：电源 U=6V 内阻不计，R 从 0 增到无穷，R 两端电压 U_R 的变化范围？","opts":["0 → 6V","6V → 0","一直是 6V"],"a":0,"ex":"R=0 时 U_R=0；R→∞ 时 R 分得几乎全部电压 → 6V。中间单调增大。"}],"scene":"选择题专用提速法；解答题的严谨过程不能只用极端法，需写出完整表达式。"},{"id":"phy-piaofu","sub":"physics","cat":"A","name":"漂浮体：密度比 = 浸入体积比","formula":"物体漂浮时：ρ物/ρ液 = V排/V物（浸入体积占几分之几，密度就是液体的几分之几）。","derive":["① 漂浮：F浮 = G物 → ρ液·g·V排 = ρ物·g·V物","② 两边消去 g：ρ液·V排 = ρ物·V物","③ 变形：ρ物/ρ液 = V排/V物","④ 验证：冰（0.9）漂在水面（1.0）→ 露出 1/10 ✓"],"conds":["必须漂浮或悬浮（不能用于沉底）","「露出体积比 = 1 − ρ物/ρ液」同样成立"],"disc":[{"q":"某木块漂浮在水面上，露出水面体积占整体的 2/5。木块密度是多少？","opts":["0.6 g/cm³","0.4 g/cm³","0.6×10³ kg/m³ 之外都不对"],"a":0,"ex":"浸入 3/5 → ρ物 = 3/5 × 1.0 = 0.6 g/cm³。"}],"scene":"选择填空直接用；解答题从 F浮=G物 推起，写清 ρ液gV排 = ρ物gV物。"},{"id":"phy-ganggan","sub":"physics","cat":"A","name":"杠杆最小力 = 最大力臂","formula":"要使动力最小，动力臂必须最大；最大力臂 = 支点到作用线上最远点的连线（常取支点与杆端/对角）。","derive":["① 杠杆平衡：F₁l₁ = F₂l₂，阻力与阻力臂不变时 F₁l₁ 为定值","② F₁ 最小 ⟺ l₁ 最大","③ 最大力臂 = 支点与动力作用点（杆上最远端）的连线，方向垂直于此连线","④ 验证：撬棒支点在一端、棒长 L，力作用在另一端且垂直于棒 → l₁=L 最大"],"conds":["阻力（重物）位置和阻力臂是定值","动力作用点通常固定在杆上（不能凭空延远）","方向必须垂直于「支点—作用点」连线"],"disc":[{"q":"用杠杆撬石头：支点在棒的一端，石头压在棒中点。在棒另一端施力，力应朝什么方向最小？","opts":["沿棒方向","垂直于棒向上","任意方向一样"],"a":1,"ex":"最大力臂=支点到棒端连线（棒本身），力垂直于棒 → l₁=棒长，最小。沿棒方向力臂为 0，根本撬不动。"}],"scene":"选择填空可直接用；解答题要写出 F₁l₁=F₂l₂ 并说明「力臂最大」的判断依据。"},{"id":"phy-lungu","sub":"physics","cat":"B","name":"滑轮组绳段数 n 的判定（数动滑轮上的绳子）","formula":"n = 与动滑轮直接相连的绳子段数（含末端从动滑轮引出的那段；从定滑轮引出的自由端不算）。","derive":["① 承担物重的只有「拉着动滑轮」的绳段","② 数法：在动滑轮和定滑轮之间画横线切断，数「连着动滑轮」的绳子数","③ 自由端若从定滑轮出来 → 只改变方向不省力，不计入 n","④ 验证：两定一动、自由端从定滑轮出 → n=2；自由端从动滑轮出 → n=3"],"conds":["不计摩擦与绳重时 F=(G物+G动)/n 才成立","计摩擦时 η=G/nF 反推 n，不能光数"],"disc":[{"q":"滑轮组由一个定滑轮和一个动滑轮组成，绳子自由端从定滑轮引出。n 是多少？","opts":["2","3","1"],"a":0,"ex":"自由端从定滑轮出：连动滑轮的绳只有 2 段 → n=2。若自由端从动滑轮引出才是 n=3。"}],"scene":"通法。计算前先确认 n；F=(G+G动)/n 的前提是「不计摩擦绳重」，题目给了机械效率时改用 η=G/nF。"},{"id":"phy-vt-mianji","sub":"physics","cat":"B","name":"v-t 图像：面积 = 路程，斜率 = 加速度","formula":"v-t 图中图线与时间轴围成的面积 = 位移；斜率 = 加速度；交点 = 速度相等（追及距离极值点）。","derive":["① 位移 = 平均速度×时间；v-t 图中矩形条面积 = v·Δt，累积即位移","② a = Δv/Δt 恰是图线斜率","③ 追及问题：v后 = v前 时距离最值（之前后车快距离缩短，之后反过来）","④ 三角形面积 ½·底·高 对应匀加速位移 = ½at²  ✓"],"conds":["只对 v-t 图成立（s-t 图斜率才是速度）","面积在时间轴下方表示反向位移，要带符号"],"disc":[{"q":"v-t 图：物体 0~2s 匀加速从 0 到 4 m/s，2~4s 匀速 4 m/s。0~4s 总位移是多少？","opts":["12 m","16 m","8 m"],"a":0,"ex":"三角形面积 ½×2×4=4，矩形 2×4=8，合计 12 m。"}],"scene":"通法。图像题先标轴（v-t 还是 s-t）再用；计算写 Δs=面积 的出处（v·t 累积）。"},{"id":"phy-p-er","sub":"physics","cat":"A","name":"纯电阻额定/实际：R 不变时 P ∝ U²","formula":"同一纯电阻用电器（R 不变）：实际电压是额定的 k 倍 → 实际功率是额定的 k² 倍。","derive":["① P = U²/R（纯电阻，由 P=UI=U·U/R 变形）","② R 由用电器本身决定，不变","③ U 变为 2U → P 变为 (2U)²/R = 4·U²/R，即 4 倍","④ 验证：220V/100W 灯泡接 110V → P=100×(110/220)²=25W ✓"],"conds":["只适用纯电阻（灯泡可近似）","R 视为不变（忽略温度对电阻的影响，除非题目强调）"],"disc":[{"q":"「220V 40W」的白炽灯接到 110V 电路上（电阻不变），实际功率是多少？","opts":["10W","20W","40W"],"a":0,"ex":"电压减半 → P 变为 (1/2)²=1/4 → 10W。"}],"scene":"选择填空直接用；解答题写 P=U²/R 并说明 R 不变的理由。"},{"id":"phy-dianjie","sub":"physics","cat":"B","name":"左hand右hand：左手定则判力 · 右手/安培定则判磁场","formula":"安培定则（右手）：电流→磁场方向（直导线/螺线管）；左手定则：磁场中的电流→受力方向；右手定则：导体切割磁感线→感应电流方向。","derive":["① 记忆锚点：「因电生磁用右手（安培），因电受力用左手（电动机），因动生电用右手（发电机）」","② 左手定则：磁感线穿掌心、四指指电流、拇指指安培力","③ 右手定则（切割）：磁感线穿掌心、拇指指运动方向、四指指感应电流","④ 电机—力—左手；发电机—电—右手；「力」的拼音 L 在「左手」里（Left=力）"],"conds":["三个定则各自适用场景不同，先用题干判断「已知什么求什么」","B、I、F 两两垂直，已知两个才能定第三个"],"disc":[{"q":"导体棒在磁场中向右运动产生感应电流——判断感应电流方向用哪个定则？","opts":["右手定则（因动生电）","左手定则（因电受力）","安培定则"],"a":0,"ex":"已知运动求感应电流，是「因动生电」→ 右手定则。左手定则是已知电流求受力。"}],"scene":"通法记忆条。选择题直接判断；解答题文字说明「由右手定则可知」即可得分。"},{"id":"math-weida","sub":"math","cat":"A","name":"韦达定理（根与系数关系）","formula":"ax²+bx+c=0 有根 x₁,x₂ 时：x₁+x₂ = −b/a，x₁·x₂ = c/a。","derive":["① 求根公式 x = [−b ± √(b²−4ac)]/(2a)","② 两根相加：√ 项抵消 → x₁+x₂ = −2b/(2a) = −b/a","③ 两根相乘：(−b+m)(−b−m)/(4a²)，其中 m=√Δ → (b²−Δ)/(4a²) = c/a","④ 前提检查：Δ = b²−4ac ≥ 0（有实根）才可用"],"conds":["必须先验证 Δ≥0（题目说「两实根」才免检）","系数是含参式时，解出参数后要代回检验 Δ"],"disc":[{"q":"x² − 3x + k = 0 两实根满足 x₁·x₂ = 2，求 k。这样解对吗：k/1 = 2 → k=2？","opts":["对，且 Δ=1>0 成立","错，还要检查 Δ≥0","对，无需检查"],"a":0,"ex":"x₁x₂=c/a=k=2，检验 Δ=9−8=1≥0 ✓。若解出 k>9/4 则方程无实根，须舍去——这一步是最常见丢分点。"}],"scene":"「不解方程求两根关系」类解答题可直接引用韦达定理（教材内容）；但必须写 Δ 检验步骤。"},{"id":"math-dingdian","sub":"math","cat":"A","name":"抛物线顶点公式与对称轴","formula":"y=ax²+bx+c 的对称轴 x = −b/(2a)，顶点纵坐标 y = (4ac−b²)/(4a)。","derive":["① 配方：y = a[x² + (b/a)x] + c = a[(x + b/2a)² − b²/4a²] + c","② = a(x + b/2a)² + (4ac − b²)/(4a)","③ 平方项为零处即顶点：x = −b/2a","④ 验证：y=x²−2x+3 → x=1，y=(4·1·3−4)/4=2 ✓ 顶点(1,2)"],"conds":["a≠0（否则不是二次函数）","对称轴与顶点横坐标是同一个值，别算两遍"],"disc":[{"q":"y = −2x² + 8x − 5 的顶点横坐标是多少？","opts":["2","−2","4"],"a":0,"ex":"x = −b/2a = −8/(2×(−2)) = 2。注意 a 是负的，别把符号丢掉。"}],"scene":"解答题可直接引用顶点公式（教材内容）；写配方过程更稳，两项等价。"},{"id":"math-gougu-shu","sub":"math","cat":"A","name":"常用勾股数速查","formula":"(3,4,5)、(5,12,13)、(6,8,10)、(7,24,25)、(8,15,17)；倍数放大同样成立（如 9,12,15）。","derive":["① 验证 3²+4²=9+16=25=5²；5²+12²=25+144=169=13²","② 整倍数放大：k(3,4,5)=(3k,4k,5k) 仍勾股（齐次性）","③ 判别技巧：见到斜边 13、直角边 5 → 立即想到 12","④ 与勾股逆定理配合：三边满足 a²+b²=c² 即直角三角形"],"conds":["只用于「整数边」快速试探","填空题可直接用；解答题仍需写 a²+b²=c² 代入过程"],"disc":[{"q":"直角三角形两边为 10 和 26（26 是斜边），第三边是多少？","opts":["24","22","√576 之外的值"],"a":0,"ex":"(5,12,13) 放大 2 倍 → (10,24,26)，第三边 24。"}],"scene":"填空题提速专用；解答题写勾股定理原式代入，不必罗列「勾股数」出处。"},{"id":"math-teshuzhi","sub":"math","cat":"B","name":"特殊值法（选择题）","formula":"把字母取一个满足条件的简单值（0、1、±1、100）代入，快速排除错误选项。","derive":["① 识别适用：命题对「某范围内所有值」成立的选择题","② 取范围内最简单的值代入原命题","③ 选项中结果不符的直接淘汰；多个存活再取第二组值","④ 例：「a+b ≥ 2√ab 对正数成立？」取 a=b=1 → 2≥2 边界成立；取 a=1,b=4 → 5≥4 ✓"],"conds":["只适用于「对所有值都成立」类命题（恒成立/比较大小）","求具体取值范围的题目不能用（特值不能证明一般）","解答题严禁只用特值证明"],"disc":[{"q":"选择题：「若 0<a<1，则下列一定成立的是」。用特殊值法取 a=0.5 检验，这样做合理吗？","opts":["合理，恒成立命题特值可排除","不合理，任何情况都不能用特值","只对几何题合理"],"a":0,"ex":"「一定成立」= 对范围内所有值成立 → 一个反例即可排除选项，特值法合理。但填空/解答题不能用特值代替证明。"}],"scene":"只限选择题。解答题用特殊值「猜答案」再另证可以，但卷面上必须是完整一般性证明。"},{"id":"math-oushu","sub":"math","cat":"A","name":"奇偶运算速查表","formula":"奇±奇=偶，偶±偶=偶，奇±偶=奇；奇×奇=奇，偶×任何=偶；奇数个奇数之和为奇。","derive":["① 设奇=2m+1，偶=2n","② (2m+1)±(2k+1)=2(m±k+1) → 偶 ✓","③ (2m+1)(2k+1)=4mk+2m+2k+1 → 奇 ✓；含 2 因子即偶","④ 应用于「是否存在整数解」类题：奇偶不符 → 直接说无解"],"conds":["运算必须是加减乘（除法不保奇偶）","变量必须是整数才有奇偶可言"],"disc":[{"q":"x、y 为整数，x+y=2027（奇数）。若 x 是偶数，y 的奇偶性？","opts":["奇数","偶数","无法确定"],"a":0,"ex":"奇±偶=奇 → y 必为奇数。x+y 为奇时两加数必一奇一偶。"}],"scene":"整除性/存在性论证可直接引用（写明「由奇偶性」）；选择填空秒杀。"},{"id":"math-zhongxiang","sub":"math","cat":"A","name":"等差等比中项与求和速记","formula":"等差：2b=a+c（b 是 a,c 的等差中项），Sn=n(a₁+aₙ)/2；等比：b²=ac，Sn=a₁(1−qⁿ)/(1−q)（q≠1）。","derive":["① 等差定义 aₙ = a₁+(n−1)d → a₁+aₙ = 2a₁+(n−1)d","② Sn = n·平均项 = n(a₁+aₙ)/2（倒序相加：Sn 与反写 Sn 逐位相加恒为 a₁+aₙ）","③ 等比：b²=ac 由 b/a = c/b 交叉相乘；求和用错位：qSn = Sn − a₁ + aₙqⁿ","④ 验证：1+2+…+100 = 100×101/2 = 5050 ✓"],"conds":["等比求和公式 q≠1；q=1 时 Sn=na₁","等比中项 b²=ac 时 b 取正还是负要看题（正项数列取正）"],"disc":[{"q":"等比数列 q=1，a₁=5，前 10 项和是多少？","opts":["50","5×(1−q¹⁰)/(1−q) 形式","25"],"a":0,"ex":"q=1 时每一项都是 5，S₁₀=50。直接套 (1−qⁿ)/(1−q) 会除零——公式有禁区。"}],"scene":"解答题可直接引用求和公式（教材内容）；用公式前写明数列是等差/等比及公比取值。"},{"id":"math-waijieqiu","sub":"math","cat":"A","name":"长方体外接球：2R = 体对角线","formula":"长方体（含正方体）的外接球直径 = 体对角线：2R = √(a²+b²+c²)。","derive":["① 外接球球心 = 长方体中心，到 8 个顶点等距","② 体对角线两端点对称位于球心两侧 → 体对角线长 = 2R","③ 体对角线² = a²+b²+c²（三次勾股）","④ 验证：正方体棱 1 → 2R=√3，R=√3/2 ✓"],"conds":["仅适用于「顶点都在球面上」的完整长方体/正方体","三条棱长要找全（补形成长方体是常见手段）"],"disc":[{"q":"正方体的外接球体积与其棱长的关系：棱长 2，外接球半径是多少？","opts":["√3","√3/2","2√3"],"a":0,"ex":"2R=√(2²+2²+2²)=2√3 → R=√3。"}],"scene":"选择填空直接用；解答题需说明「球心是长方体中心、体对角线即直径」再计算。"},{"id":"math-zhui-ti","sub":"math","cat":"A","name":"锥体 = 同底等高柱体的 1/3","formula":"V锥 = ⅓·S底·h；V柱 = S底·h。圆柱与圆锥同理（S=πr²）。","derive":["① 实验法：同底等高圆锥装水 3 次恰好装满同柱体（教材实验）","② 积分法：V = ∫₀ʰ S(z)dz，锥体截面 S(z)=S(1−z/h)² → 积分得 S·h/3","③ 台体：V=(1/3)h(S+S′+√SS′)，柱、锥是它的两端特例","④ 验证：r=1,h=3 圆锥 V=π；同圆柱 V=3π ✓"],"conds":["锥体指「顶点在底面中心正上方」也适用（任意锥形均 1/3）","台体不能直接用 1/3·S·h"],"disc":[{"q":"圆锥底面半径 3、高 4，体积是多少？（π 保留）","opts":["12π","36π","4π"],"a":0,"ex":"V=⅓×π×9×4=12π。漏掉 1/3 是最高频错误。"}],"scene":"解答题直接写 V=⅓Sh 即可（教材公式）；重点防「漏 1/3」。"},{"id":"math-yizheng","sub":"math","cat":"A","name":"基本不等式「一正二定三相等」","formula":"a+b ≥ 2√ab（a,b>0），当且仅当 a=b 取等；使用需同时满足：正数、和或积为定值、能取等。","derive":["① (√a−√b)² ≥ 0 → a+b−2√ab ≥ 0 → a+b ≥ 2√ab","② 「一正」：a,b 必须为正，否则 √ab 无意义或反向","③ 「二定」：积定求和最小 / 和定求积最大，凑出定值才可用","④ 「三相等」：a=b 是否在取值范围内可取（如 x>2 时 x+1/x ≥2 但取不到 2）"],"conds":["三项缺一不可，尤其「三相等」是最常见失分点","凑定值常用「1 的代换」"],"disc":[{"q":"x>2，求 x + 1/x 的最小值。有人答 2（用 a+b≥2√ab），对吗？","opts":["错，x=1 才取等而 x>2 取不到，最小值在 x=2 处为 2.5","对，最小值 2","错，应为 1"],"a":0,"ex":"x+1/x≥2 当且仅当 x=1，但 x>2 → 等号取不到（违反「三相等」）。函数在 x>1 递增 → 最小 f(2)=2.5。"}],"scene":"解答题引用时必须写「当且仅当 x=… 时取等号」并验证取等点在范围内，否则扣过程分。"},{"id":"math-sanjiao-zhi","sub":"math","cat":"A","name":"特殊角三角函数值表","formula":"sin30°=1/2, sin45°=√2/2, sin60°=√3/2；cos 对应互换；tan30°=√3/3, tan45°=1, tan60°=√3。","derive":["① 30-60-90 直角三角形（1 : √3 : 2）由等边三角形对折而来","② 45-45-90（1 : 1 : √2）由等腰直角三角形而来","③ 定义代入：sin30°=对/斜=1/2；sin45°=1/√2=√2/2","④ 记忆：sin 从 1/2, √2/2 到 √3/2 递增；cos 反序"],"conds":["只对特殊角精确成立","其它角度用计算器或和差/倍角公式"],"disc":[{"q":"cos60° + sin30° 的值是多少？","opts":["1","√3/2","0.5+√3/2"],"a":0,"ex":"cos60°=1/2，sin30°=1/2 → 和为 1。"}],"scene":"通法基础表，任何题型可用；解答题代入时写出角度对应值即可。"},{"id":"math-xiecuo","sub":"math","cat":"B","name":"解三角形选型：已知两边夹角用余弦，两角一边用正弦","formula":"已知两边及夹角（SAS）或三边（SSS）→ 余弦定理；已知两角及任一边（AAS/ASA）→ 正弦定理；已知两边及一边的对角（SSA）→ 正弦定理且要讨论解的个数。","derive":["① 余弦定理 a²=b²+c²−2bc·cosA：含三边一角，适合「凑已知」","② 正弦定理 a/sinA = b/sinB = c/sinC = 2R：比例式，适合角角边","③ SSA 型先算已知角的正弦值对比，判断一解/两解/无解","④ 例：b=2,B=30°,a=3 → sinA = a·sinB/b = 3×0.5/2 = 0.75，A 可为锐角或钝角 → 两解候选"],"conds":["SSA 多解是唯一要讨论的情形","求「边」优先余弦（避免增解），求「角」优先正弦"],"disc":[{"q":"已知 a=√3, b=1, A=120°，解三角形。有几个解？","opts":["1 个（sinB=b·sinA/a=0.5，B=30°）","2 个","0 个"],"a":0,"ex":"A 是钝角时 B 必为锐角 → 只能取 30°，唯一解。SSA 讨论时「大角对大边」可快速定夺。"}],"scene":"通法。解答题写出所用定理原式（正弦/余弦定理）再代入，直接写结果不得分。"},{"id":"math-xiejie","sub":"math","cat":"B","name":"直线设式的陷阱选择：点斜式 vs 截距式 vs x= my？","formula":"已知一点用点斜式 y−y₀=k(x−x₀)；已知截距用 y=kx+b；「截距相等」类题要分「过原点」与「k=b≠0」两支讨论；垂直 x 轴的直线斜率不存在，不能用斜截式。","derive":["① 点斜式万能（只要斜率存在）；斜率不存在时直线是 x=x₀","② 截距式 x/a+y/b=1 不能表示过原点、与轴平行的直线","③ 「截距相等」拆两支：①过原点 y=kx；②k=b≠0 联立求","④ 例：过 (1,1) 且截距相等 → y=x 或 y=−x+2 两解，漏过原点支是高频错误"],"conds":["设式前先问「斜率一定存在吗」","截距相等 ≠ 直线过原点（除非截距都为 0 那一支）"],"disc":[{"q":"直线过 (1,2) 且在两坐标轴上截距相等，有几条？","opts":["2 条（y=2x 过原点一支 + k=b=3 一支）","1 条","3 条"],"a":0,"ex":"过原点：y=2x ✓（截距都是 0）；不过原点：y=kx+b, k=b, 2=k+b → k=b=3 → y=3x+3。共 2 条。"}],"scene":"通法。解答题分类讨论的「讨论」本身就是得分点，漏支直接丢一半分。"},{"id":"chem-rongjie","sub":"chemistry","cat":"A","name":"酸碱盐溶解性口诀（钾钠铵硝皆可溶）","formula":"钾、钠、铵、硝酸盐全溶；盐酸盐除 AgCl；硫酸盐除 BaSO₄（CaSO₄/Ag₂SO₄ 微溶）；碳酸盐只溶 K、Na、NH₄；碱溶 K、Na、Ba、Ca（微溶）。","derive":["① 来源：复分解反应能否发生取决于「是否生成沉淀」，沉淀表由实验事实归纳","② 口诀展开：盐酸盐不溶只有 AgCl；硫酸盐不溶只有 BaSO₄","③ 碳酸盐「钾钠铵溶，其余沉」→ CaCO₃、BaCO₃ 都是沉淀","④ 应用：判断复分解能否发生、写离子方程式拆与不拆"],"conds":["微溶物（Ca(OH)₂、CaSO₄）按题目浓度决定是否算沉淀","稀溶液中才按此表，浓溶液例外"],"disc":[{"q":"下列能共存于溶液中的组合是：①Ba²⁺ 与 SO₄²⁻ ②K⁺ 与 CO₃²⁻ ③Ag⁺ 与 Cl⁻","opts":["②","①③","①②③ 都能"],"a":0,"ex":"BaSO₄、AgCl 都是沉淀不能共存；K₂CO₃ 可溶 → ②能共存。"}],"scene":"推断题/除杂题直接引用；离子方程式中沉淀写化学式不拆，可溶强电解质拆离子。"},{"id":"chem-fufenjie","sub":"chemistry","cat":"A","name":"复分解反应发生三条件（沉淀 · 气体 · 水）","formula":"两化合物互换成分后，只要生成物中有沉淀、气体或水之一，反应即可发生。","derive":["① 复分解本质：离子浓度减小（离开溶液体系）","② 沉淀：离子结合成难溶物离开溶液（如 Ag⁺+Cl⁻→AgCl↓）","③ 气体：如 H⁺ 与 CO₃²⁻ → H₂CO₃ → CO₂↑+H₂O；水：酸碱中和","④ 三者皆无 → 离子依然「自由」→ 不反应"],"conds":["反应物可溶（或酸与不溶碱/金属氧化物可反应是特例）","强酸制弱酸、不挥发酸制挥发酸有方向性"],"disc":[{"q":"NaNO₃ 溶液与 KCl 溶液混合能反应吗？","opts":["不能，无沉淀气体水生成","能，生成 KNO₃","能，生成 NaCl"],"a":0,"ex":"互换后 KNO₃、NaCl 全可溶 → 无离子脱离体系 → 不反应。这也是「硝酸盐溶液难复分解」的原因。"}],"scene":"判断题、推断题核心依据；写方程式时三条件满足才写得出来（沉淀气体标箭头）。"},{"id":"chem-dianjie-shui","sub":"chemistry","cat":"A","name":"电解水「正氧负氢 · 氢二氧一」","formula":"电解水：正极氧气、负极氢气；体积比 V(H₂):V(O₂) = 2:1；质量比 m(H₂):m(O₂) = 1:8。","derive":["① 方程式 2H₂O →(通电) 2H₂↑ + O₂↑","② 分子数比 = 系数比 = 2:1 → 同温同压体积比 2:1","③ 质量比 = 2×2 : 32 = 1:8（别和体积比搞混！）","④ 验证：正极使带火星木条复燃（O₂）；负极气体可燃（H₂）"],"conds":["「正氧负氢」按电极极性记，别按导线连接顺序猜","体积比 2:1 与质量比 1:8 是反的，易混"],"disc":[{"q":"电解水得 H₂ 与 O₂ 体积比 2:1，则它们的质量比是多少？","opts":["1:8","2:1","8:1"],"a":0,"ex":"m(H₂):m(O₂)=4:32=1:8。体积比 2:1 但氢气极轻，质量比反而 1:8。"}],"scene":"选择填空直接用；解答题写化学方程式并标注条件「通电」，比例计算写清体积/质量口径。"},{"id":"chem-huojia","sub":"chemistry","cat":"A","name":"金属活动性顺序表（K Ca Na Mg Al Zn Fe Sn Pb (H) Cu Hg Ag Pt Au）","formula":"排 H 前的金属能置换稀酸中的氢；排在前面的金属能把后面的从其盐溶液中置换出来（K、Ca、Na 除外——它们先与水反应）。","derive":["① 判据：活动性强的金属原子更易失电子 → 置换弱金属离子","② 与酸：Fe + H₂SO₄(稀) → FeSO₄ + H₂↑（Fe 在 H 前）；Cu 不与稀盐酸反应","③ 与盐溶液：Fe + CuSO₄ → FeSO₄ + Cu；「前置后、盐可溶」","④ K Ca Na 特殊：投 入盐溶液先和水反应（2Na+2H₂O→2NaOH+H₂↑），不直接置换金属"],"conds":["盐必须可溶","K、Ca、Na 与盐溶液反应走「先水后盐」路径","酸用稀盐酸/稀硫酸，浓硫酸和硝酸不按此规律"],"disc":[{"q":"把钠投入 CuSO₄ 溶液中，能得到铜单质吗？","opts":["不能，Na 先与水反应生成 NaOH，再生成 Cu(OH)₂ 沉淀","能，Na 置换出 Cu","能，生成 CuO"],"a":0,"ex":"Na 极活泼 → 2Na+2H₂O→2NaOH+H₂↑，NaOH+CuSO₄→Cu(OH)₂↓+Na₂SO₄。无铜单质。"}],"scene":"判断反应能否发生直接引用；写置换方程式注意 Fe 生成 +2 价（亚铁）。"},{"id":"chem-chuzha","sub":"chemistry","cat":"B","name":"除杂三原则「不增 · 不减 · 易分离」","formula":"除去杂质：不引入新杂质（不增）、不消耗主要物质（不减）、产物易分离（沉淀/气体/蒸馏）。","derive":["① 选试剂只与杂质反应（不减）；产物要么是目标物、要么易分离（不增+易分离）","② 气体除杂「先洗后干」：先通过溶液除杂再干燥","③ 例：NaOH 中混 Na₂CO₃ → 加适量 Ca(OH)₂：CO₃²⁻→CaCO₃↓ 过滤，不增（NaOH 不变）不减","④ 反例：Na₂SO₄ 中混 Na₂CO₃ 加盐酸？引入 NaCl（不增违反）→ 应加适量 H₂SO₄"],"conds":["试剂必须「适量」（过量即引入新杂质）","同一除杂若多法可行，选产物好分离的"],"disc":[{"q":"除去 Na₂SO₄ 溶液中的 Na₂CO₃，选哪种试剂？","opts":["适量稀硫酸","适量盐酸","过量硝酸钡"],"a":0,"ex":"盐酸引入 NaCl（不增违反）；过量硝酸钡引入 Ba²⁺、NO₃⁻；稀硫酸恰好把 CO₃²⁻ 变 CO₂ 逸出且不引新杂质。"}],"scene":"通法。解答题/实验题写除杂方案要同时答「试剂 + 操作（过滤/洗气）+ 不引新杂质的理由」。"},{"id":"chem-zhiliang-shouheng","sub":"chemistry","cat":"B","name":"质量守恒推断：「反应前后元素种类、原子个数不变」","formula":"化学反应前后：元素种类不变、原子个数与质量不变 → 未知物的元素组成由「差量」推出。","derive":["① 原子是化学变化的最小粒子 → 重组不改种类与个数","② 推断法：写出已知物各元素 → 缺的元素必在未知物中","③ 原子个数配平差量：如 4g H₂ + 32g O₂ → 36g H₂O（原子守恒验证 4:32:36）","④ 应用：有机物燃烧产物只有 CO₂ 和 H₂O → 必含 C、H，氧是否含需算质量"],"conds":["只适用于化学变化（物理变化不谈元素重组）","「含氧与否」必须通过质量计算确认，不能想当然"],"disc":[{"q":"某物质 4.6g 完全燃烧只生成 8.8g CO₂ 和 5.4g H₂O。它一定含什么元素？含氧吗？","opts":["含 C、H；含氧（8.8+5.4=14.2>4.6，多出的 9.6g 氧来自该物质）","只含 C、H","含 C、H、O 且 4.6g 全是氧"],"a":0,"ex":"C 质量 = 8.8×(12/44) = 2.4g，H 质量 = 5.4×(2/18) = 0.6g，C+H = 3.0g < 4.6g → 剩下 1.6g 必是物质自含的氧（空气中的氧气质量 = 产物总氧 − 自含氧）。"}],"scene":"推断题核心通法。计算要写「参加反应氧气的质量」这一步，直接说含氧会扣分。"}];

  /* ---------- 样式 ---------- */
  var CSS = ''
    + '.pl-sub{font-size:12px;color:#7a869c;font-weight:600}'
    + '.pl-card{background:#fff;border:1px solid #e3e9f3;border-radius:12px;padding:14px 16px}'
    + '.pl-stem{font-size:14.5px;line-height:1.75;color:#1f2a3d;margin-bottom:12px;white-space:pre-wrap}'
    + '.pl-opts{display:flex;flex-direction:column;gap:8px}'
    + '.pl-opt{border:1.5px solid #d8e0ee;background:#f8fafd;border-radius:10px;padding:10px 12px;font-size:14px;color:#1f2a3d;text-align:left;cursor:pointer;line-height:1.5}'
    + '.pl-opt:hover{border-color:#3b82f6;background:#eef4ff}'
    + '.pl-opt.ok{border-color:#2e9e5b;background:#eaf7ee;font-weight:700}'
    + '.pl-opt.bad{border-color:#e05252;background:#fdeeee}'
    + '.pl-opt:disabled{cursor:default;opacity:.92}'
    + '.pl-ex{background:#f4f7fc;border:1px dashed #c9d4e6;border-radius:10px;padding:9px 12px;font-size:13px;color:#33415e;line-height:1.7;margin-top:10px}'
    + '.pl-btn{border:none;border-radius:10px;padding:9px 16px;font-size:14px;font-weight:700;cursor:pointer;background:#3b82f6;color:#fff}'
    + '.pl-btn.ghost{background:#eef2f8;color:#33415e}'
    + '.pl-meta{font-size:12.5px;color:#7a869c;display:flex;gap:14px;flex-wrap:wrap}'
    + '.pl-res{font-size:14.5px;line-height:1.9;color:#1f2a3d}'
    + '.sk-tabs{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}'
    + '.sk-tab{border:1.5px solid #d8e0ee;background:#f8fafd;border-radius:99px;padding:7px 14px;font-size:13px;font-weight:700;color:#33415e;cursor:pointer}'
    + '.sk-tab.on{border-color:#3b82f6;background:#e8f0fe;color:#1d4ed8}'
    + '.sk-item{border:1px solid #e3e9f3;border-radius:10px;padding:10px 12px;margin-bottom:8px;display:flex;align-items:center;gap:10px;cursor:pointer;background:#fff}'
    + '.sk-item:hover{border-color:#3b82f6}'
    + '.sk-name{font-weight:800;color:#1f2a3d;font-size:14px;flex:1;line-height:1.5}'
    + '.sk-tag{font-size:11px;border-radius:99px;padding:2px 8px;font-weight:700;white-space:nowrap}'
    + '.sk-tag.a{background:#fff3cd;color:#8a6d00}'
    + '.sk-tag.b{background:#e8f0fe;color:#1d4ed8}'
    + '.sk-state{font-size:12px;white-space:nowrap;color:#7a869c}'
    + '.sk-card{background:#fff;border:1px solid #e3e9f3;border-radius:12px;padding:14px 16px}'
    + '.sk-formula{background:#f4f7fc;border:1px solid #e3e9f3;border-radius:10px;padding:10px 12px;font-size:14px;color:#1f2a3d;line-height:1.8;margin:10px 0;white-space:pre-wrap}'
    + '.sk-conds{background:#fff7e6;border:1px solid #f0d9a0;border-radius:10px;padding:9px 12px;font-size:13px;color:#7a5200;line-height:1.8;margin:10px 0}'
    + '.sk-scene{background:#eef7f0;border:1px solid #bfe6cb;border-radius:10px;padding:9px 12px;font-size:12.5px;color:#186a34;line-height:1.7;margin:10px 0}'
    + '.sk-derive{font-size:14px;line-height:1.9;color:#1f2a3d;white-space:pre-wrap}'
    + '.sk-derive li{margin-bottom:8px}'
    + '.sk-fb{border-radius:10px;padding:9px 12px;font-size:13px;line-height:1.7;margin-top:10px}'
    + '.sk-fb.ok{background:#eaf7ee;border:1px solid #bfe6cb;color:#186a34}'
    + '.sk-fb.bad{background:#fdeeee;border:1px solid #f2c1c1;color:#a13232}'
    + '.sk-lock{background:#f8fafd;border:1.5px dashed #c9d4e6;border-radius:12px;padding:16px;text-align:center;color:#5a6478;font-size:14px;line-height:1.8}';
  var styleEl = null;
  function ensureStyle() {
    if (styleEl) return;
    styleEl = document.createElement('style');
    styleEl.textContent = CSS;
    document.head.appendChild(styleEl);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  /* ---------- 层位 ---------- */
  function levels() { return lsGet('V277_LEVEL') || {}; }
  function levelOf(sub) { return levels()[sub]; }

  /* ---------- 通用浮层 ---------- */
  function makeRoot(id, title) {
    var old = document.getElementById(id);
    if (old) old.remove();
    ensureStyle();
    var r = document.createElement('div');
    r.id = id;
    r.className = 'sa-root on';
    r.innerHTML = '<div class="sa-back"></div>'
      + '<div class="sa-panel" role="dialog" aria-modal="true">'
      + '<div class="sa-head"><div class="sa-title">' + esc(title) + '</div>'
      + '<button class="sa-x" type="button">✕ 关闭</button></div>'
      + '<div class="sa-body" style="grid-template-columns:1fr;max-width:760px;margin:0 auto;width:100%">'
      + '<div id="' + id + '-main"></div></div></div>';
    document.body.appendChild(r);
    r.querySelector('.sa-back').addEventListener('click', function () { r.remove(); });
    r.querySelector('.sa-x').addEventListener('click', function () { r.remove(); });
    return r;
  }
  function mainOf(r) { return r.querySelector('.sa-body > div'); }

  /* ============================================================
   * 1) 能力定位摸底
   * ============================================================ */
  var PL = null;
  function pickPool(sub) {
    var E = window.ENGINE;
    if (!E || typeof E.allItems !== 'function') return null;
    var pool = E.allItems().filter(function (q) {
      return q.subject === sub && q.mode === 'single' && (q.options || []).length >= 3
        && q.stem && q.stem.length > 8;
    });
    var p = E.activeProfile ? E.activeProfile() : null;
    if (p && p.stage) {
      var same = pool.filter(function (q) { return !q.stage || q.stage === p.stage; });
      if (same.length >= 10) pool = same;
    }
    return pool;
  }
  function shuffleArr(arr, seed0) {
    var seed = seed0;
    for (var i = arr.length - 1; i > 0; i--) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      var j = seed % (i + 1), t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function placement(sub) {
    if (!sub) { renderSubChooser(); return true; }
    var pool = pickPool(sub);
    if (!pool) return false;
    var byD = { 1: [], 2: [], 3: [] };
    pool.forEach(function (q) { var d = (q.difficulty === 1 || q.difficulty === 3) ? q.difficulty : 2; byD[d].push(q); });
    var seed0 = Date.now() & 0x7fffffff;
    ['1', '2', '3'].forEach(function (k) { shuffleArr(byD[k], seed0 + k.length * 7919); });
    if (!byD[2].length) return false;
    PL = { sub: sub, byD: byD, used: { 1: 0, 2: 0, 3: 0 }, n: Math.min(8, pool.length),
           i: 0, diff: 2, right: 0, d3right: 0, shown: [], cur: null };
    makeRoot('place-root', '📊 能力摸底 · ' + ({ physics: '物理', math: '数学', chemistry: '化学' }[sub] || sub));
    nextPlaceQ();
    renderPlace();
    return true;
  }
  function renderSubChooser() {
    var r = makeRoot('place-root', '📊 能力摸底');
    var m = mainOf(r);
    m.innerHTML = '<div class="pl-card"><div class="pl-stem">选一个科目开始摸底（8 道选择题，约 3 分钟）。'
      + '对题升难度、错题降难度，结果只用于安排你的起点和 unlock，不展示给别人。</div>'
      + '<div class="pl-opts">'
      + ['physics', 'math', 'chemistry'].map(function (s2) {
          return '<button type="button" class="pl-opt" data-pl-sub="' + s2 + '">' + ({ physics: '物理', math: '数学', chemistry: '化学' }[s2]) + '</button>';
        }).join('') + '</div></div>';
    m.querySelectorAll('[data-pl-sub]').forEach(function (b) {
      b.addEventListener('click', function () { r.remove(); placement(b.dataset.plSub); });
    });
  }
  function nextPlaceQ() {
    /* 真自适应：按当前难度取未用过的题；该难度抽干则就近借 */
    var tryD = [PL.diff, PL.diff === 3 ? 2 : PL.diff + 1, PL.diff === 1 ? 2 : PL.diff - 1, 2, 1, 3];
    var q = null;
    for (var t = 0; t < tryD.length && !q; t++) {
      var arr = PL.byD[String(tryD[t])] || [];
      for (var k = 0; k < arr.length; k++) {
        var cand = arr[(PL.used[String(tryD[t])] + k) % arr.length];
        if (PL.shown.indexOf(cand.id) < 0) { q = cand; PL.used[String(tryD[t])]++; break; }
      }
    }
    if (!q) q = PL.byD['2'][PL.used['2']++ % PL.byD['2'].length];
    PL.cur = q;
    PL.shown.push(q.id);
    PL.diff = Math.max(1, Math.min(3, PL.diff + (PL.i === 0 ? 0 : 0))); /* 渲染后再按对错更新 */
  }
  function renderPlace() {
    var r = document.getElementById('place-root');
    if (!r || !PL) return;
    var m = mainOf(r);
    if (PL.i >= PL.n) { renderPlaceResult(m); return; }
    var q = PL.cur;
    var html = '<div class="pl-card">'
      + '<div class="pl-meta">第 ' + (PL.i + 1) + ' / ' + PL.n + ' 题 · 凭第一感觉作答，结果只用于安排起点</div>'
      + '<div class="pl-stem" style="margin-top:10px">' + esc(q.stem) + '</div>'
      + '<div class="pl-opts">'
      + (q.options || []).map(function (o, k) {
          return '<button type="button" class="pl-opt" data-pl-opt="' + k + '"><b>' + esc(o.key || 'ABCD'[k]) + '</b>　' + esc(o.text || '') + '</button>';
        }).join('')
      + '</div><div id="pl-fb"></div>'
      + '<div style="margin-top:10px;text-align:right"><button type="button" class="pl-btn ghost" id="pl-skip" style="display:none">下一题 →</button></div>'
      + '</div>';
    m.innerHTML = html;
    m.querySelectorAll('[data-pl-opt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var k = Number(btn.dataset.plOpt);
        var opts = q.options || [];
        var rightK = -1;
        opts.forEach(function (o, kk) { if (o.is_correct) rightK = kk; });
        var okk = k === rightK;
        if (okk) { PL.right++; if (q.difficulty === 3) PL.d3right++; }
        /* 楼梯：对升错降 */
        PL.diff = Math.max(1, Math.min(3, PL.diff + (okk ? 1 : -1)));
        m.querySelectorAll('[data-pl-opt]').forEach(function (b, kk) {
          b.disabled = true;
          if (kk === rightK) b.classList.add('ok');
          if (kk === k && !okk) b.classList.add('bad');
        });
        var analysis = (okk ? (opts[rightK] && (opts[rightK].option_analysis || opts[rightK].cause))
                            : (opts[k] && (opts[k].option_analysis || opts[k].cause))) || '';
        var fb = m.querySelector('#pl-fb');
        fb.innerHTML = '<div class="sk-fb ' + (okk ? 'ok' : 'bad') + '">' + (okk ? '✓ 答对了' : '✗ 正确答案是 ' + esc(opts[rightK] ? opts[rightK].key : '?'))
          + (analysis ? '<br><span style="color:#5a6478">' + esc(String(analysis).slice(0, 180)) + '</span>' : '') + '</div>';
        var skip = m.querySelector('#pl-skip');
        skip.style.display = '';
        skip.onclick = function () {
          PL.i++;
          if (PL.i < PL.n) { nextPlaceQ(); }
          renderPlace();
        };
      });
    });
  }
  function renderPlaceResult(m) {
    var C = PL.right, d3 = PL.d3right;
    var lv = C >= 6 ? 3 : (C >= 4 ? 2 : 1);
    if (lv === 3 && d3 === 0) lv = 2;
    var L = lsGet('V277_LEVEL') || {};
    L[PL.sub] = lv; L.ts = Date.now();
    lsSet('V277_LEVEL', L);
    var subName = ({ physics: '物理', math: '数学', chemistry: '化学' }[PL.sub] || PL.sub);
    var desc = lv === 3 ? '基础扎实、难题也有突破——大招区全部开放，挑战模式可以放心冲。'
      : lv === 2 ? '主干掌握得不错——大招区已开放，把高频结论的推导和适用条件过一遍就能用。'
      : '先把课本公式和讲解模式吃透更划算（大招区到 L2 再开，先补基础少走弯路）。';
    m.innerHTML = '<div class="pl-card"><div class="pl-res">'
      + '<b>' + esc(subName) + '摸底完成</b>：答对 ' + C + ' / ' + PL.n
      + (d3 ? '（含压轴级 ' + d3 + ' 题）' : '')
      + '<br>' + esc(desc) + '</div>'
      + '<div style="margin-top:12px;display:flex;gap:8px">'
      + '<button type="button" class="pl-btn" id="pl-toskill">⚡ 去看大招区</button>'
      + '<button type="button" class="pl-btn ghost" id="pl-close">好的</button></div></div>';
    m.querySelector('#pl-close').addEventListener('click', function () { r.remove(); });
    m.querySelector('#pl-toskill').addEventListener('click', function () { r.remove(); skills(PL.sub); });
  }

  /* ============================================================
   * 2) 提速大招区（三道门禁）
   * ============================================================ */
  var SK = null;
  function skillState() { return lsGet('V277_SKILL') || {}; }
  function skills(sub) {
    SK = { sub: sub || 'physics', view: 'list', item: null, step: 0 };
    var r = makeRoot('skill-root', '⚡ 提速大招（三道门禁：推导 → 判别 → 纪律）');
    renderSkills();
    return true;
  }
  function renderSkills() {
    var r = document.getElementById('skill-root');
    if (!r || !SK) return;
    var m = mainOf(r);
    if (SK.view === 'list') renderSkillList(m);
    else if (SK.view === 'derive') renderDerive(m);
    else renderSkillCard(m);
  }
  function renderSkillList(m) {
    var lv = levelOf(SK.sub);
    var subName = ({ physics: '物理', math: '数学', chemistry: '化学' }[SK.sub] || SK.sub);
    var tabs = ['physics', 'math', 'chemistry'].map(function (s2) {
      return '<button type="button" class="sk-tab' + (s2 === SK.sub ? ' on' : '') + '" data-sk-sub="' + s2 + '">'
        + ({ physics: '物理', math: '数学', chemistry: '化学' }[s2]) + '</button>';
    }).join('');
    var body;
    var st = skillState();
    if (lv == null) {
      body = '<div class="sk-lock">「' + esc(subName) + '」还没做过能力摸底。<br>先花 3 分钟摸底（8 道选择题），系统据此安排你的起点：<br>'
        + '<button type="button" class="pl-btn" style="margin-top:10px" id="sk-toplace">📊 去摸底</button></div>';
    } else if (lv === 1) {
      body = '<div class="sk-lock">「' + esc(subName) + '」摸底结果建议先巩固基础。<br>大招是「已理解者的提速工具」——先去讲解模式把公式推熟，<br>层位升到 L2 后这里会自动开放（每周随正确率自动复评）。<br>'
        + '<button type="button" class="pl-btn ghost" style="margin-top:10px" id="sk-replace">重新摸底</button></div>';
    } else {
      var items = SKILLS.filter(function (x) { return x.sub === SK.sub; });
      body = '<div class="pl-meta" style="margin-bottom:10px">层位 L' + lv + ' · 掌握判定 = 推导看完 + 判别通过；选择题/填空可直接用，解答题按各卡纪律回归原始公式</div>'
        + items.map(function (it) {
          var s2 = st[it.id] || {};
          var tag = it.cat === 'A' ? '<span class="sk-tag a">二级结论</span>' : '<span class="sk-tag b">通法</span>';
          var state = s2.p ? '<span class="sk-state">✓ 已掌握</span>' : (s2.d ? '<span class="sk-state">📖 待判别</span>' : '<span class="sk-state">🔒 看推导解锁</span>');
          return '<div class="sk-item" data-sk-open="' + it.id + '"><span class="sk-name">' + esc(it.name) + '</span>' + tag + state + '</div>';
        }).join('');
    }
    m.innerHTML = '<div class="sk-tabs">' + tabs + '</div>' + body;
    m.querySelectorAll('[data-sk-sub]').forEach(function (b) {
      b.addEventListener('click', function () { SK.sub = b.dataset.skSub; SK.view = 'list'; renderSkills(); });
    });
    m.querySelectorAll('[data-sk-open]').forEach(function (b) {
      b.addEventListener('click', function () {
        SK.item = SKILLS.filter(function (x) { return x.id === b.dataset.skOpen; })[0];
        SK.view = 'derive'; SK.step = 0; renderSkills();
      });
    });
    var toPl = m.querySelector('#sk-toplace');
    if (toPl) toPl.addEventListener('click', function () { r.remove(); placement(SK.sub); });
    var rePl = m.querySelector('#sk-replace');
    if (rePl) rePl.addEventListener('click', function () { r.remove(); placement(SK.sub); });
  }

  /* 门禁①：推导逐步看 */
  function renderDerive(m) {
    var it = SK.item;
    var step = SK.step;
    var done = step >= it.derive.length;
    var html = '<div class="sk-card">'
      + '<div class="pl-meta">' + esc(it.name) + ' · 推导（' + Math.min(step + 1, it.derive.length) + ' / ' + it.derive.length + '）</div>'
      + '<ul class="sk-derive" style="margin:10px 0;padding-left:18px">'
      + it.derive.slice(0, step + 1).map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('')
      + '</ul>'
      + '<div style="display:flex;gap:8px;margin-top:10px">'
      + (step > 0 ? '<button type="button" class="pl-btn ghost" id="sk-prev">← 上一步</button>' : '')
      + '<button type="button" class="pl-btn" id="sk-next">' + (done ? '✓ 看完推导，去结论卡' : '下一步 →') + '</button>'
      + '</div></div>';
    m.innerHTML = html;
    var next = m.querySelector('#sk-next');
    next.addEventListener('click', function () {
      if (SK.step < it.derive.length) { SK.step++; }
      if (SK.step >= it.derive.length) {
        var st = skillState();
        st[it.id] = Object.assign(st[it.id] || {}, { d: 1 });
        lsSet('V277_SKILL', st);
        SK.view = 'card';
      }
      renderSkills();
    });
    var prev = m.querySelector('#sk-prev');
    if (prev) prev.addEventListener('click', function () { SK.step = Math.max(0, SK.step - 1); renderSkills(); });
  }

  /* 结论卡 + 门禁②判别 + 门禁③纪律 */
  function renderSkillCard(m) {
    var it = SK.item;
    var st = skillState();
    var s2 = st[it.id] || {};
    var html = '<div class="sk-card">'
      + '<div class="pl-meta">' + esc(it.name) + (it.cat === 'A' ? ' · 二级结论' : ' · 通法') + (s2.p ? ' · <b style="color:#186a34">✓ 已掌握</b>' : '') + '</div>'
      + '<div class="sk-formula">' + esc(it.formula) + '</div>'
      + '<div class="sk-conds"><b>⚠ 适用条件（条件一变结论失效）：</b><br>' + it.conds.map(esc).join('<br>') + '</div>'
      + '<div class="sk-scene"><b>场景纪律：</b>' + esc(it.scene) + '</div>'
      + '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">'
      + '<button type="button" class="pl-btn ghost" id="sk-back">← 返回列表</button>'
      + '<button type="button" class="pl-btn ghost" id="sk-rederive">再看推导</button>'
      + (s2.p ? '' : '<button type="button" class="pl-btn" id="sk-disc">🔒 条件判别（' + it.disc.length + ' 题，全对才算掌握）</button>')
      + '</div>'
      + '<div id="sk-discarea"></div></div>';
    m.innerHTML = html;
    m.querySelector('#sk-back').addEventListener('click', function () { SK.view = 'list'; renderSkills(); });
    m.querySelector('#sk-rederive').addEventListener('click', function () { SK.view = 'derive'; SK.step = 0; renderSkills(); });
    var db = m.querySelector('#sk-disc');
    if (db) db.addEventListener('click', function () { discQ(0); });
    function discQ(k) {
      var area = m.querySelector('#sk-discarea');
      var d = it.disc[k];
      area.innerHTML = '<div class="pl-card" style="margin-top:10px">'
        + '<div class="pl-stem"><b>判别 ' + (k + 1) + '/' + it.disc.length + '：</b>' + esc(d.q) + '</div>'
        + '<div class="pl-opts">' + d.opts.map(function (o, kk) {
            return '<button type="button" class="pl-opt" data-disc="' + kk + '">' + esc(o) + '</button>';
          }).join('') + '</div><div id="disc-fb"></div></div>';
      area.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      area.querySelectorAll('[data-disc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var kk = Number(btn.dataset.disc);
          var okk = kk === d.a;
          area.querySelectorAll('[data-disc]').forEach(function (b, i) {
            b.disabled = true;
            if (i === d.a) b.classList.add('ok');
            if (i === kk && !okk) b.classList.add('bad');
          });
          var fb = area.querySelector('#disc-fb');
          if (okk) {
            if (k + 1 < it.disc.length) {
              fb.innerHTML = '<div class="sk-fb ok">✓ 判别 ' + (k + 1) + ' 通过</div>';
              setTimeout(function () { discQ(k + 1); }, 700);
            } else {
              var stt = skillState();
              stt[it.id] = Object.assign(stt[it.id] || {}, { d: 1, p: 1 });
              lsSet('V277_SKILL', stt);
              fb.innerHTML = '<div class="sk-fb ok">🎉 判别全部通过——<b>已掌握</b>。使用时记得卡片上的场景纪律。</div>';
              renderSkillsMeta();
            }
          } else {
            fb.innerHTML = '<div class="sk-fb bad">✗ 再看一遍解析：<br>' + esc(d.ex) + '</div>'
              + '<div style="margin-top:8px"><button type="button" class="pl-btn ghost" id="disc-retry">↻ 重试本题</button></div>';
            area.querySelector('#disc-retry').addEventListener('click', function () { discQ(k); });
          }
        });
      });
    }
    function renderSkillsMeta() {
      var db2 = m.querySelector('#sk-disc');
      if (db2) db2.remove();
    }
  }

  /* ---------- 公开 API 与入口 ---------- */
  A.placement = placement;
  A.skills = skills;
  A.skillCount = function (sub) {
    return sub ? SKILLS.filter(function (x) { return x.sub === sub; }).length : SKILLS.length;
  };
  A.levelOf = levelOf;

  /* 动画库页入口注入（幂等：每轮 render 重建 DOM，故轮询挂一次全局） */
  function injectAnlibEntry() {
    var btns = document.querySelectorAll('button.mini-btn');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.textContent.indexOf('反推挑战（') >= 0 && !b.nextElementSibling) {
        var s1 = document.createElement('button');
        s1.className = 'mini-btn';
        s1.style.marginLeft = '8px';
        s1.textContent = '📊 能力摸底';
        s1.addEventListener('click', function () { placement(); });
        b.insertAdjacentElement('afterend', s1);
        var s2 = document.createElement('button');
        s2.className = 'mini-btn';
        s2.style.marginLeft = '8px';
        s2.textContent = '⚡ 提速大招（' + SKILLS.length + ' 条）';
        s2.addEventListener('click', function () { skills(); });
        s1.insertAdjacentElement('afterend', s2);
      }
    }
  }
  /* 用 MutationObserver 监听 DOM 变化后注入入口（浏览器环境才启动；
     node/vm 测试环境无 MutationObserver，避免定时器让进程无法退出） */
  try {
    if (typeof MutationObserver === 'function' && document && document.body) {
      var _mo = new MutationObserver(function () { try { injectAnlibEntry(); } catch (e) { } });
      _mo.observe(document.body, { childList: true, subtree: true });
    }
  } catch (e) { }

  if (typeof console !== 'undefined' && console.log)
    console.log('[SCI_ANIM] v2.77: 能力摸底 + 提速大招 ' + SKILLS.length + ' 条（三道门禁）已就绪');
})();

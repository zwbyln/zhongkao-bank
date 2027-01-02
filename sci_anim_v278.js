/* ============================================================
 * SCI_ANIM v2.78 —— 压轴挑战（今日压轴 / 限时挑战）
 * 题库：AXIOMS（构建期注入，每题带分阶段拆解卡与母题模型挂靠）
 * 两种模式：今日压轴（按日期种子固定 2 题）/ 限时挑战（3 题 10 分钟倒计时）
 * 答题 → 解析（含一题多解）→ 分阶段拆解（引导问题逐步揭示）→ 对照母题模型
 * 记录存 localStorage（不对孩子排名，只与自己比）
 * ============================================================ */
(function () {
  'use strict';
  if (!window.SCI_ANIM) return;
  var A = window.SCI_ANIM;
  var QS = [{"id":"phy-a1","sub":"physics","stage":"初中","tag":"电学 · 动态电路","src":"中考电学压轴经典结构（真题改编）","stem":"电源电压 6V 保持不变，定值电阻 R₁=10Ω 与滑动变阻器 R（0~20Ω）串联。移动滑片，R₁ 的电功率变化范围是多少？","opts":["0.4~3.6 W","0.6~3.6 W","1.2~3.6 W","0.4~6.0 W"],"a":0,"why":"R=0 时电流最大：P₁max=U²/R₁=36/10=3.6W；R=20Ω 时 I=6/30=0.2A，P₁min=I²R₁=0.04×10=0.4W。范围 0.4~3.6W。","stages":[["R₁ 的功率什么时候最大？","电流最大时（R=0），用 P=U²/R₁ 直接算"],["最小值出现在哪？","R 全部接入时分压最多、电流最小：先 I=U/R总，再 P=I²R₁"]],"model":"phy-j94"},{"id":"phy-a2","sub":"physics","stage":"初中","tag":"电学 · 电表分析","src":"中考电学压轴经典结构（真题改编）","stem":"电源 9V，R₀=6Ω 与 R=3Ω 串联，电压表并在 R₀ 两端。电压表示数是多少？","opts":["3 V","6 V","9 V","4.5 V"],"a":1,"why":"R总=9Ω，I=9/9=1A，U₀=IR₀=6V。电压表测 R₀，读数 6V。","stages":[["电流表在哪、电压表测谁？","电压表当断路拆掉看结构：R₀ 与 R 串联，表测 R₀"],["先用哪个公式？","R总=R₀+R → I=U/R总 → U₀=IR₀"]],"model":"phy-ohm"},{"id":"phy-a3","sub":"physics","stage":"初中","tag":"浮力 · 称重法","src":"中考浮力综合经典结构（真题改编）","stem":"物体在空气中弹簧测力计示数 4N，浸没水中示数 3N。物体的密度是多少？","opts":["4×10³ kg/m³","3×10³ kg/m³","1.33×10³ kg/m³","0.8×10³ kg/m³"],"a":0,"why":"F浮=4−3=1N → V排=F浮/(ρ水g)=1/(1000×10)=10⁻⁴m³=100cm³；m=G/g=0.4kg → ρ=m/V=4000 kg/m³。","stages":[["先求什么？","F浮=G−F示=1N，这是全部的入口"],["密度怎么拼出来？","m=G/g、V=V排=F浮/(ρ水g)，ρ=m/V = (G/F浮)·ρ水"]],"model":"phy-j63"},{"id":"phy-a4","sub":"physics","stage":"初中","tag":"机械 · 滑轮组效率","src":"中考机械效率经典结构（真题改编）","stem":"滑轮组由 3 段绳承担物重，物重 120N，动滑轮重 12N（不计摩擦与绳重）。机械效率是多少？","opts":["约 91%","约 83%","约 95%","100%"],"a":0,"why":"F=(G+G动)/3=44N；η=W有/W总=Gh/(Fs)=G/(3F)=120/132≈90.9%。","stages":[["有用功、总功分别是什么？","W有=Gh；W总=Fs=F·3h"],["约分后剩下什么？","η=G/(nF)=G/(G+G动)"]],"model":"phy-j75"},{"id":"phy-a5","sub":"physics","stage":"初中","tag":"力学 · 多过程","src":"中考力学压轴经典结构（真题改编）","stem":"质量 10kg 的物体静止在水平面上，动摩擦因数 0.4（g=10N/kg）。用 60N 水平拉力拉 2s 后撤去，物体还能继续滑行，全过程总位移是多少？","opts":["6 m","4 m","8 m","5 m"],"a":0,"why":"拉力段：a₁=(60−40)/10=2m/s²，2s 末 v=4m/s，s₁=½×2×4=4m；撤力后 a₂=μg=4m/s²，滑行 s₂=v²/(2a₂)=16/8=2m。总位移 6m。","stages":[["分几段？每段受力什么变了？","两段：拉力段合力 20N，撤力后只有摩擦力"],["衔接点是什么量？","撤力瞬间的速度 4m/s 是减速段的初速度"]],"model":"phy-s12"},{"id":"phy-a6","sub":"physics","stage":"初中","tag":"压强 · 柱体切割","src":"中考压强经典结构（真题改编）","stem":"棱长 0.1m 的实心正方体（密度 2×10³ kg/m³）放在水平地面上。沿水平方向切去一半高度后，它对地面的压强是多少？","opts":["1000 Pa","2000 Pa","500 Pa","4000 Pa"],"a":0,"why":"原压强 p=ρgh=2000×10×0.1=2000Pa；水平切去一半：h 减半、ρ 与 g 不变 → p′=ρg(h/2)=1000Pa（柱体压强与底面积无关）。","stages":[["切去一半什么变了什么没变？","高度减半，密度不变 → 直接用柱体公式 p=ρgh"],["为什么与底面积无关？","F=mg=ρShg，除以 S 得 p=ρgh"]],"model":"phy-j55"},{"id":"phy-a7","sub":"physics","stage":"初中","tag":"电热 · 高低温挡","src":"中考电热综合经典结构（真题改编）","stem":"电热器只有 R₁ 接入时为加热挡，功率 880W（220V）；保温挡串联 R₂，功率降为加热的 1/10。R₂ 是多少？","opts":["495 Ω","550 Ω","605 Ω","55 Ω"],"a":0,"why":"R₁=U²/P₁=220²/880=55Ω；保温功率 88W → R总=U²/P₂=220²/88=550Ω → R₂=550−55=495Ω。","stages":[["两个挡位的电路结构差在哪？","保温多串了一个电阻，总电阻变大功率变小"],["功率比怎么变成电阻比？","P=U²/R，电压不变 → P 与 R 成反比：R总=10R₁"]],"model":"phy-power"},{"id":"phy-a8","sub":"physics","stage":"初中","tag":"浮沉 · 密度比较","src":"中考浮沉经典结构（真题改编）","stem":"同一个小球在甲液体中漂浮（露出体积 1/5），在乙液体中恰好悬浮。两液体密度之比 ρ甲:ρ乙 是多少？","opts":["5:4","4:5","1:1","2:1"],"a":0,"why":"漂浮：F浮=G → ρ甲×(4/5)V=ρ球V → ρ球=0.8ρ甲；悬浮：ρ乙=ρ球。故 ρ甲=1.25ρ乙 → 5:4。","stages":[["两种状态各用什么条件？","漂浮 F浮=G 且 V排=4/5V；悬浮 F浮=G 且 V排=V"],["小球密度是桥梁","ρ球 分别用两种液体表示，再求比"]],"model":"phy-j65"},{"id":"phy-b1","sub":"physics","stage":"高中","tag":"传送带","src":"高考传送带经典结构（真题改编）","stem":"水平传送带以 2m/s 顺时针匀速转动，长 4m，动摩擦因数 0.5（g=10）。物块无初速轻放左端，到达右端需多长时间？","opts":["2.2 s","2.0 s","2.4 s","1.6 s"],"a":0,"why":"加速 a=μg=5m/s²，达 2m/s 需 0.4s、位移 0.4m<4m；共速后无相对滑动趋势 → 匀速 3.6/2=1.8s。总 2.2s。","stages":[["物块会一直加速吗？","算出共速位移 0.4m < 带长 → 先加速后匀速"],["共速后为什么不再加速？","速度相同无相对运动趋势，摩擦力消失"]],"model":"phy-s12"},{"id":"phy-b2","sub":"physics","stage":"高中","tag":"功能关系","src":"高考功能经典结构（真题改编）","stem":"滑块从高 2m 的光滑弧面静止滑下，进入动摩擦因数 0.2 的水平面继续滑行。滑行距离是多少？","opts":["10 m","8 m","5 m","20 m"],"a":0,"why":"全程动能定理（水平段末速度为 0）：mgh − μmg·s = 0 → s = h/μ = 10m。","stages":[["选哪个过程列式最省？","从起点到最终停下，全程动能定理一次搞定"],["质量去哪了？","mgh 与 μmgs 都含 mg，约掉 — 与质量无关"]],"model":"phy-kinetic"},{"id":"phy-b3","sub":"physics","stage":"高中","tag":"天体 · 轨道速度","src":"高考天体经典结构（真题改编）","stem":"近地卫星的线速度约 7.9 km/s。轨道半径为 2R（R 为地球半径）的卫星线速度约是多少？","opts":["5.6 km/s","7.9 km/s","3.95 km/s","11.2 km/s"],"a":0,"why":"v=√(GM/r)，r 变为 2 倍 → v 变为 1/√2 倍：7.9/1.414≈5.6 km/s。","stages":[["哪些量不变？","GM 不变（同一中心天体）"],["v 与 r 的定量关系？","v=√(GM/r) → v∝1/√r"]],"model":""},{"id":"phy-b4","sub":"physics","stage":"高中","tag":"电磁感应","src":"高考电磁感应经典结构（真题改编）","stem":"水平导轨上长 1m 的导体棒垂直匀速运动（v=2m/s），B=1T，回路电阻 1Ω（其余电阻不计）。棒受到的安培力是多少？","opts":["2 N","4 N","1 N","8 N"],"a":0,"why":"E=BLv=2V → I=E/R=2A → F=BIL=2N。（自检：P=Fv=4W=E²/R=4W ✓）","stages":[["链条顺序是什么？","运动→E=BLv→I=E/R→F=BIL"],["用什么自检？","安培力功率 = 电功率（能量守恒）"]],"model":"phy-faraday"},{"id":"phy-b5","sub":"physics","stage":"高中","tag":"动量 · 碰撞","src":"高考动量经典结构（真题改编）","stem":"质量 2kg 的小球以 3m/s 撞上静止的 1kg 小球，碰后粘在一起。碰撞中损失的机械能是多少？","opts":["3 J","6 J","9 J","0 J"],"a":0,"why":"动量守恒：v=2×3/3=2m/s。ΔE=½×2×9 − ½×3×4 = 9−6 = 3J。","stages":[["守恒的是什么、损失的是什么？","动量守恒；机械能因「粘在一起」（完全非弹性）损失最大"],["先求什么？","共同速度 → 再算动能差"]],"model":"phy-momentum"},{"id":"phy-b6","sub":"physics","stage":"高中","tag":"交流电","src":"高考交流电经典结构（真题改编）","stem":"正弦交流电压有效值 220V、频率 50Hz。峰值和周期分别是多少？","opts":["311 V、0.02 s","220 V、0.02 s","311 V、0.05 s","440 V、0.02 s"],"a":0,"why":"峰值=√2×有效值=311V；T=1/f=0.02s。","stages":[["有效值与峰值谁大？","峰值是有效值的 √2 倍"],["周期怎么求？","T=1/f"]],"model":"phy-ac"},{"id":"phy-b7","sub":"physics","stage":"高中","tag":"板块模型","src":"高考板块经典结构（真题改编）","stem":"光滑水平面上静止木板 M=2kg，物块 m=1kg 以 3m/s 滑上木板（μ=0.2，g=10，板足够长）。两者最终共同速度是多少？","opts":["1 m/s","1.5 m/s","2 m/s","0.5 m/s"],"a":0,"why":"地面光滑 → 系统动量守恒：1×3=(1+2)v → v=1m/s。（摩擦力是内力，不改变系统总动量）","stages":[["系统受不受外力？","地面光滑 → 动量守恒直接用"],["摩擦力去哪了？","内力做功只把动能转为热量，不改总动量"]],"model":"phy-j52"},{"id":"math-a1","sub":"math","stage":"初中","tag":"二次函数 · 利润最值","src":"中考二次函数应用经典结构（真题改编）","stem":"商品进价 20 元，售价 x 元时销量为 (300−10x) 件。售价定为多少时利润最大？最大利润是多少？","opts":["25 元、250 元","30 元、500 元","25 元、500 元","20 元、1000 元"],"a":0,"why":"W=(x−20)(300−10x)=−10(x−25)²+250（顶点式）→ x=25 时 W 最大 250 元。","stages":[["利润的函数关系？","单件利润×销量=(x−20)(300−10x)"],["怎么快速求最值？","配成顶点式或用 x=−b/2a，注意对称轴 x=25 恰在范围内"]],"model":"math-quad","alt":"另解（对称轴视角）：W=−10x²+500x−6000，对称轴 x=−500/(2×(−10))=25，直接得最大值点。"},{"id":"math-a2","sub":"math","stage":"初中","tag":"圆 · 垂径定理","src":"中考圆综合经典结构（真题改编）","stem":"⊙O 中弦 AB=8，圆心 O 到 AB 的距离为 3。弓形的高（弧中点到弦的距离）是多少？","opts":["2","1","5","4"],"a":0,"why":"R=√(3²+4²)=5（半径）；弓形高 = R − 3 = 2。","stages":[["先求半径还是先求高？","垂径定理：半弦 4、弦心距 3、半径构成直角三角形"],["「弓形高」的几何意义？","半径减弦心距"]],"model":"math-conic"},{"id":"math-a3","sub":"math","stage":"初中","tag":"二次函数 · 图像信息","src":"中考抛物线经典结构（真题改编）","stem":"抛物线 y=x²−2x−3 与 x 轴交于 A、B（A 在左），顶点为 C。△ABC 的面积是多少？","opts":["8","4","6","12"],"a":0,"why":"令 y=0：x=−1、3 → AB=4；顶点 C(1,−4) → 高 4。S=½×4×4=8。","stages":[["底 AB 怎么求？","令 y=0 解方程得两交点"],["顶点即高","配方 y=(x−1)²−4，|−4| 为高"]],"model":"math-quad"},{"id":"math-a4","sub":"math","stage":"初中","tag":"反比例 · 交点","src":"中考函数交点经典结构（真题改编）","stem":"反比例函数 y=k/x 与一次函数 y=x+2 交于点 A(x, 3)。k 是多少？","opts":["3","2","6","1"],"a":0,"why":"A 在直线上：3=x+2 → x=1；A 也在双曲线上：k=xy=3×1=3。","stages":[["两个条件怎么用？","交点同时满足两个解析式"],["先解谁？","直线方程先解出 x，再代回反比例"]],"model":"math-inverse"},{"id":"math-a5","sub":"math","stage":"初中","tag":"圆 · 内切圆","src":"中考几何综合经典结构（真题改编）","stem":"Rt△ABC 中 ∠C=90°，AC=3、BC=4。内切圆半径是多少？","opts":["1","1.5","2","0.5"],"a":0,"why":"斜边 5；直角三角形内切圆半径 r=(a+b−c)/2=(3+4−5)/2=1。","stages":[["勾股先求斜边","3-4-5 直角三角形"],["内切圆半径公式怎么来的？","面积法：S=rs → r=S/s=6/6=1"]],"model":"math-conic","alt":"另解（面积法通解，不背公式）：S=½×3×4=6，周长 s=(3+4+5)/2=6，r=S/s=1。"},{"id":"math-a6","sub":"math","stage":"初中","tag":"概率 · 树状图","src":"中考概率经典结构（真题改编）","stem":"袋中 2 个红球 1 个白球，随机摸两次（不放回）。两次都是红球的概率是多少？","opts":["1/3","4/9","1/2","2/9"],"a":0,"why":"第一次红 2/3 × 第二次红 1/2 = 1/3。","stages":[["放回还是不放回？","不放回 → 第二次红球剩 1 个、总数剩 2"],["为什么不是 4/9？","4/9 是放回情形（2/3×2/3），陷阱在这"]],"model":"jm-probability"},{"id":"math-a7","sub":"math","stage":"初中","tag":"相似 · 测高","src":"中考相似应用经典结构（真题改编）","stem":"同一时刻 2m 标杆影长 1.5m，楼影长 30m。楼高是多少？","opts":["40 m","30 m","45 m","22.5 m"],"a":0,"why":"同一时刻物高与影长成比例：h/30=2/1.5 → h=40m。","stages":[["为什么可以成比例？","太阳光平行照射 → 相似三角形"],["列比例时分清对应边","物高对物高、影长对影长"]],"model":"math-similar"},{"id":"math-a8","sub":"math","stage":"初中","tag":"二次函数 · 待定系数","src":"中考抛物线经典结构（真题改编）","stem":"抛物线 y=x²+bx+c 与 x 轴交于 (1,0)、(3,0)。b+c 等于多少？","opts":["−1","−7","1","7"],"a":0,"why":"交点式 y=(x−1)(x−3)=x²−4x+3 → b=−4, c=3 → b+c=−1。","stages":[["普通代入还是交点式？","已知两根 → 交点式最快"],["别漏符号","b+c=−4+3=−1"]],"model":"math-quad"},{"id":"math-b1","sub":"math","stage":"高中","tag":"数列 · 递推","src":"高考数列经典结构（真题改编）","stem":"a₁=1，a_{n+1}=2aₙ+1。前 5 项和 S₅ 是多少？","opts":["57","62","31","63"],"a":0,"why":"aₙ=2ⁿ−1（待定系数：a_{n+1}+1=2(aₙ+1)）；S₅=(2+4+8+16+32)−5=57。","stages":[["递推怎么标准化？","两边加 1：a_{n+1}+1=2(aₙ+1) → 等比"],["求和别忘了减 5","每项都是 2ⁿ−1，先求等比和再减项数"]],"model":"m99-seq-recur","alt":"另解：S₅=2S₄+5（由递推累加），Sₙ 满足 Sₙ=2S_{n−1}+n，逐项迭代同样得 57。"},{"id":"math-b2","sub":"math","stage":"高中","tag":"直线与圆 · 弦长","src":"高考解析几何经典结构（真题改编）","stem":"圆 x²+y²=4 与直线 y=x+√2 相交。弦长是多少？","opts":["2√3","√6","2√2","4"],"a":0,"why":"弦心距 d=√2/√2=1；弦长=2√(R²−d²)=2√3。","stages":[["求弦长用哪个工具？","几何法：弦心距 + 半径 → 半弦 = √(R²−d²)"],["点线距公式别算错","d=|0−0+√2|/√2=1"]],"model":"jm-circle-position","alt":"另解（代数法）：联立消 y 得 2x²+2√2x−2=0，x₁+x₂=−√2、x₁x₂=−1 → |x₁−x₂|=√(x₁+x₂)²−4x₁x₂=√6 → 弦长=√(1+k²)·√6=2√3。几何法更快。"},{"id":"math-b3","sub":"math","stage":"高中","tag":"导数 · 闭区间最值","src":"高考导数经典结构（真题改编）","stem":"f(x)=x³−3x 在 [−2,3] 上的最大值是多少？","opts":["18","2","−2","16"],"a":0,"why":"f′=3x²−3=0 → x=±1；比较端点与极值：f(−2)=−2、f(−1)=2、f(1)=−2、f(3)=18 → 最大 18。","stages":[["驻点在哪？","f′=3(x²−1) → x=±1"],["必须比较所有候选点","端点 −2、3 与极值点 −1、1 四个值全算，最大者胜"]],"model":"math-extrema"},{"id":"math-b4","sub":"math","stage":"高中","tag":"椭圆 · 焦点三角形","src":"高考圆锥曲线经典结构（真题改编）","stem":"椭圆 x²/25 + y²/16 = 1 上一点 P，使 ∠F₁PF₂=90°。△PF₁F₂ 的面积是多少？","opts":["16","9","25","20"],"a":0,"why":"直角时 PF₁²+PF₂²=4c²=36；又 PF₁+PF₂=2a=10 → (PF₁+PF₂)²=100=36+2PF₁·PF₂ → PF₁·PF₂=32；S=½×32=16。","stages":[["定义给的是「和」，直角给的是「平方和」","两式联立解出 PF₁·PF₂"],["面积公式用哪个？","S=½·PF₁·PF₂·sin90°"]],"model":"m99-analytic-focal-tri"},{"id":"math-b5","sub":"math","stage":"高中","tag":"立体几何 · 线面角","src":"高考立体几何经典结构（真题改编）","stem":"棱长 1 的正方体中，体对角线 AC₁ 与底面 ABCD 所成角的正弦值是多少？","opts":["√3/3","√2/2","1/2","√3/2"],"a":0,"why":"对角线长 √3，在底面的射影是 AC=√2 → cosθ=√2/√3 → sinθ=√(1−2/3)=1/√3=√3/3。","stages":[["线面角的定义？","斜线与其在面内射影的夹角"],["先算三段长","对角线 √3、射影 √2、高 1 — 勾股自洽"]],"model":"m99-solid-line-plane"},{"id":"math-b6","sub":"math","stage":"高中","tag":"概率 · 贝叶斯","src":"高考概率经典结构（真题改编）","stem":"某病发病率 1%，检测灵敏度 99%（有病检出率），健康人误报率 5%。某人检测呈阳性，他真患病的概率约是多少？","opts":["约 16.7%","99%","50%","5%"],"a":0,"why":"P(病|阳)=0.01×0.99 / (0.01×0.99 + 0.99×0.05) = 0.0099/0.0594 ≈ 16.7%。「检测很准」≠「阳性就得病」——分母里健康人的基数太大。","stages":[["分母是什么？","所有阳性的人 = 真阳性 + 假阳性"],["为什么直觉会错？","健康人基数是病人的 99 倍，5% 误报的绝对数远超真阳性"]],"model":"m99-prob-bayes"},{"id":"math-b7","sub":"math","stage":"高中","tag":"三角 · 化简求值","src":"高考三角经典结构（真题改编）","stem":"f(x)=2sin x·cos x + 2cos²x − 1 的最大值是多少？","opts":["√2","2","1","√2/2"],"a":0,"why":"f=sin2x+cos2x=√2·sin(2x+π/4) → 最大 √2。","stages":[["降幂与二倍角","2sin·cos=sin2x；2cos²−1=cos2x"],["辅助角合并","a sinθ+b cosθ=√(a²+b²)·sin(θ+φ)"]],"model":"m99-trig-transform"},{"id":"chem-a1","sub":"chemistry","stage":"初中","tag":"溶解度 · 计算","src":"中考溶液经典结构（真题改编）","stem":"t℃ 时 KNO₃ 的溶解度为 36g。该温度下 KNO₃ 饱和溶液的溶质质量分数是多少？","opts":["约 26.5%","36%","约 21.4%","30%"],"a":0,"why":"饱和溶液质量分数 = S/(100+S)=36/136≈26.5%。「36%」是把分母当成水的经典陷阱。","stages":[["溶解度的含义","100g 水里最多溶 36g → 溶液是 136g"],["质量分数的分母是溶液","不是水！"]],"model":"chem-j-solubility"},{"id":"chem-a2","sub":"chemistry","stage":"初中","tag":"方程式 · 计算","src":"中考化学计算经典结构（真题改编）","stem":"用 CO 完全还原 16g Fe₂O₃，最多得到铁多少克？","opts":["11.2 g","8.4 g","12.8 g","16 g"],"a":0,"why":"Fe₂O₃→2Fe：160 → 112，16g → 11.2g（比例 112/160=0.7）。","stages":[["写对关系式","Fe₂O₃ ~ 2Fe，相对质量 160 : 112"],["列比例即可","16×112/160=11.2g，不需要 CO 的量"]],"model":""},{"id":"chem-a3","sub":"chemistry","stage":"初中","tag":"推断 · 框图","src":"中考推断经典结构（真题改编）","stem":"紫黑色固体 A 受热分解产生使带火星木条复燃的气体 B；黑色固体 C 与 B 反应生成使澄清石灰水变浑浊的气体 D。D 是什么？","opts":["CO₂","H₂","O₂","CO"],"a":0,"why":"A=KMnO₄（紫黑色）→ B=O₂；C=碳（黑色）；D=CO₂（使石灰水变浑浊）。","stages":[["抓特征颜色与特征反应","紫黑色固体=高锰酸钾；复燃=氧气；石灰水浑浊=CO₂"],["链条顺推","A→B→(C+B)→D 逐个确认"]],"model":""},{"id":"chem-a4","sub":"chemistry","stage":"初中","tag":"金属 · 酸反应图像","src":"中考金属活动性经典结构（真题改编）","stem":"等质量的镁片和锌片分别与足量稀硫酸反应，产生氢气的质量随时间变化的图像（横轴时间、纵轴氢气质量）。哪个平台更高、斜率更大？","opts":["Mg 平台更高、斜率更大","Zn 平台更高","两平台一样高","无法判断"],"a":0,"why":"等质量时 Mg（24）产氢 2/24，Zn（65）产氢 2/65 → Mg 多；Mg 更活泼 → 速率快、斜率大。","stages":[["平台高度由什么定？","等质量金属产氢量 = 质量×(2/相对原子质量)，Mg 的相对原子质量小 → 平台高"],["斜率由什么定？","活动性 → Mg 强 → 反应快"]],"model":""},{"id":"chem-a5","sub":"chemistry","stage":"初中","tag":"中和 · pH 曲线","src":"中考酸碱综合经典结构（真题改编）","stem":"向 NaOH 溶液中滴加稀盐酸至恰好完全中和。滴有酚酞的溶液颜色如何变化？","opts":["红色逐渐褪为无色","无色逐渐变红","红色变为蓝色","一直红色"],"a":0,"why":"碱中酚酞为红，中和后呈中性（后为酸性）→ 酚酞无色。褪色瞬间即中和点。","stages":[["起点和终点各是什么性？","起点碱（红）→ 终点中性（无色）"],["褪色时溶液是什么性？","恰好中和 pH=7；继续滴则变酸性，颜色不变"]],"model":"jc-neutralization"},{"id":"chem-a6","sub":"chemistry","stage":"初中","tag":"混合物 · 计算","src":"中考混合计算经典结构（真题改编）","stem":"Na₂CO₃ 与 NaHCO₃ 混合物 20g，加热至质量不再减少，固体减轻 6.2g（2NaHCO₃→Na₂CO₃+H₂O↑+CO₂↑）。原混合物中 NaHCO₃ 的质量是多少？","opts":["16.8 g","3.2 g","6.2 g","13.6 g"],"a":0,"why":"减轻的 6.2g 是逸出的 H₂O+CO₂：168 份 NaHCO₃ 减重 62 份 → m(NaHCO₃)=168/62×6.2=16.8g。","stages":[["谁在分解、减轻的是什么？","只有 NaHCO₃ 分解，减重=气体逸出量"],["找对比例关系","m(减重) : m(NaHCO₃)=62 : 168"]],"model":""},{"id":"chem-a7","sub":"chemistry","stage":"初中","tag":"实验 · 误差分析","src":"中考配制溶液经典结构（真题改编）","stem":"配制一定质量分数的 NaCl 溶液时，量取水时俯视读数。所配溶液的质量分数如何？","opts":["偏大","偏小","不变","无法确定"],"a":0,"why":"俯视读数：实际水量偏少（读数偏大）→ 溶剂少 → 质量分数偏大。","stages":[["俯视看进去刻度线在哪？","视线向下 → 读出的数比实际大 → 实际取水偏少"],["溶质不变时","水少 → 分母小 → 浓度大"]],"model":""},{"id":"chem-a8","sub":"chemistry","stage":"初中","tag":"金属 · 滤渣滤液","src":"中考金属综合经典结构（真题改编）","stem":"向 Cu(NO₃)₂ 与 AgNO₃ 的混合溶液中加入适量铁粉，充分反应后过滤。滤渣中一定含有什么？","opts":["Ag","Cu","Fe","Ag 和 Cu"],"a":0,"why":"活动性 Fe>Cu>Ag：Fe 先置换 Ag（最弱），「适量」无法保证 Fe 有剩余去置换 Cu → 滤渣一定含 Ag，可能含 Cu，可能含 Fe。","stages":[["置换顺序谁优先？","先置换活动性最弱的金属离子（Ag⁺）"],["「适量」意味着什么？","不能保证把 Cu 也置换完 → 滤渣成分「一定 + 可能」分层作答"]],"model":""},{"id":"chem-a9","sub":"chemistry","stage":"初中","tag":"检验 · 碳酸根","src":"中考检验经典结构（真题改编）","stem":"证明某无色溶液中含有 CO₃²⁻，应选用的试剂组合是？","opts":["稀盐酸和澄清石灰水","酚酞试液","石蕊试液","氢氧化钠溶液"],"a":0,"why":"加稀盐酸产生气体，气体使石灰水变浑浊 → 证明 CO₃²⁻（两步验证排除其它产气干扰）。","stages":[["只加酸够吗？","产生气体未必是 CO₂（如活泼金属产 H₂）→ 要用石灰水确认"],["指示剂为什么不行？","酚酞只证明碱性，碳酸氢盐也显碱性，不特异"]],"model":""},{"id":"chem-a10","sub":"chemistry","stage":"初中","tag":"计算 · 杂质判断","src":"中考化学计算经典结构（真题改编）","stem":"5.6g 纯铁与足量稀硫酸反应产生 0.2g H₂。5.6g 某铁样品反应只产生 0.18g H₂。杂质可能是？","opts":["Cu","Mg","Na","Al"],"a":0,"why":"产氢能力（每克产 H₂）：Fe=2/56，Mg=2/24、Na=2/23、Al=2/18 都比 Fe 高 → 混入这些氢会更多；Cu 不产氢 → 氢变少。杂质可能是 Cu（或产氢能力弱于铁的金属如 Zn）。","stages":[["先算纯铁的基准","56g Fe → 2g H₂，5.6g → 0.2g"],["「氢变少」指向什么杂质？","不产氢或每克产氢低于铁的金属"]],"model":""}];

  var CSS = ''
    + '.ax-sub{font-size:12px;color:#7a869c;font-weight:600}'
    + '.ax-card{background:#fff;border:1px solid #e3e9f3;border-radius:12px;padding:14px 16px}'
    + '.ax-tag{display:inline-block;background:#fdece6;color:#b0451f;border-radius:99px;padding:2px 10px;font-size:11.5px;font-weight:800;margin-right:6px}'
    + '.ax-src{display:inline-block;background:#eef2f8;color:#5a6478;border-radius:99px;padding:2px 10px;font-size:11px}'
    + '.ax-stem{font-size:15px;line-height:1.8;color:#1f2a3d;margin:10px 0 12px;white-space:pre-wrap}'
    + '.ax-opts{display:flex;flex-direction:column;gap:8px}'
    + '.ax-opt{border:1.5px solid #d8e0ee;background:#f8fafd;border-radius:10px;padding:10px 12px;font-size:14px;color:#1f2a3d;text-align:left;cursor:pointer;line-height:1.5}'
    + '.ax-opt:hover{border-color:#3b82f6;background:#eef4ff}'
    + '.ax-opt.ok{border-color:#2e9e5b;background:#eaf7ee;font-weight:700}'
    + '.ax-opt.bad{border-color:#e05252;background:#fdeeee}'
    + '.ax-opt:disabled{cursor:default}'
    + '.ax-btn{border:none;border-radius:10px;padding:9px 16px;font-size:14px;font-weight:700;cursor:pointer;background:#3b82f6;color:#fff}'
    + '.ax-btn.ghost{background:#eef2f8;color:#33415e}'
    + '.ax-btn.warn{background:#fff7e6;color:#9a6b00;border:1px solid #f0d9a0}'
    + '.ax-btn:disabled{opacity:.5;cursor:default}'
    + '.ax-fb{border-radius:10px;padding:10px 12px;font-size:13.5px;line-height:1.75;margin-top:10px;white-space:pre-wrap}'
    + '.ax-fb.ok{background:#eaf7ee;border:1px solid #bfe6cb;color:#186a34}'
    + '.ax-fb.bad{background:#fdeeee;border:1px solid #f2c1c1;color:#a13232}'
    + '.ax-stage{background:#f4f7fc;border:1px dashed #c9d4e6;border-radius:10px;padding:9px 12px;font-size:13px;color:#33415e;line-height:1.7;margin-top:8px}'
    + '.ax-stage b{color:#b0451f}'
    + '.ax-alt{background:#f7f3fc;border:1px solid #d9c9ee;border-radius:10px;padding:9px 12px;font-size:13px;color:#4a3573;line-height:1.7;margin-top:8px}'
    + '.ax-meta{font-size:12.5px;color:#7a869c;display:flex;gap:14px;flex-wrap:wrap;align-items:center}'
    + '.ax-timer{font-weight:800;color:#b0451f}'
    + '.ax-modes{display:flex;flex-direction:column;gap:10px;margin-top:8px}'
    + '.ax-mode{border:1.5px solid #d8e0ee;background:#f8fafd;border-radius:12px;padding:14px;text-align:left;cursor:pointer;line-height:1.6}'
    + '.ax-mode:hover{border-color:#3b82f6;background:#eef4ff}'
    + '.ax-mode h4{margin:0 0 4px;font-size:15px;color:#1f2a3d}'
    + '.ax-mode p{margin:0;font-size:13px;color:#7a869c}'
    + '.ax-badge{display:inline-block;background:#fff3cd;color:#8a6d00;border-radius:99px;padding:3px 12px;font-size:13px;font-weight:800;margin-top:8px}';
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
  function stats() { return lsGet('V278_AX') || { solved: 0, right: 0, streak: 0, best: 0 }; }

  /* 学段过滤：按档案学段优先，不足则全池 */
  function poolFor() {
    var p = window.ENGINE && window.ENGINE.activeProfile ? window.ENGINE.activeProfile() : null;
    if (p && p.stage) {
      var same = QS.filter(function (q) { return q.stage === p.stage; });
      if (same.length >= 6) return same;
    }
    return QS;
  }
  function shuffle(arr, seed) {
    for (var i = arr.length - 1; i > 0; i--) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      var j = seed % (i + 1), t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function subName(s2) { return { physics: '物理', math: '数学', chemistry: '化学' }[s2] || s2; }

  /* ---------- 浮层 ---------- */
  var X = null;
  function makeRoot(title) {
    var old = document.getElementById('ax-root');
    if (old) old.remove();
    ensureStyle();
    var r = document.createElement('div');
    r.id = 'ax-root';
    r.className = 'sa-root on';
    r.innerHTML = '<div class="sa-back"></div>'
      + '<div class="sa-panel" role="dialog" aria-modal="true">'
      + '<div class="sa-head"><div class="sa-title">' + esc(title) + '</div>'
      + '<button class="sa-x" type="button">✕ 结束</button></div>'
      + '<div class="sa-body" style="grid-template-columns:1fr;max-width:760px;margin:0 auto;width:100%">'
      + '<div id="ax-main"></div></div></div>';
    document.body.appendChild(r);
    r.querySelector('.sa-back').addEventListener('click', function () { stopTimer(); r.remove(); X = null; });
    r.querySelector('.sa-x').addEventListener('click', function () { stopTimer(); r.remove(); X = null; });
    return r;
  }
  function mainOf() { return document.querySelector('#ax-main'); }
  function stopTimer() { if (X && X.timer) { clearInterval(X.timer); X.timer = null; } }

  function axiom() { renderMenu(); }
  function renderMenu() {
    stopTimer();
    var pool = poolFor();
    var st = stats();
    var r = makeRoot('🏆 压轴挑战');
    var m = mainOf();
    m.innerHTML = '<div class="ax-card">'
      + '<div class="ax-meta">当前题池 <b>' + pool.length + '</b> 道压轴 · 累计答对 <b>' + st.right + '</b>/' + st.solved + ' · 最佳连对 <b>' + (st.best || 0) + '</b></div>'
      + '<div class="ax-modes">'
      + '<button type="button" class="ax-mode" data-ax-mode="daily"><h4>📌 今日压轴</h4><p>每天固定 2 道（物理+数学/化学轮换），做完当天不变 — 细水长流不贪多</p></button>'
      + '<button type="button" class="ax-mode" data-ax-mode="timed"><h4>⏱ 限时挑战</h4><p>随机 3 道 · 10 分钟倒计时 — 模拟考场节奏</p></button>'
      + '</div>'
      + '<div style="margin-top:10px;font-size:12.5px;color:#7a869c">每题答完可打开「分阶段拆解卡」——先自己想，卡住了再看引导；最后对照母题动画模型把过程走一遍。</div>'
      + '</div>';
    m.querySelectorAll('[data-ax-mode]').forEach(function (b) {
      b.addEventListener('click', function () { start(b.dataset.axMode); });
    });
  }
  function start(mode) {
    var pool = poolFor();
    var d = new Date(), seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var qs;
    if (mode === 'daily') {
      /* 今日压轴：日期种子抽 2 题，学科尽量不同 */
      var bag = shuffle(pool.slice(), seed);
      qs = [bag[0]];
      for (var i = 1; i < bag.length && qs.length < 2; i++) {
        if (bag[i].sub !== qs[0].sub) qs.push(bag[i]);
      }
      if (qs.length < 2) qs.push(bag[1]);
    } else {
      qs = shuffle(pool.slice(), (seed ^ 0x5f5f) + (Date.now() & 0xffff)).slice(0, 3);
    }
    X = { mode: mode, qs: qs, i: 0, right: 0, usedHints: 0, t0: Date.now(), left: mode === 'timed' ? 600 : 0, timer: null };
    if (mode === 'timed') {
      X.timer = setInterval(function () {
        if (!X || !document.getElementById('ax-root')) { stopTimer(); return; }
        X.left -= 1;
        var t = document.getElementById('ax-timer');
        if (t) t.textContent = '⏱ 剩余 ' + Math.floor(X.left / 60) + ':' + ('0' + X.left % 60).slice(-2);
        if (X.left <= 0) { stopTimer(); renderSummary(true); }
      }, 1000);
    }
    var r = makeRoot(mode === 'daily' ? '📌 今日压轴' : '⏱ 限时挑战');
    renderQ();
  }
  function renderQ() {
    if (!X) return;
    if (X.i >= X.qs.length) { renderSummary(false); return; }
    var q = X.qs[X.i], st = stats();
    var m = mainOf();
    m.innerHTML = '<div class="ax-card">'
      + '<div class="ax-meta"><span class="ax-tag">' + esc(subName(q.sub)) + ' · ' + esc(q.tag) + '</span><span class="ax-src">' + esc(q.src) + '</span>'
      + '<span>第 ' + (X.i + 1) + ' / ' + X.qs.length + ' 题</span>'
      + (X.mode === 'timed' ? '<span class="ax-timer" id="ax-timer">⏱ 剩余 ' + Math.floor(X.left / 60) + ':' + ('0' + X.left % 60).slice(-2) + '</span>' : '')
      + '<span>连对 ' + (st.streak || 0) + '</span></div>'
      + '<div class="ax-stem">' + esc(q.stem) + '</div>'
      + '<div class="ax-opts">'
      + q.opts.map(function (t, k) { return '<button type="button" class="ax-opt" data-ax-opt="' + k + '"><b>' + 'ABCD'[k] + '</b>　' + esc(t) + '</button>'; }).join('')
      + '</div>'
      + '<div id="ax-fb"></div>'
      + '<div id="ax-extra"></div>'
      + '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">'
      + '<button type="button" class="ax-btn ghost" id="ax-stages" style="display:none">🧩 分阶段拆解</button>'
      + (q.model ? '<button type="button" class="ax-btn warn" id="ax-model" style="display:none">🔍 对照母题模型</button>' : '')
      + '<button type="button" class="ax-btn" id="ax-next" style="display:none">' + (X.i + 1 >= X.qs.length ? '🏁 看小结' : '下一题 →') + '</button>'
      + '</div></div>';
    m.querySelectorAll('[data-ax-opt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var k = Number(btn.dataset.axOpt);
        var okk = k === q.a;
        m.querySelectorAll('[data-ax-opt]').forEach(function (b, kk) {
          b.disabled = true;
          if (kk === q.a) b.classList.add('ok');
          if (kk === k && !okk) b.classList.add('bad');
        });
        var s2 = stats();
        s2.solved++;
        if (okk) { s2.right++; s2.streak = (s2.streak || 0) + 1; s2.best = Math.max(s2.best || 0, s2.streak); X.right++; }
        else s2.streak = 0;
        lsSet('V278_AX', s2);
        var fb = m.querySelector('#ax-fb');
        fb.className = okk ? 'ax-fb ok' : 'ax-fb bad';
        fb.innerHTML = (okk ? '✓ 答对了！' : '✗ 正确答案是 ' + 'ABCD'[q.a] + '。') + esc(q.why)
          + (q.alt ? '' : '');
        var ex = m.querySelector('#ax-extra');
        if (q.alt) ex.innerHTML = '<div class="ax-alt"><b>💡 一题多解：</b>' + esc(q.alt) + '</div>';
        m.querySelector('#ax-stages').style.display = '';
        var mb = m.querySelector('#ax-model');
        if (mb) mb.style.display = '';
        m.querySelector('#ax-next').style.display = '';
        /* 徽章 */
        if (okk && s2.streak === 3) fb.insertAdjacentHTML('beforeend', '<div class="ax-badge">🔥 压轴连对 3 题！</div>');
      });
    });
    m.querySelector('#ax-stages').addEventListener('click', function () {
      var ex = m.querySelector('#ax-extra');
      ex.innerHTML = q.stages.map(function (sg, k) {
        return '<div class="ax-stage"><b>阶段 ' + (k + 1) + ' · 引导：</b>' + esc(sg[0]) + '<br><b>要点：</b>' + esc(sg[1]) + '</div>';
      }).join('');
      this.disabled = true;
    });
    var mb = m.querySelector('#ax-model');
    if (mb) mb.addEventListener('click', function () {
      document.getElementById('ax-root').remove(); stopTimer(); X.pause = true;
      A.open(q.model);
      /* 模型关闭后回到压轴 */
      var iv = setInterval(function () {
        var root = document.getElementById('sa-root');
        if (!root || !root.classList.contains('on')) {
          clearInterval(iv);
          if (X && X.pause) { X.pause = false; makeRoot(X.mode === 'daily' ? '📌 今日压轴' : '⏱ 限时挑战'); renderQ(); }
        }
      }, 400);
    });
    m.querySelector('#ax-next').addEventListener('click', function () { X.i++; renderQ(); });
  }
  function renderSummary(timeout) {
    stopTimer();
    var m = mainOf();
    if (!m) return;
    var acc = X.qs.length ? Math.round(X.right / X.qs.length * 100) : 0;
    var advice = timeout ? '时间到！压轴题考场节奏要练：先扫一遍三道题选最有把握的下手。'
      : acc >= 80 ? '压轴手感在线——坚持每天 2 道，重点看错题的拆解卡思路。'
      : acc >= 40 ? '压轴的关键在「想到入口」：错题的分阶段拆解卡就是入口训练，对照母题模型把每阶段走一遍。'
      : '先别硬刷——回到对应专题的讲解模式（拖参数看结论），建立直觉后再回来，正确率会明显上来。';
    m.innerHTML = '<div class="ax-card"><div class="ax-stem" style="margin:0"><b>' + (timeout ? '⏱ 时间到' : '🏁 本轮小结') + '</b><br>'
      + '答对 <b>' + X.right + '</b> / ' + X.qs.length + '（正确率 ' + acc + '%）'
      + '<br>' + esc(advice) + '</div>'
      + '<div style="margin-top:12px;display:flex;gap:8px">'
      + '<button type="button" class="ax-btn" id="ax-again">再来一轮</button>'
      + '<button type="button" class="ax-btn ghost" id="ax-end">结束</button></div></div>';
    m.querySelector('#ax-again').addEventListener('click', function () { start(X.mode); });
    m.querySelector('#ax-end').addEventListener('click', function () {
      var r = document.getElementById('ax-root');
      if (r) r.remove();
      X = null;
    });
  }

  /* ---------- API 与入口 ---------- */
  A.axiom = axiom;
  A.axiomCount = function () { return QS.length; };
  /* 动画库页注入入口（挂在既有 mini-btn 按钮链尾部） */
  function injectAnlibEntry() {
    var btns = document.querySelectorAll('button.mini-btn');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.textContent.indexOf('提速大招（') >= 0 && !b.nextElementSibling) {
        var s1 = document.createElement('button');
        s1.className = 'mini-btn';
        s1.style.marginLeft = '8px';
        s1.textContent = '🏆 压轴挑战（' + QS.length + ' 题）';
        s1.addEventListener('click', function () { axiom(); });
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
    console.log('[SCI_ANIM] v2.78: 压轴挑战 ' + QS.length + ' 题（今日压轴/限时挑战 + 拆解卡 + 母题挂靠）已就绪');
})();

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""高中生物（30 道）与英语（30 道）衔接题。"""
from hs_common import Bank


def gen_biology():
    b = Bank('biology')
    add = b.add
    FC, FG, FR, FE = '细胞与代谢', '遗传与进化', '稳态与调节', '生态与环境'

    # 细胞与代谢（10）
    add('细胞鲜重中含量最多的化合物是（　）',
        '水', ['蛋白质', '脂质', '核酸'], FC, '细胞中的化合物',
        '细胞鲜重中水约占 85%~90%，是含量最多的化合物；干重中最多的是蛋白质。',
        formula='鲜重含量：水 > 蛋白质 > 脂质 > 糖类/核酸；干重含量最多：蛋白质',
        analysis=['蛋白质是干重含量最多的化合物。', '脂质含量低于水和蛋白质。', '核酸含量很少。'], difficulty=1)
    add('细胞干重中含量最多的化合物是（　）',
        '蛋白质', ['水', '糖类', '无机盐'], FC, '细胞中的化合物',
        '除去水后，蛋白质是细胞干重中含量最多的有机物，约占干重 50% 以上。',
        formula='鲜重最多是水，干重最多是蛋白质',
        analysis=['干重已除去大部分水。', '糖类含量低于蛋白质。', '无机盐含量很少。'], difficulty=1)
    add('组成蛋白质的基本单位是（　）',
        '氨基酸', ['核苷酸', '葡萄糖', '脂肪酸'], FC, '生物大分子基本单位',
        '蛋白质由氨基酸经脱水缩合形成多肽链，再折叠成具有一定空间结构的蛋白质。',
        formula='蛋白质基本单位：氨基酸；核酸基本单位：核苷酸；多糖基本单位：单糖',
        analysis=['核苷酸是核酸的基本单位。', '葡萄糖是多糖的基本单位之一。', '脂肪酸是脂质的组成成分。'], difficulty=1)
    add('DNA 的基本组成单位是（　）',
        '脱氧核糖核苷酸', ['核糖核苷酸', '氨基酸', '葡萄糖'], FC, '核酸的基本单位',
        'DNA 由脱氧核糖核苷酸连接而成，含脱氧核糖和 A、T、G、C 四种碱基；RNA 的基本单位是核糖核苷酸。',
        formula='DNA：脱氧核糖核苷酸（A、T、G、C）；RNA：核糖核苷酸（A、U、G、C）',
        analysis=['这是 RNA 的基本单位。', '氨基酸是蛋白质的基本单位。', '葡萄糖是单糖。'], difficulty=1)
    add('细胞膜的主要组成成分是（　）',
        '磷脂和蛋白质', ['纤维素和果胶', 'DNA 和蛋白质', '淀粉和脂质'], FC, '细胞膜结构',
        '细胞膜以磷脂双分子层为基本支架，蛋白质镶嵌、贯穿或覆盖其中，还有少量糖类。',
        formula='细胞膜成分：脂质（主要是磷脂）+ 蛋白质 + 少量糖类；结构特点：一定的流动性',
        analysis=['纤维素和果胶是植物细胞壁的主要成分。', 'DNA 位于细胞核等处，不是膜成分。', '淀粉是植物储能多糖，不在细胞膜中。'], difficulty=1)
    add('原核细胞与真核细胞最主要的区别是（　）',
        '原核细胞没有以核膜为界限的细胞核',
        ['原核细胞没有细胞膜', '原核细胞没有核糖体', '原核细胞没有遗传物质'],
        FC, '原核与真核细胞',
        '原核细胞无核膜包被的成形细胞核（只有拟核），但有细胞膜、核糖体和遗传物质 DNA。',
        formula='原核细胞：无核膜、无复杂细胞器，有核糖体与 DNA；真核细胞：有核膜与多种细胞器',
        analysis=['原核细胞也有细胞膜。', '原核细胞有唯一的细胞器——核糖体。', '原核细胞的遗传物质是 DNA，位于拟核。'], difficulty=1)
    add('真核细胞中进行有氧呼吸的主要场所是（　）',
        '线粒体', ['叶绿体', '核糖体', '高尔基体'], FC, '细胞器功能',
        '有氧呼吸第一阶段在细胞质基质，第二、三阶段在线粒体中进行，故线粒体是有氧呼吸的主要场所。',
        formula='线粒体：有氧呼吸主要场所（动力车间）；叶绿体：光合作用场所',
        analysis=['叶绿体是光合作用场所。', '核糖体是蛋白质合成场所。', '高尔基体参与加工、分类和包装。'], difficulty=1)
    add('绿色植物叶肉细胞中进行光合作用的场所是（　）',
        '叶绿体', ['线粒体', '液泡', '中心体'], FC, '细胞器功能',
        '光合作用的光反应在叶绿体类囊体薄膜上进行，暗反应在叶绿体基质中进行，全过程都在叶绿体。',
        formula='光反应：类囊体薄膜；暗反应：叶绿体基质',
        analysis=['线粒体是有氧呼吸主要场所。', '液泡与细胞吸水和色素储存有关。', '高等植物细胞一般无中心体。'], difficulty=1)
    add('关于酶的作用，下列说法正确的是（　）',
        '通过降低化学反应的活化能起催化作用',
        ['为反应提供能量', '反应前后自身性质发生改变', '只能在细胞内起作用'],
        FC, '酶的本质与作用',
        '酶是活细胞产生的具有催化作用的有机物（多数为蛋白质、少数为 RNA），通过降低活化能提高反应速率，反应前后性质和数量不变，在适宜条件下细胞外也能起作用。',
        formula='酶特性：高效性、专一性、作用条件较温和；作用机理：降低活化能',
        analysis=['酶不提供能量，只降低反应所需活化能。', '酶作为催化剂，反应前后性质和数量不变。', '消化酶在消化道（细胞外）起作用。'])
    add('光合作用暗反应（碳反应）的场所是（　）',
        '叶绿体基质', ['类囊体薄膜', '细胞质基质', '线粒体内膜'], FC, '光合作用过程',
        '光反应在类囊体薄膜上完成水的光解与 ATP、NADPH 生成；暗反应（CO₂ 固定与 C₃ 还原）在叶绿体基质中进行。',
        formula='光反应→类囊体薄膜（光→ATP、NADPH）；暗反应→叶绿体基质（CO₂→糖类）',
        analysis=['类囊体薄膜是光反应场所。', '细胞质基质是糖酵解场所。', '线粒体内膜是有氧呼吸第三阶段场所。'])

    # 遗传与进化（8）
    add('孟德尔分离定律的实质是（　）',
        '减数分裂时等位基因随同源染色体的分开而分离',
        ['非等位基因自由组合', '姐妹染色单体上的基因分离', 'DNA 分子半保留复制'],
        FG, '孟德尔遗传定律',
        '分离定律发生在减数第一次分裂后期：同源染色体分离，其上的等位基因随之分开，分别进入不同配子。',
        formula='分离定律：等位基因随同源染色体分离；自由组合定律：非同源染色体上非等位基因自由组合',
        analysis=['这是自由组合定律的内容。', '姐妹染色单体分开发生在减数第二次分裂后期。', '半保留复制是 DNA 复制方式。'])
    add('基因自由组合定律发生在（　）',
        '减数第一次分裂后期，非同源染色体上的非等位基因自由组合',
        ['减数第二次分裂后期', '受精作用过程中', '有丝分裂后期'],
        FG, '孟德尔遗传定律',
        '减数第一次分裂后期同源染色体分离的同时，非同源染色体自由组合，导致其上的非等位基因自由组合。',
        formula='自由组合定律的细胞学基础：减Ⅰ后期非同源染色体自由组合',
        analysis=['减Ⅱ后期分离的是姐妹染色单体。', '受精是雌雄配子随机结合，不是自由组合定律的发生时期。', '有丝分裂不涉及同源染色体分离与自由组合。'])
    add('DNA 双螺旋结构中，碱基互补配对原则是（　）',
        'A 与 T 配对，G 与 C 配对',
        ['A 与 G 配对，T 与 C 配对', 'A 与 U 配对，G 与 C 配对', 'A 与 C 配对，T 与 G 配对'],
        FG, 'DNA 分子结构',
        'DNA 中腺嘌呤 A 与胸腺嘧啶 T 通过 2 个氢键配对，鸟嘌呤 G 与胞嘧啶 C 通过 3 个氢键配对。',
        formula='DNA：A—T、G—C；RNA：A—U、G—C',
        analysis=['嘌呤不与嘌呤配对。', 'U（尿嘧啶）只出现在 RNA 中。', '配对方式错误。'], difficulty=1)
    add('DNA 分子复制的方式是（　）',
        '半保留复制', ['全保留复制', '弥散复制', '不复制'],
        FG, 'DNA 复制',
        'DNA 复制时两条母链解开，各自作为模板合成子链，每个新 DNA 分子含一条母链和一条新链，即半保留复制。',
        formula='半保留复制：子代 DNA = 1 条母链 + 1 条新合成子链；边解旋边复制',
        analysis=['全保留复制是已被梅塞尔森-斯塔尔实验否定的假说。', '弥散复制亦被实验否定。', '细胞分裂前必须完成 DNA 复制。'], difficulty=1)
    add('真核细胞中，转录的主要场所和模板分别是（　）',
        '细胞核，DNA 的一条链', ['核糖体，mRNA', '细胞质，蛋白质', '细胞核，mRNA'],
        FG, '基因表达——转录',
        '转录是以 DNA 的一条链为模板合成 RNA 的过程，真核细胞主要发生在细胞核中（线粒体、叶绿体也可发生）。',
        formula='转录：DNA 一条链 → RNA（主要场所：细胞核）；翻译：mRNA → 蛋白质（场所：核糖体）',
        analysis=['核糖体是翻译场所，模板是 mRNA。', '蛋白质不是转录模板。', 'mRNA 是转录产物而非模板。'])
    add('蛋白质合成（翻译）的场所和直接模板分别是（　）',
        '核糖体，mRNA', ['细胞核，DNA', '类囊体，ATP', '线粒体，tRNA'],
        FG, '基因表达——翻译',
        '翻译在核糖体上进行，以 mRNA 为模板，tRNA 转运氨基酸，按密码子顺序合成多肽。',
        formula='翻译三要素：场所核糖体、模板 mRNA、原料氨基酸、搬运工具 tRNA',
        analysis=['细胞核是转录主要场所。', '类囊体是光反应场所。', 'tRNA 是搬运氨基酸的工具，不是模板。'], difficulty=1)
    add('密码子（codon）位于哪种分子上（　）',
        'mRNA', ['DNA', 'tRNA', '核糖体 RNA'], FG, '遗传密码',
        '密码子是 mRNA 上决定一个氨基酸的 3 个相邻碱基；tRNA 上与之配对的 3 个碱基称为反密码子。',
        formula='密码子在 mRNA 上；反密码子在 tRNA 上；遗传信息在 DNA 上',
        analysis=['DNA 上对应的是遗传信息（碱基序列）。', 'tRNA 上是反密码子。', 'rRNA 是核糖体组成成分。'], difficulty=1)
    add('基因突变的特点不包括（　）',
        '定向性', ['普遍性', '随机性', '低频性'], FG, '基因突变',
        '基因突变具有普遍性、随机性、不定向性、低频性和多害少利性；变异是不定向的，自然选择是定向的。',
        formula='基因突变特点：普遍、随机、不定向、低频、多害少利；为生物进化提供原材料',
        analysis=['普遍性：所有生物均可发生。', '随机性：可发生在任何时期、任何位点。', '低频性：自然状态下突变频率很低。'])

    # 稳态与调节（6）
    add('人体内环境（细胞外液）主要由哪三部分组成（　）',
        '血浆、组织液、淋巴液', ['血液、组织液、细胞内液', '血浆、细胞内液、消化液', '尿液、血浆、组织液'],
        FR, '内环境组成',
        '内环境即细胞外液，主要包括血浆、组织液和淋巴液；细胞内液不属于内环境，消化道、呼吸道等与外界相通的液体也不属于。',
        formula='内环境 = 细胞外液 = 血浆 + 组织液 + 淋巴液；不包括细胞内液与外界相通腔道液体',
        analysis=['血液含血细胞，≠血浆；细胞内液不属于内环境。', '细胞内液不属于内环境。', '尿液与外界相通，不属于内环境。'], difficulty=1)
    add('正常人的血浆 pH 一般维持在（　）',
        '7.35~7.45', ['6.5~7.0', '7.0~7.2', '8.0~8.5'], FR, '内环境稳态',
        '血浆中存在 HCO₃⁻/H₂CO₃、HPO₄²⁻/H₂PO₄⁻ 等缓冲对，使 pH 稳定在 7.35~7.45 的弱碱性范围。',
        formula='血浆 pH 7.35~7.45，靠缓冲物质与神经—体液—免疫调节网络维持稳态',
        analysis=['偏酸性，不符合血浆实际。', '偏酸，接近中性下限。', '偏碱性过强。'], difficulty=1)
    add('能降低血糖浓度的激素是（　）',
        '胰岛素', ['胰高血糖素', '肾上腺素', '甲状腺激素'], FR, '血糖调节',
        '胰岛素是唯一能降低血糖的激素，促进组织细胞摄取、利用和储存葡萄糖；胰高血糖素与肾上腺素升高血糖。',
        formula='降血糖：胰岛素（唯一）；升血糖：胰高血糖素、肾上腺素等',
        analysis=['胰高血糖素升高血糖。', '肾上腺素促进肝糖原分解，升高血糖。', '甲状腺激素主要促进代谢，不直接降血糖。'], difficulty=1)
    add('神经调节的基本方式和结构基础分别是（　）',
        '反射，反射弧', ['反射，神经元', '激素调节，靶细胞', '兴奋，突触'],
        FR, '神经调节',
        '神经调节的基本方式是反射，完成反射的结构基础是反射弧（感受器→传入神经→神经中枢→传出神经→效应器）。',
        formula='反射弧五环节：感受器 → 传入神经 → 神经中枢 → 传出神经 → 效应器（缺一不可）',
        analysis=['神经元是神经系统结构和功能的基本单位，不是反射的结构基础。', '这描述的是体液调节。', '突触是神经元间连接结构，不是反射弧整体。'], difficulty=1)
    add('兴奋在两个神经元之间通过突触传递时是（　）',
        '单向的', ['双向的', '随机方向的', '不传递的'], FR, '兴奋的传递',
        '神经递质只能由突触前膜释放、作用于突触后膜上的特异性受体，因此突触传递是单向的；在离体神经纤维上兴奋可双向传导。',
        formula='突触传递单向（前膜→后膜）；离体神经纤维上兴奋双向传导',
        analysis=['双向传导是离体神经纤维上的特点。', '传递方向由递质释放与受体分布决定。', '突触是神经元间传递兴奋的结构。'])
    add('特异性免疫中，主要由 B 淋巴细胞和 T 淋巴细胞参与的是（　）',
        '第三道防线', ['第一道防线', '第二道防线', '非特异性免疫'], FR, '免疫调节',
        '第一道防线是皮肤、黏膜；第二道防线是体液中的杀菌物质和吞噬细胞（二者属非特异性免疫）；第三道防线由免疫器官和免疫细胞借助血液循环与淋巴循环组成，属特异性免疫。',
        formula='第一道：皮肤黏膜；第二道：杀菌物质+吞噬细胞；第三道：特异性免疫（体液免疫+细胞免疫）',
        analysis=['第一道是皮肤和黏膜。', '第二道是体液杀菌物质与吞噬细胞。', 'B、T 淋巴细胞参与的是特异性免疫。'])

    # 生态与环境（6）
    add('生态系统的组成成分包括（　）',
        '非生物的物质和能量、生产者、消费者、分解者',
        ['只有生产者和消费者', '只有动物和植物', '生产者、消费者、分解者和食物网'],
        FE, '生态系统结构',
        '生态系统由非生物的物质和能量、生产者、消费者、分解者四类成分组成；食物链和食物网是营养结构，不是组成成分。',
        formula='生态系统成分 = 非生物物质和能量 + 生产者 + 消费者 + 分解者；营养结构 = 食物链和食物网',
        analysis=['缺少非生物环境与分解者。', '缺少非生物环境与分解者，且动物不全是消费者。', '食物网属于营养结构，不是组成成分，且漏了非生物环境。'])
    add('生态系统中，自养生物主要充当（　）',
        '生产者', ['消费者', '分解者', '非生物成分'], FE, '生态系统成分',
        '生产者主要是绿色植物（也包括光合细菌、化能合成细菌），能把无机物合成有机物，属于自养生物，是生态系统的基石。',
        formula='生产者 = 自养生物（主要是绿色植物）；消费者、分解者 = 异养生物',
        analysis=['消费者是直接或间接以生产者为食的异养生物。', '分解者将有机物分解为无机物。', '生产者是生物成分。'], difficulty=1)
    add('一条完整食物链的起点通常是（　）',
        '生产者', ['最高级消费者', '分解者', '非生物环境'], FE, '食物链',
        '食物链由生产者和消费者构成，起点是生产者（第一营养级），箭头指向捕食者；分解者不出现在捕食食物链中。',
        formula='食物链：生产者（第一营养级）→ 初级消费者 → 次级消费者 → …；不含分解者与非生物成分',
        analysis=['食物链从低营养级开始。', '分解者不进入捕食食物链。', '食物链只含生物成分，起点为生产者。'], difficulty=1)
    add('生态系统中能量流动的特点是（　）',
        '单向流动、逐级递减', ['循环往复、反复利用', '双向流动、逐级递增', '单向流动、逐级递增'],
        FE, '能量流动',
        '能量沿食物链单向流动、逐级递减（相邻营养级传递效率约 10%~20%），不能循环利用；物质则可循环。',
        formula='能量流动：单向流动、逐级递减（10%~20%）；物质循环：全球性、反复利用',
        analysis=['这是物质循环的特点。', '能量不能逆向流动，也不会递增。', '能量逐级递减。'], difficulty=1)
    add('与能量流动相比，生态系统中物质循环的特点是（　）',
        '反复循环利用，具有全球性', ['单向流动、逐级递减', '只在同一食物链内进行一次', '不需要生产者参与'],
        FE, '物质循环',
        '组成生物体的 C、H、O、N、P、S 等元素在生物群落与无机环境之间反复循环，具有全球性，故又称生物地球化学循环。',
        formula='物质循环：生物群落 ⇄ 无机环境，反复利用、全球性；能量：单向流动、逐级递减',
        analysis=['这是能量流动的特点。', '物质可在生物群落与无机环境间多次循环。', '生产者是物质进入生物群落的关键环节。'])
    add('调查植物种群密度常用的方法是（　）',
        '样方法', ['标志重捕法', '取样器取样法', '黑光灯诱捕法'], FE, '种群密度调查',
        '植物或活动能力弱、活动范围小的动物用样方法；活动能力强、活动范围大的动物用标志重捕法；土壤小动物用取样器取样法。',
        formula='样方法→植物/活动弱的动物；标志重捕法→活动强、范围大的动物；取样器取样法→土壤小动物',
        analysis=['标志重捕法适合活动能力强的动物。', '取样器取样法用于调查土壤小动物丰富度。', '黑光灯诱捕法用于趋光性昆虫。'], difficulty=1)
    return b


def gen_english():
    b = Bank('english')
    add = b.add
    G = '语法单选'
    V = '词汇辨析'
    S = '句子理解'
    C = '情景交际'

    # 时态 / 语态 / 非谓语（10）
    add('By the time he arrived at the station, the train ____.',
        'had already left', ['has already left', 'was leaving', 'will have left'], G, '过去完成时',
        'by the time 引导的过去时间状语从句用一般过去时，主句动作发生在从句之前，用过去完成时 had done。',
        formula='by the time + 过去时 ⇒ 主句用过去完成时 had done（过去的过去）',
        analysis=['现在完成时不能与过去时间点连用。', '过去进行时表示当时正在进行，不合「已经离开」。', '将来完成时用于将来时间点。'])
    add('I ____ this book for two weeks, and I will return it tomorrow.',
        'have kept', ['have borrowed', 'borrowed', 'am borrowing'], G, '现在完成时',
        'for two weeks 表示持续一段时间，须用延续性动词的现在完成时；borrow 是瞬间动词，不能与 for 时间段连用，应换成 keep。',
        formula='现在完成时 + for/since 时间段；瞬间动词（borrow/buy/die）须换延续性动词（keep/have/be dead）',
        analysis=['borrow 是瞬间动词，不可与 for two weeks 连用。', '一般过去时不能表示持续到现在。', '现在进行时不能与 for 时间段表持续。'])
    add('The new bridge ____ last year and is now open to traffic.',
        'was built', ['built', 'has built', 'is building'], G, '一般过去时被动语态',
        '桥是「被建造」的对象，且时间状语 last year 指过去，故用一般过去时的被动语态 was/were + done。',
        formula='被动语态：be + 过去分词；一般过去时被动 was/were done',
        analysis=['主动语态，桥不能自己建造。', '现在完成时主动且缺被动。', '现在进行时主动，不合语态与时态。'])
    add('____ in 2020, the museum has attracted millions of visitors.',
        'Built', ['Building', 'To build', 'Build'], G, '过去分词作状语',
        'museum 与 build 是被动关系（博物馆被建造），且动作已完成，用过去分词 Built 作状语，相当于 When it was built。',
        formula='非谓语作状语：主动/进行用现在分词 doing；被动/完成用过去分词 done',
        analysis=['现在分词表主动，博物馆不能自己建造。', '不定式表目的或将来，不合「已建成」。', '谓语动词原形不能与后面 has attracted 并列。'])
    add('I am looking forward to ____ from you soon.',
        'hearing', ['hear', 'heard', 'be heard'], G, '动名词作介词宾语',
        'look forward to 中的 to 是介词，后接名词或动名词 doing，故用 hearing。',
        formula='介词后接动名词：look forward to doing / be used to doing / object to doing',
        analysis=['把 to 误当不定式符号。', '过去分词不能直接作介词宾语。', '语态与形式均错。'])
    add('The boy ____ there is my younger brother.',
        'standing', ['stand', 'stood', 'to stand'], G, '现在分词作定语',
        'boy 与 stand 是主动关系，standing there 作后置定语，相当于 who is standing there。',
        formula='现在分词作定语表主动/进行；过去分词作定语表被动/完成',
        analysis=['一个简单句不能有两个谓语（is 已是谓语）。', 'stood 是过去式谓语，同样造成双谓语。', 'to stand 表将来，不合「正站在那儿」。'])
    add('The house ____ roof was damaged in the storm has been repaired.',
        'whose', ['which', 'that', 'what'], G, '定语从句关系词',
        'roof 与 house 是所属关系（房子的屋顶），用 whose 引导定语从句，在从句中作定语。',
        formula='表所属关系用 whose + 名词；that/which 在从句中作主语或宾语，不能作定语',
        analysis=['which 不能表示「……的」。', 'that 不能作定语修饰 roof。', 'what 不能引导定语从句。'])
    add('This is the best film ____ I have ever seen.',
        'that', ['which', 'who', 'what'], G, '定语从句关系词',
        '先行词被最高级 the best 修饰时，定语从句关系词通常用 that（可省略作宾语）；that 不能省略时此处保留。',
        formula='先行词被最高级、序数词、all/every/only 等修饰时，关系词常用 that',
        analysis=['先行词被最高级修饰时优先用 that。', '先行词是物，不能用 who。', 'what 不引导定语从句。'])
    add('I still remember the day ____ we first met in Beijing.',
        'when', ['which', 'that', 'what'], G, '定语从句关系副词',
        '先行词 the day 表时间，从句 we first met in Beijing 主谓状完整，缺时间状语，故用关系副词 when（= on which）。',
        formula='先判断从句缺什么：缺主/宾用关系代词（which/that）；缺时间/地点/原因状语用 when/where/why',
        analysis=['which/that 需在从句中作主语或宾语，但本从句不缺。', '同 which，从句不缺主宾。', 'what 不能引导定语从句。'])
    add('____ he said at the meeting made everyone think carefully.',
        'What', ['That', 'Which', 'Who'], G, '主语从句',
        '主语从句中 said 缺宾语，表示「……的话」，用 what（= the things that）；that 引导主语从句时不充当成分、无实义。',
        formula='名词性从句缺主/宾/表语且指「……的事物」用 what；结构完整不缺成分用 that',
        analysis=['that 在从句中不充当成分，而 said 后缺宾语。', 'which 表「哪一个」，不合句意。', 'who 指人，不合「说的话」。'])

    # 名词性从句 / 虚拟语气 / 倒装 / 主谓一致（10）
    add('I don\'t know ____ he will come to the party tomorrow.',
        'whether', ['that', 'what', 'which'], G, '宾语从句',
        '表示「是否」且引导宾语从句，用 whether（或 if）；从句结构完整，不缺主宾。',
        formula='「是否」引导宾语从句用 whether/if；介词后、or not 紧随、主语从句中用 whether',
        analysis=['that 无「是否」含义。', '从句不缺成分，不用 what。', 'which 表选择范围，不合句意。'])
    add('The fact ____ he passed the exam surprised all of us.',
        'that', ['which', 'what', 'whether'], G, '同位语从句',
        'fact 后的从句说明 fact 的具体内容且结构完整，用 that 引导同位语从句（that 不充当成分、不可省略）。',
        formula='同位语从句：抽象名词（fact/news/idea/belief）+ that + 完整陈述',
        analysis=['which 引导定语从句时需在从句中作成分。', 'what 不能引导同位语从句。', 'whether 表「是否」，与「通过考试」这一事实不符。'])
    add('If I ____ you, I would take this opportunity.',
        'were', ['am', 'was', 'will be'], G, '虚拟语气（与现在事实相反）',
        '与现在事实相反的虚拟条件句：If + 主语 + were/did，主句用 would/could/might + 动词原形；虚拟语气中 be 动词各人称常用 were。',
        formula='与现在事实相反：If + did/were ⇒ 主句 would + do',
        analysis=['am 是陈述语气，不能与 would 搭配表虚拟。', '正式虚拟语气中 be 动词用 were（尤其 If I were you）。', '条件从句不用 will 表虚拟。'])
    add('He suggested that she ____ there at once.',
        'go', ['goes', 'went', 'will go'], G, '虚拟语气（建议类名词性从句）',
        'suggest（建议）后的宾语从句用虚拟语气：(should) + 动词原形，should 可省略，故用 go。',
        formula='suggest/advise/require/insist（坚决要求）等 + that 从句 ⇒ (should) + 动词原形',
        analysis=['从句须用虚拟语气，不用第三人称单数。', '过去式不用于此建议类虚拟从句。', '不用 will。'])
    add('Never ____ such a beautiful sunrise before.',
        'have I seen', ['I have seen', 'I saw', 'did I saw'], G, '部分倒装',
        '否定副词 Never 置于句首时，句子须部分倒装（助动词提到主语前）；before 与完成时连用，故为 have I seen。',
        formula='否定词（never/seldom/little/hardly/not only）置于句首 ⇒ 助动词/情态动词提前（部分倒装）',
        analysis=['未倒装。', '既未倒装也未用完成时。', '助动词 did 后应接动词原形 see，且时态不合 before。'])
    add('The number of students in our school ____ increasing year by year.',
        'is', ['are', 'were', 'have been'], G, '主谓一致',
        'the number of（……的数量）作主语时谓语用单数；a number of（许多）作主语时谓语用复数。',
        formula='the number of + 复数名词 ⇒ 谓语单数；a number of + 复数名词 ⇒ 谓语复数',
        analysis=['把 the number of 与 a number of 混淆。', '时态与 increasing 及 year by year 不符。', '主谓数不一致。'])
    add('You ____ have told me earlier; now it is too late.',
        'should', ['must', 'can', 'may'], G, '情态动词 + 完成式',
        'should have done 表示「本应该做却没做」，含责备或遗憾；must have done 表示对过去的肯定推测，不合「现在太晚了」的语境。',
        formula='should have done 本应做而未做；must have done 过去一定做过；could have done 本可能做而未做',
        analysis=['must have done 是肯定推测，不含「本应做」义。', 'can have done 多用于疑问/否定推测。', 'may have done 表可能，不合语境。'])
    add('The more you practice English, ____ you will become.',
        'the better', ['better', 'the best', 'more better'], G, '比较级句型',
        '「the + 比较级..., the + 比较级...」表示「越……，越……」，故后半句为 the better。',
        formula='the + 比较级 + 主谓, the + 比较级 + 主谓（越……就越……）',
        analysis=['漏掉第二个 the。', '句型要求比较级而非最高级。', 'better 本身已是比较级，不能加 more。'])
    add('We should be proud ____ our achievements and keep moving forward.',
        'of', ['in', 'with', 'at'], G, '固定介词搭配',
        'be proud of 为固定搭配，意为「为……感到骄傲」；类似 be fond of、be afraid of。',
        formula='be proud of 为……自豪；be interested in 对……感兴趣；be good at 擅长',
        analysis=['搭配错误。', '搭配错误。', 'be good at 才用 at。'], difficulty=1)
    add('She is interested ____ classical Chinese poetry.',
        'in', ['on', 'for', 'to'], G, '固定介词搭配',
        'be interested in 是固定搭配，意为「对……感兴趣」。',
        formula='be interested in = have an interest in',
        analysis=['不用 on。', '不用 for。', '不用 to。'], difficulty=1)

    # 词汇辨析 / 固定搭配 / 交际 / 句子理解（10）
    add('The bad weather will ____ our flight schedule.',
        'affect', ['effect', 'afford', 'offer'], V, '近义词辨析',
        'affect 是动词，意为「影响」；effect 通常作名词「效果、影响」（作动词时意为「实现、引起」），此处需动词「影响」。',
        formula='affect (v.) 影响；effect (n.) 效果/影响；have an effect on = affect',
        analysis=['effect 常作名词，此处需动词。', 'afford 意为「负担得起」。', 'offer 意为「提供」。'])
    add('The sun ____ in the east, and the farmer ____ crops in the field.',
        'rises; raises', ['raises; rises', 'rises; rises', 'raises; raises'], V, '近义词辨析',
        'rise（不及物）意为「上升、升起」，无宾语；raise（及物）意为「抬起、种植、养育」，需接宾语 crops。',
        formula='rise 不及物（自行上升）；raise 及物（举起/提高/饲养/种植）',
        analysis=['两词及物性颠倒。', '及物动词 raise 后必须接宾语。', '太阳自行升起不能用及物 raise。'])
    add('It took him a while to ____ to the new school rules.',
        'adapt', ['adopt', 'admit', 'accept'], V, '近义词辨析',
        'adapt to 意为「适应」；adopt 意为「采纳、收养」，不与 to 搭配表适应。',
        formula='adapt to 适应；adopt 采纳/收养；adjust to 适应',
        analysis=['adopt 是「采纳/收养」，不合「适应新规」。', 'admit 意为「承认/准许进入」，不与 to 表适应。', 'accept 是及物动词「接受」，不接 to。'])
    add('I ____ get up early, but now I ____ getting up at six.',
        'used to; am used to', ['am used to; used to', 'used to; used to', 'am used to; am used to'], V, '固定结构辨析',
        'used to do 表示「过去常常做（现在不做了）」；be used to doing 表示「习惯于做某事」。',
        formula='used to do 过去常常；be used to doing 习惯于做；be used to do 被用于做',
        analysis=['两个结构的前后位置颠倒。', '第二空后是 getting，须用 be used to doing。', '第一空后是 get 原形，须用 used to do。'])
    add('After careful thought, she ____ to study abroad next year.',
        'made up her mind', ['made her mind', 'took up her mind', 'put up her mind'], V, '固定搭配',
        'make up one\'s mind 意为「下定决心」，是固定搭配。',
        formula='make up one\'s mind to do = decide to do 下定决心做某事',
        analysis=['缺少 up。', '动词搭配错误。', '动词搭配错误。'])
    add('More than 200 students will ____ the sports meeting.',
        'take part in', ['take part', 'join in to', 'attend in'], V, '固定搭配',
        'take part in 后直接接活动名词；take part 单独使用不加宾语；join in 后直接接活动，不加 to。',
        formula='take part in + 活动；join in + 活动；join + 组织；attend + 会议/课程（及物，不加 in）',
        analysis=['缺介词 in。', 'join in 后不接 to。', 'attend 是及物动词，不加 in。'])
    add('— Would you mind opening the window? — ____. It is a bit hot here.',
        'Not at all', ['Yes, please', 'Never mind', 'You are welcome'], C, '情景交际',
        'Would you mind doing...? 询问「介意做某事吗」，不介意应回答 Not at all / Of course not / No, not at all。',
        formula='Would you mind...? 不介意：Not at all / Of course not；介意：I\'m sorry, but...',
        analysis=['Yes 表示介意，与后句「有点热」矛盾。', 'Never mind 用于安慰对方「没关系」，不用于回答 mind 问句。', 'You are welcome 用于回应感谢。'])
    add('— I\'m sorry I\'m late for the meeting. — ____. Please take a seat.',
        'That\'s all right', ['You are welcome', 'It\'s my pleasure', 'With pleasure'], C, '情景交际',
        '回应道歉用 That\'s all right / Never mind / No problem；You are welcome 与 It\'s my pleasure 回应感谢，With pleasure 回应请求。',
        formula='回应道歉：That\'s all right / Never mind；回应感谢：You\'re welcome / My pleasure；答应请求：With pleasure',
        analysis=['用于回应感谢，不回应道歉。', '用于回应感谢。', '用于乐意接受请求。'])
    add('Not until he got home ____ that he had lost his keys.',
        'did he realize', ['he realized', 'he did realize', 'had he realized'], S, '倒装与句意理解',
        'Not until 置于句首时，主句须部分倒装（助动词 did 提前，实义动词用原形 realize）；动作「意识到」发生在「到家」之后或同时，用一般过去时即可。',
        formula='Not until + 从句 ⇒ 主句部分倒装；意为「直到……才……」',
        analysis=['未倒装。', '既未倒装又多用了 did。', '过去完成时表示更早发生的动作，不合「到家才意识到」的先后。'])
    add('The sentence "Hardly had she sat down when the phone rang" means ____.',
        '她刚坐下电话就响了',
        ['她坐下之前电话就响了', '她没坐下，电话也没响', '电话响后她才坐下来'],
        S, '句型理解',
        'hardly...when... 意为「一……就……」；Hardly had she sat down when... = 她刚一坐下，……就发生了。',
        formula='hardly/scarcely had sb. done when sb. did = no sooner had sb. done than sb. did（一……就……）',
        analysis=['语义与 hardly...when 相反。', '句中两件事都发生了。', '先后次序颠倒。'])
    return b


if __name__ == '__main__':
    print('生物', len(gen_biology()), '英语', len(gen_english()))

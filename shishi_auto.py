#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""自动采集权威时政 → 合并进 bank/shishi.json（同时同步 ota/bank/shishi.json）。

原则（政治表述零风险）：
  1. 只从中国政府网官方 JSON 接口取材（要闻 + 最新政策），标题、日期、摘要、链接
     全部来自官方原文，脚本不改写、不扩写、不推断政策定性；
  2. 考点映射（kp / link）与设问（ask / answer）使用经过人工审核的教材通法模板，
     按标题命中的主题取用，绝不用正则「拼」出新的政治结论；
  3. 去重按标题归一化 + URL + 标题相似度，已有条目一个字节不动；
  4. 每天限量新增，宁可少收，不可把无关新闻塞进孩子的时政精读。

用法：
    python3 shishi_auto.py --dry-run          # 试跑，看会新增什么，不写文件
    python3 shishi_auto.py                    # 合并并写回 bank/ 与 ota/bank/
"""
import argparse
import datetime
import difflib
import html
import json
import os
import re
import sys
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
SOURCES = [
    ("中国政府网·要闻", "https://www.gov.cn/yaowen/liebiao/YAOWENLIEBIAO.json"),
    ("中国政府网·最新政策", "https://www.gov.cn/zhengce/zuixin/ZUIXINZHENGCE.json"),
]
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36"

# 主题模板：命中关键词 → tags / kp / 教材 link / 通用设问与标准教材答法。
# 这些 ask/answer 是教材层面的稳定观点，与具体新闻标题无关，不会因新闻措辞产生口径偏差。
THEMES = [
    {
        "name": "政治", "kw": ["全会", "政治局", "党中央", "习近平总书记", "中央经济工作会议",
                             "中央农村工作会议", "全国两会", "全国人大", "政协", "人大常委",
                             "党的建设", "党的领导", "主题教育", "全面从严治党", "中国式现代化"],
        "tags": ["政治"], "kp": ["党的领导", "中国式现代化", "人民当家作主", "全过程人民民主"],
        "link": "九年级上册第一单元；高中必修1《中国特色社会主义》、必修3《政治与法治》",
        "ask": ["结合材料，说明做好这项工作为什么必须坚持党的全面领导。",
                "运用所学知识，说明我国如何把制度优势转化为治理效能。"],
        "answer": ["中国共产党领导是中国特色社会主义最本质的特征，是中国特色社会主义制度的最大优势；坚持党的领导才能总揽全局、协调各方，为各项事业发展提供根本保证。",
                   "坚持和完善中国特色社会主义制度，推进国家治理体系和治理能力现代化；坚持人民当家作主，发展全过程人民民主，坚持全面依法治国，把制度优势更好转化为治理效能。"],
    },
    {
        "name": "法治", "kw": ["宪法", "法治", "法律", "条例", "法典", "立法", "司法", "执法",
                             "监察", "依法", "权益保护", "反电信网络诈骗", "未成年人保护"],
        "tags": ["法治"], "kp": ["全面依法治国", "宪法权威", "科学立法严格执法公正司法全民守法", "良法善治"],
        "link": "八年级下册《坚持宪法至上》《崇尚法治精神》；高中必修3《政治与法治》",
        "ask": ["结合材料，说明该项制度或法律施行的重要意义。",
                "「有了法律，相关问题就能彻底解决」这一观点是否正确？请说明理由。"],
        "answer": ["有利于完善中国特色社会主义法律体系，推进科学立法、严格执法、公正司法、全民守法，为国家治理和公民权益提供法治保障，体现良法善治。",
                   "该观点片面。法律具有规范和保护作用，但法治建设还需要严格执法、公正司法、全民守法共同发力，坚持依法治国与以德治国相结合，全社会共同参与。"],
    },
    {
        "name": "经济", "kw": ["经济", "高质量发展", "新质生产力", "扩大内需", "就业", "实体经济",
                             "产业体系", "财政", "金融", "消费", "统一大市场", "民营经济",
                             "乡村振兴", "三农", "粮食", "耕地", "对外开放", "进博会", "自贸"],
        "tags": ["经济"], "kp": ["高质量发展", "新质生产力", "以人民为中心", "实体经济", "乡村振兴"],
        "link": "九年级上册第一单元《富强与创新》；高中必修2《经济与社会》",
        "ask": ["结合材料，说明国家为什么要部署这些经济重点任务。",
                "请为落实会议精神、推动高质量发展提出两条建议。"],
        "answer": ["高质量发展是全面建设社会主义现代化国家的首要任务；坚持以人民为中心，把实施扩大内需战略同深化供给侧结构性改革有机结合，有利于稳增长、保民生、防风险，推进中国式现代化。",
                   "如：因地制宜发展新质生产力，建设现代化产业体系、巩固壮大实体经济；实施就业优先战略，健全社会保障；扩大高水平对外开放，更好统筹发展和安全。"],
    },
    {
        "name": "科技", "kw": ["科技", "创新", "人工智能", "航天", "芯片", "数字经济", "核心技术",
                             "自立自强", "量子", "深海", "研发", "实验室", "科学家"],
        "tags": ["科技"], "kp": ["科技自立自强", "创新驱动发展战略", "科教兴国", "新质生产力"],
        "link": "九年级上册第一单元第二课《创新驱动发展》；高中必修2《经济与社会》",
        "ask": ["结合材料，说明我国为什么要实现高水平科技自立自强。",
                "青少年应如何为建设科技强国作准备？"],
        "answer": ["创新是引领发展的第一动力，科技创新能力已成为综合国力竞争的决定性因素；关键核心技术是要不来、买不来、讨不来的，必须把科技自立自强作为国家发展的战略支撑。",
                   "学好科学文化知识，培养创新精神和实践能力；善于观察、勇于质疑、敢于动手，把个人理想融入国家发展需要，立志报效祖国。"],
    },
    {
        "name": "生态", "kw": ["生态", "绿色", "碳达峰", "碳中和", "环保", "污染防治", "节能",
                             "美丽中国", "自然资源", "长江", "黄河", "林草", "湿地"],
        "tags": ["生态"], "kp": ["绿色发展", "人与自然和谐共生", "碳达峰碳中和", "可持续发展", "最严格制度"],
        "link": "九年级上册第四单元《和谐与梦想》；高中必修2《经济与社会》",
        "ask": ["结合材料，说明为什么必须坚持绿色发展、保护生态环境。",
                "「先发展经济，等有钱了再治理污染」这一观点错在哪里？"],
        "answer": ["坚持节约资源和保护环境的基本国策，走绿色发展道路；保护生态环境就是保护生产力，良好生态环境是最普惠的民生福祉，关系中华民族永续发展。",
                   "「先污染后治理」代价大、修复难，违背可持续发展要求和以人民为中心的发展思想；必须坚持绿水青山就是金山银山，推动经济社会发展全面绿色转型。"],
    },
    {
        "name": "教育", "kw": ["教育", "基础教育", "中考", "高考", "学校", "教师", "课程",
                             "立德树人", "高校", " PASSED"],
        "tags": ["教育"], "kp": ["教育强国", "立德树人", "教育公平", "家校社协同育人"],
        "link": "九年级上册第一单元；八年级下册《公民权利与义务》；高中必修4《哲学与文化》",
        "ask": ["结合材料，说明国家为什么高度重视教育高质量发展。",
                "青少年应怎样把自己培养成担当民族复兴大任的时代新人？"],
        "answer": ["教育是国之大计、党之大计，是民族振兴、社会进步的基石；推进教育高质量发展、促进教育公平，有利于满足人民对美好生活的向往，为现代化建设培养人才。",
                   "树立远大理想、热爱伟大祖国、担当时代责任、勇于砥砺奋斗、练就过硬本领、锤炼品德修为，把个人发展融入国家需要，德智体美劳全面发展。"],
    },
    {
        "name": "民生", "kw": ["民生", "养老", "医保", "医疗", "社会保障", "住房", "就业优先",
                             "托育", "银发经济", "收入", "志愿服务", "文明城市", "精神文明"],
        "tags": ["社会", "民生"], "kp": ["以人民为中心", "增进民生福祉", "共同富裕", "社会保障"],
        "link": "九年级上册第一单元；八年级上册《社会责任》；高中必修2《经济与社会》",
        "ask": ["结合材料，说明国家重视该项民生工作的原因。",
                "请就改善民生、增进人民福祉提出两条建议。"],
        "answer": ["人民对美好生活的向往就是党的奋斗目标，发展的根本目的是增进民生福祉；健全社会保障、改善民生有利于维护社会公平正义，让人民共享发展成果、促进共同富裕。",
                   "如：完善收入分配与社会保障体系，扩大普惠性公共服务供给；健全养老、医疗、就业支持政策，鼓励社会力量与志愿服务共同参与。"],
    },
    {
        "name": "应急", "kw": ["抗震", "救灾", "地震", "防汛", "抗洪", "应急", "安全生产",
                             "生命至上", "灾害", "抢险", "救援", "森林防火"],
        "tags": ["政治", "社会"], "kp": ["人民至上生命至上", "总体国家安全观", "敬畏生命", "一方有难八方支援", "党的领导"],
        "link": "七年级上册《生命的思考》；八年级上册《维护国家利益》；高中必修3《政治与法治》",
        "ask": ["结合材料，说明抗震救灾中为什么坚持人民至上、生命至上。",
                "面对重大自然灾害，我国能够迅速组织救援体现了哪些制度优势？"],
        "answer": ["生命是宝贵的，生命价值高于一切；党和政府坚持以人民为中心，把人民生命财产安全放在第一位，积极履行保护人民、保障人权的职责。",
                   "坚持党的集中统一领导，发挥社会主义制度集中力量办大事的显著优势；坚持全国一盘棋、一方有难八方支援，各方协同高效应对，同时坚持依法应急、科学救灾。"],
    },
    {
        "name": "国际", "kw": ["外交", "外长", "峰会", "会晤", "一带一路", "全球发展倡议", "人类命运共同体",
                             "联合国", "国际合作", "联合声明", "进口博览会", "多边", "全球治理",
                             "合作组织", "理事会", "世界人工智能"],
        "tags": ["国际"], "kp": ["人类命运共同体", "中国担当", "共商共建共享", "高水平对外开放", "和平与发展"],
        "link": "九年级下册第二单元《世界舞台上的中国》；高中选择性必修1《当代国际政治与经济》",
        "ask": ["结合材料，说明中国积极推动国际合作体现了什么。",
                "「中国发展好自己就行，不必参与全球治理」这一观点是否正确？请评析。"],
        "answer": ["和平与发展是当今时代的主题，中国坚持互利共赢的开放战略，推动构建人类命运共同体，是世界和平的建设者、全球发展的贡献者、国际秩序的维护者。",
                   "该观点错误。中国的发展离不开世界，世界的繁荣也需要中国；参与全球治理、推动共商共建共享，既有利于世界共同繁荣，也有利于为我国发展营造良好国际环境。"],
    },
]
# 去掉误写的占位词
THEMES[5]["kw"] = [k for k in THEMES[5]["kw"] if k != " PASSED"]

# 明确排除：不是适合孩子做时政分析的材料
BAD_TITLE = re.compile(
    r"【视频】|【图解】|一图读懂|微视频|短视频|视频|图集|海报|漫画|广播|有声|"
    r"讣告|逝世|悼念|遗体|唁电|任免|任命|免去|人事|任职|"
    r"贺电|致贺|祝贺|慰问电|唁函|"
    r"足球|篮球|演唱会|电影|电视剧|综艺|旅游攻略|天气预报|"
    r"招标|中标|公示|招聘岗位|招考公告|征兵|"
    r"会见|通电话|拜会|离京|抵京|出访|抵达|回到北京|返回北京|结束出席|举行欢迎仪式|"
    r"述评|评论|解读|阐释|宣讲|综述|特稿|侧记|人民情怀|学习笔记|一评|二评|三评|系列|观察|答记者问|"
    r"有底气|怎么看|四看|读懂|透视|干货|划重点|亮点速览|启新程|固根本|聚力量|"
    r"^题[：:]|^图表[：:]|新华社记者|本报记者|人民日报记者|评论员|再谱新篇|书写新篇|纪实|通讯|特写|"
    r"单行本出版|写在.*之际|（全文）|\(全文\)|成立\d+周年",
    re.I,
)
# 事件型标题优先（会议/文件/法规/部署），纯粹动态报道靠后
EVENT_WORD = re.compile(
    r"召开|举行|印发|发布|施行|通过|审议|部署|签署|公布|出台|决定|"
    r"意见|条例|规划|办法|声明|会议|全会|峰会|工作方案|实施方案|通知|法律|法典",
    re.I,
)

# 标题归一化：用于去重
PUNC = re.compile(r"[\s\u3000，。、；：？！“”‘’（）〈〉《》【】「」『』…—–\-~～·,.;:?!'\"()<>\[\]{}/\\|@#$%^&*+=_]")


def norm_title(t):
    return PUNC.sub("", html.unescape(str(t or ""))).lower()


def bigrams(t):
    return {t[i:i + 2] for i in range(len(t) - 1)}


STOP_BI = {"中央", "央政", "政治", "治局", "总局", "书记", "总书", "工作", "强调", "部署",
           "会议", "议主", "主持", "务院", "全国", "今年", "明年", "举行", "召开", "发表",
           "重要", "讲话", "指出", "要求", "华社", "在京", "做好"}

# 主题通用词：不同新闻里反复出现，不能拿来判断「是不是同一件事」
GENERIC = ["人工智能", "高质量发展", "新质生产力", "乡村振兴", "人类命运共同体", "全面依法治国",
           "科技自立自强", "创新驱动发展", "以人民为中心", "高水平对外开放", "中国式现代化",
           "经济社会", "发展基础", "农业农村", "未成年人", "社会保障", "生态文明", "国家安全",
           "合作组织", "全球治理", "工作会议", "国民经济", "发展理念"]


def distinctive_phrase(a, b, n=4):
    """找两标题的非通用 4 字连续公共短语（如「持续筑牢」「中国－中亚外长」）。"""
    na, nb = norm_title(a), norm_title(b)
    for i in range(len(na) - n + 1):
        sub = na[i:i + n]
        if sub in nb and not any(sub in g or g in sub for g in GENERIC):
            return sub
    return ""


# 同一事件的不同报道（如「中央农村工作会议在京召开…」与「部署明年三农工作，持续筑牢…」）
# 标题措辞不同，单靠 SequenceMatcher 挡不住；用「日期接近 + 主题相同 + 特征短语」补一道。
def same_event(a, b, day_gap, tags_a, tags_b):
    if day_gap > 4 or not (set(tags_a) & set(tags_b)):
        return False
    na, nb = norm_title(a), norm_title(b)
    m = difflib.SequenceMatcher(None, na, nb).find_longest_match(0, len(na), 0, len(nb))
    if m.size >= 6:
        longest = na[m.a:m.a + m.size]
        if not any(longest in g or g in longest for g in GENERIC):
            return True
    if distinctive_phrase(na, nb):
        return True
    ga = bigrams(na) - STOP_BI
    gb = bigrams(nb) - STOP_BI
    if not ga or not gb:
        return False
    return len(ga & gb) / float(len(ga | gb)) >= 0.20


def fetch(url, timeout=20):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", errors="replace")


def load_json(url):
    txt = fetch(url)
    txt = txt.lstrip("\ufeff")
    d = json.loads(txt)
    return d if isinstance(d, list) else []


def fetch_summary(url, title="", limit=210):
    """从中国政府网正文页抽取官方摘要原文，按句截断，不改写。"""
    if not url.startswith("http"):
        return ""
    try:
        s = fetch(url, timeout=12)
    except Exception:
        return ""
    m = re.search(r'id="UCAP-CONTENT"[^>]*>(.*?)</div>', s, re.S)
    if not m:
        m = re.search(r'class="pages_content"[^>]*>(.*?)</div>', s, re.S)
    if not m:
        return ""
    body = re.sub(r"<script.*?</script>|<style.*?</style>", "", m.group(1), flags=re.S)
    body = html.unescape(re.sub(r"<[^>]+>", "", body))
    body = re.sub(r"[\s\u3000\xa0]+", " ", body).strip()
    # 正文首段常把标题 + 电头一起输出，剥掉后才是新闻正文
    lead = re.search(r"新华社[^。]{0,24}?电", body)
    if lead and lead.start() < 180:
        body = body[lead.end():].lstrip(" 　")
    elif title and body.startswith(title):
        body = body[len(title):].lstrip(" 　")
    body = re.sub(r"^[（(]?\s*(?:新华社)?记者[^）)]*[）)]\s*", "", body)
    if len(body) > limit:
        cut = body[:limit]
        pos = max(cut.rfind("。"), cut.rfind("！"), cut.rfind("？"))
        body = cut[:pos + 1] if pos >= 80 else cut.rstrip("，、； ") + "……"
    return body


def match_theme(title):
    hits = []
    for th in THEMES:
        score = sum(1 for k in th["kw"] if k in title)
        if score:
            hits.append((score, th))
    hits.sort(key=lambda x: -x[0])
    return hits[:2]


def build_item(row, source, today, hits):
    title = re.sub(r"\s+", " ", str(row.get("TITLE") or "").strip())
    date = str(row.get("DOCRELPUBTIME") or "")[:10]
    url = str(row.get("URL") or "").strip()
    themes = [h[1] for h in hits]
    tags, kp, ask, answer, links = [], [], [], [], []
    for th in themes:
        for v in th["tags"]:
            if v not in tags:
                tags.append(v)
        for v in th["kp"]:
            if v not in kp:
                kp.append(v)
        for v in th["ask"]:
            if v not in ask:
                ask.append(v)
        for v in th["answer"]:
            if v not in answer:
                answer.append(v)
        if th["link"] not in links:
            links.append(th["link"])
    if len(ask) > 2:
        ask, answer = ask[:2], answer[:2]
    summary = fetch_summary(url, title)
    # 标题优先，日期 + 来源序号做后缀，保证同一天多条也不撞 id
    key = norm_title(title)[:22] or "news"
    ident = "SS-AUTO-" + (date or today).replace("-", "") + "-" + key
    return {
        "id": ident,
        "date": date or today,
        "tags": tags,
        "title": title,
        "summary": summary,
        "kp": kp[:6],
        "ask": ask,
        "answer": answer,
        "link": "；".join(links),
        "source": source,
        "url": url,
        "auto": True,
    }


def bump_version(ver):
    """在现有版本号基础上递增末段，保证前端 better() 判定为新版。"""
    parts = re.split(r"[^0-9]+", str(ver or ""))
    parts = [int(x) for x in parts if x] or [2026, 12, 0]
    parts[-1] += 1
    today = datetime.date.today()
    return "%d.%d.%d" % (today.year, today.month, parts[-1])


def main():
    ap = argparse.ArgumentParser(description="自动采集中国政府网时政并合并进 shishi.json")
    ap.add_argument("--days", type=int, default=45, help="只收最近 N 天（默认 45）")
    ap.add_argument("--max-new", type=int, default=4, help="单次最多新增条数（默认 4）")
    ap.add_argument("--dry-run", action="store_true", help="试跑，不写文件")
    ap.add_argument("--bank", default=os.path.join(ROOT, "bank"), help="题库目录")
    a = ap.parse_args()

    bank_file = os.path.join(a.bank, "shishi.json")
    doc = json.load(open(bank_file, encoding="utf-8"))
    items = doc.get("items") or []
    known_title = {norm_title(x.get("title")) for x in items}
    known_url = {str(x.get("url") or "").rstrip("/") for x in items if x.get("url")}
    recent = [(str(x.get("date") or ""), str(x.get("title") or ""), x.get("tags") or [])
              for x in items if x.get("date")]

    def day_gap(d1, d2):
        try:
            return abs((datetime.date.fromisoformat(d1) - datetime.date.fromisoformat(d2)).days)
        except Exception:
            return 99

    today = datetime.date.today()
    cutoff = (today - datetime.timedelta(days=a.days)).isoformat()
    cands = []
    for source, url in SOURCES:
        try:
            rows = load_json(url)
            print("源 %s：%d 条" % (source, len(rows)))
        except Exception as e:
            print("::warning::源 %s 拉取失败：%s" % (source, e))
            continue
        for r in rows:
            if not isinstance(r, dict):
                continue
            title = str(r.get("TITLE") or "").strip()
            date = str(r.get("DOCRELPUBTIME") or "")[:10]
            link = str(r.get("URL") or "").strip()
            if not title or date < cutoff or date > today.isoformat():
                continue
            if BAD_TITLE.search(title):
                continue
            # 只收有明确政策/会议/文件/声明的事件型条目，不收泛泛评论与人物纪实
            if not EVENT_WORD.search(title):
                continue
            nt = norm_title(title)
            if nt in known_title or link.rstrip("/") in known_url:
                continue
            hits = match_theme(title)
            if not hits:
                continue
            # 与已收标题过近的（同一事件不同报道）不再重复收
            # 新候选之间用更严的阈值，避免同一场会晤的「联合声明」和「举行会晤」重复收
            if any(difflib.SequenceMatcher(None, nt, k).ratio() > 0.62 for k in known_title if k):
                continue
            hit_tags = [h[1]["name"] for h in hits]
            if any(same_event(title, t2, day_gap(date, d2), hit_tags, tg2) for d2, t2, tg2 in recent):
                continue
            score = sum(h[0] for h in hits)
            cands.append((score, date, source, r, hits))
            known_title.add(nt)
            known_url.add(link.rstrip("/"))

    # 优先收「主题命中强 + 日期新」的，再按官方顺序（两次稳定排序保留同日先后）
    cands.sort(key=lambda x: x[0], reverse=True)
    cands.sort(key=lambda x: x[1], reverse=True)
    added = []
    for score, date, source, r, hits in cands:
        if len(added) >= a.max_new:
            break
        item = build_item(r, source, today.isoformat(), hits)
        # 正文太短的简讯没有可做材料分析的内容，宁可不收
        if len(item["summary"]) < 60:
            print("  跳过（正文过短）：%s" % r["TITLE"][:60])
            continue
        if any(same_event(item["title"], t2, day_gap(date, d2), item["tags"], tg2)
               for d2, t2, tg2 in recent):
            print("  跳过（与近期已收同事件）：%s" % r["TITLE"][:60])
            continue
        added.append(item)
        recent.append((date, item["title"], item["tags"]))
        print("  新增：%s | %s | %s" % (date, source, r["TITLE"][:60]))

    if not added:
        print("本轮无新增时政（最近 %d 天内没有符合条件的新条目）" % a.days)
        return 0

    if a.dry_run:
        print("试跑模式：不写文件，候选 %d 条" % len(added))
        return 0

    doc["items"] = items + added
    doc["count"] = len(doc["items"])
    doc["version"] = bump_version(doc.get("version"))
    doc["updatedAt"] = datetime.datetime.now().astimezone().isoformat(timespec="seconds")
    doc["note"] = "政策表述以官方公开报道为准；常青主题长期有效，标 auto 的条目由中国政府网官方接口自动采集，其余超 180 天由前端标记为历史材料。"
    raw = json.dumps(doc, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    for target in (bank_file, os.path.join(ROOT, "ota", "bank", "shishi.json")):
        os.makedirs(os.path.dirname(target), exist_ok=True)
        open(target, "wb").write(raw)
    print("时政 %d 条（新增 %d）→ version %s；已同步 ota/bank/shishi.json" %
          (doc["count"], len(added), doc["version"]))
    return 0


if __name__ == "__main__":
    sys.exit(main())

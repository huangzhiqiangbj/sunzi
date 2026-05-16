const state = {
  book: null,
  chapters: [],
  graph: null,
  activeChapterId: "ji",
  activeSentenceId: "",
  activeConceptId: "miaoSuan",
  activeGraphGroup: "all",
  activeChapterConceptId: "",
  readByChapter: new Map()
};

const $ = (selector) => document.querySelector(selector);

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`无法加载 ${path}`);
  return response.json();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getChapter(id) {
  return state.chapters.find((chapter) => chapter.id === id) || state.chapters[0];
}

function getChapterMeta(id) {
  return state.book.chapters.find((chapter) => chapter.id === id) || state.book.chapters[0];
}

function getConcept(id) {
  return state.graph.concepts.find((concept) => concept.id === id);
}

function getConceptByLabel(label) {
  return state.graph.concepts.find((concept) => concept.label === label);
}

function getReadSet(chapterId = state.activeChapterId) {
  if (!state.readByChapter.has(chapterId)) state.readByChapter.set(chapterId, new Set());
  return state.readByChapter.get(chapterId);
}

function getParam(name, fallback = "") {
  return new URLSearchParams(window.location.search).get(name) || fallback;
}

function chapterUrl(id) {
  return `./reader.html?chapter=${encodeURIComponent(id)}`;
}

function sourceUrl(ref) {
  const base = chapterUrl(ref.chapterId);
  return ref.sentenceId ? `${base}#${ref.sentenceId}` : base;
}

const guideRules = [
  { chapters: ["ji"], terms: ["国之大事", "存亡", "不可不察", "慎"], conceptIds: ["shenZhan"], reading: "先确认战争是否值得发动，把行动放到存亡风险中判断。" },
  { chapters: ["ji"], terms: ["五事", "一曰道", "二曰天", "三曰地", "四曰将", "五曰法", "道者", "天者", "地者", "将者", "法者"], conceptIds: ["wuShi"], reading: "这一句在铺开五事框架，把胜负拆成可检查的条件。" },
  { chapters: ["ji"], terms: ["主孰", "将孰", "天地孰", "法令孰", "兵众孰", "士卒孰", "赏罚孰", "胜负矣"], conceptIds: ["qiJi", "miaoSuan"], reading: "这一句把条件转成双方比较，用来形成战前胜算。" },
  { chapters: ["zuozhan"], terms: ["久", "费", "贫", "财", "粮", "食"], conceptIds: ["chengBen", "yinLiang"], reading: "这一句在核算战争成本，说明战场行动会传导到财政、民力和后勤。" },
  { chapters: ["zuozhan"], terms: ["日费千金", "十万之师"], conceptIds: ["chengBen", "riFeiQianJin"], reading: "这一句把战争规模换算成财政压力：大军一动，消耗立刻变成国家级负担。" },
  { chapters: ["zuozhan"], terms: ["远输", "百姓贫", "贵卖", "财竭"], conceptIds: ["yuanShu", "chengBen"], reading: "这一句说明后勤会传导到民生和市场，远输越久，国家内部越虚。" },
  { chapters: ["zuozhan"], terms: ["因粮于敌", "取用于国"], conceptIds: ["yinLiang"], reading: "这一句提出降低后勤压力的办法：器械取自本国，粮食尽量就敌取得。" },
  { chapters: ["mougong"], terms: ["不战", "屈", "全", "伐谋", "伐交", "攻城"], conceptIds: ["quanSheng", "faMou"], reading: "这一句在比较胜利层级，强调低破坏、低消耗的全胜。" },
  { chapters: ["junxing"], terms: ["不可胜", "可胜", "守", "攻", "形"], conceptIds: ["xing"], reading: "这一句在区分己方可控的不败条件和敌方暴露的可胜条件。" },
  { chapters: ["bingshi"], terms: ["势", "奇", "正", "节", "任势"], conceptIds: ["shi", "qizheng"], reading: "这一句在说明势来自组织条件和节奏控制，而不是只靠个人勇力。" },
  { chapters: ["xushi"], terms: ["虚", "实", "致人", "无形", "避实"], conceptIds: ["xushi", "zhiRen", "wuXing"], reading: "这一句在处理主动权：让我方保持不可测，让敌方被调动并暴露虚处。" },
  { chapters: ["junzheng"], terms: ["军争", "迂", "直", "气", "心", "金鼓", "旌旗"], conceptIds: ["junZheng", "yuZhi", "zhiQi"], reading: "这一句在处理争夺主动权时的速度、利害和组织控制。" },
  { chapters: ["jiubian"], terms: ["九变", "利害", "君命", "五危"], conceptIds: ["liHai", "wuWei", "quan"], reading: "这一句强调权变：任何原则都要放回利害关系和现场条件中使用。" },
  { chapters: ["xingjun"], terms: ["相敌", "鸟", "兽", "尘", "旗", "辞", "罚"], conceptIds: ["xiangDi"], reading: "这一句在训练观察力，把地貌、鸟兽、尘土、言辞等迹象转成敌情判断。" },
  { chapters: ["dixing"], terms: ["地形", "通", "挂", "支", "隘", "险", "远", "六"], conceptIds: ["di", "liuDi"], reading: "这一句在区分地形类型，提醒部署必须随地形变化。" },
  { chapters: ["jiudi"], terms: ["九地", "散地", "轻地", "争地", "围地", "死地"], conceptIds: ["jiuDi", "siDi"], reading: "这一句在说明处境如何改变军心和行动原则。" },
  { chapters: ["huogong"], terms: ["火人", "火积", "火辎", "火库", "火队"], conceptIds: ["huoGong", "wuHuo"], reading: "这一句列出火攻对象，说明火攻针对人、积储、辎重、仓库和队伍五类目标。" },
  { chapters: ["huogong"], terms: ["发火有时", "起火有日", "风起之日"], conceptIds: ["faHuoYouShi", "huoGong"], reading: "这一句强调火攻受时机、干燥程度、日期和风向制约。" },
  { chapters: ["huogong"], terms: ["火发于内", "应之于外"], conceptIds: ["neiWaiXiangYing", "huoGong"], reading: "这一句在讲内外配合：内部起火后，外部兵力要判断能否响应。" },
  { chapters: ["huogong"], terms: ["不修其功", "费留"], conceptIds: ["feiLiu", "shenZhan"], reading: "这一句提醒战胜攻取后还要修明治理和功业，否则胜利会滞留成灾。" },
  { chapters: ["huogong"], terms: ["非利不动", "非得不用", "非危不战", "不可以怒"], conceptIds: ["shenDong", "shenZhan"], reading: "这一句把火攻篇收束到慎动原则：不合利、无所得、非危急时不能轻动。" },
  { chapters: ["yongjian"], terms: ["用间", "先知", "反间", "生间", "死间", "间者", "间事"], conceptIds: ["xianZhi", "wuJian"], reading: "这一句在讲情报系统：胜负判断必须依靠人和信息渠道，而不能靠猜测。" }
];

const conceptGroups = [
  {
    id: "judgment",
    title: "判断层：先算后动",
    text: "解决“能不能打、凭什么胜”的问题，是全书的入口。",
    ids: ["shenZhan", "miaoSuan", "wuShi", "qiJi", "duoSuan", "dao", "tian", "di", "jiang", "fa"],
    points: ["慎战规定最高边界：战争关乎存亡。", "五事列变量，七计做比较，庙算形成胜算。", "道天地将法不是名词清单，而是开战前的检查系统。"]
  },
  {
    id: "victory",
    title: "取胜层：全胜、形、势、虚实",
    text: "解决“如何胜得更稳、更少代价”的问题。",
    ids: ["quanSheng", "faMou", "zhiBiZhiJi", "xing", "shi", "qizheng", "xushi", "zhiRen", "wuXing"],
    points: ["谋攻讲全胜，军形讲先立不败。", "兵势讲组织势能，虚实讲调动对手。", "知彼知己贯穿谋攻、地形、用间。"]
  },
  {
    id: "scene",
    title: "场景层：军争、九变、行军、地形、九地",
    text: "解决“在具体处境中怎么行动”的问题。",
    ids: ["junZheng", "yuZhi", "zhiQi", "liHai", "wuWei", "xiangDi", "liuDi", "liuBai", "jiuDi", "siDi"],
    points: ["军争处理速度、利害和主动权。", "九变处理原则与例外。", "地形、九地、行军把判断落到空间和迹象。"]
  },
  {
    id: "boundary",
    title: "边界与情报：慎用高风险手段",
    text: "解决“何时不能动、信息从哪里来”的问题。",
    ids: ["huoGong", "xianZhi", "wuJian", "chengBen", "suSheng", "yinLiang"],
    points: ["火攻提醒高风险手段要受边界约束。", "用间说明先知必须取于人。", "作战篇把战争重新拉回成本和后勤账。"]
  }
];

const caocaoChapterNotes = {
  zuozhan: { note: "欲战必先算其费，务因粮于敌也。", noteTranslation: "要开战，必须先计算战争费用，并尽量从敌方取得粮食。" },
  mougong: { note: "欲攻敌，必先谋。", noteTranslation: "想要进攻敌人，必须先从谋略开始。" },
  junxing: { note: "军之形也。我动彼应，两敌相察情也。", noteTranslation: "军形就是双方行动互相牵动、彼此观察实情。" },
  bingshi: { note: "用兵任势也。", noteTranslation: "用兵要善于凭借和组织势。" },
  xushi: { note: "能虚实彼己也。", noteTranslation: "这一篇讲的是如何分辨并运用敌我虚实。" },
  junzheng: { note: "两军争胜。", noteTranslation: "这一篇讲两军争夺胜机。" },
  jiubian: { note: "变其正，得其所用有九也。", noteTranslation: "这一篇讲在常法之外变通，九变就是九类可用之变。" },
  xingjun: { note: "择便利而行也。", noteTranslation: "行军要选择便利有利之处。" },
  dixing: { note: "欲战，审地形以立胜也。", noteTranslation: "想要作战，必须审察地形来建立胜利条件。" },
  jiudi: { note: "欲战之地有九。", noteTranslation: "作战所处的地势和处境有九类。" },
  huogong: { note: "以火攻， 当择时日也。", noteTranslation: "使用火攻，必须选择合适的时机和日期。" },
  yongjian: { note: "战必先用间，以知敌情也。", noteTranslation: "作战前必须先用间谍和情报渠道，以了解敌情。" }
};

const chapterStudyData = {
  ji: {
    branches: [
      { title: "慎战起点", items: ["战争是国之大事", "先察死生存亡", "拒绝无算行动"] },
      { title: "五事框架", items: ["道：共同意志", "天：时机制约", "地：空间条件", "将：领导五德", "法：组织制度"] },
      { title: "七计比较", items: ["把五事转成双方比较", "用七问判断胜负", "胜负先在条件中显现"] },
      { title: "势与诡道", items: ["计利以听后造势", "诡道管理对手认知", "最终回到庙算多寡"] }
    ],
    points: ["先察后动。", "五事列变量，七计做比较。", "诡道必须建立在庙算和胜算上。", "多算胜，少算不胜。"],
    cards: [
      { q: "《计篇》解决什么问题？", a: "开战前如何判断胜负，以及行动是否值得发生。" },
      { q: "五事和七计是什么关系？", a: "五事是判断维度，七计是双方比较问题。" },
      { q: "为什么不能只记“兵者诡道”？", a: "诡道前面有慎战、五事、七计和造势，单独理解会读偏。" }
    ]
  },
  zuozhan: {
    branches: [
      { title: "成本总账", items: ["十万之师日费千金", "远输导致百姓贫", "久战引发外部风险"] },
      { title: "速胜原则", items: ["兵贵胜，不贵久", "拙速优于巧久", "久则钝兵挫锐"] },
      { title: "后勤策略", items: ["役不再籍", "粮不三载", "因粮于敌"] }
    ],
    points: ["战争不是只算战场账，还要算财政、民力和时间账。", "速胜不是鲁莽，而是避免久战拖垮整体系统。", "因粮于敌是减轻国内输送压力的后勤策略。"],
    cards: [
      { q: "《作战篇》的核心警告是什么？", a: "久战会消耗国家、军队和民力，甚至给诸侯可乘之机。" },
      { q: "为什么“兵贵胜，不贵久”？", a: "胜要快，久则兵钝、力屈、国用不足。" },
      { q: "“因粮于敌”解决什么问题？", a: "解决远距离输粮带来的巨大成本。" }
    ]
  },
  mougong: {
    branches: [
      { title: "全胜标准", items: ["全国为上", "不战而屈人之兵", "减少破坏和消耗"] },
      { title: "进攻层级", items: ["上兵伐谋", "其次伐交", "其次伐兵", "其下攻城"] },
      { title: "知胜条件", items: ["知可战与不可战", "识众寡之用", "上下同欲", "将能君不御"] }
    ],
    points: ["最高胜利是全胜，不是破坏性胜利。", "攻城是下策，伐谋和伐交更高级。", "知彼知己是全篇收束。"],
    cards: [
      { q: "为什么百战百胜不是最高境界？", a: "因为它仍然依赖战斗和消耗，不如不战而屈人之兵。" },
      { q: "进攻的四个层级是什么？", a: "伐谋、伐交、伐兵、攻城。" },
      { q: "《谋攻篇》如何理解“全”？", a: "尽量完整保全目标、资源和胜利成果。" }
    ]
  },
  junxing: {
    branches: [
      { title: "不可胜在己", items: ["先为不可胜", "守固备", "修道保法"] },
      { title: "可胜在敌", items: ["等待敌之可胜", "胜可知不可为", "不失敌之败"] },
      { title: "量化胜势", items: ["度、量、数、称、胜", "以镒称铢", "决积水于千仞"] }
    ],
    points: ["先让自己不败，再寻找敌人的可败。", "胜利来自条件形成，不是临场硬求。", "形强调可衡量的优势差。"],
    cards: [
      { q: "不可胜在谁？", a: "在己，靠守备、组织和法度建立。" },
      { q: "可胜在谁？", a: "在敌，等待敌人出现虚懈。" },
      { q: "度量数称胜说明什么？", a: "胜负可以通过条件差被衡量。" }
    ]
  },
  bingshi: {
    branches: [
      { title: "组织大军", items: ["治众如治寡", "分数", "形名"] },
      { title: "奇正相生", items: ["以正合", "以奇胜", "变化无穷"] },
      { title: "任势不责人", items: ["求之于势", "择人任势", "如转圆石"] }
    ],
    points: ["势不是个人蛮力，是组织、节奏和条件形成的能量。", "奇正不是固定招式，而是正面与变化的循环。", "善战者让势推动人。"],
    cards: [
      { q: "《兵势篇》的关键词是什么？", a: "势、奇正、节、任势。" },
      { q: "为什么不责于人？", a: "因为关键在于组织势能，而不是单靠个人。" },
      { q: "奇正如何记？", a: "正合敌，奇击不备；二者循环相生。" }
    ]
  },
  xushi: {
    branches: [
      { title: "致人", items: ["先处战地者佚", "善战者致人", "不致于人"] },
      { title: "制造分散", items: ["形人而我无形", "我专敌分", "以众击寡"] },
      { title: "避实击虚", items: ["攻其所不守", "守其所不攻", "兵因敌制胜"] }
    ],
    points: ["虚实的核心是主动权。", "让敌人备多处，真正交战处就会寡。", "无形不是神秘，而是让敌人无法判断。"],
    cards: [
      { q: "致人是什么意思？", a: "让敌人被我调动，而不是我被敌人牵着走。" },
      { q: "虚实如何形成优势？", a: "我专而敌分，用集中打分散。" },
      { q: "避实击虚的关键是什么？", a: "根据敌情变化选择战点。" }
    ]
  },
  junzheng: {
    branches: [
      { title: "军争难点", items: ["以迂为直", "以患为利", "争利也有危"] },
      { title: "速度与后勤", items: ["倍道兼行有代价", "无辎重则亡", "不用乡导不得地利"] },
      { title: "治气治心", items: ["避其锐气", "击其惰归", "金鼓旌旗统一耳目"] }
    ],
    points: ["军争是争主动权，不是盲目抢快。", "速度必须和后勤一起算。", "夺气、夺心、治变是组织控制。"],
    cards: [
      { q: "军争为什么难？", a: "要把迂变直、把患变利，还不能丢掉后勤。" },
      { q: "三军可夺什么？", a: "可夺气，将军可夺心。" },
      { q: "金鼓旌旗解决什么？", a: "解决多人协同中的视听统一。" }
    ]
  },
  jiubian: {
    branches: [
      { title: "九变原则", items: ["途有所不由", "军有所不击", "城有所不攻", "君命有所不受"] },
      { title: "利害并观", items: ["在利思害", "在害思利", "患可解"] },
      { title: "将有五危", items: ["必死", "必生", "忿速", "廉洁", "爱民"] }
    ],
    points: ["九变强调原则不能机械化。", "智者把利害放在一起考虑。", "将领性格也会成为风险。"],
    cards: [
      { q: "九变的本质是什么？", a: "因利害而变通。" },
      { q: "为什么君命有所不受？", a: "临场若拘泥命令会失去利害判断。" },
      { q: "五危是什么？", a: "五种可能导致将领失败的性格倾向。" }
    ]
  },
  xingjun: {
    branches: [
      { title: "处军地势", items: ["山处谷", "水远水", "斥泽亟去", "平陆处易"] },
      { title: "相敌迹象", items: ["鸟起者伏", "兽骇者覆", "尘高而锐者车来", "辞卑而益备者进"] },
      { title: "军纪人心", items: ["数赏者窘", "数罚者困", "文武并用"] }
    ],
    points: ["行军篇是观察学，把迹象转成判断。", "地貌、鸟兽、尘土、言辞都能读敌情。", "带兵要文武并用，恩罚都不能偏废。"],
    cards: [
      { q: "鸟起者说明什么？", a: "可能下面有伏兵。" },
      { q: "数赏数罚说明什么？", a: "数赏者窘，数罚者困。" },
      { q: "行军篇的实用价值是什么？", a: "把环境迹象转化为敌情判断。" }
    ]
  },
  dixing: {
    branches: [
      { title: "六种地形", items: ["通", "挂", "支", "隘", "险", "远"] },
      { title: "六种败因", items: ["走", "弛", "陷", "崩", "乱", "北"] },
      { title: "将之责任", items: ["料敌制胜", "知天知地", "进不求名退不避罪"] }
    ],
    points: ["地形是兵之助。", "六败不是天灾，多是将领过失。", "知彼知己之外，还要知天知地。"],
    cards: [
      { q: "地形篇的六地是什么？", a: "通、挂、支、隘、险、远。" },
      { q: "六败归因于什么？", a: "非天之灾，将之过也。" },
      { q: "知彼知己之后还要知道什么？", a: "知天知地，胜乃可全。" }
    ]
  },
  jiudi: {
    branches: [
      { title: "九种处境", items: ["散、轻、争、交、衢、重、圮、围、死"] },
      { title: "军心变化", items: ["深则专", "无所往则固", "死地则战"] },
      { title: "将军之事", items: ["静以幽", "正以治", "愚士卒耳目", "投之于险"] }
    ],
    points: ["九地篇是处境心理学。", "不同地势对应不同军心和行动策略。", "死地不是口号，而是无退路时的组织动员。"],
    cards: [
      { q: "九地中最极端的是哪类？", a: "死地，疾战则存，不疾战则亡。" },
      { q: "深入敌境会怎样？", a: "深入则专。" },
      { q: "率然比喻说明什么？", a: "组织要首尾相应，如一体行动。" }
    ]
  },
  huogong: {
    branches: [
      { title: "五火", items: ["火人", "火积", "火辎", "火库", "火队"] },
      { title: "时机条件", items: ["发火有时", "起火有日", "风向制约"] },
      { title: "慎动边界", items: ["非利不动", "非得不用", "非危不战", "主不可以怒兴师"] }
    ],
    points: ["火攻是高风险手段，不是常规手段。", "时日、风向、内外响应都要满足。", "结尾重新回到慎战边界。"],
    cards: [
      { q: "火攻有几类？", a: "五类：火人、火积、火辎、火库、火队。" },
      { q: "火攻最重要的限制是什么？", a: "必须择时、择日、看风向。" },
      { q: "火攻篇最后强调什么？", a: "非利不动，非危不战，不能因怒兴师。" }
    ]
  },
  yongjian: {
    branches: [
      { title: "先知价值", items: ["日费千金", "争一日之胜", "不知敌情不仁"] },
      { title: "五间系统", items: ["乡间", "内间", "反间", "死间", "生间"] },
      { title: "反间枢纽", items: ["知敌间", "因而利之", "五间皆由反间贯通"] }
    ],
    points: ["用间篇用情报收束全书。", "先知不能靠鬼神、类比或度数，必须取于人。", "反间是五间系统的关键枢纽。"],
    cards: [
      { q: "先知从哪里来？", a: "必取于人，知敌之情者也。" },
      { q: "五间是哪五间？", a: "乡间、内间、反间、死间、生间。" },
      { q: "为什么反间重要？", a: "五间之事，知之必在于反间。" }
    ]
  }
};

const caocaoRules = [
  { chapterId: "zuozhan", terms: ["驰车", "革车", "带甲"], note: "驰车，轻车也；革车，重车也。带甲十万，士卒数也。", noteTranslation: "曹操解释兵车和兵员规模：驰车是轻车，革车是重车，带甲十万指士卒数量。" },
  { chapterId: "zuozhan", terms: ["千里馈粮"], note: "越境千里。", noteTranslation: "远距离输粮，是跨境千里的后勤负担。" },
  { chapterId: "zuozhan", terms: ["久则钝兵", "久暴师"], note: "钝，弊也；屈，尽也。", noteTranslation: "久战会使兵器疲弊、力量耗尽。" },
  { chapterId: "zuozhan", terms: ["役不再籍", "粮不三载"], note: "籍，犹赋也。始用粮，后遂因食于敌。", noteTranslation: "不要反复征发民力；开始用本国粮，之后应尽量就敌取食。" },
  { chapterId: "zuozhan", terms: ["故兵贵胜"], note: "久则不利。兵犹火也，不戢将自焚也。", noteTranslation: "久战不利。战争像火，不加节制就会反烧自身。" },
  { chapterId: "mougong", terms: ["全国为上", "破国次之"], note: "敌举国来服，为上；以兵击破得之，为次也。", noteTranslation: "让敌国完整归服最好，用兵打破后取得则次一等。" },
  { chapterId: "mougong", terms: ["不战而屈"], note: "未战而敌自屈服。", noteTranslation: "还没有交战，对手已经屈服，这才是最高层次。" },
  { chapterId: "mougong", terms: ["上兵伐谋"], note: "敌始有谋，伐之易也。", noteTranslation: "敌人的谋划刚开始时破坏它，最容易。" },
  { chapterId: "mougong", terms: ["其下攻城"], note: "敌国已收其外粮城守，攻之为下也。", noteTranslation: "敌人已经收粮据城而守，再攻城就是下策。" },
  { chapterId: "mougong", terms: ["十则围之"], note: "以十敌一，则围之。", noteTranslation: "兵力十倍于敌，可以围困。" },
  { chapterId: "mougong", terms: ["知彼知己"], note: "知彼知己，百战不殆。", noteTranslation: "既了解对手也了解自己，多次作战也不至危险。" },
  { chapterId: "junxing", terms: ["不可胜在己", "可胜在敌"], note: "守，固备也。自修治，以待敌之虚懈也。", noteTranslation: "不可胜在于自己守备坚固；可胜在于等待敌人出现虚懈。" },
  { chapterId: "junxing", terms: ["胜可知"], note: "见成形也。", noteTranslation: "胜利可以被判断，是因为形势已经显现。" },
  { chapterId: "junxing", terms: ["胜兵先胜"], note: "有谋与无虑也。", noteTranslation: "胜兵先有谋划再作战，败兵则没有深虑。" },
  { chapterId: "junxing", terms: ["一曰度", "地生度"], note: "胜败之政，用兵之法， 当以此五事称量，知敌之情。", noteTranslation: "判断胜败要用度、量、数、称、胜来衡量敌情。" },
  { chapterId: "bingshi", terms: ["治众如治寡"], note: "部曲为分，什伍为数。", noteTranslation: "治理大军如治理小队，靠的是分部和编制。" },
  { chapterId: "bingshi", terms: ["奇正是也"], note: "先出合战为正，后出为奇。", noteTranslation: "先出合战的是正，后出变化的是奇。" },
  { chapterId: "bingshi", terms: ["以正合", "以奇胜"], note: "正者当敌，奇兵击不备。", noteTranslation: "正兵正面当敌，奇兵攻击其不备。" },
  { chapterId: "bingshi", terms: ["求之于势"], note: "求之于势者，专任权也。", noteTranslation: "求势，就是善于运用权变和条件。" },
  { chapterId: "xushi", terms: ["先处战地"], note: "力有余也。", noteTranslation: "先到战地等待敌人，力量更充裕。" },
  { chapterId: "xushi", terms: ["致人而不致于人"], note: "诱之以利也。", noteTranslation: "让敌人来，是用利益调动他。" },
  { chapterId: "xushi", terms: ["攻其所必救"], note: "绝其粮道，守其归路，攻其君主也。", noteTranslation: "攻击敌人必救之处，如粮道、归路或君主所在。" },
  { chapterId: "xushi", terms: ["避实而击虚"], note: "兵因敌而制胜。", noteTranslation: "用兵要因敌变化来制定取胜方法。" },
  { chapterId: "junzheng", terms: ["军争为难"], note: "从始受命，至于交和，军争为难也。", noteTranslation: "从受命到两军相对，最难的是争夺主动权。" },
  { chapterId: "junzheng", terms: ["以迂为直"], note: "示以远，迩其道里，先敌至也。", noteTranslation: "表面示远，实际走近路，先敌到达。" },
  { chapterId: "junzheng", terms: ["军无辎重则亡"], note: "无此三者，亡之道也。", noteTranslation: "没有辎重、粮食、积蓄，是败亡之道。" },
  { chapterId: "junzheng", terms: ["三军可夺气"], note: "左氏言一鼓作气，再而衰，三而竭。", noteTranslation: "士气会从盛转衰，要避其锐气、击其惰归。" },
  { chapterId: "jiubian", terms: ["途有所不由", "君命有所不受"], note: "苟便于事，不拘于君命也。", noteTranslation: "如果有利于事情成功，就不能机械拘泥于君命。" },
  { chapterId: "jiubian", terms: ["智者之虑"], note: "在利思害，在害思利， 当难行权也。", noteTranslation: "有利时要想到害处，有害时要看到利处，困难中要权变。" },
  { chapterId: "jiubian", terms: ["无恃其不来"], note: "安不忘危，常设备也。", noteTranslation: "不要寄希望于敌人不来，要常备不懈。" },
  { chapterId: "jiubian", terms: ["必死，可杀"], note: "勇而无虑，必欲死斗，不可曲挠，可以奇伏中之。", noteTranslation: "有勇无谋、一味死斗的将领，容易被奇伏击中。" },
  { chapterId: "xingjun", terms: ["绝山依谷"], note: "近水草，便利也。", noteTranslation: "靠近水草，是为了便利驻军和补给。" },
  { chapterId: "xingjun", terms: ["半济而击"], note: "半渡，势不可并，故可败。", noteTranslation: "敌人半渡时阵势不能完整，所以可以击败。" },
  { chapterId: "xingjun", terms: ["鸟起者"], note: "鸟起其上，下有伏兵。", noteTranslation: "鸟忽然飞起，下面可能有伏兵。" },
  { chapterId: "xingjun", terms: ["数赏者，窘也", "数罚者，困也"], note: "数赏者，窘也；数罚者，困也。", noteTranslation: "频繁赏赐说明窘迫，频繁处罚说明困顿。" },
  { chapterId: "dixing", terms: ["通者", "挂者", "支者"], note: "此六者，地之形也。", noteTranslation: "这六类就是地形的基本形态。" },
  { chapterId: "dixing", terms: ["凡此六者，非天之灾"], note: "其势若此，必走之兵也。", noteTranslation: "这些败因不是天灾，而是将领判断和组织失误。" },
  { chapterId: "dixing", terms: ["地形者，兵之助"], note: "欲战，审地形以立胜也。", noteTranslation: "要作战，就要审察地形来建立胜利条件。" },
  { chapterId: "dixing", terms: ["视卒如婴儿"], note: "恩不可专用，罚不可独任。", noteTranslation: "带兵不能只用恩，也不能只用罚。" },
  { chapterId: "jiudi", terms: ["有散地", "有轻地", "有争地"], note: "此九地之名也。", noteTranslation: "这是九种作战处境的名称。" },
  { chapterId: "jiudi", terms: ["先夺其所爱"], note: "夺其所恃之利。", noteTranslation: "先夺取敌人所依赖的关键利益。" },
  { chapterId: "jiudi", terms: ["深入则专"], note: "拘，专也。", noteTranslation: "深入敌境，军心会更专一。" },
  { chapterId: "jiudi", terms: ["死地则战"], note: "励士心也。", noteTranslation: "处于死地时，要激励士卒决战之心。" },
  { chapterId: "huogong", terms: ["凡火攻有五"], note: "以火攻， 当择时日也。", noteTranslation: "火攻必须选择合适时机和日期。" },
  { chapterId: "huogong", terms: ["行火必有因"], note: "因奸人也。", noteTranslation: "发动火攻需要内应或可利用的人。" },
  { chapterId: "huogong", terms: ["烟火必素具"], note: "烧具也。", noteTranslation: "火攻器具必须预先准备。" },
  { chapterId: "huogong", terms: ["天之燥"], note: "燥者，旱也。", noteTranslation: "所谓天燥，就是天气干旱。" },
  { chapterId: "huogong", terms: ["火发于内"], note: "以兵应之也。", noteTranslation: "火从内部发动，外部兵力要及时响应。" },
  { chapterId: "huogong", terms: ["可从而从之", "不可从则止"], note: "见可而进，知难而退。", noteTranslation: "看到可乘之机就进攻，知道难以成功就停止。" },
  { chapterId: "huogong", terms: ["火发上风"], note: "不便也。", noteTranslation: "在上风处起火，不宜从下风方向进攻。" },
  { chapterId: "huogong", terms: ["昼风久", "夜风止"], note: "数当然也。", noteTranslation: "这是风势昼夜变化的常理。" },
  { chapterId: "huogong", terms: ["以火佐攻者明"], note: "取胜明也。", noteTranslation: "用火辅助进攻，取胜路径更明。" },
  { chapterId: "huogong", terms: ["水可以绝", "不可以夺"], note: "水但能绝敌粮道、分敌军，不可夺敌蓄积。", noteTranslation: "水攻能断敌粮道、分割敌军，但不能夺取敌方蓄积。" },
  { chapterId: "huogong", terms: ["不修其功者凶", "费留"], note: "若水之留，不复还也。或曰：赏不以时，但留费也，赏善不逾日也。", noteTranslation: "战后不及时修明功业和赏罚，就像水滞留不返，会形成浪费和灾祸。" },
  { chapterId: "huogong", terms: ["非利不动", "非危不战"], note: "不得已而用兵。", noteTranslation: "用兵必须出于不得已和符合利益，不能因情绪行动。" },
  { chapterId: "huogong", terms: ["合于利而动", "不合而止"], note: "不以己之喜怒用兵也。", noteTranslation: "不能因为自己的喜怒来用兵，必须看是否合乎利益。" },
  { chapterId: "yongjian", terms: ["先知者"], note: "不可以祷祀而求。", noteTranslation: "先知不能靠祈祷鬼神获得。" },
  { chapterId: "yongjian", terms: ["必取于人"], note: "因间人也。", noteTranslation: "必须通过间谍和知情之人获得敌情。" },
  { chapterId: "yongjian", terms: ["用间有五"], note: "同时任用五间也。", noteTranslation: "五种间谍渠道可以同时使用。" },
  { chapterId: "yongjian", terms: ["反间不可不厚"], note: "舍，居止也。", noteTranslation: "要善待、安置并利用敌方间谍，反间尤其重要。" }
];

function findCaocaoNote(chapterId, sentence) {
  return caocaoRules.find((rule) => rule.chapterId === chapterId && rule.terms.some((term) => sentence.includes(term))) || null;
}

function inferSentenceGuide(chapter, sentence, index) {
  const meta = getChapterMeta(chapter.id);
  const matchedRules = guideRules.filter((rule) =>
    (!rule.chapters || rule.chapters.includes(chapter.id)) &&
    rule.terms.some((term) => sentence.includes(term))
  );
  const conceptIds = [...new Set(matchedRules.flatMap((rule) => rule.conceptIds))].filter(getConcept);
  const conceptLabels = conceptIds.map((id) => getConcept(id)?.label).filter(Boolean);
  const keywords = conceptLabels.length ? conceptLabels.slice(0, 4) : (meta.concepts || []).slice(0, 4);
  const reading = matchedRules[0]?.reading || `这句话服务于《${chapter.title}》的主题：${meta.theme}。`;
  const caocao = findCaocaoNote(chapter.id, sentence);
  const fallbackFocus = keywords.length ? `可抓住“${keywords.slice(0, 3).join("、")}”` : `可先抓住本篇主题“${meta.theme}”`;
  return {
    id: `${chapter.id}-${String(index + 1).padStart(2, "0")}`,
    index: `${chapter.title} ${String(index + 1).padStart(2, "0")}`,
    original: sentence,
    literal: `句意：${reading}`,
    plain: matchedRules.length
      ? matchedRules.map((rule) => rule.reading).slice(0, 2).join("；")
      : `${fallbackFocus}来理解，并把它放回“${meta.question}”这个问题中。`,
    structure: `${chapter.title} · 第 ${index + 1} 句 / 全篇 ${splitIntoSentences(chapter.fullText || []).length} 句`,
    keywords,
    conceptIds,
    note: caocao?.note || "",
    noteTranslation: caocao?.noteTranslation || "",
    tip: matchedRules.length > 1
      ? `这句同时关联 ${conceptLabels.join("、")}，建议点开概念图谱看它们的关系。`
      : `先抓住关键词“${keywords.join("、")}”，再回到本篇全文复读。`
  };
}

function splitIntoSentences(paragraphs) {
  return paragraphs.flatMap((paragraph) => String(paragraph || "")
    .match(/[^。！？；]+[。！？；]?/g) || [])
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function generatedSentenceGuide(chapter, sentence, index, usedNotes = new Set()) {
  const guide = inferSentenceGuide(chapter, sentence, index);
  if (guide.note) {
    if (usedNotes.has(guide.note)) {
      guide.note = "";
      guide.noteTranslation = "";
    } else {
      usedNotes.add(guide.note);
    }
  }
  return guide;
}

function getChapterSentences(chapter) {
  if (Array.isArray(chapter.sentences) && chapter.sentences.length > 0) return chapter.sentences;
  const usedNotes = new Set();
  return splitIntoSentences(chapter.fullText || []).map((sentence, index) => generatedSentenceGuide(chapter, sentence, index, usedNotes));
}

async function loadAll() {
  const [book, chapters, graph] = await Promise.all([
    fetchJson("./data/book.json"),
    fetchJson("./data/chapters.json"),
    fetchJson("./data/concepts.json")
  ]);
  state.book = book;
  state.chapters = chapters;
  state.graph = graph;
}

function renderHome() {
  $("#architecture").innerHTML = state.book.architecture.map((item) => `
    <article class="card">
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.text)}</p>
    </article>
  `).join("");

  $("#chapterGrid").innerHTML = state.book.chapters.map((chapter) => `
    <a class="chapter-card" href="${chapterUrl(chapter.id)}">
      <small>第${chapter.order}篇 · ${escapeHtml(chapter.status)}</small>
      <strong>${escapeHtml(chapter.title)}</strong>
      <span>${escapeHtml(chapter.theme)}</span>
      <p>${escapeHtml(chapter.question)}</p>
      <div class="tag-row">${chapter.concepts.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
    </a>
  `).join("");

  $("#conceptSystem").innerHTML = conceptGroups.map((group) => `
    <article class="concept-group">
      <h3>${escapeHtml(group.title)}</h3>
      <p>${escapeHtml(group.text)}</p>
      <ul>${group.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
      <div class="tag-row">
        ${group.ids.map(getConcept).filter(Boolean).map((concept) => `<a class="tag" href="./concepts.html#${concept.id}">${escapeHtml(concept.label)}</a>`).join("")}
      </div>
    </article>
  `).join("");
}

function renderReader() {
  state.activeChapterId = getParam("chapter", "ji");
  const chapter = getChapter(state.activeChapterId);
  const meta = getChapterMeta(chapter.id);
  const sentences = getChapterSentences(chapter);
  state.activeSentenceId = sentences[0]?.id || "";
  state.activeChapterConceptId = getChapterConcepts(chapter)[0]?.id || "";
  getReadSet(chapter.id).add(state.activeSentenceId);

  document.title = `${chapter.title}｜章节阅读器`;
  $("#chapterHero").innerHTML = `
    <span class="eyebrow">Chapter ${meta.order}</span>
    <h1>${escapeHtml(chapter.title)}</h1>
    <p class="lead">${escapeHtml(chapter.summary)}</p>
    ${caocaoChapterNotes[chapter.id] ? `<div class="note-box"><strong>曹操篇题注</strong><p>${escapeHtml(caocaoChapterNotes[chapter.id].note)}</p><p><em>今译：</em>${escapeHtml(caocaoChapterNotes[chapter.id].noteTranslation)}</p></div>` : ""}
    <div class="tag-row">${meta.concepts.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
  `;
  const previous = state.book.chapters.find((item) => item.order === meta.order - 1);
  const next = state.book.chapters.find((item) => item.order === meta.order + 1);
  $("#chapterActions").innerHTML = `
    <a class="button" href="./index.html">返回十三篇目录</a>
    ${previous ? `<a class="button" data-chapter-nav="${previous.id}" href="${chapterUrl(previous.id)}">上一篇：${escapeHtml(previous.title)}</a>` : ""}
    ${next ? `<a class="button" data-chapter-nav="${next.id}" href="${chapterUrl(next.id)}">下一篇：${escapeHtml(next.title)}</a>` : ""}
    <a class="button" href="./concepts.html">查看全书概念图谱</a>
  `;

  $("#chapterSelect").innerHTML = state.book.chapters.map((item) => `
    <option value="${item.id}" ${item.id === chapter.id ? "selected" : ""}>第${item.order}篇 ${item.title}</option>
  `).join("");
  $("#chapterSelect").addEventListener("change", (event) => {
    window.location.href = chapterUrl(event.target.value);
  });

  renderReaderBody(chapter);
  renderChapterConceptGraph(chapter);
  renderChapterConceptPanel(chapter);
  renderStudyTools(chapter);

  const hashId = decodeURIComponent(window.location.hash.replace("#", ""));
  if (hashId && getChapterSentences(chapter).some((sentence) => sentence.id === hashId)) {
    setActiveSentence(hashId, true);
  }
}

function renderReaderBody(chapter) {
  const sentences = getChapterSentences(chapter);

  $("#sentenceNav").innerHTML = sentences.map((sentence) => `
    <button class="${sentence.id === state.activeSentenceId ? "active" : ""}" data-sentence="${sentence.id}" type="button">
      ${escapeHtml(sentence.index)} · ${escapeHtml(sentence.keywords.slice(0, 2).join(" / "))}
    </button>
  `).join("") + `<button class="full-text-jump" data-full-text-jump type="button">本篇全文复读</button>`;

  $("#sentenceList").innerHTML = sentences.map((sentence) => `
    <article class="sentence-card ${sentence.id === state.activeSentenceId ? "active" : ""}" id="${sentence.id}" data-sentence-card="${sentence.id}">
      <div class="sentence-head"><span class="sentence-index">${escapeHtml(sentence.index)}</span></div>
      <div class="original">${escapeHtml(sentence.original)}</div>
      <div class="translation">${escapeHtml(sentence.literal)}</div>
      ${sentence.note ? `<div class="note-box"><strong>曹操注</strong><p>${escapeHtml(sentence.note)}</p>${sentence.noteTranslation ? `<p><em>今译：</em>${escapeHtml(sentence.noteTranslation)}</p>` : ""}</div>` : ""}
      <p class="plain">${escapeHtml(sentence.plain)}</p>
      <div class="tag-row">${sentence.keywords.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
    </article>
  `).join("");

  $("#sentenceNav").querySelectorAll("[data-sentence]").forEach((button) => {
    button.addEventListener("click", () => setActiveSentence(button.dataset.sentence, true));
  });
  $("#sentenceNav").querySelector("[data-full-text-jump]")?.addEventListener("click", () => {
    document.getElementById("fullText")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("#sentenceList").querySelectorAll("[data-sentence-card]").forEach((card) => {
    card.addEventListener("click", () => {
      if (window.getSelection()?.toString().trim()) return;
      setActiveSentence(card.dataset.sentenceCard, false);
    });
  });

  renderSidePanel(chapter, state.activeSentenceId);
  renderFullText(chapter);
  updateProgress(chapter);
}

function setActiveSentence(sentenceId, shouldScroll) {
  const chapter = getChapter(state.activeChapterId);
  state.activeSentenceId = sentenceId;
  getReadSet(chapter.id).add(sentenceId);
  $("#sentenceNav").querySelectorAll("[data-sentence]").forEach((button) => {
    button.classList.toggle("active", button.dataset.sentence === sentenceId);
  });
  $("#sentenceList").querySelectorAll("[data-sentence-card]").forEach((card) => {
    card.classList.toggle("active", card.dataset.sentenceCard === sentenceId);
  });
  renderSidePanel(chapter, sentenceId);
  updateProgress(chapter);
  if (shouldScroll) {
    requestAnimationFrame(() => document.getElementById(sentenceId)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }
}

function renderSidePanel(chapter, sentenceId) {
  const sentences = getChapterSentences(chapter);
  const sentence = sentences.find((item) => item.id === sentenceId) || sentences[0];
  const concepts = (sentence.conceptIds || []).map(getConcept).filter(Boolean);
  $("#sidePanel").innerHTML = `
    <h3>当前句怎么读</h3>
    <div class="relation-list">
      <div class="relation-item"><strong>结构位置</strong><br>${escapeHtml(sentence.structure)}</div>
      <div class="relation-item"><strong>理解提示</strong><br>${escapeHtml(sentence.tip)}</div>
    </div>
    <h4>关联概念</h4>
    <div class="tag-row">${concepts.map((concept) => `<a class="tag" href="./concepts.html#${concept.id}">${escapeHtml(concept.label)}</a>`).join("")}</div>
  `;
}

function renderFullText(chapter) {
  $("#fullText").innerHTML = chapter.fullText.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("");
}

function getChapterConcepts(chapter) {
  const sentenceConceptIds = getChapterSentences(chapter).flatMap((sentence) => sentence.conceptIds || []);
  const sourceConceptIds = state.graph.concepts
    .filter((concept) => (concept.sourceRefs || []).some((ref) => ref.chapterId === chapter.id))
    .map((concept) => concept.id);
  const metaConceptIds = (getChapterMeta(chapter.id).concepts || [])
    .map((label) => getConceptByLabel(label)?.id)
    .filter(Boolean);
  return [...new Set([...sentenceConceptIds, ...sourceConceptIds, ...metaConceptIds])]
    .map(getConcept)
    .filter(Boolean);
}

function getChapterLinks(chapterConceptIds) {
  const set = new Set(chapterConceptIds);
  return state.graph.links.filter((link) => set.has(link.source) && set.has(link.target));
}

function renderScopedGraph(svg, concepts, links, activeId, onSelect) {
  const width = svg.clientWidth || 900;
  const height = svg.clientHeight || 420;
  const minX = Math.min(...concepts.map((concept) => concept.x));
  const maxX = Math.max(...concepts.map((concept) => concept.x));
  const minY = Math.min(...concepts.map((concept) => concept.y));
  const maxY = Math.max(...concepts.map((concept) => concept.y));
  const rangeX = Math.max(1, maxX - minX);
  const rangeY = Math.max(1, maxY - minY);
  const px = (x) => 44 + ((x - minX) / rangeX) * Math.max(1, width - 88);
  const py = (y) => 44 + ((y - minY) / rangeY) * Math.max(1, height - 88);
  const focused = new Set([activeId]);
  links.forEach((link) => {
    if (link.source === activeId) focused.add(link.target);
    if (link.target === activeId) focused.add(link.source);
  });
  svg.innerHTML = `
    <defs>
      <marker id="chapterArrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
        <path d="M0,0 L0,6 L9,3 z" fill="rgba(64,55,45,0.32)"></path>
      </marker>
    </defs>
    <g>
      ${links.map((link) => {
        const source = getConcept(link.source);
        const target = getConcept(link.target);
        const isFocused = link.source === activeId || link.target === activeId;
        return `<line class="link ${isFocused ? "" : "dimmed"}" x1="${px(source.x)}" y1="${py(source.y)}" x2="${px(target.x)}" y2="${py(target.y)}" marker-end="url(#chapterArrow)"></line>`;
      }).join("")}
    </g>
    <g>
      ${links.map((link) => {
        const source = getConcept(link.source);
        const target = getConcept(link.target);
        const isFocused = link.source === activeId || link.target === activeId;
        return `<text class="link-label ${isFocused ? "" : "dimmed"}" x="${(px(source.x) + px(target.x)) / 2}" y="${(py(source.y) + py(target.y)) / 2}">${escapeHtml(link.relation)}</text>`;
      }).join("")}
    </g>
    <g>
      ${concepts.map((concept) => `
        <g class="node ${focused.has(concept.id) ? "" : "dimmed"}" data-concept="${concept.id}" transform="translate(${px(concept.x)}, ${py(concept.y)})">
          <circle r="${Math.max(14, Math.min(24, concept.radius))}" ${concept.id === activeId ? 'style="fill:#a33a28;stroke:#7b2419;"' : ""}></circle>
          <text ${concept.id === activeId ? 'style="fill:#fffaf0;"' : ""}>${escapeHtml(concept.label)}</text>
        </g>
      `).join("")}
    </g>
  `;
  svg.querySelectorAll("[data-concept]").forEach((node) => {
    node.addEventListener("click", () => onSelect(node.dataset.concept));
  });
}

function buildChapterGraphLayout(chapter) {
  const studyData = getStudyData(chapter);
  const concepts = getChapterConcepts(chapter);
  const assigned = new Set();
  const branches = studyData.branches.map((branch, branchIndex) => {
    const branchText = `${branch.title} ${branch.items.join(" ")}`;
    const matched = concepts.filter((concept) => {
      if (assigned.has(concept.id)) return false;
      return branchText.includes(concept.label) || (concept.related || []).some((id) => branchText.includes(getConcept(id)?.label || ""));
    });
    matched.forEach((concept) => assigned.add(concept.id));
    return { ...branch, branchIndex, concepts: matched };
  });
  const remaining = concepts.filter((concept) => !assigned.has(concept.id));
  remaining.forEach((concept, index) => {
    branches[index % branches.length]?.concepts.push(concept);
  });
  return branches;
}

function renderChapterLearningGraph(svg, chapter, activeId, onSelect) {
  const width = svg.clientWidth || 900;
  const height = svg.clientHeight || 520;
  const studyData = getStudyData(chapter);
  const branches = buildChapterGraphLayout(chapter);
  const root = { x: width / 2, y: 42 };
  const branchY = 142;
  const conceptStartY = 246;
  const branchNodes = branches.map((branch, index) => ({
    ...branch,
    x: ((index + 1) / (branches.length + 1)) * width,
    y: branchY
  }));
  const conceptNodes = branchNodes.flatMap((branch) => {
    const cols = Math.min(3, Math.max(1, branch.concepts.length));
    return branch.concepts.map((concept, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const spread = Math.min(120, width / (branches.length + 2));
      const x = branch.x + (col - (cols - 1) / 2) * (spread / Math.max(1, cols - 1 || 1));
      const y = conceptStartY + row * 54;
      return { ...concept, branchIndex: branch.branchIndex, x, y };
    });
  });
  const conceptIdSet = new Set(conceptNodes.map((concept) => concept.id));
  const conceptLinks = state.graph.links.filter((link) => conceptIdSet.has(link.source) && conceptIdSet.has(link.target));
  const focused = new Set([activeId]);
  conceptLinks.forEach((link) => {
    if (link.source === activeId) focused.add(link.target);
    if (link.target === activeId) focused.add(link.source);
  });

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = `
    <defs>
      <marker id="chapterArrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
        <path d="M0,0 L0,6 L9,3 z" fill="rgba(64,55,45,0.32)"></path>
      </marker>
    </defs>
    <g>
      ${branchNodes.map((branch) => `<line class="link" x1="${root.x}" y1="${root.y + 22}" x2="${branch.x}" y2="${branch.y - 24}" marker-end="url(#chapterArrow)"></line>`).join("")}
      ${conceptNodes.map((concept) => {
        const branch = branchNodes.find((item) => item.branchIndex === concept.branchIndex);
        return `<line class="link ${focused.has(concept.id) ? "" : "dimmed"}" x1="${branch.x}" y1="${branch.y + 24}" x2="${concept.x}" y2="${concept.y - 18}" marker-end="url(#chapterArrow)"></line>`;
      }).join("")}
      ${conceptLinks.map((link) => {
        const source = conceptNodes.find((concept) => concept.id === link.source);
        const target = conceptNodes.find((concept) => concept.id === link.target);
        const isFocused = link.source === activeId || link.target === activeId;
        return `<line class="link ${isFocused ? "" : "dimmed"}" x1="${source.x}" y1="${source.y}" x2="${target.x}" y2="${target.y}" stroke-dasharray="4 5"></line>`;
      }).join("")}
    </g>
    <g>
      ${branchNodes.map((branch) => `<text class="link-label" x="${(root.x + branch.x) / 2}" y="${(root.y + branch.y) / 2}">展开</text>`).join("")}
      ${conceptLinks.map((link) => {
        const source = conceptNodes.find((concept) => concept.id === link.source);
        const target = conceptNodes.find((concept) => concept.id === link.target);
        const isFocused = link.source === activeId || link.target === activeId;
        return `<text class="link-label ${isFocused ? "" : "dimmed"}" x="${(source.x + target.x) / 2}" y="${(source.y + target.y) / 2}">${escapeHtml(link.relation)}</text>`;
      }).join("")}
    </g>
    <g class="topic-node root-node" transform="translate(${root.x}, ${root.y})">
      <rect x="-70" y="-24" width="140" height="48" rx="18"></rect>
      <text>${escapeHtml(chapter.title)}</text>
    </g>
    <g>
      ${branchNodes.map((branch) => `
        <g class="topic-node branch-node" transform="translate(${branch.x}, ${branch.y})">
          <rect x="-76" y="-24" width="152" height="48" rx="16"></rect>
          <text>${escapeHtml(branch.title)}</text>
        </g>
      `).join("")}
    </g>
    <g>
      ${conceptNodes.map((concept) => `
        <g class="node ${focused.has(concept.id) ? "" : "dimmed"}" data-concept="${concept.id}" transform="translate(${concept.x}, ${concept.y})">
          <circle r="${concept.id === activeId ? 20 : 17}" ${concept.id === activeId ? 'style="fill:#a33a28;stroke:#7b2419;"' : ""}></circle>
          <text ${concept.id === activeId ? 'style="fill:#fffaf0;"' : ""}>${escapeHtml(concept.label)}</text>
        </g>
      `).join("")}
    </g>
  `;
  svg.querySelectorAll("[data-concept]").forEach((node) => {
    node.addEventListener("click", () => onSelect(node.dataset.concept));
  });
}

function renderChapterConceptGraph(chapter) {
  const concepts = getChapterConcepts(chapter);
  const svg = $("#chapterConceptSvg");
  if (!concepts.length) {
    svg.innerHTML = "";
    return;
  }
  if (!state.activeChapterConceptId || !concepts.some((concept) => concept.id === state.activeChapterConceptId)) {
    state.activeChapterConceptId = concepts[0].id;
  }
  renderChapterLearningGraph(svg, chapter, state.activeChapterConceptId, (conceptId) => {
    state.activeChapterConceptId = conceptId;
    renderChapterConceptGraph(chapter);
    renderChapterConceptPanel(chapter);
  });
}

function renderChapterConceptPanel(chapter) {
  const concepts = getChapterConcepts(chapter);
  const concept = getConcept(state.activeChapterConceptId) || concepts[0];
  const panel = $("#chapterConceptPanel");
  if (!concept) {
    panel.innerHTML = `<p>本篇暂无概念数据。</p>`;
    return;
  }
  const links = getChapterLinks(concepts.map((item) => item.id)).filter((link) => link.source === concept.id || link.target === concept.id);
  panel.innerHTML = `
    <span class="eyebrow">Chapter Concept</span>
    <h3>${escapeHtml(concept.label)}</h3>
    <p>${escapeHtml(concept.definition)}</p>
    <div class="note-box">${escapeHtml(concept.quote)}</div>
    <h4>本篇关系</h4>
    <div class="relation-list">${links.map((link) => {
      const source = getConcept(link.source);
      const target = getConcept(link.target);
      return `<div class="relation-item">${escapeHtml(source?.label || link.source)} <strong>${escapeHtml(link.relation)}</strong> ${escapeHtml(target?.label || link.target)}</div>`;
    }).join("") || "<div class='relation-item'>本篇内暂无直接关系边。</div>"}</div>
    <h4>本篇出处</h4>
    <div class="source-list">${(concept.sourceRefs || []).filter((ref) => ref.chapterId === chapter.id).map((ref) => `<a href="${sourceUrl(ref)}">${escapeHtml(getChapterMeta(ref.chapterId)?.title || ref.chapterId)}${ref.sentenceId ? ` · ${escapeHtml(ref.sentenceId)}` : ""}</a>`).join("") || "<div class='relation-item'>来自本篇主题概念。</div>"}</div>
  `;
}

function getStudyData(chapter) {
  const meta = getChapterMeta(chapter.id);
  return chapterStudyData[chapter.id] || {
    branches: [
      { title: meta.theme, items: (meta.concepts || []).slice(0, 4) },
      { title: "核心问题", items: [meta.question] },
      { title: "阅读提示", items: [chapter.summary] }
    ],
    points: [meta.question, chapter.summary],
    cards: [
      { q: `《${chapter.title}》主要解决什么？`, a: meta.question },
      { q: `记忆《${chapter.title}》先抓什么？`, a: (meta.concepts || []).join("、") }
    ]
  };
}

function renderStudyTools(chapter) {
  const data = getStudyData(chapter);
  $("#chapterMindmap").innerHTML = `
    <div class="mindmap-root">${escapeHtml(chapter.title)}</div>
    <div class="mindmap-branches">
      ${data.branches.map((branch) => `
        <div class="mindmap-branch">
          <strong>${escapeHtml(branch.title)}</strong>
          <ul>${branch.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        </div>
      `).join("")}
    </div>
  `;
  $("#memoryPoints").innerHTML = `
    <h3>记忆要点</h3>
    <ol>${data.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ol>
  `;
  $("#memoryCards").innerHTML = data.cards.map((card) => `
    <article class="memory-card">
      <strong>${escapeHtml(card.q)}</strong>
      <p>${escapeHtml(card.a)}</p>
    </article>
  `).join("");
}

function updateProgress(chapter) {
  const total = getChapterSentences(chapter).length;
  $("#progressCard").textContent = `已读 ${getReadSet(chapter.id).size} / ${total}`;
}

function renderConceptsPage() {
  const initial = decodeURIComponent(window.location.hash.replace("#", "")) || "miaoSuan";
  if (getConcept(initial)) state.activeConceptId = initial;
  renderGraphToolbar();
  renderConceptGraph();
  renderConceptPanel();
  renderGraphInsights();
  window.addEventListener("resize", renderConceptGraph);
}

function getFocusedConceptIds() {
  const group = conceptGroups.find((item) => item.id === state.activeGraphGroup);
  const focused = new Set(group && group.id !== "all" ? group.ids : [state.activeConceptId]);
  focused.add(state.activeConceptId);
  state.graph.links.forEach((link) => {
    if (link.source === state.activeConceptId) focused.add(link.target);
    if (link.target === state.activeConceptId) focused.add(link.source);
  });
  return focused;
}

function isLinkVisibleInGraph(link) {
  if (state.activeGraphGroup === "all") return true;
  const group = conceptGroups.find((item) => item.id === state.activeGraphGroup);
  if (!group) return true;
  const ids = new Set(group.ids);
  return ids.has(link.source) || ids.has(link.target);
}

function renderGraphToolbar() {
  const toolbar = $("#graphToolbar");
  const buttons = [{ id: "all", title: "全部概念" }, ...conceptGroups.map((group) => ({ id: group.id, title: group.title.replace(/：.*/, "") }))];
  toolbar.innerHTML = buttons.map((button) => `
    <button class="${button.id === state.activeGraphGroup ? "active" : ""}" data-graph-group="${button.id}" type="button">${escapeHtml(button.title)}</button>
  `).join("");
  toolbar.querySelectorAll("[data-graph-group]").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeGraphGroup = button.dataset.graphGroup;
      renderGraphToolbar();
      renderConceptGraph();
      renderGraphInsights();
    });
  });
}

function renderConceptGraph() {
  const svg = $("#conceptSvg");
  const width = svg.clientWidth || 900;
  const height = svg.clientHeight || 620;
  const scaleX = width / 100;
  const scaleY = height / 100;
  const focused = getFocusedConceptIds();
  const visibleLinks = state.graph.links.filter(isLinkVisibleInGraph);
  svg.innerHTML = `
    <defs>
      <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
        <path d="M0,0 L0,6 L9,3 z" fill="rgba(64,55,45,0.32)"></path>
      </marker>
    </defs>
    <g>
      ${visibleLinks.map((link) => {
        const source = getConcept(link.source);
        const target = getConcept(link.target);
        if (!source || !target) return "";
        const isFocused = link.source === state.activeConceptId || link.target === state.activeConceptId;
        return `<line class="link ${isFocused ? "" : "dimmed"}" x1="${source.x * scaleX}" y1="${source.y * scaleY}" x2="${target.x * scaleX}" y2="${target.y * scaleY}" marker-end="url(#arrow)"></line>`;
      }).join("")}
    </g>
    <g>
      ${visibleLinks.map((link) => {
        const source = getConcept(link.source);
        const target = getConcept(link.target);
        if (!source || !target) return "";
        const isFocused = link.source === state.activeConceptId || link.target === state.activeConceptId;
        return `<text class="link-label ${isFocused ? "" : "dimmed"}" x="${((source.x + target.x) / 2) * scaleX}" y="${((source.y + target.y) / 2) * scaleY}">${escapeHtml(link.relation)}</text>`;
      }).join("")}
    </g>
    <g>
      ${state.graph.concepts.map((concept) => `
        <g class="node ${focused.has(concept.id) ? "" : "dimmed"}" data-concept="${concept.id}" transform="translate(${concept.x * scaleX}, ${concept.y * scaleY})">
          <circle r="${concept.radius}" ${concept.id === state.activeConceptId ? 'style="fill:#a33a28;stroke:#7b2419;"' : ""}></circle>
          <text ${concept.id === state.activeConceptId ? 'style="fill:#fffaf0;"' : ""}>${escapeHtml(concept.label)}</text>
        </g>
      `).join("")}
    </g>
  `;
  svg.querySelectorAll("[data-concept]").forEach((node) => {
    node.addEventListener("click", () => {
      state.activeConceptId = node.dataset.concept;
      history.replaceState(null, "", `#${state.activeConceptId}`);
      renderConceptGraph();
      renderConceptPanel();
    });
  });
}

function renderGraphInsights() {
  $("#graphInsights").innerHTML = conceptGroups.map((group) => `
    <article class="concept-group">
      <h3>${escapeHtml(group.title)}</h3>
      <p>${escapeHtml(group.text)}</p>
      <ul>${group.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
      <div class="tag-row">
        ${group.ids.map(getConcept).filter(Boolean).map((concept) => `<a class="tag" href="#${concept.id}" data-insight-concept="${concept.id}">${escapeHtml(concept.label)}</a>`).join("")}
      </div>
    </article>
  `).join("");
  $("#graphInsights").querySelectorAll("[data-insight-concept]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      state.activeConceptId = link.dataset.insightConcept;
      history.replaceState(null, "", `#${state.activeConceptId}`);
      renderConceptGraph();
      renderConceptPanel();
    });
  });
}

function renderConceptPanel() {
  const concept = getConcept(state.activeConceptId) || state.graph.concepts[0];
  const relations = state.graph.links.filter((link) => link.source === concept.id || link.target === concept.id);
  $("#conceptPanel").innerHTML = `
    <span class="eyebrow">Concept</span>
    <h2>${escapeHtml(concept.label)}</h2>
    <p>${escapeHtml(concept.definition)}</p>
    <div class="note-box">${escapeHtml(concept.quote)}</div>
    <h4>关系说明</h4>
    <div class="relation-list">${relations.map((link) => {
      const source = getConcept(link.source);
      const target = getConcept(link.target);
      return `<div class="relation-item">${escapeHtml(source?.label || link.source)} <strong>${escapeHtml(link.relation)}</strong> ${escapeHtml(target?.label || link.target)}</div>`;
    }).join("") || "<div class='relation-item'>暂无关系数据。</div>"}</div>
    <h4>原文出处</h4>
    <div class="source-list">${(concept.sourceRefs || []).map((ref) => `<a href="${sourceUrl(ref)}">${escapeHtml(getChapterMeta(ref.chapterId)?.title || ref.chapterId)}${ref.sentenceId ? ` · ${escapeHtml(ref.sentenceId)}` : ""}</a>`).join("")}</div>
  `;
}

async function init() {
  try {
    await loadAll();
    const page = document.body.dataset.page;
    if (page === "home") renderHome();
    if (page === "reader") renderReader();
    if (page === "concepts") renderConceptsPage();
  } catch (error) {
    document.body.innerHTML = `<main class="error-box"><h1>页面加载失败</h1><p>${escapeHtml(error.message)}</p><p>请使用静态服务器预览，或检查数据文件是否完整。</p></main>`;
  }
}

init();

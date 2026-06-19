export type DailyWordCategory = "poem" | "proverb" | "essay" | "lyric";

export type DailyWord = {
  text: string;
  author: string;
  source: string;
  category: DailyWordCategory;
};

export const DAILY_WORDS: DailyWord[] = [
  { text: "且将新火试新茶，诗酒趁年华。", author: "苏轼", source: "望江南", category: "poem" },
  { text: "人间有味是清欢。", author: "苏轼", source: "浣溪沙", category: "poem" },
  { text: "但愿人长久，千里共婵娟。", author: "苏轼", source: "水调歌头", category: "poem" },
  { text: "回首向来萧瑟处，归去，也无风雨也无晴。", author: "苏轼", source: "定风波", category: "poem" },
  { text: "竹外桃花三两枝，春江水暖鸭先知。", author: "苏轼", source: "惠崇春江晚景", category: "poem" },
  { text: "小舟从此逝，江海寄余生。", author: "苏轼", source: "临江仙", category: "poem" },
  { text: "欲把西湖比西子，淡妆浓抹总相宜。", author: "苏轼", source: "饮湖上初晴后雨", category: "poem" },
  { text: "人生到处知何似，应似飞鸿踏雪泥。", author: "苏轼", source: "和子由渑池怀旧", category: "poem" },
  { text: "明月松间照，清泉石上流。", author: "王维", source: "山居秋暝", category: "poem" },
  { text: "行到水穷处，坐看云起时。", author: "王维", source: "终南别业", category: "poem" },
  { text: "江流天地外，山色有无中。", author: "王维", source: "汉江临眺", category: "poem" },
  { text: "人闲桂花落，夜静春山空。", author: "王维", source: "鸟鸣涧", category: "poem" },
  { text: "独坐幽篁里，弹琴复长啸。", author: "王维", source: "竹里馆", category: "poem" },
  { text: "劝君更尽一杯酒，西出阳关无故人。", author: "王维", source: "送元二使安西", category: "poem" },
  { text: "举杯邀明月，对影成三人。", author: "李白", source: "月下独酌", category: "poem" },
  { text: "相看两不厌，只有敬亭山。", author: "李白", source: "独坐敬亭山", category: "poem" },
  { text: "两岸猿声啼不住，轻舟已过万重山。", author: "李白", source: "早发白帝城", category: "poem" },
  { text: "今人不见古时月，今月曾经照古人。", author: "李白", source: "把酒问月", category: "poem" },
  { text: "桃花潭水深千尺，不及汪伦送我情。", author: "李白", source: "赠汪伦", category: "poem" },
  { text: "众鸟高飞尽，孤云独去闲。", author: "李白", source: "独坐敬亭山", category: "poem" },
  { text: "星垂平野阔，月涌大江流。", author: "杜甫", source: "旅夜书怀", category: "poem" },
  { text: "无边落木萧萧下，不尽长江滚滚来。", author: "杜甫", source: "登高", category: "poem" },
  { text: "两个黄鹂鸣翠柳，一行白鹭上青天。", author: "杜甫", source: "绝句", category: "poem" },
  { text: "露从今夜白，月是故乡明。", author: "杜甫", source: "月夜忆舍弟", category: "poem" },
  { text: "海上生明月，天涯共此时。", author: "张九龄", source: "望月怀远", category: "poem" },
  { text: "落霞与孤鹜齐飞，秋水共长天一色。", author: "王勃", source: "滕王阁序", category: "poem" },
  { text: "海内存知己，天涯若比邻。", author: "王勃", source: "送杜少府之任蜀州", category: "poem" },
  { text: "何当共剪西窗烛，却话巴山夜雨时。", author: "李商隐", source: "夜雨寄北", category: "poem" },
  { text: "此情可待成追忆，只是当时已惘然。", author: "李商隐", source: "锦瑟", category: "poem" },
  { text: "小楼一夜听春雨，深巷明朝卖杏花。", author: "陆游", source: "临安春雨初霁", category: "poem" },
  { text: "采菊东篱下，悠然见南山。", author: "陶渊明", source: "饮酒", category: "poem" },
  { text: "此中有真意，欲辨已忘言。", author: "陶渊明", source: "饮酒", category: "poem" },
  { text: "野旷天低树，江清月近人。", author: "孟浩然", source: "宿建德江", category: "poem" },
  { text: "绿树村边合，青山郭外斜。", author: "孟浩然", source: "过故人庄", category: "poem" },
  { text: "曲径通幽处，禅房花木深。", author: "常建", source: "题破山寺后禅院", category: "poem" },
  { text: "春江潮水连海平，海上明月共潮生。", author: "张若虚", source: "春江花月夜", category: "poem" },
  { text: "江畔何人初见月，江月何年初照人。", author: "张若虚", source: "春江花月夜", category: "poem" },
  { text: "沉舟侧畔千帆过，病树前头万木春。", author: "刘禹锡", source: "酬乐天扬州初逢席上见赠", category: "poem" },
  { text: "东边日出西边雨，道是无晴却有晴。", author: "刘禹锡", source: "竹枝词", category: "poem" },

  { text: "落英缤纷，芳草鲜美。", author: "陶渊明", source: "桃花源记", category: "essay" },
  { text: "云无心以出岫，鸟倦飞而知还。", author: "陶渊明", source: "归去来兮辞", category: "essay" },
  { text: "醉翁之意不在酒，在乎山水之间也。", author: "欧阳修", source: "醉翁亭记", category: "essay" },
  { text: "野芳发而幽香，佳木秀而繁阴。", author: "欧阳修", source: "醉翁亭记", category: "essay" },
  { text: "山不在高，有仙则名。水不在深，有龙则灵。", author: "刘禹锡", source: "陋室铭", category: "essay" },
  { text: "苔痕上阶绿，草色入帘青。", author: "刘禹锡", source: "陋室铭", category: "essay" },
  { text: "出淤泥而不染，濯清涟而不妖。", author: "周敦颐", source: "爱莲说", category: "essay" },
  { text: "寄蜉蝣于天地，渺沧海之一粟。", author: "苏轼", source: "赤壁赋", category: "essay" },
  { text: "惟江上之清风，与山间之明月，耳得之而为声，目遇之而成色。", author: "苏轼", source: "赤壁赋", category: "essay" },
  { text: "月出于东山之上，徘徊于斗牛之间。", author: "苏轼", source: "赤壁赋", category: "essay" },
  { text: "潭中鱼可百许头，皆若空游无所依。", author: "柳宗元", source: "小石潭记", category: "essay" },
  { text: "日光下澈，影布石上，佁然不动。", author: "柳宗元", source: "小石潭记", category: "essay" },
  { text: "风烟俱净，天山共色。从流飘荡，任意东西。", author: "吴均", source: "与朱元思书", category: "essay" },
  { text: "鸢飞戾天者，望峰息心；经纶世务者，窥谷忘反。", author: "吴均", source: "与朱元思书", category: "essay" },
  { text: "世事漫随流水，算来一梦浮生。", author: "沈复", source: "浮生六记", category: "essay" },
  { text: "月光如水，雾露沾衣，相与坐语，舟轻如梦。", author: "张岱", source: "陶庵梦忆", category: "essay" },
  { text: "文章本天成，妙手偶得之。", author: "陆游", source: "示儿", category: "essay" },
  { text: "人固有一死，或重于泰山，或轻于鸿毛。", author: "司马迁", source: "报任安书", category: "essay" },
  { text: "举世皆浊我独清，众人皆醉我独醒。", author: "屈原", source: "渔父", category: "essay" },
  { text: "渔舟唱晚，响穷彭蠡之滨；雁阵惊寒，声断衡阳之浦。", author: "王勃", source: "滕王阁序", category: "essay" },
  { text: "潦水尽而寒潭清，烟光凝而暮山紫。", author: "王勃", source: "滕王阁序", category: "essay" },
  { text: "同是天涯沦落人，相逢何必曾相识。", author: "白居易", source: "琵琶行", category: "essay" },
  { text: "此时无声胜有声。", author: "白居易", source: "琵琶行", category: "essay" },
  { text: "大弦嘈嘈如急雨，小弦切切如私语。", author: "白居易", source: "琵琶行", category: "essay" },
  { text: "良辰美景奈何天，赏心乐事谁家院。", author: "汤显祖", source: "牡丹亭", category: "essay" },
  { text: "原来姹紫嫣红开遍，似这般都付与断井颓垣。", author: "汤显祖", source: "牡丹亭", category: "essay" },
  { text: "花落水流红，闲愁万种，无语怨东风。", author: "王实甫", source: "西厢记", category: "essay" },

  { text: "众里寻他千百度，蓦然回首，那人却在，灯火阑珊处。", author: "辛弃疾", source: "青玉案", category: "lyric" },
  { text: "我见青山多妩媚，料青山见我应如是。", author: "辛弃疾", source: "贺新郎", category: "lyric" },
  { text: "稻花香里说丰年，听取蛙声一片。", author: "辛弃疾", source: "西江月", category: "lyric" },
  { text: "常记溪亭日暮，沉醉不知归路。", author: "李清照", source: "如梦令", category: "lyric" },
  { text: "此情无计可消除，才下眉头，却上心头。", author: "李清照", source: "一剪梅", category: "lyric" },
  { text: "寻寻觅觅，冷冷清清，凄凄惨惨戚戚。", author: "李清照", source: "声声慢", category: "lyric" },
  { text: "山一程，水一程，身向榆关那畔行。", author: "纳兰性德", source: "长相思", category: "lyric" },
  { text: "人生若只如初见，何事秋风悲画扇。", author: "纳兰性德", source: "木兰词", category: "lyric" },
  { text: "春水碧于天，画船听雨眠。", author: "韦庄", source: "菩萨蛮", category: "lyric" },
  { text: "玲珑骰子安红豆，入骨相思知不知。", author: "温庭筠", source: "南歌子", category: "lyric" },
  { text: "红酥手，黄縢酒，满城春色宫墙柳。", author: "陆游", source: "钗头凤", category: "lyric" },
  { text: "两情若是久长时，又岂在朝朝暮暮。", author: "秦观", source: "鹊桥仙", category: "lyric" },
  { text: "金风玉露一相逢，便胜却人间无数。", author: "秦观", source: "鹊桥仙", category: "lyric" },
  { text: "衣带渐宽终不悔，为伊消得人憔悴。", author: "柳永", source: "蝶恋花", category: "lyric" },
  { text: "无可奈何花落去，似曾相识燕归来。", author: "晏殊", source: "浣溪沙", category: "lyric" },
  { text: "昨夜西风凋碧树，独上高楼，望尽天涯路。", author: "晏殊", source: "蝶恋花", category: "lyric" },
  { text: "当时明月在，曾照彩云归。", author: "晏几道", source: "临江仙", category: "lyric" },
  { text: "记得小苹初见，两重心字罗衣。", author: "晏几道", source: "临江仙", category: "lyric" },
  { text: "试问闲愁都几许，一川烟草，满城风絮，梅子黄时雨。", author: "贺铸", source: "青玉案", category: "lyric" },
  { text: "问君能有几多愁，恰似一江春水向东流。", author: "李煜", source: "虞美人", category: "lyric" },
  { text: "林花谢了春红，太匆匆。", author: "李煜", source: "乌夜啼", category: "lyric" },
  { text: "二十四桥仍在，波心荡，冷月无声。", author: "姜夔", source: "扬州慢", category: "lyric" },
  { text: "叶上初阳干宿雨，水面清圆，一一风荷举。", author: "周邦彦", source: "苏幕遮", category: "lyric" },
  { text: "枯藤老树昏鸦，小桥流水人家，古道西风瘦马。", author: "马致远", source: "天净沙", category: "lyric" },
  { text: "曾经沧海难为水，除却巫山不是云。", author: "元稹", source: "离思", category: "lyric" },
  { text: "春蚕到死丝方尽，蜡炬成灰泪始干。", author: "李商隐", source: "无题", category: "lyric" },
  { text: "枝上柳绵吹又少，天涯何处无芳草。", author: "苏轼", source: "蝶恋花", category: "lyric" },
  { text: "十年生死两茫茫，不思量，自难忘。", author: "苏轼", source: "江城子", category: "lyric" },
  { text: "若得山花插满头，莫问奴归处。", author: "严蕊", source: "卜算子", category: "lyric" },
  { text: "雨打梨花深闭门，忘了青春，误了青春。", author: "唐寅", source: "一剪梅", category: "lyric" },
  { text: "如何让你遇见我，在我最美丽的时刻。", author: "席慕蓉", source: "一棵开花的树", category: "lyric" },
  { text: "记得早先少年时，大家诚诚恳恳，说一句，是一句。", author: "木心", source: "从前慢", category: "lyric" },
  { text: "红笺小字，说尽平生意。", author: "晏殊", source: "蝶恋花", category: "lyric" },
  { text: "明月别枝惊鹊，清风半夜鸣蝉。", author: "辛弃疾", source: "西江月", category: "lyric" },
  { text: "天街小雨润如酥，草色遥看近却无。", author: "韩愈", source: "早春呈水部张十八员外", category: "poem" },
  { text: "天阶夜色凉如水，卧看牵牛织女星。", author: "杜牧", source: "秋夕", category: "poem" },
  { text: "银烛秋光冷画屏，轻罗小扇扑流萤。", author: "杜牧", source: "秋夕", category: "poem" },

  // —— 世界文学（中文译文）——
  { text: "生如夏花之绚烂，死如秋叶之静美。", author: "泰戈尔", source: "飞鸟集", category: "poem" },
  { text: "世界以痛吻我，要我报之以歌。", author: "泰戈尔", source: "飞鸟集", category: "poem" },
  { text: "离你越近的地方，旅程就越远。", author: "泰戈尔", source: "吉檀迦利", category: "poem" },
  { text: "忧愁在我心房上留下笑影。", author: "泰戈尔", source: "吉檀迦利", category: "poem" },
  { text: "所谓的大路，不过是留给星辰引领的辽阔。", author: "惠特曼", source: "大路", category: "poem" },
  { text: "希望是长着羽毛的东西，栖息在灵魂深处。", author: "狄金森", source: "诗", category: "poem" },
  { text: "我孤独漫游，像一朵云。", author: "华兹华斯", source: "水仙", category: "poem" },
  { text: "美即是永恒之喜悦。", author: "济慈", source: "希腊古瓮颂", category: "poem" },
  { text: "古池，蛙跳入，水声闻。", author: "松尾芭蕉", source: "俳句", category: "poem" },
  { text: "五月雨细，以名刀佩侧。", author: "松尾芭蕉", source: "俳句", category: "poem" },
  { text: "春水煮茶，往来过客，茶烟渐起。", author: "与谢芜村", source: "俳句", category: "poem" },
  { text: "秋日，落叶纷纷，宛如天边的群鸟飞返故乡。", author: "里尔克", source: "秋日", category: "poem" },
  { text: "四月是最残忍的月份。", author: "艾略特", source: "荒原", category: "poem" },
  { text: "林中有两条路，我选择了人迹罕至的那一条。", author: "弗罗斯特", source: "未选择的路", category: "poem" },
  { text: "月亮升起来了，像一枚苍白的硬币。", author: "洛尔迦", source: "诗", category: "poem" },
  { text: "因寒冷与明亮，双颊变得绯红。", author: "帕斯捷尔纳克", source: "诗", category: "poem" },
  { text: "我在这里，在词的锋刃上。", author: "茨维塔耶娃", source: "诗", category: "poem" },
  { text: "理论是灰色的，而生命之树常青。", author: "歌德", source: "浮士德", category: "poem" },
  { text: "你不是沧海一粟，你便是整个海洋在一粒沙里。", author: "鲁米", source: "诗", category: "poem" },
  { text: "即使世界已面目全非，仍有微光在某处燃烧。", author: "哈菲兹", source: "诗", category: "poem" },
  { text: "我要在你身上做春天对樱桃树做的事。", author: "聂鲁达", source: "二十首情诗和一首绝望的歌", category: "poem" },
  { text: "我爱你，不只因你的样子，还因为与你在一起时我的样子。", author: "罗伊·克罗夫特", source: "爱", category: "poem" },

  { text: "穿过县界长长的隧道，便是雪国。", author: "川端康成", source: "雪国", category: "essay" },
  { text: "月亮是美好的，我也只把月亮认为是美好的东西。", author: "夏目漱石", source: "我是猫", category: "essay" },
  { text: "真正的发现之旅，不在于寻找新的景观，而在于拥有新的眼光。", author: "普鲁斯特", source: "追忆似水年华", category: "essay" },
  { text: "天堂应该是图书馆的模样。", author: "博尔赫斯", source: "诗", category: "essay" },
  { text: "我用镜子迷宫的碎片，照出许多个自己。", author: "博尔赫斯", source: "诗", category: "essay" },
  { text: "过去都是假的，回忆是一条没有归路的热带。", author: "马尔克斯", source: "百年孤独", category: "essay" },
  { text: "河流不是阻碍，而是道路。", author: "卡夫卡", source: "笔记", category: "essay" },
  { text: "你走了一条路，只为了记住它。", author: "卡尔维诺", source: "看不见的城市", category: "essay" },
  { text: "我们都在阴沟里，但仍有人仰望星空。", author: "王尔德", source: "温德米尔夫人的扇子", category: "essay" },
  { text: "纵使黑夜遮蔽一切，太阳仍可凭想象而出。", author: "莎士比亚", source: "理查二世", category: "essay" },
  { text: "我们是由梦所构成，短短一生都睡在我们的梦围里。", author: "莎士比亚", source: "暴风雨", category: "essay" },
  { text: "只有用心，才能看得清楚，本质的东西眼睛是看不见的。", author: "圣-埃克苏佩里", source: "小王子", category: "essay" },
  { text: "生活在别处。", author: "兰波", source: "巴黎的狂手", category: "essay" },
  { text: "我也如清晨的街道一般，向着明亮。", author: "尹东柱", source: "诗", category: "essay" },
  { text: "每个人都有只能站在自身那个地方的局限。", author: "村上春树", source: "舞！舞！舞！", category: "essay" },

  { text: "当你年老，鬓发睡意昏沉，仍有人爱你那朝圣者的灵魂。", author: "叶芝", source: "当你老了", category: "lyric" },
  { text: "心变苍老，难以入梦，唯有爱像旗帜栖于遗忘之塔的肩。", author: "叶芝", source: "诗", category: "lyric" },
  { text: "诗让不完美的东西暂得栖息。", author: "奥登", source: "诗", category: "lyric" },
  { text: "你是上帝手中的箭，在满弓时颤抖。", author: "纪伯伦", source: "先知", category: "lyric" },
  { text: "你的孩子并不是你的孩子，他们是生命对自身渴望的孩子。", author: "纪伯伦", source: "先知", category: "lyric" },
  { text: "夜晚的城市，奇特的光。", author: "布洛克", source: "十二", category: "lyric" },
  { text: "在晨间玫瑰色的光里，爱在我心上轻语。", author: "但丁", source: "新生", category: "lyric" },
  { text: "雪与雨，风与霜，还有寂静，以及寂静中的寂静。", author: "华兹华斯", source: "序曲", category: "lyric" },
  { text: "在隆冬，我终于明白，我身上有一个不可战胜的夏天。", author: "加缪", source: "夏天", category: "lyric" },
  { text: "人，诗意地栖居在大地上。", author: "荷尔德林", source: "诗", category: "lyric" },
  { text: "生命不是别的，正是那光，从一处移向另一处。", author: "帕斯", source: "弓", category: "lyric" },
];

export const DAILY_WORDS_STORAGE_KEY = "newspulse-daily-words";
export const LEGACY_DAILY_POEM_STORAGE_KEY = "newspulse-daily-poem";

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatWordAttribution(word: DailyWord): string {
  if (word.category === "proverb" && word.author === "佚名") {
    return word.source;
  }
  if (word.author && word.source) {
    return `${word.author}《${word.source}》`;
  }
  return word.author || word.source;
}

export function pickRandomWordIndex(excludeIndex?: number): number {
  if (DAILY_WORDS.length === 0) return 0;
  if (DAILY_WORDS.length === 1) return 0;

  let index = Math.floor(Math.random() * DAILY_WORDS.length);
  if (excludeIndex !== undefined && index === excludeIndex) {
    index = (index + 1) % DAILY_WORDS.length;
  }
  return index;
}

export function selectRandomWord(excludeIndex?: number): {
  word: DailyWord;
  index: number;
} {
  const index = pickRandomWordIndex(excludeIndex);
  return { word: DAILY_WORDS[index], index };
}

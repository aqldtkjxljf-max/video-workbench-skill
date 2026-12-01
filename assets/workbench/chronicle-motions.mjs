// Mechanisms observed in the supplied timeline film, expanded into reusable recipes.
const entries=[
 ['epoch','年代浮现','opening,process','年代|历史|年','巨大年份在背景浮现，角标与当前事件进入。','2000年，开始记录问题。2010年，重新整理方法。'],
 ['dot_title','点阵题记','opening,focus','','文字点阵逐行点亮，白金亮核沿字形流动。','一个问题，可以怎样展开？'],
 ['assembly','星尘成字','opening,recap','','散点从四周收拢，组成新主题的字形。','让零散的知识，形成清楚的理解。'],
 ['input_core','输入汇光','process,transformation','输入|汇入|接收','多路信息沿弧线汇入光核，再流向输出。','输入材料，经过整理，输出清楚的结果。'],
 ['layer_flow','神经光流','layers,training','层|网络|连接|神经','多层节点逐批亮起，信号沿层间路径传递。','不同层相互连接，逐步传递信息。'],
 ['mesh','星网联结','constellation,training','','节点进入后织出关系网，焦点沿边移动。','问题、材料与方法，相互连接。'],
 ['truth_grid','逻辑方阵','condition,layers','条件|逻辑|分别|组合','条目排成方阵，选中行列依次显现。','如果标签准确，就保留；否则重新检查。'],
 ['split_plane','分界推演','compare,verification','区别|边界|分开|相比','两类对象分居两侧，分界线旋转并定格。','相比随手堆放，分类更方便查找。'],
 ['perspective','纵深网格','process,opening','','网格从远处展开，焦点沿纵深线向前移动。','先提出问题，再寻找路径，最后回顾结果。'],
 ['tree','推演分枝','condition,paths,candidates','','根节点分出路径，按文稿时点展开下一层。','如果材料充分，就继续分析；否则补充资料。'],
 ['data_tower','数据阶塔','metric','数量|增长|[0-9]+个|[0-9]+组','原文数值对应柱高，数值标签逐项显现。','示例数据：第一组有20个，第二组有40个，第三组有80个。'],
 ['twin_bars','双柱对读','compare,metric','[0-9]+.*(?:相比|对比|另一|第二)','两个已有数值进入同一比例尺，连接点随柱体上升。','示例数据：第一组有30个，对比第二组的60个。'],
 ['attention','词间弧线','constellation,context','词|上下文|注意|关联|关系','词语节点依次显现，弧线连接彼此相关的部分。','上下文中的词语，沿着关系相互连接。'],
 ['relay','路径接力','process,context','','光点接力通过若干节点，旧节点保留为过程线索。','先收集资料，再核对来源，最后整理记录。'],
 ['board','落点推演','process,condition','棋|落子|落点|布局','网格中的落点依次出现，路径回顾先后顺序。','观察棋盘的落点，再比较不同布局。'],
 ['ribbon','曲线掠光','transformation,cycle','波|曲线|连续|流动','蓝金曲线连续起伏，亮点沿曲线掠过。','连续的变化，可以用流动的曲线示意。'],
 ['pixels','像素织景','layers,transformation','像素|图像|纹理|画面','像素列由暗到明显现，组成不断变化的色彩结构。','像素排列在一起，组成图像的结构。'],
 ['screens','光幕阵列','layers,corpus','视频|画面|窗口|屏幕|素材','多个独立画面窗口错峰入场，窗口内光球沿轨迹运动。','多个视频画面，在不同窗口中展开。'],
 ['orbit_lights','光群编组','layers,constellation','','不同对象沿环形轨道进入各自分组。','材料可以分成问题、方法和证据。'],
 ['award','光环定格','focus,recap','荣誉|奖|认可|纪念|里程碑','金色环线与粒子环绕原文重点，最后收束成圆章。','一项成果，成为值得纪念的里程碑。'],
 ['periods','跨年弧桥','process,metric','(?:18|19|20|21)[0-9]{2}年.*(?:18|19|20|21)[0-9]{2}年','原文年份按真实先后排列，弧桥标记两点之间的年差。','示例时间线：2000年记录问题，2010年整理方法，2020年回顾结果。'],
 ['acceleration','加速天际','transformation,metric','加速|指数|越来越快|间隔.*缩短','上扬光轨与压缩的节点间距表现节奏加快，不添加测量值。','变化逐渐加速，节点之间的间隔缩短。'],
 ['time_zoom','时标聚焦','search,process','时间|年代|阶段|回顾','时间标尺平移，当前阶段在中线处放大定格。','回顾不同阶段，再聚焦当前的问题。'],
 ['glass','玻璃证据','evidence,focus,compare','','半透明信息卡悬浮进入，原文出处或重点分条显示。','检查资料来源，再核对原文中的结论。'],
 ['scan','循迹检索','search,evidence','','扫描光核沿路径巡行，命中对象依次亮起。','查找目录，定位资料，再核对来源。'],
 ['depth_layers','空间分层','layers,boundary','','不同深度的平面错位展开，标注逐层出现。','整体包含材料、结构和联系。'],
 ['globe','星球织网','constellation,recap','','节点绕球面转动，近远侧以大小和透明度区分。','让不同观点相互连接，形成新的理解。'],
 ['cloud_focus','星群聚焦','focus,storage,corpus','','散点向焦点收拢，原文关键词在光群中显现。','把零散记录汇集起来，抓住关键问题。'],
 ['equation','公式显影','focus,layers','[=＝]|公式','仅将原文提供的公式逐段揭示，扫描线突出当前部分。','原文公式：y = x + 1。先看输入，再观察输出。'],
 ['coda','星河终章','recap','','外围星点渐隐，主题与结语留在深蓝画面中央。','从问题出发，让理解继续生长。'],
];
export const CHRONICLE_RECIPES=entries.map(([family,name,kinds,match,description,sample])=>({
 id:'chronicle_'+family,style:'chronicle',family,name,kinds:kinds.split(','),match,description,sample,
 sequence:'角标与场景建立 → 原文对象逐项进入 → 光流或空间结构展开 → 保留重点并收束',
 variation:'按话题替换字形、节点、年份和已有数值；无年份时使用主题标记，不凭空编造年代或统计数据。',
}));
// Only compare compatible, nonnegative quantities; otherwise retain the script as cards.
export function chronicleNumericSeries(text){
 const values=[...text.matchAll(/([+-]?\d+(?:\.\d+)?)\s*(个|组|倍|%|％|亿|万)/g)].map(m=>({
  value:Number(m[1])*(m[2]==='亿'?1e8:m[2]==='万'?1e4:1),label:m[0],unit:['亿','万','个'].includes(m[2])?'count':m[2]==='％'?'%':m[2],
 }));
 return values.length>=2&&values.every(v=>Number.isFinite(v.value)&&v.value>=0&&v.unit===values[0].unit)?values:[];
}

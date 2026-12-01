// Visual grammar observed in the supplied 300-second information-theory reference.
// These are reusable layouts; all labels come from the current script.
const definitions=[
 ['info_title','星尘标题与水平光束',28,36,'宋体主标题渐亮，细水平光束穿过留白，金色副标题延后出现'],
 ['info_reveal','句子揭示与光标候选',2,22,'当前原句逐字揭示，光标缓慢闪烁，原文关键词纵向浮现'],
 ['info_axis','数字刻度与范围聚焦',38,76,'只取文稿中已有数字建立刻度，细线绘制后由金色光点聚焦'],
 ['info_signal','青蓝信号与流动光点',78,92,'多条细波线分层舒展，光点缓慢沿曲线前进，文字保持清晰'],
 ['info_particles','星尘爆散与重点释义',98,116,'白金粒子从亮核爆散，形成空间景深，重点文字延后稳定'],
 ['info_compare','双栏语义对照',218,231,'左右原文短句分别显现，以细竖线分隔，仅关键词使用金色'],
 ['info_noise','信号干扰与恢复',148,170,'红色细波短暂扰动，随后青蓝轨迹与原文重新显现'],
 ['info_network','光点节点与弧线连接',180,190,'当前主题与原文词组组成节点，青蓝弧线依次描绘并传递光点'],
 ['info_cards','细框资料与重点选择',232,238,'原文要点在细框中依次亮起，金色侧线沿当前重点下移'],
 ['info_quote','留白引言与收束',212,218,'当前短句以宋体居中淡入，细金线展开，末尾保留阅读停顿'],
 ['info_binary','二进制光流与尾迹',160,176,'编码字符沿水平光束依次显现，白色亮核携拖尾穿过星尘'],
 ['info_lens','透镜聚焦与信号接收',178,190,'金色光点穿过青蓝透镜，分束后在接收点聚焦'],
 ['info_field','噪点场与椭圆星图',202,212,'全屏噪点缓慢收拢为椭圆，青蓝与暖金粒子层次分离'],
 ['info_histogram','抽象分布与星尘爆发',92,116,'暗色柱形示意由下方长出，粒子从中心向外爆发；不生成虚构数值或概率'],
 ['info_formula','公式分步揭示与重点扫光',104,116,'只显示当前文稿提供的公式或解释，逐段擦出并扫描重点，不补写原片公式'],
];
export const INFORMATION_GROUP='电子智人·星尘信息可视化';
const sequences={
 info_title:['星尘景深 / 宋体标题 / 双向扫光 / 光束拖尾 / 副标题',['光束亮核进入','标题渐亮与双向拖尾扫过','金色亮核脉冲、粒子扩散','保留标题和副标题后淡出']],
 info_reveal:['原句 / 光标 / 纵向候选词 / 金色进度光束',['逐字揭示当前原句','候选词纵向滚动','金色光束推进并停住','完整原句稳定阅读']],
 info_axis:['刻度 / 原文数字 / 红色排除区 / 分割线 / 收束圆环 / 聚焦亮核',['绘制刻度与原文数字','红色区段展开、竖向分割','区段缩小、圆环向光点聚焦','保留当前数字与解释']],
 info_signal:['多层波线 / 波线采样点 / 金色信号 / 点状进度轨道',['多层青蓝波线逐步绘出','金色光点贴合波形运动','下方光轨同步推进','保持波线微动与原文标签']],
 info_particles:['中心亮核 / 白金粒子 / 爆散轨迹 / 原文释义',['中心亮核出现','粒子从中心向外爆散','亮核消退、粒子漂移','释义渐入并保持阅读']],
 info_noise:['文稿蓝底 / 红色误码块 / 干扰波形 / 青色修复环 / 恢复文字',['蓝底文稿进入','局部文字变红块、波形受扰','青色椭圆展开、错误块消退','完整原句恢复并出现光束']],
 info_network:['起点 / 青蓝弧线 / 贴线亮核 / 接收节点 / 尾迹',['起点与文字进入','弧线向目标逐条绘制','亮核沿弧线行进并拖尾','接收节点依次亮起']],
 info_lens:['入射光束 / 青蓝透镜 / 分束线 / 接收点 / 文稿标签',['入射光点前进','透镜绘制、分束线展开','亮核通过透镜抵达接收点','接收节点发光、文稿保持']],
 info_binary:['当前文稿编码 / 字符流 / 水平光束 / 多个亮核 / 星尘',['当前文稿的编码字符揭示','多亮核携带拖尾穿过字符流','星尘从光束周围散开','保留原文说明']],
 info_field:['全屏动态噪点 / 收拢粒子 / 椭圆遮罩 / 青蓝暖金纹理',['全屏噪点闪动','噪点逐步向椭圆区域收拢','彩色纹理在椭圆中出现','噪点消退、保留椭圆星图']],
 info_histogram:['抽象柱形 / 中心亮核 / 爆散粒子 / 原文说明',['暗色抽象柱形长出','中心亮核爆发','粒子向外扩散、文字渐入','保持示意与完整原文']],
 info_formula:['原文公式 / 揭示遮罩 / 金色下划线 / 扫光亮核',['原文提供的公式逐段擦出','金色下划线绘制','亮核沿下划线扫描','保留原文公式与解释']],
 info_cards:['细框资料卡 / 暖色缩略块 / 侧边金色计量条 / 原文要点',['资料卡由下向上进入','原文要点逐条出现','侧边金色计量条增长','全部要点稳定阅读']],
 info_compare:['左右点阵 / 分隔线 / 左右原文 / 金色与青蓝标记',['点阵与分隔线进入','左侧原文出现','右侧原文接续出现','双栏共同保留']],
 info_quote:['原文引言 / 金色细线 / 扫光亮核 / 原文重点',['引言淡入','细线从左到右绘制','金色亮核缓慢扫描','保留阅读停顿后淡出']],
};
export const INFORMATION_EFFECTS=Object.fromEntries(definitions.map(([kind,name,start,end,description])=>[kind,{
 name,group:INFORMATION_GROUP,video:'info',source:`电子智人原片 ${start}–${end}秒`,description,
 refs:[{video:'info',start,end,accuracy:'原片观察窗口；可复用风格，不固定原片时间线'}],
 layers:sequences[kind][0].split(' / ').map((name,i)=>({id:`info-${i}`,name,order:i})),
 timeline:sequences[kind][1].map((action,i)=>({at:[0,.14,.43,.79][i],end:[.22,.52,.83,1][i],action})),
 geometry:{canvas:[1920,1080],anchors:[[190,200,1540,590]],note:'主图保持留白，底部留给当前字幕；不是原片像素坐标。'},
 bindings:{hero:'从当前文稿提取主词',labels:'当前原文词组',notes:'当前原文分句，数字和公式不补写'},
 exclusions:'复用视觉风格；不复制原片诗句、科学结论、固定数值、公式或配音。',
}]));
export function chooseInformationMotion(text,index,count,allowed,previous){
 const has=kind=>allowed.includes(kind);
 const rules=[[/公式|方程|[=＝]/,'info_formula'],[/二进制|编码|比特|纠错码/,'info_binary'],[/天线|望远镜|透镜|发射|接收/,'info_lens'],[/随机|噪点|噪声场|宇宙微波/,'info_field'],[/分布|概率|罕见/,'info_histogram'],[/相比|对比|前者|后者|区别|而不是|而是/,'info_compare'],[/噪声|干扰|纠错|恢复|错误/,'info_noise'],[/连接|传递|网络|节点|流程|先.+再/,'info_network'],[/\d+(?:\.\d+)?/,'info_axis'],[/波|声音|信号|频率|传播/,'info_signal'],[/资料|要点|步骤|分类|分别/,'info_cards'],[/惊奇|聚集|概率|光|粒子/,'info_particles'],[/所以|因此|总结|总之|意味着/,'info_quote']];
 let preferred=rules.find(([pattern,kind])=>has(kind)&&pattern.test(text))?.[1];
 if(!preferred && index===0 && has('info_title'))preferred='info_title';
 if(!preferred && index===count-1 && has('info_quote'))preferred='info_quote';
 const pool=['info_reveal','info_particles','info_signal','info_cards'].filter(has);
 return preferred || pool.filter(k=>k!==previous)[index%Math.max(1,pool.filter(k=>k!==previous).length)] || allowed[0];
}

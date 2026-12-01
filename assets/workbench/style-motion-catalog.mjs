// Reusable, data-only motion recipes. Geometry is rendered in StyleMotion.tsx.
// Names differ by art direction; every entry maps to an implemented mechanism.
import {CHRONICLE_RECIPES} from './chronicle-motions.mjs';
const bases=[
 ['curtain','opening','两侧遮罩退开，标题从留白中显现。','一个问题，怎样带出新的理解？'],
 ['iris','opening','圆形视窗扩张，露出主题与辅助词。','从一个细节，观察整个过程。'],
 ['letters','opening,focus','文字按语义分组逐步揭示，主词最后定格。','复杂知识，也能讲得清楚。'],
 ['halo','opening,recap','多层椭圆展开，主题在中心浮现。','回到问题，重新理解整体。'],
 ['spotlight','focus','聚焦窗横向移动，依次照亮原文关键词。','理解结构，需要抓住关键联系。'],
 ['underline','focus,metric','细线先行，强调词接力出现。','重要的变化，往往藏在细节中。'],
 ['relay','focus,incremental,context','相邻短句交接位置，强调从前句传给后句。','先观察细节，再理解整体。'],
 ['bracket','boundary,focus','四角边框向中心收拢，圈定当前概念。','边界决定了讨论的范围。'],
 ['quote','focus,recap','完整原句逐行揭示，留出阅读停顿。','理解的起点，是提出清楚的问题。'],
 ['steps','process,buildup','节点沿阶梯推进，连线跟随口播绘出。','先收集资料，再核对来源，最后整理结果。'],
 ['timeline','process,context','时间线横向或纵向延伸，事件逐项点亮。','首先记录问题，随后尝试，最后回顾。'],
 ['conveyor','process,transformation','信息块进入处理区，再从另一侧送出。','材料进入流程，经过检查，形成结果。'],
 ['stack','layers,corpus','薄层逐层抬起，逐项揭示组成。','整体包含材料、结构和联系。'],
 ['fan','layers,corpus','卡片围绕底部支点扇形展开。','资料分别来自书籍、文章和记录。'],
 ['peel','layers,transformation','外层卷走，露出内部结构。','拆开外层，才能观察内部的联系。'],
 ['split','compare,verification','中央分割线展开，两侧内容相向进入。','相比堆放，分类更方便查找。'],
 ['balance','compare,verification','两侧托盘缓慢调平，显示并列关系。','效率与准确，都需要认真考虑。'],
 ['flip','compare,transformation','前后两张卡片翻面交接，呈现状态变化。','从零散记录，转为清楚的分类。'],
 ['radial','constellation,training,candidates','中心节点显现，外围节点与辐射线分批展开。','中心概念连接材料、方法与目标。'],
 ['network','constellation,training','节点按语义时点进入，路径依次连通。','材料之间相互连接，形成结构。'],
 ['orbit','cycle,constellation,sampling','对象沿椭圆轨迹运动，回到起点形成闭环。','观察、尝试与反馈，组成循环。'],
 ['sieve','filter','条目抵达筛网，去除与保留走不同路径。','剔除重复资料，保留可查证的内容。'],
 ['funnel','filter,sampling','候选对象收拢到窄口，选中项继续向下。','筛选相关材料，保留需要的部分。'],
 ['scanner','search,evidence','扫描框逐行下移，命中项亮起。','先查找目录，再核对资料来源。'],
 ['lens','search,evidence,focus','观察镜移动到目标，目标局部放大并标记。','放大一个细节，检查其中的联系。'],
 ['gather','storage,buildup,corpus','散开的条目沿不同路径收拢成组。','把零散记录收集起来，再统一整理。'],
 ['drawer','storage','资料夹打开，条目依次归入后合拢。','将查证过的资料归档，方便下次查找。'],
 ['nested','boundary,context','边界逐层展开，展示包含与嵌套关系。','整体包含部分，部分仍有自己的边界。'],
 ['gate','condition,paths','条件节点出现，两条结果路径分步打开。','如果标签准确，就保留，否则重新检查。'],
 ['return','recap,cycle','外围线索回到中心，最后留下主题与结论。','回到起点，让下一次行动更清楚。'],
];
const names={
 gilded:['帷幕初光','金瞳启幕','鎏字浮现','星环题记','追光拾意','金线点睛','词意接力','金框定界','留金一语','拾级生光','岁序金线','流光过隙','层金剖面','扇页藏光','揭幕见微','双境对照','积微成势','破茧临界','光核辐射','金脉相连','环流不息','筛沙留金','聚光漏斗','循光寻迹','镜中见微','散金归心','藏光入匣','层境相含','歧路之门','余晖回响'],
 harmonic:['序幕解题','旋轮描迹','字符成章','同心设问','复波流动','谐谱分量','相位接续','二维织场','静读定理','推演阶梯','时间索引','信号传递','层级剖面','成分展开','相位偏移','双域对照','关系平衡','状态翻转','中心与分量','关系连通','周期回环','成分筛选','聚合收束','逐项扫描','投影映射','分量归一','结构归档','域中有域','条件分流','整体重构'],
 stardust:['星幕启程','星门初见','星字渐明','星环引题','追星聚焦','光束点题','信号接力','编码光流','星海留白','星阶递进','星轨时序','光束传递','星层剖面','星页展开','星云显影','双星对照','星盘平衡','噪声与恢复','星核辐射','星图连线','星轨回环','星尘筛选','星流汇聚','巡天扫描','引力透镜','星尘归心','星图归档','星域边界','星路分岔','星海回望'],
 paper:['翻页开题','折角揭题','逐行落笔','圆章题记','纸窗聚焦','铅线点题','便签接力','裁纸定界','纸上箴言','纸阶递进','手绘时序','纸带传递','纸层剖面','扇页展开','揭纸见理','双页对照','纸秤平衡','翻卡换景','贴纸辐射','手绘连线','纸环复盘','纸筛留真','折纸收拢','荧笔巡读','纸镜寻微','便签归拢','资料入匣','套页层境','折页分岔','落款回声'],
 keyword:['破幕开题','圆窗揭字','逐字弹入','环词开场','追词聚焦','划线点睛','词锋接力','四角锁词','一句定格','词阶推进','词序长线','词块传送','层词剖面','词卡扇开','揭词见义','双词对照','轻重之间','翻词换面','主词辐射','词网相连','环词回流','删繁留要','聚词成义','逐行检词','放大关键词','散词归句','词条归档','层层定界','词路分岔','字句回响'],
};
const replacements={
 gilded:{balance:['growth','增长|积累|提升|增大|下降|减少','练习带来逐渐积累，变化也会慢慢显现。'],flip:['threshold','阈值|突破|临界|转折','积累达到临界点，变化才开始显现。']},
 harmonic:{iris:['epicycle','旋转|绕圈|周期|圆周','周期运动可以用旋转轨迹表示。'],spotlight:['waves','声音|波形|振动|正弦|声波','振动形成波形，多个波形可以叠加。'],underline:['spectrum','频谱|频率|谐波','频谱把声音的不同频率分开表示。'],relay:['phase','相位|波峰|错位','相位发生偏移，波峰的位置随之改变。'],bracket:['texture','纹理|二维|像素|矩阵|时频|热图','二维纹理将结构排列在同一张图中。'],fan:['decompose','分解|拆分|拆开|叠加|合成','将整体拆分，观察各个成分之间的联系。'],lens:['projection','映射|投影|转换|对应','改变观察方向，投影的位置随之改变。']},
 stardust:{bracket:['binary','编码|二进制|比特','信息经过编码，转为比特序列。'],conveyor:['beam','信号|传递|传播|接收','信号沿路径传播，最终到达接收位置。'],peel:['field','噪点|噪声|星云|分布','散开的噪点逐步收拢，显现内部结构。'],flip:['noise','噪声|干扰|恢复|遮挡','噪声遮挡了信号，调整后逐步恢复。']},
 paper:{curtain:['page','',bases[0][3]],iris:['fold','',bases[1][3]],halo:['stamp','',bases[3][3]]},
};
export const STYLE_MOTION_PACKS=Object.fromEntries(Object.entries(names).map(([style,list])=>[style,bases.map(([base,kinds,description,sample],i)=>{
 const change=replacements[style]?.[base],family=change?.[0]||base,match=change?.[1]||'';
 return {id:`${style}_${family}`,style,family,name:list[i],kinds:kinds.split(','),match,description:change?({growth:'光点沿积累曲线前进，曲线按文稿方向增长或回落。',threshold:'缓慢积累后跨过临界线，进入新的平台。',epicycle:'大小旋轮共同转动，端点留下连续轨迹。',waves:'复合波与分量波同步推进，显现叠加关系。',spectrum:'波形过渡到成分条，逐项展示频率结构示意。',phase:'两条同频曲线发生相位偏移，投影标记跟随变化。',texture:'二维网格的明暗纹理连续演化。',decompose:'整体分为多个成分面板，再用连线对应原文。',projection:'旋转点映射到投影轴，虚线跟随端点移动。',binary:'原文字符转成真实二进制编码，光点沿编码行流动。',beam:'亮核带拖尾沿弧线路径到达目标。',field:'散点场向中心收拢，保留可辨认的文字。',noise:'噪点遮挡逐步消退，原文内容重新清晰。',page:'纸页从一侧翻开，露出标题与折角。',fold:'折角沿对角线展开，主题逐步露出。',stamp:'圆形章印落下，短题记与圈线同时显现。'})[family]||description:description,
 sample:change?.[2]||sample,
 sequence:'建立主题 → 按原文语义时点展开 → 焦点移动或结构变化 → 留出阅读停顿',
 variation:'文字、对象数量、横竖布局与时序跟随新文稿；强调色只用于重点。',
 };
})]));
STYLE_MOTION_PACKS.chronicle=CHRONICLE_RECIPES;
export const STYLE_RECIPES=Object.fromEntries(Object.values(STYLE_MOTION_PACKS).flat().map(r=>[r.id,r]));
export function motionRecipesFor(style){return STYLE_MOTION_PACKS[style]||[];}
export function chooseStyleMotion(style,visual,text,history=[],explicit){
 const recipes=motionRecipesFor(style);if(!recipes.length)return null;
 if(explicit&&STYLE_RECIPES[explicit]?.style===style)return STYLE_RECIPES[explicit];
 if(['eye','pose'].includes(visual.kind))return null;
 // Semantic special effects only enter the pool when their subject appears.
 const hits=recipes.filter(r=>r.match&&new RegExp(r.match).test(text));
 const priority=r=>({threshold:5,spectrum:5,texture:5,phase:4,epicycle:3,projection:3,decompose:2,noise:3,field:2,periods:6,twin_bars:5,data_tower:4,board:4,equation:5,award:4})[r.family]||1;
 const matching=hits.filter(r=>priority(r)===Math.max(0,...hits.map(priority)));
 const candidates=matching.length?matching:recipes.filter(r=>!r.match&&r.kinds.includes(visual.kind));
 if(!candidates.length)return null; // Keep gesture and specialized content renderers.
 const recent=history.slice(-3),usage=id=>history.filter(x=>x===id).length;
 return candidates.map((r,i)=>({r,score:usage(r.id)*3+(recent.includes(r.id)?5:0)+(history.at(-1)===r.id?8:0)+i*.01})).sort((a,b)=>a.score-b.score)[0].r;
}

import {chooseInformationMotion} from './information-style.mjs';
// Data-only, editable motion blueprints. Source ranges are observation windows,
// not claims of frame-exact reconstruction of the full 37-minute reference.
const definitions=[
 ['letter_assemble','字符飞入与词组拼合','ai',33,37,'当前重点的字符从不同位置收拢成词，全文另行保留','字符层 / 聚合位置 / 释义'],
 ['isometric_wall','透视卡片地面与主词前置','ai',81,85,'当前语义卡铺成透视平面缓慢横移，主词从前景出现','透视平面 / 语义卡 / 前景主词'],
 ['glitch_title','短暂错位与标题复位','ai',838,841,'入场极短色差与水平切片错位，随后复位并稳定阅读','主词 / 色差影子 / 切片遮罩'],
 ['page_fan','多页扇形翻展','ai',499,509,'多张当前内容纸页从同一书脊扇形展开，再收拢保留重点','书脊 / 多页纸 / 当前内容'],
 ['speech_bubble','对话气泡与步骤接续','ai',847,865,'当前原句进入气泡，随后揭示原文短分句，保留气泡尾部','气泡 / 原句 / 尾部 / 分句'],
 ['loading_track','资料处理光点与进度轨道','ai',571,575,'资料卡先出现，装饰光点沿轨道前进；不声称真实任务进度','资料卡 / 装饰轨道 / 光点 / 主词'],
 ['text_cylinder','词组圆柱旋转','ai',1311,1316,'当前话题词组分层排成圆柱，缓慢旋转并压暗背面文字','圆柱词组 / 景深 / 前景主词'],
 ['code_cascade','信息列滚动与重点压出','ai',1428,1447,'原文词组组成竖向信息列，持续滚动，中心重点保持清晰','信息列 / 遮罩 / 重点 / 说明'],
 ['nested_scope','概念包含与范围展开','ai',1743,1746,'原文明确包含关系时展开内外范围；其他话题改为平级概念示意','外范围 / 内范围 / 标签 / 关系线'],
 ['definition','术语与释义分层','ai',34,46,'主词先缩放入场，再揭示释义与关键词下划线','主词 / 释义 / 下划线'],
 ['icon_grid','概念图标依次排列','ai',46,55,'概念卡从下方依次弹入，等距排列；图标是可替换素材槽','标题 / 概念卡 / 图标槽'],
 ['pair_matrix','两列自由配对','ai',55,65,'左右两列分别入场，连接符与连线延后绘制','左列 / 连接符 / 右列'],
 ['spotlight','截图局部聚焦与推进','ai',66,85,'证据底图压暗，目标区域从原位放大并加描边','证据底图 / 暗幕 / 聚焦窗口 / 指示线'],
 ['word_wall','语料词墙与中心聚焦','ai',86,96,'当前话题词铺成背景，中心主词渐亮，词墙逐渐淡化','背景词墙 / 主词 / 释义'],
 ['device_pair','双设备并排演示','ai',107,117,'两个设备框分别滑入，在屏幕槽中放当前内容','左设备 / 右设备 / 屏幕槽'],
 ['route','节点连线传递','ai',117,126,'节点依次显现，虚线与流动光点连接输入、处理和输出','输入节点 / 连接线 / 处理节点 / 输出节点'],
 ['media_stack','多张素材错位叠放','ai',126,136,'三张卡片错位进入，最后一张前置聚焦，带轻微透视','后卡 / 中卡 / 前卡 / 当前内容'],
 ['token_split','原句拆词与逐项映射','ai',195,224,'完整原句保留，再分出原文词组并绘制向下映射线；不编造编码','原句 / 原文词组 / 下划线 / 映射线'],
 ['evidence','证据划线与局部框选','ai',357,375,'证据纸面先出现，逐段擦出强调底纹，配框选与指针','证据面板 / 文段 / 高亮条 / 指示框'],
 ['check_grid','要点网格分步填充','ai',328,347,'多块要点按行入场，色块只承托短词，全文独立保留','主题 / 要点卡 / 顺序标记'],
 ['capacity','容量窗口填充与溢出','ai',455,499,'容器先出现，当前文稿标签依次填入，末段移出容器表现边界','容器 / 标签 / 容量边界 / 移出标签'],
 ['retrieval','资料检索与结果拉出','ai',535,568,'资料卡进入资料库，搜索光圈扫过，抽取当前重点卡至前景','资料卡 / 搜索镜 / 结果卡 / 连接线'],
 ['vector','相似概念靠近与连线','ai',592,614,'两组当前概念点从两侧靠近，用连线显示关系；不生成数值坐标','左概念 / 右概念 / 点阵 / 关系线'],
 ['compare','双栏概念对照','ai',672,687,'左右栏依次建立，分割线绘制，当前文稿的分句逐条揭示','左栏 / 分隔线 / 右栏 / 对照条目'],
 ['vertical_steps','纵向步骤箭头','ai',687,699,'从上到下逐步揭示节点，并随步骤绘制连接箭头','步骤节点 / 下行箭头 / 活跃标记'],
 ['hub','中心向外辐射','ai',725,738,'中心主词先出现，外层概念分批进入并连接中心','中心 / 外围节点 / 辐射线'],
 ['bracket','概念集合括号框选','ai',738,747,'当前话题词排成组，括号或矩形从中心展开圈定范围','分类标题 / 词组 / 集合框'],
 ['goal_ring','目标环绕与注释','ai',807,821,'主词居中，辅助词绕环按次序显现，环线后绘制','目标主词 / 轨道 / 环绕标签'],
 ['branch','条件节点分支展开','ai',937,978,'原文条件先出现，再分出原文中的结果分句，不补写判断规则','条件 / 分支线 / 原文结果卡'],
 ['path_compare','两条路径对照描绘','ai',985,1007,'两条曲线路径分别描绘，起点终点只使用当前文稿词组','上路径 / 下路径 / 起终点 / 说明'],
 ['book','手册翻开与内容展开','ai',1033,1047,'书页由合拢旋转展开，文稿中的短分句落到左右页','书脊 / 左页 / 右页 / 内容条目'],
 ['asset_folder','文件夹与资源散开','ai',1146,1158,'文件夹先弹入，当前文稿卡从内部依次散开','文件夹 / 资源卡 / 标签'],
 ['progressive','按需展开第二层内容','ai',1158,1178,'第一层说明先亮起，再扩展第二层内容槽并绘制连接线','摘要槽 / 连接线 / 详情槽'],
 ['ports','多接口连接与统一汇入','ai',1225,1250,'接口槽并排出现，当前焦点前置，其他接口压暗后汇入中心','接口 / 汇入线 / 焦点 / 中心'],
 ['funnel','信息漏斗筛选与移出','ai',1455,1531,'当前话题标签进入漏斗，少量重点通过出口，其他标签从侧边移出','漏斗 / 输入标签 / 重点标签 / 侧向移出'],
 ['memory','标签收拢并存入卡片','ai',1535,1565,'当前关键词收拢成一组，沿虚线向下进入存储卡','关键词 / 收拢托盘 / 下行虚线 / 存储卡'],
 ['boundary','中心边界与环形标签','ai',1604,1677,'主词置于半透明边界内，原文标签分布边缘，边界缓慢扩展','边界面 / 主词 / 外圈标签'],
 ['loop','执行检查循环与退出','ai',1724,1787,'当前文稿步骤依次点亮，回路线延后闭合，末段突出结论','步骤 / 正向箭头 / 回路线 / 结论'],
 ['summary_table','多行总结与整块承托','ai',1787,1808,'多行当前分句逐条出现，最后展开统一背景承托','行标题 / 当前分句 / 总结底板'],
 ['delegation','任务分列与汇总','ai',1824,1859,'当前分句进入右侧任务板，再由连接线汇总到左侧主题','任务板 / 条目 / 汇总线 / 主题'],
 ['system_network','中心角色与外围协作','ai',2165,2245,'中心主词先出现，外围节点逐个接入，连线随运动保持连接','中心节点 / 外围节点 / 连接线 / 外环'],
 ['quote_paper','撕纸引用卡与批注','ai',284,297,'不规则纸卡从侧面进入，短分句逐条出现并轻微倾斜','纸卡 / 当前分句 / 角标'],
 ['paper_hook','纸感教程开场','wake',0,4.63,'暗褐背景、左侧大标题逐行揭示、暖色问句、右上细圆弧','栏目角标 / 主标题 / 重点 / 装饰圆弧'],
 ['paper_lines','浅纸背景逐行揭示','wake',4.63,10.67,'底色切至米白，左竖线先绘制，正文按短分句逐行由浅变深','纸底 / 竖线 / 分句 / 小角标'],
 ['eye_close','眼睑闭合动作示意','wake',10.67,14.43,'上眼睑缓慢下压至闭合；只在文稿明确谈眼睛时使用眼部示意','眼白 / 虹膜 / 上眼睑 / 动作标签'],
 ['pose_shift','姿势切换与关节运动','wake',17.53,20.77,'人体示意从平直切到屈膝侧卧；只在文稿明确涉及姿势时显示人体','地面 / 身体 / 关节 / 说明'],
 ['paper_note','浮动纸条与提示卡','wake',20.77,26.67,'米灰纸底上，白纸卡淡入并轻转正，角标先出、全文随后显现','纸底 / 阴影 / 纸卡 / 提示角标 / 正文'],
 ['paper_stamp','结论盖章与回弹','wake',26.67,29.37,'粉色承托条先擦出，当前重点倾斜落下回弹，解释文字延后淡入','重点承托 / 结论 / 解释'],
 ['paper_end','教程收尾与主题回收','wake',33.53,36.36,'深色底回归，小栏目名、细线、当前主题依次出现','栏目名 / 分隔线 / 当前主题 / 页脚'],
 ['paper_wipe','纸页横向擦入','wake',14.43,17.53,'浅纸面从侧方展开，竖向基准线延后绘制，再逐条显示当前短句','展开纸面 / 竖线 / 当前分句'],
];
const timeline=[{at:0,end:.16,action:'建立底层与主题'},{at:.14,end:.56,action:'按顺序显示当前文稿内容并绘制连线'},{at:.56,end:.91,action:'保持阅读，装饰缓慢运动'},{at:.91,end:1,action:'淡出或接下一镜'}];
const anchors={
 letter_assemble:[[200,300,1520,240],[300,630,1320,140]],isometric_wall:[[120,230,1680,560],[430,370,1060,240]],glitch_title:[[260,340,1400,260]],page_fan:[[610,260,700,500]],speech_bubble:[[290,230,1340,360],[300,695,1320,140]],loading_track:[[300,250,1320,350],[410,710,1100,18]],text_cylinder:[[260,170,1400,650],[500,420,920,175]],code_cascade:[[200,190,1520,650],[420,390,1080,220]],nested_scope:[[470,190,980,650]],definition:[[180,270,1560,210],[340,530,1240,170]],icon_grid:[[220,180,1480,100],[290,355,420,190]],pair_matrix:[[280,245,510,105],[1130,245,510,105]],spotlight:[[200,210,1520,610],[420,295,1080,420]],word_wall:[[120,190,1680,580],[460,370,1000,235]],device_pair:[[435,190,450,650],[1025,190,450,650]],route:[[200,380,1520,180]],media_stack:[[240,250,650,350],[640,420,650,350],[1040,250,650,350]],token_split:[[230,200,1460,180],[235,470,1450,320]],evidence:[[200,210,1520,610],[420,295,1080,420]],check_grid:[[220,180,1480,100],[290,355,420,190]],capacity:[[530,215,860,580]],retrieval:[[240,290,730,390],[1240,360,430,285]],vector:[[400,330,180,140],[1330,330,180,140]],compare:[[180,210,710,130],[1030,210,710,130]],vertical_steps:[[410,200,1100,98]],hub:[[185,140,1550,720],[670,405,580,190]],bracket:[[230,350,1460,420]],goal_ring:[[185,140,1550,720],[670,405,580,190]],branch:[[440,200,1040,175],[220,580,1480,200]],path_compare:[[180,210,710,130],[1030,210,710,130]],book:[[360,240,1200,560]],asset_folder:[[240,290,730,390],[1120,220,650,500]],progressive:[[260,270,600,470],[1070,270,600,470]],ports:[[105,245,1710,120],[670,405,580,190]],funnel:[[560,190,800,640]],memory:[[220,220,1525,120],[560,680,800,155]],boundary:[[275,140,1370,720],[670,405,580,190]],loop:[[200,380,1520,180],[200,590,1520,140]],summary_table:[[390,245,1290,105]],delegation:[[190,390,490,200],[930,190,760,650]],system_network:[[185,140,1550,720],[670,405,580,190]],quote_paper:[[350,265,1220,450]],paper_hook:[[160,260,1270,360],[160,650,1270,110]],paper_lines:[[180,230,1,575],[240,270,1440,490]],eye_close:[[180,270,1560,450]],pose_shift:[[220,300,1480,420]],paper_note:[[340,300,1240,430]],paper_stamp:[[380,345,1160,260],[320,660,1280,140]],paper_end:[[500,300,920,65],[290,450,1340,250]],paper_wipe:[[170,200,1580,640],[240,270,1440,490]],
};
export const MOTION_CONTROLS={fontScale:{label:'字号倍率',min:.65,max:1.35,step:.05,default:1},spread:{label:'布局间距',min:.7,max:1.2,step:.05,default:1},stagger:{label:'分步间隔秒',min:.06,max:.6,step:.02,default:.18},enter:{label:'入场秒数',min:.2,max:1.2,step:.05,default:.45},exit:{label:'退场秒数',min:.08,max:.8,step:.02,default:.16},lineWidth:{label:'线宽',min:1,max:8,step:1,default:3},radius:{label:'卡片圆角',min:0,max:48,step:2,default:18}};
export const EXTRA_EFFECTS=Object.fromEntries(definitions.map(([kind,name,video,start,end,description,layerNames])=>[kind,{
 name,group:video==='ai'?'阿川·30秒后':'人生教程·纸感',video,source:`${video==='ai'?'阿川原片':'人生教程'} ${start.toFixed(2)}–${end.toFixed(2)}秒`,
 refs:[{video,start,end,accuracy:'观察窗口；精确切点以原片逐帧为准'}],description,
 layers:layerNames.split(' / ').map((name,index)=>({id:`layer-${index}`,name,order:index})),timeline,
 geometry:{canvas:[1920,1080],safeArea:[140,170,1640,670],caption:[140,925,1640,140],anchors:anchors[kind],note:'模板默认锚点，格式为x/y/宽/高；不是原片图层精确测量。重复节点按内容数量排列，布局间距会变换整组坐标。'},
 timing:{unit:'秒',defaultDuration:3,entry:'enter / pace',itemDelay:'(0.15 + i × min(stagger, duration × 0.065)) / pace',exit:'最后 exit 秒淡出',readability:'内容较多时压缩入场间隔，正文持续保留；眼睛与姿势示意按当前文稿选择'},
 bindings:{hero:'从当前分镜逐字提取主词',labels:'从当前分镜提取短词，缺失时从原文分词补齐',notes:'从当前分镜摘取分句；不添加事实、条件、数字或结论',media:'可替换本地图片/视频；生成新话题时清空旧素材，使用当前语义卡片'},
 controls:MOTION_CONTROLS,
 exclusions:video==='wake'?'借鉴排版和动作语言，不将参考片的健康结论带入新话题。眼睛/人体示意由当前文字触发，否则显示通用动作示意。':'不复制原片品牌、界面、固定术语或虚构数据；截图类可由用户上传当前证据素材。',
} ]));
export function motionOptions(input={}){
 if(!input || typeof input!=='object' || Array.isArray(input))throw new Error('动效参数无效');
 const result={};
 for(const [key,spec] of Object.entries(MOTION_CONTROLS)){
  const value=input[key] ?? spec.default;
  if(!Number.isFinite(value) || value<spec.min || value>spec.max)throw new Error(`${spec.label}超出范围`);
  result[key]=value;
 }
 return result;
}
export function chooseMotion(text,index,count,allowed){
 if(allowed.some(kind=>kind.startsWith('info_')))return chooseInformationMotion(text,index,count,allowed);
 if(allowed.includes('paper_hook') && index===0)return 'paper_hook';
 if(allowed.includes('paper_end') && index===count-1)return 'paper_end';
 if(allowed.includes('letter_assemble') && index===0)return 'letter_assemble';
 if(allowed.includes('summary_table') && index===count-1)return 'summary_table';
 if(allowed.includes('headline') && index===0)return 'headline';
 if(allowed.includes('focus') && index===count-1)return 'focus';
 if(allowed.includes('eye_close') && /眼|睁|闭/.test(text))return 'eye_close';
 if(allowed.includes('pose_shift') && /躺|仰|侧卧|屈膝|姿势|身体/.test(text))return 'pose_shift';
 const rules=[[/如果|否则|条件|满足|不满足/,'branch'],[/循环|反复|重试|检查|修改|达标/,'loop'],[/筛选|过滤|压缩|提取|精简/,'funnel'],[/容量|装满|容纳|上限|超过|窗口/,'capacity'],[/搜索|检索|查找|资料库|找到/,'retrieval'],[/存储|保存|记忆|记录/,'memory'],[/相比|对比|而是|前者|后者|区别/,'compare'],[/先.+再|首先|接着|最后|步骤|流程/,'route'],[/包含|组成|多个|分别/,'hub'],[/问题|为什么|怎么办|如何/,'definition']];
 for(const [pattern,kind] of rules)if(pattern.test(text) && allowed.includes(kind))return kind;
 if(allowed.includes('paper_hook')){
  if(/所以|因此|这意味着|结论|总之/.test(text) && allowed.includes('paper_stamp'))return 'paper_stamp';
  if(/比如|例如|假设|举例/.test(text) && allowed.includes('paper_note'))return 'paper_note';
  const pool=['paper_lines','paper_wipe','paper_note'].filter(k=>allowed.includes(k));
  return pool[index%pool.length] || allowed[0];
 }
 const pool=['definition','check_grid','word_wall','summary_table','goal_ring','quote_paper','icon_grid'].filter(k=>allowed.includes(k));
 return (pool.length?pool:allowed)[index%(pool.length || allowed.length)];
}

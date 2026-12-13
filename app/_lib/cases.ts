import type { ProjectId } from "./projects";
import { studies } from "./studies";

const base = "https://github.com/Nineu1124/";
const ts = base + "Tsukiori";
const bay = base + "white-sail-bay";
const star = base + "lodestar-minecraft-server-studio";
const bot = base + "talking-bot";
const tests = bot + "/blob/main/tests/test_roguelike_v2.py";
type Link = [label: string, href: string];
type CaseStudy = {
  intro: string;
  question: string;
  approach: string;
  result: string;
  note: string;
  primary: Link;
  sources: Link[];
};

export const cases: Record<ProjectId, CaseStudy> = {
  tsukiori: {
    intro:
      "在一个桌面窗口里，让一个助手改功能，另一个检查代码。项目、会话和运行记录保存在本机，模型请求由所选运行时发给服务商。",
    question: "两个会话同时提交，谁先动 Git？",
    approach:
      "我把排队的边界放在 Git 工作树上。同一棵工作树里的暂存、撤销暂存和提交按顺序执行，提交后还要核对 HEAD。另一棵工作树可以继续干活。终端里手动执行的 Git 命令不受这条队列约束。",
    result:
      "如果写入中途断开，应用会把结果标成待核实，留给人检查。仓库里的测试分别覆盖了暂存与提交记录、操作中断后的恢复。Windows RC.8 是未签名的候选版。",
    note: "崩溃后最麻烦的情况是提交已经成功，界面却没收到回音。自动再来一次，反倒可能多出一笔提交。",
    primary: ["查看 RC.8", ts + "/releases/tag/v1.0.0-rc.8"],
    sources: [
      ["源码", ts],
      ["队列设计", ts + "/blob/main/docs/operations/git-queue.md"],
      ["Git 测试", ts + "/blob/main/tests/git/git-v1-operations.test.mjs#L100"],
      ["恢复测试", ts + "/blob/main/tests/recovery/recovery-manager.test.mjs#L112"],
    ],
  },
  "white-sail-bay": {
    intro: "船在等蓝箱子，栈桥上最靠前的却是红箱子。滞留区只剩最后一格。你会先把红箱子挪进去吗？",
    question: "怎样让装对颜色也没那么容易？",
    approach:
      "除了船旗颜色和出箱方向，后面的关卡还要看船身平衡。每个箱子的重量乘以它离船心的有向距离，加起来就是力矩。把最重的货摆到船边，哪怕颜色全对，船也可能失衡。",
    result:
      "五章共十五座港口，逐步加入潮汐、闸门和配重。关卡会检查还能不能继续搬运。第一次建议用练习模式，装错一步可以撤回。试玩需要支持 WebGL 的浏览器。",
    note: "只剩一格空位时，下一步就成了一道题。先搬眼前这箱，还是为后面的船留着？",
    primary: ["直接试玩", "https://nineu1124.github.io/white-sail-bay/"],
    sources: [
      ["源码", bay],
      ["配重计算", bay + "/blob/main/index.html#L2868"],
      ["死局判定", bay + "/blob/main/index.html#L3493"],
    ],
  },
  lodestar: {
    intro:
      "选一个 Minecraft 服务端整合包，让本机面板识别加载器、匹配 Java、准备核心，再等世界真正可以进入。",
    question: "日志里写了 Done，就能进服了吗？",
    approach:
      "版本号只是线索。比如 GTNH 的 Java 17 版虽然基于 Minecraft 1.7.10，也得保留作者附带的启动参数。面板先读包内文件，再核对 Java 的实际版本。进程启动后，连续收到两次完整的游戏状态响应才显示就绪。",
    result:
      "2026 年 9 月 6 日的实测记录覆盖六款整合包，全部完成开服、保存和正常停服。同期通过 88 项后端及 HTTP 测试、22 项前端测试。",
    note: "端口打开时，世界可能还没加载完。把完成提示推迟几秒，少让人白点一次连接。",
    primary: ["六款实测记录", star + "/blob/main/docs/ONE_CLICK_2026-09-06.md"],
    sources: [["源码", star]],
  },
  abyss: {
    intro:
      "《深渊远征》是 Talking Bot 里的合作卡牌游戏。一个人能开局，最多五个人异步投票、选路、出牌。这里单独拆开时术师的一回合。",
    question: "如果能把时间倒回去，代价还在吗？",
    approach:
      "时术师先用「引火」设下锚点，再用「仪轨」回到当时的状态。生命和格挡一起倒退，时间债务却在回溯之后单独记账。不同效果按队列结算，随机来源分开，方便重现同一局。",
    result:
      "规则集 4 包含 12 个职业、60 条构筑路线和 1,440 张构筑牌。测试会核对卡牌结构是否重复，也会逐项比对回溯后的状态。数值平衡仍在调整。",
    note: "回到受伤前，也得放弃后来攒的格挡。要不要打出这张牌，很少只看血条就能决定。",
    primary: ["游戏模块", bot + "/tree/main/plugins/roguelike"],
    sources: [
      ["卡牌检查", tests + "#L29-L39"],
      ["回溯测试", tests + "#L100"],
      ["结算顺序", tests + "#L164"],
      ["小钉的控制台", "/projects/talking-bot/"],
    ],
  },
  "talking-bot": {
    intro:
      "小钉 AI 在钉钉群里回答问题、联网查资料，也能从网页开一局游戏。两边的入口不同，功能都交给同一组插件。",
    question: "再加一个功能，要改几个入口？",
    approach:
      "Flask 启动时发现插件，按消息来自哪个群决定能用的功能。内部群有问答、搜索和广播，外部群还有游戏。React 控制台把这些能力带到网页，游戏进度留在服务端。",
    result:
      "仓库记录了 80 项后端回归测试。除了消息处理，游戏还有独立的内容审计，检查未知引用、未实现效果以及地图连通性。",
    note: "加一种玩法时，我希望第一件事是写插件。群聊和网页只负责把它送到人手里。",
    primary: ["源码", bot],
    sources: [
      ["插件发现", bot + "/blob/main/plugin_manager.py"],
      ["插件目录", bot + "/tree/main/plugins"],
      ["测试集", bot + "/tree/main/tests"],
      ["深渊远征", "/projects/abyss/"],
    ],
  },
  "ninth-pixel": {
    intro: studies["ninth-pixel"].intro,
    question: studies["ninth-pixel"].decision,
    approach: studies["ninth-pixel"].reason,
    result:
      "网站导出为静态页面，票根和相片记在当前浏览器里。试着用方向键选一张胶片，再用触屏接着看。开启减少动态效果后，文字和翻页键也能独立使用。",
    note: "我把一个按钮的勾借给了标题。现在标题还得追着它要回来。",
    primary: ["试试拼胶片", "/archive/"],
    sources: [
      ["制作手记", "/notes/the-ninth-pixel/"],
      ["旧版源码", base + "myweb2"],
    ],
  },
  echoes: {
    intro: studies.echoes.intro,
    question: studies.echoes.decision,
    approach: studies.echoes.reason,
    result:
      "这个原型保留了两条浏览路径。想跟着故事走，可以从上次读到的章节继续。只想查项目，也有一条直达索引的路。",
    note: "六章故事太长？档案馆留了第二扇门，让赶时间的人直接看作品。",
    primary: ["原型源码", base + "myweb"],
    sources: [],
  },
};

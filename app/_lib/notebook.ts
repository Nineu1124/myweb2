import type { ProjectId } from "./projects";
import type { NoteId } from "./note-routes";

export const issueDate = "2026-12-19";

type Entry = {
  id: NoteId;
  title: string;
  project: ProjectId;
  topic: string;
  teaser: string;
  date: string;
};

export const notebook = [
  {
    id: "universe",
    title: "我删掉了自己的宇宙",
    project: "ninth-pixel",
    topic: "首页改版",
    teaser: "起初我只想换一张背景图。",
    date: issueDate,
  },
  {
    id: "cat",
    title: "为了让一只猫好好坐着",
    project: "ninth-pixel",
    topic: "像素画",
    teaser: "摸它的头，脚底下那五行像素不许动。",
    date: issueDate,
  },
  {
    id: "bay",
    title: "最后一个空位，留给谁？",
    project: "white-sail-bay",
    topic: "白帆湾",
    teaser: "两边都能装上第一箱。然后呢？",
    date: issueDate,
  },
  {
    id: "trees",
    title: "两个 AI 同时改我的代码",
    project: "tsukiori",
    topic: "Tsukiori",
    teaser: "我点了提交，窗口关了。再点一次吗？",
    date: issueDate,
  },
  {
    id: "cards",
    title: "做了 1440 张卡牌之后",
    project: "abyss",
    topic: "深渊远征",
    teaser: "把名字盖住，还能认出手里这张牌吗？",
    date: issueDate,
  },
  {
    id: "pixel",
    title: "第九颗像素逃到哪里去了",
    project: "ninth-pixel",
    topic: "放映室",
    teaser: "一个坐不住的句号，一位从不买票的观众。",
    date: "2026-12-13",
  },
] as const satisfies readonly Entry[];

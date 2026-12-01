// app: Simplified Chinese. The rail and the tabs.
import type { Shape } from "../core";
import type { app as english } from "../en/app";

export const app = {
  "app.sections": "功能区",
  "app.byQuetzal": "Quetzal 出品",
  "app.railHint": "{label}：{hint}",
  "app.newTake": "新建录制",
  "app.shortcuts": "快捷键",
  "app.shortcutsHint": "键盘快捷键（?）",
  "app.tab.record": "录制",
  "app.tab.record.title": "录制",
  "app.tab.record.hint": "设置并开始录制",
  "app.tab.takes": "录制列表",
  "app.tab.takes.title": "录制列表",
  "app.tab.takes.hint": "编辑、导出或重命名录制",
  "app.tab.audio": "麦克风",
  "app.tab.audio.title": "麦克风",
  "app.tab.audio.hint": "麦克风设置与人声处理",
  "app.tab.camera": "摄像头",
  "app.tab.camera.title": "摄像头",
  "app.tab.camera.hint": "摄像头、光线和背景",
  "app.tab.prompter": "提词器",
  "app.tab.prompter.title": "提词器",
  "app.tab.prompter.hint": "朗读时滚动显示脚本",
  "app.tab.settings": "设置",
  "app.tab.settings.title": "设置",
  "app.tab.settings.hint": "文件夹、导出命名、语言与帮助",
} satisfies Shape<typeof english>;

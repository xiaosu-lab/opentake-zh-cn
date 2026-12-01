// draw: Simplified Chinese. Drawing on the screen: the Record panel's card, the toolbar and its windows.
import type { Shape } from "../core";
import type { draw as english } from "../en/draw";

export const draw = {
  "draw.toolbarWindowTitle": "OpenTake 标注工具",
  "draw.strokesWindowTitle": "OpenTake 屏幕标注",
  "draw.cardHint": "录制时可在屏幕任意位置绘制。笔迹会录入视频，工具栏会隐藏。",
  "draw.shortcutHint": "在任何应用中开始或停止标注",
  "draw.shortcutTaken": "{shortcut} 被其他应用占用",
  "draw.stop": "停止标注",
  "draw.start": "开始标注",
  "draw.fade": "笔迹在 3 秒后淡出",
  "draw.fadeHint": "关闭后，笔迹会保留，直到按 C 清除或手动撤销",

  "draw.tools": "标注工具",
  "draw.tool.pen": "画笔",
  "draw.tool.highlighter": "荧光笔",
  "draw.tool.arrow": "箭头",
  "draw.tool.rect": "矩形",
  "draw.withKey": "{label}（{key}）",
  "draw.color.red": "红色",
  "draw.color.yellow": "黄色",
  "draw.color.green": "绿色",
  "draw.color.blue": "蓝色",
  "draw.color.white": "白色",
  "draw.fadeOnHint": "笔迹会在 3 秒后淡出。点击可保留",
  "draw.fadeOffHint": "笔迹会一直保留到清除。点击可启用淡出",
  "draw.fadeStrokes": "笔迹淡出",
  "draw.undo": "撤销",
  "draw.undoHint": "撤销（{keys}）",
  "draw.clearAll": "清除全部",
  "draw.clearAllHint": "清除全部（C）",
  "draw.stopHint": "停止标注（Esc 或 {shortcut}）",
  "draw.hint.stop": "停止",
  "draw.hint.undo": "撤销",
  "draw.hint.clear": "清除",
  "draw.hint.rubOut": "右键擦除一笔",
} satisfies Shape<typeof english>;

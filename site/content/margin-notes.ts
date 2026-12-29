import type { Locale } from '../config/i18n.ts';

// These notes belong to specific paragraphs, outside the manuscript. Editing a paragraph takes its note away until the note is reviewed again.
export const marginNotes: readonly {
  id: string; locale: Locale; passages: Readonly<Record<string, string>>;
}[] = [
  {
    id: 'p3-turn-page', locale: 'zh',
    passages: {
      'passage-2e91e6df06f3efac7960c2a2': '替小林在纸边打个钩，见一门课打一个。四个钩画齐了，他见了几门不同的课？',
      'passage-c2c85797a312d073d7767c26': '偷偷把乙和丙换个位置。那张只写着“周三”的书签，能看出来吗？',
      'passage-e1c1104e0bede16af907c237': '要是数据库也有一本读书笔记，这一页它倒比小林多读了一门。',
      'passage-eadf77c799135ab53b617769': '手机倒是一直在报时。可它知道这五门课是几点数的吗？',
    },
  },
  {
    id: 'p3-turn-page', locale: 'en',
    passages: {
      'passage-de3e8cb0cc2e3ef8ce4b8da8': 'Put a tick in the margin for each course that comes up on Lin’s screen. Four ticks. How many different courses?',
      'passage-2423919f867ed8ea86fb097f': 'Switch B and C while nobody’s looking. Would a bookmark that just says “Wednesday” notice?',
      'passage-e45e4a702e470909699373e0': 'If the database kept a reading diary, it would be one course ahead of Lin by now.',
      'passage-8490cc239d61cb56d76633d6': 'There’s a clock right there on the phone. Can it tell us when somebody counted those five courses?',
    },
  },
  {
    id: 'p7-restore', locale: 'zh',
    passages: {
      'passage-eaa3d65496b85e7eb61cdd02': '假如误删正好在十点十二分提交，给“到十点十二分为止”添个“含”字。名单还在吗？',
      'passage-e14348ef0a92455aff564b8c': '多出来的四十秒，要是能请王老师再等四十秒就抵掉，值班同事大概早把茶泡上了。',
      'passage-2b139aadc8ffa2a0f0e675c2': '“之后”从哪儿算起？把手指搁在恢复点上，往后挪一挪。喏，又碰上那笔误删了。',
      'passage-758f888757289a5d037d3def': '试着添一栏“这十秒里报成了几人”。只许填数字？那兴许得先改改表格。',
    },
  },
  {
    id: 'p7-restore', locale: 'en',
    passages: {
      'passage-88310ff7c0e569a1a6b975e8': 'Say the deletion commits at 10:12 on the dot. Add “inclusive” to “up to 10:12”. Is the roll still there?',
      'passage-dd9b3058545ca46c8e66c16d': 'If another forty seconds of waiting could make up for those extra forty seconds, the person on call would have the kettle on by now.',
      'passage-65bc627c45c8a36d36bfa60e': 'Where does “everything that followed” start? Put a finger on the recovery point and slide it forward. There’s that deletion again.',
      'passage-5d0f40eedb9493cc31ac3c4d': 'Try adding a box for how many students got a place in those ten seconds. Numbers only? We might have to fix the form first.',
    },
  },
];

export function marginNote(chapterId: string, locale: Locale, passageId: string) {
  return marginNotes.find(note => note.id === chapterId && note.locale === locale)?.passages[passageId];
}

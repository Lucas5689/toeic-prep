// 閱讀文法考前衝刺專區（Part 5–6）離線題庫與重點資料
window.GRAMMAR_SPRINT_DATA = {
  "partsOfSpeech": [
    {
      "id": "noun",
      "name": "名詞",
      "abbr": "N.",
      "colorClass": "gs-pos-noun",
      "role": "句子的主角（主詞）與動作目標（受詞）",
      "positions": [
        "動詞前當主詞 (S)",
        "及物動詞後當受詞 (O)",
        "冠詞 (a/an/the) 或所有格 (our/his) 後面",
        "介系詞 (in/on/of/for/with) 後面"
      ],
      "exampleEn": "Please send your approval before the deadline.",
      "exampleHighlight": ["approval", "deadline"],
      "exampleZh": "請在截止日前寄出您的核准。",
      "tip": "右邊撞到介系詞、動詞或句點時，冠詞/所有格後面必放名詞。"
    },
    {
      "id": "verb",
      "name": "動詞",
      "abbr": "V.",
      "colorClass": "gs-pos-verb",
      "role": "句子的心臟，表達動作或狀態",
      "positions": [
        "主詞 (S) 後面（需符合單複數與時態）",
        "助動詞 (will/can/must/should) 後接原形動詞",
        "不定詞 to 後接原形動詞",
        "祈使句句首（用原形動詞）"
      ],
      "exampleEn": "All staff must follow the updated safety guidelines.",
      "exampleHighlight": ["follow"],
      "exampleZh": "所有員工都必須遵守更新後的安全指引。",
      "tip": "完整句子必有「帶時態的主動詞」；若已有動詞且無連接詞，就不能再放真動詞。"
    },
    {
      "id": "adj",
      "name": "形容詞",
      "abbr": "Adj.",
      "colorClass": "gs-pos-adj",
      "role": "名詞的專屬化妝師，說明人或事物的特徵",
      "positions": [
        "名詞前面（a confidential report）",
        "連綴動詞 (be/remain/become/seem) 後面",
        "受詞補語位置 (keep/make/find + 受詞 + Adj.)"
      ],
      "exampleEn": "The revised budget remains confidential until Monday.",
      "exampleHighlight": ["revised", "confidential"],
      "exampleZh": "修訂後的預算在週一前仍屬機密。",
      "tip": "看到名詞在右邊，或 be / remain / keep + O 在左邊，優先秒選形容詞。"
    },
    {
      "id": "adv",
      "name": "副詞",
      "abbr": "Adv.",
      "colorClass": "gs-pos-adv",
      "role": "修飾「動詞、形容詞、副詞或整句」，不能修飾名詞",
      "positions": [
        "句首加逗號修飾整句（Fortunately, ...）",
        "助動詞與動詞中間（has significantly improved）",
        "形容詞或分詞前面（highly effective）",
        "完整句型 S+V+O 之後（reviewed carefully）"
      ],
      "exampleEn": "Online orders have increased significantly this quarter.",
      "exampleHighlight": ["significantly"],
      "exampleZh": "本季線上訂單大幅增加。",
      "tip": "遮手測試：把空格遮掉句子結構仍完整，90% 以上選副詞 (-ly)。"
    },
    {
      "id": "pronoun",
      "name": "代名詞",
      "abbr": "Pron.",
      "colorClass": "gs-pos-pron",
      "role": "代替前面出現過的名詞，避免重複",
      "positions": [
        "主格 (he/they) 放動詞前",
        "受格 (him/them) 放動詞或介系詞後",
        "所有格 (his/their) 後面必接名詞",
        "反身代名詞 (himself/themselves) 表同一人或 by oneself"
      ],
      "exampleEn": "Ms. Wu prepared the slides by herself.",
      "exampleHighlight": ["herself"],
      "exampleZh": "吳小姐獨自準備了簡報。",
      "tip": "先看空格右邊有沒有名詞：有名詞用所有格；沒有名詞看前後文與單複數。"
    },
    {
      "id": "prep",
      "name": "介系詞",
      "abbr": "Prep.",
      "colorClass": "gs-pos-prep",
      "role": "名詞的膠水，表達時間、地點、方向與邏輯",
      "positions": [
        "只能接「名詞 / 代名詞受格 / 動名詞 V-ing」",
        "絕不能接「主詞 + 動詞」完整子句"
      ],
      "exampleEn": "Despite the heavy rain, the outdoor event started on time.",
      "exampleHighlight": ["Despite", "on"],
      "exampleZh": "儘管下大雨，戶外活動仍準時開始。",
      "tip": "看到空格後面只有名詞片語（沒動詞），選 despite / due to / during / prior to。"
    },
    {
      "id": "conj",
      "name": "連接詞",
      "abbr": "Conj.",
      "colorClass": "gs-pos-conj",
      "role": "子句與子句的橋樑，串接兩個動作",
      "positions": [
        "對等連接詞 (and/but/or/so) 連接相同詞性或子句",
        "從屬連接詞 (although/because/while/if) 後必接 S + V"
      ],
      "exampleEn": "Although the shipment was delayed, the client remained calm.",
      "exampleHighlight": ["Although"],
      "exampleZh": "雖然出貨延遲了，客戶仍保持冷靜。",
      "tip": "句中有兩個帶時態的動詞，中間就一定需要連接詞或關係代名詞（否則要把其中一個改成分詞／不定詞）。"
    },
    {
      "id": "interj",
      "name": "感嘆詞",
      "abbr": "Int.",
      "colorClass": "gs-pos-interj",
      "role": "表達情緒、停頓或禮貌語氣（不參與文法結構）",
      "positions": [
        "獨立於 S+V 主幹之外，常放句首並加逗號",
        "主要出現在聽力口語對話 (Part 2–3)，Part 5 幾乎不考"
      ],
      "exampleEn": "Well, we can reschedule the call for Thursday morning.",
      "exampleHighlight": ["Well"],
      "exampleZh": "嗯，我們可以把通話改期到週四早上。",
      "tip": "閱讀題看到 Oh, / Well, / Excuse me, 時直接跳過，它不影響主詞動詞。"
    }
  ],
  "posPositionMap": {
    "goldenOrder": [
      { "label": "冠詞 / 所有格", "sub": "a / the / our", "roleClass": "gs-chain-det" },
      { "label": "副詞", "sub": "Adv. (-ly)", "roleClass": "gs-chain-adv" },
      { "label": "形容詞", "sub": "Adj.", "roleClass": "gs-chain-adj" },
      { "label": "名詞", "sub": "N.", "roleClass": "gs-chain-noun" }
    ],
    "goldenExample": "a highly effective strategy（一個非常有效的策略）",
    "formulas": [
      {
        "title": "1. 撞牆法則（右撞介系詞／動詞／句點）",
        "leftCue": "冠詞 / 所有格 / Adj.",
        "rightCue": "介系詞 / 動詞 / 句點",
        "answerPos": "名詞 N.",
        "posClass": "gs-pos-noun",
        "exampleBefore": "Thank you for your ",
        "exampleLeft": "prompt",
        "exampleAnswer": "response",
        "exampleRight": "to",
        "exampleAfter": " our survey.",
        "note": "左邊開頭是名詞片語，右邊撞牆沒名詞了 → 最後一格必放名詞。"
      },
      {
        "title": "2. 夾心餅乾（名詞前面缺修飾）",
        "leftCue": "a / the / 所有格",
        "rightCue": "名詞 N.",
        "answerPos": "形容詞 Adj.",
        "posClass": "gs-pos-adj",
        "exampleBefore": "We signed ",
        "exampleLeft": "a",
        "exampleAnswer": "confidential",
        "exampleRight": "agreement",
        "exampleAfter": " last week.",
        "note": "夾在冠詞與名詞中間，優先選形容詞修飾右邊名詞。"
      },
      {
        "title": "3. 助動詞後（必接原形）",
        "leftCue": "will / must / can / should",
        "rightCue": "受詞 / 副詞 / 介系詞",
        "answerPos": "原形動詞 V.",
        "posClass": "gs-pos-verb",
        "exampleBefore": "The manager ",
        "exampleLeft": "will",
        "exampleAnswer": "notify",
        "exampleRight": "all",
        "exampleAfter": " staff of the change.",
        "note": "情態助動詞後 100% 接原形動詞（不加 -s、-ed、-ing）。"
      },
      {
        "title": "4. 連綴動詞後（狀態補語）",
        "leftCue": "be / remain / become / seem",
        "rightCue": "介系詞 / 句點",
        "answerPos": "形容詞 Adj.",
        "posClass": "gs-pos-adj",
        "exampleBefore": "The printer ",
        "exampleLeft": "remains",
        "exampleAnswer": "operational",
        "exampleRight": "after",
        "exampleAfter": " the repair.",
        "note": "連綴動詞像等號「=」，說明主詞狀態要選形容詞，不可選副詞。"
      },
      {
        "title": "5. 第五句型受詞補語",
        "leftCue": "keep / make / find + 受詞",
        "rightCue": "句點 / 介系詞",
        "answerPos": "形容詞 Adj.",
        "posClass": "gs-pos-adj",
        "exampleBefore": "Please keep all ",
        "exampleLeft": "records",
        "exampleAnswer": "secure",
        "exampleRight": ".",
        "exampleAfter": "",
        "note": "keep + O + Adj. 補充說明受詞的狀態（讓紀錄保持安全）。"
      },
      {
        "title": "6. 動詞組夾心",
        "leftCue": "have / has / be 動詞",
        "rightCue": "p.p. / V-ing",
        "answerPos": "副詞 Adv.",
        "posClass": "gs-pos-adv",
        "exampleBefore": "Sales ",
        "exampleLeft": "have",
        "exampleAnswer": "steadily",
        "exampleRight": "grown",
        "exampleAfter": " since January.",
        "note": "助動詞與主要動詞之間多挖一格，秒選 -ly 副詞。"
      },
      {
        "title": "7. 修飾形容詞／分詞",
        "leftCue": "be / 冠詞",
        "rightCue": "形容詞 Adj.",
        "answerPos": "副詞 Adv.",
        "posClass": "gs-pos-adv",
        "exampleBefore": "The new app ",
        "exampleLeft": "is",
        "exampleAnswer": "remarkably",
        "exampleRight": "easy",
        "exampleAfter": " to navigate.",
        "note": "右邊已經有形容詞 easy，再往前一格要用副詞修飾它。"
      },
      {
        "title": "8. 介系詞後分流（V-ing vs. 純名詞）",
        "leftCue": "介系詞 (for / by / in)",
        "rightCue": "直接接名詞受詞 vs. of",
        "answerPos": "V-ing 或 N.",
        "posClass": "gs-pos-noun",
        "exampleBefore": "Thanks ",
        "exampleLeft": "for",
        "exampleAnswer": "reviewing",
        "exampleRight": "the draft",
        "exampleAfter": " quickly.",
        "note": "右邊直接帶受詞（無 of）選動名詞 V-ing；右邊有 of 或撞句點選純名詞。"
      }
    ]
  },
  "suffixTable": {
    "groups": [
      {
        "groupTitle": "名詞字尾 (N.)",
        "posClass": "gs-pos-noun",
        "items": [
          { "suffix": "-tion / -sion", "rate": "100% 名詞", "examples": "application, decision, solution", "trapNote": "極穩定，考場可放心秒判。" },
          { "suffix": "-ment", "rate": "95% 名詞", "examples": "agreement, payment, department", "trapNote": "特例可當動詞：implement, comment, document" },
          { "suffix": "-ance / -ence", "rate": "100% 名詞", "examples": "performance, compliance, reference", "trapNote": "多由形容詞 -ant/-ent 轉成名詞。" },
          { "suffix": "-ity / -ty / -cy", "rate": "98% 名詞", "examples": "priority, availability, efficiency", "trapNote": "表抽象狀態或能力。" },
          { "suffix": "-ness / -ship / -ure / -age", "rate": "95% 名詞", "examples": "awareness, membership, procedure, shortage", "trapNote": "特例動詞：manage, damage, feature, measure" },
          { "suffix": "-er / -or / -ee / -ist", "rate": "指「人」名詞", "examples": "supervisor, attendee, specialist", "trapNote": "單數可數，前面必有 a/an/the/所有格。" },
          { "suffix": "動詞 + -al", "rate": "純名詞特例", "examples": "approval, proposal, renewal, arrival", "trapNote": "別誤當形容詞！多益超高頻陷阱。" }
        ]
      },
      {
        "groupTitle": "形容詞字尾 (Adj.)",
        "posClass": "gs-pos-adj",
        "items": [
          { "suffix": "-ous / -ful / -less", "rate": "100% 形容詞", "examples": "unanimous, successful, wireless", "trapNote": "無例外，看到直接當形容詞。" },
          { "suffix": "-able / -ible", "rate": "99% 形容詞", "examples": "available, reliable, accessible", "trapNote": "表「可以…的」。" },
          { "suffix": "-ive", "rate": "90% 形容詞", "examples": "effective, competitive, productive", "trapNote": "名詞特例：objective, incentive, alternative, executive" },
          { "suffix": "-al", "rate": "85% 形容詞", "examples": "annual, confidential, financial", "trapNote": "名詞特例：approval, proposal, renewal, terminal" },
          { "suffix": "-ic / -ical", "rate": "95% 形容詞", "examples": "specific, strategic, economical", "trapNote": "少數名詞：critic, tactic" },
          { "suffix": "-ary / -ory", "rate": "80% 形容詞", "examples": "mandatory, temporary, complimentary", "trapNote": "名詞特例：directory, itinerary, inventory, subsidiary" },
          { "suffix": "-ing / -ed", "rate": "分詞形容詞", "examples": "ongoing, convincing / qualified, dedicated", "trapNote": "V-ing 表主動/令人；V-ed 表被動/感到。" }
        ]
      },
      {
        "groupTitle": "副詞字尾 (Adv.)",
        "posClass": "gs-pos-adv",
        "items": [
          { "suffix": "形容詞 + -ly", "rate": "95% 副詞", "examples": "carefully, significantly, approximately", "trapNote": "名詞 + -ly 是形容詞！如 costly, timely, friendly, likely, daily, monthly" },
          { "suffix": "-ward(s)", "rate": "95% 副詞", "examples": "forward, downward, afterward", "trapNote": "表方向，少數放名詞前兼形容詞。" },
          { "suffix": "-wise", "rate": "100% 副詞", "examples": "otherwise, likewise, clockwise", "trapNote": "無例外。" }
        ]
      },
      {
        "groupTitle": "動詞字尾＆字首 (V.)",
        "posClass": "gs-pos-verb",
        "items": [
          { "suffix": "-ify / -fy", "rate": "100% 動詞", "examples": "notify, clarify, qualify, simplify", "trapNote": "無例外，看到秒認動詞。" },
          { "suffix": "-ize / -ise", "rate": "95% 動詞", "examples": "authorize, finalize, revise, supervise", "trapNote": "名詞特例：enterprise, merchandise, expertise, franchise" },
          { "suffix": "-ate", "rate": "85% 動詞", "examples": "evaluate, coordinate, relocate, terminate", "trapNote": "形容詞特例：accurate, adequate, appropriate" },
          { "suffix": "-en / 字首 en-, em-", "rate": "90% 動詞", "examples": "strengthen, widen / ensure, enhance, empower", "trapNote": "若有其他字尾，以最後的字尾決定詞性。" }
        ]
      }
    ]
  },
  "sentencePatterns": [
    {
      "code": "第 1 句型",
      "title": "S + Vi（完全不及物）",
      "formulaTokens": [
        { "role": "S", "label": "S 主詞" },
        { "role": "V", "label": "Vi 不及物動詞" }
      ],
      "desc": "動作不需要受詞就意思完整，後面只會接時間、副詞或介系詞片語。",
      "examKey": "不及物動詞沒有被動語態！空格若是修飾動詞，要選副詞 (-ly)，不能選形容詞。",
      "exampleTokens": [
        { "text": "The warranty", "role": "S" },
        { "text": "expires", "role": "V" },
        { "text": "next Friday.", "role": "mod" }
      ],
      "exampleZh": "保固將於下週五到期。",
      "signalVerbs": ["expire", "occur", "happen", "rise", "decline", "arrive", "collaborate"]
    },
    {
      "code": "第 2 句型",
      "title": "S + V (連綴) + SC（主詞補語）",
      "formulaTokens": [
        { "role": "S", "label": "S 主詞" },
        { "role": "V", "label": "V 連綴動詞" },
        { "role": "C", "label": "SC 主詞補語" }
      ],
      "desc": "連綴動詞像數學等號「=」，補語用來說明主詞的狀態（最常考形容詞）。",
      "examKey": "be / remain / stay / become / seem / prove 後面不可誤選 -ly 副詞！",
      "exampleTokens": [
        { "text": "The instructions", "role": "S" },
        { "text": "were", "role": "V" },
        { "text": "clear", "role": "C" },
        { "text": "for all new hires.", "role": "mod" }
      ],
      "exampleZh": "這些說明對所有新員工都很清楚。",
      "signalVerbs": ["be", "remain", "stay", "become", "seem", "appear", "prove"]
    },
    {
      "code": "第 3 句型",
      "title": "S + Vt + O（完全及物）",
      "formulaTokens": [
        { "role": "S", "label": "S 主詞" },
        { "role": "V", "label": "Vt 及物動詞" },
        { "role": "O", "label": "O 受詞" }
      ],
      "desc": "主詞發出動作，直接作用在後面的名詞受詞上（多益最高頻句型）。",
      "examKey": "後有名詞受詞 → 主動；後撞介系詞或句點（無受詞）→ 被動 (be + p.p.)。",
      "exampleTokens": [
        { "text": "The committee", "role": "S" },
        { "text": "approved", "role": "V" },
        { "text": "the annual budget", "role": "O" },
        { "text": "unanimously.", "role": "mod" }
      ],
      "exampleZh": "委員會無異議核准了年度預算。",
      "signalVerbs": ["approve", "submit", "cancel", "review", "contact", "attend", "announce"]
    },
    {
      "code": "第 4 句型",
      "title": "S + Vt + IO + DO（雙受詞／授與）",
      "formulaTokens": [
        { "role": "S", "label": "S 主詞" },
        { "role": "V", "label": "Vt 授與動詞" },
        { "role": "O", "label": "IO 人" },
        { "role": "O", "label": "DO 事物" }
      ],
      "desc": "動詞後面先接「人 (IO)」，再接「給出去的東西 (DO)」。",
      "examKey": "看到 offer / give / grant / send + 人 + ___，空格要選「名詞」當 DO。",
      "exampleTokens": [
        { "text": "The hotel", "role": "S" },
        { "text": "offers", "role": "V" },
        { "text": "guests", "role": "O" },
        { "text": "a free shuttle.", "role": "O" }
      ],
      "exampleZh": "飯店提供房客免費接駁車。",
      "signalVerbs": ["give", "offer", "send", "grant", "show", "assign", "hand"]
    },
    {
      "code": "第 5 句型",
      "title": "S + Vt + O + OC（受詞補語）",
      "formulaTokens": [
        { "role": "S", "label": "S 主詞" },
        { "role": "V", "label": "Vt 動詞" },
        { "role": "O", "label": "O 受詞" },
        { "role": "C", "label": "OC 受詞補語" }
      ],
      "desc": "受詞後面還需要補語來說明狀態，或要求受詞執行的動作。",
      "examKey": "keep/make/find/consider + O + Adj.｜allow/ask/advise + 人 + to V｜make/have/let + 人 + 原形 V。",
      "exampleTokens": [
        { "text": "Please", "role": "mod" },
        { "text": "keep", "role": "V" },
        { "text": "client records", "role": "O" },
        { "text": "confidential", "role": "C" },
        { "text": "at all times.", "role": "mod" }
      ],
      "exampleZh": "請隨時將客戶紀錄保持機密。",
      "signalVerbs": ["keep", "make", "find", "consider", "allow", "advise", "have / let"]
    }
  ],
  "longSentenceSteps": {
    "steps": [
      {
        "num": "步驟 1",
        "title": "括號忽略介系詞片語",
        "desc": "把 in / on / at / of / for / with / during / from + 名詞先括號起來，主詞不會藏在介系詞後面。"
      },
      {
        "num": "步驟 2",
        "title": "括號忽略修飾語與插入語",
        "desc": "副詞、雙逗號之間的同位語，以及 who / which / that 形容詞子句，都是補充說明，先跳過。"
      },
      {
        "num": "步驟 3",
        "title": "鎖定真正主詞 S 與核心動詞 V",
        "desc": "剩下來的骨架就是 S + V (+ O/C)，立刻秒判單複數一致、時態與主動／被動。"
      }
    ],
    "demos": [
      {
        "title": "範例 A：排除介系詞片語與關代子句",
        "tokens": [
          { "text": "The list", "role": "S" },
          { "text": "(of updated safety rules)", "role": "mod" },
          { "text": "(that was emailed yesterday)", "role": "mod" },
          { "text": "is", "role": "V" },
          { "text": "available", "role": "C" },
          { "text": "(on the company portal).", "role": "mod" }
        ],
        "skeletonSummary": "骨架：The list (S, 單數) + is (V) + available (C) → 主詞是 list，不是 rules！",
        "zh": "昨天寄出的更新版安全規定清單，可在公司入口網站查閱。"
      },
      {
        "title": "範例 B：排除雙逗號同位語與時間副詞",
        "tokens": [
          { "text": "Ms. Lin,", "role": "S" },
          { "text": "(the regional director of sales),", "role": "mod" },
          { "text": "(carefully)", "role": "mod" },
          { "text": "reviewed", "role": "V" },
          { "text": "the quarterly report", "role": "O" },
          { "text": "(before the board meeting).", "role": "mod" }
        ],
        "skeletonSummary": "骨架：Ms. Lin (S) + reviewed (V) + the quarterly report (O) → 完整 S+V+O，中間空位填副詞！",
        "zh": "區域銷售總監林小姐在董事會前仔細審閱了季度報告。"
      }
    ]
  },
  "patternTraps": [
    {
      "title": "陷阱 1：被 of 後面的複數名詞騙了",
      "wrongSentence": "The list of new policies are posted near the elevator.",
      "rightSentence": "The list (of new policies) is posted near the elevator.",
      "takeaway": "真正主詞是單數 The list，不是 policies。"
    },
    {
      "title": "陷阱 2：連綴動詞後誤選副詞 (-ly)",
      "wrongSentence": "The downtown branch remained profitably last year.",
      "rightSentence": "The downtown branch remained profitable last year.",
      "takeaway": "remained 是連綴動詞，後面必放形容詞 SC。"
    },
    {
      "title": "陷阱 3：不及物動詞誤用被動語態",
      "wrongSentence": "The discount coupon will be expired on June 30.",
      "rightSentence": "The discount coupon will expire on June 30.",
      "takeaway": "expire（到期）為不及物動詞，絕不寫成 be expired。"
    },
    {
      "title": "陷阱 4：第五句型受詞補語誤用副詞",
      "wrongSentence": "Our team found the new software usefully for tracking tasks.",
      "rightSentence": "Our team found the new software useful for tracking tasks.",
      "takeaway": "find + 受詞 + 形容詞 (OC)，說明軟體「是有用的」。"
    },
    {
      "title": "陷阱 5：一句出現兩個真動詞（無連接詞）",
      "wrongSentence": "The report was submitted yesterday needs one more signature.",
      "rightSentence": "The report (submitted yesterday) needs one more signature.",
      "takeaway": "真動詞是 needs，修飾 report 的動作要縮減為被動分詞 submitted。"
    }
  ],
  "grammarTopics": [
    {
      "id": "g-sva",
      "quizTopic": "sva",
      "num": "①",
      "title": "主詞動詞一致",
      "summary": "抓真正主詞（忽略介系詞片語），判斷單數還是複數動詞",
      "rules": [
        "介系詞片語 (of / with / in + N) 永遠不影響主詞單複數。",
        "each / every / either / neither 單獨作主詞或接單數名詞 → 配單數動詞。",
        "動名詞 V-ing 或不定詞片語當主詞（如 Reviewing budgets）→ 視為單數，配單數動詞。",
        "neither A nor B / either A or B / not only A but also B → 動詞靠近 B 決定單複數。"
      ],
      "table": {
        "headers": ["常見主詞結構", "搭配動詞", "例句重點"],
        "rows": [
          ["The number of + 複數名詞（…的數量）", "單數動詞 (is / has)", "The number of applicants is rising."],
          ["A number of + 複數名詞（許多…）", "複數動詞 (are / have)", "A number of errors were fixed."],
          ["Each / Every + 單數名詞", "單數動詞 (is / must)", "Each room comes with a projector."],
          ["V-ing 片語作主詞", "單數動詞 (is / helps)", "Updating passwords keeps data safe."]
        ]
      },
      "examples": [
        {
          "en": "The quality of these imported speakers is very high.",
          "zh": "這些進口喇叭的品質非常高。",
          "highlight": ["quality", "is"]
        },
        {
          "en": "A number of clients have requested an earlier delivery.",
          "zh": "許多客戶要求提前出貨。",
          "highlight": ["A number of", "have"]
        }
      ]
    },
    {
      "id": "g-tense",
      "quizTopic": "tense",
      "num": "②",
      "title": "時態與被動語態（含時間線關鍵字對照）",
      "summary": "先找時間地標定時態，再看空格後有沒有受詞決定主動／被動",
      "rules": [
        "主動 vs. 被動秒判：空格後有「名詞受詞」→ 選主動；空格後直接撞「介系詞 / 副詞 / 句點」→ 選被動 (be + p.p.)。",
        "時間與條件副詞子句（when / before / after / as soon as / if）裡，用「現在簡單式」代替未來式。",
        "by the time + 過去式 → 主句常用過去完成式 (had + p.p.)；by next Friday → 主句常用未來完成式 (will have + p.p.)。"
      ],
      "table": {
        "headers": ["時態", "高頻時間線關鍵字", "動詞公式（主動 / 被動）"],
        "rows": [
          ["現在簡單式", "every day, usually, regularly", "V / V-s ｜ is/are + p.p."],
          ["過去簡單式", "yesterday, last month, in 2023, ago", "V-ed ｜ was/were + p.p."],
          ["現在完成式", "since + 過去點, for + 一段時間, over the past..., already, yet", "have/has + p.p. ｜ have/has been + p.p."],
          ["過去完成式", "by the time + 過去式, before + 過去動作", "had + p.p. ｜ had been + p.p."],
          ["未來式", "tomorrow, next week, soon, upcoming", "will + V ｜ will be + p.p."],
          ["未來完成式", "by next Friday, by the end of this year", "will have + p.p. ｜ will have been + p.p."]
        ]
      },
      "examples": [
        {
          "en": "Our firm has worked with that supplier since 2021.",
          "zh": "我們公司從 2021 年起就與那家供應商合作。",
          "highlight": ["has worked", "since 2021"]
        },
        {
          "en": "The final invoice will be sent to your office tomorrow.",
          "zh": "最終發票將於明天寄到您的辦公室。",
          "highlight": ["will be sent", "to"]
        }
      ]
    },
    {
      "id": "g-conj-prep",
      "quizTopic": "conj_prep",
      "num": "③",
      "title": "連接詞 vs. 介系詞對照表",
      "summary": "只看空格後面有沒有「動詞」：有 S+V 選連接詞，只有名詞／V-ing 選介系詞",
      "rules": [
        "步驟 1：空格後是完整子句 (S + V) → 選從屬連接詞。",
        "步驟 2：空格後是名詞片語或動名詞 (V-ing) → 選介系詞。",
        "步驟 3：空格在句首且緊接逗號 (_____, S + V) → 選連接副詞（However, / Therefore, / Furthermore,）。"
      ],
      "table": {
        "headers": ["邏輯關係", "連接詞（後接 S + V）", "介系詞（後接 N. / V-ing）", "句首副詞（後接逗號 ,）"],
        "rows": [
          ["讓步／轉折（雖然／儘管）", "although / even though / though", "despite / in spite of", "however, / nevertheless,"],
          ["因果（因為／由於）", "because / since / as", "because of / due to / owing to", "therefore, / consequently,"],
          ["時間（在…期間／之前）", "while / when / before / after", "during / prior to / following", "meanwhile, / afterward,"],
          ["條件／附加", "if / unless / once / provided that", "in case of / in addition to", "moreover, / furthermore,"]
        ]
      },
      "examples": [
        {
          "en": "Despite the budget cut, the project finished on schedule.",
          "zh": "儘管預算被刪減，專案仍準時完成。",
          "highlight": ["Despite", "the budget cut"]
        },
        {
          "en": "Please turn off your monitor while you are away.",
          "zh": "離開時請關閉您的螢幕。",
          "highlight": ["while", "you are"]
        }
      ]
    },
    {
      "id": "g-pronoun",
      "quizTopic": "pronoun",
      "num": "④",
      "title": "代名詞格位表",
      "summary": "依空格在句中的位置選主格、受格、所有格、所有格代名詞或反身代名詞",
      "rules": [
        "空格在動詞前 → 主格（I / he / she / they）。",
        "空格在動詞或介系詞後，且後面沒名詞 → 受格（me / him / her / them）。",
        "空格後面緊接名詞 → 所有格（my / his / her / our / their）；所有格代名詞 (hers / theirs) 後面不可再接名詞。",
        "主詞與受詞是同一人，或出現 by + _____（獨自）→ 反身代名詞（himself / themselves）。"
      ],
      "table": {
        "headers": ["主格 (V 前)", "受格 (V/Prep 後)", "所有格 (+ N.)", "所有格代名詞", "反身代名詞"],
        "rows": [
          ["I", "me", "my", "mine", "myself"],
          ["you", "you", "your", "yours", "yourself / yourselves"],
          ["he", "him", "his", "his", "himself"],
          ["she", "her", "her", "hers", "herself"],
          ["it", "it", "its", "—", "itself"],
          ["we", "us", "our", "ours", "ourselves"],
          ["they", "them", "their", "theirs", "themselves"]
        ]
      },
      "examples": [
        {
          "en": "Guests should store their luggage in the lobby.",
          "zh": "房客應將他們的行李存放在大廳。",
          "highlight": ["their", "luggage"]
        },
        {
          "en": "The intern resolved the printer issue by himself.",
          "zh": "那位實習生獨自解決了印表機問題。",
          "highlight": ["by", "himself"]
        }
      ]
    },
    {
      "id": "g-relative",
      "quizTopic": "relative",
      "num": "⑤",
      "title": "關係代名詞（who / which / that / whose）",
      "summary": "看前方「先行詞（人／物）」＋ 後方「缺主詞、缺受詞還是缺所有格」",
      "rules": [
        "who 指人，後面通常直接接動詞（缺主詞）。",
        "whom 指人，常放在介系詞後面（to whom / with whom）。",
        "which 指事物或整句，可用在逗號後或介系詞後（in which）。",
        "that 可指人或物，但絕對不可放在逗號「,」或介系詞後面！",
        "whose 表「某人／某物的」，後面必接名詞；whose + 名詞 整組在子句中當主詞或受詞，之後再接動詞。"
      ],
      "table": {
        "headers": ["關代", "先行詞", "後方結構", "多益常考提醒"],
        "rows": [
          ["who", "人", "缺主詞（直接接 V）", "Customers who register early..."],
          ["whom", "人", "缺受詞 / 介系詞後", "The manager to whom you spoke..."],
          ["which", "物 / 事", "缺主詞或受詞", "可放在逗號 , 與介系詞後面"],
          ["that", "人 / 物", "缺主詞或受詞", "不可放在 , 後，不可放介系詞後"],
          ["whose", "人 / 物", "必接名詞（whose + N 當主詞／受詞）", "The client whose order was delayed..."],
          ["where", "地點名詞", "必接完整子句 (S+V)", "可等於 in/at which"]
        ]
      },
      "examples": [
        {
          "en": "The applicant whose resume stood out will be interviewed Friday.",
          "zh": "履歷突出的那位應徵者將於週五接受面試。",
          "highlight": ["applicant", "whose", "resume"]
        },
        {
          "en": "Please contact the technician who installed the server.",
          "zh": "請聯絡安裝伺服器的技術人員。",
          "highlight": ["technician", "who", "installed"]
        }
      ]
    },
    {
      "id": "g-part-comp",
      "quizTopic": "participle_comp",
      "num": "⑥",
      "title": "主動 V-ing vs. 被動 V-ed 與比較級",
      "summary": "分詞先判斷「主動／被動」，比較級鎖定 than 與修飾詞 much/far/even",
      "rules": [
        "情緒分詞：形容「人感到…」用 V-ed（satisfied / interested）；形容「事物令人…」用 V-ing（exciting / confusing）。",
        "後位修飾名詞：名詞「主動做動作」用 V-ing（後面常有受詞）；名詞「被做」用 V-ed（後面常撞介系詞/by）。",
        "比較級關鍵字：出現 than 就選 -er 或 more + 原級；修飾比較級用 much / far / even / significantly，絕對不能用 very！",
        "最高級關鍵字：出現 the + _____ + in / of / ever → 選 -est 或 most + 原級。"
      ],
      "table": {
        "headers": ["句型類別", "公式", "秒殺關鍵字"],
        "rows": [
          ["主動分詞", "N. + V-ing (+ 受詞)", "employees attending the seminar"],
          ["被動分詞", "N. + V-ed (+ 介系詞/by)", "the contract signed by the CEO"],
          ["比較級", "much/far/even + 比較級 + than", "much faster than / more affordable than"],
          ["原級比較", "as + 形容詞/副詞原級 + as", "as clearly as possible"],
          ["最高級", "the + 最高級 + in / of / among", "the most efficient method in the region"]
        ]
      },
      "examples": [
        {
          "en": "The revised plan is far more cost-effective than the old one.",
          "zh": "修訂後的方案比舊方案更具成本效益。",
          "highlight": ["far", "more", "than"]
        },
        {
          "en": "All forms submitted after Friday will not be accepted.",
          "zh": "所有週五之後提交的表單將不予受理。",
          "highlight": ["forms", "submitted", "after"]
        }
      ]
    }
  ],
  "part5Questions": [
    {
      "id": "GS-P5-01",
      "topic": "pos",
      "topicLabel": "八大詞類＆詞性",
      "sentence": "Please submit the completed form for final _____ before 5:00 P.M.",
      "cueKeywords": ["final", "before"],
      "options": ["approval", "approve", "approved", "approving"],
      "answer": 0,
      "optionZh": ["approval (n.) 核准", "approve (v.) 批准", "approved (adj.) 核准的", "approving (adj.) 贊許的"],
      "explanation": "左邊為形容詞 final、右邊撞介系詞 before → 必選名詞；動詞+al 的 approval 是純名詞特例。"
    },
    {
      "id": "GS-P5-02",
      "topic": "pos",
      "topicLabel": "八大詞類＆詞性",
      "sentence": "The technician _____ replaced the damaged cable within twenty minutes.",
      "cueKeywords": ["technician", "replaced"],
      "options": ["quick", "quickly", "quickness", "quicker"],
      "answer": 1,
      "optionZh": ["quick (adj.) 快速的", "quickly (adv.) 快速地", "quickness (n.) 迅速", "quicker (adj.) 更快的"],
      "explanation": "主詞＋動詞結構已完整，修飾動詞 replaced 必選副詞 quickly。"
    },
    {
      "id": "GS-P5-03",
      "topic": "pos",
      "topicLabel": "八大詞類＆詞性",
      "sentence": "All guests are invited to enjoy a _____ breakfast in the main dining hall.",
      "cueKeywords": ["a", "breakfast"],
      "options": ["compliment", "complimentary", "complimented", "complimentarily"],
      "answer": 1,
      "optionZh": ["compliment (n./v.) 稱讚", "complimentary (adj.) 免費招待的", "complimented (v.) 稱讚(過去)", "complimentarily (adv.) 免費地"],
      "explanation": "夾心餅乾公式：a + [形容詞] + 名詞 breakfast，選 complimentary。"
    },
    {
      "id": "GS-P5-04",
      "topic": "pos",
      "topicLabel": "八大詞類＆詞性",
      "sentence": "Managers must _____ all travel expenses before requesting reimbursement.",
      "cueKeywords": ["must", "all travel expenses"],
      "options": ["document", "documentation", "documentary", "documented"],
      "answer": 0,
      "optionZh": ["document (v.) 記錄存證", "documentation (n.) 文件資料", "documentary (n.) 紀錄片", "documented (v./adj.) 已記錄的"],
      "explanation": "助動詞 must 後面 100% 必接原形動詞 document。"
    },
    {
      "id": "GS-P5-05",
      "topic": "pos",
      "topicLabel": "八大詞類＆詞性",
      "sentence": "Employee _____ has improved since the flexible schedule began.",
      "cueKeywords": ["Employee", "has improved"],
      "options": ["satisfy", "satisfied", "satisfactorily", "satisfaction"],
      "answer": 3,
      "optionZh": ["satisfy (v.) 使滿意", "satisfied (adj.) 滿意的", "satisfactorily (adv.) 令人滿意地", "satisfaction (n.) 滿意度"],
      "explanation": "右邊撞動詞 has improved，複合名詞主詞尾巴必放名詞 -tion。"
    },
    {
      "id": "GS-P5-06",
      "topic": "pos",
      "topicLabel": "八大詞類＆詞性",
      "sentence": "Customer complaints have _____ declined over the past three quarters.",
      "cueKeywords": ["have", "declined"],
      "options": ["notice", "noticeable", "noticeably", "noticing"],
      "answer": 2,
      "optionZh": ["notice (v./n.) 注意", "noticeable (adj.) 明顯的", "noticeably (adv.) 明顯地", "noticing (v-ing) 注意到"],
      "explanation": "動詞組夾心公式：have + [副詞] + p.p. declined，秒選 -ly 副詞。"
    },
    {
      "id": "GS-P5-07",
      "topic": "pos",
      "topicLabel": "八大詞類＆詞性",
      "sentence": "The updated policy provides a _____ framework for remote work.",
      "cueKeywords": ["a", "framework"],
      "options": ["reliable", "rely", "reliably", "reliability"],
      "answer": 0,
      "optionZh": ["reliable (adj.) 可靠的", "rely (v.) 依賴", "reliably (adv.) 可靠地", "reliability (n.) 可靠性"],
      "explanation": "a + [形容詞] + 名詞 framework，字尾 -able 為形容詞。"
    },
    {
      "id": "GS-P5-08",
      "topic": "pos",
      "topicLabel": "八大詞類＆詞性",
      "sentence": "The seminar room was _____ quiet during the morning presentation.",
      "cueKeywords": ["was", "quiet"],
      "options": ["surprise", "surprised", "surprising", "surprisingly"],
      "answer": 3,
      "optionZh": ["surprise (v./n.) 驚訝", "surprised (adj.) 感到驚訝的", "surprising (adj.) 令人驚訝的", "surprisingly (adv.) 出乎意料地"],
      "explanation": "右邊已有形容詞 quiet，修飾形容詞必選副詞 surprisingly。"
    },
    {
      "id": "GS-P5-09",
      "topic": "patterns",
      "topicLabel": "五大基本句型",
      "sentence": "Please keep all confidential contracts _____ and well organized.",
      "cueKeywords": ["keep", "and"],
      "options": ["secure", "securely", "security", "securing"],
      "answer": 0,
      "optionZh": ["secure (adj.) 安全的", "securely (adv.) 安全地", "security (n.) 安全", "securing (v-ing) 保護"],
      "explanation": "第五句型：keep + 受詞 (contracts) + [形容詞補語 secure]；且與形容詞 organized 以 and 並列，詞性要一致，不能選副詞 securely。"
    },
    {
      "id": "GS-P5-10",
      "topic": "patterns",
      "topicLabel": "五大基本句型",
      "sentence": "Despite heavy competition, the local bakery remains _____ every year.",
      "cueKeywords": ["remains"],
      "options": ["profit", "profitable", "profitably", "profitability"],
      "answer": 1,
      "optionZh": ["profit (n./v.) 利潤", "profitable (adj.) 有利潤的", "profitably (adv.) 有利地", "profitability (n.) 獲利能力"],
      "explanation": "第二句型：連綴動詞 remains 後面必放形容詞作主詞補語 (SC)。"
    },
    {
      "id": "GS-P5-11",
      "topic": "patterns",
      "topicLabel": "五大基本句型",
      "sentence": "The regional director had an external agency _____ the brochure.",
      "cueKeywords": ["had", "external agency"],
      "options": ["design", "designed", "designing", "to design"],
      "answer": 0,
      "optionZh": ["design (v.) 設計(原形)", "designed (v-ed) 被設計", "designing (v-ing) 設計中", "to design (不定詞) 去設計"],
      "explanation": "使役動詞 had + 人／單位 + [原形動詞]（不加 to），選 design。"
    },
    {
      "id": "GS-P5-12",
      "topic": "patterns",
      "topicLabel": "五大基本句型",
      "sentence": "Our company advises all visitors _____ their ID badges visibly.",
      "cueKeywords": ["advises", "all visitors"],
      "options": ["wear", "wearing", "wore", "to wear"],
      "answer": 3,
      "optionZh": ["wear (v.) 佩戴(原形)", "wearing (v-ing) 佩戴中", "wore (v.) 佩戴(過去式)", "to wear (不定詞) 去佩戴"],
      "explanation": "第五句型公式：advise + 受詞 (visitors) + to + 原形動詞。"
    },
    {
      "id": "GS-P5-13",
      "topic": "patterns",
      "topicLabel": "五大基本句型",
      "sentence": "The extended service warranty _____ at the end of December.",
      "cueKeywords": ["warranty", "at the end"],
      "options": ["expires", "is expired", "was expired", "expiring"],
      "answer": 0,
      "optionZh": ["expires (vi.) 到期(三單)", "is expired (錯誤被動)", "was expired (錯誤被動)", "expiring (分詞，缺動詞)"],
      "explanation": "expire 為第一句型不及物動詞，沒有被動語態；主詞單數選 expires。"
    },
    {
      "id": "GS-P5-14",
      "topic": "patterns",
      "topicLabel": "五大基本句型",
      "sentence": "The committee will grant top performers additional _____ this quarter.",
      "cueKeywords": ["grant", "top performers"],
      "options": ["compensate", "compensating", "compensation", "compensatory"],
      "answer": 2,
      "optionZh": ["compensate (v.) 補償", "compensating (v-ing) 補償中", "compensation (n.) 獎金／補償金", "compensatory (adj.) 補償性的"],
      "explanation": "第四句型：grant + 人 (IO) + 事物 (DO)，空格缺直接受詞名詞。"
    },
    {
      "id": "GS-P5-15",
      "topic": "sva",
      "topicLabel": "主詞動詞一致",
      "sentence": "The list of updated travel policies _____ available on the intranet.",
      "cueKeywords": ["The list", "of updated travel policies"],
      "options": ["is", "are", "were", "have been"],
      "answer": 0,
      "optionZh": ["is (單數現在)", "are (複數現在)", "were (複數過去)", "have been (複數完成)"],
      "explanation": "括號忽略介系詞片語 (of updated travel policies)，真正主詞是單數 list → 選 is。"
    },
    {
      "id": "GS-P5-16",
      "topic": "sva",
      "topicLabel": "主詞動詞一致",
      "sentence": "A number of delivery vans _____ scheduled for inspection next Monday.",
      "cueKeywords": ["A number of", "vans"],
      "options": ["is", "are", "was", "has been"],
      "answer": 1,
      "optionZh": ["is (單數現在)", "are (複數現在)", "was (單數過去)", "has been (單數完成)"],
      "explanation": "A number of + 複數名詞表「許多…」，搭配複數動詞 are。"
    },
    {
      "id": "GS-P5-17",
      "topic": "sva",
      "topicLabel": "主詞動詞一致",
      "sentence": "The number of online subscribers _____ doubled over the past year.",
      "cueKeywords": ["The number of", "over the past year"],
      "options": ["has", "have", "are", "were"],
      "answer": 0,
      "optionZh": ["has (單數完成)", "have (複數完成)", "are (複數 be)", "were (複數過去 be)"],
      "explanation": "The number of 表「…的數量」，永遠視為單數主詞 → 配 has doubled。"
    },
    {
      "id": "GS-P5-18",
      "topic": "sva",
      "topicLabel": "主詞動詞一致",
      "sentence": "Each employee in the logistics department _____ a parking permit.",
      "cueKeywords": ["Each employee", "department"],
      "options": ["receives", "receive", "receiving", "have received"],
      "answer": 0,
      "optionZh": ["receives (單數動詞)", "receive (複數動詞)", "receiving (動名詞)", "have received (複數完成)"],
      "explanation": "Each + 單數名詞作主詞時必配單數動詞；忽略 in the... 片語，選 receives。"
    },
    {
      "id": "GS-P5-19",
      "topic": "sva",
      "topicLabel": "主詞動詞一致",
      "sentence": "Reviewing customer feedback carefully _____ us improve product quality.",
      "cueKeywords": ["Reviewing", "feedback"],
      "options": ["help", "helps", "helping", "are helping"],
      "answer": 1,
      "optionZh": ["help (複數/原形)", "helps (單數動詞)", "helping (分詞)", "are helping (複數進行)"],
      "explanation": "動名詞片語 (Reviewing...) 當主詞視為單數事件，配單數動詞 helps。"
    },
    {
      "id": "GS-P5-20",
      "topic": "sva",
      "topicLabel": "主詞動詞一致",
      "sentence": "Neither the supervisor nor the assistants _____ able to attend the call.",
      "cueKeywords": ["Neither", "nor the assistants"],
      "options": ["is", "was", "has been", "are"],
      "answer": 3,
      "optionZh": ["is (單數現在)", "was (單數過去)", "has been (單數完成)", "are (複數現在)"],
      "explanation": "neither A nor B 採就近原則，動詞看靠近的複數 assistants → 選 are。"
    },
    {
      "id": "GS-P5-21",
      "topic": "tense",
      "topicLabel": "時態與被動語態",
      "sentence": "Our company _____ with GreenLeaf Packaging since 2019.",
      "cueKeywords": ["since 2019"],
      "options": ["works", "worked", "has worked", "will work"],
      "answer": 2,
      "optionZh": ["works (現在簡單)", "worked (過去簡單)", "has worked (現在完成)", "will work (未來簡單)"],
      "explanation": "時間關鍵字 since 2019（從過去持續至今）→ 必選現在完成式 has worked。"
    },
    {
      "id": "GS-P5-22",
      "topic": "tense",
      "topicLabel": "時態與被動語態",
      "sentence": "The signed contract _____ to the legal team yesterday afternoon.",
      "cueKeywords": ["contract", "to", "yesterday afternoon"],
      "options": ["sent", "was sent", "sends", "has sent"],
      "answer": 1,
      "optionZh": ["sent (主動過去)", "was sent (被動過去)", "sends (主動現在)", "has sent (主動完成)"],
      "explanation": "yesterday 定過去式；合約是「被寄送」且後接介系詞 to 無受詞 → 選被動 was sent。"
    },
    {
      "id": "GS-P5-23",
      "topic": "tense",
      "topicLabel": "時態與被動語態",
      "sentence": "By next Friday, the IT staff _____ the migration of all user files.",
      "cueKeywords": ["By next Friday"],
      "options": ["completes", "completed", "will have completed", "was completing"],
      "answer": 2,
      "optionZh": ["completes (現在簡單)", "completed (過去簡單)", "will have completed (未來完成)", "was completing (過去進行)"],
      "explanation": "By + 未來時間點 (By next Friday) → 選未來完成式 will have + p.p.。"
    },
    {
      "id": "GS-P5-24",
      "topic": "tense",
      "topicLabel": "時態與被動語態",
      "sentence": "By the time Mr. Sato arrived at the venue, the keynote speech _____.",
      "cueKeywords": ["By the time", "arrived"],
      "options": ["starts", "has started", "will start", "had started"],
      "answer": 3,
      "optionZh": ["starts (現在簡單)", "has started (現在完成)", "will start (未來簡單)", "had started (過去完成)"],
      "explanation": "過去兩個動作先後：到達 (arrived) 之前就已開始 → 選過去完成式 had started。"
    },
    {
      "id": "GS-P5-25",
      "topic": "tense",
      "topicLabel": "時態與被動語態",
      "sentence": "We will notify the client as soon as the replacement part _____.",
      "cueKeywords": ["as soon as"],
      "options": ["arrives", "will arrive", "arrived", "had arrived"],
      "answer": 0,
      "optionZh": ["arrives (現在簡單)", "will arrive (未來式)", "arrived (過去式)", "had arrived (過去完成)"],
      "explanation": "時間副詞子句 (as soon as...) 用現在簡單式代替未來式，選 arrives。"
    },
    {
      "id": "GS-P5-26",
      "topic": "tense",
      "topicLabel": "時態與被動語態",
      "sentence": "All meeting rooms _____ automatically every evening after 7:00 P.M.",
      "cueKeywords": ["rooms", "automatically", "every evening"],
      "options": ["clean", "cleaned", "are cleaned", "were cleaning"],
      "answer": 2,
      "optionZh": ["clean (主動原形)", "cleaned (過去式)", "are cleaned (被動現在)", "were cleaning (過去進行)"],
      "explanation": "every evening 表例行習慣（現在式）；會議室是「被清潔」且無受詞 → 選 are cleaned。"
    },
    {
      "id": "GS-P5-27",
      "topic": "conj_prep",
      "topicLabel": "連接詞 vs. 介系詞",
      "sentence": "_____ the severe storm, all domestic flights departed safely.",
      "cueKeywords": ["the severe storm"],
      "options": ["Although", "Even though", "Despite", "Because"],
      "answer": 2,
      "optionZh": ["Although (連接詞) 雖然", "Even though (連接詞) 儘管", "Despite (介系詞) 儘管", "Because (連接詞) 因為"],
      "explanation": "空格後只有名詞片語 the severe storm（沒動詞），且前後語意轉折 → 選介系詞 Despite。"
    },
    {
      "id": "GS-P5-28",
      "topic": "conj_prep",
      "topicLabel": "連接詞 vs. 介系詞",
      "sentence": "_____ the shipment arrived late, the client accepted the full order.",
      "cueKeywords": ["the shipment arrived"],
      "options": ["Despite", "In spite of", "Due to", "Although"],
      "answer": 3,
      "optionZh": ["Despite (介系詞) 儘管", "In spite of (介系詞) 儘管", "Due to (介系詞) 由於", "Although (連接詞) 雖然"],
      "explanation": "空格後有完整子句 (the shipment arrived) → 必選連接詞 Although。"
    },
    {
      "id": "GS-P5-29",
      "topic": "conj_prep",
      "topicLabel": "連接詞 vs. 介系詞",
      "sentence": "The launch was postponed _____ unexpected supply chain delays.",
      "cueKeywords": ["unexpected supply chain delays"],
      "options": ["due to", "because", "since", "although"],
      "answer": 0,
      "optionZh": ["due to (介系詞) 由於", "because (連接詞) 因為", "since (連接詞) 因為／自從", "although (連接詞) 雖然"],
      "explanation": "空格後只有名詞片語（沒動詞），表原因必選介系詞片語 due to。"
    },
    {
      "id": "GS-P5-30",
      "topic": "conj_prep",
      "topicLabel": "連接詞 vs. 介系詞",
      "sentence": "No photography is permitted _____ the annual keynote presentation.",
      "cueKeywords": ["the annual keynote presentation"],
      "options": ["while", "when", "during", "unless"],
      "answer": 2,
      "optionZh": ["while (連接詞) 當…時", "when (連接詞) 當…時", "during (介系詞) 在…期間", "unless (連接詞) 除非"],
      "explanation": "空格後是名詞片語（無動詞）→ 選介系詞 during。"
    },
    {
      "id": "GS-P5-31",
      "topic": "conj_prep",
      "topicLabel": "連接詞 vs. 介系詞",
      "sentence": "Applicants must complete the online test _____ the in-person interview.",
      "cueKeywords": ["the in-person interview"],
      "options": ["because", "while", "although", "prior to"],
      "answer": 3,
      "optionZh": ["because (連接詞) 因為", "while (連接詞) 當…時", "although (連接詞) 雖然", "prior to (介系詞) 在…之前"],
      "explanation": "空格後只有名詞片語 the in-person interview（沒有主詞＋動詞）→ 必選介系詞片語 prior to；because / while / although 都是連接詞，後面要接 S + V。"
    },
    {
      "id": "GS-P5-32",
      "topic": "conj_prep",
      "topicLabel": "連接詞 vs. 介系詞",
      "sentence": "The discount code expires soon; _____, you should place your order today.",
      "cueKeywords": [";", ","],
      "options": ["although", "because", "therefore", "despite"],
      "answer": 2,
      "optionZh": ["although (連接詞) 雖然", "because (連接詞) 因為", "therefore (副詞) 因此", "despite (介系詞) 儘管"],
      "explanation": "分號後接逗號 (_____,) 且語意為前因後果 → 只能選連接副詞 therefore（表因果）。"
    },
    {
      "id": "GS-P5-33",
      "topic": "pronoun",
      "topicLabel": "代名詞格位",
      "sentence": "All employees should update _____ contact details before Friday.",
      "cueKeywords": ["employees", "contact details"],
      "options": ["they", "their", "theirs", "them"],
      "answer": 1,
      "optionZh": ["they (主格) 他們", "their (所有格) 他們的", "theirs (所有格代名詞)", "them (受格) 他們"],
      "explanation": "右邊緊接名詞片語 contact details → 必選所有格 their。"
    },
    {
      "id": "GS-P5-34",
      "topic": "pronoun",
      "topicLabel": "代名詞格位",
      "sentence": "Mr. Park prefers to handle client negotiations by _____.",
      "cueKeywords": ["Mr. Park", "by"],
      "options": ["he", "him", "his", "himself"],
      "answer": 3,
      "optionZh": ["he (主格)", "him (受格)", "his (所有格)", "himself (反身代名詞)"],
      "explanation": "固定片語 by oneself（獨自），對應男性主詞 Mr. Park → 選 himself。"
    },
    {
      "id": "GS-P5-35",
      "topic": "pronoun",
      "topicLabel": "代名詞格位",
      "sentence": "Please return the signed invoice to _____ as soon as possible.",
      "cueKeywords": ["to"],
      "options": ["we", "us", "our", "ourselves"],
      "answer": 1,
      "optionZh": ["we (主格) 我們", "us (受格) 我們", "our (所有格) 我們的", "ourselves (反身代名詞)"],
      "explanation": "介系詞 to 後面無名詞，且祈使句主詞為 you（非同一人）→ 選受格 us。"
    },
    {
      "id": "GS-P5-36",
      "topic": "pronoun",
      "topicLabel": "代名詞格位",
      "sentence": "Our marketing budget is slightly smaller than _____.",
      "cueKeywords": ["than"],
      "options": ["they", "them", "their", "theirs"],
      "answer": 3,
      "optionZh": ["they (主格)", "them (受格)", "their (所有格)", "theirs (所有格代名詞)"],
      "explanation": "比較對象是「他們的預算 (their budget)」，空格後無名詞 → 用所有格代名詞 theirs。"
    },
    {
      "id": "GS-P5-37",
      "topic": "pronoun",
      "topicLabel": "代名詞格位",
      "sentence": "The firm introduced a new software tool to streamline _____ billing process.",
      "cueKeywords": ["The firm", "billing process"],
      "options": ["it", "its", "itself", "it's"],
      "answer": 1,
      "optionZh": ["it (主/受格)", "its (所有格) 它的", "itself (反身代名詞)", "it's (it is 縮寫)"],
      "explanation": "右邊緊接名詞 billing process，指公司的單數所有格 → 選不加撇號的 its。"
    },
    {
      "id": "GS-P5-38",
      "topic": "relative",
      "topicLabel": "關係代名詞",
      "sentence": "Customers _____ purchase two monitors will receive a free stand.",
      "cueKeywords": ["Customers", "purchase"],
      "options": ["who", "which", "whose", "whom"],
      "answer": 0,
      "optionZh": ["who (人／主格)", "which (物)", "whose (所有格)", "whom (人／受格)"],
      "explanation": "先行詞 Customers 是「人」，後面缺主詞直接接動詞 purchase → 選 who。"
    },
    {
      "id": "GS-P5-39",
      "topic": "relative",
      "topicLabel": "關係代名詞",
      "sentence": "The supplier _____ warehouse burned down has moved to a new site.",
      "cueKeywords": ["supplier", "warehouse"],
      "options": ["who", "whom", "whose", "which"],
      "answer": 2,
      "optionZh": ["who (人／主格)", "whom (人／受格)", "whose (所有格) 其…", "which (物)"],
      "explanation": "後面緊接名詞 warehouse（供應商的倉庫），表所屬關係 → 秒選 whose。"
    },
    {
      "id": "GS-P5-40",
      "topic": "relative",
      "topicLabel": "關係代名詞",
      "sentence": "The Tokyo branch, _____ opened in May, already employs forty staff.",
      "cueKeywords": ["Tokyo branch,", "opened"],
      "options": ["that", "whose", "who", "which"],
      "answer": 3,
      "optionZh": ["that (不可放逗號後)", "whose (後必接名詞)", "who (指人)", "which (物／可放逗號後)"],
      "explanation": "先行詞為地點／事物且前面有逗號（非限定用法）→ 絕不可用 that，必選 which。"
    },
    {
      "id": "GS-P5-41",
      "topic": "relative",
      "topicLabel": "關係代名詞",
      "sentence": "The director to _____ you sent the proposal is traveling this week.",
      "cueKeywords": ["director", "to"],
      "options": ["who", "whom", "that", "which"],
      "answer": 1,
      "optionZh": ["who (不直接放介系詞後)", "whom (人／介系詞受格)", "that (不可放介系詞後)", "which (指物)"],
      "explanation": "介系詞 to 後面指「人」的關係代名詞，只能選受格 whom。"
    },
    {
      "id": "GS-P5-42",
      "topic": "relative",
      "topicLabel": "關係代名詞",
      "sentence": "The conference center _____ the annual summit is held has free parking.",
      "cueKeywords": ["conference center", "is held"],
      "options": ["which", "who", "where", "whose"],
      "answer": 2,
      "optionZh": ["which (後須缺主/受詞)", "who (指人)", "where (地點＋完整子句)", "whose (後必接名詞)"],
      "explanation": "先行詞是地點且後方子句 (the annual summit is held) 已完整 → 選關係副詞 where。"
    },
    {
      "id": "GS-P5-43",
      "topic": "participle_comp",
      "topicLabel": "分詞＆比較級",
      "sentence": "All applications _____ after the Friday deadline will not be reviewed.",
      "cueKeywords": ["applications", "after the Friday deadline"],
      "options": ["submit", "submitting", "submission", "submitted"],
      "answer": 3,
      "optionZh": ["submit (動詞原形)", "submitting (主動分詞)", "submission (名詞)", "submitted (被動分詞)"],
      "explanation": "主動詞是 will not be reviewed；申請書是「被提交」且後接介系詞 after → 選被動分詞 submitted。"
    },
    {
      "id": "GS-P5-44",
      "topic": "participle_comp",
      "topicLabel": "分詞＆比較級",
      "sentence": "Employees _____ to attend the workshop must register online first.",
      "cueKeywords": ["Employees", "to attend"],
      "options": ["plan", "planning", "planned", "are planning"],
      "answer": 1,
      "optionZh": ["plan (動詞原形)", "planning (主動分詞)", "planned (被動分詞)", "are planning (進行式動詞)"],
      "explanation": "主動詞是 must register；員工是「主動計畫」去參加 → 縮減為主動分詞 planning。"
    },
    {
      "id": "GS-P5-45",
      "topic": "participle_comp",
      "topicLabel": "分詞＆比較級",
      "sentence": "Most participants were very _____ with the updated training materials.",
      "cueKeywords": ["participants", "with"],
      "options": ["satisfy", "satisfying", "satisfied", "satisfaction"],
      "answer": 2,
      "optionZh": ["satisfy (v.) 使滿意", "satisfying (adj.) 令人滿意的", "satisfied (adj.) 感到滿意的", "satisfaction (n.) 滿意"],
      "explanation": "形容「人 (participants) 感到滿意」且固定搭配 be satisfied with → 選 V-ed。"
    },
    {
      "id": "GS-P5-46",
      "topic": "participle_comp",
      "topicLabel": "分詞＆比較級",
      "sentence": "The new tablet is _____ lighter than the previous model.",
      "cueKeywords": ["lighter", "than"],
      "options": ["very", "more", "many", "much"],
      "answer": 3,
      "optionZh": ["very (不可修飾比較級)", "more (重複比較)", "many (修飾複數名詞)", "much (修飾比較級) …得多"],
      "explanation": "修飾比較級 lighter 不可用 very，也不可重複用 more → 必選 much。"
    },
    {
      "id": "GS-P5-47",
      "topic": "participle_comp",
      "topicLabel": "分詞＆比較級",
      "sentence": "This route is the _____ of the three options for reaching the airport during rush hour.",
      "cueKeywords": ["the", "of the three"],
      "options": ["fast", "faster", "fastest", "more fast"],
      "answer": 2,
      "optionZh": ["fast (原級)", "faster (比較級)", "fastest (最高級)", "more fast (錯誤寫法)"],
      "explanation": "the + [最高級] + of the three（三者之中，無 than）→ 選 fastest。"
    },
    {
      "id": "GS-P5-48",
      "topic": "participle_comp",
      "topicLabel": "分詞＆比較級",
      "sentence": "Please review the attached chart as _____ as possible before the call.",
      "cueKeywords": ["as", "as possible"],
      "options": ["careful", "carefully", "more carefully", "most carefully"],
      "answer": 1,
      "optionZh": ["careful (形容詞原級)", "carefully (副詞原級)", "more carefully (比較級)", "most carefully (最高級)"],
      "explanation": "as + 原級 + as 結構，且修飾動詞 review → 選副詞原級 carefully。"
    }
  ],
  "part6Passages": [
    {
      "id": "GS-P6-1",
      "title": "第 1 篇：內部 Email（會議室預約新規）",
      "docType": "Email",
      "meta": "To: All Staff｜From: Office Operations｜Subject: Updated Conference Room Booking Policy｜contact@company.com",
      "paragraphs": [
        "Starting next Monday, our conference room booking procedure will be {{1}} to prevent double bookings during busy hours.",
        "Employees should reserve a room through the online calendar at least 24 hours in advance. Please include the meeting title and the expected number of {{2}} when submitting your request.",
        "{{3}}, if a meeting is canceled or ends early, please release the room right away so other teams can use the space.",
        "{{4}} If you have any technical issues with the calendar system, contact the IT desk at contact@company.com."
      ],
      "questions": [
        {
          "id": "GS-P6-1-1",
          "num": 1,
          "qType": "文法題",
          "topicLabel": "時態與被動",
          "cueKeywords": ["will be", "to prevent"],
          "options": ["update", "updates", "updated", "updating"],
          "answer": 2,
          "optionZh": ["update (原形)", "updates (三單)", "updated (過去分詞)", "updating (現在分詞)"],
          "explanation": "主詞 procedure 是「被更新」，will be + [p.p.] 被動語態 → 選 updated。"
        },
        {
          "id": "GS-P6-1-2",
          "num": 2,
          "qType": "詞彙題",
          "topicLabel": "職場高頻名詞",
          "cueKeywords": ["number of", "meeting"],
          "options": ["participants", "invoices", "receipts", "discounts"],
          "answer": 0,
          "optionZh": ["participants (n.) 與會者", "invoices (n.) 發票", "receipts (n.) 收據", "discounts (n.) 折扣"],
          "explanation": "預約會議室需填寫「預計的與會者人數」，唯一符合語意的名詞是 participants。"
        },
        {
          "id": "GS-P6-1-3",
          "num": 3,
          "qType": "轉折副詞",
          "topicLabel": "跨句邏輯",
          "cueKeywords": ["canceled", "release the room"],
          "options": ["However", "In addition", "For example", "Previously"],
          "answer": 1,
          "optionZh": ["However 然而", "In addition 此外", "For example 例如", "Previously 先前"],
          "explanation": "前句講預約規定，本句補充另一條取消釋放規定（資訊累加）→ 選 In addition。"
        },
        {
          "id": "GS-P6-1-4",
          "num": 4,
          "qType": "句子插入",
          "topicLabel": "前後文銜接",
          "cueKeywords": ["release the room", "other teams"],
          "options": [
            "Thank you for helping us keep the shared spaces efficient.",
            "The cafeteria menu will be updated next month.",
            "All international flights must be approved by a director.",
            "New parking permits are available at the front gate."
          ],
          "answer": 0,
          "optionZh": [
            "感謝您協助我們維持共享空間的使用效率。",
            "餐廳菜單將於下個月更新。",
            "所有國際航班都須經總監核准。",
            "新的停車證可於大門領取。"
          ],
          "explanation": "只有 (A) 的 shared spaces 直接呼應前句的 other teams can use the space，並順接信尾聯絡資訊。"
        }
      ]
    },
    {
      "id": "GS-P6-2",
      "title": "第 2 篇：公司公告（系統維護通知）",
      "docType": "Notice",
      "meta": "To: All Departments｜Date: October 12｜Re: Scheduled Network Maintenance",
      "paragraphs": [
        "Please be advised that the IT team will perform scheduled server maintenance this Saturday from 8:00 P.M. to midnight. {{1}} this four-hour window, access to the internal file server and email portal will be temporarily unavailable.",
        "We understand that some teams {{2}} on these tools to complete weekend reports. {{3}}",
        "We apologize for the short-term inconvenience and appreciate your {{4}} while we upgrade our security infrastructure."
      ],
      "questions": [
        {
          "id": "GS-P6-2-1",
          "num": 1,
          "qType": "文法題",
          "topicLabel": "連接詞 vs. 介系詞",
          "cueKeywords": ["this four-hour window"],
          "options": ["While", "During", "Because", "Although"],
          "answer": 1,
          "optionZh": ["While (連接詞) 當…時", "During (介系詞) 在…期間", "Because (連接詞) 因為", "Although (連接詞) 雖然"],
          "explanation": "空格後為名詞片語 this four-hour window（無動詞）→ 必選介系詞 During。"
        },
        {
          "id": "GS-P6-2-2",
          "num": 2,
          "qType": "文法題",
          "topicLabel": "主詞動詞一致",
          "cueKeywords": ["some teams", "on"],
          "options": ["rely", "relies", "relying", "to rely"],
          "answer": 0,
          "optionZh": ["rely (複數動詞) 依賴", "relies (三單動詞)", "relying (分詞)", "to rely (不定詞)"],
          "explanation": "that 子句內缺動詞，主詞為複數 some teams → 選複數動詞 rely（搭配 on）。"
        },
        {
          "id": "GS-P6-2-3",
          "num": 3,
          "qType": "句子插入",
          "topicLabel": "問題與解決方案",
          "cueKeywords": ["weekend reports", "temporarily unavailable"],
          "options": [
            "Therefore, please download any urgent documents before 7:30 P.M. on Saturday.",
            "However, the main lobby will remain open for visitors all afternoon.",
            "The annual picnic has been moved to Central Park this year.",
            "Employees may order lunch from the updated menu online."
          ],
          "answer": 0,
          "optionZh": [
            "因此，請於週六晚上 7:30 前先行下載任何急需的文件。",
            "然而，大廳整個下午都會對訪客開放。",
            "年度野餐今年移至中央公園舉辦。",
            "員工可在線上從更新菜單訂購午餐。"
          ],
          "explanation": "前句提到週末報告需要用到工具，Therefore 帶出「維護前先下載文件」的直接解法。"
        },
        {
          "id": "GS-P6-2-4",
          "num": 4,
          "qType": "詞彙題",
          "topicLabel": "商務通知搭配詞",
          "cueKeywords": ["apologize", "appreciate your"],
          "options": ["patience", "discount", "shipment", "candidate"],
          "answer": 0,
          "optionZh": ["patience (n.) 耐心", "discount (n.) 折扣", "shipment (n.) 出貨", "candidate (n.) 候選人"],
          "explanation": "致歉並感謝配合的標準搭配：appreciate your patience（感謝您的耐心體諒）。"
        }
      ]
    },
    {
      "id": "GS-P6-3",
      "title": "第 3 篇：客戶通知（全新快速宅配服務）",
      "docType": "Customer Notice",
      "meta": "From: SwiftBox Retail｜Subject: New Express Delivery Option｜support@example.com",
      "paragraphs": [
        "We are pleased to announce a new express delivery service for customers {{1}} live within 50 kilometers of our regional warehouse.",
        "Orders placed before 2:00 P.M. will be delivered the same evening. This option is much {{2}} than our standard three-day shipping, yet it costs only $5 extra.",
        "To select express delivery, simply choose the option at checkout and enter {{3}} postal code to confirm eligibility. {{4}}"
      ],
      "questions": [
        {
          "id": "GS-P6-3-1",
          "num": 1,
          "qType": "文法題",
          "topicLabel": "關係代名詞",
          "cueKeywords": ["customers", "live"],
          "options": ["who", "which", "whose", "whom"],
          "answer": 0,
          "optionZh": ["who (人／主格)", "which (物)", "whose (所有格)", "whom (人／受格)"],
          "explanation": "先行詞 customers 為人，後方直接接動詞 live（缺主詞）→ 選 who。"
        },
        {
          "id": "GS-P6-3-2",
          "num": 2,
          "qType": "文法題",
          "topicLabel": "比較級",
          "cueKeywords": ["much", "than"],
          "options": ["fast", "faster", "fastest", "more fast"],
          "answer": 1,
          "optionZh": ["fast (原級)", "faster (比較級)", "fastest (最高級)", "more fast (錯誤寫法)"],
          "explanation": "出現關鍵字 much + [___] + than → 選比較級 faster。"
        },
        {
          "id": "GS-P6-3-3",
          "num": 3,
          "qType": "文法題",
          "topicLabel": "代名詞格位",
          "cueKeywords": ["postal code"],
      "options": ["you", "your", "yours", "yourself"],
          "answer": 1,
          "optionZh": ["you (主/受格)", "your (所有格)", "yours (所有格代名詞)", "yourself (反身代名詞)"],
          "explanation": "右邊緊接名詞片語 postal code（郵遞區號）→ 必選所有格 your。"
        },
        {
          "id": "GS-P6-3-4",
          "num": 4,
          "qType": "句子插入",
          "topicLabel": "服務說明收尾",
          "cueKeywords": ["confirm eligibility", "express delivery"],
          "options": [
            "Once your order ships, you will receive a tracking link by email.",
            "Our store hours are slightly shorter during the winter holiday.",
            "Please bring a printed resume to the job fair on Tuesday.",
            "The conference room projector will be repaired next week."
          ],
          "answer": 0,
          "optionZh": [
            "訂單出貨後，您將會收到一封附有追蹤連結的電子郵件。",
            "冬季假期期間本店營業時間略微縮短。",
            "請於週二攜帶紙本履歷前往徵才博覽會。",
            "會議室投影機將於下週送修。"
          ],
          "explanation": "緊接結帳選取快速配送之後，說明「出貨後會收到追蹤連結」，語意最連貫。"
        }
      ]
    }
  ]
};

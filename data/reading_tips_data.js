// 新制多益閱讀（Part 5、Part 6、Part 7）高報酬實戰解題速查資料
// 專為目標 550–600+、避免逐字硬翻題幹之考生設計（完全離線可用）
window.READING_TIPS_DATA = {
  meta: {
    title: "🧭 閱讀解題速查（Part 5–7）",
    subtitle: "目標 550–600+ 高報酬實戰口訣：不逐字硬翻、抓準線索秒殺、穩控 75 分鐘配速",
    totalMinutes: 75,
    totalQuestions: 100
  },

  pacingPlan: {
    headline: "550–600+ 黃金原則：不強求寫完 100 題，穩拿前 70 題基本盤、最後 2 分鐘全卡塗滿！",
    segments: [
      {
        part: "Part 5",
        name: "句子填空（30 題）",
        minutes: "12–13 分鐘",
        pct: 17,
        perQ: "每題 20–25 秒",
        color: "indigo",
        checkpoint: "開考第 13 分鐘收尾",
        action: "詞性題 5 秒秒殺、文法題 15 秒；想超過 30 秒直接刪去後猜一個跳下一題。"
      },
      {
        part: "Part 6",
        name: "段落填空（16 題 / 4 篇）",
        minutes: "8–10 分鐘",
        pct: 13,
        perQ: "每篇約 2 分鐘",
        color: "violet",
        checkpoint: "開考第 22 分鐘收尾",
        action: "單句空格照 Part 5 秒解；句子插入題放每篇最後，只看前後句與代名詞。"
      },
      {
        part: "Part 7 單篇",
        name: "單篇閱讀（29 題 / 10 篇）",
        minutes: "25–28 分鐘",
        pct: 36,
        perQ: "每題約 50 秒",
        color: "emerald",
        checkpoint: "開考第 50 分鐘收尾",
        action: "得分大補丸！先讀題幹抓大寫／數字／日期定位，務必穩穩拿下前 7–8 篇。"
      },
      {
        part: "Part 7 多篇",
        name: "雙篇＋三篇（25 題 / 5 組）",
        minutes: "23–25 分鐘",
        pct: 31,
        perQ: "挑具體線索先拿分",
        color: "amber",
        checkpoint: "第 73 分鐘啟動止損",
        action: "先做第 1–2 題（通常在第一篇）與數字對照題；極難推論題果斷跳過。"
      },
      {
        part: "收尾劃卡",
        name: "最後止損線（不倒扣）",
        minutes: "最後 2 分鐘",
        pct: 3,
        perQ: "全數填滿不留白",
        color: "rose",
        checkpoint: "第 73–75 分鐘",
        action: "多益答錯不倒扣！剩 2 分鐘立刻停筆，未寫題號統一填同一選項（如全猜 B 或 C）。"
      }
    ],
    stopLossRules: [
      "Part 5 單題超過 30 秒沒頭緒 → 立刻用詞性刪去法二選一，絕不戀戰。",
      "Part 6 句子插入題讀兩遍仍卡住 → 鎖定代名詞一致者直接選，保護後面的 Part 7。",
      "Part 7 遇到 NOT/EXCEPT 排除題或複雜三篇推論超過 60 秒 → 先猜一格往前衝。",
      "考場時鐘剩下最後 2 分鐘 → 強制停讀文章，檢查答案卡是否全部塗滿。"
    ]
  },

  tips: [
    // ==================== PART 5 (5 技巧) ====================
    {
      id: "p5-01",
      part: "part5",
      partLabel: "Part 5 句子填空",
      badge: "看題第一動作",
      title: "空格前後掃描法（先看選項，不從頭翻譯）",
      mnemonic: "先看選項分題型，鎖定左右兩鄰居，絕不從頭硬翻譯。",
      steps: [
        "眼睛先掃 A–D：四個字長得像＝詞性題（不翻譯）；完全不同＝單字／文法題。",
        "詞性題只盯空格左邊 1–2 字（冠詞、所有格、介系詞、助動詞）與右邊 1 字（名詞、介系詞、句點）。",
        "右邊撞到介系詞（of / for / in / to）或句點時，前面名詞片語就到此結束。"
      ],
      demo: {
        prompt: "Thank you for your _____ to the annual charity drive.",
        options: ["contribute", "contribution", "contributory", "contributed"],
        answer: 1,
        clueTag: "秒殺線索：所有格 your + [名詞] + 介系詞 to",
        explanation: "左鄰居是所有格 your，右鄰居撞到介系詞 to（牆壁），中間必填名詞；看到 -tion 直接秒選 (B)。",
        speakText: "Thank you for your contribution to the annual charity drive."
      }
    },
    {
      id: "p5-02",
      part: "part5",
      partLabel: "Part 5 句子填空",
      badge: "5 秒秒殺",
      title: "詞性字尾秒殺公式",
      mnemonic: "冠副形名黃金序，撞介系詞補名詞，句滿多格選副詞。",
      steps: [
        "名詞片語固定順序：a/the/所有格 → 副詞(-ly) → 形容詞 → 名詞。",
        "高頻必認純字尾：名詞(-tion/-ment/-ity/-ance)、形容詞(-ive/-ous/-able/-al)、動詞(-ify/-ize)、副詞(-ly)。",
        "把空格用手遮住，若剩下句子主詞＋動詞＋受詞已完整，空格 100% 選副詞 (-ly)。"
      ],
      demo: {
        prompt: "Online orders have _____ increased since the app update.",
        options: ["signify", "significance", "significant", "significantly"],
        answer: 3,
        clueTag: "秒殺線索：助動詞 have + [副詞] + 過去分詞 increased",
        explanation: "夾在動詞組 have 與 increased 中間，用來修飾動作幅度，直接鎖定副詞字尾 -ly 選 (D)。",
        speakText: "Online orders have significantly increased since the app update."
      }
    },
    {
      id: "p5-03",
      part: "part5",
      partLabel: "Part 5 句子填空",
      badge: "高頻必考",
      title: "動詞時態與主動／被動判斷",
      mnemonic: "時間地標定時態，後面無受詞九成選被動。",
      steps: [
        "抓時間地標：since/over the past → 現在完成式；by + 未來時間 → 未來完成式；時間／條件子句（if/when）用現在式代未來。",
        "判斷主被動先看「空格後面」：有直接名詞受詞選主動；直接撞上介系詞（by/in/at/to）或句點，九成選被動（be + p.p.）。",
        "確認句子是否已有真動詞：一句無連接詞只能有一個帶時態動詞。"
      ],
      demo: {
        prompt: "All expense reports must be _____ by Friday afternoon.",
        options: ["submit", "submitting", "submitted", "submission"],
        answer: 2,
        clueTag: "秒殺線索：must be + [p.p.] + 介系詞 by",
        explanation: "空格後沒有受詞且直接接 by，加上前方已有 must be，直接鎖定被動過去分詞 (C) submitted。",
        speakText: "All expense reports must be submitted by Friday afternoon."
      }
    },
    {
      id: "p5-04",
      part: "part5",
      partLabel: "Part 5 句子填空",
      badge: "每回必出 2–3 題",
      title: "介系詞 vs. 連接詞一秒區分",
      mnemonic: "後接主詞加動詞選連接詞，只接名詞或 V-ing 選介系詞。",
      steps: [
        "先往空格後面掃有沒有「動詞」：有 S + V 完整子句 → 選連接詞（Although / Because / While / Unless）。",
        "後面只有名詞片語或 V-ing、找不到動詞 → 選介系詞（Despite / Because of / Due to / During / Prior to）。",
        "這類題目先砍掉詞性不合的 2 個選項，再憑語意順逆（雖然 vs. 因為）二選一最快。"
      ],
      demo: {
        prompt: "_____ the heavy rain, the outdoor market remained open all day.",
        options: ["Although", "Despite", "Because", "Unless"],
        answer: 1,
        clueTag: "秒殺線索：逗號前只有名詞 the heavy rain（無動詞）",
        explanation: "逗號前只有名詞片語、沒有動詞，直接刪掉三個連接詞 (A)(C)(D)，秒選介系詞 (B) Despite。",
        speakText: "Despite the heavy rain, the outdoor market remained open all day."
      }
    },
    {
      id: "p5-05",
      part: "part5",
      partLabel: "Part 5 句子填空",
      badge: "配速關鍵",
      title: "Part 5 時間控制與 30 秒止損法",
      mnemonic: "詞性 5 秒文法 15 秒，超過 30 秒果斷猜跳下一題。",
      steps: [
        "整區 30 題務必壓在 12–13 分鐘內完成，把省下的時間送給題數最多的 Part 7。",
        "遇到 4 個都不認得的冷門單字題，不要反覆重讀題幹，先用字首正負極（dis-/un- 負面、re- 再）或常見搭配猜一個。",
        "每寫完 10 題瞄一眼手錶：第 110 題（4 分鐘）、第 120 題（8 分鐘）、第 130 題（12 分鐘）。"
      ],
      demo: {
        prompt: "Customers who return damaged items will receive a full _____.",
        options: ["refund", "agenda", "itinerary", "committee"],
        answer: 0,
        clueTag: "秒殺線索：return damaged items（退瑕疵品）+ full ____",
        explanation: "單字題不用讀完所有修飾語，抓關鍵動作 return damaged items 與固定搭配 full refund，10 秒內選 (A)。",
        speakText: "Customers who return damaged items will receive a full refund."
      }
    },

    // ==================== PART 6 (3 技巧) ====================
    {
      id: "p6-01",
      part: "part6",
      partLabel: "Part 6 段落填空",
      badge: "先看結構",
      title: "先看標題與段落結構再填空",
      mnemonic: "2 秒掃標題抓主題與時態，單句空格照 Part 5 秒殺。",
      steps: [
        "先花 2 秒看文體與標題（Email Subject / Notice / Memo），瞬間掌握這是通知、廣告還是致歉信。",
        "Part 6 有 75% 題目（詞性、介系詞、基礎單字）只需看該句左右鄰居即可秒解，不必逐字讀全文。",
        "若遇到動詞時態題，才往「前一句或後一句」掃動詞確認時間軸（過去事件 vs. 未來活動）。"
      ],
      demo: {
        context: "Subject: Office Relocation Update\nLast month, our company signed a lease for a larger space downtown. The moving crew _____ all desks next Saturday.",
        prompt: "選出最適合填入空格的動詞：",
        options: ["transported", "will transport", "has transported", "transporting"],
        answer: 1,
        clueTag: "秒殺線索：標題 Update + 句尾時間地標 next Saturday",
        explanation: "前句雖是過去式（Last month），但本句結尾明確標示 next Saturday（未來），直接選未來式 (B) will transport。",
        speakText: "The moving crew will transport all desks next Saturday."
      }
    },
    {
      id: "p6-02",
      part: "part6",
      partLabel: "Part 6 段落填空",
      badge: "邏輯轉折",
      title: "轉折詞與副詞邏輯銜接",
      mnemonic: "句首逗號看上下兩句：反轉 However、結果 Therefore、加碼 Moreover。",
      steps: [
        "空格在句首且後方有逗號（_____, S + V），95% 考連接副詞，只看「前一句」與「本句」的邏輯關係。",
        "三大高頻方向：語氣相反（However / Nevertheless）、前因後果（Therefore / Consequently）、同向補充（Moreover / In addition）。",
        "注意別誤選純連接詞（如 Although / Because），它們後面通常不直接打逗號。"
      ],
      demo: {
        context: "The lobby renovation will begin on Monday morning. _____, the main entrance will be closed until Friday.",
        prompt: "選出最適合填入句首空格的轉折詞：",
        options: ["However", "Therefore", "For example", "Otherwise"],
        answer: 1,
        clueTag: "秒殺線索：前因（大廳整修）→ 後果（大門暫閉）",
        explanation: "前句「開始整修」是原因，本句「主入口關閉」是直接結果，前後為順接因果關係，秒選 (B) Therefore。",
        speakText: "The lobby renovation will begin on Monday morning. Therefore, the main entrance will be closed until Friday."
      }
    },
    {
      id: "p6-03",
      part: "part6",
      partLabel: "Part 6 段落填空",
      badge: "每篇必考 1 題",
      title: "句子插入題：抓代名詞與前後文銜接",
      mnemonic: "插入題留最後，緊抓代名詞鎖鏈（This/They/Such）配前後句。",
      steps: [
        "每篇先做完其他 3 個單字／文法空格，對段落大意有底後，再回頭解句子插入題最快。",
        "優先盯四個選項裡的「代名詞／指示詞」（This, These, It, They, Such + N.），往空格前一句找對應的單複數名詞。",
        "再核對空格「後一句」開頭是否能順暢承接（常見劇本：提出問題 → 插入解法 → 說明好處）。"
      ],
      demo: {
        context: "All employees must update their access badges by May 10. [ _____ ] Please bring a photo ID to the security desk to pick yours up.",
        prompt: "選出最適合填入 [ _____ ] 的句子：",
        options: [
          "The cafeteria menu has recently changed.",
          "These new badges will also work for the parking garage.",
          "She submitted the travel form last week.",
          "Our sales grew rapidly in the first quarter."
        ],
        answer: 1,
        clueTag: "秒殺線索：前句複數 access badges ↔ 選項 These new badges",
        explanation: "前句提到複數名詞 access badges，(B) 開頭用 These new badges 精準承接，且順接後句領取識別證的說明。",
        speakText: "These new badges will also work for the parking garage."
      }
    },

    // ==================== PART 7 (5 技巧) ====================
    {
      id: "p7-01",
      part: "part7",
      partLabel: "Part 7 閱讀測驗",
      badge: "省時核心",
      title: "先讀題幹抓定位關鍵字，再掃文章",
      mnemonic: "先看題目圈大寫、數字、日期、星號，再像雷達回文掃描。",
      steps: [
        "絕對不要先把整篇文章從頭逐字翻完！先讀第 1、2 題題幹，圈出最顯眼的「定位詞」。",
        "四大黃金定位詞：大寫專有名詞（人名／公司／地名）、數字金額（$50 / 20%）、日期時間（May 12）、文章底部的星號 * 備註。",
        "眼睛像雷達掃到定位詞後，只細讀該句的「前一句＋本句＋後一句」即可作答。"
      ],
      demo: {
        context: "Summer Workshop Registration\nFee: $120 per person (includes lunch).\n*Register before June 1 to receive a 25% early-bird discount.",
        prompt: "Question: How can attendees get a discount on the registration fee?",
        options: [
          "By bringing their own lunch",
          "By signing up prior to June 1",
          "By attending with a coworker",
          "By paying in cash at the door"
        ],
        answer: 1,
        clueTag: "秒殺線索：題幹 discount → 直接掃到星號 * 備註與日期 June 1",
        explanation: "直接用關鍵字 discount 掃描星號行，對應 before June 1（改寫為 prior to June 1），秒選 (B)。",
        speakText: "Register before June 1 to receive a twenty-five percent early-bird discount."
      }
    },
    {
      id: "p7-02",
      part: "part7",
      partLabel: "Part 7 閱讀測驗",
      badge: "破題關鍵",
      title: "常見同義詞替換（Paraphrasing）識破術",
      mnemonic: "選項跟原文一字不差常是陷阱，正解幾乎都換句話說。",
      steps: [
        "多益 Part 7 最愛把原文單字換成同義片語（如 free of charge ↔ complimentary、postpone ↔ reschedule）。",
        "看到選項「直接抄原文原字」先提高警覺，常會偷換主詞、時間或否定詞來釣魚。",
        "考單字最接近意思題（closest in meaning）時，務必把選項代回原句讀，嚴防熟詞僻義（如 address = 處理、minutes = 會議紀錄）。"
      ],
      demo: {
        context: "Notice: Due to weather conditions, the outdoor concert originally set for Saturday has been postponed until next weekend.",
        prompt: "Question: What is stated about the concert?",
        options: [
          "It has been canceled permanently.",
          "It will be held indoors on Saturday.",
          "It has been rescheduled for a later date.",
          "It requires a higher ticket price."
        ],
        answer: 2,
        clueTag: "秒殺線索：postponed until next weekend ↔ rescheduled for a later date",
        explanation: "原文 postponed（延期）對應選項同義改寫 rescheduled for a later date，直接秒選 (C)，避開抄原文 Saturday 的陷阱 (B)。",
        speakText: "The outdoor concert has been rescheduled for a later date."
      }
    },
    {
      id: "p7-03",
      part: "part7",
      partLabel: "Part 7 閱讀測驗",
      badge: "雙篇／三篇",
      title: "單篇／雙篇／三篇的交叉比對法",
      mnemonic: "題序順著文章走，先看標題分劇本，後兩題必跨篇合體找答案。",
      steps: [
        "先花 5 秒看每篇標題與寄收件人，釐清劇本（常見組合：價目表／公告 → 客戶下單或詢問信 → 客服回覆／收據）。",
        "題序原則：前 1–2 題通常只在第 1 篇找答案；最後 2 題常是「跨篇聯動題」，需把 A 篇條件帶回 B 篇表格對照。",
        "特別盯緊「跨篇變更」：例如第 1 篇寫原價或原日期，第 2 篇客戶要求更換方案或改期。"
      ],
      demo: {
        context: "[Doc 1 Price List] Standard Plan: $40 | Express Plan: $65 (Same-day delivery)\n[Doc 2 Email] Hi, I need my parcel delivered today, so please switch me to the faster option.",
        prompt: "Question: How much will the customer most likely pay?",
        options: ["$40", "$65", "$105", "$25"],
        answer: 1,
        clueTag: "秒殺線索：Doc 2「delivered today」↔ Doc 1「Same-day delivery: $65」",
        explanation: "跨篇合體：Doc 2 客戶要求今天送達（today），回對 Doc 1 的 Same-day delivery 方案即為 $65，秒選 (B)。",
        speakText: "I need my parcel delivered today, so please switch me to the faster option."
      }
    },
    {
      id: "p7-04",
      part: "part7",
      partLabel: "Part 7 閱讀測驗",
      badge: "定位順序",
      title: "主旨題、細節題與 NOT 題作答順序",
      mnemonic: "主旨看首段前兩句，要求動作看末段，NOT 題回文打叉刪三個。",
      steps: [
        "主旨目的題（What is the purpose...?）：95% 答案在信件 Subject 與第一段前兩句（I am writing to... / This notice is to...）。",
        "行動要求題（What is X asked to do?）：90% 答案在最後一段（Please... / Be sure to... / Visit our website...）。",
        "NOT / EXCEPT 題：先把四個選項抓關鍵字，回文章條列處「連連看」打叉刪掉 3 個有出現的，剩下的就是正解。"
      ],
      demo: {
        context: "Dear Residents, Water service will be shut off Tuesday from 9 A.M. to noon for pipe repairs. Please store enough water beforehand and turn off all faucets.",
        prompt: "Question: What are residents asked to do before Tuesday morning?",
        options: [
          "Contact the repair crew",
          "Move their cars from the lot",
          "Keep a supply of water ready",
          "Pay the monthly utility bill"
        ],
        answer: 2,
        clueTag: "秒殺線索：問 asked to do → 直攻末句 Please store enough water",
        explanation: "問要求做什麼直接跳讀末句 Please store enough water beforehand，對應同義改寫 (C) Keep a supply of water ready。",
        speakText: "Please store enough water beforehand and turn off all faucets."
      }
    },
    {
      id: "p7-05",
      part: "part7",
      partLabel: "Part 7 閱讀測驗",
      badge: "550–600 戰術",
      title: "閱讀 75 分鐘總配速與猜題止損線",
      mnemonic: "P5+P6 壓 22 分內，穩拿單篇前段，最後 2 分鐘全卡塗滿不留白。",
      steps: [
        "目標 550–600 分的核心是「精準拿分」而非硬寫完 100 題：把 P5（12分）＋ P6（10分）＋ P7 單篇前 7 篇穩穩做對，分數就站穩門檻。",
        "進到雙篇／三篇若時間只剩 15 分鐘，優先挑「問金額、日期、單一人名」的具體細節題做，長篇推論題先跳。",
        "倒數 2 分鐘一律啟動止損：把還沒寫到的題號全部塗滿同一選項，絕不留白（不倒扣）。"
      ],
      demo: {
        prompt: "【考場情境決策】距離考試結束只剩 2 分鐘，答案卡還有最後 8 題三篇閱讀沒看，此時最正確的動作是？",
        options: [
          "從頭仔細讀完第一篇三篇閱讀，盡量寫完 2 題",
          "立刻停止讀文章，將剩下 8 題全部塗滿同一選項（如全猜 B）",
          "空白不寫以免猜錯被倒扣分數",
          "回頭檢查 Part 5 剛剛不確定的 3 題"
        ],
        answer: 1,
        clueTag: "秒殺線索：多益不倒扣 + 最後 2 分鐘止損線",
        explanation: "多益測驗不倒扣，剩 2 分鐘細讀三篇閱讀極易一題都寫不完又漏劃卡；立刻全數塗滿同一選項期望值最高，秒選 (B)。",
        speakText: "Never leave any answer blank on the reading test."
      }
    }
  ],

  paraphrases: [
    { original: "free of charge / at no cost", rewrite: "complimentary", zh: "免費的" },
    { original: "postpone / put off", rewrite: "delay / reschedule", zh: "延期／改期" },
    { original: "notify / let someone know", rewrite: "inform / alert", zh: "通知／告知" },
    { original: "mandatory / compulsory", rewrite: "required / obligatory", zh: "強制性的／必須的" },
    { original: "prior to", rewrite: "before / in advance of", zh: "在……之前" },
    { original: "annually", rewrite: "once a year / every year", zh: "每年一次" },
    { original: "biannually", rewrite: "twice a year / every six months", zh: "半年一次" },
    { original: "be located in", rewrite: "be situated in / be based in", zh: "位於……" },
    { original: "reduce costs", rewrite: "lower expenses / cut spending", zh: "降低成本" },
    { original: "reimbursement", rewrite: "refund for expenses / pay back", zh: "報銷／退款補償" },
    { original: "address an issue", rewrite: "deal with / handle a problem", zh: "處理問題（熟詞僻義）" },
    { original: "meeting minutes", rewrite: "written records / notes", zh: "會議紀錄（熟詞僻義）" },
    { original: "downsize", rewrite: "reduce staff / lay off workers", zh: "縮編裁員" },
    { original: "renovations", rewrite: "remodeling / upgrades / repairs", zh: "翻修／整修" },
    { original: "beverage / refreshments", rewrite: "drinks and light snacks", zh: "飲料／茶點" },
    { original: "be eligible for", rewrite: "qualify for / be entitled to", zh: "符合……資格" },
    { original: "out of stock", rewrite: "sold out / temporarily unavailable", zh: "缺貨／售完" },
    { original: "submit an application", rewrite: "apply for a position / turn in a form", zh: "提交申請" }
  ]
};

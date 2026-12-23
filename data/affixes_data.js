// 多益 550 ＋ 多益普及 84「完整字首與字尾」翻卡與心智圖資料檔
window.AFFIXES_DATA = {
  cards: [
    // ==================== 區 B：10 大重複／雙面字尾 + 補充（13 張） ====================
    {
      id: "af-01",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-al",
      promptHint: "要看前面詞性決定！",
      summary: "動詞 + -al = 純名詞｜名詞 + -al = 形容詞",
      ruleTip: "遮掉 -al：前面是動詞（approve）→ 名詞；前面是名詞（nation）→ 形容詞",
      examples: ["approval", "proposal", "arrival", "renewal", "national", "financial", "annual"],
      exampleNote: "名詞：approval, proposal, arrival, renewal｜形容詞：national, financial, annual"
    },
    {
      id: "af-02",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-ly",
      promptHint: "要看前面詞性決定！",
      summary: "形容詞 + -ly = 副詞｜名詞/時間 + -ly = 形容詞",
      ruleTip: "遮掉 -ly：前面是名詞或時間（cost, friend, month）→ 形容詞！",
      examples: ["quickly", "recently", "approximately", "costly", "timely", "friendly", "monthly"],
      exampleNote: "副詞：quickly, recently, approximately｜形容詞：costly, timely, friendly, monthly"
    },
    {
      id: "af-03",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-ly（5 大變義魔王）",
      frontAffix: "-ly (5 Traps)",
      promptHint: "加了 -ly 意思完全變了！",
      summary: "hard≠hardly｜late≠lately｜near≠nearly｜high≠highly｜close≠closely",
      ruleTip: "fast / well / straight 永遠不加 -ly！看到選項出現 hardly（幾乎不）要特別小心否定句意",
      examples: ["hard", "hardly", "late", "lately", "near", "nearly", "highly", "closely"],
      exampleNote: "hard(努力)≠hardly(幾乎不)｜late(遲)≠lately(最近)｜near(近)≠nearly(幾乎)｜high(高)≠highly(非常)｜close(近)≠closely(仔細地)"
    },
    {
      id: "af-04",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-en",
      promptHint: "要看前面詞性決定！",
      summary: "形容詞/程度 + -en = 動詞｜材質名詞 + -en = 形容詞",
      ruleTip: "表「變長/變短/變強」是動詞；表「木製/金色」是形容詞；名詞防呆：citizen, kitchen",
      examples: ["shorten", "widen", "strengthen", "lengthen", "wooden", "golden"],
      exampleNote: "動詞：shorten, widen, strengthen, lengthen｜形容詞：wooden, golden"
    },
    {
      id: "af-05",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-y",
      promptHint: "要看前面詞性決定！",
      summary: "名詞 + -y = 形容詞｜動詞 + -y/-ry/-ery = 名詞",
      ruleTip: "名詞變出來（risk→risky）是形容詞；動詞變出來（deliver→delivery）是名詞",
      examples: ["risky", "lengthy", "faulty", "healthy", "delivery", "inquiry", "recovery"],
      exampleNote: "形容詞：risky, lengthy, faulty, healthy｜名詞：delivery, inquiry, recovery"
    },
    {
      id: "af-06",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-ant / -ent",
      promptHint: "形容詞 vs. 指「人」名詞",
      summary: "85% 形容詞｜指「人」可數名詞",
      ruleTip: "看空格前有無 a / an / every / the 且為動作主角 → 選「人」名詞；在名詞前或 be 後 → 形容詞",
      examples: ["important", "significant", "efficient", "competent", "applicant", "consultant", "client"],
      exampleNote: "形容詞：important, significant, efficient｜人名詞：applicant, consultant, client"
    },
    {
      id: "af-07",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-ive",
      promptHint: "90% 形容詞＋6 大必背名詞",
      summary: "原則當形容詞｜必背 6 大名詞特例",
      ruleTip: "原則當形容詞，只把這 6 個高頻名詞背起來：objective, incentive, alternative, executive, representative, initiative",
      examples: ["effective", "competitive", "productive", "objective", "incentive", "alternative", "executive"],
      exampleNote: "形容詞：effective, competitive, productive｜6 名詞：objective, incentive, alternative, executive, representative, initiative"
    },
    {
      id: "af-08",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-ary / -ory",
      promptHint: "80% 形容詞＋6 大必背名詞",
      summary: "原則當形容詞｜必背 6 大名詞特例",
      ruleTip: "原則當形容詞，多益考名詞幾乎不出這幾個：directory, itinerary, subsidiary, inventory, anniversary, summary",
      examples: ["necessary", "temporary", "mandatory", "complimentary", "directory", "itinerary", "subsidiary"],
      exampleNote: "形容詞：necessary, temporary, mandatory｜名詞：directory, itinerary, subsidiary, inventory, anniversary, summary"
    },
    {
      id: "af-09",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-ate",
      promptHint: "動詞 vs. 5 形容詞 vs. 名詞",
      summary: "85% 動詞 (/eɪt/)｜5 大形容詞 (/ɪt/)｜常見名詞",
      ruleTip: "助動詞（will / must / to）後優先選 -ate 動詞；5 大形容詞：accurate, appropriate, approximate, adequate, immediate",
      examples: ["create", "evaluate", "negotiate", "accurate", "appropriate", "candidate", "certificate"],
      exampleNote: "動詞：create, evaluate, negotiate｜形容詞：accurate, appropriate｜名詞：candidate, certificate"
    },
    {
      id: "af-10",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-er / -or",
      promptHint: "人/機器名詞 vs. 比較級 vs. 原生動詞",
      summary: "動詞 + -er/-or = 人或機器名詞｜短形容詞 + -er = 比較級",
      ruleTip: "動詞加 -er/-or 是人或機器；形容詞加 -er 配 than 是比較級；本身拼字動詞防呆：offer, order, cover, deliver",
      examples: ["manager", "supervisor", "competitor", "printer", "faster", "cheaper", "offer", "deliver"],
      exampleNote: "名詞：manager, competitor, printer｜比較級：faster, cheaper｜動詞防呆：offer, order, cover, deliver"
    },
    {
      id: "af-11",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-ing / -ed",
      promptHint: "分詞形容詞 vs. 動名詞 V-ing",
      summary: "事物令人用 -ing｜人感到或已完成用 -ed｜介系詞後有受詞選 V-ing",
      ruleTip: "空格後還有名詞受詞（如 approving the budget）只能選 V-ing；固定名詞：meeting, building, training, marketing",
      examples: ["exciting", "ongoing", "convincing", "qualified", "experienced", "detailed", "meeting"],
      exampleNote: "-ing 形容詞：exciting, ongoing｜-ed 形容詞：qualified, experienced｜固定名詞：meeting, training"
    },
    {
      id: "af-12",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-ic",
      promptHint: "95% 形容詞＋5 大名詞特例",
      summary: "95% 形容詞｜5 大必背名詞特例",
      ruleTip: "原則當形容詞；5 個名詞特例：critic（評論家）、tactic（策略）、topic（主題）、traffic（交通）、clinic（診所）",
      examples: ["specific", "economic", "technical", "basic", "critic", "tactic", "topic", "clinic"],
      exampleNote: "形容詞：specific, economic, technical, basic｜名詞：critic, tactic, topic, traffic, clinic"
    },
    {
      id: "af-13",
      category: "overlap",
      badge: "⚠️ 重複字尾",
      badgeColor: "rose",
      affix: "-ish",
      promptHint: "動詞 vs. 形容詞",
      summary: "常見動詞（finish 等）｜常見形容詞（stylish 等）",
      ruleTip: "finish, establish, accomplish, publish 是動詞；stylish, English, selfish 是形容詞",
      examples: ["finish", "establish", "accomplish", "publish", "stylish", "English"],
      exampleNote: "動詞：finish, establish, accomplish, publish｜形容詞：stylish, English"
    },

    // ==================== 區 A：100% 單一詞性鐵律字尾（22 張） ====================
    {
      id: "af-14",
      category: "pure",
      badge: "✅ 純字尾・名詞",
      badgeColor: "indigo",
      affix: "-ity",
      promptHint: "100% 純名詞（事物/狀態）",
      summary: "100% 純名詞｜完全無例外",
      ruleTip: "看到 -ity 直接當名詞，放心放進主詞、受詞、冠詞後、介系詞後！",
      examples: ["ability", "priority", "availability", "responsibility", "quality"],
      exampleNote: "高頻例字：ability, priority, availability, responsibility, quality"
    },
    {
      id: "af-15",
      category: "pure",
      badge: "✅ 純字尾・名詞",
      badgeColor: "indigo",
      affix: "-ness",
      promptHint: "100% 純名詞（抽象狀態）",
      summary: "100% 純名詞（形容詞 + -ness）",
      ruleTip: "只接在形容詞後面變成抽象名詞；唯一視覺陷阱：witness（目擊）可當動詞",
      examples: ["happiness", "business", "awareness", "effectiveness", "illness"],
      exampleNote: "高頻例字：happiness, business, awareness, effectiveness, illness"
    },
    {
      id: "af-16",
      category: "pure",
      badge: "✅ 純字尾・名詞",
      badgeColor: "indigo",
      affix: "-tion / -sion / -ation",
      promptHint: "純名詞（事物/動作）",
      summary: "99% 純名詞",
      ruleTip: "多益最高頻名詞字尾；僅極少數動名同形：mention, question, function",
      examples: ["information", "decision", "application", "solution", "promotion", "reservation"],
      exampleNote: "高頻例字：information, decision, application, solution, promotion"
    },
    {
      id: "af-17",
      category: "pure",
      badge: "✅ 純字尾・名詞",
      badgeColor: "indigo",
      affix: "-ment",
      promptHint: "純名詞（事物/結果）",
      summary: "95% 純名詞",
      ruleTip: "少數可兼當動詞：comment（評論）, document（記錄）, implement（執行）",
      examples: ["department", "payment", "agreement", "employment", "equipment", "reimbursement"],
      exampleNote: "高頻例字：department, payment, agreement, employment, reimbursement"
    },
    {
      id: "af-18",
      category: "pure",
      badge: "✅ 純字尾・名詞",
      badgeColor: "indigo",
      affix: "-ance / -ence",
      promptHint: "純名詞（狀態/行為）",
      summary: "95% 純名詞",
      ruleTip: "注意少數動名同形字：balance, advance, experience, influence",
      examples: ["importance", "difference", "performance", "attendance", "reference", "compliance"],
      exampleNote: "高頻例字：importance, performance, attendance, reference, compliance"
    },
    {
      id: "af-19",
      category: "pure",
      badge: "✅ 純字尾・名詞",
      badgeColor: "indigo",
      affix: "-cy / -acy",
      promptHint: "純名詞（狀態/機構）",
      summary: "98% 純名詞",
      ruleTip: "幾乎無例外（僅 fancy 較常當形容詞或動詞）",
      examples: ["policy", "agency", "vacancy", "efficiency", "currency", "emergency"],
      exampleNote: "高頻例字：policy, agency, vacancy, efficiency, currency, emergency"
    },
    {
      id: "af-20",
      category: "pure",
      badge: "✅ 純字尾・名詞",
      badgeColor: "indigo",
      affix: "-ship",
      promptHint: "100% 純名詞（身分/關係）",
      summary: "100% 純名詞",
      ruleTip: "代表身分、關係或技能；唯一動詞陷阱 worship 多益極少考",
      examples: ["friendship", "relationship", "membership", "leadership", "partnership", "scholarship"],
      exampleNote: "高頻例字：friendship, membership, leadership, partnership, scholarship"
    },
    {
      id: "af-21",
      category: "pure",
      badge: "✅ 純字尾・名詞",
      badgeColor: "indigo",
      affix: "-th",
      promptHint: "100% 純名詞（程度/狀態）",
      summary: "100% 純名詞",
      ruleTip: "非字尾拼字防呆：smooth（平滑的）, worth（值得）, both（兩者）, with（與）",
      examples: ["health", "truth", "growth", "strength", "length", "width", "wealth"],
      exampleNote: "高頻例字：health, growth, strength, length, width, wealth"
    },
    {
      id: "af-22",
      category: "pure",
      badge: "✅ 純字尾・名詞",
      badgeColor: "indigo",
      affix: "-age",
      promptHint: "純名詞（事物/總稱）",
      summary: "90% 純名詞",
      ruleTip: "必防 3 個常見動詞特例：manage（管理）, damage（損害）, encourage（鼓勵）",
      examples: ["package", "message", "coverage", "shortage", "storage", "percentage", "luggage"],
      exampleNote: "高頻例字：package, coverage, shortage, storage, percentage, luggage"
    },
    {
      id: "af-23",
      category: "pure",
      badge: "✅ 純字尾・名詞",
      badgeColor: "indigo",
      affix: "-ure / -ture",
      promptHint: "純名詞（事物/程序）",
      summary: "90% 純名詞",
      ruleTip: "必防動詞/形容詞特例：measure（測量）, feature（特色）, ensure（確保）, secure（安全的）",
      examples: ["picture", "future", "signature", "procedure", "departure", "expenditure"],
      exampleNote: "高頻例字：picture, signature, procedure, departure, expenditure"
    },
    {
      id: "af-24",
      category: "pure",
      badge: "✅ 純字尾・人名詞",
      badgeColor: "indigo",
      affix: "-ee",
      promptHint: "名詞（指「人」承受方；可數）",
      summary: "98% 名詞（指人，單數前必有冠詞/所有格）",
      ruleTip: "非指人特例：committee（委員會）、guarantee（保證；可兼動詞）",
      examples: ["employee", "trainee", "attendee", "interviewee", "nominee", "retiree"],
      exampleNote: "高頻例字：employee, trainee, attendee, interviewee, nominee, retiree"
    },
    {
      id: "af-25",
      category: "pure",
      badge: "✅ 純字尾・人名詞",
      badgeColor: "indigo",
      affix: "-ist",
      promptHint: "100% 名詞（指「人」專家；可數）",
      summary: "100% 純名詞（專家/從業人員）",
      ruleTip: "完全無例外！全指專業人員，單數前必有 a / an / the / 所有格",
      examples: ["artist", "dentist", "specialist", "receptionist", "journalist", "tourist"],
      exampleNote: "高頻例字：specialist, receptionist, journalist, tourist"
    },
    {
      id: "af-26",
      category: "pure",
      badge: "✅ 純字尾・人名詞",
      badgeColor: "indigo",
      affix: "-ian",
      promptHint: "名詞（指「人」專業者；可數）",
      summary: "名詞（專業者）｜國籍字亦可當形容詞",
      ruleTip: "職業類全為可數名詞（technician）；國籍類（Canadian）可當名詞或形容詞",
      examples: ["musician", "librarian", "technician", "electrician", "politician", "physician"],
      exampleNote: "高頻例字：musician, librarian, technician, electrician, physician"
    },
    {
      id: "af-27",
      category: "pure",
      badge: "✅ 純字尾・形容詞",
      badgeColor: "emerald",
      affix: "-ous / -ious",
      promptHint: "100% 純形容詞",
      summary: "100% 純形容詞｜完全無例外",
      ruleTip: "看到 -ous / -ious 結尾 100% 直接秒選形容詞！",
      examples: ["famous", "dangerous", "various", "serious", "obvious", "cautious", "unanimous"],
      exampleNote: "高頻例字：famous, various, serious, obvious, cautious, unanimous"
    },
    {
      id: "af-28",
      category: "pure",
      badge: "✅ 純字尾・形容詞",
      badgeColor: "emerald",
      affix: "-able / -ible",
      promptHint: "99% 純形容詞（能夠被…的）",
      summary: "99% 純形容詞",
      ruleTip: "唯一常考名詞特例：valuables（加上 s 表「貴重物品」）",
      examples: ["comfortable", "possible", "available", "reliable", "affordable", "accessible"],
      exampleNote: "高頻例字：available, reliable, affordable, accessible"
    },
    {
      id: "af-29",
      category: "pure",
      badge: "✅ 純字尾・形容詞",
      badgeColor: "emerald",
      affix: "-ful",
      promptHint: "100% 純形容詞（充滿…的）",
      summary: "100% 純形容詞",
      ruleTip: "容器名詞 handful / spoonful 多益極少考，考場直接當形容詞",
      examples: ["helpful", "careful", "successful", "useful", "wonderful", "powerful"],
      exampleNote: "高頻例字：helpful, careful, successful, useful, powerful"
    },
    {
      id: "af-30",
      category: "pure",
      badge: "✅ 純字尾・形容詞",
      badgeColor: "emerald",
      affix: "-less",
      promptHint: "100% 純形容詞（沒有…的）",
      summary: "100% 純形容詞",
      ruleTip: "連接詞/副詞防呆：unless（除非）, regardless（不管）, nevertheless（然而）",
      examples: ["careless", "wireless", "endless", "useless", "priceless", "flawless"],
      exampleNote: "高頻例字：careless, wireless, endless, priceless, flawless"
    },
    {
      id: "af-31",
      category: "pure",
      badge: "✅ 純字尾・形容詞",
      badgeColor: "emerald",
      affix: "-ical",
      promptHint: "100% 純形容詞",
      summary: "100% 純形容詞",
      ruleTip: "比單純 -ic 更穩，幾乎無名詞特例（periodical 期刊為極少數例外）",
      examples: ["practical", "medical", "technical", "economical", "historical", "typical"],
      exampleNote: "高頻例字：practical, technical, economical, historical, typical"
    },
    {
      id: "af-32",
      category: "pure",
      badge: "✅ 純字尾・動詞",
      badgeColor: "violet",
      affix: "-ify",
      promptHint: "100% 純動詞（使變成…）",
      summary: "100% 純動詞｜完全無例外",
      ruleTip: "看到 -ify 結尾 100% 直接當動詞，放進 will / must / to 後面！",
      examples: ["simplify", "satisfy", "notify", "qualify", "clarify", "certify", "modify", "identify"],
      exampleNote: "高頻例字：notify, qualify, clarify, certify, modify, identify"
    },
    {
      id: "af-33",
      category: "pure",
      badge: "✅ 純字尾・動詞",
      badgeColor: "violet",
      affix: "-ize / -ise",
      promptHint: "95% 純動詞（使…化）",
      summary: "美式 -ize 幾乎無例外｜英式 -ise 必防 5 名詞",
      ruleTip: "必防 5 大 -ise 名詞：enterprise（企業）, merchandise（商品）, franchise（加盟權）, expertise（專長）, compromise（妥協）",
      examples: ["organize", "realize", "authorize", "summarize", "finalize", "specialize", "advise"],
      exampleNote: "動詞：organize, authorize, summarize, finalize｜5 名詞陷阱：enterprise, merchandise, franchise, expertise, compromise"
    },
    {
      id: "af-34",
      category: "pure",
      badge: "✅ 純字尾・副詞",
      badgeColor: "amber",
      affix: "-wise",
      promptHint: "100% 純副詞",
      summary: "100% 純副詞｜完全無例外",
      ruleTip: "看到 -wise 直接當副詞（就…而言／方向）",
      examples: ["otherwise", "clockwise", "likewise", "stepwise"],
      exampleNote: "高頻例字：otherwise, clockwise, likewise"
    },
    {
      id: "af-35",
      category: "pure",
      badge: "✅ 純字尾・副詞",
      badgeColor: "amber",
      affix: "-ward(s)",
      promptHint: "95% 方向副詞",
      summary: "方向副詞（朝…方向地）",
      ruleTip: "放在名詞前時可兼當形容詞（如 downward trend 下跌趨勢）",
      examples: ["forward", "backward", "upward", "downward", "afterward"],
      exampleNote: "高頻例字：forward, backward, upward, downward, afterward"
    },

    // ==================== 5 大語意高頻字首（27 張） ====================
    {
      id: "af-36",
      category: "prefix",
      badge: "⚡ 字首・改詞性",
      badgeColor: "rose",
      affix: "en- / em-",
      promptHint: "多益唯一必防會改詞性的字首！",
      summary: "名詞 / 形容詞 → 動詞（使變成…、賦予…）",
      ruleTip: "若字尾再加 -ment（enlargement）則變回名詞；非字首防呆：energy, engine, enemy, empty, employee",
      examples: ["enable", "ensure", "enlarge", "enhance", "encourage", "enforce", "enclose", "empower"],
      exampleNote: "高頻動詞：enable, ensure, enlarge, enhance, encourage, enforce, enclose, empower"
    },
    {
      id: "af-37",
      category: "prefix",
      badge: "🔤 字首・否定",
      badgeColor: "slate",
      affix: "un-",
      promptHint: "否定／相反（不改詞性）",
      summary: "不、相反、反轉動作",
      ruleTip: "最萬用否定字首，完全不改變原本詞性",
      examples: ["unable", "unfair", "unnecessary", "unanimous", "unpack", "unlock", "undo"],
      exampleNote: "高頻例字：unable, unfair, unnecessary, unanimous（無異議）, unpack, undo"
    },
    {
      id: "af-38",
      category: "prefix",
      badge: "🔤 字首・否定",
      badgeColor: "slate",
      affix: "in- / im- / il- / ir-",
      promptHint: "否定／非（不改詞性）",
      summary: "不、非、無",
      ruleTip: "變形口訣：im- 接 b/m/p、il- 接 l、ir- 接 r；陷阱：invaluable = 極寶貴的（非「無價值」）",
      examples: ["incomplete", "incorrect", "inexpensive", "impossible", "impatient", "illegal", "irregular", "irrelevant"],
      exampleNote: "高頻例字：incomplete, inexpensive, impossible, illegal, irregular, irrelevant"
    },
    {
      id: "af-39",
      category: "prefix",
      badge: "🔤 字首・否定",
      badgeColor: "slate",
      affix: "dis-",
      promptHint: "否定／相反（不改詞性）",
      summary: "不、反對、取消",
      ruleTip: "常用在動詞前表動作反轉或取消",
      examples: ["disagree", "disapprove", "disappear", "disadvantage", "discount", "dismiss"],
      exampleNote: "高頻例字：disagree, disapprove, disappear, disadvantage, discount, dismiss"
    },
    {
      id: "af-40",
      category: "prefix",
      badge: "🔤 字首・否定",
      badgeColor: "slate",
      affix: "non-",
      promptHint: "否定／非（不改詞性）",
      summary: "非、無（客觀否定）",
      ruleTip: "常用在名詞或形容詞前",
      examples: ["nonstop", "nonprofit", "nonrefundable"],
      exampleNote: "高頻例字：nonstop（直達）, nonprofit（非營利）, nonrefundable（不可退款）"
    },
    {
      id: "af-41",
      category: "prefix",
      badge: "🔤 字首・否定",
      badgeColor: "slate",
      affix: "mis-",
      promptHint: "錯誤（不改詞性）",
      summary: "錯誤地、失誤",
      ruleTip: "看到 mis- 就聯想「搞錯了」",
      examples: ["mistake", "misunderstand", "mislead", "misplace"],
      exampleNote: "高頻例字：mistake, misunderstand, mislead, misplace（放錯地方）"
    },
    {
      id: "af-42",
      category: "prefix",
      badge: "🔤 字首・否定",
      badgeColor: "slate",
      affix: "de-",
      promptHint: "向下／去除（不改詞性）",
      summary: "向下、減少、去除",
      ruleTip: "語氣多半「往下、減少、離開」",
      examples: ["decrease", "decline", "delay", "depart", "deposit", "demote"],
      exampleNote: "高頻例字：decrease, decline, delay, depart, deposit, demote（降職）"
    },
    {
      id: "af-43",
      category: "prefix",
      badge: "🔤 字首・否定",
      badgeColor: "slate",
      affix: "anti-",
      promptHint: "對抗／反對（不改詞性）",
      summary: "反對、對抗、防…",
      ruleTip: "表「對抗、防…」",
      examples: ["anti-virus", "antisocial"],
      exampleNote: "高頻例字：anti-virus（防毒）, antisocial"
    },
    {
      id: "af-44",
      category: "prefix",
      badge: "🔤 字首・時間",
      badgeColor: "amber",
      affix: "re-",
      promptHint: "重複／回頭（不改詞性）",
      summary: "再一次、重複、回頭",
      ruleTip: "多益最高頻字首，看到就想「再／回」",
      examples: ["renew", "review", "revise", "reply", "refund", "relocate", "replace", "return"],
      exampleNote: "高頻例字：renew, review, revise, refund, relocate, replace, return"
    },
    {
      id: "af-45",
      category: "prefix",
      badge: "🔤 字首・時間",
      badgeColor: "amber",
      affix: "pre-",
      promptHint: "事前（不改詞性）",
      summary: "事前、預先",
      ruleTip: "看到 pre- 就想「在…之前」",
      examples: ["prepare", "prevent", "predict", "preview", "previous", "preliminary"],
      exampleNote: "高頻例字：prepare, prevent, predict, preview, previous, preliminary（初步的）"
    },
    {
      id: "af-46",
      category: "prefix",
      badge: "🔤 字首・時間",
      badgeColor: "amber",
      affix: "post-",
      promptHint: "事後（不改詞性）",
      summary: "事後、延後",
      ruleTip: "與 pre- 相反，表「在…之後」",
      examples: ["postpone", "postgraduate"],
      exampleNote: "高頻例字：postpone（延期）, postgraduate（研究生）"
    },
    {
      id: "af-47",
      category: "prefix",
      badge: "🔤 字首・時間",
      badgeColor: "amber",
      affix: "fore-",
      promptHint: "在前／預先（不改詞性）",
      summary: "在前、預先",
      ruleTip: "forecast（預測/預報）為高頻動名同形字",
      examples: ["forecast", "foremost"],
      exampleNote: "高頻例字：forecast（預測/預報）, foremost（首要的）"
    },
    {
      id: "af-48",
      category: "prefix",
      badge: "🔤 字首・時間",
      badgeColor: "amber",
      affix: "ex-",
      promptHint: "出去／前任（不改詞性）",
      summary: "出去、前任",
      ruleTip: "表「向外出去」或「前任（ex-president）」",
      examples: ["export", "expand", "extend", "expire", "ex-president"],
      exampleNote: "高頻例字：export（出口）, expand, extend, expire（到期）"
    },
    {
      id: "af-49",
      category: "prefix",
      badge: "🔤 字首・方向",
      badgeColor: "violet",
      affix: "co- / com- / con-",
      promptHint: "共同／一起（不改詞性）",
      summary: "共同、一起",
      ruleTip: "看到 co- 就想「一起、共同」",
      examples: ["cooperate", "coordinate", "collaborate", "colleague", "combine", "confirm", "conference"],
      exampleNote: "高頻例字：cooperate, coordinate, collaborate, colleague, confirm, conference"
    },
    {
      id: "af-50",
      category: "prefix",
      badge: "🔤 字首・方向",
      badgeColor: "violet",
      affix: "inter-",
      promptHint: "互相／之間（不改詞性）",
      summary: "在…之間、互相、跨…",
      ruleTip: "表「彼此之間、跨領域/國際」",
      examples: ["international", "interview", "interact", "internet", "interrupt"],
      exampleNote: "高頻例字：international, interview, interact, internet, interrupt"
    },
    {
      id: "af-51",
      category: "prefix",
      badge: "🔤 字首・方向",
      badgeColor: "violet",
      affix: "trans-",
      promptHint: "跨越／轉換（不改詞性）",
      summary: "跨越、轉換、移動",
      ruleTip: "表「從 A 到 B」的轉換移動",
      examples: ["transfer", "transport", "translate", "transaction"],
      exampleNote: "高頻例字：transfer, transport, translate, transaction（交易）"
    },
    {
      id: "af-52",
      category: "prefix",
      badge: "🔤 字首・方向",
      badgeColor: "violet",
      affix: "sub-",
      promptHint: "下方／附屬（不改詞性）",
      summary: "在下方、次要、附屬",
      ruleTip: "呈交給上位者（submit）或地下（subway）、子公司（subsidiary）",
      examples: ["submit", "subscribe", "subway", "subsidiary", "subtract"],
      exampleNote: "高頻例字：submit（呈交）, subscribe（訂閱）, subway, subsidiary（子公司）"
    },
    {
      id: "af-53",
      category: "prefix",
      badge: "🔤 字首・方向",
      badgeColor: "violet",
      affix: "in- / im-（向內）",
      frontAffix: "in- / im- (inward)",
      promptHint: "向內／進入（不改詞性）",
      summary: "向內、進入",
      ruleTip: "與否定 in- 區分：動詞多半表「向內」（import 進口 vs. export 出口）",
      examples: ["import", "include", "income", "inspect", "install", "input"],
      exampleNote: "高頻例字：import, include, income, inspect, install, input"
    },
    {
      id: "af-54",
      category: "prefix",
      badge: "🔤 字首・方向",
      badgeColor: "violet",
      affix: "out-",
      promptHint: "向外／超越（不改詞性）",
      summary: "向外、超越勝過",
      ruleTip: "接在動詞前常表「勝過、超過」（outperform）",
      examples: ["output", "outcome", "outline", "outstanding", "outperform"],
      exampleNote: "高頻例字：output, outcome, outline, outstanding（傑出的）, outperform（表現勝過）"
    },
    {
      id: "af-55",
      category: "prefix",
      badge: "🔤 字首・方向",
      badgeColor: "violet",
      affix: "up- / down-",
      promptHint: "向上／向下（不改詞性）",
      summary: "向上 / 向下",
      ruleTip: "辦公室電腦與企業新聞高頻字",
      examples: ["update", "upgrade", "upload", "download", "downtown", "downsize"],
      exampleNote: "高頻例字：update, upgrade, upload, download, downtown, downsize（縮編）"
    },
    {
      id: "af-56",
      category: "prefix",
      badge: "🔤 字首・程度",
      badgeColor: "emerald",
      affix: "over-",
      promptHint: "過度／上方（不改詞性）",
      summary: "過度、在上方",
      ruleTip: "多益常考「過頭」（overcharge）或「從上往下看」（oversee 監督）",
      examples: ["overtime", "oversee", "overlook", "overcharge", "overall"],
      exampleNote: "高頻例字：overtime（加班）, oversee（監督）, overlook（忽略）, overcharge（超收）"
    },
    {
      id: "af-57",
      category: "prefix",
      badge: "🔤 字首・程度",
      badgeColor: "emerald",
      affix: "under-",
      promptHint: "不足／下方（不改詞性）",
      summary: "不足、在下方",
      ruleTip: "與 over- 相對（understaffed 人手不足）",
      examples: ["understaffed", "underestimate", "understand", "underline"],
      exampleNote: "高頻例字：understaffed（人手不足）, underestimate（低估）, understand, underline"
    },
    {
      id: "af-58",
      category: "prefix",
      badge: "🔤 字首・程度",
      badgeColor: "emerald",
      affix: "super-",
      promptHint: "超級／上位（不改詞性）",
      summary: "超級、在上位",
      ruleTip: "supervisor（主管）是辦公室第一高頻字",
      examples: ["supervisor", "supermarket", "superior"],
      exampleNote: "高頻例字：supervisor（主管）, supermarket, superior（較佳的/上司）"
    },
    {
      id: "af-59",
      category: "prefix",
      badge: "🔤 字首・程度",
      badgeColor: "emerald",
      affix: "multi-",
      promptHint: "多個的（不改詞性）",
      summary: "多個的、多元的",
      ruleTip: "表「很多、多元」",
      examples: ["multinational", "multimedia", "multiple"],
      exampleNote: "高頻例字：multinational（跨國的）, multimedia, multiple"
    },
    {
      id: "af-60",
      category: "prefix",
      badge: "🔤 字首・程度",
      badgeColor: "emerald",
      affix: "semi- / bi- / tri-",
      promptHint: "半／二／三（不改詞性）",
      summary: "半 / 二 / 三",
      ruleTip: "會議與財報頻率常考：annual / semiannual / quarterly",
      examples: ["semiannual", "biannual", "bicycle", "triple"],
      exampleNote: "高頻例字：semiannual（半年一次）, biannual（一年兩次）, bicycle, triple（三倍）"
    },
    {
      id: "af-61",
      category: "prefix",
      badge: "🔤 字首・程度",
      badgeColor: "emerald",
      affix: "auto- / self-",
      promptHint: "自動／自我（不改詞性）",
      summary: "自動 / 自我",
      ruleTip: "表「自己、自動」",
      examples: ["automatic", "automobile", "self-service", "self-employed"],
      exampleNote: "高頻例字：automatic, automobile, self-service, self-employed"
    },
    {
      id: "af-62",
      category: "prefix",
      badge: "🔤 字首・程度",
      badgeColor: "emerald",
      affix: "tele-",
      promptHint: "遠距離（不改詞性）",
      summary: "遠距離",
      ruleTip: "teleconference（視訊/電話會議）為商務高頻字",
      examples: ["telephone", "teleconference", "television"],
      exampleNote: "高頻例字：telephone, teleconference（視訊/電話會議）, television"
    },

    // ==================== 核心鐵律（2 張） ====================
    {
      id: "af-63",
      category: "rule",
      badge: "💡 核心鐵律",
      badgeColor: "amber",
      affix: "洋蔥剝皮法",
      frontAffix: "Onion-Peeling Rule",
      promptHint: "多層字尾疊加時看哪裡？",
      summary: "決定最終詞性的永遠是「最右邊最後一層構詞字尾」",
      ruleTip: "nation(名) → national(形) → nationalize(動) → nationalization(最終為名詞)",
      examples: ["nation", "national", "nationalize", "nationalization"],
      exampleNote: "由右往左看最後一層構詞字尾即可！"
    },
    {
      id: "af-64",
      category: "rule",
      badge: "💡 核心鐵律",
      badgeColor: "amber",
      affix: "屈折變化 & 字首原則",
      frontAffix: "Inflection & Prefix Rule",
      promptHint: "哪些變化不改變原本詞性？",
      summary: "-s/-es, -ed, -ing, -er/-est 不改詞類｜99% 字首不改詞性",
      ruleTip: "複數、時態、比較級只做文法變化；字首只有 en-/em- 會把名/形變動詞",
      examples: ["books", "works", "approved", "marketing", "faster", "enable"],
      exampleNote: "屈折變化：books, works, approved, faster｜唯一改詞性字首：en-/em-（enable）"
    }
  ],

  mindmap: {
    id: "mm-root",
    title: "🎯 多益 550 / 普及 84 字首字尾總圖",
    subtitle: "點擊分支展開／收合｜點擊英文例字膠囊即可發音",
    theme: "root",
    defaultOpen: true,
    children: [
      {
        id: "mm-overlap",
        title: "⚠️ 區 B：10 大重複／雙面字尾（看前面詞性）",
        subtitle: "考場最容易混淆！遮掉字尾看前面詞根，或背熟固定特例",
        theme: "rose",
        defaultOpen: true,
        children: [
          {
            id: "mm-overlap-base",
            title: "1. 看前面詞性決定（5 組）",
            theme: "rose",
            defaultOpen: true,
            children: [
              {
                id: "leaf-al",
                affix: "-al",
                rule: "動詞 + -al = 純名詞｜名詞 + -al = 形容詞",
                tip: "遮掉 -al：前面是動詞（approve）→ 名詞；前面是名詞（nation）→ 形容詞",
                words: ["approval", "proposal", "arrival", "renewal", "national", "financial", "annual"]
              },
              {
                id: "leaf-ly",
                affix: "-ly",
                rule: "形容詞 + -ly = 副詞｜名詞/時間 + -ly = 形容詞",
                tip: "遮掉 -ly：前面是名詞或時間（cost, month）→ 形容詞！",
                words: ["quickly", "recently", "approximately", "costly", "timely", "friendly", "monthly"]
              },
              {
                id: "leaf-en",
                affix: "-en",
                rule: "形容詞/程度 + -en = 動詞｜材質名詞 + -en = 形容詞",
                tip: "變長/變強是動詞；木製/金色是形容詞（名詞防呆：citizen, kitchen）",
                words: ["shorten", "widen", "strengthen", "lengthen", "wooden", "golden"]
              },
              {
                id: "leaf-y",
                affix: "-y",
                rule: "名詞 + -y = 形容詞｜動詞 + -y/-ry/-ery = 名詞",
                tip: "名詞變形（risk→risky）；動詞變名（deliver→delivery）",
                words: ["risky", "lengthy", "faulty", "healthy", "delivery", "inquiry", "recovery"]
              },
              {
                id: "leaf-er",
                affix: "-er / -or",
                rule: "動詞 + -er/-or = 人或機器名詞｜短形容詞 + -er = 比較級",
                tip: "原生動詞防呆：offer, order, cover, deliver, consider",
                words: ["manager", "supervisor", "competitor", "printer", "faster", "cheaper", "deliver"]
              }
            ]
          },
          {
            id: "mm-overlap-traps",
            title: "2. 必背名詞／形容詞特例（5 組）",
            theme: "rose",
            defaultOpen: true,
            children: [
              {
                id: "leaf-ant",
                affix: "-ant / -ent",
                rule: "85% 形容詞｜指「人」可數名詞",
                tip: "空格前有 a / every / the 且為動作主角 → 選「人」名詞",
                words: ["important", "significant", "efficient", "applicant", "consultant", "client"]
              },
              {
                id: "leaf-ive",
                affix: "-ive",
                rule: "90% 形容詞｜6 大必背名詞特例",
                tip: "必背 6 名詞：objective, incentive, alternative, executive, representative, initiative",
                words: ["effective", "competitive", "objective", "incentive", "alternative", "executive"]
              },
              {
                id: "leaf-ary",
                affix: "-ary / -ory",
                rule: "80% 形容詞｜6 大必背名詞特例",
                tip: "必背名詞：directory, itinerary, subsidiary, inventory, anniversary, summary",
                words: ["necessary", "temporary", "mandatory", "directory", "itinerary", "subsidiary"]
              },
              {
                id: "leaf-ate",
                affix: "-ate",
                rule: "85% 動詞 (/eɪt/)｜5 大形容詞 (/ɪt/)｜常見名詞",
                tip: "will / must / to 後選動詞；5 形容詞：accurate, appropriate, approximate, adequate, immediate",
                words: ["create", "evaluate", "negotiate", "accurate", "appropriate", "candidate", "certificate"]
              },
              {
                id: "leaf-ing",
                affix: "-ing / -ed",
                rule: "事物令人 -ing｜人感到或已完成 -ed｜介系詞後有受詞選 V-ing",
                tip: "空格後有名詞受詞只能選 V-ing；固定名詞：meeting, building, training",
                words: ["exciting", "ongoing", "qualified", "experienced", "detailed", "meeting"]
              }
            ]
          },
          {
            id: "mm-overlap-extra",
            title: "3. 高頻陷阱補充（3 組）",
            theme: "rose",
            defaultOpen: false,
            children: [
              {
                id: "leaf-ly-5",
                affix: "-ly 5 大變義魔王",
                frontAffix: "-ly (5 Traps)",
                rule: "hard≠hardly｜late≠lately｜near≠nearly｜high≠highly｜close≠closely",
                tip: "fast / well / straight 永遠不加 -ly！",
                words: ["hard", "hardly", "late", "lately", "near", "nearly", "highly", "closely"]
              },
              {
                id: "leaf-ic",
                affix: "-ic",
                rule: "95% 形容詞｜5 大名詞特例",
                tip: "5 名詞：critic（評論家）, tactic（策略）, topic（主題）, traffic（交通）, clinic（診所）",
                words: ["specific", "economic", "technical", "critic", "tactic", "topic", "clinic"]
              },
              {
                id: "leaf-ish",
                affix: "-ish",
                rule: "動詞（finish 等）｜形容詞（stylish 等）",
                tip: "動詞：finish, establish, accomplish, publish",
                words: ["finish", "establish", "accomplish", "publish", "stylish", "English"]
              }
            ]
          }
        ]
      },
      {
        id: "mm-pure",
        title: "✅ 區 A：100% 單一詞性鐵律字尾（看到直接秒選）",
        subtitle: "幾乎無例外，看到字尾直接鎖定詞性",
        theme: "emerald",
        defaultOpen: false,
        children: [
          {
            id: "mm-pure-n-thing",
            title: "純名詞・事物與狀態（10 組）",
            theme: "emerald",
            defaultOpen: false,
            children: [
              { id: "leaf-ity", affix: "-ity", rule: "100% 純名詞（無例外）", tip: "放心放進主詞、受詞、介系詞後", words: ["ability", "priority", "availability", "responsibility"] },
              { id: "leaf-ness", affix: "-ness", rule: "100% 純名詞", tip: "視覺陷阱：witness 可當動詞", words: ["happiness", "business", "awareness", "effectiveness"] },
              { id: "leaf-tion", affix: "-tion / -sion", rule: "99% 純名詞", tip: "少數動名同形：mention, question, function", words: ["information", "decision", "application", "solution"] },
              { id: "leaf-ment", affix: "-ment", rule: "95% 純名詞", tip: "少數兼動詞：comment, document, implement", words: ["department", "payment", "agreement", "reimbursement"] },
              { id: "leaf-ance", affix: "-ance / -ence", rule: "95% 純名詞", tip: "動名同形：balance, advance, experience", words: ["importance", "performance", "attendance", "compliance"] },
              { id: "leaf-cy", affix: "-cy / -acy", rule: "98% 純名詞", tip: "幾乎無例外", words: ["policy", "agency", "vacancy", "efficiency", "currency"] },
              { id: "leaf-ship", affix: "-ship", rule: "100% 純名詞", tip: "表身分/關係", words: ["friendship", "membership", "leadership", "partnership"] },
              { id: "leaf-th", affix: "-th", rule: "100% 純名詞", tip: "非字尾防呆：smooth, worth, both", words: ["health", "growth", "strength", "length", "width"] },
              { id: "leaf-age", affix: "-age", rule: "90% 純名詞", tip: "動詞特例：manage, damage, encourage", words: ["package", "coverage", "shortage", "storage", "percentage"] },
              { id: "leaf-ure", affix: "-ure / -ture", rule: "90% 純名詞", tip: "動詞特例：measure, feature, ensure", words: ["picture", "signature", "procedure", "departure", "expenditure"] }
            ]
          },
          {
            id: "mm-pure-n-person",
            title: "純名詞・指「人」可數（3 組）",
            theme: "emerald",
            defaultOpen: false,
            children: [
              { id: "leaf-ee", affix: "-ee", rule: "名詞（指人承受方；可數）", tip: "特例：committee（委員會）, guarantee（保證）", words: ["employee", "trainee", "attendee", "interviewee"] },
              { id: "leaf-ist", affix: "-ist", rule: "100% 名詞（指人專家；可數）", tip: "完全無例外", words: ["artist", "specialist", "receptionist", "journalist"] },
              { id: "leaf-ian", affix: "-ian", rule: "名詞（指人專業者；可數）", tip: "國籍字亦可當形容詞", words: ["musician", "librarian", "technician", "electrician"] }
            ]
          },
          {
            id: "mm-pure-adj",
            title: "純形容詞（5 組）",
            theme: "emerald",
            defaultOpen: false,
            children: [
              { id: "leaf-ous", affix: "-ous / -ious", rule: "100% 純形容詞（無例外）", tip: "看到直接秒選形容詞", words: ["famous", "various", "obvious", "cautious", "unanimous"] },
              { id: "leaf-able", affix: "-able / -ible", rule: "99% 純形容詞", tip: "唯一常考名詞：valuables（貴重物品）", words: ["comfortable", "available", "reliable", "accessible"] },
              { id: "leaf-ful", affix: "-ful", rule: "100% 純形容詞", tip: "充滿…的", words: ["helpful", "careful", "successful", "useful"] },
              { id: "leaf-less", affix: "-less", rule: "100% 純形容詞", tip: "防呆連/副：unless, regardless", words: ["careless", "wireless", "endless", "priceless", "flawless"] },
              { id: "leaf-ical", affix: "-ical", rule: "100% 純形容詞", tip: "比 -ic 更穩", words: ["practical", "technical", "economical", "typical"] }
            ]
          },
          {
            id: "mm-pure-verb",
            title: "純動詞（2 組）",
            theme: "emerald",
            defaultOpen: false,
            children: [
              { id: "leaf-ify", affix: "-ify", rule: "100% 純動詞（無例外）", tip: "使變成…", words: ["simplify", "notify", "qualify", "clarify", "certify"] },
              { id: "leaf-ize", affix: "-ize / -ise", rule: "95% 純動詞", tip: "英式 -ise 必防 5 名詞：enterprise, merchandise, franchise, expertise, compromise", words: ["organize", "authorize", "summarize", "finalize", "specialize"] }
            ]
          },
          {
            id: "mm-pure-adv",
            title: "純副詞（2 組）",
            theme: "emerald",
            defaultOpen: false,
            children: [
              { id: "leaf-wise", affix: "-wise", rule: "100% 純副詞（無例外）", tip: "就…而言／方向", words: ["otherwise", "clockwise", "likewise"] },
              { id: "leaf-ward", affix: "-ward(s)", rule: "95% 方向副詞", tip: "放名詞前可當形容詞（downward trend）", words: ["forward", "backward", "upward", "downward", "afterward"] }
            ]
          }
        ]
      },
      {
        id: "mm-prefix",
        title: "🔤 5 大語意高頻字首（第 1–4 類不改詞性）",
        subtitle: "字首只改意思、不改詞性（僅 en-/em- 改詞性）",
        theme: "violet",
        defaultOpen: false,
        children: [
          {
            id: "mm-pre-neg",
            title: "類別 1：否定／相反／錯誤（7 組）",
            theme: "violet",
            defaultOpen: false,
            children: [
              { id: "leaf-un", affix: "un-", rule: "不、相反", tip: "不改詞性", words: ["unable", "unfair", "unnecessary", "unanimous", "undo"] },
              { id: "leaf-in", affix: "in-/im-/il-/ir-", rule: "不、非", tip: "im+b/m/p, il+l, ir+r；invaluable=極寶貴", words: ["incomplete", "impossible", "illegal", "irregular", "irrelevant"] },
              { id: "leaf-dis", affix: "dis-", rule: "反對、取消", tip: "常用於動詞", words: ["disagree", "disapprove", "disappear", "discount", "dismiss"] },
              { id: "leaf-non", affix: "non-", rule: "非、無", tip: "客觀否定", words: ["nonstop", "nonprofit", "nonrefundable"] },
              { id: "leaf-mis", affix: "mis-", rule: "錯誤地", tip: "搞錯了", words: ["mistake", "misunderstand", "mislead", "misplace"] },
              { id: "leaf-de", affix: "de-", rule: "向下、減少", tip: "往下/離開", words: ["decrease", "decline", "delay", "depart", "deposit"] },
              { id: "leaf-anti", affix: "anti-", rule: "反對、對抗", tip: "防…", words: ["anti-virus", "antisocial"] }
            ]
          },
          {
            id: "mm-pre-time",
            title: "類別 2：時間／順序／重複（5 組）",
            theme: "violet",
            defaultOpen: false,
            children: [
              { id: "leaf-re", affix: "re-", rule: "再、回頭", tip: "多益最高頻字首", words: ["renew", "review", "revise", "refund", "relocate", "return"] },
              { id: "leaf-pre", affix: "pre-", rule: "事前、預先", tip: "在…之前", words: ["prepare", "prevent", "predict", "preview", "preliminary"] },
              { id: "leaf-post", affix: "post-", rule: "事後、延後", tip: "與 pre- 相反", words: ["postpone", "postgraduate"] },
              { id: "leaf-fore", affix: "fore-", rule: "在前、預先", tip: "動名同形必考", words: ["forecast", "foremost"] },
              { id: "leaf-ex", affix: "ex-", rule: "出去、前任", tip: "向外出去", words: ["export", "expand", "extend", "expire"] }
            ]
          },
          {
            id: "mm-pre-dir",
            title: "類別 3：方向／位置／關係（7 組）",
            theme: "violet",
            defaultOpen: false,
            children: [
              { id: "leaf-co", affix: "co-/com-/con-", rule: "共同、一起", tip: "一起合作", words: ["cooperate", "coordinate", "collaborate", "colleague", "confirm"] },
              { id: "leaf-inter", affix: "inter-", rule: "互相、之間", tip: "跨領域/國際", words: ["international", "interview", "interact", "interrupt"] },
              { id: "leaf-trans", affix: "trans-", rule: "跨越、轉換", tip: "從 A 到 B", words: ["transfer", "transport", "translate", "transaction"] },
              { id: "leaf-sub", affix: "sub-", rule: "下方、附屬", tip: "呈交/地下", words: ["submit", "subscribe", "subway", "subsidiary"] },
              { id: "leaf-in-in", affix: "in-/im- (向內)", frontAffix: "in-/im- (inward)", rule: "向內、進入", tip: "動詞多表向內", words: ["import", "include", "income", "inspect", "install"] },
              { id: "leaf-out", affix: "out-", rule: "向外、勝過", tip: "表現勝過", words: ["output", "outcome", "outline", "outstanding", "outperform"] },
              { id: "leaf-up", affix: "up- / down-", rule: "向上 / 向下", tip: "辦公室高頻", words: ["update", "upgrade", "upload", "download", "downsize"] }
            ]
          },
          {
            id: "mm-pre-deg",
            title: "類別 4：程度／數量／大小（7 組）",
            theme: "violet",
            defaultOpen: false,
            children: [
              { id: "leaf-over", affix: "over-", rule: "過度、上方", tip: "過頭/監督", words: ["overtime", "oversee", "overlook", "overcharge"] },
              { id: "leaf-under", affix: "under-", rule: "不足、下方", tip: "與 over- 相對", words: ["understaffed", "underestimate", "understand"] },
              { id: "leaf-super", affix: "super-", rule: "超級、上位", tip: "主管高頻字", words: ["supervisor", "supermarket", "superior"] },
              { id: "leaf-multi", affix: "multi-", rule: "多個的", tip: "多元/跨國", words: ["multinational", "multimedia", "multiple"] },
              { id: "leaf-semi", affix: "semi-/bi-/tri-", rule: "半 / 二 / 三", tip: "財報頻率必考", words: ["semiannual", "biannual", "bicycle", "triple"] },
              { id: "leaf-auto", affix: "auto- / self-", rule: "自動 / 自我", tip: "自己/自動", words: ["automatic", "automobile", "self-service", "self-employed"] },
              { id: "leaf-tele", affix: "tele-", rule: "遠距離", tip: "視訊會議", words: ["telephone", "teleconference", "television"] }
            ]
          },
          {
            id: "mm-pre-pos",
            title: "類別 5：⚠️ 唯一改詞性字首（1 組）",
            theme: "rose",
            defaultOpen: true,
            children: [
              { id: "leaf-en-pre", affix: "en- / em-", rule: "名詞/形容詞 → 動詞", tip: "字尾加 -ment 會變回名詞；非字首防呆：energy, engine, employee", words: ["enable", "ensure", "enlarge", "enhance", "encourage", "empower"] }
            ]
          }
        ]
      },
      {
        id: "mm-rules",
        title: "⚡ 核心鐵律 ＆ 考場 3 秒 SOP",
        subtitle: "多層疊加怎麼看？屈折變化算不算？",
        theme: "slate",
        defaultOpen: false,
        children: [
          { id: "leaf-onion", affix: "洋蔥剝皮法", frontAffix: "Onion-Peeling Rule", rule: "決定最終詞性的永遠是「最右邊最後一層構詞字尾」", tip: "nation(名) → national(形) → nationalize(動) → nationalization(名)", words: ["nation", "national", "nationalize", "nationalization"] },
          { id: "leaf-inflect", affix: "屈折變化原則", frontAffix: "Inflection Rule", rule: "-s/-es, -ed, -ing, -er/-est 不改基本詞類", tip: "字首 99% 不改詞性（僅 en-/em- 例外）", words: ["books", "works", "approved", "faster"] },
          { id: "leaf-sop", affix: "考場 3 秒 SOP", frontAffix: "3-Sec Exam SOP", rule: "1. 先看字尾定詞性 → 2. 再看字首定意思 → 3. 左右撞牆驗收", tip: "冠詞/所有格 + [形] + 名｜介系詞 + [名/V-ing]｜助動詞/to + [原V]", words: ["information", "inexpensive", "approval", "significantly"] }
        ]
      }
    ]
  }
};

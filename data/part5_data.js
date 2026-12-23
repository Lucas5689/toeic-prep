// Part 5 詞性字尾分級表（核心 25 組 + 次要 6 組 + 必防陷阱）與 45 題盲解題庫
window.PART5_DATA = {
  suffixGuide: {
    core25: [
      { group: "名詞字尾・事物與狀態（7 組）", color: "blue", items: [
        { suffix: "-tion / -sion", pos: "名詞", anchor: "information / decision", toeic: "application, solution, promotion" },
        { suffix: "-ment", pos: "名詞", anchor: "department / payment", toeic: "employment, agreement, reimbursement" },
        { suffix: "-ance / -ence", pos: "名詞", anchor: "importance / difference", toeic: "performance, reference, compliance" },
        { suffix: "-ity / -ty", pos: "名詞", anchor: "ability / safety", toeic: "responsibility, priority, availability" },
        { suffix: "-ness", pos: "名詞", anchor: "happiness / business", toeic: "awareness, effectiveness, competitiveness" },
        { suffix: "-ship", pos: "名詞", anchor: "friendship", toeic: "membership, leadership, partnership" },
        { suffix: "-ure", pos: "名詞", anchor: "picture / future", toeic: "signature, expenditure, procedure" }
      ]},
      { group: "名詞字尾・指「人」（3 組）", color: "sky", items: [
        { suffix: "-er / -or", pos: "名詞(人)", anchor: "teacher / doctor", toeic: "manager, supervisor, competitor, retailer" },
        { suffix: "-ee", pos: "名詞(人)", anchor: "employee", toeic: "trainee, attendee, interviewee" },
        { suffix: "-ist", pos: "名詞(人)", anchor: "artist / dentist", toeic: "specialist, receptionist, journalist" }
      ]},
      { group: "形容詞字尾（10 組）", color: "emerald", items: [
        { suffix: "-ive", pos: "形容詞", anchor: "active / expensive", toeic: "competitive, effective, productive" },
        { suffix: "-al", pos: "形容詞", anchor: "national / personal", toeic: "financial, managerial, annual, confidential" },
        { suffix: "-able / -ible", pos: "形容詞", anchor: "comfortable / possible", toeic: "available, accessible, reliable, affordable" },
        { suffix: "-ic / -ical", pos: "形容詞", anchor: "basic / public", toeic: "economic, technical, specific, strategic" },
        { suffix: "-ous", pos: "100% 形容詞", anchor: "famous / dangerous", toeic: "various, generous, unanimous, cautious" },
        { suffix: "-ful", pos: "形容詞", anchor: "helpful / careful", toeic: "successful, useful, careful" },
        { suffix: "-less", pos: "形容詞", anchor: "careless / wireless", toeic: "endless, priceless, flawless" },
        { suffix: "-ent / -ant", pos: "形容詞 / 人", anchor: "important / assistant", toeic: "competent, significant / applicant, consultant" },
        { suffix: "-ary / -ory", pos: "形容詞", anchor: "necessary / ordinary", toeic: "temporary, mandatory, complimentary" },
        { suffix: "-ing / -ed", pos: "分詞形容詞", anchor: "interesting / tired", toeic: "ongoing, exciting / qualified, dedicated" }
      ]},
      { group: "動詞字尾（4 組）", color: "violet", items: [
        { suffix: "-ize / -ise", pos: "動詞", anchor: "organize / realize", toeic: "authorize, specialize, finalize, summarize" },
        { suffix: "-ify", pos: "100% 動詞", anchor: "simplify / satisfy", toeic: "qualify, notify, clarify, certify" },
        { suffix: "-ate", pos: "動詞", anchor: "create / celebrate", toeic: "designate, relocate, negotiate, evaluate" },
        { suffix: "-en", pos: "動詞", anchor: "shorten / widen", toeic: "strengthen, lengthen, broaden" }
      ]},
      { group: "副詞字尾（1 組）", color: "amber", items: [
        { suffix: "-ly", pos: "副詞", anchor: "quickly / carefully", toeic: "independently, recently, approximately（注意：名詞+ly 是形容詞！）" }
      ]}
    ],
    secondary6: [
      { suffix: "-age", pos: "名詞", example: "coverage, shortage, package" },
      { suffix: "-cy", pos: "名詞", example: "policy, vacancy, efficiency, currency" },
      { suffix: "-th", pos: "名詞", example: "growth, strength, length, health" },
      { suffix: "動詞 + -al", pos: "純名詞特例", example: "approval, proposal, renewal, arrival, dismissal" },
      { suffix: "-y", pos: "形容詞", example: "risky, lengthy, faulty, healthy" },
      { suffix: "en- / em-", pos: "動詞字首", example: "ensure, enhance, empower, enlarge" }
    ],
    traps: [
      { title: "偽裝成形容詞的名詞 (-ive)", desc: "objective (目標)、incentive (誘因)、alternative (替代方案)、executive (主管)、representative (業務代表)" },
      { title: "偽裝成形容詞的名詞 (-ary/-ory)", desc: "directory (名錄)、itinerary (行程表)、subsidiary (子公司)、documentary (紀錄片)、inventory (庫存)" },
      { title: "偽裝成副詞的形容詞 (名詞 + -ly)", desc: "costly (昂貴的)、timely (及時的)、friendly (友善的)、likely (可能的)、daily / weekly / monthly / quarterly" },
      { title: "偽裝成動詞的名詞 (-ise)", desc: "enterprise (企業)、merchandise (商品)、franchise (加盟權)、expertise (專長)、compromise (妥協)" },
      { title: "副詞加 -ly 變義 5 大魔王", desc: "hard(努力)≠hardly(幾乎不)｜late(遲)≠lately(最近)｜near(近)≠nearly(幾乎)｜high(高)≠highly(非常)｜close(近)≠closely(仔細地)" }
    ]
  },

  questions: [
    // ==================== 型態 1：傳統同字根 4 詞性（15 題） ====================
    {
      id: "P5-01", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Please contact our desk for more ", left: "detailed", right: "about", after: " the conference schedule.",
      options: ["inform", "information", "informative", "informatively"], answer: 1,
      suffixId: "-tion (純名詞)",
      blindTip: "左邊是形容詞 detailed，右邊撞到介系詞 about（牆壁）→ 必選名詞！"
    },
    {
      id: "P5-02", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Ms. Lin ", left: "Ms. Lin", right: "reviewed", after: " all the financial documents before noon.",
      options: ["care", "careful", "carefully", "carefulness"], answer: 2,
      suffixId: "-ly (副詞)",
      blindTip: "遮手測試法：Ms. Lin reviewed all the documents 句子已滿，修飾動詞 reviewed → 秒選副詞 -ly！"
    },
    {
      id: "P5-03", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "The hotel offers ", left: "offers", right: "breakfast", after: " to all guests every morning.",
      options: ["compliment", "complimentary", "complimented", "complimentarily"], answer: 1,
      suffixId: "-ary (形容詞)",
      blindTip: "夾心餅乾公式：右邊有名詞 breakfast，前面放形容詞修飾它！"
    },
    {
      id: "P5-04", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "All staff must ", left: "must", right: "the", after: " new safety rules starting Monday.",
      options: ["observation", "observant", "observe", "observantly"], answer: 2,
      suffixId: "原形動詞",
      blindTip: "左邊是助動詞 must，後面 100% 必接原形動詞！"
    },
    {
      id: "P5-05", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Online sales have ", left: "have", right: "increased", after: " since we launched the new app.",
      options: ["signify", "significance", "significant", "significantly"], answer: 3,
      suffixId: "-ly (副詞)",
      blindTip: "夾在動詞組 have + [ ___ ] + p.p. 中間 → 100% 選副詞 -ly！"
    },
    {
      id: "P5-06", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "We need to make a ", left: "a", right: "decision", after: " before the Friday deadline.",
      options: ["final", "finalize", "finally", "finality"], answer: 0,
      suffixId: "-al (形容詞)",
      blindTip: "夾心餅乾公式：a + [ 形容詞 ] + 名詞 decision！"
    },
    {
      id: "P5-07", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "The board reached a ", left: "a", right: "agreement", after: " on the annual budget.",
      options: ["unanimity", "unanimous", "unanimously", "unite"], answer: 1,
      suffixId: "-ous (100% 純形容詞)",
      blindTip: "a + [ 形容詞 ] + 名詞 agreement，看到 -ous 就是 100% 純形容詞！"
    },
    {
      id: "P5-08", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Customer ", left: "Customer", right: "is", after: " our top priority at this branch.",
      options: ["satisfy", "satisfied", "satisfaction", "satisfactorily"], answer: 2,
      suffixId: "-tion (純名詞)",
      blindTip: "左邊名詞 Customer，右邊撞到動詞 is（牆壁）→ 名詞片語尾巴必選名詞！"
    },
    {
      id: "P5-09", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Our new printer is ", left: "is", right: "easy", after: " to install and maintain.",
      options: ["remark", "remarkable", "remarkably", "remarking"], answer: 2,
      suffixId: "-ly (副詞)",
      blindTip: "右邊已經是形容詞 easy，修飾形容詞必用副詞 -ly！"
    },
    {
      id: "P5-10", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Please keep all client records ", left: "records", right: ".", after: "",
      options: ["confide", "confidence", "confidential", "confidentially"], answer: 2,
      suffixId: "-al (形容詞)",
      blindTip: "第五句型公式：keep + 受詞(records) + [ 形容詞 ]！"
    },
    {
      id: "P5-11", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Thank you for your ", left: "your", right: "to", after: " this charity event.",
      options: ["contribute", "contribution", "contributory", "contributed"], answer: 1,
      suffixId: "-tion (純名詞)",
      blindTip: "撞牆法則：所有格 your + [ 名詞 ] + 介系詞 to（牆壁）！"
    },
    {
      id: "P5-12", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "The training program was ", left: "was", right: "for", after: " all new employees.",
      options: ["effect", "effective", "effectively", "effectiveness"], answer: 1,
      suffixId: "-ive (形容詞)",
      blindTip: "連綴動詞 was 後面撞到介系詞 for → 必放形容詞！"
    },
    {
      id: "P5-13", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "The manager will ", left: "will", right: "all", after: " staff of the schedule change.",
      options: ["notify", "notice", "notification", "noticeable"], answer: 0,
      suffixId: "-ify (100% 純動詞)",
      blindTip: "助動詞 will + [ 原形動詞 ]，看到 -ify 直接秒選純動詞！"
    },
    {
      id: "P5-14", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "The factory's ", left: "factory's", right: "has", after: " doubled over the last two years.",
      options: ["produce", "productive", "productivity", "productively"], answer: 2,
      suffixId: "-ity (純名詞)",
      blindTip: "所有格 factory's + [ 名詞 ] + 動詞 has（牆壁）→ 秒選名詞 -ity！"
    },
    {
      id: "P5-15", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "The new subway line makes the office ", left: "office", right: "to", after: " commuters.",
      options: ["access", "accessible", "accessibly", "accessibility"], answer: 1,
      suffixId: "-ible (形容詞)",
      blindTip: "第五句型公式：make + 受詞(the office) + [ 形容詞 ]！"
    },

    // ==================== 型態 2：詞性重疊混戰型（2 動 1 名 1 形 / 2 名詞人與事 / V-ing）（15 題） ====================
    {
      id: "P5-16", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The new plant in Tainan will be ", left: "will be", right: "by", after: " next month.",
      options: ["operate", "operates", "operation", "operational"], answer: 3,
      suffixId: "-al (形容詞)",
      blindTip: "左邊是連綴動詞 will be，右邊撞介系詞 by → 刪掉兩個動詞，秒選形容詞 operational！"
    },
    {
      id: "P5-17", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "Mr. Chen ", left: "Mr. Chen", right: "the", after: " marketing division in Taipei.",
      options: ["manage", "manages", "management", "managerial"], answer: 1,
      suffixId: "三單動詞 -s",
      blindTip: "整句缺心臟（動詞）！刪掉名詞和形容詞；主詞 Mr. Chen 是單數 → 選三單動詞 manages！"
    },
    {
      id: "P5-18", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The committee is responsible for ", left: "for", right: "the final budget", after: " before Friday.",
      options: ["approve", "approval", "approving", "approved"], answer: 2,
      suffixId: "動名詞 V-ing",
      blindTip: "左邊介系詞 for，右邊直接接名詞受詞 the final budget（沒 of！）→ 純名詞吃不下受詞，必選 V-ing！"
    },
    {
      id: "P5-19", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "Every ", left: "Every", right: "must", after: " submit two work references.",
      options: ["apply", "applicant", "application", "applicable"], answer: 1,
      suffixId: "-ant (指「人」名詞)",
      blindTip: "Every + [ 單數名詞 ] + 動詞 must；後接動作 submit（提交）的主角是「人」→ 選 applicant！"
    },
    {
      id: "P5-20", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "Our prices are lower than our main ", left: "main", right: "'s", after: " in Asia.",
      options: ["compete", "competitive", "competitor", "competition"], answer: 2,
      suffixId: "-or (指「人/對手」名詞)",
      blindTip: "形容詞 main + [ 名詞 ] + 所有格 's；競爭對手（人/公司）才會有價格 → 選 competitor！"
    },
    {
      id: "P5-21", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "Each ", left: "Each", right: "received", after: " a free handbook at the door.",
      options: ["attend", "attendance", "attendee", "attentive"], answer: 2,
      suffixId: "-ee (指「人」名詞)",
      blindTip: "Each + [ 單數人名詞 ] + 動詞 received（收到手冊的必是人）→ 秒選 -ee 出席者 attendee！"
    },
    {
      id: "P5-22", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "Thank you for the quick ", left: "quick", right: "of", after: " our online order.",
      options: ["deliver", "delivering", "delivery", "delivered"], answer: 2,
      suffixId: "-y / -ry (純名詞)",
      blindTip: "左邊 the quick，右邊撞到介系詞 of（牆壁！）→ 有 of 就放純名詞 delivery！"
    },
    {
      id: "P5-23", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The contract ", left: "The contract", right: "at", after: " the end of this year.",
      options: ["expire", "expires", "expiration", "expiredly"], answer: 1,
      suffixId: "三單動詞 -s",
      blindTip: "整句沒別的動詞！主詞 The contract 是單數 → 選三單動詞 expires（不及物動詞，不需被動）！"
    },
    {
      id: "P5-24", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The new system ", left: "system", right: "billing", after: " errors by over 80 percent.",
      options: ["eliminate", "eliminates", "elimination", "eliminating"], answer: 1,
      suffixId: "三單動詞 -s",
      blindTip: "整句缺真動詞，主詞 The new system 為單數 → 選三單動詞 eliminates！"
    },
    {
      id: "P5-25", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "We hired an IT ", left: "an IT", right: "to", after: " upgrade our office network.",
      options: ["consult", "consultation", "consultant", "consulting"], answer: 2,
      suffixId: "-ant (指「人」名詞)",
      blindTip: "動詞 hired（雇用）+ 冠詞 an → 受詞一定是「人」，秒選顧問 consultant！"
    },
    {
      id: "P5-26", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The sales team ", left: "team", right: "a", after: " new strategy every quarter.",
      options: ["implement", "implements", "implementation", "implementing"], answer: 1,
      suffixId: "三單動詞 -s",
      blindTip: "缺真動詞，主詞 The sales team 視為單數集合體 → 選 implements！"
    },
    {
      id: "P5-27", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "Please call the ", left: "the", right: "if", after: " you have any questions.",
      options: ["receive", "reception", "receptionist", "receptive"], answer: 2,
      suffixId: "-ist (指「人」名詞)",
      blindTip: "the + [ 名詞 ] + 連接詞 if；call（打電話給）對象是「人」→ 選櫃檯接待員 receptionist！"
    },
    {
      id: "P5-28", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The ", left: "The", right: "of", after: " the new branch took six months.",
      options: ["construct", "constructing", "construction", "constructive"], answer: 2,
      suffixId: "-tion (純名詞)",
      blindTip: "The + [ 純名詞 ] + of 牆壁 → 看到右邊有 of 直接秒選純名詞 construction！"
    },
    {
      id: "P5-29", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "Before ", left: "Before", right: "the form,", after: " please double-check your address.",
      options: ["submit", "submission", "submitting", "submitted"], answer: 2,
      suffixId: "動名詞 V-ing",
      blindTip: "介系詞 Before + [ ___ ] + 直接接名詞受詞 the form → 必須用動名詞 submitting 才能接名詞！"
    },
    {
      id: "P5-30", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The museum remains ", left: "remains", right: "to", after: " the public on Mondays.",
      options: ["close", "closes", "closed", "closely"], answer: 2,
      suffixId: "-ed (分詞形容詞)",
      blindTip: "連綴動詞 remains 後絕不選副詞 -ly，表「維持關閉狀態」選過去分詞形容詞 closed！"
    },

    // ==================== 型態 3：次要字尾、必防陷阱、複合名詞與不同字根（15 題） ====================
    {
      id: "P5-31", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "You need manager ", left: "manager", right: "before", after: " buying new office supplies.",
      options: ["approve", "approval", "approved", "approvingly"], answer: 1,
      suffixId: "動詞 + -al (純名詞特例！)",
      blindTip: "左邊名詞 manager，右邊撞 before 牆壁 → 必選名詞！牢記 approve + al = 純名詞 approval！"
    },
    {
      id: "P5-32", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Please submit your ", left: "your", right: "by", after: " five o'clock this Friday.",
      options: ["propose", "proposal", "proposed", "proposing"], answer: 1,
      suffixId: "動詞 + -al (純名詞特例！)",
      blindTip: "所有格 your + [ 名詞 ] + 介系詞 by（牆壁）→ propose + al 是純名詞 proposal（提案）！"
    },
    {
      id: "P5-33", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "It is time for your annual contract ", left: "contract", right: ".", after: "",
      options: ["renew", "renewal", "renewed", "renewing"], answer: 1,
      suffixId: "動詞 + -al (純名詞特例！)",
      blindTip: "左邊複合名詞頭 contract，右邊撞句點牆壁 → 名詞尾巴選純名詞 renewal（續約）！"
    },
    {
      id: "P5-34", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Buying cheap parts can be a ", left: "a", right: "mistake", after: " for any factory.",
      options: ["cost", "costly", "costs", "costing"], answer: 1,
      suffixId: "名詞 + -ly (偽裝副詞的形容詞！)",
      blindTip: "a + [ 形容詞 ] + 名詞 mistake！別被 -ly 騙了，cost + ly = 形容詞「昂貴的」！"
    },
    {
      id: "P5-35", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Thank you for your ", left: "your", right: "response", after: " to my urgent email.",
      options: ["time", "timely", "timing", "times"], answer: 1,
      suffixId: "名詞 + -ly (偽裝副詞的形容詞！)",
      blindTip: "your + [ 形容詞 ] + 名詞 response！time + ly = 形容詞「及時的」！"
    },
    {
      id: "P5-36", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Our sales ", left: "sales", right: "will", after: " call you with a price quote.",
      options: ["represent", "representative", "representation", "representing"], answer: 1,
      suffixId: "-ive 偽裝形容詞的名詞(人)！",
      blindTip: "左邊 sales，右邊撞動詞 will → 必選「人」名詞！representative 雖是 -ive 結尾，卻是名詞「業務代表」！"
    },
    {
      id: "P5-37", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Taking the train is a good ", left: "good", right: "to", after: " driving in traffic.",
      options: ["alternate", "alternative", "alternatively", "alternating"], answer: 1,
      suffixId: "-ive 偽裝形容詞的名詞！",
      blindTip: "a good + [ 名詞 ] + 介系詞 to（牆壁）→ alternative 既是形容詞也是高頻名詞「替代方案」！"
    },
    {
      id: "P5-38", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "You can find her extension in the staff ", left: "staff", right: ".", after: "",
      options: ["direct", "directory", "directly", "directing"], answer: 1,
      suffixId: "-ory 偽裝形容詞的名詞！",
      blindTip: "the staff + [ 名詞尾巴 ] + 句點 → directory 雖是 -ory 結尾，卻是純名詞「通訊錄／名錄」！"
    },
    {
      id: "P5-39", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "All winter ", left: "winter", right: "is", after: " 30 percent off this week.",
      options: ["merchandise", "merchant", "commercial", "commercialize"], answer: 0,
      suffixId: "-ise 偽裝動詞的名詞！",
      blindTip: "All winter + [ 不可數名詞 ] + 單數動詞 is → merchandise 雖是 -ise 結尾，卻是名詞「商品」！"
    },
    {
      id: "P5-40", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "This restaurant is ", left: "is", right: "recommended", after: " by local travel guides.",
      options: ["high", "highly", "height", "higher"], answer: 1,
      suffixId: "變義魔王：highly (非常地)",
      blindTip: "夾在 be 動詞 is 與 p.p. recommended 中間選副詞；表程度「非常／高度推薦」必選 highly！"
    },
    {
      id: "P5-41", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Our team works ", left: "works", right: "with", after: " overseas suppliers every day.",
      options: ["close", "closely", "closing", "closure"], answer: 1,
      suffixId: "變義魔王：closely (緊密／仔細地)",
      blindTip: "修飾動詞 works，表「緊密地合作」必選 closely（close 當副詞是指實體距離近）！"
    },
    {
      id: "P5-42", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Please follow all ", left: "all", right: "regulations", after: " inside the warehouse.",
      options: ["safe", "safety", "safely", "safeness"], answer: 1,
      suffixId: "複合名詞：safety regulations",
      blindTip: "「關於安全主題的規定」是固定複合名詞 safety regulations，不是 safe regulations！"
    },
    {
      id: "P5-43", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Our company's market ", left: "market", right: "has", after: " grown by 15 percent.",
      options: ["share", "shared", "sharing", "sharply"], answer: 0,
      suffixId: "複合名詞：market share",
      blindTip: "左邊名詞 market，右邊撞動詞 has（牆壁）→ 固定複合名詞 market share（市占率）！"
    },
    {
      id: "P5-44", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "There is currently a ", left: "a", right: "in", after: " our customer service team.",
      options: ["vacant", "vacancy", "vacate", "vacantly"], answer: 1,
      suffixId: "次要字尾 -cy (名詞)",
      blindTip: "冠詞 a + [ 名詞 ] + 介系詞 in（牆壁）→ 次要名詞字尾 -cy：vacancy（職缺／空房）！"
    },
    {
      id: "P5-45", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "The meeting was canceled ", left: "canceled", right: "a", after: " sudden power outage.",
      options: ["because", "due to", "therefore", "although"], answer: 1,
      suffixId: "不同字根功能詞：介系詞 due to",
      blindTip: "右邊是名詞片語 a sudden power outage（沒有動詞！）→ 只能選介系詞 due to！"
    }
  ]
};

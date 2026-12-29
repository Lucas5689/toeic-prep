// Part 5 詞性字尾分級表（核心 25 組 + 次要 6 組 + 必防陷阱）與 105 題盲解題庫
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
    },

    // ==================== 型態 1：傳統同字根 4 詞性擴充（15 題：P5-46 ～ P5-60） ====================
    {
      id: "P5-46", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Full-time ", left: "Full-time", right: "at", after: " the clinic includes paid dental insurance.",
      options: ["employ", "employment", "employable", "employed"], answer: 1,
      suffixId: "-ment (純名詞)",
      blindTip: "左邊是形容詞 Full-time，右邊撞到介系詞 at（牆壁）→ 秒選名詞字尾 -ment：employment！"
    },
    {
      id: "P5-47", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Regular ", left: "Regular", right: "keeps", after: " the delivery vans running smoothly all year.",
      options: ["maintenance", "maintain", "maintained", "maintainable"], answer: 0,
      suffixId: "-ance (純名詞)",
      blindTip: "左邊形容詞 Regular，右邊撞到動詞 keeps（牆壁）→ 主詞名詞片語尾巴必選 -ance：maintenance！"
    },
    {
      id: "P5-48", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "For your ", left: "your", right: ",", after: " the clinic now opens at eight on Saturdays.",
      options: ["convenient", "conveniently", "inconvenient", "convenience"], answer: 3,
      suffixId: "-ence (純名詞)",
      blindTip: "撞牆法則：所有格 your + [ 名詞 ] + 逗號牆壁 → 秒選純名詞字尾 -ence：convenience！"
    },
    {
      id: "P5-49", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Sealed bags help preserve the ", left: "the", right: "of", after: " roasted coffee beans.",
      options: ["fresh", "freshen", "freshly", "freshness"], answer: 3,
      suffixId: "-ness (純名詞)",
      blindTip: "冠詞 the + [ 純名詞 ] + 介系詞 of（牆壁）→ 看到 -ness 就是 100% 純名詞 freshness！"
    },
    {
      id: "P5-50", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Under her ", left: "her", right: ",", after: " the regional bookstore opened three new branches.",
      options: ["led", "leading", "leadership", "leaderless"], answer: 2,
      suffixId: "-ship (純名詞)",
      blindTip: "所有格 her + [ 名詞 ] + 逗號牆壁 → 看到 -ship 就是 100% 純名詞 leadership！"
    },
    {
      id: "P5-51", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Please follow the standard ", left: "standard", right: "when", after: " locking the main gate.",
      options: ["procedure", "proceed", "procedural", "procedurally"], answer: 0,
      suffixId: "-ure (純名詞)",
      blindTip: "左邊是形容詞 standard，右邊撞連接詞 when（牆壁）→ 秒選名詞字尾 -ure：procedure！"
    },
    {
      id: "P5-52", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "The local courier provides ", left: "provides", right: "service", after: " even during heavy rain.",
      options: ["rely", "reliance", "reliably", "reliable"], answer: 3,
      suffixId: "-able (形容詞)",
      blindTip: "右邊有名詞 service，前面放形容詞修飾它 → 看到 -able 秒選形容詞 reliable！"
    },
    {
      id: "P5-53", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "The booklet gives ", left: "gives", right: "instructions", after: " for setting up the router.",
      options: ["specify", "specifically", "specification", "specific"], answer: 3,
      suffixId: "-ic (形容詞)",
      blindTip: "右邊有名詞 instructions，前面放形容詞修飾它 → 選 -ic 形容詞 specific！"
    },
    {
      id: "P5-54", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "The front-desk staff gave ", left: "gave", right: "advice", after: " about nearby bus routes.",
      options: ["helpful", "help", "helpfully", "helpfulness"], answer: 0,
      suffixId: "-ful (100% 形容詞)",
      blindTip: "右邊是不可數名詞 advice，前面放形容詞 → 看到 -ful 就是 100% 形容詞 helpful！"
    },
    {
      id: "P5-55", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "A ", left: "A", right: "mistake", after: " on the shipping label delayed the parcel.",
      options: ["care", "careless", "carelessly", "carelessness"], answer: 1,
      suffixId: "-less (100% 形容詞)",
      blindTip: "夾心餅乾公式：A + [ 形容詞 ] + 名詞 mistake → 看到 -less 秒選形容詞 careless！"
    },
    {
      id: "P5-56", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "Our workshop aims to build a ", left: "a", right: "workspace", after: " for remote designers.",
      options: ["create", "creation", "creatively", "creative"], answer: 3,
      suffixId: "-ive (形容詞)",
      blindTip: "夾心餅乾公式：a + [ 形容詞 ] + 名詞 workspace → 選 -ive 形容詞 creative！"
    },
    {
      id: "P5-57", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "The travel agent will ", left: "will", right: "our", after: " hotel bookings before noon.",
      options: ["final", "finally", "finalize", "finalist"], answer: 2,
      suffixId: "-ize (動詞)",
      blindTip: "助動詞 will 後面 100% 接原形動詞 → 看到 -ize 秒選動詞 finalize！"
    },
    {
      id: "P5-58", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "The supervisor will ", left: "will", right: "each", after: " intern's progress this Friday.",
      options: ["evaluate", "evaluation", "evaluative", "evaluated"], answer: 0,
      suffixId: "-ate (動詞)",
      blindTip: "助動詞 will + [ 原形動詞 ] → 選 -ate 動詞 evaluate（評估）！"
    },
    {
      id: "P5-59", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "City workers will ", left: "will", right: "the", after: " bicycle lane along the riverfront.",
      options: ["wide", "widely", "width", "widen"], answer: 3,
      suffixId: "-en (動詞)",
      blindTip: "助動詞 will + [ 原形動詞 ] → 形容詞 wide 加 -en 變動詞 widen（拓寬）！"
    },
    {
      id: "P5-60", type: "type1", typeLabel: "型態 1：傳統 4 詞性",
      before: "The shuttle bus departs ", left: "departs", right: "every", after: " twenty minutes from Gate B.",
      options: ["promptly", "prompt", "promptness", "prompted"], answer: 0,
      suffixId: "-ly (副詞)",
      blindTip: "遮手測試：The shuttle bus departs 骨架已完整，修飾動詞 departs → 秒選副詞 promptly！"
    },

    // ==================== 型態 2：2 動 1 名 1 形混戰擴充（15 題：P5-61 ～ P5-75） ====================
    {
      id: "P5-61", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The local pharmacy ", left: "pharmacy", right: "free", after: " blood-pressure checks on Tuesdays.",
      options: ["provide", "provides", "provision", "provisional"], answer: 1,
      suffixId: "三單動詞 -s",
      blindTip: "整句缺真動詞！主詞 The local pharmacy 是單數 → 刪掉名詞與形容詞，選三單 provides！"
    },
    {
      id: "P5-62", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "All regional managers ", left: "managers", right: "quarterly", after: " staffing plans in December.",
      options: ["prepare", "prepares", "preparation", "preparatory"], answer: 0,
      suffixId: "複數主詞配原形動詞",
      blindTip: "整句缺動詞！主詞 All regional managers 是複數 → 不加 s，秒選原形動詞 prepare！"
    },
    {
      id: "P5-63", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The list of approved vendors ", left: "vendors", right: "ten", after: " local printing shops.",
      options: ["include", "includes", "inclusion", "inclusive"], answer: 1,
      suffixId: "三單動詞 -s（真正主詞是 list）",
      blindTip: "別被介系詞片語 of approved vendors 騙了！真正主詞是單數 The list → 選三單動詞 includes！"
    },
    {
      id: "P5-64", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "All refund requests are ", left: "are", right: "within", after: " five business days.",
      options: ["process", "processing", "processor", "processed"], answer: 3,
      suffixId: "被動語態 be + p.p.",
      blindTip: "左邊是 be 動詞 are，右邊直接撞介系詞 within（沒有受詞！）→ 秒選被動 p.p.：processed！"
    },
    {
      id: "P5-65", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The museum's entrance hall was ", left: "was", right: "by", after: " a famous Kyoto architect.",
      options: ["design", "designing", "designed", "designer"], answer: 2,
      suffixId: "被動語態 be + p.p.",
      blindTip: "左邊是 was，右邊撞到 by（無受詞）→ 必選被動過去分詞 designed！"
    },
    {
      id: "P5-66", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "Our engineering team is currently ", left: "currently", right: "a", after: " lighter laptop charger.",
      options: ["developing", "develop", "developed", "development"], answer: 0,
      suffixId: "主動進行式 be + V-ing",
      blindTip: "前面有 is，右邊直接接名詞受詞 a lighter laptop charger → 有受詞選主動進行式 developing！"
    },
    {
      id: "P5-67", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The hotel lobby is ", left: "is", right: "a", after: " special photo exhibition this weekend.",
      options: ["host", "hosted", "hosting", "hostel"], answer: 2,
      suffixId: "主動進行式 be + V-ing",
      blindTip: "左邊 is，右邊直接有名詞受詞 a special photo exhibition → 有受詞選主動 hosting！"
    },
    {
      id: "P5-68", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "Upon ", left: "Upon", right: "the", after: " delivery receipt, please store a copy in the binder.",
      options: ["sign", "signature", "signed", "signing"], answer: 3,
      suffixId: "動名詞 V-ing",
      blindTip: "介系詞 Upon + [ ___ ] + 直接接名詞受詞 the delivery receipt（沒 of！）→ 必選動名詞 signing！"
    },
    {
      id: "P5-69", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The coordinator thanked everyone for ", left: "for", right: "the", after: " charity book drive.",
      options: ["organize", "organization", "organizing", "organized"], answer: 2,
      suffixId: "動名詞 V-ing",
      blindTip: "介系詞 for 後面直接接名詞受詞 the charity book drive → 純名詞吃不下受詞，選 V-ing：organizing！"
    },
    {
      id: "P5-70", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The rapid ", left: "rapid", right: "of", after: " solar panels lowered the factory's electric bill.",
      options: ["installation", "install", "installing", "installed"], answer: 0,
      suffixId: "-tion (純名詞＋of 牆壁)",
      blindTip: "左邊 The rapid，右邊撞介系詞 of（牆壁！）→ 看到 of 就放純名詞 installation！"
    },
    {
      id: "P5-71", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "We appreciate your prompt ", left: "prompt", right: "of", after: " the updated parking map.",
      options: ["distribute", "distributing", "distribution", "distributed"], answer: 2,
      suffixId: "-tion (純名詞＋of 牆壁)",
      blindTip: "所有格＋形容詞 your prompt，右邊撞 of 牆壁 → 直接秒選純名詞 distribution！"
    },
    {
      id: "P5-72", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "The warehouse ", left: "warehouse", right: "inspects", after: " every outgoing pallet before loading.",
      options: ["supervise", "supervision", "supervisory", "supervisor"], answer: 3,
      suffixId: "-or (指「人」名詞)",
      blindTip: "左邊 The warehouse，右邊是單數動詞 inspects（執行檢查的必是人）→ 選「人」名詞 supervisor！"
    },
    {
      id: "P5-73", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "Every new ", left: "new", right: "receives", after: " a badge and locker key on day one.",
      options: ["train", "training", "trainee", "trainable"], answer: 2,
      suffixId: "-ee (指「人」名詞)",
      blindTip: "Every new + [ 單數人名詞 ] + receives（領識別證與鑰匙的是人）→ 秒選 -ee 受訓員 trainee！"
    },
    {
      id: "P5-74", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "Our clinic hired a dental ", left: "dental", right: "to", after: " assist with weekend checkups.",
      options: ["special", "specialize", "specialty", "specialist"], answer: 3,
      suffixId: "-ist (指「人」名詞)",
      blindTip: "動詞 hired（雇用）+ 冠詞 a → 雇用的對象一定是「人」，秒選 -ist 專家 specialist！"
    },
    {
      id: "P5-75", type: "type2", typeLabel: "型態 2：2 動 1 名 1 形混戰",
      before: "Each workshop ", left: "workshop", right: "received", after: " a printed certificate after the seminar.",
      options: ["participate", "participation", "participant", "participatory"], answer: 2,
      suffixId: "-ant (指「人」名詞)",
      blindTip: "Each + [ 單數人名詞 ] + received（領證書的主角是人）→ 秒選 -ant 參與者 participant！"
    },

    // ==================== 型態 3：次要字尾＆陷阱擴充（10 題：P5-76 ～ P5-85） ====================
    {
      id: "P5-76", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "A sudden ", left: "sudden", right: "of", after: " packaging tape slowed down the morning shift.",
      options: ["short", "shorten", "shortly", "shortage"], answer: 3,
      suffixId: "次要字尾 -age (名詞)",
      blindTip: "A sudden + [ 名詞 ] + 介系詞 of（牆壁）→ 次要名詞字尾 -age：shortage（短缺）！"
    },
    {
      id: "P5-77", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "The new espresso machine improved the coffee shop's daily ", left: "daily", right: "by", after: " 20 percent.",
      options: ["efficient", "efficiently", "inefficient", "efficiency"], answer: 3,
      suffixId: "次要字尾 -cy (名詞)",
      blindTip: "所有格＋形容詞 daily，右邊撞介系詞 by（牆壁）→ 次要名詞字尾 -cy：efficiency（效率）！"
    },
    {
      id: "P5-78", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Steady revenue ", left: "revenue", right: "allowed", after: " the studio to buy two new cameras.",
      options: ["grow", "growing", "growth", "grown"], answer: 2,
      suffixId: "次要字尾 -th (名詞)",
      blindTip: "左邊名詞 revenue，右邊撞動詞 allowed → 主詞尾巴必選名詞，次要字尾 -th：growth（成長）！"
    },
    {
      id: "P5-79", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Adding soft lighting will ", left: "will", right: "the", after: " dining room's cozy atmosphere.",
      options: ["enhance", "enhancement", "enhanced", "enhancing"], answer: 0,
      suffixId: "次要字首 en- (動詞)",
      blindTip: "助動詞 will + [ 原形動詞 ] → 牢記動詞字首 en-：enhance（提升）！"
    },
    {
      id: "P5-80", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "The city launched a green ", left: "green", right: "to", after: " plant trees near bus stops.",
      options: ["initiate", "initiative", "initiated", "initially"], answer: 1,
      suffixId: "-ive 偽裝形容詞的名詞！",
      blindTip: "a green + [ 名詞 ] + 不定詞 to → initiative 雖是 -ive 結尾，卻是高頻名詞「新計畫／措施」！"
    },
    {
      id: "P5-81", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Please check the warehouse ", left: "warehouse", right: "before", after: " placing another paper order.",
      options: ["inventory", "invent", "inventive", "inventively"], answer: 0,
      suffixId: "-ory 偽裝形容詞的名詞！",
      blindTip: "the warehouse + [ 名詞 ] + before 牆壁 → inventory 雖是 -ory 結尾，卻是名詞「庫存」！"
    },
    {
      id: "P5-82", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Starting a small family ", left: "family", right: "requires", after: " careful cash-flow planning.",
      options: ["enterprise", "enterprising", "entrepreneurial", "enterprisingly"], answer: 0,
      suffixId: "-ise 偽裝動詞的名詞！",
      blindTip: "a small family + [ 單數名詞 ] + 動詞 requires → enterprise 雖是 -ise 結尾，卻是名詞「企業」！"
    },
    {
      id: "P5-83", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "The hotel lobby has a ", left: "a", right: "atmosphere", after: " that welcomes every guest.",
      options: ["friend", "friendly", "friendship", "befriend"], answer: 1,
      suffixId: "名詞 + -ly (偽裝副詞的形容詞！)",
      blindTip: "a + [ 形容詞 ] + 名詞 atmosphere！別被 -ly 騙了，friend + ly = 形容詞「友善的」！"
    },
    {
      id: "P5-84", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "The renovated ferry pier is ", left: "is", right: "finished", after: " and will reopen on Monday.",
      options: ["near", "nearly", "nearness", "nearest"], answer: 1,
      suffixId: "變義魔王：nearly (幾乎)",
      blindTip: "夾在 is 與 finished 中間修飾完成程度 → 表「幾乎完工」必選 nearly（near 是距離近）！"
    },
    {
      id: "P5-85", type: "type3", typeLabel: "型態 3：次要字尾＆陷阱",
      before: "Please check the ", left: "the", right: "date", after: " printed on the back of your transit card.",
      options: ["expire", "expired", "expiration", "expiring"], answer: 2,
      suffixId: "複合名詞：expiration date",
      blindTip: "「有效期限／到期日」是固定多益複合名詞 expiration date，直接秒選名詞 expiration！"
    },

    // ==================== 型態 4：五大句型骨架判斷（20 題：P5-86 ～ P5-105） ====================
    // --- 第一句型：S + Vi（不及物動詞無被動＋副詞修飾，4 題） ---
    {
      id: "P5-86", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "A brief network outage ", left: "outage", right: "during", after: " the overnight software update.",
      options: ["occurred", "was occurred", "occurring", "occurrence"], answer: 0,
      suffixId: "第一句型 S+Vi（不及物無被動）",
      blindTip: "整句缺真動詞；occur（發生）是不及物動詞 Vi，永遠沒有被動語態 was occurred → 秒選 occurred！"
    },
    {
      id: "P5-87", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "Fuel prices ", left: "prices", right: "sharply", after: " whenever winter storms delay cargo ships.",
      options: ["are fluctuated", "fluctuate", "fluctuation", "fluctuating"], answer: 1,
      suffixId: "第一句型 S+Vi（不及物無被動）",
      blindTip: "主詞 Fuel prices 複數缺真動詞；fluctuate（波動）是不及物動詞 Vi，絕不用被動 → 選 fluctuate！"
    },
    {
      id: "P5-88", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "Ticket sales for the weekend jazz concert grew ", left: "grew", right: "after", after: " the radio ad.",
      options: ["rapid", "rapidity", "rapids", "rapidly"], answer: 3,
      suffixId: "第一句型 S+Vi＋副詞",
      blindTip: "Ticket sales grew（S+Vi 骨架已滿），右邊撞 after 牆壁 → 修飾不及物動詞必選副詞 rapidly！"
    },
    {
      id: "P5-89", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "The morning express train arrived ", left: "arrived", right: "despite", after: " the heavy fog.",
      options: ["punctual", "punctuality", "punctually", "punctuate"], answer: 2,
      suffixId: "第一句型 S+Vi＋副詞",
      blindTip: "The train arrived（S+Vi 骨架已完整），右邊撞介系詞 despite → 修飾動作必選副詞 punctually！"
    },
    // --- 第二句型：S + Linking V + Adj.（連綴動詞＋形容詞補語，4 題） ---
    {
      id: "P5-90", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "Despite rising timber costs, our furniture prices will remain ", left: "remain", right: "this", after: " season.",
      options: ["compete", "competition", "competitive", "competitively"], answer: 2,
      suffixId: "第二句型 S+連綴動詞+Adj.",
      blindTip: "左邊是連綴動詞 remain（保持），像數學等號「＝」→ 絕不選副詞 -ly，必選形容詞 competitive！"
    },
    {
      id: "P5-91", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "Mobile boarding passes have become ", left: "become", right: "among", after: " frequent flyers.",
      options: ["popularity", "popular", "popularly", "popularize"], answer: 1,
      suffixId: "第二句型 S+連綴動詞+Adj.",
      blindTip: "左邊連綴動詞 become（變成），右邊撞介系詞 among → 說明主詞狀態秒選形容詞 popular！"
    },
    {
      id: "P5-92", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "The bilingual user manual proved ", left: "proved", right: "for", after: " first-time customers.",
      options: ["use", "usefully", "usefulness", "useful"], answer: 3,
      suffixId: "第二句型 S+連綴動詞+Adj.",
      blindTip: "prove 當連綴動詞（證明是…），右邊撞介系詞 for → 後接形容詞補語 useful！"
    },
    {
      id: "P5-93", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "The new warehouse layout seems ", left: "seems", right: "enough", after: " for two delivery trucks.",
      options: ["space", "spacious", "spaciously", "spaciousness"], answer: 1,
      suffixId: "第二句型 S+連綴動詞+Adj.",
      blindTip: "左邊連綴動詞 seems（似乎是），右邊接 enough → 連綴動詞後必選形容詞 spacious！"
    },
    // --- 第三句型：S + Vt + O（主動有受詞 vs. 被動無受詞，4 題） ---
    {
      id: "P5-94", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "The design studio ", left: "studio", right: "the", after: " new bakery logo ahead of schedule.",
      options: ["completed", "was completed", "completion", "completely"], answer: 0,
      suffixId: "第三句型 S+Vt+O（主動）",
      blindTip: "右邊直接有名詞受詞 the new bakery logo → 及物動詞後面有受詞就選主動 completed！"
    },
    {
      id: "P5-95", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "The annual safety inspection ", left: "inspection", right: "in", after: " the main warehouse last Tuesday.",
      options: ["conducted", "was conducted", "conducting", "conductor"], answer: 1,
      suffixId: "第三句型被動 S+be+p.p.",
      blindTip: "右邊直接撞介系詞 in（沒有受詞！）且時間是 last Tuesday → 及物動詞缺受詞必選被動 was conducted！"
    },
    {
      id: "P5-96", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "Our logistics partner has ", left: "has", right: "two", after: " electric vans for downtown routes.",
      options: ["purchased", "been purchased", "purchasing", "purchase"], answer: 0,
      suffixId: "第三句型 S+Vt+O（主動完成式）",
      blindTip: "has 後接動詞，右邊有名詞受詞 two electric vans → 有受詞選主動完成式 purchased！"
    },
    {
      id: "P5-97", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "Updated seating charts will ", left: "will", right: "to", after: " all ticket holders via email.",
      options: ["send", "be sent", "sending", "sender"], answer: 1,
      suffixId: "第三句型被動 S+will be+p.p.",
      blindTip: "右邊直接撞介系詞 to（沒有直接受詞！）→ 主詞 seating charts 是被寄出，必選被動 be sent！"
    },
    // --- 第四句型：S + Ditransitive V + IO(人) + DO(物)（授與動詞，4 題） ---
    {
      id: "P5-98", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "The training center offers new hires a clear ", left: "clear", right: "of", after: " all office tools.",
      options: ["demonstrate", "demonstration", "demonstrative", "demonstrated"], answer: 1,
      suffixId: "第四句型 S+offer+人+物(N.)",
      blindTip: "第四句型 offer + 人(new hires) + 物(a clear [N.])，右邊撞 of 牆壁 → 秒選純名詞 demonstration！"
    },
    {
      id: "P5-99", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "The landlord granted our bookstore a two-week ", left: "two-week", right: "on", after: " the lease renewal.",
      options: ["extend", "extensive", "extensively", "extension"], answer: 3,
      suffixId: "第四句型 S+grant+人+物(N.)",
      blindTip: "第四句型 grant + 人(our bookstore) + 物(a two-week [N.])，右邊撞 on 牆壁 → 秒選名詞 extension！"
    },
    {
      id: "P5-100", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "The ticket desk sent every subscriber a ", left: "a", right: "about", after: " the concert date.",
      options: ["remind", "reminder", "reminded", "reminding"], answer: 1,
      suffixId: "第四句型 S+send+人+物(N.)",
      blindTip: "第四句型 send + 人(every subscriber) + 物(a [N.])，右邊撞介系詞 about → 選名詞 reminder！"
    },
    {
      id: "P5-101", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "The branch director assigned each trainee a ", left: "a", right: "during", after: " the audit week.",
      options: ["responsible", "responsibly", "responsibility", "responsive"], answer: 2,
      suffixId: "第四句型 S+assign+人+物(N.)",
      blindTip: "第四句型 assign + 人(each trainee) + 物(a [N.])，右邊撞 during 牆壁 → 看到 -ity 秒選純名詞 responsibility！"
    },
    // --- 第五句型：S + Vt + O + OC（受詞補語 Adj. / to V / 原形 V，4 題） ---
    {
      id: "P5-102", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "Most travelers found the self-check-in kiosk very ", left: "very", right: "at", after: " the airport.",
      options: ["convenience", "convenient", "conveniently", "convene"], answer: 1,
      suffixId: "第五句型 find+O+Adj.",
      blindTip: "第五句型公式 A：find + 受詞(the kiosk) + very + [形容詞 OC] → 絕不選副詞 -ly，選 convenient！"
    },
    {
      id: "P5-103", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "The hiring panel considers strong teamwork skills ", left: "skills", right: "for", after: " this role.",
      options: ["essence", "essential", "essentially", "essentials"], answer: 1,
      suffixId: "第五句型 consider+O+Adj.",
      blindTip: "第五句型公式 A：consider + 受詞(skills) + [形容詞 OC] + 介系詞 for → 秒選形容詞 essential！"
    },
    {
      id: "P5-104", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "The security guard reminded all visitors ", left: "visitors", right: "their", after: " badges at the exit.",
      options: ["return", "returning", "to return", "returned"], answer: 2,
      suffixId: "第五句型 remind+人+to V",
      blindTip: "第五句型公式 B：remind / allow / ask + 人(all visitors) + [to 原形 V] → 秒選 to return！"
    },
    {
      id: "P5-105", type: "type4", typeLabel: "型態 4：五大句型骨架判斷",
      before: "The store owner had a local electrician ", left: "electrician", right: "the", after: " flickering ceiling lamps.",
      options: ["replace", "to replace", "replacement", "replaces"], answer: 0,
      suffixId: "第五句型使役動詞 have+人+原形 V",
      blindTip: "第五句型使役公式：have / make / let + 人(a local electrician) + [原形動詞（不加 to！）] → 秒選 replace！"
    }
  ]
};

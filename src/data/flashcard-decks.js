/**
 * フラッシュカードデッキ定義・周期表語呂合わせ大全・クイズ問題データ
 */

export const MNEMONIC_LIST = [
  {
    title: '第1〜3周期（Z=1〜20：水兵リーベ）',
    elements: 'H, He, Li, Be, B, C, N, O, F, Ne / Na, Mg, Al, Si, P, S, Cl, Ar / K, Ca',
    phrase: '水兵(H,He) リーベ(Li,Be) ぼく(B) の(C,N,O) 船(F,Ne) ／ 七(Na) 曲(Mg) がり(Al) シップス(Si,P,S) クラー(Cl,Ar) ク(K) か(Ca)',
    tip: 'まずは1〜20番を原子番号・記号・価電子数とセットで完全暗記！',
  },
  {
    title: '第4周期遷移＋典型（Z=21〜36）',
    elements: 'Sc, Ti, V, Cr, Mn, Fe, Co, Ni, Cu, Zn, Ga, Ge, As, Se, Br, Kr',
    phrase: 'スコッチ(Sc) バ(Ti?※チタン) → ス(Sc) コッ(Ti) チ(V) 暴露(Cr) マン(Mn) 鉄(Fe) コ(Co) ニ(Ni) 銅(Cu) 亜鉛(Zn) が(Ga) ゲル(Ge) マンあっ(As) せん(Se) ブル(Br) クリ(Kr)',
    tip: 'Cr(3d⁵4s¹) と Cu(3d¹⁰4s¹) の例外電子配置、Zn(12族・典型)の位置が超重要。',
  },
  {
    title: '1族縦暗記（水素・アルカリ金属）',
    elements: 'H, Li, Na, K, Rb, Cs, Fr',
    phrase: 'エッチ(H) な リッチ(Li) な 母ちゃん(Na, K) が ルビー(Rb) せしめて(Cs) フランス(Fr) へ',
    tip: 'Hはアルカリ金属に入らない！他は1価陽イオンで水と激しく反応し強塩基。',
  },
  {
    title: '2族縦暗記（アルカリ土類金属）',
    elements: 'Be, Mg, Ca, Sr, Ba, Ra',
    phrase: 'ベッド(Be) に もぐ(Mg) って 彼女(Ca) する(Sr) バカ(Ba) ら(Ra)',
    tip: '新課程はBe〜Raすべてアルカリ土類金属。旧課程はCa〜Raのみ。',
  },
  {
    title: '13族〜16族 縦暗記',
    elements: '13:B,Al,Ga,In,Tl,Nh / 14:C,Si,Ge,Sn,Pb,Fl / 15:N,P,As,Sb,Bi / 16:O,S,Se,Te,Po',
    phrase: '13族：ボ(B) ク あ(Al) る が(Ga) い(In) て(Tl) 日本(Nh) ／ 14族：たん(C) けい(Si) げる(Ge) すず(Sn) なまり(Pb) ／ 15族：にっ(N) ぴ(P) あす(As) すべ(Sb) び(Bi) ／ 16族：おっ(O) さん(S) セ(Se) テレ(Te) ポ(Po)',
    tip: '14族Sn・Pb、13族Alの両性や半金属(B, Si, Ge, As, Sb, Te)の位置も縦に押さえよう。',
  },
  {
    title: '17族ハロゲン・18族貴ガス 縦暗記',
    elements: '17:F,Cl,Br,I,At,Ts / 18:He,Ne,Ar,Kr,Xe,Rn,Og',
    phrase: '17族：ふっ(F) くら(Cl) ブラジャー(Br) 愛(I) の あと(At) テネ(Ts) ／ 18族：変(He) 姉(Ne) ちゃん あ(Ar) る 暗(Kr) 闇で キセ(Xe) ラン(Rn) オガ(Og)',
    tip: '18族貴ガスはHeだけ最外殻2個、他は8個で「価電子数はすべて0」！',
  },
  {
    title: '炎色反応・両性・不動態・イオン化傾向',
    elements: '重要暗記フレーズ4選',
    phrase: '炎色：「リアカー(Li赤) なき(Na黄) K村(K紫) 動力(Cu緑) 借りよう(Ca橙) とする(Sr紅) もくれない 馬力(Ba黄緑)」 ／ 両性：「ああ(Al) すん(Sn) なり(Pb) 亜鉛(Zn)」 ／ 不動態：「鉄(Fe) ある(Al) ニッケル(Ni) クロム(Cr)」 ／ イオン化：「貸そう(K) かな(Ca,Na) まあ(Mg) あ(Al) て(Zn) に(Fe) す(Sn) な(Pb) ひ(H₂) ど(Cu) す(Hg) ぎる(Ag) 借(Pt) 金(Au)」',
    tip: 'イオン化傾向でNiを「あてに(Ni)」と混ぜて覚える版も有効！',
  },
  {
    title: 'ランタノイド (57〜71) 縦横暗記',
    elements: 'La, Ce, Pr, Nd, Pm, Sm, Eu, Gd, Tb, Dy, Ho, Er, Tm, Yb, Lu',
    phrase: 'ランタ(La) ん セ(Ce) ル プロ(Pr) ンド(Nd) プム(Pm) サム(Sm) ユウ(Eu) ガド(Gd) テル(Tb) ジス(Dy) ホル(Ho) エル(Er) ツム(Tm) イッテル(Yb) ルテ(Lu)！「らんせぷねぷさゆがてじほえついーる」',
    tip: 'すべて3族第6周期。Gd(4f⁷5d¹6s²)例外とランタノイド収縮がポイント。',
  },
];

export const FLASHCARD_DECKS = [
  { id: 'elem-1-20', title: '1〜20番（化学基礎・基本）', desc: '水兵リーベの最重要20元素', filter: (el) => el.z <= 20 },
  { id: 'elem-1-36', title: '1〜36番（第4周期まで）', desc: '典型元素＋第4周期遷移金属まで完全暗記', filter: (el) => el.z <= 36 },
  { id: 'typical', title: '典型元素 (1, 2, 12〜18族)', desc: '高校化学準拠の典型元素すべて', filter: (el) => el.isTypical },
  { id: 'transition', title: '遷移元素 (3〜11族)', desc: 'dブロック・fブロック遷移金属', filter: (el) => !el.isTypical },
  { id: 'alkali-earth', title: '1族・2族 (アルカリ/アルカリ土類)', desc: '反応性と新旧課程の違いを確認', filter: (el) => el.group === 1 || el.group === 2 },
  { id: 'halogen-noble', title: '17族ハロゲン・18族貴ガス', desc: '酸化力・単体の色・価電子数0', filter: (el) => el.group === 17 || el.group === 18 },
  { id: 'lanthanide-actinide', title: 'ランタノイド＆アクチノイド', desc: 'fブロック30元素(57〜71, 89〜103)', filter: (el) => el.category === 'lanthanide' || el.category === 'actinide' },
  { id: 'all-118', title: '全118元素 完全制覇', desc: 'Z=1 水素 〜 Z=118 オガネソンまで全元素', filter: () => true },
  { id: 'flame-colors', title: '炎色反応・イオン/沈殿の色', desc: '受験で落としてはいけない視覚カラー暗記', special: 'colors' },
  { id: 'compounds-bonding', title: '化合物の立体形状・結合方法', desc: '分子・錯イオン・結晶の結合と立体構造', special: 'compounds' },
  { id: 'weak-cards', title: '要復習（苦手）カード', desc: '「もう一度」と記録したカードの集中演習', special: 'weak' },
];

export const SPECIAL_COLOR_CARDS = [
  { id: 'col-li', front: 'Li⁺ の炎色反応は？', back: '赤色（深紅・670.8 nm）', sub: '「リアカー(Li・赤)」／流動パラフィン保存' },
  { id: 'col-na', front: 'Na⁺ の炎色反応は？', back: '黄色（589 nm・D線）', sub: '「なき(Na・黄)」／強いためKの観察時はコバルトガラス使用' },
  { id: 'col-k', front: 'K⁺ の炎色反応は？', back: '赤紫色（淡紫）', sub: '「K村(K・紫)」／青色コバルトガラスを通して観察' },
  { id: 'col-cu', front: 'Cu²⁺ の炎色反応は？', back: '青緑色', sub: '「動力(Cu・緑)」' },
  { id: 'col-ca', front: 'Ca²⁺ の炎色反応は？', back: '橙赤色', sub: '「借りよう(Ca・橙)」' },
  { id: 'col-sr', front: 'Sr²⁺ の炎色反応は？', back: '紅色（深赤色）', sub: '「とする(Sr・紅)」／赤色花火' },
  { id: 'col-ba', front: 'Ba²⁺ の炎色反応は？', back: '黄緑色', sub: '「馬力(Ba・黄緑)」／緑色花火' },
  { id: 'col-agcl', front: 'AgCl / AgBr / AgI の沈殿色と NH₃水への溶解性は？', back: 'AgCl(白・溶ける) / AgBr(淡黄・微溶) / AgI(黄・溶けない)', sub: 'AgFだけは水に易溶！' },
  { id: 'col-fe', front: 'Fe²⁺ と Fe³⁺ に K₃/K₄/SCN⁻ を加えた反応は？', back: 'Fe²⁺+K₃[Fe(CN)₆]→濃青沈殿 ／ Fe³⁺+K₄[Fe(CN)₆]→濃青沈殿 ／ Fe³⁺+KSCN→血赤色溶液', sub: 'Fe(OH)₂は緑白、Fe(OH)₃は赤褐色沈殿' },
  { id: 'col-zns', front: 'ZnS / CdS / CuS / MnS / Sb₂S₃ の沈殿色は？', back: 'ZnS(白：塩基性) / CdS(黄：酸性) / CuS(黒) / MnS(淡桃) / Sb₂S₃(橙)', sub: '硫化物沈殿の色の違いは第2・第4属系統分離の肝！' },
  { id: 'col-cu-nh3', front: 'Cu²⁺水溶液に過剰のNH₃水を加えると何色・何形？', back: '深青色（濃青色）の平面正方形錯イオン [Cu(NH₃)₄]²⁺', sub: 'Zn²⁺は過剰NH₃で無色・正四面体 [Zn(NH₃)₄]²⁺' },
  { id: 'col-cr', front: 'CrO₄²⁻ と Cr₂O₇²⁻ の色と液性関係は？', back: '塩基性：黄色 CrO₄²⁻ ⇄ 酸性：赤橙色 Cr₂O₇²⁻（還元されると緑色 Cr³⁺）', sub: 'BaCrO₄・PbCrO₄は黄色、Ag₂CrO₄は赤褐色沈殿' },
  { id: 'col-co', front: '塩化コバルト紙の色の変化は？', back: '乾燥時：青色 → 水分を吸収すると赤桃色', sub: 'CuSO₄無水物は 白色 → 水和で青色' },
];

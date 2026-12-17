/**
 * 無機化学・化学基礎 完全マスターガイド用データベース
 * 元素記号クリックで直接3Dラボへ飛べる構造化データ
 */

export const GUIDE_SECTIONS = [
  { id: 'classification', label: '1. 族・分類・新旧課程' },
  { id: 'periodicity', label: '2. 周期律・沸点異常' },
  { id: 'bonding', label: '3. 化学結合・立体・結晶格子' },
  { id: 'reactivity', label: '4. 同素体・炎色・イオン化傾向' },
  { id: 'analysis', label: '5. 沈殿・錯イオン・系統分離' },
  { id: 'gases-industry', label: '6. 気体製法・乾燥剤・工業製法' },
];

export const FUNDAMENTAL_COMPARISONS = [
  {
    pair: '元素 vs 単体',
    leftTitle: '元素（Element）',
    leftDesc: '物質を構成する基本的な「成分・原子の種類」（抽象的概念）。原子番号（陽子数）で決まる。',
    leftExamples: '「地殻中に酸素が47%含まれる」「水は水素と酸素からなる」「牛乳のカルシウム」',
    rightTitle: '単体（Simple substance）',
    rightDesc: '1種類の元素だけからできている「実際の物質・純物質」。',
    rightExamples: '「水素(H₂)はよく燃える」「酸素(O₂)とオゾン(O₃)は同素体」「水銀は常温で液体の単体」',
  },
  {
    pair: '同位体 vs 同素体',
    leftTitle: '同位体（アイソトープ Isotope）',
    leftDesc: '「原子番号（陽子数）が同じで、質量数（中性子数）が異なる原子」どうしの関係。化学的性質はほぼ同じ！',
    leftExamples: '¹²C, ¹³C, ¹⁴C（放射性同位体） ／ ¹H, ²H(D), ³H(T) ／ ³⁵Cl, ³⁷Cl',
    rightTitle: '同素体（アロトロープ Allotrope）',
    rightDesc: '「同じ元素からなる単体で、原子の配列・結合様式・分子構造が異なる物質」どうしの関係。化学的・物理的性質が異なる！',
    rightExamples: 'S（斜方・単斜・ゴム状硫黄）、C（ダイヤ・黒鉛・フラーレン）、O（O₂・O₃）、P（黄リン・赤リン）＝ SCOP！',
  },
  {
    pair: '典型元素 vs 遷移元素（12族注記）',
    leftTitle: '典型元素（1, 2, 12〜18族）',
    leftDesc: '最外殻のs・p軌道に順に電子が入るため、同族（縦列）の化学的性質がよく一致し、価電子数が1〜7, 0と規則的に変化。化合物やイオンは無色が多い。',
    leftExamples: '1族(H, Li, Na, K), 2族(Be〜Ba), 12族(Zn, Cd, Hg ※高校準拠), 13〜18族(B, C, N, O, F, Ne…)',
    rightTitle: '遷移元素（3〜11族）',
    rightDesc: '内側のd軌道やf軌道に電子が入るため最外殻電子数が1〜2個で横の周期の元素どうしも性質が似る。すべて金属で、複数の酸化数・有色イオン・錯イオン・触媒となる！',
    rightExamples: 'Sc〜Cu, Y〜Ag, La〜Au, ランタノイド・アクチノイド（注：大学化学ではdブロックとして12族も含めることがある）',
  },
];

export const ALKALINE_EARTH_COMPARISON = [
  { property: '該当元素', newCur: '2族すべて：Be, Mg, Ca, Sr, Ba, Ra', oldCur: 'Ca, Sr, Ba, Ra のみ（Be, Mgは別枠）' },
  { property: '常温の水との反応', newCur: 'Be・Mgは反応せず（Mgは熱水と反応）、Ca〜Raは常温水と反応しH₂発生', oldCur: 'すべて常温の水と反応してH₂発生し塩基性を示す' },
  { property: '炎色反応', newCur: 'Be・Mgは炎色反応なし。Ca(橙赤), Sr(紅), Ba(黄緑)', oldCur: 'すべて特有の炎色反応を示す' },
  { property: '硫酸塩(MSO₄)の水溶性', newCur: 'BeSO₄, MgSO₄は水に易溶。CaSO₄〜RaSO₄は難溶〜不溶', oldCur: 'すべて水に難溶〜不溶（BaSO₄・CaSO₄など）' },
  { property: '水酸化物の塩基性・両性', newCur: 'Be(OH)₂は両性、Mg(OH)₂は難溶弱塩基、Ca(OH)₂〜Ba(OH)₂は強塩基', oldCur: 'すべて強塩基性（水酸化物は下ほど溶解度・強さ増大）' },
];

export const SPECIAL_GROUPS_SUMMARY = [
  { title: 'アルカリ金属（1族-H）', elements: [3, 11, 19, 37, 55, 87], points: '価電子1 → +1価陽イオン。非常に柔らかく密度小（Li, Na, Kは水に浮く）。水と激しく反応しH₂発生＋強塩基性。Liは流動パラフィン保存、Na・Kは石油保存。' },
  { title: 'ハロゲン（17族）', elements: [9, 17, 35, 53, 85, 117], points: '価電子7 → -1価陰イオン。単体は二原子分子 X₂。F₂(淡黄気)→Cl₂(黄緑気)→Br₂(赤褐液)→I₂(黒紫固・昇華)。酸化力は F₂>Cl₂>Br₂>I₂。HFだけ弱酸・ガラス侵食、AgFだけ水に易溶。' },
  { title: '貴ガス（18族・旧称希ガス）', elements: [2, 10, 18, 36, 54, 86, 118], points: '現行課程では「貴ガス」に名称統一。最外殻電子はHeが2、他は8で「価電子数0」。すべて単原子分子気体（Ogを除く）。極めて安定だがXe, Kr, Rnはフッ化物を作る。' },
  { title: '両性元素（ああすんなり）', elements: [13, 30, 50, 82, 4], points: '「ああ(Al) すん(Sn) なり(Pb) 亜鉛(Zn)」＋Be。単体・酸化物・水酸化物が酸にも強塩基(NaOH過剰)にも溶ける！過剰NH₃水にはZnだけ溶け([Zn(NH₃)₄]²⁺)、Alは不溶。' },
  { title: '不動態を作る金属', elements: [26, 13, 28, 24, 27], points: 'Fe, Al, Ni, Cr（条件によりCo）。冷・濃硝酸(HNO₃)に浸すと表面に極めて緻密な酸化物被膜ができて反応が止まる！※希硝酸や塩酸には普通に溶ける。' },
  { title: '半金属（メタロイド）', elements: [5, 14, 32, 33, 51, 52], points: 'B, Si, Ge, As, Sb, Te。金属と非金属の中間性質で、高温になるほど電気伝導率が増す半導体特性を示す（Si, Ge, GaAs等）。' },
  { title: '希土類・白金族・貨幣金属', elements: [21, 39, 57, 60, 44, 45, 46, 76, 77, 78, 29, 47, 79], points: '希土類(17元素)＝Sc, Y ＋ La〜Lu。白金族(6元素)＝Ru, Rh, Pd, Os, Ir, Pt。貨幣金属(11族)＝Cu, Ag, Au（展延性・導電性・耐食性最高峰）。' },
];

export const HYDRIDE_BOILING_SERIES = [
  { group: '14族 (無極性正四面体)', color: '#64748B', points: [{ formula: 'CH4', period: 2, bp: -161.5 }, { formula: 'SiH4', period: 3, bp: -111.9 }, { formula: 'GeH4', period: 4, bp: -88.5 }, { formula: 'SnH4', period: 5, bp: -52.0 }] },
  { group: '15族 (NH₃が水素結合で突出)', color: '#2563EB', points: [{ formula: 'NH3', period: 2, bp: -33.3 }, { formula: 'PH3', period: 3, bp: -87.7 }, { formula: 'AsH3', period: 4, bp: -62.5 }, { formula: 'SbH3', period: 5, bp: -17.1 }] },
  { group: '16族 (H₂Oが水素結合で突出)', color: '#DC2626', points: [{ formula: 'H2O', period: 2, bp: 100.0 }, { formula: 'H2S', period: 3, bp: -60.3 }, { formula: 'H2Se', period: 4, bp: -41.3 }, { formula: 'H2Te', period: 5, bp: -2.2 }] },
  { group: '17族 (HFが水素結合で突出)', color: '#16A34A', points: [{ formula: 'HF', period: 2, bp: 19.5 }, { formula: 'HCl', period: 3, bp: -85.1 }, { formula: 'HBr', period: 4, bp: -66.8 }, { formula: 'HI', period: 5, bp: -35.4 }] },
];

export const PERIODIC_TREND_RULES = [
  { title: '原子半径（希ガス除く）', rule: '同周期：左→右で減少（核電荷↑により最外殻が引き寄せられる）／ 同族：上→下で増加（電子殻数が増える）', exceptions: 'ランタノイド収縮により第5周期(Zr)と第6周期(Hf)の半径がほぼ同じ！' },
  { title: '等電子イオン半径', rule: '電子数が同じイオンどうしでは、陽子数(原子番号Z)が大きいほど半径が小さくなる！', exceptions: '10電子(Ne型)：N³⁻ > O²⁻ > F⁻ > Na⁺ > Mg²⁺ > Al³⁺ ／ 18電子(Ar型)：S²⁻ > Cl⁻ > K⁺ > Ca²⁺' },
  { title: '第1イオン化エネルギー', rule: '気体原子から電子1個奪うのに必要な最小エネルギー。同周期：左→右で増加（18族貴ガスが極大、1族アルカリ金属が極小）', exceptions: '2族(Be, Mg) > 13族(B, Al)（s閉殻安定）、15族(N, P) > 16族(O, S)（p半閉殻安定）の小逆転あり！' },
  { title: '電子親和力', rule: '中性原子が電子1個受け取り1価陰イオンになるときの放出エネルギー。17族ハロゲンが極大！', exceptions: '全元素最大は F ではなく「塩素 Cl (349 kJ/mol)」！（Fは小さく電子間反発が大きいため）' },
  { title: '電気陰性度（ポーリング）', rule: '共有電子対を引き寄せる強さ（貴ガスには通常定義なし）。右上ほど大きく、左下ほど小さい。', exceptions: '最大：F (3.98) > O (3.44) > Cl (3.16) ≈ N (3.04) ／ 安定最小：Cs (0.79)。C(2.55)とH(2.20)の差は小さくC-Hはほぼ無極性。' },
  { title: '第3周期酸化物の酸塩基性', rule: 'Na₂O(強塩基性) → MgO(弱塩基性) → Al₂O₃(両性) → SiO₂ → P₄O₁₀ → SO₃ → Cl₂O₇(強酸性)', exceptions: '左の金属酸化物ほどイオン性・塩基性、右の非金属酸化物ほど共有性・酸性！' },
];

export const FOUR_CRYSTAL_TYPES = [
  { type: 'イオン結晶', particles: '陽イオン・陰イオン', bond: 'イオン結合（静電気力）', melting: '高い（600〜2800℃）', hardness: '硬いが劈開方向への衝撃で脆く割れる', conductivity: '固体：× ／ 融解液・水溶液：○', examples: 'NaCl, CsCl, CaF₂, MgO, CaCO₃' },
  { type: '金属結晶', particles: '金属陽イオン・自由電子', bond: '金属結合', melting: '幅広い（Hg:-39℃ 〜 W:3422℃）', hardness: '展性・延性があり光沢を持つ', conductivity: '固体・液体ともに○（自由電子）', examples: 'Na, Fe, Cu, Al, Au, W, 合金' },
  { type: '分子結晶', particles: '分子', bond: '分子間力（ファンデルワールス力・水素結合）', melting: '低い（室温〜300℃・昇華性多い）', hardness: '柔らかく砕けやすい', conductivity: '固体・液体ともに×（例外：酸の電離水溶液）', examples: '氷(H₂O), ドライアイス(CO₂), I₂, S₈, C₆₀, ナフタレン' },
  { type: '共有結合結晶', particles: '非金属・半金属原子', bond: '共有結合の3次元網目（共有結合）', melting: '極めて高い（1700〜4000℃）', hardness: '極めて硬い（例外：黒鉛は層間が軟らかい）', conductivity: '通常×（例外：黒鉛はπ電子で○、Siは半導体）', examples: 'ダイヤモンド(C), 黒鉛(C), Si, SiO₂, SiC' },
];

export const METAL_LATTICE_FORMULAS = [
  { name: '単純立方格子 (sc)', coord: '6', atomsPerCell: '1個 (8×1/8)', relation: 'a = 2r', packing: '約 52% (π/6)', examples: 'α-Po（ポロニウムのみ！）' },
  { name: '体心立方格子 (bcc)', coord: '8', atomsPerCell: '2個 (1 + 8×1/8)', relation: '√3 a = 4r', packing: '約 68% (√3π/8)', examples: 'Li, Na, K, Rb, Cs, Ba, Fe(α), Cr, W, Mo' },
  { name: '面心立方格子 (fcc)', coord: '12', atomsPerCell: '4個 (6×1/2 + 8×1/8)', relation: '√2 a = 4r', packing: '約 74% (√2π/6)', examples: 'Cu, Ag, Au, Al, Pb, Pt, Ni, Ca, Fe(γ)' },
  { name: '六方最密構造 (hcp)', coord: '12', atomsPerCell: '2個(単位胞) / 6個(六角柱)', relation: 'a = 2r (c = √(8/3)a)', packing: '約 74%（fccと同値）', examples: 'Mg, Zn, Be, Ti, Co, Cd, Sc, Zr, ランタノイド多数' },
  { name: 'NaCl型イオン格子', coord: '陽6 : 陰6', atomsPerCell: '各4個 (計4組)', relation: 'a = 2(r⁺ + r⁻)', packing: 'r⁺/r⁻ ≈ 0.414〜0.732', examples: 'NaCl, KCl, NaH, MgO, CaO, AgCl, AgBr' },
  { name: 'CsCl型イオン格子', coord: '陽8 : 陰8', atomsPerCell: '各1個 (計1組)', relation: '√3 a = 2(r⁺ + r⁻)', packing: 'r⁺/r⁻ > 0.732', examples: 'CsCl, CsBr, TlCl' },
  { name: 'ZnS型(閃亜鉛鉱)格子', coord: '陽4 : 陰4', atomsPerCell: '各4個 (計4組)', relation: '√3 a = 4(r⁺ + r⁻)', packing: 'r⁺/r⁻ ≈ 0.225〜0.414', examples: 'ZnS, AgI, CuCl, SiC, GaAs' },
];

export const VSEPR_GEOMETRY_TABLE = [
  { pairs: '結合2・非共有0', shape: '直線形 (180°)', polarity: '対称なら無極性', examples: 'CO₂, BeCl₂(気), C₂H₂, HCN(極性), [Ag(NH₃)₂]⁺' },
  { pairs: '結合3・非共有0', shape: '正三角形平面 (120°)', polarity: '対称なら無極性', examples: 'BF₃, SO₃, CO₃²⁻, NO₃⁻, C₂H₄(平面)' },
  { pairs: '結合2・非共有1〜2', shape: '折れ線形 (104.5°〜134°)', polarity: '極性分子', examples: 'H₂O(104.5°, LP2), H₂S(92°, LP2), O₃(116.8°, LP1), SO₂(119.5°, LP1)' },
  { pairs: '結合4・非共有0', shape: '正四面体形 (109.5°)', polarity: '対称なら無極性', examples: 'CH₄, CCl₄, SiH₄, NH₄⁺, SO₄²⁻, MnO₄⁻, [Zn(NH₃)₄]²⁺' },
  { pairs: '結合3・非共有1', shape: '三角錐形 (93°〜107°)', polarity: '極性分子', examples: 'NH₃(107.3°), PH₃(93.5°), H₃O⁺, ClO₃⁻' },
  { pairs: '結合4・非共有2(またはd⁹/d⁸錯体)', shape: '平面正方形 (90°)', polarity: '対称無極性 / cis体極性', examples: 'XeF₄(無極性), [Cu(NH₃)₄]²⁺, [PtCl₂(NH₃)₂](シスプラチン)' },
  { pairs: '結合6・非共有0', shape: '正八面体形 (90°)', polarity: '対称なら無極性', examples: 'SF₆, UF₆, [Fe(CN)₆]⁴⁻, [Co(NH₃)₆]³⁺, [Al(H₂O)₆]³⁺' },
];

export const SCOP_ALLOTROPES = [
  {
    elementZ: 16,
    name: 'S（硫黄）',
    forms: [
      { name: '斜方硫黄 (S₈)', state: '黄色塊状結晶（常温安定）', cs2: '溶ける (○)', note: '王冠型8員環分子。密度2.07、融点112.8℃。' },
      { name: '単斜硫黄 (S₈)', state: '黄色針状結晶（95.5℃以上安定）', cs2: '溶ける (○)', note: '王冠型S₈分子の並び方が異なる。常温放置で斜方硫黄に戻る。' },
      { name: 'ゴム状硫黄 (Sₓ)', state: '黒褐色ゴム弾性体（非晶質）', cs2: '溶けない (×)', note: '200℃以上の溶融硫黄を冷水で急冷。らせん鎖状高分子。' },
    ],
  },
  {
    elementZ: 6,
    name: 'C（炭素）',
    forms: [
      { name: 'ダイヤモンド', state: '無色透明・正八面体結晶', cs2: '不溶 (×)', note: 'sp³正四面体共有結合結晶。極めて硬く電気不導体。' },
      { name: '黒鉛（グラファイト）', state: '黒色鱗片状結晶', cs2: '不溶 (×)', note: 'sp²平面六角シート積層共有結合結晶。層内π電子で電気伝導性あり！' },
      { name: 'フラーレン (C₆₀)', state: '黒褐色固体（分子結晶）', cs2: '有機溶媒に○', note: 'サッカーボール状60原子分子。五員環12＋六員環20。' },
    ],
  },
  {
    elementZ: 8,
    name: 'O（酸素）',
    forms: [
      { name: '酸素 (O₂)', state: '無色無臭気体（液体淡青・常磁性）', cs2: '—', note: '二重結合性(常磁性不対電子2個)。空気の21%。' },
      { name: 'オゾン (O₃)', state: '淡青色・特異臭・有毒気体', cs2: '—', note: '折れ線形(116.8°)。強い酸化力で殺菌・KIデンプン紙青変。' },
    ],
  },
  {
    elementZ: 15,
    name: 'P（リン）',
    forms: [
      { name: '黄リン (P₄)', state: '淡黄色ろう状固体（猛毒）', cs2: '溶ける (○)', note: '正四面体分子(結合角60°)。約34℃で自然発火するため水中に保存！' },
      { name: '赤リン (Pₙ)', state: '暗赤色粉末（ほぼ無毒）', cs2: '溶けない (×)', note: 'P₄が鎖状に重合した高分子。安定でマッチ箱側薬に利用。' },
    ],
  },
];

export const FLAME_COLORS_LIST = [
  { z: 3, symbol: 'Li', colorName: '赤色（深紅）', hex: '#EF4444', wl: '670.8 nm', tip: 'リアカー (Li赤)' },
  { z: 11, symbol: 'Na', colorName: '黄色（D線）', hex: '#F59E0B', wl: '589.3 nm', tip: 'なき (Na黄) ※非常に強い' },
  { z: 19, symbol: 'K', colorName: '赤紫色（淡紫）', hex: '#C026D3', wl: '766.5 / 404 nm', tip: 'K村 (K紫) ※コバルトガラス越し' },
  { z: 29, symbol: 'Cu', colorName: '青緑色', hex: '#10B981', wl: '510〜520 nm', tip: '動力 (Cu緑)' },
  { z: 20, symbol: 'Ca', colorName: '橙赤色', hex: '#EA580C', wl: '622 nm', tip: '借りよう (Ca橙)' },
  { z: 38, symbol: 'Sr', colorName: '紅色（深赤）', hex: '#E11D48', wl: '650 nm', tip: 'とする (Sr紅) ※花火の赤' },
  { z: 56, symbol: 'Ba', colorName: '黄緑色', hex: '#84CC16', wl: '524.2 nm', tip: '馬力 (Ba黄緑) ※花火の緑' },
];

export const IONIZATION_SERIES = [
  { symbol: 'K', z: 19, air: '室温で速やかに酸化', water: '冷水と激しく反応(H₂)', acid: '爆発的反応', note: '石油保存' },
  { symbol: 'Ca', z: 20, air: '室温で酸化', water: '冷水と反応(H₂)', acid: '激しく反応', note: '石灰水Ca(OH)₂' },
  { symbol: 'Na', z: 11, air: '室温で速やかに酸化', water: '冷水と激しく反応(H₂)', acid: '爆発的反応', note: '石油保存' },
  { symbol: 'Mg', z: 12, air: '加熱で白光燃焼', water: '熱水と反応(H₂)', acid: '希酸に溶けH₂発生', note: 'CO₂中でも燃焼' },
  { symbol: 'Al', z: 13, air: '酸化被膜で保護', water: '高温水蒸気と反応', acid: '希酸・強塩基に溶解', note: '両性・冷濃HNO₃不動態' },
  { symbol: 'Zn', z: 30, air: '加熱で燃焼(ZnO)', water: '高温水蒸気と反応', acid: '希酸・強塩基に溶解', note: '両性・トタン' },
  { symbol: 'Fe', z: 26, air: '湿気で赤さび', water: '赤熱＋水蒸気と反応', acid: '希酸に溶けFe²⁺+H₂', note: '冷濃HNO₃で不動態' },
  { symbol: 'Ni', z: 28, air: '安定・加熱酸化', water: '高温水蒸気と微反応', acid: '希酸に徐々に溶解', note: '冷濃HNO₃で不動態' },
  { symbol: 'Sn', z: 50, air: '加熱酸化', water: '反応しない', acid: '塩酸・強塩基に溶解', note: '両性・ブリキ' },
  { symbol: 'Pb', z: 82, air: '表面に酸化膜', water: '反応しない', acid: '希HCl・希H₂SO₄には被膜で不溶！HNO₃可', note: '両性・鉛蓄電池' },
  { symbol: 'H₂', z: 1, air: '基準 (0.00 V)', water: '—', acid: '—', note: 'これより右は希塩酸・希硫酸に溶けない！' },
  { symbol: 'Cu', z: 29, air: '加熱で黒色CuO', water: '反応しない', acid: '酸化力ある酸(HNO₃, 熱濃H₂SO₄)に溶解', note: '青緑炎色' },
  { symbol: 'Hg', z: 80, air: '加熱で赤色HgO', water: '反応しない', acid: 'HNO₃・熱濃H₂SO₄に溶解', note: '常温液体・アマルガム' },
  { symbol: 'Ag', z: 47, air: 'ほとんど酸化しない', water: '反応しない', acid: 'HNO₃・熱濃H₂SO₄に溶解', note: '電気伝導度No.1' },
  { symbol: 'Pt', z: 78, air: '酸化しない', water: '反応しない', acid: '王水(濃HCl3:濃HNO₃1)にのみ溶解', note: '触媒・電極' },
  { symbol: 'Au', z: 79, air: '全く酸化しない', water: '反応しない', acid: '王水にのみ溶解([AuCl₄]⁻)', note: '展延性No.1' },
];

export const PRECIPITATION_MATRIX = [
  { ion: 'Ag+', z: 47, cl: 'AgCl (白) ※NH₃可溶', so4: 'Ag₂SO₄ (濃いと白)', naohSmall: 'Ag₂O (褐色)', naohExcess: '溶けない (×)', nh3Excess: '[Ag(NH₃)₂]⁺ (無色可溶)', h2sAcid: 'Ag₂S (黒)', h2sBase: 'Ag₂S (黒)' },
  { ion: 'Pb2+', z: 82, cl: 'PbCl₂ (白) ※熱湯可溶', so4: 'PbSO₄ (白)', naohSmall: 'Pb(OH)₂ (白)', naohExcess: '[Pb(OH)₄]²⁻ (無色可溶)', nh3Excess: '溶けない (×)', h2sAcid: 'PbS (黒)', h2sBase: 'PbS (黒)' },
  { ion: 'Cu2+', z: 29, cl: '—', so4: '—', naohSmall: 'Cu(OH)₂ (青白)', naohExcess: '溶けない (×)', nh3Excess: '[Cu(NH₃)₄]²⁺ (深青色可溶)', h2sAcid: 'CuS (黒)', h2sBase: 'CuS (黒)' },
  { ion: 'Fe2+', z: 26, cl: '—', so4: '—', naohSmall: 'Fe(OH)₂ (緑白)', naohExcess: '溶けない (×)', nh3Excess: '溶けない (×)', h2sAcid: '沈殿しない (×)', h2sBase: 'FeS (黒)' },
  { ion: 'Fe3+', z: 26, cl: '—', so4: '—', naohSmall: 'Fe(OH)₃ (赤褐)', naohExcess: '溶けない (×)', nh3Excess: '溶けない (×)', h2sAcid: 'S↓(白濁・Fe²⁺へ還元)', h2sBase: 'FeS/Fe₂S₃ (黒)' },
  { ion: 'Al3+', z: 13, cl: '—', so4: '—', naohSmall: 'Al(OH)₃ (白ゲル)', naohExcess: '[Al(OH)₄]⁻ (無色可溶)', nh3Excess: '溶けない (×)！', h2sAcid: '沈殿しない (×)', h2sBase: 'Al(OH)₃ (白)' },
  { ion: 'Zn2+', z: 30, cl: '—', so4: '—', naohSmall: 'Zn(OH)₂ (白ゲル)', naohExcess: '[Zn(OH)₄]²⁻ (無色可溶)', nh3Excess: '[Zn(NH₃)₄]²⁺ (無色可溶)！', h2sAcid: '沈殿しない (×)', h2sBase: 'ZnS (白色)！' },
  { ion: 'Ca2+', z: 20, cl: '—', so4: 'CaSO₄ (やや溶けにくい白)', naohSmall: '濃いとCa(OH)₂ (白)', naohExcess: '溶けない (×)', nh3Excess: '沈殿しにくい', h2sAcid: '沈殿しない (×)', h2sBase: '沈殿しない (×)' },
  { ion: 'Ba2+', z: 56, cl: '—', so4: 'BaSO₄ (白・酸に不溶)！', naohSmall: '—', naohExcess: '—', nh3Excess: '—', h2sAcid: '沈殿しない (×)', h2sBase: '沈殿しない (×)' },
];

export const COMPLEX_IONS_LIST = [
  { formula: '[Ag(NH3)2]+', name: 'ジアンミン銀(I)イオン', coord: '2配位', shape: '直線形 (180°)', color: '無色', note: '銀鏡反応・AgCl/Ag₂OのNH₃水溶解' },
  { formula: '[Ag(S2O3)2]3-', name: 'ビス(チオスルファト)銀(I)酸イオン', coord: '2配位', shape: '直線形 (180°)', color: '無色', note: '写真フィルム定着反応(AgBr, AgIも溶解)' },
  { formula: '[Cu(NH3)4]2+', name: 'テトラアンミン銅(II)イオン', coord: '4配位', shape: '平面正方形 (90°)', color: '深青色（濃青色）', note: 'Cu(OH)₂+過剰NH₃・シュバイツァー試薬' },
  { formula: '[PtCl2(NH3)2]', name: 'ジアンミンジクロリド白金(II)', coord: '4配位', shape: '平面正方形 (90°)', color: '黄色(cis体)', note: '幾何異性体(シス-トランス)あり・抗がん剤シスプラチン' },
  { formula: '[Zn(NH3)4]2+', name: 'テトラアンミン亜鉛(II)イオン', coord: '4配位', shape: '正四面体形 (109.5°)', color: '無色', note: 'Cu錯体との形状・色比較超頻出！' },
  { formula: '[Al(OH)4]-', name: 'テトラヒドロキシドアルミン酸イオン', coord: '4配位', shape: '正四面体形 (109.5°)', color: '無色', note: '両性AlのNaOH過剰溶解形態' },
  { formula: '[Zn(OH)4]2-', name: 'テトラヒドロキシド亜鉛(II)酸イオン', coord: '4配位', shape: '正四面体形 (109.5°)', color: '無色', note: '両性ZnのNaOH過剰溶解形態' },
  { formula: '[Fe(CN)6]4-', name: 'ヘキサシアニド鉄(II)酸イオン', coord: '6配位', shape: '正八面体形 (90°)', color: '淡黄色', note: 'Fe³⁺の検出で濃青色沈殿(ベルリン青)' },
  { formula: '[Fe(CN)6]3-', name: 'ヘキサシアニド鉄(III)酸イオン', coord: '6配位', shape: '正八面体形 (90°)', color: '黄〜橙', note: 'Fe²⁺の検出で濃青色沈殿(ターンブル青)' },
  { formula: '[Fe(SCN)(H2O)5]2+', name: 'ペンタアクアチオシアナト鉄(III)イオン', coord: '6配位', shape: '正八面体形 (90°)', color: '血赤色', note: 'KSCNによるFe³⁺の超鋭敏検出反応' },
];

export const SYSTEMATIC_SEPARATION_STEPS = [
  { group: '第1属 (Ag⁺, Pb²⁺, Hg₂²⁺)', reagent: '冷・希塩酸 (HCl) を加える', result: 'AgCl(白), PbCl₂(白), Hg₂Cl₂(白) が沈殿 → 熱水でPb²⁺のみ抽出(K₂CrO₄で黄沈PbCrO₄)。残渣にNH₃水→Ag⁺は[Ag(NH₃)₂]⁺で溶け、Hg₂Cl₂は黒変！' },
  { group: '第2属 (Cu²⁺, Cd²⁺, Hg²⁺)', reagent: '第1属ろ液(酸性)に H₂S を通じる', result: 'CuS(黒), CdS(黄), HgS(黒) が沈殿（※塩酸残渣のPb²⁺があればPbS黒もここ）。ろ過後、希HNO₃にCuSのみ溶け青色溶液に。' },
  { group: '第3属 (Fe³⁺, Al³⁺, Cr³⁺)', reagent: 'H₂Sを煮沸除去＋HNO₃でFe²⁺→Fe³⁺酸化後、NH₄Cl + 過剰NH₃水', result: 'Fe(OH)₃(赤褐), Al(OH)₃(白) が沈殿（Zn²⁺はNH₄Cl-NH₃緩衝で残る！）。過剰NaOHでAlのみ[Al(OH)₄]⁻へ溶離！' },
  { group: '第4属 (Zn²⁺, Mn²⁺, Ni²⁺, Co²⁺)', reagent: '塩基性ろ液に再び H₂S を通じる', result: 'ZnS(白), MnS(淡桃), NiS(黒), CoS(黒) が沈殿。ZnSは希HClに溶け、煮沸後NaOH過剰→H₂Sで白色ZnS再確認。' },
  { group: '第5属 (Ca²⁺, Ba²⁺, Sr²⁺)', reagent: 'ろ液に (NH₄)₂CO₃ を加える（または希H₂SO₄/K₂CrO₄）', result: 'CaCO₃(白), BaCO₃(白), SrCO₃(白) が沈殿。酢酸に溶かしK₂CrO₄でBaCrO₄(黄)を分離、Ca²⁺は炎色橙赤や(NH₄)₂C₂O₄白沈で確認。' },
  { group: '第6属 (Na⁺, K⁺, Mg²⁺)', reagent: '最後まで沈殿せずろ液に残る', result: 'Na⁺(黄炎色)、K⁺(赤紫炎色：コバルトガラス越し)、Mg²⁺はNH₃+Na₂HPO₄でMgNH₄PO₄白色沈殿。' },
];

export const GAS_PREPARATIONS = [
  { formula: 'H2', name: '水素', eq: 'Zn + H2SO4(希) -> ZnSO4 + H2↑', collect: '水上置換', drying: 'すべて可 (濃H₂SO₄ / CaCl₂ / ソーダ石灰)', nature: '中性・無色無臭・可燃性', detect: 'マッチでポンと音を出して燃え水滴生成' },
  { formula: 'O2', name: '酸素', eq: '2H2O2 -> 2H2O + O2↑ (MnO₂触媒)', collect: '水上置換', drying: 'すべて可', nature: '中性・無色無臭・助燃性', detect: '火のついた線香を激しく燃やす' },
  { formula: 'Cl2', name: '塩素', eq: 'MnO2 + 4HCl(濃) -> MnCl2 + Cl2↑ + 2H2O (加熱)', collect: '下方置換', drying: '濃硫酸（※洗浄順序：水→濃硫酸！）', nature: '酸性・黄緑・刺激臭・漂白殺菌', detect: '湿らせたKIデンプン紙を青変・赤青リトマス紙漂白' },
  { formula: 'HCl', name: '塩化水素', eq: 'NaCl + H2SO4(濃) -> NaHSO4 + HCl↑ (加熱)', collect: '下方置換', drying: '濃硫酸・P₄O₁₀・CaCl₂（ソーダ石灰NG）', nature: '強酸性・無色刺激臭・極めて水に易溶', detect: 'NH₃と白煙(NH₄Cl)・AgNO₃で白沈AgCl' },
  { formula: 'NH3', name: 'アンモニア', eq: '2NH4Cl + Ca(OH)2 -> CaCl2 + 2H2O + 2NH3↑ (加熱)', collect: '上方置換', drying: 'ソーダ石灰・CaOのみ！（濃硫酸・CaCl₂不可！）', nature: '塩基性・無色刺激臭・極めて水に易溶', detect: '濃HClと白煙・赤色リトマス紙青変' },
  { formula: 'CO2', name: '二酸化炭素', eq: 'CaCO3 + 2HCl -> CaCl2 + H2O + CO2↑', collect: '下方置換(水上も一部可)', drying: '濃硫酸・CaCl₂（ソーダ石灰NG）', nature: '弱酸性・無色無臭', detect: '石灰水を白濁（過剰で透明に戻る）' },
  { formula: 'CO', name: '一酸化炭素', eq: 'HCOOH -> CO↑ + H2O (濃硫酸・加温)', collect: '水上置換', drying: 'すべて可', nature: '中性・無色無臭・猛毒・青炎で燃焼', detect: '燃焼生成ガスが石灰水を白濁' },
  { formula: 'NO', name: '一酸化窒素', eq: '3Cu + 8HNO3(希) -> 3Cu(NO3)2 + 2NO↑ + 4H2O', collect: '水上置換', drying: 'CaCl₂等（空気とすぐ反応）', nature: '中性・無色・水に難溶', detect: '空気に触れると即座に赤褐色NO₂になる' },
  { formula: 'NO2', name: '二酸化窒素', eq: 'Cu + 4HNO3(濃) -> Cu(NO3)2 + 2NO2↑ + 2H2O', collect: '下方置換', drying: '濃硫酸は溶解するためCaCl₂・P₄O₁₀', nature: '酸性・赤褐色刺激臭・水とHNO₃生成', detect: '赤褐色・KIデンプン紙青変' },
  { formula: 'H2S', name: '硫化水素', eq: 'FeS + H2SO4(希) -> FeSO4 + H2S↑', collect: '下方置換', drying: 'P₄O₁₀・CaCl₂（濃硫酸は酸化するためNG！）', nature: '弱酸性・腐卵臭・猛毒・強還元剤', detect: '酢酸鉛紙を黒変(PbS↓)' },
  { formula: 'SO2', name: '二酸化硫黄', eq: 'Cu + 2H2SO4(熱濃) -> CuSO4 + SO2↑ + 2H2O (または Na₂SO₃+希H₂SO₄)', collect: '下方置換', drying: '濃硫酸・CaCl₂・P₄O₁₀（ソーダ石灰NG）', nature: '酸性・刺激臭・通常還元剤(H₂Sには酸化剤)', detect: 'KMnO₄赤紫を脱色・硫化水素水でS白濁' },
  { formula: 'HF', name: 'フッ化水素', eq: 'CaF2 + H2SO4(濃) -> CaSO4 + 2HF↑ (加熱)', collect: '下方置換(ポリ容器)', drying: 'P₄O₁₀等', nature: '弱酸性・ガラスSiO₂を腐食', detect: 'ガラス板を白く曇らせる' },
];

export const DRYING_AGENT_RULES = [
  { agent: '濃硫酸 (H₂SO₄)', type: '酸性・酸化性', ok: 'H₂, O₂, N₂, CO₂, CO, Cl₂, HCl, SO₂', ng: 'NH₃(中和), H₂S(酸化されS析出！)' },
  { agent: '十酸化四リン (P₄O₁₀)', type: '酸性・最強吸湿', ok: '酸性・中性気体全般 (HCl, H₂S, SO₂, CO₂等)', ng: 'NH₃(塩基性のため反応)' },
  { agent: '塩化カルシウム (CaCl₂)', type: '中性', ok: 'H₂, O₂, CO₂, HCl, H₂S, NO₂, 炭化水素', ng: 'NH₃(錯体 CaCl₂·8NH₃ を作り吸収してしまう！), アルコール' },
  { agent: 'ソーダ石灰 (NaOH+CaO) / CaO', type: '塩基性', ok: 'NH₃（唯一の選択肢！）, H₂, O₂, N₂, CH₄', ng: 'CO₂, SO₂, HCl, Cl₂, H₂S, NO₂（すべての酸性気体を中和吸収！）' },
];

export const INDUSTRIAL_PROCESSES = [
  { name: 'ハーバー・ボッシュ法', target: 'アンモニア (NH₃)', catalyst: '四酸化三鉄 (Fe₃O₄) 主体触媒', cond: '400〜500℃, 20〜30 MPa', eq: 'N2 + 3H2 ⇄ 2NH3', note: '平衡は低温・高圧が有利だが反応速度確保のため高温・鉄触媒を使用。' },
  { name: 'オストワルト法', target: '硝酸 (HNO₃)', catalyst: '白金 (Pt) 網触媒', cond: '約800℃（第1段階）', eq: '4NH3 + 5O2 -> 4NO + 6H2O ／ 2NO+O2->2NO2 ／ 3NO2+H2O->2HNO3+NO', note: '副生したNOは回収して再利用するため総括式は NH₃ + 2O₂ → HNO₃ + H₂O。' },
  { name: '接触法', target: '濃硫酸 (H₂SO₄)', catalyst: '五酸化二バナジウム (V₂O₅)', cond: '約450℃・常圧〜微圧', eq: '2SO2 + O2 ⇄ 2SO3 ／ SO3+H2SO4->H2S2O7(発煙硫酸)->濃硫酸', note: 'SO₃を直接水に溶かすと硫酸の霧(ミスト)になるため濃硫酸に吸収させるのが鉄則！' },
  { name: 'アンモニアソーダ法（ソルベー法）', target: '炭酸ナトリウム (Na₂CO₃)', catalyst: 'なし（NH₃回収循環）', cond: '低温飽和食塩水＋焼成', eq: 'NaCl+NH3+CO2+H2O->NaHCO3↓+NH4Cl ／ 2NaHCO3->Na2CO3+H2O+CO2', note: '副生NH₄Clは石灰乳Ca(OH)₂と反応させNH₃を回収し、塩化カルシウムCaCl₂のみが副産物になる。' },
  { name: 'イオン交換膜法', target: 'NaOH, Cl₂, H₂', catalyst: '陽イオン交換膜 (Na⁺のみ透過)', cond: '飽和食塩水の電気分解', eq: '2NaCl + 2H2O -> 2NaOH + H2↑ + Cl2↑', note: '陽極でCl₂、陰極でH₂とNaOH生成。水銀法に代わる環境調和日本発技術。' },
  { name: 'ホール・エルー法', target: 'アルミニウム (Al)', catalyst: '氷晶石 (Na₃AlF₆：融剤)', cond: '約1000℃ 融解塩電解・炭素電極', eq: '2Al2O3 + 3C -> 4Al + 3CO2↑', note: 'バイヤー法で得たアルミナ(mp 2050℃)を氷晶石に溶かし炭素陽極が酸化消耗する。' },
  { name: '高炉製鉄法 ＆ 転炉製鋼', target: '鉄 (銑鉄 → 鋼)', catalyst: '石灰石(脈石SiO₂除去→スラグCaSiO₃)', cond: '約1500〜2000℃ CO段階還元', eq: 'Fe2O3 + 3CO -> 2Fe + 3CO2', note: 'Cを約4%含む硬く脆い銑鉄を、転炉で純酸素を吹き込み脱炭して粘り強い鋼にする。' },
  { name: '銅の電解精錬', target: '純銅 (99.99%以上)', catalyst: 'CuSO₄希硫酸酸性電解液', cond: '陽極：粗銅 / 陰極：純銅', eq: '陽極: Cu -> Cu^2+ + 2e- ／ 陰極: Cu^2+ + 2e- -> Cu', note: 'Ag, Au, Ptは溶けず「陽極泥」に沈み、Zn, Fe, Niは溶けて溶液中に残る。' },
];

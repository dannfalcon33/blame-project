import { DESTINATION_ITEMS, HERO_CONTENT } from '../data/heroData'
import { TARGET_SECTORS } from '../data/locationsData'
import { LORE_ITEMS } from '../data/loreData'
import type { SiteTranslations } from './types'

export const JP_TRANSLATIONS: SiteTranslations = {
  htmlLang: 'ja',
  preloader: {
    ariaLabel: 'レッドスフィアへ接続中',
    connecting: 'レッドスフィアへ接続中',
  },
  header: {
    brandTitle: 'RED SPHERE',
    brandSubtitle: 'インタラクティブ・ポータル',
    telemetryLabel: 'レッドスフィア中枢',
  },
  footer: {
    portalLabel: 'レッドスフィア・ポータル',
    credit: '弐瓶勉『BLAME!』オマージュ・プロジェクト',
    languageLabel: '言語:',
    languageAria: '言語切替',
    socialsAria: 'ソーシャルリンク',
  },
  sideNav: {
    ariaLabel: 'レッドスフィア セクションナビゲーション',
    items: [
      { id: 'explore', index: '01', label: '探索' },
      { id: 'locations', index: '02', label: '地点', inactivePrefix: '/' },
      { id: 'lore', index: '03', label: '世界観' },
      { id: 'about', index: '04', label: '概要' },
    ],
  },
  hero: {
    eyebrow: '// レッドスフィア網',
    headlineTop: '果てなき機械の',
    headlineMid: '超構造体と',
    headlineAccent: '廃墟世界',
    description:
      '無限に増殖し続ける構造体の中で、レッドスフィアはすべてを繋ぐ。その深層を探索し、失われた秘密を解き明かし、人類最後の痕跡を目撃せよ。',
    primaryCta: 'レッドスフィアへ接続',
    secondaryCta: 'トレーラー視聴',
  },
  destinationsPanel: {
    ariaLabel: '目的地 — レッドスフィア探索',
    eyebrow: 'セクター一覧',
    titleLine1: 'レッドスフィア',
    titleLine2: '深層を探索',
    description: '迷宮都市から最深部まで、巨大な構造体の全貌を辿る。',
    actionLabel: 'マップ表示',
  },
  sphereStatus: {
    ariaLabel: 'レッドスフィア 3Dネットワーク状態',
    title: 'RED SPHERE',
    subtitle: '稼働ステータス',
    state: 'オンライン',
    signalBars: HERO_CONTENT.sphereStatus.signalBars,
  },
  destinations: {
    closeLabel: '端末を閉じる',
    items: [
      {
        ...DESTINATION_ITEMS[0],
        title: '階層都市',
        subtitle: 'セクター01 // 巨石尖塔群',
        sectorCode: 'NODE-01 // 階層 4082',
        paragraphs: [
          'あらゆる既知の地平線を超えてそびえ立つ「階層都市」は、人類の制御を離れた建設者たちによって数千年にわたり拡張され続ける垂直迷宮である。巨大なコンクリート構造体と錆びた鋼鉄橋が、淡い工業霧の彼方まで幾重にも絡み合っている。',
          '上層部の忘れられた電力中継点の周囲には、わずかな人類の集落が点在し、変化し続ける隔壁と未踏の深淵によって互いに分断されている。あらゆる通路に過去の構造改変の傷跡が刻まれている。',
          '静寂の裏側では、自動化されたセーフガード部隊が休眠中の連絡回廊を巡回しており、正規登録を持たない生体反応が制限区域へ踏み込んだ瞬間、即座に排除を実行する。',
        ],
      },
      {
        ...DESTINATION_ITEMS[1],
        title: '地下排水網',
        subtitle: 'セクター02 // 深層配管ネットワーク',
        sectorCode: 'NODE-02 // 深度 -9140',
        paragraphs: [
          '主要階層の数キロ地下に刻まれた排水網は、高圧冷却管、貯水槽、腐食した保守トンネルが張り巡らされた深淵の循環系である。響き渡る鉄の円蓋には蒸気が噴き出し、赤い警告灯だけが不規則に明滅する。',
          '密集した金属配管群がセーフガードの探知網に強い干渉を引き起こすため、放浪者や探索者たちは厳重な上層検問所を回避する迂回路としてこの水没回廊を利用してきた。',
          'だが深層にも固有の脅威が潜む。不安定な熱排気、崩落寸前の歩廊、そして狭い冠水路で旅人を待ち伏せるはぐれ珪素生物たちが、油断した者を容赦なく襲う。',
        ],
      },
      {
        ...DESTINATION_ITEMS[2],
        title: 'アカデミー',
        subtitle: 'セクター03 // 記録保管城塞',
        sectorCode: 'NODE-03 // 保管庫 1187',
        paragraphs: [
          '大聖堂のような巨大立坑の内部に懸架されたアカデミーには、崩壊以前の工学技術、建築設計図、そしてネットスフィア黎明期の断片的な遺伝子記録が保管されている。',
          '灰色の巨大な控え壁と幾重もの空中橋が中央データ尖塔を取り囲み、旧式の端末群が今も失われた研究部門の劣化したテレメトリを微かに映し出している。',
          'かつて研究者と人工管理官たちはこの施設でネット端末遺伝子の復元を試み、都市全体が追い求める暗号化アーカイブを封印された研究室の奥へと遺した。',
        ],
      },
      {
        ...DESTINATION_ITEMS[3],
        title: 'ネット端末',
        subtitle: 'セクター04 // 軌道接続インターフェース',
        sectorCode: 'NODE-04 // 中枢リンク 00',
        paragraphs: [
          '巨大な中央尖塔を囲むように固定されたネット端末は、物理世界である超構造体と広大な電脳空間レッドスフィアを接続するために建造された巨大環状ゲートウェイである。',
          '回転する外周リングから無数の懸架導管が放射状に伸び、膨大なエネルギーを中枢リレーへと送り込む一方、保守用クレーン群が霧の上空で沈黙のまま停止している。',
          '汚染されていない正規の遺伝子認証を持つ者だけが最深部の同期プロトコルを解放できる――それは際限ない都市の拡張を止め、システムに秩序を取り戻す唯一の鍵である。',
        ],
      },
    ],
  },
  mapModal: {
    ariaLabel: 'レッドスフィア 3D戦術レーダーマップ',
    eyebrow: '// レッドスフィア戦術レーダー — 経路 01 → 05',
    title: 'セクター航行マップ',
    legend: '現行探索ルート // 固定レーダー投影',
    closeLabel: 'マップを閉じる',
    nodes: {
      city: { label: '階層都市', sector: '階層 4082' },
      sewers: { label: '地下排水網', sector: '深度 -9140' },
      academy: { label: 'アカデミー', sector: '保管庫 1187' },
      'net-terminal': { label: 'ネット端末', sector: '中継リング' },
      'central-red-sphere': { label: '中枢レッドスフィア', sector: '中枢 00' },
    },
  },
  trailerModal: {
    eyebrow: '// アーカイブ通信 — トレーラー回線',
    title: 'RED SPHERE // トレーラー',
    standbySignal: '信号待機中 // ストリーム停止',
    standbySub: 'YOUTUBE API 再生スロット初期化済',
    closeLabel: 'トレーラーを閉じる',
  },
  locations: {
    ariaLabel: 'セクター02 — 地点一覧',
    eyebrow: '// セクター02 — 地点データベース',
    headlineTop: '闇に連なる',
    headlineMid: '無限階層の',
    headlineAccent: '超構造体',
    description:
      '数千キロに及ぶ自己複製鋼鉄、忘れられた連絡橋、沈黙の巨大立坑。あらゆるセクターは人類の測量を越えて変容し続ける。',
    primaryCta: '世界観アーカイブへ',
    secondaryCta: '探索画面へ戻る',
    targetCardAria: '目標セクター選択端末',
    destineAction: '目標地点 選択済',
    prevAria: '前の目標地点',
    nextAria: '次の目標地点',
    targets: [
      {
        ...TARGET_SECTORS[0],
        previewCode: '地点プレビュー // SEC_01',
        sectorTag: '// セクター 01',
        title: '階層都市',
        coordinates: '座標: 981.1749°S 917.6187°W',
      },
      {
        ...TARGET_SECTORS[1],
        previewCode: '地点プレビュー // SEC_02',
        sectorTag: '// セクター 02',
        title: '地下排水網',
        coordinates: '座標: 412.6083°N 684.2915°E',
      },
      {
        ...TARGET_SECTORS[2],
        previewCode: '地点プレビュー // SEC_03',
        sectorTag: '// セクター 03',
        title: 'アカデミー',
        coordinates: '座標: 735.9204°S 249.8410°W',
      },
      {
        ...TARGET_SECTORS[3],
        previewCode: '地点プレビュー // SEC_04',
        sectorTag: '// セクター 04',
        title: 'ネット端末',
        coordinates: '座標: 604.3182°N 819.5540°E',
      },
      {
        ...TARGET_SECTORS[4],
        previewCode: '特別目標 // CORE_05',
        sectorTag: '// 中枢目標 05',
        title: '中枢レッドスフィア',
        coordinates: '座標: 000.0000°X 999.9999°Z',
      },
    ],
  },
  lore: {
    ariaLabel: 'セクター03 — 世界観アーカイブ',
    categoriesAria: '世界観アーカイブ分類',
    eyebrow: '// システム記録 — 世界観',
    headlineTop: '超構造体の',
    headlineAccent: '残響記録',
    description:
      '終わりなく築かれた幾千もの階層。ネット端末遺伝子の起源、暴走したセーフガード、そして分断された人類の軌跡を紐解く。',
    primaryCta: 'プロジェクト概要へ',
    secondaryCta: '地点一覧へ戻る',
    closeLabel: '記録を閉じる',
    specLabels: {
      equipment: '装備・能力',
      affiliation: '所属',
      status: '状態',
    },
    items: [
      {
        ...LORE_ITEMS[0],
        title: '登場人物',
        subtitle: '霧亥・シボ・サナカン',
        archiveTag: '記録 01 // 主要人物ファイル',
        characters: [
          {
            ...LORE_ITEMS[0].characters![0],
            code: 'SUBJ-01 // 探索者',
            name: '霧亥 (KILLY)',
            role: '沈黙の探索エージェント',
            status: '活動中 // 年齢不詳',
            bio: '汚染されていないネット端末遺伝子を持つ人間を探し求め、超構造体の幾千もの階層を歩き続ける寡黙な旅人。驚異的な耐久力と再生能力を備え、多くを語らないが、敵対するセーフガードや珪素生物が立ち塞がるとき決して躊躇しない。',
            weaponOrSkill: '重力子放射線射出装置 (GBE)',
            affiliation: '単独行動 / 旧セーフガード系統',
          },
          {
            ...LORE_ITEMS[0].characters![1],
            code: 'SUBJ-02 // 科学者',
            name: 'シボ (CIBO)',
            role: '元・生電社主任研究員',
            status: '同行中 // 技術支援',
            bio: 'キャピトル生電社の元主任科学者であり、ネットスフィア接続実験の惨禍を生き延びた人物。明晰な頭脳と不屈の好奇心を持ち、霧亥の技術的参謀として統治局端末の解析や義体修復を担い、失われた人類の知性を繋ぐ。',
            weaponOrSkill: 'ネットスフィア解析・生体合成技術',
            affiliation: '元キャピトル / 東亜重工協力者',
          },
          {
            ...LORE_ITEMS[0].characters![2],
            code: 'SUBJ-03 // 防衛機構',
            name: 'サナカン (SANAKAN)',
            role: '上位駆除系セーフガード',
            status: '適応進化中 // 高脅威指定',
            bio: '当初は華奢な人間の少女の姿で現れ、後に本来の機械義体へと変貌する上位セーフガード。未登録の居住者を排除するために設計され、内蔵型の重力子放射線射出装置を操るが、ネットスフィア深層でその行動指針は大きく変化していく。',
            weaponOrSkill: '内蔵型GBE・セーフガード変換能力',
            affiliation: 'セーフガード防衛システム',
          },
        ],
      },
      {
        ...LORE_ITEMS[1],
        title: '階層都市',
        subtitle: '無限の階層と超構造体',
        archiveTag: '記録 02 // 構造トポロジー解析',
        columns: [
          {
            id: 'megastructure',
            code: 'SEC-01 // 無限拡張',
            heading: '超構造体 (MEGASTRUCTURE)',
            body: '単に「都市」と呼ばれる超構造体は、明確な中心も境界も持たず天文学的な距離へと広がり続ける人工構造物である。人類の統制を失った自律型建設者によって、新たな空洞・立坑・無人の塔が虚空へ向かって際限なく増築され続けている。',
          },
          {
            id: 'strata',
            code: 'SEC-02 // 垂直構造',
            heading: '階層と隔壁',
            body: '各階層は数キロもの厚みを持つ強固な超構造体隔壁によって隔てられ、稀少な重力エレベーター、崩れかけた巨大階段、老朽化した動力管のみがそれらを貫く。隣接階層への移動だけでも単独行では数ヶ月から数年を要する。',
          },
          {
            id: 'enclaves',
            code: 'SEC-03 // 孤立集落',
            heading: '人類の残滓',
            body: '分断された空間の隙間に、異なる言語と忘れられた歴史、そして拾い集めた技術で生き延びる小さな人類部族が点在する。防護区域の外へ出た瞬間、彼らは自動防衛網セーフガードによって違法侵入者と見なされる。',
          },
        ],
      },
      {
        ...LORE_ITEMS[2],
        title: '珪素生物',
        subtitle: '無機質の合成捕食者',
        archiveTag: '記録 03 // 生体合成脅威データ',
        columns: [
          {
            id: 'genesis',
            code: 'BIO-01 // 起源プロトコル',
            heading: '人工生命の誕生',
            body: 'かつてセーフガードの変換技術を盗み出した電脳カルトから生まれた珪素生物は、混沌と化した都市空間で繁栄するために設計された無機的生体機械である。人類によるネットスフィア統治の回復を徹底して阻止しようとする。',
          },
          {
            id: 'predators',
            code: 'BIO-02 // 戦闘進化',
            heading: '捕食型フレーム',
            body: '画一的なセーフガードと異なり、珪素生物は個性・異形の造形美・狡猾な知性を備える。強奪した火器、光学迷彩、高出力ブレードで自らの躯体を改造し、遺伝子資源を求めて人類の集落を狩り続ける。',
          },
          {
            id: 'agenda',
            code: 'BIO-03 // 混沌維持指針',
            heading: '反ネット計画',
            body: '都市の無秩序な膨張こそが彼ら自身の存続を保証するため、珪素生物の各派閥はネット端末遺伝子の保持者や、人類と統治局を再接続し得るすべての存在を執拗に追跡している。',
          },
        ],
      },
    ],
  },
  about: {
    ariaLabel: 'セクター04 — プロジェクト概要',
    modulesAria: '概要アーカイブモジュール',
    eyebrowPrefix: '// 04 //',
    eyebrowLabel: 'プロジェクト概要',
    headlineTop: '弐瓶勉 作品への',
    headlineAccent: 'オマージュ',
    archiveBadge: '[ 非公式ファンメイド・アーカイブ // 非営利 ]',
    description:
      '本インタラクティブ・ポータルは、漫画家・弐瓶勉（にへい つとむ）による金字塔的サイバーパンク漫画『BLAME!』（1997年）に捧げる非公式・非営利のファントリビュートです。荒涼とした巨大建築群への畏敬を胸に、霧亥の果てなき巡礼と、『NOiSE』『バイオメガ』『シドニアの騎士』など関連作品群の魅力を称えます。',
    disclaimer:
      '// コミュニティ向けファン制作プロジェクト • 講談社および著者とは無関係です',
    timelineChips: [
      'BLAME! (1997)',
      'NOiSE (2000)',
      'BIOMEGA (2004)',
      '人形の国 (2017)',
    ],
    ctaLabel: '世界観へ戻る',
    closeLabel: 'アーカイブを閉じる',
    creatorTagPrefix: '著者',
    keyBibliographyLabel: '// 主な代表作',
    cards: [
      {
        id: 'meet-the-artist',
        tag: '[ 01 // 著者紹介 ]',
        title: '弐瓶勉について',
        description:
          '建築的ルーツから『BLAME!』誕生に至る経歴と唯一無二の空間描写。',
        actionLabel: '詳しく見る',
        icon: 'artist',
        modalIndex: '01',
        modalArchiveTag: '記録 01 // 著者プロフィールと建築的表現の軌跡',
        artistProfile: {
          photoSrc: '/media/picture/tsutomu-nihei.webp',
          name: 'TSUTOMU NIHEI',
          nativeName: '弐瓶 勉',
          role: '漫画家・巨大構造世界ビルダー',
          specs: [
            { label: '生誕', value: '1971年2月26日 — 福島県郡山市' },
            { label: '経歴', value: '建築学・建設現場勤務を経てNYパーソンズ美術大学へ留学' },
            { label: 'デビュー', value: '短編『BLAME』アフタヌーン四季賞 審査員特別賞 (1995)' },
            { label: '作風', value: '圧倒的スケールの超構造体と抑制された台詞による映像的演出' },
          ],
          bioParagraphs: [
            '1971年福島県生まれ。建築を学び現場監督として働いたのち、ニューヨークのパーソンズ美術大学で学んだ異色の経歴を持つ。既存の建築設計ではなく、巨大なコンクリート構造体や鋼鉄格子、目眩を誘う垂直空間への執着を漫画表現へと昇華させる道を選んだ。',
            '髙橋ツトムのアシスタントを経て1995年に講談社アフタヌーン四季賞を受賞し、1997年より代表作『BLAME!』の連載を開始。極限まで削ぎ落とした台詞と濃密な黒インク、常識を超えた巨大空間の描写は、世界中の映画・コミック・ゲームクリエイターに強烈な影響を与えた。',
            '『NOiSE』『ABARA』『バイオメガ』といった硬派なバイオメカニカルSFから、講談社漫画賞受賞作『シドニアの騎士』、さらに『人形の国』『大雪海のカイナ』『タワーダンジョン』に至るまで、三十年以上にわたり建築的スケールでSFとダークファンタジーを更新し続けている。',
          ],
          notableWorks: [
            'BLAME! (1997)',
            'NOiSE (2000)',
            'ABARA (2005)',
            'バイオメガ (2004)',
            'シドニアの騎士 (2009)',
            '人形の国 (2017)',
            '大雪海のカイナ (2022)',
            'タワーダンジョン (2023)',
          ],
        },
      },
      {
        id: 'major-works',
        tag: '[ 02 // 主要作品 ]',
        title: '代表作アーカイブ',
        description:
          '『NOiSE』『バイオメガ』『ABARA』『シドニアの騎士』『人形の国』など。',
        actionLabel: '作品を見る',
        icon: 'works',
        modalIndex: '02',
        modalArchiveTag: '記録 02 // 弐瓶勉 主要作品カタログ',
        majorWorks: [
          {
            id: 'noise',
            code: 'WRK-01 // 前日譚',
            year: '2000 – 2001',
            title: 'NOiSE',
            genre: 'サイバーパンク・ノワール',
            volumes: '全1巻（完結）',
            synopsis:
              '『BLAME!』の数世紀前を舞台に、女刑事・裾野結が怪奇な誘拐事件を捜査する中で、珪素生物誕生の闇とネットスフィア崩壊の引き金に迫る重要前日譚。',
          },
          {
            id: 'biomega',
            code: 'WRK-02 // バイオSF',
            year: '2004 – 2009',
            title: 'BIOMEGA (バイオメガ)',
            genre: 'バイオパンク / アクション',
            volumes: '全6巻（完結）',
            synopsis:
              '東亜重工の合成人間・庚造一が重二輪を駆り、感染者を異形化させるN5Sウイルスに侵された人工島9JOを疾走。適合者を探し求め、地球改変を企む勢力と激突する。',
          },
          {
            id: 'abara',
            code: 'WRK-03 // 異形機械',
            year: '2005 – 2006',
            title: 'ABARA (アバラ)',
            genre: 'ダークSF / ホラー',
            volumes: '全2巻（新装版全1巻）',
            synopsis:
              '巨大な霊廟群が林立する荒廃世界で、骨状装甲「黒ガウナ」を纏う謎の男・駆動電次が、暴走する白ガウナと凄絶な高速戦闘を繰り広げる圧巻のアクション作。',
          },
          {
            id: 'knights-of-sidonia',
            code: 'WRK-04 // 宇宙叙事詩',
            year: '2009 – 2015',
            title: 'シドニアの騎士',
            genre: 'ロボット / ハードSF',
            volumes: '全15巻（完結）',
            synopsis:
              '第39回講談社漫画賞受賞。太陽系を破壊され宇宙を放浪する巨大播種船シドニアで、操縦士・谷風長道が人類存亡を懸けて謎の奇居子（ガウナ）と戦う。',
          },
          {
            id: 'aposimz',
            code: 'WRK-05 // 極寒の殻',
            year: '2017 – 2021',
            title: '人形の国 (APOSIMZ)',
            genre: 'ポストアポカリプスSF',
            volumes: '全9巻（完結）',
            synopsis:
              '凍てつく白い超構造体に覆われた人工天体アポシムズを舞台に、青年エスローと自動機械タイターニアが、強大なリベドア帝国に抗いながら生存を懸けて旅をする。',
          },
          {
            id: 'tower-dungeon',
            code: 'WRK-06 // 最新期',
            year: '2022 – 連載中',
            title: '大雪海のカイナ ＆ タワーダンジョン',
            genre: '建築ファンタジー',
            volumes: 'シリーズ / 連載中',
            synopsis:
              '純粋なサイバーパンクの枠を越え、『大雪海のカイナ』と『タワーダンジョン』では弐瓶作品特有の圧倒的垂直空間を神話世界や百層の迷宮塔へと昇華させている。',
          },
        ],
      },
      {
        id: 'where-to-read',
        tag: '[ 03 // 公式入手案内 ]',
        title: '公式版を読む・購入する',
        description:
          '講談社公式版・新装版・正規電子書籍ストアのご案内。',
        actionLabel: '入手方法を見る',
        icon: 'read',
        modalIndex: '03',
        modalArchiveTag: '記録 03 // 公式出版物・正規配信プラットフォーム案内',
        legalColumns: [
          {
            id: 'physical-editions',
            code: 'ED-01 // 紙の単行本・新装版',
            heading: '公式コミック・新装版',
            summary:
              '弐瓶勉の緻密な見開き建築描写を最大限に堪能するなら、講談社公式の新装版や大判マスターエディションの書籍版が最適です。',
            highlights: [
              '日本語版：講談社より刊行された『新装版 BLAME!』（全6巻・大判仕様）および『新装版 NOiSE』が主要書店・通販で購入可能。',
              '英語版：Kodansha USA / Vertical刊『BLAME! Master Edition』（全6巻）は大判サイズと刷新された翻訳で高い評価を獲得。',
              '関連書籍：『ブラム学園！アンドソーオン』や劇場版設定資料集も公式ラインナップとして展開されています。',
            ],
          },
          {
            id: 'digital-platforms',
            code: 'ED-02 // 正規電子書店',
            heading: '公式デジタル配信',
            summary:
              '高解像度の正規電子書籍を購入・閲覧することで、講談社および著者・弐瓶勉の創作活動を直接応援できます。',
            links: [
              {
                label: 'KODANSHA USA — 公式カタログ',
                region: '紙版・電子版 (英語)',
                url: 'https://kodansha.us/series/blame/',
              },
              {
                label: 'K MANGA — 講談社公式アプリ',
                region: '話売り・単行本配信',
                url: 'https://kmanga.kodansha.com/',
              },
              {
                label: 'BOOK☆WALKER GLOBAL',
                region: '正規電子書籍ストア (国際版)',
                url: 'https://global.bookwalker.jp/',
              },
              {
                label: 'AMAZON / KINDLE — 新装版・MASTER EDITION',
                region: '紙書籍・Kindle電子版',
                url: 'https://www.amazon.com/s?k=BLAME+Master+Edition+Tsutomu+Nihei',
              },
            ],
          },
          {
            id: 'collector-guide',
            code: 'ED-03 // クリエイター支援',
            heading: '正規版で楽しむために',
            summary:
              '本サイトは漫画本編の画像や違法スキャンを一切掲載していません。正規版の購入は重版・海外翻訳・新作連載を支える力になります。',
            highlights: [
              '公式出版元の確認：日本語版は講談社、英語版はKodansha USA / Vertical、スペイン語版はPanini Mangaが正規版です。',
              'おすすめの読む順番：まず『新装版 BLAME!』全6巻を読破し、その後に前日譚『NOiSE』を読むと世界観が一層深まります。',
              '電子書籍・書店注文：品切れの際もISBN番号から書店取り寄せや正規電子版での即時購入が可能です。',
            ],
          },
        ],
      },
    ],
  },
}

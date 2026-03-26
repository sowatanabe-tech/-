import {
  OshiHoloMemCard,
  HoloMemCard,
  SupportCard,
  CheerCard,
  DeckDefinition,
} from '../engine/types';

// ========== サンプルカードデータ ==========
// 実際のカードデータに基づく近似値。シミュレーション用のテストデータ。

// ---------- 推しホロメン ----------

const oshiTokino: OshiHoloMemCard = {
  cardNumber: 'hSD01-001',
  name: 'ときのそら',
  type: 'oshiHoloMem',
  color: 'blue',
  life: 5,
  oshiSkill: {
    name: 'みんなの応援',
    holoPowerCost: 1,
    effect: '自分のホロメン1体のHPを+20する',
    timing: 'action',
  },
  spOshiSkill: {
    name: 'そらちゃんの歌声',
    holoPowerCost: 3,
    effect: '自分のセンターホロメンのアーツダメージ+50',
    timing: 'action',
  },
};

const oshiAZKi: OshiHoloMemCard = {
  cardNumber: 'hSD02-001',
  name: 'AZKi',
  type: 'oshiHoloMem',
  color: 'purple',
  life: 5,
  oshiSkill: {
    name: 'SorAZ共鳴',
    holoPowerCost: 1,
    effect: 'エールデッキから1枚選んでホロメンにつける',
    timing: 'action',
  },
  spOshiSkill: {
    name: '永遠のライブ',
    holoPowerCost: 4,
    effect: '自分のホロメン全員のHPを+30する',
    timing: 'action',
  },
};

// ---------- ホロメン（デビュー） ----------

const soraDebut: HoloMemCard = {
  cardNumber: 'hSD01-002',
  name: 'ときのそら',
  type: 'holoMem',
  color: 'blue',
  level: 'debut',
  hp: 60,
  arts: [
    {
      name: 'おはそら～！',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

const azukiDebut: HoloMemCard = {
  cardNumber: 'hSD02-002',
  name: 'AZKi',
  type: 'holoMem',
  color: 'purple',
  level: 'debut',
  hp: 60,
  arts: [
    {
      name: 'はじまりの歌',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

const robocoDebut: HoloMemCard = {
  cardNumber: 'hSD01-003',
  name: 'ロボ子さん',
  type: 'holoMem',
  color: 'blue',
  level: 'debut',
  hp: 70,
  arts: [
    {
      name: 'ハイスペックモード',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 30,
    },
  ],
};

const suiseiDebut: HoloMemCard = {
  cardNumber: 'hSD01-004',
  name: '星街すいせい',
  type: 'holoMem',
  color: 'blue',
  level: 'debut',
  hp: 50,
  arts: [
    {
      name: 'きらめきライブ',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

const mikoDebut: HoloMemCard = {
  cardNumber: 'hSD01-005',
  name: 'さくらみこ',
  type: 'holoMem',
  color: 'red',
  level: 'debut',
  hp: 60,
  arts: [
    {
      name: 'みこ拳',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

const matsuriDebut: HoloMemCard = {
  cardNumber: 'hSD02-003',
  name: '夏色まつり',
  type: 'holoMem',
  color: 'green',
  level: 'debut',
  hp: 60,
  arts: [
    {
      name: 'まつりのお祭り',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

const fubukiDebut: HoloMemCard = {
  cardNumber: 'hSD02-004',
  name: '白上フブキ',
  type: 'holoMem',
  color: 'white',
  level: 'debut',
  hp: 60,
  arts: [
    {
      name: 'こんこんきーつね',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

const aquaDebut: HoloMemCard = {
  cardNumber: 'hSD02-005',
  name: '湊あくあ',
  type: 'holoMem',
  color: 'blue',
  level: 'debut',
  hp: 50,
  arts: [
    {
      name: 'あくたん参上！',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

// ---------- ホロメン（1st Bloom） ----------

const sora1st: HoloMemCard = {
  cardNumber: 'hSD01-006',
  name: 'ときのそら',
  type: 'holoMem',
  color: 'blue',
  level: '1stBloom',
  hp: 120,
  bloomFrom: 'ときのそら',
  arts: [
    {
      name: 'Shining Star',
      cheerCost: [{ color: 'blue', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 50,
      specialDamage: 50,
      specialColor: 'red',
    },
  ],
  bloomEffect: { type: 'bloom_draw', amount: 1, description: 'Bloom時: 1枚ドロー' },
};

const azki1st: HoloMemCard = {
  cardNumber: 'hSD02-006',
  name: 'AZKi',
  type: 'holoMem',
  color: 'purple',
  level: '1stBloom',
  hp: 120,
  bloomFrom: 'AZKi',
  arts: [
    {
      name: 'Virtual Diva',
      cheerCost: [{ color: 'purple', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 50,
      specialDamage: 50,
      specialColor: 'green',
    },
  ],
};

// ---------- ホロメン（2nd Bloom） ----------

const sora2nd: HoloMemCard = {
  cardNumber: 'hSD01-007',
  name: 'ときのそら',
  type: 'holoMem',
  color: 'blue',
  level: '2ndBloom',
  hp: 200,
  bloomFrom: 'ときのそら',
  arts: [
    {
      name: 'Dream Stage',
      cheerCost: [{ color: 'blue', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 80,
      specialDamage: 50,
      specialColor: 'red',
      effect: '自分のダメージを20回復する',
      artsEffects: [{ type: 'heal_self', amount: 20, description: '自分のダメージを20回復する' }],
    },
  ],
  lifeReduction: 2,
};

const azki2nd: HoloMemCard = {
  cardNumber: 'hSD02-007',
  name: 'AZKi',
  type: 'holoMem',
  color: 'purple',
  level: '2ndBloom',
  hp: 200,
  bloomFrom: 'AZKi',
  arts: [
    {
      name: 'Inochi',
      cheerCost: [{ color: 'purple', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 80,
      specialDamage: 50,
      specialColor: 'green',
      effect: '相手のエールを1枚アーカイブに送る',
      artsEffects: [{ type: 'move_cheer', description: '相手のエールを1枚アーカイブに送る' }],
    },
  ],
  lifeReduction: 2,
};

// ---------- 推しホロメン（追加：トリガー型スキル持ち） ----------

const oshiPekora: OshiHoloMemCard = {
  cardNumber: 'hBP01-030',
  name: '兎田ぺこら',
  type: 'oshiHoloMem',
  color: 'blue',
  life: 5,
  oshiSkill: {
    name: '絆の力',
    holoPowerCost: 1,
    effect: '自分のホロメンがダウンした時、1枚ドローする',
    timing: 'trigger',
    triggerCondition: 'on_holomem_down',
  },
  spOshiSkill: {
    name: 'ぺこランダムボンバー',
    holoPowerCost: 4,
    effect: 'センターのアーツダメージ+50',
    timing: 'action',
  },
};

const oshiFubuki: OshiHoloMemCard = {
  cardNumber: 'hBP01-040',
  name: '白上フブキ',
  type: 'oshiHoloMem',
  color: 'white',
  life: 6,
  oshiSkill: {
    name: 'ファンの声援',
    holoPowerCost: 2,
    effect: 'ホロメン1体のHPを+20',
    timing: 'action',
  },
  spOshiSkill: {
    name: '不屈の精神',
    holoPowerCost: 2,
    effect: '自分のホロメンがダウンした時、エールを1枚つける',
    timing: 'trigger',
    triggerCondition: 'on_holomem_down',
    usesPerTurn: 1,
  },
  oshiStageSkill: {
    name: 'ステージの輝き',
    holoPowerCost: 0,
    effect: 'ステージ上の全ホロメンHP+20',
    timing: 'stage',
  },
};

// ---------- 追加ホロメン（Gen 3: ぺこら） ----------

const pekoraDebut: HoloMemCard = {
  cardNumber: 'hBP01-035',
  name: '兎田ぺこら',
  type: 'holoMem',
  color: 'blue',
  level: 'debut',
  hp: 60,
  arts: [
    {
      name: 'ぺこぺこ～',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

const pekora1st: HoloMemCard = {
  cardNumber: 'hBP01-036',
  name: '兎田ぺこら',
  type: 'holoMem',
  color: 'blue',
  level: '1stBloom',
  hp: 130,
  bloomFrom: '兎田ぺこら',
  arts: [
    {
      name: 'ぺこランダム砲',
      cheerCost: [{ color: 'blue', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 50,
      effect: '1枚ドローする',
      artsEffects: [{ type: 'draw', amount: 1, description: '1枚ドローする' }],
    },
  ],
  bloomEffect: { type: 'bloom_damage_boost', amount: 20, description: 'Bloom時: このターンのアーツダメージ+20' },
};

const pekora2nd: HoloMemCard = {
  cardNumber: 'hBP01-037',
  name: '兎田ぺこら',
  type: 'holoMem',
  color: 'blue',
  level: '2ndBloom',
  hp: 190,
  bloomFrom: '兎田ぺこら',
  arts: [
    {
      name: 'ぺこぺこ大作戦',
      cheerCost: [{ color: 'blue', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 70,
      specialDamage: 50,
      specialColor: 'green',
      effect: '1枚ドローし、相手のエールを1枚アーカイブに送る',
      artsEffects: [
        { type: 'draw', amount: 1, description: '1枚ドローする' },
        { type: 'move_cheer', description: '相手のエールを1枚アーカイブに送る' },
      ],
    },
  ],
  lifeReduction: 2,
};

// ---------- 追加ホロメン（白上フブキ フルBloomチェーン） ----------

const fubuki1st: HoloMemCard = {
  cardNumber: 'hBP01-041',
  name: '白上フブキ',
  type: 'holoMem',
  color: 'white',
  level: '1stBloom',
  hp: 110,
  bloomFrom: '白上フブキ',
  arts: [
    {
      name: 'フォックスファイア',
      cheerCost: [{ color: 'colorless', count: 2 }],
      damage: 40,
      specialDamage: 50,
      specialColor: 'purple',
    },
  ],
  bloomEffect: { type: 'bloom_heal', amount: 50, description: 'Bloom時: ダメージ50回復' },
  passiveEffect: { type: 'passive_ally_arts_boost', amount: 10, colorRestriction: 'white', description: '白ホロメンのアーツ+10' },
};

const fubuki2nd: HoloMemCard = {
  cardNumber: 'hBP01-042',
  name: '白上フブキ',
  type: 'holoMem',
  color: 'white',
  level: '2ndBloom',
  hp: 180,
  bloomFrom: '白上フブキ',
  arts: [
    {
      name: 'ホワイトフォックス',
      cheerCost: [{ color: 'colorless', count: 3 }],
      damage: 80,
      effect: 'コラボをバックに戻す',
      artsEffects: [{ type: 'knockback', description: '相手のコラボをバックに戻す' }],
    },
  ],
  lifeReduction: 2,
};

// ---------- 追加ホロメン（さくらみこ フルBloomチェーン） ----------

const miko1st: HoloMemCard = {
  cardNumber: 'hBP01-011',
  name: 'さくらみこ',
  type: 'holoMem',
  color: 'red',
  level: '1stBloom',
  hp: 120,
  bloomFrom: 'さくらみこ',
  arts: [
    {
      name: 'エリートパンチ',
      cheerCost: [{ color: 'red', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 50,
      specialDamage: 50,
      specialColor: 'blue',
    },
  ],
  bloomEffect: { type: 'bloom_search', description: 'Bloom時: デッキからデビューホロメンを1枚手札に加える' },
};

const miko2nd: HoloMemCard = {
  cardNumber: 'hBP01-012',
  name: 'さくらみこ',
  type: 'holoMem',
  color: 'red',
  level: '2ndBloom',
  hp: 200,
  bloomFrom: 'さくらみこ',
  arts: [
    {
      name: 'エリートミコ',
      cheerCost: [{ color: 'red', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 80,
      specialDamage: 50,
      specialColor: 'blue',
      effect: '自分のダメージを30回復する',
      artsEffects: [{ type: 'heal_self', amount: 30, description: '自分のダメージを30回復する' }],
    },
  ],
  lifeReduction: 2,
};

// ---------- 追加ホロメン（Gen 4: わため） ----------

const watameDebut: HoloMemCard = {
  cardNumber: 'hBP01-045',
  name: '角巻わため',
  type: 'holoMem',
  color: 'green',
  level: 'debut',
  hp: 70,
  arts: [
    {
      name: 'わためぇ～',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 10,
      effect: '自分のダメージを20回復',
      artsEffects: [{ type: 'heal_self', amount: 20, description: '自分のダメージを20回復' }],
    },
  ],
};

const watame1st: HoloMemCard = {
  cardNumber: 'hBP01-046',
  name: '角巻わため',
  type: 'holoMem',
  color: 'green',
  level: '1stBloom',
  hp: 130,
  bloomFrom: '角巻わため',
  arts: [
    {
      name: 'わためRAP',
      cheerCost: [{ color: 'green', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 40,
      effect: '自分のダメージを30回復',
      artsEffects: [{ type: 'heal_self', amount: 30, description: '自分のダメージを30回復' }],
    },
  ],
};

// ---------- 追加ホロメン（星街すいせい フルBloomチェーン） ----------

const suisei1st: HoloMemCard = {
  cardNumber: 'hBP01-021',
  name: '星街すいせい',
  type: 'holoMem',
  color: 'blue',
  level: '1stBloom',
  hp: 100,
  bloomFrom: '星街すいせい',
  arts: [
    {
      name: 'NEXT COLOR PLANET',
      cheerCost: [{ color: 'blue', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 60,
    },
  ],
  passiveEffect: { type: 'passive_arts_boost', amount: 10, description: '自分のアーツダメージ+10' },
};

const suisei2nd: HoloMemCard = {
  cardNumber: 'hBP01-022',
  name: '星街すいせい',
  type: 'holoMem',
  color: 'blue',
  level: '2ndBloom',
  hp: 170,
  bloomFrom: '星街すいせい',
  arts: [
    {
      name: 'Stellar Stellar',
      cheerCost: [{ color: 'blue', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 70,
      specialDamage: 50,
      specialColor: 'red',
      effect: '付いてるエール1枚につき+10ダメージ',
      artsEffects: [{ type: 'extra_damage_per_cheer', amount: 10, description: '付いてるエール1枚につき+10ダメージ' }],
    },
  ],
  lifeReduction: 2,
};

// ---------- 追加ホロメン（Gen 5: ラミィ） ----------

const lamyDebut: HoloMemCard = {
  cardNumber: 'hBP01-055',
  name: '雪花ラミィ',
  type: 'holoMem',
  color: 'blue',
  level: 'debut',
  hp: 60,
  arts: [
    {
      name: 'ラミィのお酒',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

// ---------- 追加ホロメン（holo EN: がうる・ぐら） ----------

const guraDebut: HoloMemCard = {
  cardNumber: 'hBP01-065',
  name: 'がうる・ぐら',
  type: 'holoMem',
  color: 'blue',
  level: 'debut',
  hp: 50,
  arts: [
    {
      name: 'a',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 30,
    },
  ],
};

// ---------- 追加: Gen 2 百鬼あやめ ----------

const ayameDebut: HoloMemCard = {
  cardNumber: 'hBP01-070',
  name: '百鬼あやめ',
  type: 'holoMem',
  color: 'red',
  level: 'debut',
  hp: 60,
  arts: [
    {
      name: 'おにぎりスラッシュ',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

const ayame1st: HoloMemCard = {
  cardNumber: 'hBP01-071',
  name: '百鬼あやめ',
  type: 'holoMem',
  color: 'red',
  level: '1stBloom',
  hp: 120,
  bloomFrom: '百鬼あやめ',
  arts: [
    {
      name: '百鬼夜行',
      cheerCost: [{ color: 'red', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 50,
      specialDamage: 50,
      specialColor: 'green',
    },
  ],
  bloomEffect: { type: 'bloom_heal', amount: 30, description: 'Bloom時: ダメージ30回復' },
};

const ayame2nd: HoloMemCard = {
  cardNumber: 'hBP01-072',
  name: '百鬼あやめ',
  type: 'holoMem',
  color: 'red',
  level: '2ndBloom',
  hp: 190,
  bloomFrom: '百鬼あやめ',
  arts: [
    {
      name: '鬼神の舞',
      cheerCost: [{ color: 'red', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 80,
      specialDamage: 50,
      specialColor: 'green',
      effect: '自分のダメージを20回復する',
      artsEffects: [{ type: 'heal_self', amount: 20, description: '自分のダメージを20回復する' }],
    },
  ],
  lifeReduction: 2,
};

// ---------- 追加: Gen 2 大空スバル ----------

const subaruDebut: HoloMemCard = {
  cardNumber: 'hBP01-075',
  name: '大空スバル',
  type: 'holoMem',
  color: 'green',
  level: 'debut',
  hp: 70,
  arts: [
    {
      name: 'しゅばしゅば！',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

const subaru1st: HoloMemCard = {
  cardNumber: 'hBP01-076',
  name: '大空スバル',
  type: 'holoMem',
  color: 'green',
  level: '1stBloom',
  hp: 130,
  bloomFrom: '大空スバル',
  arts: [
    {
      name: 'スバルダック',
      cheerCost: [{ color: 'green', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 50,
      effect: '1枚ドローする',
      artsEffects: [{ type: 'draw', amount: 1, description: '1枚ドローする' }],
    },
  ],
  bloomEffect: { type: 'bloom_draw', amount: 1, description: 'Bloom時: 1枚ドロー' },
};

const subaru2nd: HoloMemCard = {
  cardNumber: 'hBP01-077',
  name: '大空スバル',
  type: 'holoMem',
  color: 'green',
  level: '2ndBloom',
  hp: 200,
  bloomFrom: '大空スバル',
  arts: [
    {
      name: 'スバルダンス',
      cheerCost: [{ color: 'green', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 70,
      effect: '1枚ドロー、コラボをバックに戻す',
      artsEffects: [
        { type: 'draw', amount: 1, description: '1枚ドローする' },
        { type: 'knockback', description: '相手のコラボをバックに戻す' },
      ],
    },
  ],
  lifeReduction: 2,
};

// ---------- 追加: 紫咲シオン ----------

const shionDebut: HoloMemCard = {
  cardNumber: 'hBP01-080',
  name: '紫咲シオン',
  type: 'holoMem',
  color: 'purple',
  level: 'debut',
  hp: 50,
  arts: [
    {
      name: 'しおんの魔法',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

const shion1st: HoloMemCard = {
  cardNumber: 'hBP01-081',
  name: '紫咲シオン',
  type: 'holoMem',
  color: 'purple',
  level: '1stBloom',
  hp: 110,
  bloomFrom: '紫咲シオン',
  arts: [
    {
      name: 'ガーリーマジック',
      cheerCost: [{ color: 'purple', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 60,
    },
  ],
  passiveEffect: { type: 'passive_arts_boost', amount: 10, description: '自分のアーツダメージ+10' },
};

// ---------- 追加: 推しホロメン さくらみこ ----------

const oshiMiko: OshiHoloMemCard = {
  cardNumber: 'hBP01-010',
  name: 'さくらみこ',
  type: 'oshiHoloMem',
  color: 'red',
  life: 5,
  oshiSkill: {
    name: 'みこちの気合い',
    holoPowerCost: 2,
    effect: 'センターのアーツダメージ+50',
    timing: 'action',
  },
  spOshiSkill: {
    name: 'エリートパワー',
    holoPowerCost: 4,
    effect: '自分のホロメン全員のHPを+30する',
    timing: 'action',
  },
};

// ---------- 追加: 推しホロメン 大空スバル ----------

const oshiSubaru: OshiHoloMemCard = {
  cardNumber: 'hBP01-074',
  name: '大空スバル',
  type: 'oshiHoloMem',
  color: 'green',
  life: 5,
  oshiSkill: {
    name: 'スバルの元気',
    holoPowerCost: 1,
    effect: 'エールデッキから1枚選んでホロメンにつける',
    timing: 'action',
  },
  spOshiSkill: {
    name: 'おーいえー！',
    holoPowerCost: 3,
    effect: 'センターのアーツダメージ+50',
    timing: 'action',
  },
  oshiStageSkill: {
    name: 'ブルーオーラ',
    holoPowerCost: 0,
    effect: '緑ホロメンのアーツ+10',
    timing: 'stage',
  },
};

// ---------- Gen 3: 不知火フレア ----------

const flareDebut: HoloMemCard = {
  cardNumber: 'hBP01-030',
  name: '不知火フレア',
  type: 'holoMem',
  color: 'red',
  level: 'debut',
  hp: 70,
  arts: [
    {
      name: 'エルフの炎',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
    },
  ],
};

const flare1st: HoloMemCard = {
  cardNumber: 'hBP01-031',
  name: '不知火フレア',
  type: 'holoMem',
  color: 'red',
  level: '1stBloom',
  hp: 140,
  bloomFrom: '不知火フレア',
  arts: [
    {
      name: 'ファイアアロー',
      cheerCost: [{ color: 'red', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 50,
    },
    {
      name: 'フレアフラッシュ',
      cheerCost: [{ color: 'red', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 80,
      specialDamage: 50,
      specialColor: 'green',
    },
  ],
  bloomEffect: { type: 'bloom_damage_boost', amount: 20, description: 'ブルーム時ダメージ+20' },
};

const flare2nd: HoloMemCard = {
  cardNumber: 'hBP01-032',
  name: '不知火フレア',
  type: 'holoMem',
  color: 'red',
  level: '2ndBloom',
  hp: 200,
  bloomFrom: '不知火フレア',
  arts: [
    {
      name: 'キンドルハート',
      cheerCost: [{ color: 'red', count: 2 }],
      damage: 60,
      artsEffects: [{ type: 'heal_self', amount: 30, description: '自分のダメージ30回復' }],
    },
    {
      name: '灼熱のエルフ',
      cheerCost: [{ color: 'red', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 100,
    },
  ],
  passiveEffect: { type: 'passive_arts_boost', amount: 10, description: '自分のアーツダメージ+10' },
};

// ---------- Gen 3: 白銀ノエル ----------

const noelDebut: HoloMemCard = {
  cardNumber: 'hBP01-033',
  name: '白銀ノエル',
  type: 'holoMem',
  color: 'white',
  level: 'debut',
  hp: 80,
  arts: [
    {
      name: 'メイスストライク',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 30,
    },
  ],
};

const noel1st: HoloMemCard = {
  cardNumber: 'hBP01-034',
  name: '白銀ノエル',
  type: 'holoMem',
  color: 'white',
  level: '1stBloom',
  hp: 160,
  bloomFrom: '白銀ノエル',
  arts: [
    {
      name: 'シールドバッシュ',
      cheerCost: [{ color: 'white', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 50,
    },
    {
      name: 'ホーリークラッシュ',
      cheerCost: [{ color: 'white', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 90,
    },
  ],
  bloomEffect: { type: 'bloom_heal', amount: 50, description: 'ブルーム時50回復' },
  passiveEffect: { type: 'passive_damage_reduce', amount: 10, description: '受けるダメージ-10' },
};

const noel2nd: HoloMemCard = {
  cardNumber: 'hBP01-035',
  name: '白銀ノエル',
  type: 'holoMem',
  color: 'white',
  level: '2ndBloom',
  hp: 220,
  bloomFrom: '白銀ノエル',
  arts: [
    {
      name: '団長の覚悟',
      cheerCost: [{ color: 'white', count: 2 }],
      damage: 70,
      artsEffects: [{ type: 'heal_self', amount: 40, description: '自分のダメージ40回復' }],
    },
    {
      name: 'メイスオブジャスティス',
      cheerCost: [{ color: 'white', count: 2 }, { color: 'colorless', count: 2 }],
      damage: 120,
    },
  ],
  passiveEffect: { type: 'passive_damage_reduce', amount: 20, description: '受けるダメージ-20' },
};

// ---------- Gen 3: 宝鐘マリン ----------

const marineDebut: HoloMemCard = {
  cardNumber: 'hBP01-036',
  name: '宝鐘マリン',
  type: 'holoMem',
  color: 'red',
  level: 'debut',
  hp: 60,
  arts: [
    {
      name: 'アホイ！',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 20,
      artsEffects: [{ type: 'draw', amount: 1, description: '1枚ドロー' }],
    },
  ],
};

const marine1st: HoloMemCard = {
  cardNumber: 'hBP01-037',
  name: '宝鐘マリン',
  type: 'holoMem',
  color: 'red',
  level: '1stBloom',
  hp: 130,
  bloomFrom: '宝鐘マリン',
  arts: [
    {
      name: '海賊団の絆',
      cheerCost: [{ color: 'red', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 50,
      artsEffects: [{ type: 'draw', amount: 1, description: '1枚ドロー' }],
    },
    {
      name: 'マリンビーム',
      cheerCost: [{ color: 'red', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 80,
    },
  ],
  bloomEffect: { type: 'bloom_draw', amount: 2, description: 'ブルーム時2枚ドロー' },
};

const marine2nd: HoloMemCard = {
  cardNumber: 'hBP01-038',
  name: '宝鐘マリン',
  type: 'holoMem',
  color: 'red',
  level: '2ndBloom',
  hp: 190,
  bloomFrom: '宝鐘マリン',
  arts: [
    {
      name: '船長の号令',
      cheerCost: [{ color: 'red', count: 2 }],
      damage: 60,
      artsEffects: [{ type: 'draw', amount: 2, description: '2枚ドロー' }],
    },
    {
      name: 'アンカーオブデスティニー',
      cheerCost: [{ color: 'red', count: 3 }],
      damage: 110,
      artsEffects: [{ type: 'move_cheer', amount: 1, description: '相手のエール1枚除去' }],
    },
  ],
};

// ---------- hololive EN: がうる・ぐら Bloom ----------

const gura1st: HoloMemCard = {
  cardNumber: 'hBP01-050',
  name: 'がうる・ぐら',
  type: 'holoMem',
  color: 'blue',
  level: '1stBloom',
  hp: 130,
  bloomFrom: 'がうる・ぐら',
  arts: [
    {
      name: 'トライデントスラッシュ',
      cheerCost: [{ color: 'blue', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 50,
    },
    {
      name: 'シャークバイト',
      cheerCost: [{ color: 'blue', count: 2 }],
      damage: 70,
      specialDamage: 50,
      specialColor: 'red',
    },
  ],
  bloomEffect: { type: 'bloom_cheer', description: 'ブルーム時エール1枚付与' },
};

const gura2nd: HoloMemCard = {
  cardNumber: 'hBP01-051',
  name: 'がうる・ぐら',
  type: 'holoMem',
  color: 'blue',
  level: '2ndBloom',
  hp: 190,
  bloomFrom: 'がうる・ぐら',
  arts: [
    {
      name: 'ティダルウェーブ',
      cheerCost: [{ color: 'blue', count: 2 }],
      damage: 70,
      artsEffects: [{ type: 'knockback', description: '相手のコラボをバックへ' }],
    },
    {
      name: 'アトランティスブレイク',
      cheerCost: [{ color: 'blue', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 100,
    },
  ],
};

// ---------- hololive EN: カリオペ ----------

const calliDebut: HoloMemCard = {
  cardNumber: 'hBP01-052',
  name: '森カリオペ',
  type: 'holoMem',
  color: 'purple',
  level: 'debut',
  hp: 70,
  arts: [
    {
      name: 'デッドビーツ',
      cheerCost: [{ color: 'colorless', count: 1 }],
      damage: 30,
    },
  ],
};

const calli1st: HoloMemCard = {
  cardNumber: 'hBP01-053',
  name: '森カリオペ',
  type: 'holoMem',
  color: 'purple',
  level: '1stBloom',
  hp: 150,
  bloomFrom: '森カリオペ',
  arts: [
    {
      name: 'サイスオブデス',
      cheerCost: [{ color: 'purple', count: 1 }, { color: 'colorless', count: 1 }],
      damage: 60,
    },
    {
      name: 'リーパーズジャッジメント',
      cheerCost: [{ color: 'purple', count: 2 }, { color: 'colorless', count: 1 }],
      damage: 90,
    },
  ],
  bloomEffect: { type: 'bloom_damage_boost', amount: 30, description: 'ブルーム時ダメージ+30' },
};

// ---------- 推しホロメン: 宝鐘マリン ----------

const oshiMarine: OshiHoloMemCard = {
  cardNumber: 'hBP01-039',
  name: '宝鐘マリン',
  type: 'oshiHoloMem',
  color: 'red',
  life: 5,
  oshiSkill: {
    name: 'ファンの声援',
    holoPowerCost: 1,
    effect: '自分のホロメン1体のHPを+20する',
    timing: 'action',
  },
  spOshiSkill: {
    name: 'ぺこランダムボンバー',
    holoPowerCost: 3,
    effect: 'センターのアーツダメージ+50',
    timing: 'action',
  },
};

// ---------- サポートカード ----------

const supportCheer: SupportCard = {
  cardNumber: 'hSD01-010',
  name: 'エール！',
  type: 'support',
  color: 'colorless',
  subType: 'event',
  limited: false,
  effect: 'エールデッキから1枚選んで自分のホロメンにつける',
};

const supportDraw: SupportCard = {
  cardNumber: 'hSD01-011',
  name: 'ファンレター',
  type: 'support',
  color: 'colorless',
  subType: 'event',
  limited: false,
  effect: 'デッキから2枚ドローする',
};

const supportHeal: SupportCard = {
  cardNumber: 'hSD01-012',
  name: '応急手当',
  type: 'support',
  color: 'colorless',
  subType: 'item',
  limited: true,
  effect: '自分のホロメン1体のダメージを50回復する',
};

const supportReturnCheer: SupportCard = {
  cardNumber: 'hSD01-013',
  name: 'エールの回収',
  type: 'support',
  color: 'colorless',
  subType: 'event',
  limited: false,
  effect: 'アーカイブからエール1枚を自分のホロメンにつける',
};

const supportSearchDebut: SupportCard = {
  cardNumber: 'hSD01-014',
  name: 'マネージャー',
  type: 'support',
  color: 'colorless',
  subType: 'event',
  limited: true,
  effect: 'デッキからデビューホロメンを1枚手札に加える',
};

const supportPowerUp: SupportCard = {
  cardNumber: 'hSD01-015',
  name: 'やる気アップ！',
  type: 'support',
  color: 'colorless',
  subType: 'item',
  limited: false,
  effect: '自分のホロメン1体のこのターンのアーツダメージ+20',
};

const supportRehearsal: SupportCard = {
  cardNumber: 'hSD01-016',
  name: 'リハーサル',
  type: 'support',
  color: 'colorless',
  subType: 'event',
  limited: false,
  effect: 'デッキから2枚ドローし、手札を1枚アーカイブに送る',
};

// ---------- エールカード ----------

const blueCheer: CheerCard = {
  cardNumber: 'hSD01-020',
  name: 'ブルーエール',
  type: 'cheer',
  color: 'blue',
};

const purpleCheer: CheerCard = {
  cardNumber: 'hSD02-020',
  name: 'パープルエール',
  type: 'cheer',
  color: 'purple',
};

const colorlessCheer: CheerCard = {
  cardNumber: 'hY01-001',
  name: 'エール',
  type: 'cheer',
  color: 'colorless',
};

const redCheer: CheerCard = {
  cardNumber: 'hSD03-020',
  name: 'レッドエール',
  type: 'cheer',
  color: 'red',
};

const greenCheer: CheerCard = {
  cardNumber: 'hSD04-020',
  name: 'グリーンエール',
  type: 'cheer',
  color: 'green',
};

const whiteCheer: CheerCard = {
  cardNumber: 'hSD05-020',
  name: 'ホワイトエール',
  type: 'cheer',
  color: 'white',
};

// ========== デッキ構築 ==========

function repeat<T>(item: T, count: number): T[] {
  return Array.from({ length: count }, () => ({ ...item }));
}

export const sampleDeck1: DeckDefinition = {
  oshi: oshiTokino,
  mainDeck: [
    // ホロメン 30枚
    ...repeat(soraDebut, 4),          // 4
    ...repeat(sora1st, 4),            // 8
    ...repeat(sora2nd, 2),            // 10
    ...repeat(robocoDebut, 4),        // 14
    ...repeat(suiseiDebut, 4),        // 18
    ...repeat(mikoDebut, 4),          // 22
    ...repeat(soraDebut, 4),          // 26
    ...repeat(robocoDebut, 4),        // 30
    // サポート 20枚
    ...repeat(supportCheer, 3),       // 33
    ...repeat(supportDraw, 3),        // 36
    ...repeat(supportHeal, 3),        // 39
    ...repeat(supportReturnCheer, 3), // 42
    ...repeat(supportSearchDebut, 2), // 44
    ...repeat(supportPowerUp, 3),     // 47
    ...repeat(supportRehearsal, 3),   // 50
  ],
  cheerDeck: [
    ...repeat(blueCheer, 14),
    ...repeat(colorlessCheer, 6),
  ],
};

export const sampleDeck2: DeckDefinition = {
  oshi: oshiAZKi,
  mainDeck: [
    // ホロメン 28枚
    ...repeat(azukiDebut, 4),         // 4
    ...repeat(azki1st, 4),            // 8
    ...repeat(azki2nd, 2),            // 10
    ...repeat(matsuriDebut, 4),       // 14
    ...repeat(fubukiDebut, 4),        // 18
    ...repeat(aquaDebut, 4),          // 22
    ...repeat(azukiDebut, 4),         // 26
    ...repeat(matsuriDebut, 2),       // 28
    // サポート 22枚
    ...repeat(supportCheer, 3),       // 31
    ...repeat(supportDraw, 3),        // 34
    ...repeat(supportHeal, 3),        // 37
    ...repeat(supportReturnCheer, 3), // 40
    ...repeat(supportSearchDebut, 2), // 42
    ...repeat(supportPowerUp, 4),     // 46
    ...repeat(supportRehearsal, 4),   // 50
  ],
  cheerDeck: [
    ...repeat(purpleCheer, 14),
    ...repeat(colorlessCheer, 6),
  ],
};

// デッキ3: ぺこらデッキ（トリガースキル型）
export const sampleDeck3: DeckDefinition = {
  oshi: oshiPekora,
  mainDeck: [
    // ホロメン 30枚
    ...repeat(pekoraDebut, 4),        // 4
    ...repeat(pekora1st, 4),          // 8
    ...repeat(pekora2nd, 2),          // 10
    ...repeat(suiseiDebut, 4),        // 14
    ...repeat(suisei1st, 3),          // 17
    ...repeat(suisei2nd, 1),          // 18
    ...repeat(lamyDebut, 4),          // 22
    ...repeat(guraDebut, 4),          // 26
    ...repeat(robocoDebut, 4),        // 30
    // サポート 20枚
    ...repeat(supportCheer, 3),       // 33
    ...repeat(supportDraw, 3),        // 36
    ...repeat(supportHeal, 2),        // 38
    ...repeat(supportReturnCheer, 3), // 41
    ...repeat(supportSearchDebut, 2), // 43
    ...repeat(supportPowerUp, 4),     // 47
    ...repeat(supportRehearsal, 3),   // 50
  ],
  cheerDeck: [
    ...repeat(blueCheer, 14),
    ...repeat(colorlessCheer, 6),
  ],
};

// デッキ4: フブキデッキ（ステージスキル+トリガー型）
export const sampleDeck4: DeckDefinition = {
  oshi: oshiFubuki,
  mainDeck: [
    // ホロメン 28枚
    ...repeat(fubukiDebut, 4),        // 4
    ...repeat(fubuki1st, 4),          // 8
    ...repeat(fubuki2nd, 2),          // 10
    ...repeat(mikoDebut, 4),          // 14
    ...repeat(miko1st, 3),            // 17
    ...repeat(miko2nd, 1),            // 18
    ...repeat(watameDebut, 4),        // 22
    ...repeat(watame1st, 2),          // 24
    ...repeat(matsuriDebut, 4),       // 28
    // サポート 22枚
    ...repeat(supportCheer, 3),       // 31
    ...repeat(supportDraw, 4),        // 35
    ...repeat(supportHeal, 3),        // 38
    ...repeat(supportReturnCheer, 3), // 41
    ...repeat(supportSearchDebut, 2), // 43
    ...repeat(supportPowerUp, 3),     // 46
    ...repeat(supportRehearsal, 4),   // 50
  ],
  cheerDeck: [
    ...repeat(whiteCheer, 8),
    ...repeat(redCheer, 6),
    ...repeat(colorlessCheer, 6),
  ],
};

// ========== カードカタログ（デッキ構築用） ==========

export const allOshiCards: OshiHoloMemCard[] = [
  oshiTokino,
  oshiAZKi,
  oshiPekora,
  oshiFubuki,
  oshiMiko,
  oshiSubaru,
  oshiMarine,
];

export const allHoloMemCards: HoloMemCard[] = [
  soraDebut, sora1st, sora2nd,
  azukiDebut, azki1st, azki2nd,
  robocoDebut,
  suiseiDebut, suisei1st, suisei2nd,
  mikoDebut, miko1st, miko2nd,
  matsuriDebut,
  fubukiDebut, fubuki1st, fubuki2nd,
  aquaDebut,
  pekoraDebut, pekora1st, pekora2nd,
  watameDebut, watame1st,
  lamyDebut,
  guraDebut, gura1st, gura2nd,
  ayameDebut, ayame1st, ayame2nd,
  subaruDebut, subaru1st, subaru2nd,
  shionDebut, shion1st,
  flareDebut, flare1st, flare2nd,
  noelDebut, noel1st, noel2nd,
  marineDebut, marine1st, marine2nd,
  calliDebut, calli1st,
];

export const allSupportCards: SupportCard[] = [
  supportCheer,
  supportDraw,
  supportHeal,
  supportReturnCheer,
  supportSearchDebut,
  supportPowerUp,
  supportRehearsal,
];

export const allCheerCards: CheerCard[] = [
  blueCheer,
  purpleCheer,
  redCheer,
  greenCheer,
  whiteCheer,
  colorlessCheer,
];

// デッキ5: さくらみこデッキ（赤アタッカー型）
export const sampleDeck5: DeckDefinition = {
  oshi: oshiMiko,
  mainDeck: [
    // ホロメン 30枚
    ...repeat(mikoDebut, 4),          // 4
    ...repeat(miko1st, 4),            // 8
    ...repeat(miko2nd, 2),            // 10
    ...repeat(ayameDebut, 4),         // 14
    ...repeat(ayame1st, 3),           // 17
    ...repeat(ayame2nd, 1),           // 18
    ...repeat(suiseiDebut, 4),        // 22
    ...repeat(soraDebut, 4),          // 26
    ...repeat(robocoDebut, 4),        // 30
    // サポート 20枚
    ...repeat(supportCheer, 3),       // 33
    ...repeat(supportDraw, 3),        // 36
    ...repeat(supportHeal, 3),        // 39
    ...repeat(supportReturnCheer, 3), // 42
    ...repeat(supportSearchDebut, 2), // 44
    ...repeat(supportPowerUp, 3),     // 47
    ...repeat(supportRehearsal, 3),   // 50
  ],
  cheerDeck: [
    ...repeat(redCheer, 14),
    ...repeat(colorlessCheer, 6),
  ],
};

// デッキ6: 大空スバルデッキ（緑ドロー型）
export const sampleDeck6: DeckDefinition = {
  oshi: oshiSubaru,
  mainDeck: [
    // ホロメン 30枚
    ...repeat(subaruDebut, 4),        // 4
    ...repeat(subaru1st, 4),          // 8
    ...repeat(subaru2nd, 2),          // 10
    ...repeat(watameDebut, 4),        // 14
    ...repeat(watame1st, 2),          // 16
    ...repeat(matsuriDebut, 4),       // 20
    ...repeat(fubukiDebut, 4),        // 24
    ...repeat(robocoDebut, 4),        // 28
    ...repeat(soraDebut, 2),          // 30
    // サポート 20枚
    ...repeat(supportCheer, 3),       // 33
    ...repeat(supportDraw, 4),        // 37
    ...repeat(supportHeal, 2),        // 39
    ...repeat(supportReturnCheer, 3), // 42
    ...repeat(supportSearchDebut, 2), // 44
    ...repeat(supportPowerUp, 3),     // 47
    ...repeat(supportRehearsal, 3),   // 50
  ],
  cheerDeck: [
    ...repeat(greenCheer, 14),
    ...repeat(colorlessCheer, 6),
  ],
};

// デッキ7: 宝鐘マリンデッキ（赤ドロー・アタック型）
export const sampleDeck7: DeckDefinition = {
  oshi: oshiMarine,
  mainDeck: [
    // ホロメン 30枚
    ...repeat(marineDebut, 4),        // 4
    ...repeat(marine1st, 4),          // 8
    ...repeat(marine2nd, 2),          // 10
    ...repeat(flareDebut, 4),         // 14
    ...repeat(flare1st, 3),           // 17
    ...repeat(flare2nd, 1),           // 18
    ...repeat(pekoraDebut, 4),        // 22
    ...repeat(ayameDebut, 4),         // 26
    ...repeat(mikoDebut, 4),          // 30
    // サポート 20枚
    ...repeat(supportCheer, 3),       // 33
    ...repeat(supportDraw, 4),        // 37
    ...repeat(supportHeal, 2),        // 39
    ...repeat(supportReturnCheer, 3), // 42
    ...repeat(supportSearchDebut, 2), // 44
    ...repeat(supportPowerUp, 3),     // 47
    ...repeat(supportRehearsal, 3),   // 50
  ],
  cheerDeck: [
    ...repeat(redCheer, 16),
    ...repeat(colorlessCheer, 4),
  ],
};

// 全プリセットデッキ
export const presetDecks: { name: string; deck: DeckDefinition }[] = [
  { name: 'ときのそらデッキ', deck: sampleDeck1 },
  { name: 'AZKiデッキ', deck: sampleDeck2 },
  { name: '兎田ぺこらデッキ', deck: sampleDeck3 },
  { name: '白上フブキデッキ', deck: sampleDeck4 },
  { name: 'さくらみこデッキ', deck: sampleDeck5 },
  { name: '大空スバルデッキ', deck: sampleDeck6 },
  { name: '宝鐘マリンデッキ', deck: sampleDeck7 },
];

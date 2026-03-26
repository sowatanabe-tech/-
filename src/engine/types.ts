// ホロカ カードゲーム 型定義

// カードの色（属性）
export type CardColor = 'white' | 'green' | 'red' | 'blue' | 'purple' | 'yellow' | 'colorless';

// カードの基本種別
export type CardType = 'oshiHoloMem' | 'holoMem' | 'support' | 'cheer';

// ホロメンのレベル
export type HoloMemLevel = 'debut' | '1stBloom' | '2ndBloom' | 'spot';

// サポートカードのサブタイプ
export type SupportSubType = 'item' | 'event' | 'tool' | 'mascot' | 'fan';

// カードの状態
export type CardState = 'active' | 'rest'; // 縦(アクティブ) / 横(お休み)

// エールの要件（アーツ発動に必要）
export interface CheerRequirement {
  color: CardColor;
  count: number;
}

// アーツ追加効果の種別
export type ArtsEffectType =
  | 'draw'              // ドロー
  | 'heal_self'         // 自分を回復
  | 'move_cheer'        // エール移動
  | 'power_reduction'   // 相手の次のアーツダメージ減少
  | 'knockback'         // コラボをバックへ戻す
  | 'extra_damage_per_cheer'; // 付いてるエール数×Nダメージ追加

// アーツ追加効果
export interface ArtsEffect {
  type: ArtsEffectType;
  amount?: number;      // 効果量（ドロー枚数、回復量など）
  description: string;  // 効果テキスト
}

// アーツ（攻撃技）
export interface Arts {
  name: string;
  cheerCost: CheerRequirement[];  // 必要エール
  damage: number;                  // 基本ダメージ
  specialDamage?: number;          // 特攻追加ダメージ
  specialColor?: CardColor;        // 特攻対象色
  effect?: string;                 // 効果テキスト（表示用）
  artsEffects?: ArtsEffect[];      // プログラム的に処理する追加効果
}

// トリガー条件の種別
export type TriggerCondition =
  | 'on_holomem_down'       // 自分のホロメンがダウンした時
  | 'on_damage_received'    // 自分のホロメンがダメージを受けた時
  | 'on_turn_start'         // 自分のターン開始時
  | 'on_collab'             // コラボした時
  | 'on_bloom';             // ブルームした時

// 推しスキル
export interface OshiSkill {
  name: string;
  holoPowerCost: number;  // ホロパワーコスト
  effect: string;
  timing: 'action' | 'trigger' | 'stage'; // アクション型 / トリガー型 / ステージスキル（常時発動）
  triggerCondition?: TriggerCondition;     // トリガー型の場合の発動条件
  usesPerTurn?: number;                    // 1ターンの使用回数制限（デフォルト無制限）
}

// リプレイログエントリ（構造化ログ）
export interface ReplayLogEntry {
  turn: number;
  step: TurnStep | 'setup' | 'mulligan';
  player: number;        // 0 or 1
  action: string;        // アクション種別
  details: string;       // 詳細テキスト
  timestamp: number;     // エントリ番号（順序保証用）
}

// ---------- カード定義 ----------

// 基本カード情報
export interface BaseCard {
  cardNumber: string;   // カードナンバー（例: "hSD01-001"）
  name: string;
  type: CardType;
  color: CardColor;
  rarity?: string;
}

// 推しホロメンカード
export interface OshiHoloMemCard extends BaseCard {
  type: 'oshiHoloMem';
  life: number;           // ライフ（5-6）
  oshiSkill: OshiSkill;   // 推しスキル
  spOshiSkill: OshiSkill; // SP推しスキル（1回限り）
  oshiStageSkill?: OshiSkill; // 推しステージスキル
}

// ブルーム時効果の種別
export type BloomEffectType =
  | 'bloom_draw'           // ブルーム時ドロー
  | 'bloom_heal'           // ブルーム時回復
  | 'bloom_cheer'          // ブルーム時エール付与
  | 'bloom_damage_boost'   // ブルーム時ダメージバフ
  | 'bloom_search';        // ブルーム時サーチ

export interface BloomEffect {
  type: BloomEffectType;
  amount?: number;
  description: string;
}

// 常時効果の種別（ステージにいる間ずっと効果を持つ）
export type PassiveEffectType =
  | 'passive_arts_boost'      // 自分のアーツダメージ+N
  | 'passive_hp_boost'        // 自分のHP+N
  | 'passive_ally_arts_boost' // 味方全体のアーツ+N（同色限定可）
  | 'passive_damage_reduce';  // 受けるダメージ-N

export interface PassiveEffect {
  type: PassiveEffectType;
  amount: number;
  colorRestriction?: CardColor; // 効果の対象色制限（undefinedなら全色）
  description: string;
}

// ホロメンカード
export interface HoloMemCard extends BaseCard {
  type: 'holoMem';
  level: HoloMemLevel;
  hp: number;
  arts: Arts[];           // アーツ（1-2個）
  bloomFrom?: string;     // ブルーム元のカード名
  effect?: string;        // 能力テキスト
  retreatCost?: number;   // 後退コスト（将来用）
  lifeReduction?: number; // ダウン時ライフ減少数（デフォルト1、一部2）
  bloomEffect?: BloomEffect; // ブルーム時効果
  passiveEffect?: PassiveEffect; // 常時効果（ステージにいる間有効）
}

// サポートカード
export interface SupportCard extends BaseCard {
  type: 'support';
  subType: SupportSubType;
  limited: boolean;        // LIMITED（1ターン1枚制限）
  effect: string;
}

// エールカード
export interface CheerCard extends BaseCard {
  type: 'cheer';
}

// カード統合型
export type GameCard = OshiHoloMemCard | HoloMemCard | SupportCard | CheerCard;

// ---------- ゲーム中のカードインスタンス ----------

// ゲーム中の一意なカードID
export type CardInstanceId = string;

// バフ効果
export interface Buff {
  type: 'artsDamageBoost' | 'hpBoost';
  amount: number;
  duration: 'thisTurn' | 'nextArts' | 'permanent';
  sourceSkillName: string;
}

// ゲーム上のカードインスタンス
export interface CardInstance {
  instanceId: CardInstanceId;
  card: GameCard;
  state: CardState;
  attachedCheer: CardInstance[];  // 付けられたエールカード
  damage: number;                 // 受けているダメージ
  faceDown: boolean;              // 裏向きかどうか
  buffs: Buff[];                  // 適用中のバフ
}

// ---------- ゲーム状態 ----------

export type Zone = 'oshi' | 'center' | 'collab' | 'back' | 'deck' | 'cheerDeck' | 'life' | 'holoPower' | 'archive' | 'hand';

export interface PlayerState {
  playerId: string;
  name: string;
  oshi: CardInstance | null;              // 推しポジション
  center: CardInstance | null;            // センターポジション
  collab: CardInstance | null;            // コラボポジション
  back: CardInstance[];                   // バックポジション
  deck: CardInstance[];                   // デッキ
  hand: CardInstance[];                   // 手札
  cheerDeck: CardInstance[];              // エールデッキ
  life: CardInstance[];                   // ライフ（裏向きエール）
  holoPower: CardInstance[];              // ホロパワー
  archive: CardInstance[];                // アーカイブ
  usedSpOshiSkill: boolean;              // SP推しスキル使用済み
  usedLimitedThisTurn: boolean;          // このターンLIMITEDサポート使用済み
  usedCollabThisTurn: boolean;           // このターンコラボ使用済み
  triggerSkillUsedThisTurn: number;      // このターンのトリガースキル発動回数
}

export type TurnStep = 'reset' | 'draw' | 'cheer' | 'main' | 'performance' | 'end';

export type GamePhase = 'setup' | 'mulligan' | 'playing' | 'finished';

// マリガン状態
export interface MulliganState {
  player0Done: boolean;
  player1Done: boolean;
}

// 手札から捨てるカードの選択を待つ状態
export interface PendingDiscard {
  count: number;         // 捨てる枚数
  reason: string;        // 理由（表示用）
}

export interface GameState {
  phase: GamePhase;
  turnNumber: number;
  currentPlayer: 0 | 1;          // 0 or 1
  currentStep: TurnStep;
  players: [PlayerState, PlayerState];
  firstPlayer: 0 | 1;            // 先攻
  winner: 0 | 1 | null;
  winReason: string | null;
  log: string[];                   // ゲームログ（表示用テキスト）
  replayLog: ReplayLogEntry[];     // リプレイ用構造化ログ
  performanceArtsUsed: {           // パフォーマンスステップでアーツ使用済みフラグ
    center: boolean;
    collab: boolean;
  };
  mulligan: MulliganState;         // マリガン状態
  pendingDiscard: PendingDiscard | null;  // 手札捨て選択待ち
}

// ---------- プレイヤーアクション ----------

export type ActionType =
  | 'placeHoloMem'       // ホロメンをバックに配置
  | 'bloom'              // ブルーム
  | 'collab'             // コラボ
  | 'useOshiSkill'       // 推しスキル使用
  | 'useSpOshiSkill'     // SP推しスキル使用
  | 'useSupport'         // サポートカード使用
  | 'useArts'            // アーツ使用
  | 'attachCheer'        // エールをつける
  | 'endStep'            // ステップ終了
  | 'endMain'            // メインステップ終了
  | 'endPerformance'     // パフォーマンスステップ終了
  | 'retreat';           // 後退

export interface GameAction {
  type: ActionType;
  playerId: number;       // 0 or 1
  sourceId?: CardInstanceId;   // 使用元カード
  targetId?: CardInstanceId;   // 対象カード
  artsIndex?: number;          // アーツのインデックス
}

// ---------- デッキ定義 ----------

export interface DeckDefinition {
  oshi: OshiHoloMemCard;
  mainDeck: GameCard[];    // 50枚（ホロメン+サポート）
  cheerDeck: CheerCard[];  // 20枚
}

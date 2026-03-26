import { useState, useCallback } from 'react';
import {
  OshiHoloMemCard,
  HoloMemCard,
  SupportCard,
  CheerCard,
  DeckDefinition,
  GameCard,
} from '../engine/types';
import {
  allOshiCards,
  allHoloMemCards,
  allSupportCards,
  allCheerCards,
} from '../data/sampleCards';
import styles from '../styles/board.module.css';

interface DeckBuilderProps {
  onSave: (name: string, deck: DeckDefinition) => void;
  onCancel: () => void;
  initialDeck?: DeckDefinition;
  initialName?: string;
}

type TabType = 'oshi' | 'holomem' | 'support' | 'cheer';

export function DeckBuilder({ onSave, onCancel, initialDeck, initialName }: DeckBuilderProps) {
  const [activeTab, setActiveTab] = useState<TabType>('oshi');
  const [deckName, setDeckName] = useState(initialName ?? '');
  const [selectedOshi, setSelectedOshi] = useState<OshiHoloMemCard | null>(
    initialDeck?.oshi ?? null
  );
  const [mainDeckCards, setMainDeckCards] = useState<GameCard[]>(
    initialDeck?.mainDeck ?? []
  );
  const [cheerDeckCards, setCheerDeckCards] = useState<CheerCard[]>(
    initialDeck?.cheerDeck ?? []
  );

  const mainDeckCount = mainDeckCards.length;
  const cheerDeckCount = cheerDeckCards.length;

  // カード枚数カウント
  const countCard = useCallback((cards: GameCard[], cardNumber: string) => {
    return cards.filter(c => c.cardNumber === cardNumber).length;
  }, []);

  const countCheer = useCallback((cards: CheerCard[], cardNumber: string) => {
    return cards.filter(c => c.cardNumber === cardNumber).length;
  }, []);

  // メインデッキにカード追加（同名4枚まで）
  const addToMainDeck = useCallback((card: GameCard) => {
    setMainDeckCards(prev => {
      if (prev.length >= 50) return prev;
      const count = prev.filter(c => c.cardNumber === card.cardNumber).length;
      if (count >= 4) return prev;
      return [...prev, { ...card }];
    });
  }, []);

  // メインデッキからカード除去
  const removeFromMainDeck = useCallback((cardNumber: string) => {
    setMainDeckCards(prev => {
      const idx = prev.findLastIndex(c => c.cardNumber === cardNumber);
      if (idx === -1) return prev;
      return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
    });
  }, []);

  // エールデッキにカード追加
  const addToCheerDeck = useCallback((card: CheerCard) => {
    setCheerDeckCards(prev => {
      if (prev.length >= 20) return prev;
      return [...prev, { ...card }];
    });
  }, []);

  // エールデッキからカード除去
  const removeFromCheerDeck = useCallback((cardNumber: string) => {
    setCheerDeckCards(prev => {
      const idx = prev.findLastIndex(c => c.cardNumber === cardNumber);
      if (idx === -1) return prev;
      return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
    });
  }, []);

  // デッキバリデーション
  const isValid = selectedOshi !== null && mainDeckCount === 50 && cheerDeckCount === 20;

  const handleSave = useCallback(() => {
    if (!selectedOshi || !isValid) return;
    const name = deckName.trim() || `${selectedOshi.name}カスタムデッキ`;
    onSave(name, {
      oshi: selectedOshi,
      mainDeck: mainDeckCards,
      cheerDeck: cheerDeckCards,
    });
  }, [selectedOshi, mainDeckCards, cheerDeckCards, deckName, isValid, onSave]);

  // メインデッキ内のカードをグループ化
  const mainDeckGroups = mainDeckCards.reduce<Record<string, { card: GameCard; count: number }>>((acc, card) => {
    if (!acc[card.cardNumber]) {
      acc[card.cardNumber] = { card, count: 0 };
    }
    acc[card.cardNumber].count++;
    return acc;
  }, {});

  // エールデッキ内のカードをグループ化
  const cheerDeckGroups = cheerDeckCards.reduce<Record<string, { card: CheerCard; count: number }>>((acc, card) => {
    if (!acc[card.cardNumber]) {
      acc[card.cardNumber] = { card, count: 0 };
    }
    acc[card.cardNumber].count++;
    return acc;
  }, {});

  return (
    <div className={styles.setupOverlay} style={{ overflow: 'auto' }}>
      <h2 className={styles.setupTitle}>デッキ構築</h2>

      {/* デッキ名入力 */}
      <input
        type="text"
        placeholder="デッキ名を入力..."
        value={deckName}
        onChange={(e) => setDeckName(e.target.value)}
        style={{
          padding: '6px 12px',
          fontSize: '14px',
          background: '#1a1a2e',
          color: '#eee',
          border: '1px solid #0f3460',
          borderRadius: '4px',
          width: '300px',
          textAlign: 'center',
        }}
      />

      {/* デッキ枚数 */}
      <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#aaa' }}>
        <span>推し: {selectedOshi ? selectedOshi.name : '未選択'}</span>
        <span style={{ color: mainDeckCount === 50 ? '#4ade80' : '#f87171' }}>
          メインデッキ: {mainDeckCount}/50
        </span>
        <span style={{ color: cheerDeckCount === 20 ? '#4ade80' : '#f87171' }}>
          エールデッキ: {cheerDeckCount}/20
        </span>
      </div>

      {/* タブ */}
      <div style={{ display: 'flex', gap: '4px' }}>
        {(['oshi', 'holomem', 'support', 'cheer'] as TabType[]).map(tab => (
          <button
            key={tab}
            className={styles.setupButton}
            style={{
              background: activeTab === tab ? '#e94560' : '#333',
              padding: '4px 12px',
              fontSize: '12px',
            }}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'oshi' ? '推し' : tab === 'holomem' ? 'ホロメン' : tab === 'support' ? 'サポート' : 'エール'}
          </button>
        ))}
      </div>

      {/* カードリスト */}
      <div style={{
        display: 'flex',
        gap: '16px',
        maxWidth: '900px',
        width: '100%',
        minHeight: '300px',
      }}>
        {/* 左: カタログ */}
        <div style={{
          flex: 1,
          background: '#16213e',
          borderRadius: '6px',
          padding: '8px',
          overflow: 'auto',
          maxHeight: '350px',
        }}>
          <div style={{ fontSize: '11px', color: '#aaa', marginBottom: '4px' }}>カード一覧</div>
          {activeTab === 'oshi' && allOshiCards.map(card => (
            <CatalogRow
              key={card.cardNumber}
              name={card.name}
              detail={`Life:${card.life} ${card.color} | ${card.oshiSkill.name}(${card.oshiSkill.holoPowerCost})`}
              color={card.color}
              selected={selectedOshi?.cardNumber === card.cardNumber}
              onClick={() => setSelectedOshi(card)}
            />
          ))}
          {activeTab === 'holomem' && allHoloMemCards.map(card => (
            <CatalogRow
              key={card.cardNumber}
              name={`${card.name} [${levelLabel(card.level)}]`}
              detail={`HP:${card.hp} ${card.color} | ${card.arts.map(a => `${a.name}(${a.damage})`).join(', ')}`}
              color={card.color}
              count={countCard(mainDeckCards, card.cardNumber)}
              onAdd={() => addToMainDeck(card)}
              onRemove={() => removeFromMainDeck(card.cardNumber)}
            />
          ))}
          {activeTab === 'support' && allSupportCards.map(card => (
            <CatalogRow
              key={card.cardNumber}
              name={`${card.name} ${card.limited ? '[LIMITED]' : ''}`}
              detail={card.effect}
              color={card.color}
              count={countCard(mainDeckCards, card.cardNumber)}
              onAdd={() => addToMainDeck(card)}
              onRemove={() => removeFromMainDeck(card.cardNumber)}
            />
          ))}
          {activeTab === 'cheer' && allCheerCards.map(card => (
            <CatalogRow
              key={card.cardNumber}
              name={card.name}
              detail={card.color}
              color={card.color}
              count={countCheer(cheerDeckCards, card.cardNumber)}
              onAdd={() => addToCheerDeck(card)}
              onRemove={() => removeFromCheerDeck(card.cardNumber)}
            />
          ))}
        </div>

        {/* 右: 現在のデッキ内容 */}
        <div style={{
          width: '280px',
          background: '#16213e',
          borderRadius: '6px',
          padding: '8px',
          overflow: 'auto',
          maxHeight: '350px',
        }}>
          <div style={{ fontSize: '11px', color: '#aaa', marginBottom: '4px' }}>デッキ内容</div>
          {selectedOshi && (
            <div style={{ fontSize: '10px', color: '#e94560', marginBottom: '4px', padding: '2px 4px', background: 'rgba(233,69,96,0.1)', borderRadius: '3px' }}>
              推し: {selectedOshi.name}
            </div>
          )}
          <div style={{ fontSize: '9px', color: '#888', marginBottom: '2px' }}>メインデッキ ({mainDeckCount}/50)</div>
          {Object.values(mainDeckGroups).map(({ card, count }) => (
            <DeckRow
              key={card.cardNumber}
              name={card.type === 'holoMem' ? `${card.name} [${levelLabel((card as HoloMemCard).level)}]` : card.name}
              count={count}
              color={card.color}
              onRemove={() => removeFromMainDeck(card.cardNumber)}
            />
          ))}
          <div style={{ fontSize: '9px', color: '#888', marginTop: '4px', marginBottom: '2px' }}>エールデッキ ({cheerDeckCount}/20)</div>
          {Object.values(cheerDeckGroups).map(({ card, count }) => (
            <DeckRow
              key={card.cardNumber}
              name={card.name}
              count={count}
              color={card.color}
              onRemove={() => removeFromCheerDeck(card.cardNumber)}
            />
          ))}
        </div>
      </div>

      {/* ボタン */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          className={styles.setupButton}
          style={{ background: '#555' }}
          onClick={onCancel}
        >
          キャンセル
        </button>
        <button
          className={styles.setupButton}
          disabled={!isValid}
          onClick={handleSave}
        >
          保存 {!isValid && `(${!selectedOshi ? '推し未選択' : mainDeckCount !== 50 ? `メイン${mainDeckCount}/50` : `エール${cheerDeckCount}/20`})`}
        </button>
      </div>
    </div>
  );
}

// カタログ行
function CatalogRow({
  name,
  detail,
  color,
  count,
  selected,
  onClick,
  onAdd,
  onRemove,
}: {
  name: string;
  detail: string;
  color: string;
  count?: number;
  selected?: boolean;
  onClick?: () => void;
  onAdd?: () => void;
  onRemove?: () => void;
}) {
  const borderColor = colorMap[color] || '#555';
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        padding: '3px 4px',
        borderLeft: `3px solid ${borderColor}`,
        marginBottom: '2px',
        background: selected ? 'rgba(233,69,96,0.2)' : 'rgba(0,0,0,0.2)',
        borderRadius: '2px',
        cursor: onClick ? 'pointer' : undefined,
      }}
      onClick={onClick}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#eee', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {name}
        </div>
        <div style={{ fontSize: '8px', color: '#888', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {detail}
        </div>
      </div>
      {count !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          <button
            onClick={(e) => { e.stopPropagation(); onRemove?.(); }}
            style={{ width: '18px', height: '18px', fontSize: '10px', background: '#333', color: '#eee', border: '1px solid #555', borderRadius: '2px', cursor: 'pointer', padding: 0 }}
            disabled={count === 0}
          >
            -
          </button>
          <span style={{ fontSize: '10px', color: '#eee', width: '14px', textAlign: 'center' }}>{count}</span>
          <button
            onClick={(e) => { e.stopPropagation(); onAdd?.(); }}
            style={{ width: '18px', height: '18px', fontSize: '10px', background: '#333', color: '#eee', border: '1px solid #555', borderRadius: '2px', cursor: 'pointer', padding: 0 }}
          >
            +
          </button>
        </div>
      )}
    </div>
  );
}

// デッキ内容行
function DeckRow({
  name,
  count,
  color,
  onRemove,
}: {
  name: string;
  count: number;
  color: string;
  onRemove: () => void;
}) {
  const borderColor = colorMap[color] || '#555';
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        padding: '2px 4px',
        borderLeft: `2px solid ${borderColor}`,
        marginBottom: '1px',
        background: 'rgba(0,0,0,0.15)',
        borderRadius: '2px',
        fontSize: '9px',
      }}
    >
      <span style={{ flex: 1, color: '#ccc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {name}
      </span>
      <span style={{ color: '#aaa' }}>x{count}</span>
      <button
        onClick={onRemove}
        style={{ width: '14px', height: '14px', fontSize: '8px', background: '#333', color: '#eee', border: '1px solid #555', borderRadius: '2px', cursor: 'pointer', padding: 0 }}
      >
        -
      </button>
    </div>
  );
}

function levelLabel(level: string): string {
  switch (level) {
    case 'debut': return 'D';
    case '1stBloom': return '1st';
    case '2ndBloom': return '2nd';
    case 'spot': return 'Sp';
    default: return level;
  }
}

const colorMap: Record<string, string> = {
  blue: '#3b82f6',
  red: '#ef4444',
  green: '#22c55e',
  purple: '#a855f7',
  white: '#f8fafc',
  yellow: '#eab308',
  colorless: '#9ca3af',
};

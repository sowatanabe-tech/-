// リプレイデータのエクスポート/インポート
import { GameState, ReplayLogEntry } from './types';

export interface ReplaySummary {
  player1: string;
  player2: string;
  winner: string | null;
  winReason: string | null;
  totalTurns: number;
  totalActions: number;
  entries: ReplayLogEntry[];
}

// ゲーム状態からリプレイサマリーを生成
export function exportReplay(state: GameState): ReplaySummary {
  return {
    player1: state.players[0].name,
    player2: state.players[1].name,
    winner: state.winner !== null ? state.players[state.winner].name : null,
    winReason: state.winReason,
    totalTurns: state.turnNumber,
    totalActions: state.replayLog.length,
    entries: [...state.replayLog],
  };
}

// リプレイサマリーを読みやすいテキスト形式に変換
export function replayToText(replay: ReplaySummary): string {
  const lines: string[] = [];

  lines.push('=== ホロカ対戦リプレイ ===');
  lines.push(`${replay.player1} vs ${replay.player2}`);
  lines.push(`ターン数: ${replay.totalTurns}`);
  if (replay.winner) {
    lines.push(`勝者: ${replay.winner} (${replay.winReason})`);
  }
  lines.push('');

  let currentTurn = -1;
  for (const entry of replay.entries) {
    if (entry.turn !== currentTurn) {
      currentTurn = entry.turn;
      lines.push(`--- ターン ${currentTurn} ---`);
    }

    const playerName = entry.player === 0 ? replay.player1 : replay.player2;
    lines.push(`  [${stepLabel(entry.step)}] ${playerName}: ${entry.action} - ${entry.details}`);
  }

  return lines.join('\n');
}

function stepLabel(step: string): string {
  const labels: Record<string, string> = {
    reset: 'リセット',
    draw: 'ドロー',
    cheer: 'エール',
    main: 'メイン',
    performance: 'パフォーマンス',
    end: 'エンド',
    setup: 'セットアップ',
    mulligan: 'マリガン',
  };
  return labels[step] || step;
}

// リプレイデータをJSON文字列にシリアライズ
export function serializeReplay(replay: ReplaySummary): string {
  return JSON.stringify(replay, null, 2);
}

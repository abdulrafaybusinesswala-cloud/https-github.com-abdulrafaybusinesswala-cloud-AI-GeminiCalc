export enum ButtonVariant {
  DEFAULT = 'DEFAULT',
  PRIMARY = 'PRIMARY',
  SECONDARY = 'SECONDARY',
  ACCENT = 'ACCENT',
  GHOST = 'GHOST'
}

export enum CalculatorMode {
  STANDARD = 'STANDARD',
  AI = 'AI'
}

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  isAi?: boolean;
}
import type { UserOptions } from '@/src/types/user';

const normalizeColor = (value?: string): string =>
  typeof value === 'string' ? value.trim().toLowerCase() : '';

const legacyBackgrounds = new Set(['#202937', '#18181b']);
const legacyButtonColors = new Set(['#fff', '#ffffff']);
const legacyTextColors = new Set(['#9ca3af']);

export const getProfileTheme = (options?: Partial<UserOptions>): UserOptions => {
  const background = normalizeColor(options?.color);
  const button = normalizeColor(options?.buttonColor);
  const text = normalizeColor(options?.textColor);
  const hasLegacyBackground = !background || legacyBackgrounds.has(background);
  const hasLegacyButton = !button || legacyButtonColors.has(button);
  const hasLegacyText = !text || legacyTextColors.has(text);

  return {
    color: hasLegacyBackground ? '#08050f' : (options?.color ?? '#08050f'),
    buttonColor: hasLegacyButton ? '#7c3aed' : (options?.buttonColor ?? '#7c3aed'),
    buttonText: hasLegacyButton ? '#ffffff' : options?.buttonText || '#ffffff',
    buttonRadius: hasLegacyButton ? 'rounded-xl' : options?.buttonRadius || 'rounded-xl',
    textColor: hasLegacyText ? '#f5f3ff' : (options?.textColor ?? '#f5f3ff'),
  };
};

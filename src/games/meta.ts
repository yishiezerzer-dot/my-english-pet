// Menu metadata for the pet mini-games (kept import-free so Games.tsx can spread it without an import cycle).
export const PET_GAME_META: Record<string, { he: string; icon: string; color: string; hint: string }> = {
  feed: { he: 'מאכילים את החיה', icon: '🥕', color: '#ffe0c2', hint: 'אוכל' },
  abc: { he: 'קופצים על האותיות', icon: '🔤', color: '#d9f7d0', hint: 'סדר האותיות' },
  simon: { he: 'עושים כמוני', icon: '🤸', color: '#ffd9ec', hint: 'גוף ופעולות' },
  balloons: { he: 'בלונים', icon: '🎈', color: '#dcebff', hint: 'צבעים ומספרים' },
}
export const PET_GAMES = Object.keys(PET_GAME_META)

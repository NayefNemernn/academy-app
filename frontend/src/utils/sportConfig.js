// Central config for each sport — used across all pages and components
export const SPORT_CONFIG = {
  football: {
    label:       'Football Academy',
    emoji:       '⚽',
    color:       'football',
    primary:     '#16a34a',   // football-600
    light:       '#dcfce7',   // football-100
    dark:        '#14532d',   // football-900
    textDark:    '#15803d',   // football-700
    gradient:    'from-football-600 to-football-800',
    bgLight:     'bg-football-50',
    border:      'border-football-200',
    badge:       'badge-football',
    btn:         'btn-football',
    ring:        'focus:ring-football-500',
    navActive:   'bg-football-50 text-football-700 border-l-2 border-football-600',
    path:        '/football',
  },
  basketball: {
    label:       'Basketball Academy',
    emoji:       '🏀',
    color:       'basketball',
    primary:     '#ea580c',   // basketball-600
    light:       '#ffedd5',   // basketball-100
    dark:        '#7c2d12',   // basketball-900
    textDark:    '#c2410c',   // basketball-700
    gradient:    'from-basketball-600 to-basketball-800',
    bgLight:     'bg-basketball-50',
    border:      'border-basketball-200',
    badge:       'badge-basketball',
    btn:         'btn-basketball',
    ring:        'focus:ring-basketball-500',
    navActive:   'bg-basketball-50 text-basketball-700 border-l-2 border-basketball-600',
    path:        '/basketball',
  },
  playground: {
    label:       'Playground',
    emoji:       '🏟️',
    color:       'playground',
    primary:     '#2563eb',
    light:       '#dbeafe',
    gradient:    'from-playground-600 to-playground-800',
    path:        '/reserve',
  },
}

export const getSportConfig = (sport) => SPORT_CONFIG[sport] ?? SPORT_CONFIG.football

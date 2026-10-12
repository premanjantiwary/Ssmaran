// SMARAN Game Registry
window.SMARAN_GAMES_REGISTRY = [
  { id: "daily-routine", nameKey: "gameRoutine", domain: "orientation", icon: "🌅", path: "/games/daily-routine/index.html", minLevel: 1, maxLevel: 3, enabled: true },
  { id: "sequence-recall", nameKey: "gameSequence", domain: "memory", icon: "🔢", path: "/games/sequence-recall/index.html", minLevel: 1, maxLevel: 3, enabled: true },
  { id: "family-memory", nameKey: "gameFamily", domain: "reminiscence", icon: "👨‍👩‍👧", path: "/games/family-memory/index.html", minLevel: 1, maxLevel: 3, enabled: true },
  { id: "visual-memory", nameKey: "gameVisual", domain: "visuospatial", icon: "👁️", path: "/games/visual-memory/index.html", minLevel: 1, maxLevel: 3, enabled: true },
  { id: "attention-pattern", nameKey: "gamePattern", domain: "attention", icon: "🧩", path: "/games/attention-pattern/index.html", minLevel: 1, maxLevel: 3, enabled: true },
  { id: "regional-festivals", nameKey: "gameFestivals", domain: "language", icon: "🎉", path: "/games/regional-festivals/index.html", minLevel: 1, maxLevel: 3, enabled: true },
  { id: "sur-smaran", nameKey: "gameMusic", domain: "reminiscence", icon: "🎵", path: "/games/sur-smaran/index.html", minLevel: 1, maxLevel: 3, enabled: true }
];

window.SmaranGame = {
  getGames: function() { return window.SMARAN_GAMES_REGISTRY.filter(g => g.enabled); },
  getGame: function(id) { return window.SMARAN_GAMES_REGISTRY.find(g => g.id === id); }
};

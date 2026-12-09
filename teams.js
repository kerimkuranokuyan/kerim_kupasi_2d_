export const INITIAL_TEAMS = [
  {
    id: 'anadolu',
    name: 'Anadolu Yıldızları',
    color: '#dc2626',
    secondaryColor: '#ffffff',
    formation: '2-2-1',
    mentality: 'balanced',
    players: [
      { num: 1, name: 'Kerem Kaya', pos: 'KL', rating: 81, stamina: 100 },
      { num: 4, name: 'Mert Demir', pos: 'DF', rating: 79, stamina: 100 },
      { num: 5, name: 'Caner Yılmaz', pos: 'DF', rating: 78, stamina: 100 },
      { num: 8, name: 'Arda Şahin', pos: 'OS', rating: 83, stamina: 100 },
      { num: 10, name: 'Emre Öztürk', pos: 'OS', rating: 84, stamina: 100 },
      { num: 9, name: 'Burak Çelik', pos: 'FV', rating: 85, stamina: 100 }
    ]
  },
  {
    id: 'kuzey',
    name: 'Kuzey Fırtınası',
    color: '#2563eb',
    secondaryColor: '#facc15',
    formation: '1-2-2',
    mentality: 'attack',
    players: [
      { num: 1, name: 'Uğur Aksoy', pos: 'KL', rating: 80, stamina: 100 },
      { num: 3, name: 'Kaan Aydın', pos: 'DF', rating: 81, stamina: 100 },
      { num: 6, name: 'Eren Arslan', pos: 'OS', rating: 82, stamina: 100 },
      { num: 7, name: 'Yusuf Koç', pos: 'OS', rating: 80, stamina: 100 },
      { num: 11, name: 'Semih Kurt', pos: 'FV', rating: 84, stamina: 100 },
      { num: 9, name: 'Tarik Özkan', pos: 'FV', rating: 82, stamina: 100 }
    ]
  },
  {
    id: 'bati',
    name: 'Batı Gücü SK',
    color: '#f59e0b',
    secondaryColor: '#0f172a',
    formation: '3-1-1',
    mentality: 'defend',
    players: [
      { num: 1, name: 'Altay Doğan', pos: 'KL', rating: 83, stamina: 100 },
      { num: 2, name: 'Ozan Aslan', pos: 'DF', rating: 80, stamina: 100 },
      { num: 4, name: 'Serdar Yavuz', pos: 'DF', rating: 79, stamina: 100 },
      { num: 5, name: 'Hakan Polat', pos: 'DF', rating: 78, stamina: 100 },
      { num: 8, name: 'İrfan Güneş', pos: 'OS', rating: 81, stamina: 100 },
      { num: 9, name: 'Cenk Yıldırım', pos: 'FV', rating: 82, stamina: 100 }
    ]
  },
  {
    id: 'guney',
    name: 'Güney Kartalları',
    color: '#16a34a',
    secondaryColor: '#ffffff',
    formation: '2-2-1',
    mentality: 'balanced',
    players: [
      { num: 1, name: 'Volkan Şen', pos: 'KL', rating: 79, stamina: 100 },
      { num: 3, name: 'Onur Tekin', pos: 'DF', rating: 78, stamina: 100 },
      { num: 4, name: 'Barış Erdem', pos: 'DF', rating: 80, stamina: 100 },
      { num: 7, name: 'Kerim Aktaş', pos: 'OS', rating: 85, stamina: 100 },
      { num: 10, name: 'Selçuk Kaya', pos: 'OS', rating: 81, stamina: 100 },
      { num: 9, name: 'Umut Bulut', pos: 'FV', rating: 80, stamina: 100 }
    ]
  },
  {
    id: 'dogu',
    name: 'Doğu Efeleri',
    color: '#7c3aed',
    secondaryColor: '#ffffff',
    formation: '2-2-1',
    mentality: 'attack',
    players: [
      { num: 1, name: 'Sinan Bolat', pos: 'KL', rating: 78, stamina: 100 },
      { num: 2, name: 'Tolga Ciğerci', pos: 'DF', rating: 77, stamina: 100 },
      { num: 5, name: 'İsmail Köybaşı', pos: 'DF', rating: 78, stamina: 100 },
      { num: 6, name: 'Salih Uçan', pos: 'OS', rating: 82, stamina: 100 },
      { num: 10, name: 'Deniz Türüç', pos: 'OS', rating: 81, stamina: 100 },
      { num: 9, name: 'Halil Derviş', pos: 'FV', rating: 83, stamina: 100 }
    ]
  }
];

export function generateFixtures(teams) {
  // 5 takımlı tek devreli lig fikstürü (Her hafta 2 maç, 1 takım BAY)
  const ids = teams.map(t => t.id);
  const rounds = [
    { week: 1, matches: [[ids[0], ids[1]], [ids[2], ids[3]]], bye: ids[4] },
    { week: 2, matches: [[ids[4], ids[0]], [ids[1], ids[2]]], bye: ids[3] },
    { week: 3, matches: [[ids[3], ids[4]], [ids[0], ids[2]]], bye: ids[1] },
    { week: 4, matches: [[ids[1], ids[3]], [ids[4], ids[2]]], bye: ids[0] },
    { week: 5, matches: [[ids[2], ids[4]], [ids[3], ids[0]]], bye: ids[1] }
  ];

  const fixtures = [];
  rounds.forEach(r => {
    r.matches.forEach(([homeId, awayId]) => {
      fixtures.push({
        week: r.week,
        homeId,
        awayId,
        homeGoals: null,
        awayGoals: null,
        played: false
      });
    });
  });
  return fixtures;
}

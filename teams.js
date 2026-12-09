export const INITIAL_TEAMS = [
  {
    id: "anadolu",
    name: "Anadolu Yıldızları",
    color: "#dc2626",
    players: [
      { number: 1, name: "Mert Kaya", pos: "KL", rating: 78, fitness: 100 },
      { number: 4, name: "Serkan Demir", pos: "DF", rating: 76, fitness: 100 },
      { number: 5, name: "Ozan Çelik", pos: "DF", rating: 77, fitness: 100 },
      { number: 8, name: "Emre Aydın", pos: "OS", rating: 80, fitness: 100 },
      { number: 10, name: "Kerem Arslan", pos: "OS", rating: 82, fitness: 100 },
      { number: 9, name: "Burak Şahin", pos: "FV", rating: 81, fitness: 100 }
    ]
  },
  {
    id: "kuzey",
    name: "Kuzey Fırtınası",
    color: "#1d4ed8",
    players: [
      { number: 1, name: "Uğur Yıldız", pos: "KL", rating: 79, fitness: 100 },
      { number: 3, name: "Kaan Kurt", pos: "DF", rating: 75, fitness: 100 },
      { number: 6, name: "Tolgay Acar", pos: "DF", rating: 76, fitness: 100 },
      { number: 7, name: "Yusuf Öztürk", pos: "OS", rating: 79, fitness: 100 },
      { number: 11, name: "Caner Koç", pos: "OS", rating: 78, fitness: 100 },
      { number: 9, name: "Deniz Aksoy", pos: "FV", rating: 82, fitness: 100 }
    ]
  },
  {
    id: "bati",
    name: "Batı Gücü SK",
    color: "#d97706",
    players: [
      { number: 1, name: "Altay Polat", pos: "KL", rating: 77, fitness: 100 },
      { number: 2, name: "Barış Tekin", pos: "DF", rating: 78, fitness: 100 },
      { number: 4, name: "Sinan Yavuz", pos: "DF", rating: 76, fitness: 100 },
      { number: 8, name: "Onur Güneş", pos: "OS", rating: 81, fitness: 100 },
      { number: 10, name: "Arda Korkmaz", pos: "OS", rating: 80, fitness: 100 },
      { number: 9, name: "Eren Bulut", pos: "FV", rating: 79, fitness: 100 }
    ]
  },
  {
    id: "guney",
    name: "Güney Kartalları",
    color: "#111827",
    players: [
      { number: 1, name: "Ersin Doğan", pos: "KL", rating: 76, fitness: 100 },
      { number: 3, name: "Necip Kara", pos: "DF", rating: 77, fitness: 100 },
      { number: 5, name: "Tayyip Aslan", pos: "DF", rating: 78, fitness: 100 },
      { number: 6, name: "Salih Uçan", pos: "OS", rating: 79, fitness: 100 },
      { number: 10, name: "Gedson Tan", pos: "OS", rating: 81, fitness: 100 },
      { number: 9, name: "Semih Kılıç", pos: "FV", rating: 80, fitness: 100 }
    ]
  },
  {
    id: "dogu",
    name: "Doğu Efeleri",
    color: "#7c3aed",
    players: [
      { number: 1, name: "Volkan Erdem", pos: "KL", rating: 78, fitness: 100 },
      { number: 2, name: "Ferdi Tunç", pos: "DF", rating: 79, fitness: 100 },
      { number: 4, name: "Çağlar Sönmez", pos: "DF", rating: 78, fitness: 100 },
      { number: 8, name: "İsmail Yüce", pos: "OS", rating: 77, fitness: 100 },
      { number: 10, name: "İrfan Özkan", pos: "OS", rating: 81, fitness: 100 },
      { number: 9, name: "Cenk Turan", pos: "FV", rating: 79, fitness: 100 }
    ]
  }
];

export function generateFixtures(teams) {
  const ids = teams.map((t) => t.id);
  // 5 takımlı ligde her hafta 2 maç oynanır, 1 takım bay geçer (toplam 5 hafta)
  return [
    {
      week: 1,
      bye: ids[4],
      matches: [
        { homeId: ids[0], awayId: ids[1], played: false, homeGoals: 0, awayGoals: 0 },
        { homeId: ids[2], awayId: ids[3], played: false, homeGoals: 0, awayGoals: 0 }
      ]
    },
    {
      week: 2,
      bye: ids[3],
      matches: [
        { homeId: ids[0], awayId: ids[2], played: false, homeGoals: 0, awayGoals: 0 },
        { homeId: ids[1], awayId: ids[4], played: false, homeGoals: 0, awayGoals: 0 }
      ]
    },
    {
      week: 3,
      bye: ids[2],
      matches: [
        { homeId: ids[1], awayId: ids[3], played: false, homeGoals: 0, awayGoals: 0 },
        { homeId: ids[4], awayId: ids[0], played: false, homeGoals: 0, awayGoals: 0 }
      ]
    },
    {
      week: 4,
      bye: ids[1],
      matches: [
        { homeId: ids[3], awayId: ids[0], played: false, homeGoals: 0, awayGoals: 0 },
        { homeId: ids[2], awayId: ids[4], played: false, homeGoals: 0, awayGoals: 0 }
      ]
    },
    {
      week: 5,
      bye: ids[0],
      matches: [
        { homeId: ids[3], awayId: ids[4], played: false, homeGoals: 0, awayGoals: 0 },
        { homeId: ids[1], awayId: ids[2], played: false, homeGoals: 0, awayGoals: 0 }
      ]
    }
  ];
}

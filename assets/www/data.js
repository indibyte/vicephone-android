/* Seed "game state" — a simulated snapshot of the in-game phone.
 * Shapes here are exactly what the JSON import/export in Settings uses,
 * so a real save-parser / companion feed can drop data in later.
 */
(function () {
  'use strict';
  var VP = window.VP || (window.VP = {});

  VP.STATE_VERSION = 1;

  VP.seed = function () {
    return {
      v: VP.STATE_VERSION,
      syncedAt: Date.now() - 1000 * 60 * 7,
      world: {
        day: 11, weekday: 'Thu', month: 'Dec',
        minutes: 9 * 60 + 41,
        weather: 'Sunny', temp: 29,
        location: 'Vice Beach', wanted: 1, battery: 87
      },
      player: {
        name: 'Lucia', handle: '@lucia.vc',
        cash: 1840, checking: 12450.75, savings: 25000,
        health: 88, stamina: 74, focus: 61,
        strength: 42, cardio: 58, mind: 49,
        level: 12, xp: 64
      },
      settings: { wallpaper: 0, ringtone: 'Vice Nights', wifi: true, bt: true, silent: false, haptics: true },

      chats: [
        { id: 'jason', name: 'Jason', sub: 'Ride or die', grad: 'linear-gradient(135deg,#4aa3ff,#1f5fff)', unread: 2, replies: [
          'On my way. Keep the engine running.',
          "Marina, ten minutes. Don't be late this time.",
          "I saw the news. We lay low till Friday.",
          "You get the plates switched?",
          "Alright. Meet me behind the boardwalk."
        ], messages: [
          { me: false, t: 'You still up for the thing tonight?', ts: '9:12' },
          { me: true, t: 'Always. Meet at the marina?', ts: '9:14' },
          { me: false, t: 'Bring the fast one. And do not be late this time 😤', ts: '9:15' }
        ]},
        { id: 'mandy', name: 'Mandy', sub: 'Looks out for you', grad: 'linear-gradient(135deg,#ff9dcd,#7b2ff7)', unread: 0, replies: [
          'Text me when you land, okay?',
          'You look good on the news, trouble.',
          'Dinner at mine Sunday. Bring nothing but yourself.',
          'If you need somewhere to crash, you know where I am.'
        ], messages: [
          { me: false, t: 'Heard you were back in town.', ts: '8:40' },
          { me: true, t: 'Word travels fast around here.', ts: '8:46' },
          { me: false, t: 'It does. Stay out of trouble, girl.', ts: '8:47' }
        ]},
        { id: 'moses', name: 'Moses', sub: 'Scooter Bros', grad: 'linear-gradient(135deg,#ff9a3d,#ff5e00)', unread: 1, replies: [
          'Delivery is running. 4 minutes out.',
          'That ride is clean. No tracker, I checked.',
          'Bring it back in one piece this time.',
          'Chapter Two is waiting on you, boss.'
        ], messages: [
          { me: false, t: 'New bikes landed at the shop. Come see.', ts: '7:58' },
          { me: false, t: 'And your garage is full. We need to talk storage.', ts: '8:01' }
        ]},
        { id: 'buckme', name: 'BuckMe', sub: 'Account alerts', grad: 'linear-gradient(135deg,#4be08a,#1f9e57)', unread: 0, replies: [
          'This is an automated alert.',
          'Your checking balance has been updated.'
        ], messages: [
          { me: false, t: 'You spent $46.20 at Vice Beach Fuel. Balance $12,450.75.', ts: 'Tue' },
          { me: false, t: 'Family Savings deposit of $2,500 posted. Keep stacking.', ts: 'Mon' }
        ]},
        { id: 'dre', name: 'Dre', sub: 'Corner boy', grad: 'linear-gradient(135deg,#ffc857,#ff4560)', unread: 0, replies: [
          'I got the connect. Same spot as always.',
          'You know I always come through.',
          'Careful with that ride, cops are hot.'
        ], messages: [
          { me: true, t: 'You still holding?', ts: 'Yesterday' },
          { me: false, t: 'Always. Same spot. Come correct.', ts: 'Yesterday' }
        ]},
        { id: 'cal', name: 'Cal', sub: 'Mechanic', grad: 'linear-gradient(135deg,#b6ff3d,#38d47a)', unread: 0, replies: [
          'Plates are swapped. Clean as a whistle.',
          'That alarm was wired to the GPS. Gonna cost you.',
          'Drop it off at the shop and I will make it sing.'
        ], messages: [
          { me: true, t: 'You got a tracker guy?', ts: 'Yesterday' },
          { me: false, t: 'Yeah. Bring it by, do not get followed.', ts: 'Yesterday' }
        ]}
      ],

      contacts: [
        { id: 'jason', name: 'Jason Duval', num: '(555) 0147', grad: 'linear-gradient(135deg,#4aa3ff,#1f5fff)' },
        { id: 'mandy', name: 'Mandy', num: '(555) 0182', grad: 'linear-gradient(135deg,#ff9dcd,#7b2ff7)' },
        { id: 'moses', name: 'Moses', num: '(555) 0110', grad: 'linear-gradient(135deg,#ff9a3d,#ff5e00)' },
        { id: 'cal', name: 'Cal Hampton', num: '(555) 0166', grad: 'linear-gradient(135deg,#b6ff3d,#38d47a)' },
        { id: 'dre', name: 'Dre', num: '(555) 0193', grad: 'linear-gradient(135deg,#ffc857,#ff4560)' },
        { id: 'buckme', name: 'BuckMe Support', num: '(555) 0100', grad: 'linear-gradient(135deg,#4be08a,#1f9e57)' },
        { id: 'ryde', name: 'RydeMe Driver Line', num: '(555) 0155', grad: 'linear-gradient(135deg,#3a3a48,#0a0a10)' },
        { id: 'emm', name: 'Emergency', num: '911', grad: 'linear-gradient(135deg,#ff4560,#b21e46)' }
      ],

      photos: [
        { id: 'p1', label: 'Ocean Drive', caption: 'Late shift, neon everywhere.', grad: VP.grad(1), ts: 'Today 8:12' },
        { id: 'p2', label: 'Vice Beach sunset', caption: 'Best skyline in Leonida.', grad: VP.grad(2), ts: 'Yesterday 19:40' },
        { id: 'p3', label: 'The marina', caption: 'Jason wants the fast one.', grad: VP.grad(0), ts: 'Yesterday 17:02' },
        { id: 'p4', label: 'Garage run', caption: 'New plates, don\'t ask.', grad: VP.grad(4), ts: 'Tue 21:18' },
        { id: 'p5', label: 'Palms', caption: '', grad: VP.grad(5), ts: 'Tue 15:33' }
      ],

      posts: [
        { id: 's1', user: 'Mandy', handle: '@mandy.vc', grad: 'linear-gradient(135deg,#ff9dcd,#7b2ff7)', img: VP.grad(2), caption: 'golden hour never misses 🌴', likes: 248, liked: false, ts: '2h', mine: false },
        { id: 's2', user: 'Vice Beach Eats', handle: '@vbeats', grad: 'linear-gradient(135deg,#ffc857,#ff4560)', img: VP.grad(8), caption: 'new cuban spot on the strip. get there before the line does.', likes: 164, liked: false, ts: '4h', mine: false },
        { id: 's3', user: 'Jason', handle: '@j.duval', grad: 'linear-gradient(135deg,#4aa3ff,#1f5fff)', img: VP.grad(1), caption: 'off the grid for a while.', likes: 91, liked: false, ts: '6h', mine: false },
        { id: 's4', user: 'Lucia', handle: '@lucia.vc', grad: 'linear-gradient(135deg,#ff2d95,#7b2ff7)', img: VP.grad(0), caption: 'back in the 305.', likes: 312, liked: true, ts: '1d', mine: true }
      ],

      news: [
        { id: 'n1', cat: 'Crime', title: 'Masked Duo Hit Vice Beach Credit Union', src: 'The Leonida Journal', ts: '41m ago',
          body: [
            'Detectives are reviewing surveillance footage after two suspects walked out of a Vice Beach credit union with an undisclosed amount of cash Thursday morning. No injuries were reported.',
            'Witnesses described a dark sedan idling near the curb and a driver who "never once looked up from the wheel." Police have not named any suspects.',
            'Anyone with information is asked to contact Vice City Crime Stoppers. The branch will reopen Monday.'
          ]},
        { id: 'n2', cat: 'Weather', title: 'Storm Front Swells Off the Leonida Coast', src: 'Vice City Horn', ts: '1h ago',
          body: [
            'A fast-moving system is building over the Gulf and could bring squalls to Port Gellhorn by evening. Boaters are urged to stay in the marina through the weekend.',
            'Forecasters say the storm should weaken before it reaches Vice Beach, though afternoon downpours are likely.',
            'Fishing charters have already started rescheduling trips. "Not worth the risk," said one dock captain.'
          ]},
        { id: 'n3', cat: 'City', title: 'Boardwalk Reopens After Months of Repairs', src: 'Liberty Tree', ts: '3h ago',
          body: [
            'The iconic Vice Beach boardwalk is open again after a renovation that replaced nearly a mile of decking and added new lighting.',
            'Local vendors say they are optimistic about the summer crowds. "We have been waiting for this," said a souvenir stand owner.',
            'City officials plan a small reopening celebration on Saturday evening.'
          ]},
        { id: 'n4', cat: 'Money', title: 'Grassrivers Boom as Buyers Flee the Coast', src: 'Liberty Tree', ts: '5h ago',
          body: [
            'Property values in Grassrivers climbed 12% this quarter as buyers look for space away from the beach traffic.',
            'Developers are racing to break ground on new lots, but locals worry the quiet is disappearing.',
            'The county has approved a review of zoning rules next month.'
          ]},
        { id: 'n5', cat: 'Sports', title: 'Vice City FC Stuns Port Gellhorn in Late Thriller', src: 'Vice City Horn', ts: '7h ago',
          body: [
            'A stoppage-time header gave Vice City FC a 2-1 win in front of a sold-out home crowd.',
            'The result lifts the club into third and keeps playoff hopes alive with four matches to play.',
            'Manager called it "the kind of night this city lives for."'
          ]},
        { id: 'n6', cat: 'Odd', title: 'Leonida Man Wins $2M on Scratch-Off, Then Buys a Boat', src: 'Star Stalk', ts: '9h ago',
          body: [
            'A dock worker from Port Gellhorn turned a $10 scratch-off into a $2 million prize, state lottery officials confirmed.',
            'Asked what he planned to do with the money, he said he had already bought a boat. "A big one," he added.',
            'He declined to give his name, citing "people who want to borrow things."'
          ]}
      ],

      weather: {
        summary: 'Sunny', high: 31, low: 24, humidity: 64, wind: 12, uv: 8,
        hours: [
          { h: 'Now', t: 29, e: '☀️' }, { h: '11a', t: 30, e: '☀️' }, { h: '1p', t: 31, e: '🌤️' },
          { h: '3p', t: 30, e: '⛅' }, { h: '5p', t: 28, e: '🌦️' }, { h: '7p', t: 26, e: '☀️' }
        ],
        days: [
          { d: 'Thu', e: '☀️', hi: 31, lo: 24 }, { d: 'Fri', e: '⛅', hi: 30, lo: 24 },
          { d: 'Sat', e: '🌧️', hi: 27, lo: 23 }, { d: 'Sun', e: '🌦️', hi: 28, lo: 23 },
          { d: 'Mon', e: '☀️', hi: 32, lo: 25 }
        ]
      },

      garages: [
        { id: 'g1', name: 'Vice Beach Garage', area: 'Vice Beach', price: 85000, capacity: 6, owned: true },
        { id: 'g2', name: 'Downtown Lockup', area: 'Downtown', price: 140000, capacity: 10, owned: false },
        { id: 'g3', name: 'Port Gellhorn Storage', area: 'Port Gellhorn', price: 62000, capacity: 4, owned: false },
        { id: 'g4', name: 'Starfish Island Estate', area: 'Starfish Island', price: 310000, capacity: 20, owned: false }
      ],

      transactions: [
        { id: 't1', label: 'Vice Beach Fuel', amt: -46.20, when: 'Today 8:03' },
        { id: 't2', label: 'Deposit · cash', amt: 2400.00, when: 'Yesterday 22:10' },
        { id: 't3', label: 'Scooter Bros delivery', amt: -185.00, when: 'Yesterday 18:44' },
        { id: 't4', label: 'RydeMe ride', amt: -22.75, when: 'Tue 21:02' },
        { id: 't5', label: 'Family Savings transfer', amt: 2500.00, when: 'Mon 09:30' }
      ],

      scans: [
        { id: 'sc1', model: 'Karin Sultan', type: 'Sedan', value: 18000, alarm: false, tracker: false, plate: 'VC 7R-993', when: 'Yesterday' }
      ],

      ride: null,
      delivery: null
    };
  };

  VP.normalize = function (raw) {
    var d = VP.seed();
    if (!raw || typeof raw !== 'object') return d;
    var s = Object.assign({}, d, raw);
    ['chats', 'contacts', 'photos', 'posts', 'news', 'garages', 'transactions', 'scans'].forEach(function (k) {
      if (!Array.isArray(s[k])) s[k] = d[k];
    });
    s.world = Object.assign({}, d.world, raw.world || {});
    s.player = Object.assign({}, d.player, raw.player || {});
    s.settings = Object.assign({}, d.settings, raw.settings || {});
    s.weather = Object.assign({}, d.weather, raw.weather || {});
    s.v = VP.STATE_VERSION;
    return s;
  };
})();

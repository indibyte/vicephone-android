/* Seed "game state" — a snapshot of the in-game phone.
 * Shapes here are exactly what the JSON import/export in Settings uses.
 * The defaults below were updated from a real save (SARC0015 autosave,
 * 2026-12-13) with tools/save_to_vicephone.py — see `saveInfo`, and the
 * README section "Updating from a real GTA VI save". Simulated-only fields
 * (chats, weather detail, fitness rings beyond health, level/xp) keep their
 * seeded values; nothing the save does not corroborate was invented.
 */
(function () {
  'use strict';
  var VP = window.VP || (window.VP = {});

  VP.STATE_VERSION = 1;

  VP.seed = function () {
    return {
      v: VP.STATE_VERSION,
      syncedAt: 1797200809000, /* SARC0015 autosave, 2026-12-13T22:26:49Z */
      world: {
        day: 6, weekday: 'Fri', month: 'Feb',
        minutes: 23 * 60 + 25,
        weather: 'Sunny', temp: 29,
        location: 'Vice City', wanted: 0, battery: 87
      },
      player: {
        name: 'Lucia', handle: '@lucia.vc',
        cash: 8885, checking: 45674, savings: 100000, stash: 357180,
        health: 100, stamina: 74, focus: 61,
        strength: 42, cardio: 58, mind: 49,
        level: 12, xp: 64
      },
      saveInfo: {
        "slot": "SARC0015",
        "title": "(Autosave) Dubious Provenance",
        "label": "(Autosave) Dubious Provenance",
        "savedAtUtc": "2026-12-13T22:26:49Z",
        "timestamp": 1797200809,
        "completionPercent": 46.53,
        "overallPercentApprox": 33.1,
        "storyPercentApprox": 46.5,
        "missionIndex": 39,
        "character": "Lucia",
        "characterHash": -799506017,
        "gameClock": {
          "hour": 23,
          "minute": 25,
          "second": 54,
          "day": 6,
          "month": 1,
          "year": 1970
        },
        "playerPosition": {
          "$x": -468.647186,
          "$y": 1240.292114,
          "$z": 8.037439
        },
        "slots": [
          {
            "slot": "SARC0001",
            "title": "Island Dreams",
            "timestamp": 1795839328,
            "savedAtUtc": "2026-11-28T04:15:28Z",
            "completionPercent": 8.91,
            "overallPercentApprox": 4.7,
            "storyPercentApprox": 8.7,
            "missionIndex": 101
          },
          {
            "slot": "SARC0002",
            "title": "Building a Life",
            "timestamp": 1795919259,
            "savedAtUtc": "2026-11-29T02:27:39Z",
            "completionPercent": 16.83,
            "overallPercentApprox": 10.2,
            "storyPercentApprox": 16.5,
            "missionIndex": 129
          },
          {
            "slot": "SARC0003",
            "title": "Play Nurse",
            "timestamp": 1796185720,
            "savedAtUtc": "2026-12-02T04:28:40Z",
            "completionPercent": 32.67,
            "overallPercentApprox": 21.3,
            "storyPercentApprox": 32.3,
            "missionIndex": 105
          },
          {
            "slot": "SARC0000",
            "title": "Coffee Break",
            "timestamp": 1796273871,
            "savedAtUtc": "2026-12-03T04:57:51Z",
            "completionPercent": 35.64,
            "overallPercentApprox": 23.6,
            "storyPercentApprox": 35.4,
            "missionIndex": 30
          },
          {
            "slot": "SARC0004",
            "title": "Welcome to Vice City",
            "timestamp": 1796493367,
            "savedAtUtc": "2026-12-05T17:56:07Z",
            "completionPercent": 38.61,
            "overallPercentApprox": 25.2,
            "storyPercentApprox": 38.6,
            "missionIndex": 35
          },
          {
            "slot": "SARC0005",
            "title": "Dubious Provenance",
            "timestamp": 1797056976,
            "savedAtUtc": "2026-12-12T06:29:36Z",
            "completionPercent": 46.53,
            "overallPercentApprox": 31.5,
            "storyPercentApprox": 46.5,
            "missionIndex": 39
          },
          {
            "slot": "SARC0015",
            "title": "(Autosave) Dubious Provenance",
            "timestamp": 1797200809,
            "savedAtUtc": "2026-12-13T22:26:49Z",
            "completionPercent": 46.53,
            "overallPercentApprox": 33.1,
            "storyPercentApprox": 46.5,
            "missionIndex": 39
          }
        ],
        "money": {
          "checking": 45674,
          "savings": 100000,
          "cash": 8885,
          "stash": 357180,
          "walletsByInventory": {
            "0": 8885,
            "1": 12016
          }
        },
        "weather": {
          "season": "Spring",
          "seasonHash": 1783618505,
          "cycleHash": 1872588170
        },
        "messages": {
          "threads": 44,
          "messagesInSave": 758,
          "textsRecovered": 694,
          "chatsImported": 5,
          "chatsHiddenNoMemoji": 35
        },
        "contacts": {
          "resolvedTotal": 55,
          "imported": 17,
          "sheetAdded": 35,
          "shown": 52
        },
        "vehicles": {
          "owned": 8
        }
      },
      settings: { wallpaper: 0, ringtone: 'Vice Nights', wifi: true, bt: true, silent: false, haptics: true },

      chats: [
        {"id": "t3", "name": "Boobie group chat", "sub": "Group chat", "grad": "linear-gradient(135deg,#4be08a,#1f9e57)", "unread": 0, "replies": [], "messages": [{"me": false, "t": "Boobie started a group chat", "ts": ""}, {"me": false, "t": "Yo I still can't believe them jits tried us. This the community center in Southside, if you over that way and feeling like returning the favor then that's where they at.", "ts": ""}], "avatar": "appicons/memoji/boobie-ike.webp"},
        {"id": "t10", "name": "Cal group chat", "sub": "Group chat", "grad": "linear-gradient(135deg,#4aa3ff,#1f5fff)", "unread": 0, "replies": [], "messages": [{"me": false, "t": "Cal started a group chat", "ts": ""}, {"me": false, "t": "You guys need to lay low. Cops are all over Lento. You good?", "ts": ""}, {"me": false, "t": "Cops are parked at your pad / pile of charcoal too. Might wanna stay out the keys for a bit.", "ts": ""}, {"me": false, "t": "Bad news. The Ganado was totaled in the fire. Joey took it for scrap. It's still hot down here so keep laying low. You guys alright?", "ts": ""}, {"me": false, "t": "Don't even tell me the name! I already know too much!", "ts": ""}, {"me": false, "t": "Rusty Anchor ain't the same without you guys. How's my boy?", "ts": ""}, {"me": false, "t": "Still not 100 but I'll get him there. Don't worry, Cal. I'll have him hit you up when he can.", "ts": ""}, {"me": false, "t": "Shit okay whats not 100? Like 30%? 50?", "ts": ""}, {"me": false, "t": "75? I'm gonna say 75.", "ts": ""}, {"me": false, "t": "You guys still alive? CALL ME 🙏", "ts": ""}, {"me": false, "t": "Fucking tell me this isn't you guys! IT BETTER NOT BE YOU GUYS!", "ts": ""}, {"me": false, "t": "Just text me! Text me anything! I can't deal with this shit right now!", "ts": ""}, {"me": false, "t": "We're good bro. Don't worry.", "ts": ""}, {"me": false, "t": "YOURE ALIVE! THANK FUCK! 😢", "ts": ""}], "avatar": "appicons/memoji/cal-hampton.webp"},
        {"id": "t16", "name": "Dre'Quan group chat", "sub": "Group chat", "grad": "linear-gradient(135deg,#b6ff3d,#38d47a)", "unread": 0, "replies": [], "messages": [{"me": false, "t": "Dre'Quan started a group chat", "ts": ""}, {"me": false, "t": "Yo Dimez performing at the club. Dropping their new single. Make sure you there, I need you with me. Got you a table and bottle on the house.", "ts": ""}, {"me": false, "t": "Thanks, bro. Won't miss it.", "ts": ""}], "avatar": "appicons/memoji/dre-quan-priest.webp"},
        {"id": "t36", "name": "Randy group chat", "sub": "Group chat", "grad": "linear-gradient(135deg,#ff9dcd,#7b2ff7)", "unread": 0, "replies": [], "messages": [{"me": false, "t": "Randy started a group chat", "ts": ""}, {"me": false, "t": "Setting up the chat. I have some plans for you two. For now, bring me nice cars for $$$ baby!", "ts": ""}, {"me": false, "t": "Sounds good, thanks Randy.", "ts": ""}, {"me": false, "t": "Hathaway Apartments. Red Zorrusso. Call me when you get there for the key cloner.", "ts": ""}, {"me": false, "t": "This car but ours is RED.", "ts": ""}, {"me": false, "t": "Drive fast! You go too slow, tracker goes off, you have to lose the cops. AND DON'T DAMAGE THE CAR! That's less $$$", "ts": ""}, {"me": false, "t": "Oh, and advanced trackers. These I will only take for cars on the list! Anything else, they are too much of a pain in the ass. Anyway, I sent pics of vehicles from the board. Check your gallery app. Happy hunting 😉", "ts": ""}, {"me": false, "t": "Got some info from my guys. Make finding these cars on the list a little easier 😉", "ts": ""}, {"me": false, "t": "Pegassi Vitello. Waning Sands in one of the villas off Flamingo Parkway. By Dwindle Wood. Easy pickings", "ts": ""}, {"me": false, "t": "Pegassi Infernus in Vice City. On the corner of 8th and 2nd street. But be careful, it's the cops car lol. They use it for undercover work with the Guardias. Station parking lot code is 5270. Good luck.", "ts": ""}, {"me": false, "t": "What's that even mean? Whatever. Find another I guess.", "ts": ""}, {"me": false, "t": "Coquette D10. Waxman Island. Get it before it's shipped it out. And it has to be THIS one. These guys need to wake up with Kozlov on their faces. 😅 🤡 💰", "ts": ""}], "avatar": "appicons/memoji/randy.webp"},
        {"id": "t41", "name": "Lucia group chat", "sub": "Group chat", "grad": "linear-gradient(135deg,#b6ff3d,#38d47a)", "unread": 0, "replies": [], "messages": [{"me": false, "t": "Lucia started a group chat", "ts": ""}, {"me": false, "t": "Can I borrow your laptop for something?", "ts": ""}, {"me": false, "t": "Yeah sure.", "ts": ""}, {"me": false, "t": "thanks. I'll come by later.", "ts": ""}, {"me": false, "t": "You feeling better?", "ts": ""}, {"me": false, "t": "gettin there. Thanks 👍", "ts": ""}, {"me": false, "t": "2 0 0 8", "ts": ""}, {"me": false, "t": "hey! here's your cut after the split.", "ts": ""}, {"me": false, "t": "thanks again for everything guys. btw if you're wonderin who to hit next: the bikers from the bar are in a gang called final chapter. they run all kinds of shit through their bar in ambrosia - think it's called the 'Thirsty Wolf?' idk, just a suggestion.", "ts": ""}, {"me": false, "t": "got it. thnx again vic.", "ts": ""}, {"me": false, "t": "see u around.", "ts": ""}, {"me": false, "t": "what the actual fuck happened back there??? u guys okay?", "ts": ""}, {"me": false, "t": "yeah we made it out just in time. how bout u you good?", "ts": ""}, {"me": false, "t": "yeah. came back to get the last of my stuff and all hell broke loose. they asked me a bunch of questions but I played dumb. was just like being at work lol", "ts": ""}, {"me": false, "t": "thanks girl. get ur ass outta there.", "ts": ""}, {"me": false, "t": "no shit, I'm leaving and never coming back. Fuck the starlet! You guys gonna be ok??", "ts": ""}, {"me": false, "t": "Glad you made it out, Vicki. We're staying with a friend we'll be good", "ts": ""}, {"me": false, "t": "Kk take it easy", "ts": ""}, {"me": false, "t": "Take care bitch!", "ts": ""}, {"me": false, "t": "see u around bitch!!", "ts": ""}], "avatar": "appicons/memoji/lucia-caminos.webp"},
      ],

      contacts: [
        {"id": "c864680681", "name": "@ScottyLeeAndy", "num": "", "grad": "linear-gradient(135deg,#4aa3ff,#1f5fff)", "avatar": "appicons/memoji/andy.webp"},
        {"id": "cn145420715", "name": "Cal", "num": "", "grad": "linear-gradient(135deg,#ff9dcd,#7b2ff7)", "avatar": "appicons/memoji/cal-hampton.webp"},
        {"id": "c689161769", "name": "Brian", "num": "", "grad": "linear-gradient(135deg,#ff9a3d,#ff5e00)", "avatar": "appicons/memoji/brian-heder.webp"},
        {"id": "c1901931669", "name": "Donnie", "num": "", "grad": "linear-gradient(135deg,#4be08a,#1f9e57)", "avatar": "appicons/memoji/donnie-carter.webp"},
        {"id": "c61375974", "name": "Mandy", "num": "", "grad": "linear-gradient(135deg,#ffc857,#ff4560)", "avatar": "appicons/memoji/mandy.webp"},
        {"id": "c2002884177", "name": "Kenton", "num": "", "grad": "linear-gradient(135deg,#b6ff3d,#38d47a)", "avatar": "appicons/memoji/kenton-rees.webp"},
        {"id": "cn1178035540", "name": "@MattiaILToro", "num": "", "grad": "linear-gradient(135deg,#00e5ff,#2b7cff)", "avatar": "appicons/memoji/mattia-tauro.webp"},
        {"id": "c446318946", "name": "@KaterinaDiva", "num": "", "grad": "linear-gradient(135deg,#ff2d95,#7b2ff7)", "avatar": "appicons/memoji/katerina-rosselli.webp"},
        {"id": "cn417558341", "name": "@Vickiissick", "num": "", "grad": "linear-gradient(135deg,#4aa3ff,#1f5fff)", "avatar": "appicons/memoji/vicki.webp"},
        {"id": "c1882277006", "name": "Dunk", "num": "", "grad": "linear-gradient(135deg,#ff9dcd,#7b2ff7)", "avatar": "appicons/memoji/dunk.webp"},
        {"id": "c535763067", "name": "DreQuan", "num": "", "grad": "linear-gradient(135deg,#ff9a3d,#ff5e00)", "avatar": "appicons/memoji/dre-quan-priest.webp"},
        {"id": "c30571160", "name": "@Wyman", "num": "", "grad": "linear-gradient(135deg,#4be08a,#1f9e57)", "avatar": "appicons/memoji/wyman.webp"},
        {"id": "cn416616289", "name": "Boobie", "num": "", "grad": "linear-gradient(135deg,#ffc857,#ff4560)", "avatar": "appicons/memoji/boobie-ike.webp"},
        {"id": "cn1869253940", "name": "Tyrone", "num": "", "grad": "linear-gradient(135deg,#b6ff3d,#38d47a)", "avatar": "appicons/memoji/tyrone.webp"},
        {"id": "cn448517026", "name": "Benedict Halifax", "num": "", "grad": "linear-gradient(135deg,#00e5ff,#2b7cff)", "avatar": "appicons/memoji/benedict-halifax.webp"},
        {"id": "cn954352114", "name": "Randy", "num": "", "grad": "linear-gradient(135deg,#ff2d95,#7b2ff7)", "avatar": "appicons/memoji/randy.webp"},
        {"id": "cn2055843301", "name": "Raul", "num": "", "grad": "linear-gradient(135deg,#4aa3ff,#1f5fff)", "avatar": "appicons/memoji/raul-bautista.webp"},
        {"id": "sheet-mia-caminos", "name": "Mia Caminos", "num": "", "grad": "linear-gradient(135deg,#ff9dcd,#7b2ff7)", "avatar": "appicons/memoji/mia-caminos.webp"},
        {"id": "sheet-nate-bozer", "name": "Nate Bozer", "num": "", "grad": "linear-gradient(135deg,#ff9a3d,#ff5e00)", "avatar": "appicons/memoji/nate-bozer.webp"},
        {"id": "sheet-bae-luxe", "name": "Bae-Luxe", "num": "", "grad": "linear-gradient(135deg,#4be08a,#1f9e57)", "avatar": "appicons/memoji/bae-luxe.webp"},
        {"id": "sheet-roxy", "name": "Roxy", "num": "", "grad": "linear-gradient(135deg,#ffc857,#ff4560)", "avatar": "appicons/memoji/roxy.webp"},
        {"id": "sheet-stefanie-gates", "name": "Stefanie Gates", "num": "", "grad": "linear-gradient(135deg,#b6ff3d,#38d47a)", "avatar": "appicons/memoji/stefanie-gates.webp"},
        {"id": "sheet-dwnply", "name": "DWNPLY", "num": "", "grad": "linear-gradient(135deg,#00e5ff,#2b7cff)", "avatar": "appicons/memoji/dwnply.webp"},
        {"id": "sheet-lori-heder", "name": "Lori Heder", "num": "", "grad": "linear-gradient(135deg,#ff2d95,#7b2ff7)", "avatar": "appicons/memoji/lori-heder.webp"},
        {"id": "sheet-kai", "name": "Kai", "num": "", "grad": "linear-gradient(135deg,#4aa3ff,#1f5fff)", "avatar": "appicons/memoji/kai.webp"},
        {"id": "sheet-shanese", "name": "Shanese", "num": "", "grad": "linear-gradient(135deg,#ff9dcd,#7b2ff7)", "avatar": "appicons/memoji/shanese.webp"},
        {"id": "sheet-nicky", "name": "Nicky", "num": "", "grad": "linear-gradient(135deg,#ff9a3d,#ff5e00)", "avatar": "appicons/memoji/nicky.webp"},
        {"id": "sheet-titus", "name": "Titus", "num": "", "grad": "linear-gradient(135deg,#4be08a,#1f9e57)", "avatar": "appicons/memoji/titus.webp"},
        {"id": "sheet-billy", "name": "Billy", "num": "", "grad": "linear-gradient(135deg,#ffc857,#ff4560)", "avatar": "appicons/memoji/billy.webp"},
        {"id": "sheet-abe-gonzalez", "name": "Abe Gonzalez", "num": "", "grad": "linear-gradient(135deg,#b6ff3d,#38d47a)", "avatar": "appicons/memoji/abe-gonzalez.webp"},
        {"id": "sheet-andrea", "name": "Andrea", "num": "", "grad": "linear-gradient(135deg,#00e5ff,#2b7cff)", "avatar": "appicons/memoji/andrea.webp"},
        {"id": "sheet-andres-de-leon", "name": "Andrés de León", "num": "", "grad": "linear-gradient(135deg,#ff2d95,#7b2ff7)", "avatar": "appicons/memoji/andres-de-leon.webp"},
        {"id": "sheet-arnold", "name": "Arnold", "num": "", "grad": "linear-gradient(135deg,#4aa3ff,#1f5fff)", "avatar": "appicons/memoji/arnold.webp"},
        {"id": "sheet-bret-vogel", "name": "Bret Vogel", "num": "", "grad": "linear-gradient(135deg,#ff9dcd,#7b2ff7)", "avatar": "appicons/memoji/bret-vogel.webp"},
        {"id": "sheet-cesar-navarro", "name": "César Navarro", "num": "", "grad": "linear-gradient(135deg,#ff9a3d,#ff5e00)", "avatar": "appicons/memoji/cesar-navarro.webp"},
        {"id": "sheet-dardan", "name": "Dardan", "num": "", "grad": "linear-gradient(135deg,#4be08a,#1f9e57)", "avatar": "appicons/memoji/dardan.webp"},
        {"id": "sheet-felipe", "name": "Felipe", "num": "", "grad": "linear-gradient(135deg,#ffc857,#ff4560)", "avatar": "appicons/memoji/felipe.webp"},
        {"id": "sheet-cisco-delgado", "name": "Cisco Delgado", "num": "", "grad": "linear-gradient(135deg,#b6ff3d,#38d47a)", "avatar": "appicons/memoji/cisco-delgado.webp"},
        {"id": "sheet-giorgio-gallo", "name": "Giorgio Gallo", "num": "", "grad": "linear-gradient(135deg,#00e5ff,#2b7cff)", "avatar": "appicons/memoji/giorgio-gallo.webp"},
        {"id": "sheet-gustavo-herrera", "name": "Gustavo Herrera", "num": "", "grad": "linear-gradient(135deg,#ff2d95,#7b2ff7)", "avatar": "appicons/memoji/gustavo-herrera.webp"},
        {"id": "sheet-karim", "name": "Karim", "num": "", "grad": "linear-gradient(135deg,#4aa3ff,#1f5fff)", "avatar": "appicons/memoji/karim.webp"},
        {"id": "sheet-kordell-grant", "name": "Kordell Grant", "num": "", "grad": "linear-gradient(135deg,#ff9dcd,#7b2ff7)", "avatar": "appicons/memoji/kordell-grant.webp"},
        {"id": "sheet-liz", "name": "Liz", "num": "", "grad": "linear-gradient(135deg,#ff9a3d,#ff5e00)", "avatar": "appicons/memoji/liz.webp"},
        {"id": "sheet-mendez", "name": "Méndez", "num": "", "grad": "linear-gradient(135deg,#4be08a,#1f9e57)", "avatar": "appicons/memoji/mendez.webp"},
        {"id": "sheet-moses", "name": "Moses", "num": "", "grad": "linear-gradient(135deg,#ffc857,#ff4560)", "avatar": "appicons/memoji/moses.webp"},
        {"id": "sheet-nicole-park", "name": "Nicole Park", "num": "", "grad": "linear-gradient(135deg,#b6ff3d,#38d47a)", "avatar": "appicons/memoji/nicole-park.webp"},
        {"id": "sheet-petra-navarro", "name": "Petra Navarro", "num": "", "grad": "linear-gradient(135deg,#00e5ff,#2b7cff)", "avatar": "appicons/memoji/petra-navarro.webp"},
        {"id": "sheet-raina-koleva", "name": "Raina Koleva", "num": "", "grad": "linear-gradient(135deg,#ff2d95,#7b2ff7)", "avatar": "appicons/memoji/raina-koleva.webp"},
        {"id": "sheet-valentina", "name": "Valentina", "num": "", "grad": "linear-gradient(135deg,#4aa3ff,#1f5fff)", "avatar": "appicons/memoji/valentina.webp"},
        {"id": "sheet-vinny-capsik", "name": "Vinny Capsik", "num": "", "grad": "linear-gradient(135deg,#ff9dcd,#7b2ff7)", "avatar": "appicons/memoji/vinny-capsik.webp"},
        {"id": "sheet-yago", "name": "Yago", "num": "", "grad": "linear-gradient(135deg,#ff9a3d,#ff5e00)", "avatar": "appicons/memoji/yago.webp"},
        {"id": "sheet-aaliyah", "name": "Aaliyah", "num": "", "grad": "linear-gradient(135deg,#4be08a,#1f9e57)", "avatar": "appicons/memoji/aaliyah.webp"},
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
        {"id": "n-save-0", "cat": "News", "title": "Rapper fails to start feuds with anyone", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-1", "cat": "News", "title": "Firefighter turns firestarter in Grayson", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-2", "cat": "News", "title": "Police swamped under drugs trade", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-3", "cat": "News", "title": "Black Moth cartel spreading its wings", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-4", "cat": "News", "title": "The sexy struggles of the Port Gellhorn strip club", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-5", "cat": "News", "title": "Leif Åland stinks up NINE1NINE!", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-6", "cat": "News", "title": "Ambrosia casts vote on fish sexuality", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-7", "cat": "News", "title": "Vice City On Knife Edge But Doesn't Know Why", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-8", "cat": "News", "title": "Sex doll trade at Port Vice City", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-9", "cat": "News", "title": "Hip-hop legend Dante Fresh gives back to Vice City", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-10", "cat": "News", "title": "The Gentlemen of Capri", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-11", "cat": "News", "title": "Vice City says bienvenido to Megamundo", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-12", "cat": "News", "title": "M7 turns Hamlet into a prison", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-13", "cat": "News", "title": "Motel shootout leaves many dead, décor ruined.", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-14", "cat": "News", "title": "'Kitty Litter' is stinking up Vice City", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-15", "cat": "News", "title": "Spate of armed robberies plagues Leonida", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-16", "cat": "News", "title": "American Senate comes together for bingo night", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-17", "cat": "News", "title": "Dr. Bill: Port Gellhorn's medical marvel", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-18", "cat": "News", "title": "Final Chapter cleans up in Ambrosia", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-19", "cat": "News", "title": "Nitrous campaign launch no laughing matter", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-20", "cat": "News", "title": "Bodies found in trunk of abandoned car", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-21", "cat": "News", "title": "Just another meth lab blowing up in Port Gellhorn", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-22", "cat": "News", "title": "Gang war erupts in Vice City Hospital", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-23", "cat": "News", "title": "Pill runner dumping ground turns fish into addicts", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-24", "cat": "News", "title": "Concern as police K-9s sniff and eat blaze victims", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-25", "cat": "News", "title": "Vice City Hospital traumatized after gun battle", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-26", "cat": "News", "title": "Tributes paid to slain officers in the Grassrivers", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-27", "cat": "News", "title": "The iSuppository turns everyone into a smart ass", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-28", "cat": "News", "title": "Crime has a new enemy: cops without tops", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-29", "cat": "News", "title": "Gun clubs in Leonida up in arms about arms control", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-30", "cat": "News", "title": "Cheap homes turning Key Lento into an inferno", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-31", "cat": "News", "title": "Grassrivers tranquility shattered by shootings", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-32", "cat": "News", "title": "Gang activity and violence uptick in Port Gellhorn", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-33", "cat": "News", "title": "More strippers taking off for Vice City", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-34", "cat": "News", "title": "Penguin pandemonium in Liberty City", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-35", "cat": "News", "title": "Couple's argument drowns out sinkhole", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-36", "cat": "News", "title": "Politicians call for a \"crack\" down on cocaine", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-37", "cat": "News", "title": "Hip-hop king Dante Fresh throws hella orgies", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-38", "cat": "News", "title": "Junk food bandit finally arrested", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-39", "cat": "News", "title": "Mister Mangrove moving to Vice City", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-40", "cat": "News", "title": "Drug sniffing gator has a stroke", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-41", "cat": "News", "title": "Governor declares Leonida furry-free", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-42", "cat": "News", "title": "VCPD officer guilty of really gross negligence", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-43", "cat": "News", "title": "Vice City flies high as the world's party capital", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-44", "cat": "News", "title": "Rapper known for 'Leg Shooter' gets smart", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-45", "cat": "News", "title": "What's happened to VYB?", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-46", "cat": "News", "title": "Hackers held to ransom by crypto", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-47", "cat": "News", "title": "Detective desperate for validation from crime boss", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-48", "cat": "News", "title": "Celebrity Profile: Keeping it Dante Fresh", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-49", "cat": "News", "title": "Vice City still top of the drug charts", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-50", "cat": "News", "title": "Eco-protestors running out of gas", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-51", "cat": "News", "title": "Illegal aliens - from the sky?", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-52", "cat": "News", "title": "Vice City art theft hailed as criminal masterpiece", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-53", "cat": "News", "title": "Only the best steal from Vice City banks", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-54", "cat": "News", "title": "NOOSE agents told to reel it in", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
        {"id": "n-save-55", "cat": "News", "title": "Cargo ship spills its load all over Leonida", "src": "In-game news app", "ts": "In-game", "body": ["Article text is stored in the game data files, not in the save file. Title imported from your GTA VI save."]},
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
        { id: 'g1', name: 'Vice Beach Garage', area: 'Vice Beach', price: 85000, capacity: 6, owned: false },
        { id: 'g2', name: 'Downtown Lockup', area: 'Downtown', price: 140000, capacity: 10, owned: false },
        { id: 'g3', name: 'Port Gellhorn Storage', area: 'Port Gellhorn', price: 62000, capacity: 4, owned: false },
        { id: 'g4', name: 'Starfish Island Estate', area: 'Starfish Island', price: 310000, capacity: 20, owned: false }
      ],

      transactions: [
        {"id": "t-save-379", "label": "Bank transaction", "amt": -360, "when": "Entry #379"},
        {"id": "t-save-378", "label": "Bank transaction", "amt": -520, "when": "Entry #378"},
        {"id": "t-save-374", "label": "Bank transaction", "amt": -10000, "when": "Entry #374"},
        {"id": "t-save-370", "label": "Bank transaction", "amt": -155, "when": "Entry #370"},
        {"id": "t-save-369", "label": "Bank transaction", "amt": -180, "when": "Entry #369"},
        {"id": "t-save-367", "label": "Bank transaction", "amt": -180, "when": "Entry #367"},
        {"id": "t-save-364", "label": "Bank transaction", "amt": -325, "when": "Entry #364"},
        {"id": "t-save-361", "label": "Bank transaction", "amt": -270, "when": "Entry #361"},
      ],

      scans: [
        { id: 'sc1', model: 'Karin Sultan', type: 'Sedan', value: 18000, alarm: false, tracker: false, plate: 'VC 7R-993', when: 'Yesterday' }
      ],

      vehicles: [
        {"model": "Ganado", "modelHash": 3414482729, "plate": "J26 4B7"},
        {"model": "Aleutian", "modelHash": 4256087847, "plate": "BOB  RU"},
        {"model": "Tulip", "modelHash": 1456744817, "plate": "BOB  RU"},
        {"model": "Kamacho", "modelHash": 4173521127, "plate": "BOB  RU"},
        {"model": "Hustler", "modelHash": 600450546, "plate": "DK1  48N"},
        {"model": "Tulip2", "modelHash": 268758436, "plate": "4444"},
        {"model": "Emerus", "modelHash": 1323778901, "plate": ""},
        {"model": "Contender", "modelHash": 683047626, "plate": ""},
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

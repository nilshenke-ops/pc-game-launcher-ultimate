// Ready-made soundboards for the gallery: links to sounds on MyInstants (myinstants.com), not copies. Nothing is stored here or on our servers –
// the sound is previewed straight from MyInstants and, when added, the PC (or the cloud for the PC) downloads it from there. Each link was
// checked to be a small mp3 when the list was made; if a link dies later, adding it simply fails for that one sound.
export interface GallerySound { name: string; url: string }
export interface GalleryBoard { id: string; emoji: string; title: string; desc: string; sounds: GallerySound[] }

export const GALLERY: GalleryBoard[] = [
  {
    "id": "schach",
    "emoji": "♟️",
    "title": "Schach",
    "desc": "Züge, Schach, „Die Dame“ und die großen Schach-Sprüche.",
    "sounds": [
      {
        "name": "Chess brilliant",
        "url": "https://www.myinstants.com/media/sounds/chess-brilliant.mp3"
      },
      {
        "name": "Chess.com Piece Move",
        "url": "https://www.myinstants.com/media/sounds/chess-com-piece-move.mp3"
      },
      {
        "name": "Chess.com Capture Piece Sound",
        "url": "https://www.myinstants.com/media/sounds/chess-com-capture-piece-sound.mp3"
      },
      {
        "name": "Chess.com Check Sound",
        "url": "https://www.myinstants.com/media/sounds/chess-com-check-sound.mp3"
      },
      {
        "name": "Gotham Chess Mate",
        "url": "https://www.myinstants.com/media/sounds/gotham-chess-mate.mp3"
      },
      {
        "name": "THE ROOOOOOOK",
        "url": "https://www.myinstants.com/media/sounds/the-roooooook.mp3"
      },
      {
        "name": "THE QUEEN",
        "url": "https://www.myinstants.com/media/sounds/the-queen.mp3"
      },
      {
        "name": "THE KNIGHT",
        "url": "https://www.myinstants.com/media/sounds/the-knight.mp3"
      },
      {
        "name": "sacrifices THE ROOK",
        "url": "https://www.myinstants.com/media/sounds/sacrifices-the-rook.mp3"
      },
      {
        "name": "Witty Alien brilliant move sound effect",
        "url": "https://www.myinstants.com/media/sounds/witty-alien-brilliant-move-sound-effect.mp3"
      },
      {
        "name": "Die Dame beim Schach",
        "url": "https://www.myinstants.com/media/sounds/die-dame-beim-schach.mp3"
      }
    ]
  },
  {
    "id": "minecraft",
    "emoji": "⛏️",
    "title": "Minecraft",
    "desc": "Essen, Schaden, XP, Enderman und Dorfbewohner.",
    "sounds": [
      {
        "name": "minecraft eating sound",
        "url": "https://www.myinstants.com/media/sounds/nom-nom-nom_gPJiWn4.mp3"
      },
      {
        "name": "Minecraft Damage",
        "url": "https://www.myinstants.com/media/sounds/minecraft_hit_soundmp3converter.mp3"
      },
      {
        "name": "Minecraft Click",
        "url": "https://www.myinstants.com/media/sounds/minecraft_click.mp3"
      },
      {
        "name": "Minecraft XP Sound",
        "url": "https://www.myinstants.com/media/sounds/orb.mp3"
      },
      {
        "name": "Minecraft Explosion Meme Sound Effect",
        "url": "https://www.myinstants.com/media/sounds/minecraft-explosion-meme-sound-effect.mp3"
      },
      {
        "name": "Minecraft drinking sound",
        "url": "https://www.myinstants.com/media/sounds/minecraft-drinking-sound-effect.mp3"
      },
      {
        "name": "Minecraft Enderman Teleport Sound",
        "url": "https://www.myinstants.com/media/sounds/teleport1_Cw1ot9l.mp3"
      },
      {
        "name": "Minecraft Hurt",
        "url": "https://www.myinstants.com/media/sounds/classic_hurt.mp3"
      },
      {
        "name": "Minecraft Villager Sound",
        "url": "https://www.myinstants.com/media/sounds/minecraft-villager-sound-effect.mp3"
      },
      {
        "name": "Cave Ambience 1",
        "url": "https://www.myinstants.com/media/sounds/cave11_0QWMESM.mp3"
      },
      {
        "name": "Minecraft Train Whistle",
        "url": "https://www.myinstants.com/media/sounds/minecraft-train-whistle-cave-sound.mp3"
      }
    ]
  },
  {
    "id": "freunde",
    "emoji": "💬",
    "title": "Mit Freunden reden",
    "desc": "Discord-Töne und Reaktionen für die Runde mit Freunden.",
    "sounds": [
      {
        "name": "Discord Notification",
        "url": "https://www.myinstants.com/media/sounds/discord-notification.mp3"
      },
      {
        "name": "discord join call",
        "url": "https://www.myinstants.com/media/sounds/yt1s_nYWSz5R.mp3"
      },
      {
        "name": "Discord Calling",
        "url": "https://www.myinstants.com/media/sounds/discord-call-sound_tvxg95l.mp3"
      },
      {
        "name": "Discord Leave Noise",
        "url": "https://www.myinstants.com/media/sounds/discord-leave-noise.mp3"
      },
      {
        "name": "Disconnect discord",
        "url": "https://www.myinstants.com/media/sounds/y2mate_VKI8qDn.mp3"
      },
      {
        "name": "BRUH",
        "url": "https://www.myinstants.com/media/sounds/movie_1.mp3"
      },
      {
        "name": "Awkward cricket",
        "url": "https://www.myinstants.com/media/sounds/awkward-cricket-sound-effect.mp3"
      },
      {
        "name": "Ouch!",
        "url": "https://www.myinstants.com/media/sounds/ouch_AKigkiF.mp3"
      },
      {
        "name": "Oof Button",
        "url": "https://www.myinstants.com/media/sounds/oof-button.mp3"
      },
      {
        "name": "tadaa win xp (or GradeAunderA)",
        "url": "https://www.myinstants.com/media/sounds/tada_1.mp3"
      }
    ]
  },
  {
    "id": "beliebt",
    "emoji": "🔥",
    "title": "Beliebt",
    "desc": "Die Klassiker: Vine Boom, Oof, Windows-Fehler und mehr.",
    "sounds": [
      {
        "name": "VINE BOOM SOUND",
        "url": "https://www.myinstants.com/media/sounds/vine-boom.mp3"
      },
      {
        "name": "ROBLOX oof",
        "url": "https://www.myinstants.com/media/sounds/roblox-death-sound_1.mp3"
      },
      {
        "name": "OG Roblox Death sound effect (uhh, oof)",
        "url": "https://www.myinstants.com/media/sounds/og-roblox-death-sound-effect-uhh-oof.mp3"
      },
      {
        "name": "Windows XP Critical Error (Full Version)",
        "url": "https://www.myinstants.com/media/sounds/windows-xp-critical-error-full-version.mp3"
      },
      {
        "name": "Windows XP - Startup Sound",
        "url": "https://www.myinstants.com/media/sounds/windows-xp-startup.mp3"
      },
      {
        "name": "Windows Error Sound",
        "url": "https://www.myinstants.com/media/sounds/windows-error-sound_9PcNR0C.mp3"
      },
      {
        "name": "Metal Gear Solid Alert Sound Effect",
        "url": "https://www.myinstants.com/media/sounds/metal-gear-solid-alert-sound-effect.mp3"
      },
      {
        "name": "Windows 7 Startup",
        "url": "https://www.myinstants.com/media/sounds/windows-7-startup.mp3"
      },
      {
        "name": "what da dog doin",
        "url": "https://www.myinstants.com/media/sounds/yt1s_wU4BGgD.mp3"
      }
    ]
  },
  {
    "id": "fortnite",
    "emoji": "🪂",
    "title": "Fortnite",
    "desc": "Battle Bus, Emotes und die großen Fortnite-Momente.",
    "sounds": [
      {
        "name": "Death sound (Fortnite)",
        "url": "https://www.myinstants.com/media/sounds/tmp_7901-951678082.mp3"
      },
      {
        "name": "Spas 12",
        "url": "https://www.myinstants.com/media/sounds/spas-12_l3MBYEj.mp3"
      },
      {
        "name": "PUMP SHOTGUN FORTNITE LOUD",
        "url": "https://www.myinstants.com/media/sounds/pump-shotgun-fortnite-loud.mp3"
      },
      {
        "name": "Fortnite default dance bass boost",
        "url": "https://www.myinstants.com/media/sounds/fortnite-default-dance-bass-boosted.mp3"
      },
      {
        "name": "fortnite death sound BOOSTED",
        "url": "https://www.myinstants.com/media/sounds/fortnite-death-sound-boosted.mp3"
      },
      {
        "name": "Fortnite Default Dance Music",
        "url": "https://www.myinstants.com/media/sounds/fortnite-dance-moves-emote-music-tv9iv8cxmo0-1.mp3"
      },
      {
        "name": "Fortnite Chest",
        "url": "https://www.myinstants.com/media/sounds/fortnite.mp3"
      }
    ]
  },
  {
    "id": "amongus",
    "emoji": "🔪",
    "title": "Among Us",
    "desc": "Sus, Emergency Meeting und Kill-Sounds.",
    "sounds": [
      {
        "name": "Among Us role reveal sound",
        "url": "https://www.myinstants.com/media/sounds/among-us-role-reveal-sound.mp3"
      },
      {
        "name": "among us role reveal sound effect",
        "url": "https://www.myinstants.com/media/sounds/among-us-role-reveal-sound-effect.mp3"
      },
      {
        "name": "Imposter Kill (Among Us)",
        "url": "https://www.myinstants.com/media/sounds/stationary-kill_gDwMUvN.mp3"
      },
      {
        "name": "discord nofications",
        "url": "https://www.myinstants.com/media/sounds/discord-nofications.mp3"
      },
      {
        "name": "Among us Imposter Reveal SE",
        "url": "https://www.myinstants.com/media/sounds/among-us-imposter-reveal-se.mp3"
      },
      {
        "name": "Among Us Drip Theme Song",
        "url": "https://www.myinstants.com/media/sounds/record-online-voice-recorder_kIwejRI.mp3"
      },
      {
        "name": "geometry dash explosion",
        "url": "https://www.myinstants.com/media/sounds/geometry-dash-explosion.mp3"
      },
      {
        "name": "Among us",
        "url": "https://www.myinstants.com/media/sounds/among.mp3"
      },
      {
        "name": "Among Us Emergency Meeting",
        "url": "https://www.myinstants.com/media/sounds/emergency-meeting-sound-among-us.mp3"
      }
    ]
  },
  {
    "id": "roblox",
    "emoji": "🧱",
    "title": "Roblox",
    "desc": "Oof und weitere Roblox-Klassiker.",
    "sounds": [
      {
        "name": "Divine steal an egg",
        "url": "https://www.myinstants.com/media/sounds/divine-steal-an-egg.mp3"
      },
      {
        "name": "ROBLOX oof",
        "url": "https://www.myinstants.com/media/sounds/roblox-death-sound_1.mp3"
      },
      {
        "name": "Roblox in this town",
        "url": "https://www.myinstants.com/media/sounds/roblox-in-this-town.mp3"
      },
      {
        "name": "angry roblox",
        "url": "https://www.myinstants.com/media/sounds/angry-roblox.mp3"
      },
      {
        "name": "Roblox Explosion Sound",
        "url": "https://www.myinstants.com/media/sounds/roblox-explosion-sound.mp3"
      }
    ]
  },
  {
    "id": "gta",
    "emoji": "🚗",
    "title": "GTA",
    "desc": "Wasted, Missionen und Straßen-Sprüche.",
    "sounds": [
      {
        "name": "GTA 6 Ringtone",
        "url": "https://www.myinstants.com/media/sounds/gta-6-ringtone.mp3"
      },
      {
        "name": "GTA V - Wasted",
        "url": "https://www.myinstants.com/media/sounds/gta-v-death-sound-effect-102.mp3"
      },
      {
        "name": "Gta v notification",
        "url": "https://www.myinstants.com/media/sounds/gta-v-notification.mp3"
      },
      {
        "name": "Gta 5 Michael Ringtone",
        "url": "https://www.myinstants.com/media/sounds/gta-5-michael-ringtone.mp3"
      },
      {
        "name": "Respect +++",
        "url": "https://www.myinstants.com/media/sounds/gta-san-andreas-abertura-oficial.mp3"
      },
      {
        "name": "GTA VI Ringtone",
        "url": "https://www.myinstants.com/media/sounds/gta-vi-ringtone.mp3"
      },
      {
        "name": "GTA 6 Music “1”",
        "url": "https://www.myinstants.com/media/sounds/gta-6-music-1.mp3"
      },
      {
        "name": "Franklin ringtone",
        "url": "https://www.myinstants.com/media/sounds/franklin-ringtone.mp3"
      },
      {
        "name": "Franklin Notification - GTA V",
        "url": "https://www.myinstants.com/media/sounds/franklin-notification-gta-v.mp3"
      },
      {
        "name": "GTA lockon missile sound full",
        "url": "https://www.myinstants.com/media/sounds/gta-lockon-missile-sound-full.mp3"
      }
    ]
  },
  {
    "id": "csgo",
    "emoji": "🔫",
    "title": "Counter-Strike",
    "desc": "Bomb planted, Headshots und Callouts.",
    "sounds": [
      {
        "name": "Counter Strike - Ok, let's go!",
        "url": "https://www.myinstants.com/media/sounds/counter-strike-jingle-cs-radio-ok-lets-go.mp3"
      },
      {
        "name": "Weapon gun pickup sound Half Life Counter Strike",
        "url": "https://www.myinstants.com/media/sounds/weapon-gun-pickup-sound-half-life-counter-strike.mp3"
      },
      {
        "name": "Counter strike accept",
        "url": "https://www.myinstants.com/media/sounds/counter-strike-accept.mp3"
      },
      {
        "name": "Counter Strike - go go go!",
        "url": "https://www.myinstants.com/media/sounds/8e8118_counter_strike_go_go_go_sound_effect.mp3"
      },
      {
        "name": "fire in the hole CS",
        "url": "https://www.myinstants.com/media/sounds/voice-0071.mp3"
      },
      {
        "name": "CS 2 Connecting",
        "url": "https://www.myinstants.com/media/sounds/cs-2-connecting.mp3"
      }
    ]
  },
  {
    "id": "valorant",
    "emoji": "🎯",
    "title": "Valorant",
    "desc": "Agenten-Sprüche und Ace-Momente.",
    "sounds": [
      {
        "name": "Valorant spike plant",
        "url": "https://www.myinstants.com/media/sounds/valorant-spike-plant.mp3"
      },
      {
        "name": "discord nofications",
        "url": "https://www.myinstants.com/media/sounds/discord-nofications.mp3"
      },
      {
        "name": "Valorant ace sound",
        "url": "https://www.myinstants.com/media/sounds/valorant-ace-sound.mp3"
      },
      {
        "name": "Valorant 1 kill",
        "url": "https://www.myinstants.com/media/sounds/valorant-1-kill.mp3"
      },
      {
        "name": "Valorant Defuse",
        "url": "https://www.myinstants.com/media/sounds/valorant-defuse.mp3"
      },
      {
        "name": "Valorant 3 kills",
        "url": "https://www.myinstants.com/media/sounds/valorant-3-kills.mp3"
      },
      {
        "name": "Valorant 5 kills",
        "url": "https://www.myinstants.com/media/sounds/valorant-5-kills.mp3"
      },
      {
        "name": "Valorant 2 kills",
        "url": "https://www.myinstants.com/media/sounds/valorant-2-kills.mp3"
      },
      {
        "name": "GGEZ song",
        "url": "https://www.myinstants.com/media/sounds/ggez-song.mp3"
      },
      {
        "name": "valorant footstep",
        "url": "https://www.myinstants.com/media/sounds/valorant-footstep.mp3"
      }
    ]
  },
  {
    "id": "lol",
    "emoji": "⚔️",
    "title": "League of Legends",
    "desc": "Pentakill, Announcer und Champion-Sprüche.",
    "sounds": [
      {
        "name": "League of Legends - Missing",
        "url": "https://www.myinstants.com/media/sounds/missing.mp3"
      },
      {
        "name": "LoL Match Found",
        "url": "https://www.myinstants.com/media/sounds/lol-match-found.mp3"
      },
      {
        "name": "First Blood - League of Legends",
        "url": "https://www.myinstants.com/media/sounds/league-of-legends-first-blood-sound.mp3"
      },
      {
        "name": "LoL Defeat",
        "url": "https://www.myinstants.com/media/sounds/defeat_90KWHvE.mp3"
      },
      {
        "name": "League of Legends - Trible Kill 4",
        "url": "https://www.myinstants.com/media/sounds/league-of-legends-trible-kill-4.mp3"
      },
      {
        "name": "lol ping enemy missing",
        "url": "https://www.myinstants.com/media/sounds/lol-ping-enemy-missing.mp3"
      },
      {
        "name": "League of Legends - Penta Kill 3",
        "url": "https://www.myinstants.com/media/sounds/league-of-legends-penta-kill-3.mp3"
      },
      {
        "name": "LoL An ally has been slain",
        "url": "https://www.myinstants.com/media/sounds/lol-an-ally-has-been-slain.mp3"
      }
    ]
  }
];

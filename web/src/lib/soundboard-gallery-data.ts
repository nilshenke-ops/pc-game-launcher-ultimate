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
  }
];

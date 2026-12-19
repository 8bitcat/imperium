# Imperium – the English App Store page (en-US, primary language)

Read by `node app/tools/asc-app.mjs` (the code blocks under each bold heading). The Swedish page is
`app/appstore.md`, and the other 13 languages are `app/appstore-<id>.md`. Working name from 2026-11-28:
**Imperium: Laws & Nations** – Carl can still change it before the first release. From version 1.1 the game is in
15 languages and follows the phone's language (button SPRÅK · LANGUAGE in the main menu); the binary declares all
15 (`CFBundleLocalizations`, app/tools/ios-plist.mjs).

**Name** (max 30)
```
Imperium: Laws & Nations
```

**Subtitle** (max 30)
```
Grand strategy: rule the world
```

**Promotional Text** (max 170)
```
Pick any country on a 3D globe and rule it: 130+ laws, 19 ideologies, 3,000 events, battles in 3D – and rooms to play with friends. Now in 15 languages.
```

**Description** (max 4,000)
```
Pick any of about 250 countries on a 3D globe and rule it. Imperium is a grand strategy game about laws, ideology and power, in retro pixel style – now in 15 languages.

WRITE THE LAWS
More than 130 laws with over 1,400 options: taxes, healthcare, schools, police, media, the army and elections. Every change moves public opinion, the economy and your ideology.

STEER THE IDEOLOGY
19 ideologies, from social democracy and liberalism to technocracy, monarchy and military rule. Appoint ministers, choose among 226 historical leaders and keep the cabinet together.

RUN THE COUNTRY
Build 60 kinds of buildings in 1,500 cities, research 27 fields, run the central bank, the media and the government agencies – and keep an eye on crime, unrest and approval.

3,000 EVENTS
Scandals, crises, disasters and tempting offers. Every choice has a price, and you cannot take it back.

DIPLOMACY AND WAR
Trade, alliances, blocs and sanctions. When words are not enough, build an army, justify a war and take it to the battlefield.

BATTLES IN 3D
Fight in real time, or plan every move in TACTICS mode on a grid. Soldiers, tanks and aircraft are real 3D models – and they grow more modern the more you research.

PLAY WITH FRIENDS
Create a room and share the four-letter code – your friends join from their own phones.

15 LANGUAGES
English, Swedish, Spanish, German, French, Italian, Portuguese, Polish, Dutch, Norwegian, Danish, Turkish, Indonesian, Vietnamese and Arabic. The game follows your phone's language, and you can switch with the button in the main menu.

No account needed – your games are saved on your device. Ads may be shown after events in single-player; the No Ads purchase removes them for good. Optional purchases: No Ads, plus money, research, political power, recruits and a Starter Pack for the single-player game.
```

**Keywords** (max 100, commas without spaces – words already in the name and subtitle are indexed anyway)
```
politics,country,government,war,diplomacy,president,geopolitics,empire,election,dictator,economy
```

**Support URL**
```
https://8bitcat.github.io/imperium/support.html
```

**Marketing URL**
```
https://8bitcat.github.io/imperium/v4/
```

**What's New** (1.6.3)
```
Own Server: keep up to three worlds saved online – friends play for free and can open the world when you're away. New Lobby Banner: an emblem next to your name.

Lobby: Play with friends now shows every open world. Join with one tap, press Play now, or create your own world – open to everyone or code only. The AI plays the empty countries. The main menu shows how many people are online and playing right now.

New guide: five short steps take you from your first start to your first victory. Open it again anytime from the menu → Guide. Music and sound now play on iPhone too.
Friends: every player now has a friend code. Share it or enter your friend's code under Friends, and you'll get a notification when the other opens a room.
Invite a friend now shares the App Store link with your room code, and More Games always shows our latest games.

Venus – a new world:

- Venus: 322 real territories from NASA's Magellan map and the IAU names
- The Vesper Court, the strongest alien species yet – defeat the Cloud Throne and play as them
- Twelve relics on the Moon, Mars and Venus – find them all for your empire's golden glow
- Empire glow: glowing borders around your empire on the globe
- Six new achievements and the Largest Space Empire leaderboard in Game Center
```

**Notes** (App Review, English)
```
App Tracking Transparency (fixed in 1.6.2 after the 1.6.1 review): the ATT permission request now appears about one second after the first launch of a fresh install, on iPhone and iPad, before Game Center sign-in, before Google's consent form and before any ad is loaded. To see it again: delete the app, reinstall and open it.

Lobby (new in 1.6.3): PLAY WITH FRIENDS (SPELA MED KOMPISAR) lists open multiplayer worlds from my server imperium.8bitcat.io (world name, host nickname, player count). To try it alone, tap PLAY NOW (SPELA NU): a public world opens where the AI plays the other countries. The 🏰 tab (MINA) sells OWN SERVER ($1.99, up to three worlds whose save file is kept on my server, so a member can reopen them), LOBBY BANNER ($0.99, a cosmetic emblem) and the WARLORD PACK ($2.99, both plus the Glow Pack). These purchases are verified on the server with the StoreKit 2 signed transaction.

Imperium: Laws & Nations is a grand strategy game about running a country. The game is available in 15 languages and follows the device language. To switch language, tap SPRÅK · LANGUAGE in the main menu and choose English. On an English device every button is in English; the names below are the Swedish originals with the English in brackets. No login or account is needed.

How to play: tap ERÖVRA VÄRLDEN (Conquer the world), tap any country on the globe, tap GÖR TILL HEMLAND (Make home country) and pick a faction. NATION opens the country panel (laws, economy, research, media, agencies); STÄDER & BYGGNADER builds in your cities. Events appear on their own after a few in-game days.

In-app purchases: BUTIK (Shop) in the main menu, or the cart button in the bottom bar during a game. "Ingen reklam" (No Ads) is non-consumable and removes all ads; ÅTERSTÄLL KÖP (Restore purchases) restores it. All other products ("Statskassan", "Stora statskassan", "Riksbanken", "Forskningsanslag", "Stora forskningsanslaget", "Politiskt kapital", "Mobilisering", "Startpaketet") are consumables that add in-game money, research points, political power or recruits to the single-player game that is running – please start a single-player game first; the amount is shown before purchase.

Ads: Google AdMob interstitials, only in single-player, at most once every three minutes and only after the player closes an event. After some events the player is offered an optional rewarded video (AdMob rewarded ad): watching it to the end doubles the good effects of the choice and halves the bad ones; declining has no penalty, and no reward is given if the video is closed early. Players who bought No Ads never see interstitials but may still choose the optional rewarded video. The app shows Google's consent form (UMP) where required and the App Tracking Transparency prompt at first launch, before any ad is requested.

Multiplayer: CREATE WORLD (SKAPA VÄRLD) gives a four-character code; another device joins with it. Play is peer-to-peer (WebRTC via PeerJS); only the typed name is shared with the players in the world.

Content: a political simulation. Historical ideologies – from democracies to dictatorships – are abstract choices with game effects; the game contains no extremist symbols and does not glorify any ideology. Leaders are historical figures shown with positive bonuses. Under BROTT (Crime) the player sets legal penalties; harsh ones such as the death penalty (and, where legal, how it is carried out) are text-only policy options, only available under matching laws, with clear in-game costs (falling approval, international condemnation, a fearful population). Nothing is depicted graphically. Three optional factions (Shadow Corps, Sun Legion, Wolf Horde) are non-consumable purchases ($0.99 each or $2.99 for all three), shown locked after MAKE HOME COUNTRY and balanced against the four free factions. Map data from Natural Earth (public domain), flags are public-domain national flags, tiles from Kenney (CC0), font Press Start 2P (OFL).

Contact: hello@8bitcat.io
```

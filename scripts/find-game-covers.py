"""Looks up the covers of our games in IGDB, the game database of Twitch, and prints their picture IDs.

Run it by hand when the list of games changes: python3 find-game-covers.py
It asks for the Client ID and the Client Secret of the owner's Twitch application. The secret is typed hidden, is sent only
to id.twitch.tv and is not stored. The output holds nothing secret: our name, the picture ID and
IGDB's name of the game, to check the match before the ID goes into lib/game-covers.json.
Games whose publishers want a written yes first are not in the lists (docs/WEBSITE.md).
"""
import getpass
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

STEAM = {
    "7 Days to Die": 251570, "Albion Online": 761890, "American Truck Simulator": 270880,
    "Among Us": 945360, "Apex Legends": 1172470, "ARC Raiders": 1808500,
    "ARK: Survival Ascended": 2399830, "Arma Reforger": 1874880, "Astroneer": 361420,
    "BeamNG.drive": 284160, "Black Desert Online": 582660, "Borderlands 4": 1285190,
    "Civilization VII": 1295660, "Conan Exiles": 440900,
    "Counter-Strike 2": 730, "Crimson Desert": 3321460, "Cyberpunk 2077": 1091500,
    "DayZ": 221100, "Deadlock": 1422450, "Deep Rock Galactic": 548430,
    "Delta Force": 2507950, "Destiny 2": 1085660, "Diablo IV": 2344520,
    "Don't Starve Together": 322330, "Dota 2": 570, "Dune: Awakening": 1172710,
    "Enshrouded": 1203620, "Euro Truck Simulator 2": 227300, "EVE Online": 8500,
    "Factorio": 427520, "Farming Simulator 25": 2300320,
    "Final Fantasy XIV": 39210, "Garry's Mod": 4000, "Grounded 2": 2661300,
    "GTA Online": 3240220, "Guild Wars 2": 1284210, "Hades II": 1145350,
    "Hearts of Iron IV": 394360, "Hell Let Loose": 686810, "Helldivers 2": 553850,
    "Hunt: Showdown 1896": 594650, "ICARUS": 1149460, "iRacing": 266410,
    "Kingdom Come: Deliverance II": 1771300, "Lethal Company": 1966720, "Lost Ark": 1599340,
    "Manor Lords": 1363080, "MapleStory": 216150, "Marathon": 3065800,
    "Marvel Rivals": 2767030, "Microsoft Flight Simulator": 2537590, "Monster Hunter Wilds": 2246340,
    "Mount & Blade II: Bannerlord": 261550, "New World": 1063730, "No Man's Sky": 275850,
    "Overwatch 2": 2357570, "Palworld": 1623730, "Path of Exile 2": 2694490,
    "PAYDAY 3": 1272080, "PEAK": 3527290, "Phasmophobia": 739630,
    "Project Zomboid": 108600, "PUBG: Battlegrounds": 578080, "R.E.P.O.": 3241660,
    "Raft": 648800, "Rainbow Six Siege": 359550, "Ready or Not": 1144200,
    "Red Dead Redemption 2": 1174180, "REMATCH": 2138720, "RimWorld": 294100,
    "Risk of Rain 2": 632360, "RuneScape": 1343400, "Rust": 252490,
    "S.T.A.L.K.E.R. 2: Heart of Chornobyl": 1643320, "Satisfactory": 526870, "SCUM": 513710,
    "Sea of Thieves": 1172620, "skate.": 3354750, "Slay the Spire 2": 2868840,
    "Sons of the Forest": 1326470, "Space Engineers": 244850, "Squad": 393380,
    "Star Wars: The Old Republic": 1286830, "Stardew Valley": 413150, 
    "Stellaris": 281990, "Subnautica": 264710, "Supermarket Simulator": 2670630,
    "Team Fortress 2": 440, "Tekken 8": 1778820, "Terraria": 105600,
    "The Division 2": 2221490, "THE FINALS": 2073850, "The First Descendant": 2074920,
    "The Outlast Trials": 1304930, "The Sims 4": 1222670, "THRONE AND LIBERTY": 2429640,
    "Total War: Warhammer III": 1142710, "V Rising": 1604030, "Valheim": 892970,
    "Vermintide 2": 552500, "VRChat": 438100, "War Thunder": 236390,
    "Where Winds Meet": 3564740, "Zenless Zone Zero": 4162040, "Age of Empires": 813780,
    "Battlefield": 2807960, "EA Sports FC": 3405690, "Warhammer 40,000": 2183900,
}
# Games looked up by the name IGDB gives them.
BY_NAME = {name: name for name in (
    "Fortnite", "Genshin Impact", "Hearthstone", "Honkai: Star Rail", "Hytale", "Minecraft", "osu!", "Roblox",
    "Rocket League", "Star Citizen", "World of Warcraft", "Brawlhalla", "Fall Guys", "Heroes of the Storm", "Mortal Kombat 1",
    "NARAKA: BLADEPOINT", "SMITE 2", "World of Tanks", "World of Warships",
)} | {"Forza Horizon": "Forza Horizon 6", "Call of Duty": "Call of Duty: Modern Warfare 4", "StarCraft II": "StarCraft II: Wings of Liberty"}

TOKEN_URL = "https://id.twitch.tv/oauth2/token"
API_URL = "https://api.igdb.com/v4"


def post(url, body, headers=None):
    request = urllib.request.Request(url, data=body.encode(), headers=headers or {})
    with urllib.request.urlopen(request, timeout=20) as answer:
        return json.load(answer)


def main():
    client = input("Client ID: ").strip()
    secret = getpass.getpass("Client Secret (hidden): ").strip()
    login = urllib.parse.urlencode({"client_id": client, "client_secret": secret, "grant_type": "client_credentials"})
    try:
        token = post(TOKEN_URL, login)["access_token"]
    except urllib.error.HTTPError as error:
        sys.exit(f"Twitch refused the sign-in ({error.code}). Check the Client ID and the secret.")
    headers = {"Client-ID": client, "Authorization": f"Bearer {token}", "Accept": "application/json"}

    found = {}
    ids = list(STEAM.values())
    for start in range(0, len(ids), 50):
        uids = ",".join(f'"{uid}"' for uid in ids[start:start + 50])
        rows = post(f"{API_URL}/external_games",
                    f"fields uid,game.name,game.cover.image_id; where external_game_source = 1 & uid = ({uids}); limit 500;", headers)
        for row in rows:
            game = row.get("game") or {}
            if isinstance(game, dict) and "cover" in game:
                found.setdefault(int(row["uid"]), (game["cover"]["image_id"], game["name"]))
        time.sleep(0.3)
    covers = {name: found[uid] for name, uid in STEAM.items() if uid in found}
    for name, title in BY_NAME.items():
        rows = post(f"{API_URL}/games", f'fields name,cover.image_id,total_rating_count; where name ~ "{title}" & cover != null; limit 20;', headers)
        if rows:
            best = max(rows, key=lambda row: row.get("total_rating_count", 0))
            covers[name] = (best["cover"]["image_id"], best["name"])
        time.sleep(0.3)

    print("---- copy from here ----")
    for name, (picture_id, title) in sorted(covers.items()):
        print(f"{name} | {picture_id} | {title}")
    missing = sorted((set(STEAM) | set(BY_NAME)) - set(covers))
    print("Missing:", ", ".join(missing) or "none")
    if covers:
        picture = f"https://images.igdb.com/igdb/image/upload/t_cover_big/{next(iter(covers.values()))[0]}.jpg"
        with urllib.request.urlopen(picture, timeout=20) as answer:
            print("Picture server:", answer.status, answer.headers.get("Content-Type"))


if __name__ == "__main__":
    main()

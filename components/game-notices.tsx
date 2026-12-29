/** What publishers ask for on every page that shows their games. The wording is theirs, see docs/WEBSITE.md. */
export function GameNotices() {
  return (
    <details className="notices">
      <summary>About the game covers</summary>
      <ul>
        <li>GamerHQ is a non-commercial fan community. No publisher runs, sponsors or endorses this website.</li>
        <li>Epic Games: Portions of the materials used are trademarks and/or copyrighted works of Epic Games, Inc. All rights reserved by Epic. This material is not official and is not endorsed by Epic.</li>
        <li>
          Microsoft: Age of Empires, Forza Horizon, Grounded 2, Microsoft Flight Simulator and Sea of Thieves © Microsoft Corporation. This website was created under Microsoft&apos;s{" "}
          <a className="textlink" href="https://www.xbox.com/en-US/developers/rules" target="_blank" rel="noopener noreferrer">Game Content Usage Rules</a>{" "}
          using assets from these games, and it is not endorsed by or affiliated with Microsoft.
        </li>
        <li>Minecraft: Not an official Minecraft website. Not approved by or associated with Mojang or Microsoft.</li>
        <li>Electronic Arts: This website is not endorsed by or affiliated with EA or its licensors.</li>
        <li>Blizzard: Diablo, Hearthstone, Heroes of the Storm, Overwatch, StarCraft and World of Warcraft are trademarks or registered trademarks of Blizzard Entertainment, Inc.</li>
        <li>Wargaming: This work is unofficial and is not endorsed by Wargaming.</li>
      </ul>
    </details>
  );
}

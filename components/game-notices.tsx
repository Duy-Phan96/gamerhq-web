import Link from "next/link";

/** What publishers ask for on every page that shows their games. The wording is theirs, see docs/WEBSITE.md. */
export function GameNotices() {
  return (
    <details className="notices">
      <summary>About the game covers</summary>
      <ul>
        <li>GamerHQ is a non-commercial fan community. No publisher runs, sponsors or endorses this website.</li>
        <li>
          No cover? We are waiting for the publisher&apos;s permission, its rules do not allow it, or we have not added one yet.{" "}
          <Link className="textlink" href="/games">The games list</Link> says which.
        </li>
        <li>Epic Games: Portions of the materials used are trademarks and/or copyrighted works of Epic Games, Inc. All rights reserved by Epic. This material is not official and is not endorsed by Epic.</li>
        <li>
          Microsoft: Age of Empires, Forza Horizon, Grounded 2, Microsoft Flight Simulator and Sea of Thieves © Microsoft Corporation. This website was created under Microsoft&apos;s{" "}
          <a className="textlink" href="https://www.xbox.com/en-US/developers/rules" target="_blank" rel="noopener noreferrer">Game Content Usage Rules</a>{" "}
          using assets from these games, and it is not endorsed by or affiliated with Microsoft.
        </li>
        <li>Minecraft: Not an official Minecraft website. Not approved by or associated with Mojang or Microsoft.</li>
        <li>Electronic Arts: This website is not endorsed by or affiliated with EA or its licensors.</li>
        <li>Blizzard: Diablo, Hearthstone, Heroes of the Storm, Overwatch, StarCraft and World of Warcraft are trademarks or registered trademarks of Blizzard Entertainment, Inc.</li>
        <li>CD PROJEKT RED: This is an unofficial fan work and is not approved or endorsed by CD PROJEKT RED.</li>
        <li>Bohemia Interactive: This website is not affiliated with or authorized by Bohemia Interactive a.s. Bohemia Interactive, ARMA, DAYZ and all associated logos and designs are trademarks or registered trademarks of Bohemia Interactive a.s.</li>
        <li>Square Enix: FINAL FANTASY XIV © SQUARE ENIX CO., LTD. All Rights Reserved. FINAL FANTASY is a registered trademark of Square Enix Holdings Co., Ltd.</li>
        <li>ArenaNet: © ArenaNet, LLC. All rights reserved. NCSOFT, ArenaNet, Guild Wars, Guild Wars 2 and all associated logos, designs and composite marks are trademarks or registered trademarks of NCSOFT Corporation.</li>
        <li>iRacing: iRacing.com™ is a trademark of iRacing.com Motorsport Simulations. This is not an official iRacing website.</li>
        <li>Pearl Abyss: This website contains copyrighted materials and intellectual property of Pearl Abyss and is not official or endorsed content.</li>
        <li>Wargaming: This work is unofficial and is not endorsed by Wargaming.</li>
      </ul>
    </details>
  );
}

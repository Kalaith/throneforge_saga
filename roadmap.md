🏰 Game Design Document — “Empire of Legends”

A 4X Civilization Builder with Hero-Driven Exploration & Tactical Fantasy Battles

1. High-Level Concept

Empire of Legends is a turn-based strategy game combining macro-scale empire management (Civilization) with micro-scale hero adventuring and creature armies (Heroes of Might & Magic). Players control a growing civilization, research technologies or magical disciplines, expand across a hex-based world map, and recruit legendary heroes who explore the wilds, clear dungeons, gather rare resources, and lead armies into tactical combat.

The core loop blends 4X empire growth with RPG-like progression and adventure-map exploration.

2. Core Pillars
Pillar 1: Civilization-Level Strategy

Found cities, manage population, build districts and wonders.

Research tech trees or magical spell schools.

Diplomacy, trade, culture, religion, global projects.

Pillar 2: Hero-Driven Exploration

Heroes travel independently of cities.

Heroes level up, gain skills, wield artifacts.

Explore dungeons, ruins, resource nodes, faction encounters.

Pillar 3: Tactical Army Battles

Turn-based tactical combat on grid maps.

Units have special abilities, morale, formations.

Heroes cast spells, provide auras, and influence the battlefield.

Pillar 4: Mythic Fantasy World Simulation

Random events, world bosses, mythical factions, magical storms.

Neutral wandering monsters, dungeon respawns, shifting alignments.

Late-game realm-wide threats (dragons, demonic invasions, undead tides).

3. Gameplay Overview
3.1 Turn Structure

Each turn contains:

City Phase — production, construction, research choice.

Empire Phase — diplomacy, trade, civ-wide decisions.

Hero Phase — move heroes, explore tiles, resolve encounters.

Combat Phase — tactical or autoresolve battles.

World Phase — random events, AI actions, world changes.

4. World & Map Design
Hex Grid World

Classic hex map.

Multiple biomes: plains, forests, mountains, swamps, deserts, tundra, magic lands.

Resource nodes (ore, crystal, mana pools, exotic monster resources).

Ancient ruins, monster dens, neutral towns, teleport gates, artifacts.

Fog of War

Cities provide local reveal.

Heroes provide extended scouting.

Magical scrying possible late-game.

Guardians & Monsters

Low, mid, and high-level roaming creatures.

Creature nests that spawn threats unless cleared.

Boss monsters guarding relics or wonders.

5. Civilizations

Each civ has:

Unique Trait (economic, magical, military).

Unique Hero Class (e.g., Frost Witch, Warmaster, Spirit Caller).

Unique Units (1 early, 1 mid, 1 elite late).

Unique District or Building (e.g., Arcane Tower, Beast Kennel).

Unique Victory Path Bonus (cultural, magical, conquest, etc.)

Example Civilizations

The Aurelians (High Human Empire) – culture + diplomacy, knights & paladins.

The Wyrmclaw Tribes (Dragonkin) – elite monstrous units, fire magic.

The Ashen Necropolis (Undead) – no food requirement, resurrect slain enemies.

The Verdant Conclave (Elves) – ranged mastery, forest affinity, nature magic.

The Iron Horde (Orcs) – production boost through conquest, strong melee units.

6. City Mechanics
City Growth

Population grows slowly.

Citizens assigned to tiles or districts.

Happiness, health, mana flow influences stability.

Districts

Districts unlock at population thresholds:

Military District (recruit units)

Arcane District (spells, mana, magical research)

Industrial District (production)

Cultural District (tourism, culture tiles)

Guild District (heroes, quests, mercenaries)

Wonders

One-of-a-kind mega projects:

Sunforge Spire (fire magic mastery)

Eternal Archive (research boost)

Titan Colossus (elite giant unit unlocked)

7. Heroes
Hero Roles

Commander – buffs armies, improved combat stats.

Explorer – high mobility, gathering bonuses.

Mage – large spell lists, mana channeling.

Beastmaster – summons creatures, boosts neutral taming.

Rogue – stealth, dungeon success chance, treasure finding.

Progression

Level 1–20.

Skill trees: Might, Magic, Leadership, Utility.

Artifact slots: weapon, armor, boots, ring, trinkets, mount.

Recruitment & Maintenance

Recruited from Tavern/Guild.

Must be paid upkeep in gold or magical resources.

8. Units & Armies
Army Structure

Heroes lead up to 7 unit stacks.

Units fall into tiers:

Tier	Example Units	Role
I	Militia, Wolves, Skeletons	Basic troops
II	Knights, Archers, Orc Warriors	Early-mid
III	Gryphons, Druids, Golems	Elite
IV	Dragons, Liches, Titans	Legendary
Unit Stats

Attack / Defense

Morale

Movement

Initiative

Range

Ability slots (active & passive)

9. Tactical Combat

Fought on a separate battlefield map (like HoMM):

Battlefield Features

Obstacles (rocks, trees, ruins).

Height effects (archers get bonuses).

Environmental hazards (lava, ice patches).

Initiative System

Faster units go first.
Heroes act every X unit turns for spellcasting.

Victory Conditions

Defeat enemy army

Forced retreat (morale collapse)

Objective-based battles in quests (escort, defend, assassinate)

10. Magic System
Magic Schools

Fire

Water

Air

Earth

Light

Dark

Nature

Arcane

Summoning

Players research spells via:

City Arcane District

Ancient libraries

Hero leveling

Spell Tiers

Minor (buffs, minor damage)

Major (AOE damage, mass buffs)

Ultimate (world spells, summon dragons, earthquakes)

11. Diplomacy & AI
Diplomacy Options

Alliances

Trade agreements

Non-aggression pacts

Magical exchanges (grant spells, share mana pools)

Vassalization

Hero exchanges (hire out heroes as mercenaries)

AI Personalities

Aggressive Warlord

Diplomatic Builder

Magic Purist

Opportunistic Raider

Turtle Civilization

12. Economy & Resources
Primary Resources

Gold – universal currency

Food – city growth

Production – buildings & units

Mana – spells & magical units

Influence – diplomacy, cultural expansion

Special Resources – Dragon Bone, Ether Crystal, Star Metal, etc.

13. Victory Conditions
1. Conquest Victory

Control X% of the world or destroy all capitals.

2. Magical Ascension Victory

Complete the Great Ritual requiring:

Mana threshold

Arcane wonders

Legendary hero

3. Cultural Harmony Victory

Spread culture across the world; other civs adopt your ideology.

4. Diplomatic Victory

Win global council votes.

5. Mythic Victory

Defeat a world-ending threat (dragons, demon god, undead plague) and become protector of the realm.

14. Quests & Adventure Content
Quest Types

Hero quests (retrieve artifact, slay monster)

City quests (build X district, produce goods)

Global quests (race against other civs)

Mythic quests (multi-chapter RPG arcs)

Quest Rewards

Artifacts

Unique spells

Rare units

Hero skill points

Permanent civilization bonuses

15. User Interface / UX
Main Screens

World map view

City management view

Hero management

Tactical combat

Tech / Spell research

Diplomacy panel

Quest log

UX Considerations

Clear separation of macro (civ) vs micro (hero) gameplay.

Right-click info popups (HoMM style).

Radial menus for hero skills.

16. Technical Notes
Recommended Engine

Unity (best for turn-based grid, UI-heavy, easy deploy)
or

Godot (fast iteration, free, great for grid-based maps)

Data Systems

ScriptableObjects for unit, spell, hero, and building data.

Seed-based world generation.

Save/load compression for turn-based state.

17. Roadmap / MVP Scope
MVP Includes

1 playable civilization

1 hero class

15–20 units

Basic city building & tech

1 magic school

Tactical combat prototype

Small procedural world

5 quest templates

Full Release Includes

6–10 civilizations

5+ magic schools

50+ units

20+ hero specializations

Global events, wonders, world bosses

Multiplayer mode

Modding tools

If you'd like, I can also create:

✅ A visual tech tree
✅ A hero skill tree
✅ A unit database
✅ A procedural world generation spec
✅ A shorter “pitch deck” version
✅ A downloadable Markdown

What would you like next?

You said:
a unit database
ChatGPT said:

Here comes a crisp, crunchy, ready-to-plug-into-your-design unit database for Empire of Legends.
Imagine it as a bestiary vault stacked to the ceiling with creature cards, their stat-blocks glowing like arcane trading chips ✨🐉

I’ll give you:

Universal Unit Schema

Tier I to Tier IV units (neutral + faction-flavoured)

Hero-Only Units

Special / Mythic Units

Optional: I can package it as JSON, Markdown tables, or Notion-ready schema.

🧬 1. Universal Unit Schema

Each unit in the game uses this structure:

Unit {
  name: string,
  tier: I | II | III | IV,
  type: infantry | ranged | cavalry | flying | siege | caster | summon | monstrous,
  cost: { gold: number, mana?: number, resource?: string },
  stats: {
    health,
    attack,
    defense,
    initiative,
    movement,
    range?,          // if ranged or caster
    morale
  },
  abilities: [ passive | active ],
  unit_size: small | medium | large | gargantuan,
  faction?: string,
  upgrade_from?: string,
  upgrade_to?: string
}


No clutter. Just tactical poetry.

⚔️ 2. Tier I Units — The Footsoldiers and Early Creatures

The world’s opening pieces. Cheap, common, and charming in their expendability.

Tier I Database
Name	Type	Faction	Highlights
Militia	Infantry	Human	Cheap city defender, morale drops easily.
Spearman	Infantry	Human	Anti-cavalry bonus, steady stats.
Scout Rider	Cavalry	Human	High movement, fragile, sight bonus.
Skeleton Warrior	Infantry	Undead	Immune to morale, weak to holy.
Zombie	Monstrous	Undead	Slow but regenerates each turn.
Goblin Raider	Infantry	Orc	Fast and cheap, pillage bonus.
Wolf	Beast	Neutral	High initiative, flanking attack.
Sprite	Caster	Elves	Weak ranged magical attacks, evasive.
Giant Beetle	Monstrous	Neutral	Armor-piercing bite, cheap tank.
Slinger	Ranged	Neutral	Low-cost ranged harasser.
🛡️ 3. Tier II Units — The Backbone of Armies

These units define mid-game rhythm, marching with pride and polished helmets.

Tier II Database
Name	Type	Faction	Highlights
Swordsman	Infantry	Human	Balanced + Shield Wall ability.
Longbowman	Ranged	Human	Long-range, low defense.
Knight	Cavalry	Human	Heavy charge damage, morale aura.
Ghoul	Monstrous	Undead	Poison claws, heals when killing.
Wight	Infantry	Undead	Life drain passive, cold aura.
Orc Warrior	Infantry	Orc	High attack, enrage ability.
Orc Shaman	Caster	Orc	Buffs allies, weak direct damage.
Dryad	Caster	Elves	Entangle enemy, heal forests.
Forest Archer	Ranged	Elves	Double shot from forest tiles.
Stone Golem	Monstrous	Construct	High armor, slow but unstoppable.
Wyvern Hatchling	Flying	Neutral	Early-game flyer with poison bite.
Centaur Scout	Cavalry	Neutral	Ranged cavalry hybrid.
🔥 4. Tier III Units — Elites and Signature Creatures

Your power curve begins to grow fangs here.

Tier III Database
Name	Type	Faction	Highlights
Gryphon Rider	Flying	Human	Dive attack, ignores terrain.
Battle Mage	Caster	Human	Strong AOE, fragile.
Paladin	Cavalry	Human	Radiant smite, morale immunity.
Vampire Lord	Monstrous	Undead	Turns slain enemies into lesser vampires.
Bone Colossus	Monstrous	Undead	AoE stomp, resistant to physical.
Orc Berserker	Infantry	Orc	Grows stronger as HP drops.
Wyvern	Flying	Orc	Poison spit, grab attack.
Elven Blademaster	Infantry	Elves	High initiative, riposte passive.
Treant	Monstrous	Elves	Root enemies, high defense.
Arcane Golem	Construct	Arcane	Absorbs mana to power attacks.
Manticore	Flying	Neutral	Poisoned tail, roar debuff.
Minotaur Guard	Infantry	Neutral	Unshakable morale, charge.
🐉 5. Tier IV Units — Legendary & Mythic Forces

These titanic beings turn battles and chapters of history. Deploy sparingly, with reverence.

Tier IV Database
Name	Type	Faction	Highlights
Dragon	Flying	Neutral	Fire breath, fear aura, colossal stats.
Titan	Monstrous	Arcane	Lightning strike, huge area control.
Archangel	Flying	Human	Resurrection magic, holy smite.
Death Knight	Cavalry	Undead	Black steed charge, death aura.
Lich King	Caster	Undead	Master necromancy, battlefield curses.
Demon Lord	Monstrous	Infernal	Summons imps, firestorms.
Ancient Treant	Monstrous	Elves	Earthquake stomp, nature surge.
Behemoth	Monstrous	Orc	Armor shred, ground shake.
Phoenix	Flying	Light	Rebirth on death, fire wings.
🧙 6. Hero-Exclusive Units

These travel as companions or summons, representing a hero’s personal flavour.

Name	Type	Hero Class	Description
Arcane Familiar	Summon	Mage	Helps casting, increases spell damage.
War Banner Guard	Infantry	Commander	Boosts morale, protects hero.
Shadow Wolf	Summon	Rogue/Tracker	Stealth, scouting bonuses.
Spirit Eagle	Flying	Nature Hero	Reveals distant tiles, weak in combat.
Golem Guardian	Construct	Artisan/Engineer	Taunts enemies, shields hero.
🌟 7. Special / Mythic Units (Rare World Unlocks)

Creatures not tied to civs. They appear through quests, artifacts, world events, or neutral towns.

Name	Tier	Highlights
World Hydra	IV	Regenerates heads, multi-attack.
Star Serpent	IV	Cosmic breath, teleport movement.
Ancient Djinn	III	Wish-granting spell effects.
Celestial Stag	III	Grants global buffs if protected.
Obsidian Gargoyle	II	Reflects spells, stoneflight.
Frost Giant	IV	Freezes terrain, massive AOE.
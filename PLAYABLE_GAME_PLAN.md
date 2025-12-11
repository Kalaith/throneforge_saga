# 🎮 Throneforge Saga: Making It Playable
## A Comprehensive Implementation Plan

**Created:** 2025-12-11  
**Status:** 🟢 Phase 1 ✅ | Phase 2 ✅ | Phase 3 ✅ | Phase 4 ✅ | Phase 5 ⏳  
**Goal:** Transform the feature-rich skeleton into a complete, playable 4X strategy game

---

## 📋 Executive Summary

You have built an impressive **foundation** with 100+ feature implementations checked off, including:
- ✅ Zustand state management with 9 specialized slices
- ✅ Hex-based map rendering with fog of war
- ✅ Unit system with movement, promotions, upgrades
- ✅ Combat system with tactical grid battles
- ✅ City management with buildings, production queues
- ✅ Research tree with tech dependencies
- ✅ Diplomacy, trade routes, city states
- ✅ Spies, quests, wonders, and more

**However**, the pieces don't yet connect into a cohesive **gameplay loop**. This plan addresses the critical gaps to make the game actually playable.

---

## 🎯 Phase 1: Core Game Loop (Critical - Week 1)

These are **blocking issues** that prevent basic gameplay.

### 1.1 Game Initialization & World Generation
**Status:** ✅ COMPLETE  
**Problem:** ~~Clicking "New Game" doesn't create a playable world state.~~

**Completed Work:**
- [x] **Created `services/worldGenerator.ts`** that generates:
  - Hex map of configurable size (tiny → huge)
  - Player starting city with Palace building
  - Initial units (Warrior, Scout, Settler)
  - AI factions with unique personalities and starting positions
  - City-states on the map
  - Barbarian camps
  - Fog of war (only reveal near starting location)

- [x] **Updated `startGame()` action** in playerSlice.ts:
  - Accepts game configuration (mapSize, numAIOpponents, difficulty)
  - Properly initializes world state
  - Resets turn counter and resources

**Files Created:**
- `services/worldGenerator.ts` ✅

**Files Modified:**
- `stores/slices/playerSlice.ts` ✅

---

### 1.2 Win/Loss Conditions
**Status:** ✅ COMPLETE  
**Problem:** ~~gameStatus can be 'victory' or 'defeat' but nothing triggers them.~~

**Completed Work:**
- [x] **Implemented `checkVictoryConditions()`:**
  - **Defeat:** Player has no cities remaining
  - **Conquest Victory:** All AI capitals captured
  - **Domination Victory:** Control 75%+ of all cities
  
- [x] **Victory/defeat checked each turn** in `handleNextTurn()`

**Files Modified:**
- `stores/slices/playerSlice.ts` ✅
- `components/layout/MainLayout.tsx` ✅

---

### 1.3 AI Opponents
**Status:** ✅ BASIC IMPLEMENTATION COMPLETE  
**Problem:** ~~No opponents means no challenge or interaction.~~

**Completed Work:**
- [x] **Created `services/aiEngine.ts`** with:
  - AI decision engine for each faction
  - Unit movement/patrol logic
  - Combat decisions (attack nearby enemies)
  - Settler city-founding logic
  - City production priority (units, buildings)
  - Barbarian behavior (hunt player units)

- [x] **AI turn processing:**
  - `processAITurns()` runs each faction's logic
  - `processBarbarians()` handles neutral hostiles
  - Respects faction personalities (aggressive, scientific, etc.)

**Files Created:**
- `services/aiEngine.ts` ✅

**Files Modified:**
- `stores/slices/playerSlice.ts` ✅
- `components/layout/MainLayout.tsx` ✅

---

### 1.4 City Founding (Settlers)
**Status:** ✅ COMPLETE  
**Problem:** ~~Settlers exist in unit types but can't found cities.~~

**Completed Work:**
- [x] **Added `foundCity()` action** to mapSlice.ts:
  - Validates tile (not water, not mountain, not too close to other cities)
  - Consumes the settler unit
  - Creates new city with initial settings
  - Auto-generates city name from pool
  - Updates tile to show city

- [x] **Added "Found City" button** in UnitPanel.tsx:
  - Only shows when settler is selected
  - Hotkey: B
  - Visual feedback with amber styling

**Files Modified:**
- `stores/slices/mapSlice.ts` ✅
- `components/game/UnitPanel.tsx` ✅

---

### 1.5 Unit Recruitment
**Status:** ✅ COMPLETE  
**Problem:** ~~Cities don't actually produce units onto the map.~~

**Completed Work:**
- [x] **Completed production cycle** in mapSlice.ts:
  - `processProduction()` runs each turn for all player cities
  - Production progress accumulates based on city stats
  - When complete, units spawn on city tile
  - Buildings are added to city.buildings array
  - Production queue advances to next item
  
- [x] **Helper functions:**
  - `getProductionCost()` - Returns cost for units/buildings
  - `completeProduction()` - Handles spawning units or adding buildings

**Files Modified:**
- `stores/slices/mapSlice.ts` ✅
- `components/layout/MainLayout.tsx` ✅

---

## 🎯 Phase 2: Combat & Conflict (Week 2)

### 2.1 Map-Based Combat Initiation
**Status:** ✅ COMPLETE  
**Problem:** ~~Can't attack enemies on the world map.~~

**Completed Work:**
- [x] **Enhanced `moveUnit()` for combat detection:**
  - Moving onto enemy unit tile = triggers combat confirmation
  - Returns status: 'moved' | 'combat_initiated' | 'blocked' | 'no_moves'
  - Checks for water/mountain terrain blocking

- [x] **Combat confirmation dialog:**
  - Shows attacker vs defender preview
  - Battle prediction (damage estimates)
  - Choice between Quick Combat and Tactical Battle
  - Cancel option

- [x] **Quick Combat resolution:**
  - `attackUnit()` - calculates combat with stance modifiers
  - `quickCombat()` - executes combat and updates units
  - Winner advances to tile, loser dies
  - XP awarded to survivors

**Files Created:**
- `components/game/CombatConfirmDialog.tsx` ✅

**Files Modified:**
- `stores/slices/unitSlice.ts` ✅
- `components/layout/MainLayout.tsx` ✅

---

### 2.2 City Sieges
**Status:** ✅ BASIC IMPLEMENTATION COMPLETE  
**Problem:** ~~Can't capture or attack cities.~~

**Completed Work:**
- [x] **City siege mechanics:**
  - `attackCity()` - Units can attack enemy cities
  - Siege units (catapult) get bonus damage against walls
  - Walls must be damaged before city can be captured
  - Population acts as city health when walls are down

- [x] **City capture flow:**
  - `captureCity()` - Transfers city ownership
  - Plunder gold awarded based on city size
  - Buildings preserved but production queue cleared
  - Happiness penalty for conquered cities

**Files Modified:**
- `stores/slices/mapSlice.ts` ✅

---

### 2.3 Barbarians/Neutral Hostiles
**Status:** ✅ COMPLETE (via Phase 1)  
**Problem:** ~~No early-game threats or exploration challenges.~~

**Completed Work:**
- [x] **Barbarian camps generated at game start:**
  - World generator places barbarian camps
  - Each camp spawns with barbarian raiders
  - Camps visible when explored by player

- [x] **Barbarian behavior:**
  - `processBarbarians()` runs each turn
  - Attack nearby player units
  - Patrol near spawn location

**Files Created (Phase 1):**
- `services/aiEngine.ts` (includes `processBarbarians`)
- `services/worldGenerator.ts` (includes barbarian camp placement)

## 🎯 Phase 3: Economy & Progression (Week 3)

### 3.1 Building Effects
**Status:** ✅ COMPLETE  
**Problem:** ~~Building a Market or Library doesn't actually help.~~

**Completed Work:**
- [x] **Created `services/buildingEffects.ts`** with 18+ building definitions:
  - Granary: +2 Food
  - Barracks: +15 XP for new units
  - Market: +4 Gold, +25% Gold, merchant specialist slot
  - Library: +3 Science, +25% Science, scientist slot
  - Monument, Shrine, Temple: Culture and Happiness
  - Forge, Workshop: Production bonuses
  - Walls, Castle: Defense bonuses
  - University, Bank: Advanced science/gold bonuses
  - Aqueduct, Hospital: Enables larger population

- [x] **Building bonuses integrated into economy:**
  - `getCityBuildingBonuses()` calculates per-city bonuses
  - `getTotalBuildingBonuses()` aggregates all player cities
  - Flat and percentage bonuses applied to income

- [x] **Extended Building type in `types/game.ts`:**
  - Now supports all 18+ building types
  - Proper TypeScript type safety (no `any`)

**Files Created:**
- `services/buildingEffects.ts` ✅

**Files Modified:**
- `types/game.ts` - Extended Building type  ✅
- `components/layout/MainLayout.tsx` - Integrated building bonuses ✅

---

### 3.2 Tech Tree Integration
**Status:** ⚠️ Partial (building definitions have `requiredTech`)  
**Problem:** Research UI exists but tech gating not fully enforced.

**Completed Work:**
- [x] Building definitions include `requiredTech` field
- [x] `getAvailableBuildings()` checks tech requirements

**Remaining Tasks:**
- [ ] Enforce tech requirements in production queue UI
- [ ] Tech tree visualization improvements

---

### 3.3 Population Growth
**Status:** ✅ COMPLETE  
**Problem:** ~~City population never changes.~~

**Completed Work:**
- [x] **Implemented population growth formula:**
  - Food accumulates in `foodStockpile` property
  - Growth threshold: 15 + (pop × 8)
  - Hitting threshold = +1 population, reset progress
  - Negative food = starvation, population loss

- [x] **Population caps based on buildings:**
  - Base max: 6 population
  - With Aqueduct: 12 population
  - With Hospital: 20 population

- [x] **Growth processing in `handleNextTurn()`:**
  - Each city calculates food income from base + population + buildings
  - Growth/starvation notifications shown to player

**Files Modified:**
- `types/game.ts` - Added `foodStockpile` to City ✅
- `services/buildingEffects.ts` - Population growth logic ✅
- `components/layout/MainLayout.tsx` - Process growth each turn ✅

---


## 🎯 Phase 4: World Interaction (Week 4)

### 4.1 Exploration Rewards
**Status:** ✅ COMPLETE  
**Problem:** ~~Finding ruins does nothing.~~

**Completed Work:**
- [x] **Ruins exploration rewards system:**
  - Move unit onto unexplored ruin = trigger exploration
  - Random rewards with weighted probabilities:
    - 💰 Gold (30% - scales with turn)
    - 📚 Science boost (25%)
    - 🎭 Culture (15%)
    - ⚔️ Free unit - warrior/archer/scout (10%)
    - 🗺️ Map reveal - surrounding tiles (10%)
    - 🔬 Tech boost (5%)
    - 💊 Heal unit (5%)
  - Ruins marked as explored after first visit
  - Notifications show what was found

**Files Created:**
- `services/explorationRewards.ts` ✅

**Files Modified:**
- `stores/slices/unitSlice.ts` - Integrated ruins checking in `moveUnit()` ✅

---

### 4.2 Resource Harvesting
**Status:** ✅ COMPLETE  
**Problem:** ~~Strategic/Luxury resources aren't usable.~~

**Completed Work:**
- [x] **Resource bonus definitions:**
  - Strategic resources (iron, horses, mithril) enable unit types
  - Luxury resources (gold_ore, gems, silk, spices) provide happiness

- [x] **Resource calculation functions:**
  - `isResourceHarvested()` checks if tile is in city borders with improvement
  - `calculateResourceBonuses()` aggregates all bonuses

- [x] **Resource effects defined:**
  - Iron: enables Knight, Crossbowman
  - Horses: enables Knight, Scout
  - Mithril: enables Griffin Rider
  - Each luxury: +2-3 Happiness (first copy only)

**Files Modified:**
- `services/explorationRewards.ts` - Added resource collection system ✅

---

### 4.3 Diplomacy Actions
**Status:** ⚠️ Partial (data structures exist, UI wiring needed)  
**Problem:** DiplomacyPanel renders but actions need connection.

**Remaining Tasks:**
- [ ] Wire up diplomacy buttons in DiplomacyPanel
- [ ] Implement AI response logic
- [ ] Trade agreement execution

---


## 🎯 Phase 5: Polish & Playability (Week 5)

### 5.1 Turn Feedback
**Status:** ⚠️ Notifications exist but sparse  
**Problem:** Player doesn't know what happened.

**Tasks:**
- [ ] **Comprehensive turn reports:**
  - "Production completed: Warrior in Capital"
  - "Research completed: Bronze Working"
  - "City growth: Rome is now size 4"
  - "Enemy units spotted near borders"

- [ ] **Event popups for important things:**
  - City captured/lost
  - Wonder completed
  - Era change
  - First contact with new faction

---

### 5.2 Tutorial/First Turn Experience
**Status:** ⚠️ Tutorial config exists, not implemented  
**Problem:** New players won't know what to do.

**Tasks:**
- [ ] **Implement guided tutorial:**
  - Highlight important UI elements
  - Suggest first actions (move scout, start research)
  - Explain core mechanics progressively

- [ ] **Advisor tips:**
  - Context-sensitive suggestions
  - Can be disabled in settings

---

### 5.3 Game Balance
**Status:** ⚠️ Numbers in config but untested  
**Problem:** Values are placeholder, not balanced.

**Tasks:**
- [ ] **Playtest and adjust:**
  - Unit costs vs power
  - Tech research times
  - Building production times
  - Resource income rates
  - Combat damage formulas

---

## 📊 Implementation Priority Matrix

| Task | Effort | Impact | Priority |
|------|--------|--------|----------|
| Game Initialization | Medium | Critical | 🔴 P0 |
| AI Opponents | High | Critical | 🔴 P0 |
| Unit Recruitment Complete | Low | Critical | 🔴 P0 |
| City Founding | Low | Critical | 🔴 P0 |
| Combat Initiation | Medium | Critical | 🔴 P0 |
| Win/Loss Conditions | Low | Critical | 🔴 P0 |
| Building Effects | Medium | High | 🟠 P1 |
| Tech Unlocks | Medium | High | 🟠 P1 |
| Population Growth | Medium | High | 🟠 P1 |
| Barbarians | Medium | Medium | 🟡 P2 |
| City Sieges | Medium | Medium | 🟡 P2 |
| Exploration Rewards | Low | Medium | 🟡 P2 |
| Diplomacy Actions | High | Medium | 🟡 P2 |
| Resource Harvesting | Medium | Medium | 🟡 P2 |
| Turn Feedback | Low | Medium | 🟢 P3 |
| Tutorial | Medium | Medium | 🟢 P3 |
| Balance Pass | High | High | 🟢 P3 |

---

## 🏗️ Suggested File Structure Additions

```
frontend/src/
├── services/
│   ├── aiEngine.ts           # Main AI decision maker
│   ├── aiCityPlanner.ts      # AI city management
│   ├── aiMilitaryPlanner.ts  # AI combat decisions
│   ├── worldGenerator.ts     # Map + faction generation
│   ├── barbarianManager.ts   # Neutral hostile logic
│   ├── explorationRewards.ts # Ruin/village rewards
│   ├── diplomacyManager.ts   # AI diplomacy response
│   └── victoryChecker.ts     # Win condition logic
├── stores/slices/
│   └── resourceSlice.ts      # Strategic/luxury resources
├── components/game/
│   ├── GameSetupScreen.tsx   # New game options
│   ├── DefeatScreen.tsx      # Loss screen
│   ├── SiegeBattleView.tsx   # City siege combat
│   └── TurnReportModal.tsx   # End turn summary
└── utils/
    └── balanceConfig.ts      # Tuning constants
```

---

## ✅ Quick Wins (Can Do Today)

1. **Fix `startGame()` to create initial state** - Create a working world with 1 city, 3 units, basic tiles
2. **Add "Found City" button** for settlers that actually creates cities
3. **Complete production cycle** - Cities produce units that spawn on map
4. **Add victory check** - Capital control = win condition
5. **Basic AI movement** - Enemy units move toward player territory

---

## 📝 Notes

- The IMPROVEMENT_PLAN.md shows 100 items as "complete" but many are data definitions/configs rather than working features
- Combat system is the most complete subsystem
- Economy calculations exist but don't connect to actual game effects
- The visual design and UI components are excellent - just need to wire up the logic

**Recommended Approach:** Focus on the core loop first (Phase 1) before adding more features. A playable but simple game is better than a complex but broken one.

---

*This plan should be updated as tasks are completed. Consider creating GitHub issues from each task for tracking.*

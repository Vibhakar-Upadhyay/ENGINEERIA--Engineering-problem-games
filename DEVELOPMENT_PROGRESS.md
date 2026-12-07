# ENGINEERIA — Development Progress Checklist

## Architecture & Platform
- [x] Project configuration (`package.json`, `tsconfig.json`, `vite.config.ts`, `tailwind.config.js`, `playwright.config.ts`)
- [x] Design system & theme tokens (`src/styles/index.css`, dark default + light mode toggle, reduced motion)
- [x] Routing & Layout Shell (`Home`, `ChallengeLibrary`, `Domain`, `Challenge`, `Passport`, `Results`, `Settings`)
- [x] Shared 5-Phase Workbench (`src/components/shared/ChallengeWorkbench.tsx`)
- [x] Signature Features (`ConceptXRayPanel`, `MistakeReplayPanel`, `AIMentorPanel`, `Passport`, Reverse Mode, Custom Mode)
- [x] Persistent LocalStorage with schema v1, corrupted-JSON safe fallback, reset, export/import (`src/lib/validation/storage.ts`)

---

## Domain A: Logic & Systems Engineering (10/10 Implemented & Engine-Verified)
- [x] 01. Two-Egg Drop (`twoEggDrop.ts` + `TwoEggDropGame.tsx`)
- [x] 02. Three Light Switches (`threeLightSwitches.ts` + `ThreeLightSwitchesGame.tsx`)
- [x] 03. Bridge and Torch (`bridgeAndTorch.ts` + `BridgeAndTorchGame.tsx`)
- [x] 04. 25 Horses (`twentyFiveHorses.ts` + `TwentyFiveHorsesGame.tsx`)
- [x] 05. Poisoned Wine (`poisonedWine.ts` + `PoisonedWineGame.tsx`)
- [x] 06. 12 Coins (`twelveCoins.ts` + `TwelveCoinsGame.tsx`)
- [x] 07. Burning Ropes (`burningRopes.ts` + `BurningRopesGame.tsx`)
- [x] 08. Monty Hall (`montyHall.ts` + `MontyHallGame.tsx`)
- [x] 09. Water Jug Measurement (`waterJug.ts` + `WaterJugGame.tsx`)
- [x] 10. Fox, Goose and Bag of Beans (`foxGooseBeans.ts` + `FoxGooseBeansGame.tsx`)

## Domain B: Computer Science & Software Engineering (10/10 Implemented & Engine-Verified)
- [x] 11. Travelling Salesman Problem (`travellingSalesman.ts` + `TravellingSalesmanGame.tsx`)
- [x] 12. Dining Philosophers (`diningPhilosophers.ts` + `DiningPhilosophersGame.tsx`)
- [x] 13. Byzantine Generals (`byzantineGenerals.ts` + `ByzantineGeneralsGame.tsx`)
- [x] 14. Halting Problem (`haltingProblem.ts` + `HaltingProblemGame.tsx`)
- [x] 15. Knapsack Problem (`knapsackProblem.ts` + `KnapsackProblemGame.tsx`)
- [x] 16. Tower of Hanoi (`towerOfHanoi.ts` + `TowerOfHanoiGame.tsx`)
- [x] 17. Sleeping Barber (`sleepingBarber.ts` + `SleepingBarberGame.tsx`)
- [x] 18. Two Generals (`twoGenerals.ts` + `TwoGeneralsGame.tsx`)
- [x] 19. Producer-Consumer (`producerConsumer.ts` + `ProducerConsumerGame.tsx`)
- [x] 20. N-Queens (`nQueens.ts` + `NQueensGame.tsx`)

## Domain C: Mechanical, Civil & Physics Engineering (10/10 Implemented & Engine-Verified)
- [x] 21. Tacoma Narrows Bridge Collapse (`tacomaNarrows.ts` + `TacomaNarrowsGame.tsx`)
- [x] 22. Helium Balloon in an Accelerating Car (`heliumBalloonCar.ts` + `HeliumBalloonCarGame.tsx`)
- [x] 23. Bicycle and String Puzzle (`bicycleString.ts` + `BicycleStringGame.tsx`)
- [x] 24. Boat and Anchor (`boatAndAnchor.ts` + `BoatAndAnchorGame.tsx`)
- [x] 25. Brick on a Floating Block (`brickFloatingBlock.ts` + `BrickFloatingBlockGame.tsx`)
- [x] 26. Leaning Tower of Lire (`leaningTowerLire.ts` + `LeaningTowerLireGame.tsx`)
- [x] 27. Monkey and Hunter (`monkeyAndHunter.ts` + `MonkeyAndHunterGame.tsx`)
- [x] 28. Brachistochrone Curve (`brachistochrone.ts` + `BrachistochroneGame.tsx`)
- [x] 29. Feynman's Sprinkler (`feynmanSprinkler.ts` + `FeynmanSprinklerGame.tsx`)
- [x] 30. Spinning Egg (`spinningEgg.ts` + `SpinningEggGame.tsx`)

## Domain D: Electrical & Mathematical Engineering (10/10 Implemented & Engine-Verified)
- [x] 31. Infinite Resistor Grid (`infiniteResistorGrid.ts` + `InfiniteResistorGridGame.tsx`)
- [x] 32. Seven Bridges of Königsberg (`sevenBridges.ts` + `SevenBridgesGame.tsx`)
- [x] 33. Two-Capacitor Paradox (`twoCapacitorParadox.ts` + `TwoCapacitorParadoxGame.tsx`)
- [x] 34. Missing Dollar Riddle (`missingDollar.ts` + `MissingDollarGame.tsx`)
- [x] 35. Ant on a Rubber Rope (`antRubberRope.ts` + `AntRubberRopeGame.tsx`)
- [x] 36. 100-Mile Wire Fault (`wireFault100Mile.ts` + `WireFaultGame.tsx`)
- [x] 37. Birthday Paradox (`birthdayParadox.ts` + `BirthdayParadoxGame.tsx`)
- [x] 38. Infinite Hotel / Hilbert's Hotel (`hilbertsHotel.ts` + `HilbertsHotelGame.tsx`)
- [x] 39. Cube of Resistors (`cubeOfResistors.ts` + `CubeOfResistorsGame.tsx`)
- [x] 40. Four-Color Map Theorem (`fourColorMap.ts` + `FourColorMapGame.tsx`)

## Domain E: Artificial Intelligence & Machine Learning (11/11 Implemented & Engine-Verified)
- [x] 41. Missionaries and Cannibals (`missionariesCannibals.ts` + `MissionariesCannibalsGame.tsx`)
- [x] 42. Paperclip Maximizer (`paperclipMaximizer.ts` + `PaperclipMaximizerGame.tsx`)
- [x] 43. Chinese Room Argument (`chineseRoom.ts` + `ChineseRoomGame.tsx`)
- [x] 44. Multi-Armed Bandit (`multiArmedBandit.ts` + `MultiArmedBanditGame.tsx`)
- [x] 45. XOR Perceptron (`xorPerceptron.ts` + `XorPerceptronGame.tsx`)
- [x] 46. Gridworld and Cliff Walking (`gridworldCliff.ts` + `GridworldCliffGame.tsx`)
- [x] 47. Frame Problem (`frameProblem.ts` + `FrameProblemGame.tsx`)
- [x] 48. Cart-Pole (`cartPole.ts` + `CartPoleGame.tsx`)
- [x] 49. Iterated Prisoner's Dilemma (`iteratedPrisonersDilemma.ts` + `IteratedPrisonersDilemmaGame.tsx`)
- [x] 50. Harbour Boat Reward Glitch (`coastRunners.ts` + `CoastRunnersGame.tsx`)
- [x] 51. Moravec's Paradox (`moravecsParadox.ts` + `MoravecsParadoxGame.tsx`)

---

## Verification & QA Status
- [x] All 51 pure-TS engines verified directly under Node v24.19.0 (`scripts/verify-*.ts`)
- [x] 51/51 lazy component files and internal `@/` + relative imports verified (`scripts/verify-registry.ts`, `scripts/verify-static-integrity.ts`)
- [x] Vitest unit test suites authored for all 51 engines + registry (`tests/unit/*.test.ts`)
- [x] Playwright E2E test suite authored (`tests/e2e/engineeria.spec.ts`)
- [x] `npm install`, `tsc --noEmit` (0 errors), `vitest run` (6 files / 54 tests passed), and `vite build` (`dist/` built cleanly in 4.96s).
- [ ] `playwright test` E2E suite requires installing Playwright Chromium binary (`npx playwright install chromium`).

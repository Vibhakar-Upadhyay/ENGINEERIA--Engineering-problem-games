import React, { lazy } from 'react';
import { ChallengeGameProps } from '@/types/challenge';

export const CHALLENGE_COMPONENTS: Record<
  string,
  React.LazyExoticComponent<React.ComponentType<ChallengeGameProps>>
> = {
  // Domain A: Logic & Systems (1-10)
  'two-egg-drop': lazy(() => import('./logic-systems/TwoEggDropGame')),
  'three-light-switches': lazy(() => import('./logic-systems/ThreeLightSwitchesGame')),
  'bridge-and-torch': lazy(() => import('./logic-systems/BridgeAndTorchGame')),
  'twenty-five-horses': lazy(() => import('./logic-systems/TwentyFiveHorsesGame')),
  'poisoned-wine': lazy(() => import('./logic-systems/PoisonedWineGame')),
  'twelve-coins': lazy(() => import('./logic-systems/TwelveCoinsGame')),
  'burning-ropes': lazy(() => import('./logic-systems/BurningRopesGame')),
  'monty-hall': lazy(() => import('./logic-systems/MontyHallGame')),
  'water-jug': lazy(() => import('./logic-systems/WaterJugGame')),
  'fox-goose-beans': lazy(() => import('./logic-systems/FoxGooseBeansGame')),

  // Domain B: Computer Science (11-20)
  'travelling-salesman': lazy(() => import('./computer-science/TravellingSalesmanGame')),
  'dining-philosophers': lazy(() => import('./computer-science/DiningPhilosophersGame')),
  'byzantine-generals': lazy(() => import('./computer-science/ByzantineGeneralsGame')),
  'halting-problem': lazy(() => import('./computer-science/HaltingProblemGame')),
  'knapsack-problem': lazy(() => import('./computer-science/KnapsackProblemGame')),
  'tower-of-hanoi': lazy(() => import('./computer-science/TowerOfHanoiGame')),
  'sleeping-barber': lazy(() => import('./computer-science/SleepingBarberGame')),
  'two-generals': lazy(() => import('./computer-science/TwoGeneralsGame')),
  'producer-consumer': lazy(() => import('./computer-science/ProducerConsumerGame')),
  'n-queens': lazy(() => import('./computer-science/NQueensGame')),

  // Domain C: Mechanical & Physics (21-30)
  'tacoma-narrows': lazy(() => import('./mechanical-physics/TacomaNarrowsGame')),
  'helium-balloon-car': lazy(() => import('./mechanical-physics/HeliumBalloonCarGame')),
  'bicycle-string-puzzle': lazy(() => import('./mechanical-physics/BicycleStringGame')),
  'boat-and-anchor': lazy(() => import('./mechanical-physics/BoatAndAnchorGame')),
  'brick-floating-block': lazy(() => import('./mechanical-physics/BrickFloatingBlockGame')),
  'leaning-tower-lire': lazy(() => import('./mechanical-physics/LeaningTowerLireGame')),
  'monkey-and-hunter': lazy(() => import('./mechanical-physics/MonkeyAndHunterGame')),
  'brachistochrone-curve': lazy(() => import('./mechanical-physics/BrachistochroneGame')),
  'feynman-sprinkler': lazy(() => import('./mechanical-physics/FeynmanSprinklerGame')),
  'spinning-egg': lazy(() => import('./mechanical-physics/SpinningEggGame')),

  // Domain D: Electrical & Math (31-40)
  'infinite-resistor-grid': lazy(() => import('./electrical-math/InfiniteResistorGridGame')),
  'seven-bridges-konigsberg': lazy(() => import('./electrical-math/SevenBridgesGame')),
  'two-capacitor-paradox': lazy(() => import('./electrical-math/TwoCapacitorParadoxGame')),
  'missing-dollar-riddle': lazy(() => import('./electrical-math/MissingDollarGame')),
  'ant-on-rubber-rope': lazy(() => import('./electrical-math/AntRubberRopeGame')),
  'wire-fault-100-mile': lazy(() => import('./electrical-math/WireFaultGame')),
  'birthday-paradox': lazy(() => import('./electrical-math/BirthdayParadoxGame')),
  'hilberts-hotel': lazy(() => import('./electrical-math/HilbertsHotelGame')),
  'cube-of-resistors': lazy(() => import('./electrical-math/CubeOfResistorsGame')),
  'four-color-map': lazy(() => import('./electrical-math/FourColorMapGame')),

  // Domain E: AI & ML (41-51)
  'missionaries-and-cannibals': lazy(() => import('./artificial-intelligence/MissionariesCannibalsGame')),
  'paperclip-maximizer': lazy(() => import('./artificial-intelligence/PaperclipMaximizerGame')),
  'chinese-room': lazy(() => import('./artificial-intelligence/ChineseRoomGame')),
  'multi-armed-bandit': lazy(() => import('./artificial-intelligence/MultiArmedBanditGame')),
  'xor-perceptron': lazy(() => import('./artificial-intelligence/XorPerceptronGame')),
  'gridworld-cliff-walking': lazy(() => import('./artificial-intelligence/GridworldCliffGame')),
  'frame-problem': lazy(() => import('./artificial-intelligence/FrameProblemGame')),
  'cart-pole': lazy(() => import('./artificial-intelligence/CartPoleGame')),
  'iterated-prisoners-dilemma': lazy(() => import('./artificial-intelligence/IteratedPrisonersDilemmaGame')),
  'coastrunners-glitch': lazy(() => import('./artificial-intelligence/CoastRunnersGame')),
  'moravecs-paradox': lazy(() => import('./artificial-intelligence/MoravecsParadoxGame')),
};

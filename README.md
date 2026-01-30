# PotionMaster 2.0 🧪

A text-based RPG game developed in Java featuring potion crafting, monster battles, and a quest system with persistent player progression.

## Project Overview

PotionMaster 2.0 is an interactive console-based role-playing game where players take on the role of a potion master. The game combines strategy, resource management, and combat mechanics to create an engaging gameplay experience. Players can craft potions from various ingredients, battle monsters, complete quests, and progress through levels while maintaining persistent game state through an account system.

## Key Features

- **Potion Crafting System**: Mix ingredients to create 8+ unique potions with varying effects and damage values
- **Combat System**: Fight monsters using brewed potions with strategic gameplay mechanics
- **Quest System**: Complete quests across 4 categories (Brewing, Combat, Exploration, Collection)
- **Player Progression**: Level-based advancement with XP tracking and rank system
- **Account Management**: User authentication with login/logout, persistent save/load functionality
- **Inventory System**: Dynamic ingredient management with level-based unlocks
- **Session Tracking**: Automatic session logging and emergency save functionality

## Technical Metrics

- **Language**: Java
- **Architecture**: Object-Oriented Design with Factory and Manager patterns
- **Total Lines of Code**: ~1,630 LOC
- **Classes**: 22 Java classes
- **Key Components**:
  - 8 Model classes (Potion, Recipe, Quest, Monster, Inventory, etc.)
  - 3 Game engine classes (GameEngine, Player, QuestManager)
  - 4 Account management classes (LoginManager, AccountManager, PlayerAccount, UserSessionTracker)
  - 2 Factory pattern implementations (RecipeFactory, StoryFactory)
  - 3 Utility classes (ConsoleUI, InputManager, ConsoleColors)

## Core Game Mechanics

### Potion Brewing
- 8 predefined potion recipes with unique effects
- Ingredient combinations with difficulty levels (1-4)
- Level-restricted crafting system
- Potion effects range from basic damage (10) to advanced abilities (55)

### Player Progression
- XP-based leveling system (50 XP per level)
- Health points system (100 HP base)
- Credits currency system
- Player rank tracking
- Persistent save system with potion inventory storage

### Combat System
- Monster battles with strategic potion usage
- Health and damage mechanics
- Victory rewards (XP, credits)
- Defeated monster tracking

## Technical Highlights

- **Design Patterns**: Factory pattern for recipe creation, Manager pattern for game systems
- **Data Persistence**: File-based player data storage with automatic save/load
- **Error Handling**: Graceful shutdown hooks and exception handling
- **Session Management**: User session tracking with login/logout timestamps
- **Modular Architecture**: Separation of concerns with dedicated packages (game, model, factory, utils, main)

## For Resume

**PotionMaster 2.0** - Interactive Text-Based RPG Game (Java)
- Developed a console-based RPG featuring potion crafting, combat, and quest systems with 22+ classes and ~1,600 LOC
- Implemented Factory and Manager design patterns for scalable game architecture
- Built complete account management system with authentication, session tracking, and persistent data storage
- Created dynamic inventory and progression systems with 8+ craftable potions and level-based unlocks
- Designed quest system with 4 categories and strategic combat mechanics using potion-based gameplay

## Getting Started

### Prerequisites
- Java Development Kit (JDK) 8 or higher

### Running the Game
```bash
javac -d bin src/**/*.java
java -cp bin main.PotionMaster
```

### First Time Players
1. Launch the game and create a new account
2. Choose your player name
3. Start with basic ingredients to brew your first potion
4. Complete quests to earn XP and credits
5. Level up to unlock new ingredients and recipes
6. Battle monsters using your crafted potions

## Project Structure

```
PotionMaster2.0/
├── src/
│   ├── main/
│   │   ├── PotionMaster.java (Main entry point)
│   │   └── account/ (Login and account management)
│   ├── game/
│   │   ├── GameEngine.java
│   │   ├── Player.java
│   │   └── QuestManager.java
│   ├── model/ (Game entities)
│   ├── factory/ (Recipe and story factories)
│   └── utils/ (UI and input utilities)
├── playerdata/ (Player save files)
└── SESSIONS/ (Session tracking logs)
```

## Features in Detail

### Account System
- User registration and login
- Password authentication
- Automatic save on logout
- Emergency save on unexpected shutdown
- Session logging with timestamps

### Inventory Management
- Level-based ingredient unlocking
- Ingredient stack tracking
- Dynamic availability based on player level
- Persistent inventory storage

### Quest System
- Multiple quest types (Brewing, Combat, Exploration, Collection)
- Quest completion tracking
- XP and credit rewards
- Potion rewards for quest completion

## Development

This project demonstrates proficiency in:
- Object-Oriented Programming (OOP) principles
- Design patterns (Factory, Manager, Singleton-like patterns)
- File I/O operations
- Data persistence
- Game state management
- User authentication
- Console UI design
- Error handling and resource management

---

*Developed by Amrit - A demonstration of Java programming and game development skills*

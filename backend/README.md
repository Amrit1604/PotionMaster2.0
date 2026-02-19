# PotionMaster Backend

Spring Boot 3.5.6 API backend (Java 21, Maven) with the existing game/domain logic preserved.

## Prerequisites

- **Java 21** (JDK)
- **Maven 3.9+**

## Quick Start

From the repository root:

```bash
mvn -f backend/pom.xml spring-boot:run
```

The API starts on **http://localhost:5050/api** (embedded Tomcat).

## Build Only (no server)

```bash
mvn -f backend/pom.xml clean compile
```

## Run Tests

PowerShell test scripts are in `scripts/`:

```powershell
.\scripts\test_step_03_game_service.ps1   # compile check
.\scripts\test_step_04_auth_flow.ps1      # register / login / logout
.\scripts\test_step_05_inventory_api.ps1  # inventory & ingredients
.\scripts\test_step_06_stats_api.ps1      # stats & sync
.\scripts\test_step_07_crafting_api.ps1   # craft pipeline
.\scripts\test_step_08_combat_api.ps1     # combat pipeline
.\scripts\test_step_09_quests_api.ps1     # quests accept / complete
```

Each script starts its own Spring Boot instance, runs assertions, then shuts down.

## Project Structure

```
backend/
├── pom.xml                          # Maven build (Spring Boot parent)
├── src/
│   ├── springboot/                  # Spring Boot layer (NEW)
│   │   ├── PotionMasterSpringApplication.java
│   │   ├── api/
│   │   │   ├── PotionMasterApiController.java  # REST controller (18 endpoints)
│   │   │   ├── ApiException.java
│   │   │   └── ApiExceptionHandler.java
│   │   ├── config/
│   │   │   └── CorsConfig.java
│   │   └── service/
│   │       ├── LegacyGameFacade.java           # Wraps AccountManager + GameService
│   │       └── SessionManager.java             # Bearer token sessions
│   ├── resources/
│   │   └── application.properties              # server.port=5050
│   ├── game/          # Original game logic (unchanged)
│   ├── model/         # Domain models (unchanged)
│   ├── factory/       # Recipe & story factories (unchanged)
│   ├── DSA/           # Custom data structures (unchanged)
│   ├── utils/         # Console UI helpers (unchanged)
│   └── main/          # Legacy console entry point & AccountManager
└── playerdata/        # File-based persistence (auto-created)
```

## API Endpoints

See [docs/api-contract.json](../docs/api-contract.json) for the full contract.

| Method | Path | Auth |
|--------|------|------|
| GET | /health | No |
| POST | /register | No |
| POST | /login | No |
| POST | /logout | Yes |
| POST | /refresh | Yes |
| GET | /profile | Yes |
| GET | /potions | Yes |
| GET | /quests | Yes |
| GET | /quests/available | Yes |
| POST | /quests/accept | Yes |
| POST | /quests/complete | Yes |
| GET | /inventory | Yes |
| GET | /ingredients | Yes |
| GET | /stats | Yes |
| POST | /stats/sync | Yes |
| GET | /combat/summary | Yes |
| POST | /combat/attack | Yes |
| POST | /craft | Yes |

## Legacy Console Game

The original console game still works via `javac`/`java`:

```bash
javac -d backend/bin backend/src/**/*.java
java -cp backend/bin main.PotionMaster
```

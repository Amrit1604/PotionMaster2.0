package game;

import main.account.PlayerAccount;
import DSA.ArrayList;

public class GameService {
    public ProfileData getProfile(PlayerAccount account) {
        return new ProfileData(
            account.getUsername(),
            account.getLevel(),
            account.getGameLevel(),
            account.getRank(),
            account.getTier(),
            account.getXp(),
            account.getCredits(),
            account.getHealthPoints()
        );
    }

    public InventoryData getInventory(PlayerAccount account) {
        return new InventoryData(account.getPotions(), account.getIngredientList());
    }

    public QuestData getQuests(PlayerAccount account) {
        return new QuestData(account.getActiveQuests(), account.getCompletedQuests());
    }

    public StatsData getStats(PlayerAccount account) {
        return new StatsData(
            account.getLevel(),
            account.getGameLevel(),
            account.getXp(),
            account.getCredits(),
            account.getHealthPoints(),
            account.getPlayer().getDefeatedMonsters(),
            account.getPotions().size()
        );
    }

    public CombatSummaryData getCombatSummary(PlayerAccount account) {
        return new CombatSummaryData(
            account.getPlayer().getDefeatedMonsters(),
            account.getGameLevel(),
            account.getHealthPoints(),
            account.getCredits()
        );
    }

    public String craft(PlayerAccount account, String action) {
        return "Crafting API not wired to game logic yet";
    }

    public static class ProfileData {
        private final String username;
        private final int level;
        private final int gameLevel;
        private final String rank;
        private final String tier;
        private final int experience;
        private final int credits;
        private final int health;

        public ProfileData(
            String username,
            int level,
            int gameLevel,
            String rank,
            String tier,
            int experience,
            int credits,
            int health
        ) {
            this.username = username;
            this.level = level;
            this.gameLevel = gameLevel;
            this.rank = rank;
            this.tier = tier;
            this.experience = experience;
            this.credits = credits;
            this.health = health;
        }

        public String getUsername() {
            return username;
        }

        public int getLevel() {
            return level;
        }

        public int getGameLevel() {
            return gameLevel;
        }

        public String getRank() {
            return rank;
        }

        public String getTier() {
            return tier;
        }

        public int getExperience() {
            return experience;
        }

        public int getCredits() {
            return credits;
        }

        public int getHealth() {
            return health;
        }
    }

    public static class InventoryData {
        private final ArrayList<String> potions;
        private final ArrayList<String> ingredients;

        public InventoryData(ArrayList<String> potions, ArrayList<String> ingredients) {
            this.potions = potions;
            this.ingredients = ingredients;
        }

        public ArrayList<String> getPotions() {
            return potions;
        }

        public ArrayList<String> getIngredients() {
            return ingredients;
        }
    }

    public static class QuestData {
        private final ArrayList<String> active;
        private final ArrayList<String> completed;

        public QuestData(ArrayList<String> active, ArrayList<String> completed) {
            this.active = active;
            this.completed = completed;
        }

        public ArrayList<String> getActive() {
            return active;
        }

        public ArrayList<String> getCompleted() {
            return completed;
        }
    }

    public static class StatsData {
        private final int level;
        private final int gameLevel;
        private final int experience;
        private final int credits;
        private final int health;
        private final int defeatedMonsters;
        private final int potionsCount;

        public StatsData(
            int level,
            int gameLevel,
            int experience,
            int credits,
            int health,
            int defeatedMonsters,
            int potionsCount
        ) {
            this.level = level;
            this.gameLevel = gameLevel;
            this.experience = experience;
            this.credits = credits;
            this.health = health;
            this.defeatedMonsters = defeatedMonsters;
            this.potionsCount = potionsCount;
        }

        public int getLevel() {
            return level;
        }

        public int getGameLevel() {
            return gameLevel;
        }

        public int getExperience() {
            return experience;
        }

        public int getCredits() {
            return credits;
        }

        public int getHealth() {
            return health;
        }

        public int getDefeatedMonsters() {
            return defeatedMonsters;
        }

        public int getPotionsCount() {
            return potionsCount;
        }
    }

    public static class CombatSummaryData {
        private final int defeatedMonsters;
        private final int gameLevel;
        private final int health;
        private final int credits;

        public CombatSummaryData(int defeatedMonsters, int gameLevel, int health, int credits) {
            this.defeatedMonsters = defeatedMonsters;
            this.gameLevel = gameLevel;
            this.health = health;
            this.credits = credits;
        }

        public int getDefeatedMonsters() {
            return defeatedMonsters;
        }

        public int getGameLevel() {
            return gameLevel;
        }

        public int getHealth() {
            return health;
        }

        public int getCredits() {
            return credits;
        }
    }
}

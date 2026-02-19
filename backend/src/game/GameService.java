package game;

import main.account.PlayerAccount;
import DSA.ArrayList;
import factory.RecipeFactory;
import factory.StoryFactory;
import model.Potion;
import model.Monster;
import model.Quest;

import java.util.HashMap;
import java.util.Map;

public class GameService {
    private final RecipeFactory recipeFactory;
    private final QuestManager questManager;

    public GameService() {
        this.recipeFactory = new RecipeFactory();
        this.questManager = new QuestManager();
    }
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

    public ArrayList<QuestInfo> getAvailableQuests(PlayerAccount account) {
        QuestManager manager = syncQuestManager(account);
        ArrayList<QuestInfo> available = new ArrayList<>();
        for (Quest quest : manager.getAvailableQuests()) {
            if (!account.getActiveQuests().contains(quest.getId())
                && !account.getCompletedQuests().contains(quest.getId())) {
                available.add(new QuestInfo(
                    quest.getId(),
                    quest.getName(),
                    quest.getDescription(),
                    quest.getType().getDisplayName(),
                    quest.getRewardText()
                ));
            }
        }
        return available;
    }

    public QuestActionResult acceptQuest(PlayerAccount account, String questId) {
        if (questId == null || questId.isBlank()) {
            return QuestActionResult.error("Quest id required");
        }
        QuestManager manager = syncQuestManager(account);
        Quest quest = manager.getQuestById(questId);
        if (quest == null) {
            return QuestActionResult.error("Quest not found");
        }
        if (account.getActiveQuests().contains(questId) || account.getCompletedQuests().contains(questId)) {
            return QuestActionResult.error("Quest already active or completed");
        }
        manager.acceptQuest(questId);
        syncAccountQuests(account, manager);
        return QuestActionResult.accepted(quest);
    }

    public QuestActionResult completeQuest(PlayerAccount account, String questId) {
        if (questId == null || questId.isBlank()) {
            return QuestActionResult.error("Quest id required");
        }
        QuestManager manager = syncQuestManager(account);
        syncPlayerFromAccount(account);
        manager.checkQuestProgress(account.getPlayer());
        Quest quest = manager.getQuestById(questId);
        if (quest == null) {
            return QuestActionResult.error("Quest not found");
        }
        if (!quest.isCompleted()) {
            return QuestActionResult.error("Quest not completed yet");
        }
        syncAccountQuests(account, manager);
        return QuestActionResult.completed(quest);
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

    public CombatResult fight(PlayerAccount account, String potionName) {
        if (potionName == null || potionName.isBlank()) {
            return CombatResult.error("Potion required");
        }

        Potion selected = recipeFactory.getPotionByName(potionName);
        if (selected == null) {
            return CombatResult.error("Unknown potion");
        }

        ArrayList<String> potionInventory = account.getPotions();
        if (!potionInventory.contains(potionName)) {
            return CombatResult.error("Potion not in inventory");
        }

        Monster monster = StoryFactory.generateRandomMonster(account.getGameLevel());
        int monsterHealthBefore = monster.getHealth();

        boolean healing = "Healing Elixir".equalsIgnoreCase(selected.getName());
        int damageDealt = 0;
        int healthGained = 0;
        int healthLost = 0;
        boolean victory = false;

        if (healing) {
            healthGained = selected.getIncHealth();
            account.setHealthPoints(account.getHealthPoints() + healthGained);
        } else {
            damageDealt = selected.getDamage();
            monster.damageMonster(damageDealt);
            if (monster.isAlive()) {
                healthLost = monster.attack();
                account.setHealthPoints(account.getHealthPoints() - healthLost);
            } else {
                victory = true;
                account.setGameLevel(account.getGameLevel() + 1);
                account.setCredits(account.getCredits() + monster.getCredsReward());
                account.setDefeatedMonsters(account.getPlayer().getDefeatedMonsters() + 1);
                ArrayList<String> ingredients = account.getIngredientList();
                ingredients.add(monster.getRewardIngredient());
                account.setIngredientList(ingredients);
            }
        }

        potionInventory.remove(potionName);

        return CombatResult.success(
            monster.getName(),
            monsterHealthBefore,
            monster.getHealth(),
            damageDealt,
            healthLost,
            healthGained,
            victory,
            monster.getRewardIngredient(),
            monster.getCredsReward()
        );
    }

    public CraftResult craft(PlayerAccount account, String action, ArrayList<String> ingredients) {
        if (!"brew".equalsIgnoreCase(action)) {
            return CraftResult.error("Unsupported crafting action");
        }
        if (ingredients == null || ingredients.isEmpty()) {
            return CraftResult.error("No ingredients provided");
        }

        Potion potion = recipeFactory.getPotionByIngredients(ingredients);
        if (potion == null) {
            return CraftResult.error("Invalid recipe");
        }

        ArrayList<String> inventory = account.getIngredientList();
        Map<String, Integer> counts = new HashMap<>();
        for (String ingredient : inventory) {
            counts.put(ingredient, counts.getOrDefault(ingredient, 0) + 1);
        }

        for (String ingredient : ingredients) {
            Integer count = counts.get(ingredient);
            if (count == null || count == 0) {
                return CraftResult.error("Missing ingredient: " + ingredient);
            }
            counts.put(ingredient, count - 1);
        }

        ArrayList<String> updatedInventory = new ArrayList<>(inventory);
        for (String ingredient : ingredients) {
            updatedInventory.remove(ingredient);
        }

        account.setIngredientList(updatedInventory);
        account.addPotion(potion.getName());
        account.setExperience(account.getXp() + potion.getDifficulty() * 10);

        return CraftResult.success(
            "brewed",
            potion.getName(),
            potion.getEffect(),
            potion.getDamage(),
            potion.getIncHealth()
        );
    }

    private void syncPlayerFromAccount(PlayerAccount account) {
        account.getPlayer().setXp(account.getXp());
        account.getPlayer().setLevel(account.getLevel());
        account.getPlayer().setCreads(account.getCredits());
        account.getPlayer().setHealthLevel(account.getHealthPoints());
        account.getPlayer().setGameLevel(account.getGameLevel());
        account.getPlayer().setDefeatedMonsters(account.getPlayer().getDefeatedMonsters());
        account.getPlayer().setIngredients(account.getIngredientList());
        account.getPlayer().getBrewedPotions().clear();
        for (String potion : account.getPotions()) {
            Potion resolved = recipeFactory.getPotionByName(potion);
            if (resolved != null) {
                account.getPlayer().addBrewedPotion(resolved);
            }
        }
    }

    private QuestManager syncQuestManager(PlayerAccount account) {
        QuestManager manager = account.getPlayer().getQuestManager();
        manager.resetProgress();
        for (String questId : account.getActiveQuests()) {
            manager.restoreActiveQuest(questId);
        }
        for (String questId : account.getCompletedQuests()) {
            manager.restoreCompletedQuest(questId);
        }
        return manager;
    }

    private void syncAccountQuests(PlayerAccount account, QuestManager manager) {
        account.clearQuests();
        for (String questId : manager.getActiveQuestIds()) {
            account.addActiveQuest(questId);
        }
        for (String questId : manager.getCompletedQuestIds()) {
            account.addCompletedQuest(questId);
        }
    }

    public static class CraftResult {
        private final boolean success;
        private final String status;
        private final String message;
        private final String potionName;
        private final String effect;
        private final int damage;
        private final int incHealth;

        private CraftResult(
            boolean success,
            String status,
            String message,
            String potionName,
            String effect,
            int damage,
            int incHealth
        ) {
            this.success = success;
            this.status = status;
            this.message = message;
            this.potionName = potionName;
            this.effect = effect;
            this.damage = damage;
            this.incHealth = incHealth;
        }

        public static CraftResult success(String status, String potionName, String effect, int damage, int incHealth) {
            return new CraftResult(true, status, null, potionName, effect, damage, incHealth);
        }

        public static CraftResult error(String message) {
            return new CraftResult(false, "failed", message, null, null, 0, 0);
        }

        public boolean isSuccess() {
            return success;
        }

        public String getStatus() {
            return status;
        }

        public String getMessage() {
            return message;
        }

        public String getPotionName() {
            return potionName;
        }

        public String getEffect() {
            return effect;
        }

        public int getDamage() {
            return damage;
        }

        public int getIncHealth() {
            return incHealth;
        }
    }

    public static class CombatResult {
        private final boolean success;
        private final String message;
        private final String monsterName;
        private final int monsterHealthStart;
        private final int monsterHealthEnd;
        private final int damageDealt;
        private final int healthLost;
        private final int healthGained;
        private final boolean victory;
        private final String rewardIngredient;
        private final int rewardCredits;

        private CombatResult(
            boolean success,
            String message,
            String monsterName,
            int monsterHealthStart,
            int monsterHealthEnd,
            int damageDealt,
            int healthLost,
            int healthGained,
            boolean victory,
            String rewardIngredient,
            int rewardCredits
        ) {
            this.success = success;
            this.message = message;
            this.monsterName = monsterName;
            this.monsterHealthStart = monsterHealthStart;
            this.monsterHealthEnd = monsterHealthEnd;
            this.damageDealt = damageDealt;
            this.healthLost = healthLost;
            this.healthGained = healthGained;
            this.victory = victory;
            this.rewardIngredient = rewardIngredient;
            this.rewardCredits = rewardCredits;
        }

        public static CombatResult success(
            String monsterName,
            int monsterHealthStart,
            int monsterHealthEnd,
            int damageDealt,
            int healthLost,
            int healthGained,
            boolean victory,
            String rewardIngredient,
            int rewardCredits
        ) {
            return new CombatResult(
                true,
                null,
                monsterName,
                monsterHealthStart,
                monsterHealthEnd,
                damageDealt,
                healthLost,
                healthGained,
                victory,
                rewardIngredient,
                rewardCredits
            );
        }

        public static CombatResult error(String message) {
            return new CombatResult(false, message, null, 0, 0, 0, 0, 0, false, null, 0);
        }

        public boolean isSuccess() {
            return success;
        }

        public String getMessage() {
            return message;
        }

        public String getMonsterName() {
            return monsterName;
        }

        public int getMonsterHealthStart() {
            return monsterHealthStart;
        }

        public int getMonsterHealthEnd() {
            return monsterHealthEnd;
        }

        public int getDamageDealt() {
            return damageDealt;
        }

        public int getHealthLost() {
            return healthLost;
        }

        public int getHealthGained() {
            return healthGained;
        }

        public boolean isVictory() {
            return victory;
        }

        public String getRewardIngredient() {
            return rewardIngredient;
        }

        public int getRewardCredits() {
            return rewardCredits;
        }
    }

    public static class QuestInfo {
        private final String id;
        private final String name;
        private final String description;
        private final String type;
        private final String reward;

        public QuestInfo(String id, String name, String description, String type, String reward) {
            this.id = id;
            this.name = name;
            this.description = description;
            this.type = type;
            this.reward = reward;
        }

        public String getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public String getDescription() {
            return description;
        }

        public String getType() {
            return type;
        }

        public String getReward() {
            return reward;
        }
    }

    public static class QuestActionResult {
        private final boolean success;
        private final String message;
        private final QuestInfo quest;

        private QuestActionResult(boolean success, String message, QuestInfo quest) {
            this.success = success;
            this.message = message;
            this.quest = quest;
        }

        public static QuestActionResult accepted(Quest quest) {
            return new QuestActionResult(true, "accepted", new QuestInfo(
                quest.getId(),
                quest.getName(),
                quest.getDescription(),
                quest.getType().getDisplayName(),
                quest.getRewardText()
            ));
        }

        public static QuestActionResult completed(Quest quest) {
            return new QuestActionResult(true, "completed", new QuestInfo(
                quest.getId(),
                quest.getName(),
                quest.getDescription(),
                quest.getType().getDisplayName(),
                quest.getRewardText()
            ));
        }

        public static QuestActionResult error(String message) {
            return new QuestActionResult(false, message, null);
        }

        public boolean isSuccess() {
            return success;
        }

        public String getMessage() {
            return message;
        }

        public QuestInfo getQuest() {
            return quest;
        }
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

package springboot.api;

import DSA.ArrayList;
import game.GameService;
import main.account.PlayerAccount;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import springboot.service.LegacyGameFacade;
import springboot.service.SessionManager;

import java.io.IOException;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PotionMasterApiController {
    private final LegacyGameFacade facade;
    private final SessionManager sessionManager;

    public PotionMasterApiController(LegacyGameFacade facade, SessionManager sessionManager) {
        this.facade = facade;
        this.sessionManager = sessionManager;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok", "service", "PotionMaster");
    }

    @PostMapping("/register")
    public Map<String, String> register(@RequestBody Map<String, Object> payload) {
        String username = asText(payload.get("username"));
        String password = asText(payload.get("password"));
        if (username == null || password == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Missing username or password");
        }

        boolean created = facade.getAccountManager().registerAccount(username, password);
        if (!created) {
            throw new ApiException(HttpStatus.CONFLICT, "Account already exists");
        }
        return Map.of("status", "registered");
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, Object> payload) {
        String username = asText(payload.get("username"));
        String password = asText(payload.get("password"));
        if (username == null || password == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Missing username or password");
        }

        PlayerAccount account = facade.getAccountManager().login(username, password);
        if (account == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        SessionManager.Session session = sessionManager.createSession(username);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("token", session.token());
        response.put("username", username);
        response.put("expiresAt", session.expiresAt());
        return response;
    }

    @PostMapping("/logout")
    public Map<String, String> logout(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        String token = extractToken(authHeader);
        SessionManager.Session session = sessionManager.getAuthorizedSession(token);
        if (session == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }

        sessionManager.removeSession(token);
        facade.getAccountManager().logout(session.username());
        return Map.of("status", "logged_out");
    }

    @PostMapping("/refresh")
    public Map<String, Object> refresh(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        String token = extractToken(authHeader);
        SessionManager.Session session = sessionManager.getAuthorizedSession(token);
        if (session == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }

        sessionManager.removeSession(token);
        SessionManager.Session refreshed = sessionManager.createSession(session.username());
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("token", refreshed.token());
        response.put("expiresAt", refreshed.expiresAt());
        return response;
    }

    @GetMapping("/profile")
    public Map<String, Object> profile(@RequestHeader(value = "Authorization", required = false) String authHeader) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);
        GameService.ProfileData profile = facade.getGameService().getProfile(account);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("username", profile.getUsername());
        response.put("level", profile.getLevel());
        response.put("gameLevel", profile.getGameLevel());
        response.put("rank", profile.getRank());
        response.put("tier", profile.getTier());
        response.put("experience", profile.getExperience());
        response.put("credits", profile.getCredits());
        response.put("health", profile.getHealth());
        return response;
    }

    @GetMapping("/potions")
    public Map<String, Object> potions(@RequestHeader(value = "Authorization", required = false) String authHeader) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);
        return Map.of("potions", toJavaList(account.getPotions()));
    }

    @GetMapping("/quests")
    public Map<String, Object> quests(@RequestHeader(value = "Authorization", required = false) String authHeader) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("active", toJavaList(account.getActiveQuests()));
        response.put("completed", toJavaList(account.getCompletedQuests()));
        return response;
    }

    @GetMapping("/quests/available")
    public Map<String, Object> availableQuests(@RequestHeader(value = "Authorization", required = false) String authHeader) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);
        ArrayList<GameService.QuestInfo> quests = facade.getGameService().getAvailableQuests(account);

        List<Map<String, Object>> items = new java.util.ArrayList<>();
        for (int i = 0; i < quests.size(); i++) {
            GameService.QuestInfo quest = quests.get(i);
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", quest.getId());
            item.put("name", quest.getName());
            item.put("description", quest.getDescription());
            item.put("type", quest.getType());
            item.put("reward", quest.getReward());
            items.add(item);
        }
        return Map.of("available", items);
    }

    @PostMapping("/quests/accept")
    public Map<String, Object> acceptQuest(
        @RequestHeader(value = "Authorization", required = false) String authHeader,
        @RequestBody Map<String, Object> payload
    ) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);
        String questId = asText(payload.get("questId"));
        GameService.QuestActionResult result = facade.getGameService().acceptQuest(account, questId);
        if (!result.isSuccess()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, result.getMessage());
        }

        facade.saveAccount(account);

        GameService.QuestInfo quest = result.getQuest();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", "accepted");
        response.put("id", quest.getId());
        response.put("name", quest.getName());
        response.put("reward", quest.getReward());
        return response;
    }

    @PostMapping("/quests/complete")
    public Map<String, Object> completeQuest(
        @RequestHeader(value = "Authorization", required = false) String authHeader,
        @RequestBody Map<String, Object> payload
    ) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);
        String questId = asText(payload.get("questId"));
        GameService.QuestActionResult result = facade.getGameService().completeQuest(account, questId);
        if (!result.isSuccess()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, result.getMessage());
        }

        facade.saveAccount(account);

        GameService.QuestInfo quest = result.getQuest();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", "completed");
        response.put("id", quest.getId());
        response.put("name", quest.getName());
        response.put("reward", quest.getReward());
        return response;
    }

    @GetMapping("/inventory")
    public Map<String, Object> inventory(@RequestHeader(value = "Authorization", required = false) String authHeader) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);
        GameService.InventoryData inventory = facade.getGameService().getInventory(account);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("potions", toJavaList(inventory.getPotions()));
        response.put("ingredients", toJavaList(inventory.getIngredients()));
        return response;
    }

    @GetMapping("/ingredients")
    public Map<String, Object> ingredients(@RequestHeader(value = "Authorization", required = false) String authHeader) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);
        GameService.InventoryData inventory = facade.getGameService().getInventory(account);
        return Map.of("ingredients", toJavaList(inventory.getIngredients()));
    }

    @GetMapping("/stats")
    public Map<String, Object> stats(@RequestHeader(value = "Authorization", required = false) String authHeader) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);
        GameService.StatsData stats = facade.getGameService().getStats(account);
        return statsResponse(stats);
    }

    @PostMapping("/stats/sync")
    public Map<String, Object> syncStats(
        @RequestHeader(value = "Authorization", required = false) String authHeader,
        @RequestBody Map<String, Object> payload
    ) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);

        Integer credits = asInteger(payload.get("credits"));
        Integer health = asInteger(payload.get("health"));
        Integer defeatedMonsters = asInteger(payload.get("defeatedMonsters"));

        if (credits != null) {
            account.setCredits(credits);
        }
        if (health != null) {
            account.setHealthPoints(health);
        }
        if (defeatedMonsters != null) {
            account.setDefeatedMonsters(defeatedMonsters);
        }

        facade.saveAccount(account);
        GameService.StatsData stats = facade.getGameService().getStats(account);
        return statsResponse(stats);
    }

    @GetMapping("/combat/summary")
    public Map<String, Object> combatSummary(@RequestHeader(value = "Authorization", required = false) String authHeader) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);
        GameService.CombatSummaryData summary = facade.getGameService().getCombatSummary(account);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("defeatedMonsters", summary.getDefeatedMonsters());
        response.put("gameLevel", summary.getGameLevel());
        response.put("health", summary.getHealth());
        response.put("credits", summary.getCredits());
        return response;
    }

    @PostMapping("/combat/attack")
    public Map<String, Object> combatAttack(
        @RequestHeader(value = "Authorization", required = false) String authHeader,
        @RequestBody Map<String, Object> payload
    ) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);
        String potionName = asText(payload.get("potionName"));

        GameService.CombatResult result = facade.getGameService().fight(account, potionName);
        if (!result.isSuccess()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, result.getMessage());
        }

        facade.saveAccount(account);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("monsterName", result.getMonsterName());
        response.put("monsterHealthStart", result.getMonsterHealthStart());
        response.put("monsterHealthEnd", result.getMonsterHealthEnd());
        response.put("damageDealt", result.getDamageDealt());
        response.put("healthLost", result.getHealthLost());
        response.put("healthGained", result.getHealthGained());
        response.put("victory", result.isVictory());
        response.put("rewardIngredient", result.getRewardIngredient());
        response.put("rewardCredits", result.getRewardCredits());
        return response;
    }

    @PostMapping("/craft")
    public Map<String, Object> craft(
        @RequestHeader(value = "Authorization", required = false) String authHeader,
        @RequestBody Map<String, Object> payload
    ) throws IOException {
        PlayerAccount account = getAuthorizedAccount(authHeader);
        String action = asText(payload.getOrDefault("action", "brew"));

        java.util.ArrayList<Map.Entry<String, Object>> ingredientEntries = new java.util.ArrayList<>();
        for (Map.Entry<String, Object> entry : payload.entrySet()) {
            if (entry.getKey() != null && entry.getKey().startsWith("ingredient")) {
                ingredientEntries.add(entry);
            }
        }
        ingredientEntries.sort(Comparator.comparing(Map.Entry::getKey));

        ArrayList<String> ingredients = new ArrayList<>();
        for (Map.Entry<String, Object> entry : ingredientEntries) {
            String value = asText(entry.getValue());
            if (value != null && !value.isBlank()) {
                ingredients.add(value);
            }
        }

        GameService.CraftResult result = facade.getGameService().craft(account, action, ingredients);
        if (!result.isSuccess()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, result.getMessage());
        }

        facade.saveAccount(account);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", result.getStatus());
        response.put("potionName", result.getPotionName());
        response.put("effect", result.getEffect());
        response.put("damage", result.getDamage());
        response.put("incHealth", result.getIncHealth());
        return response;
    }

    private PlayerAccount getAuthorizedAccount(String authHeader) throws IOException {
        String token = extractToken(authHeader);
        SessionManager.Session session = sessionManager.getAuthorizedSession(token);
        if (session == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        return facade.loadAccount(session.username());
    }

    private String extractToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        return authHeader.substring("Bearer ".length()).trim();
    }

    private String asText(Object value) {
        if (value == null) {
            return null;
        }
        String text = String.valueOf(value).trim();
        return text.isEmpty() ? null : text;
    }

    private Integer asInteger(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Number number) {
            return number.intValue();
        }
        try {
            return Integer.parseInt(String.valueOf(value).trim());
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private List<String> toJavaList(DSA.ArrayList<String> values) {
        List<String> copy = new java.util.ArrayList<>();
        for (int i = 0; i < values.size(); i++) {
            copy.add(values.get(i));
        }
        return copy;
    }

    private Map<String, Object> statsResponse(GameService.StatsData stats) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("level", stats.getLevel());
        response.put("gameLevel", stats.getGameLevel());
        response.put("experience", stats.getExperience());
        response.put("credits", stats.getCredits());
        response.put("health", stats.getHealth());
        response.put("defeatedMonsters", stats.getDefeatedMonsters());
        response.put("potionsCount", stats.getPotionsCount());
        return response;
    }
}

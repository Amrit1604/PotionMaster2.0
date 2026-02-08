package main;

import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;
import main.account.AccountManager;
import main.account.PlayerAccount;
import game.GameService;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

public class PotionMasterServer {
    private static final int PORT = 5050;
    private static final String API_PREFIX = "/api";
    private static final long TOKEN_TTL_MS = 2L * 60L * 60L * 1000L;

    private final AccountManager accountManager;
    private final GameService gameService;
    private final Map<String, Session> sessions;

    public PotionMasterServer() {
        this.accountManager = new AccountManager();
        this.gameService = new GameService();
        this.sessions = new HashMap<>();
    }

    public static void main(String[] args) throws IOException {
        PotionMasterServer server = new PotionMasterServer();
        server.start();
    }

    public void start() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        server.createContext(API_PREFIX + "/health", new HealthHandler());
        server.createContext(API_PREFIX + "/login", new LoginHandler());
        server.createContext(API_PREFIX + "/register", new RegisterHandler());
        server.createContext(API_PREFIX + "/logout", new LogoutHandler());
        server.createContext(API_PREFIX + "/refresh", new RefreshHandler());
        server.createContext(API_PREFIX + "/profile", new ProfileHandler());
        server.createContext(API_PREFIX + "/potions", new PotionsHandler());
        server.createContext(API_PREFIX + "/quests", new QuestsHandler());
        server.createContext(API_PREFIX + "/inventory", new InventoryHandler());
        server.createContext(API_PREFIX + "/ingredients", new IngredientsHandler());
        server.createContext(API_PREFIX + "/stats", new StatsHandler());
        server.createContext(API_PREFIX + "/combat/summary", new CombatSummaryHandler());
        server.createContext(API_PREFIX + "/craft", new CraftHandler());
        server.setExecutor(null);
        server.start();
        System.out.println("PotionMaster API running on http://localhost:" + PORT);
    }

    private class HealthHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }
            respondJson(exchange, 200, "{\"status\":\"ok\",\"service\":\"PotionMaster\"}");
        }
    }

    private class LoginHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            String body = readBody(exchange.getRequestBody());
            Map<String, String> payload = parseJsonObject(body);
            String username = payload.get("username");
            String password = payload.get("password");

            if (username == null || password == null) {
                respondJson(exchange, 400, "{\"error\":\"Missing username or password\"}");
                return;
            }

            PlayerAccount account = accountManager.login(username, password);
            if (account == null) {
                respondJson(exchange, 401, "{\"error\":\"Invalid credentials\"}");
                return;
            }

            Session session = createSession(username);
            respondJson(
                exchange,
                200,
                "{\"token\":\"" + session.token + "\"," +
                    "\"username\":\"" + escape(username) + "\"," +
                    "\"expiresAt\":" + session.expiresAt + "}"
            );
        }
    }

    private class RegisterHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            String body = readBody(exchange.getRequestBody());
            Map<String, String> payload = parseJsonObject(body);
            String username = payload.get("username");
            String password = payload.get("password");

            if (username == null || password == null) {
                respondJson(exchange, 400, "{\"error\":\"Missing username or password\"}");
                return;
            }

            boolean created = accountManager.registerAccount(username, password);
            if (!created) {
                respondJson(exchange, 409, "{\"error\":\"Account already exists\"}");
                return;
            }

            respondJson(exchange, 201, "{\"status\":\"registered\"}");
        }
    }

    private class LogoutHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            Session session = getAuthorizedSession(exchange);
            if (session == null) {
                respondJson(exchange, 401, "{\"error\":\"Unauthorized\"}");
                return;
            }

            sessions.remove(session.token);
            respondJson(exchange, 200, "{\"status\":\"logged_out\"}");
        }
    }

    private class RefreshHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            Session session = getAuthorizedSession(exchange);
            if (session == null) {
                respondJson(exchange, 401, "{\"error\":\"Unauthorized\"}");
                return;
            }

            sessions.remove(session.token);
            Session refreshed = createSession(session.username);
            respondJson(
                exchange,
                200,
                "{\"token\":\"" + refreshed.token + "\"," +
                    "\"expiresAt\":" + refreshed.expiresAt + "}"
            );
        }
    }

    private class ProfileHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            PlayerAccount account = getAuthorizedAccount(exchange);
            if (account == null) {
                respondJson(exchange, 401, "{\"error\":\"Unauthorized\"}");
                return;
            }

            GameService.ProfileData profile = gameService.getProfile(account);
            String json = "{" +
                "\"username\":\"" + escape(profile.getUsername()) + "\"," +
                "\"level\":" + profile.getLevel() + "," +
                "\"gameLevel\":" + profile.getGameLevel() + "," +
                "\"rank\":\"" + escape(profile.getRank()) + "\"," +
                "\"tier\":\"" + escape(profile.getTier()) + "\"," +
                "\"experience\":" + profile.getExperience() + "," +
                "\"credits\":" + profile.getCredits() + "," +
                "\"health\":" + profile.getHealth() +
                "}";
            respondJson(exchange, 200, json);
        }
    }

    private class PotionsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            PlayerAccount account = getAuthorizedAccount(exchange);
            if (account == null) {
                respondJson(exchange, 401, "{\"error\":\"Unauthorized\"}");
                return;
            }

            StringBuilder builder = new StringBuilder();
            builder.append("{\"potions\":[");
            for (int i = 0; i < account.getPotions().size(); i++) {
                String potion = account.getPotions().get(i);
                builder.append("\"").append(escape(potion)).append("\"");
                if (i < account.getPotions().size() - 1) {
                    builder.append(",");
                }
            }
            builder.append("]}");
            respondJson(exchange, 200, builder.toString());
        }
    }

    private class QuestsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            PlayerAccount account = getAuthorizedAccount(exchange);
            if (account == null) {
                respondJson(exchange, 401, "{\"error\":\"Unauthorized\"}");
                return;
            }

            StringBuilder builder = new StringBuilder();
            builder.append("{");
            builder.append("\"active\":[");
            for (int i = 0; i < account.getActiveQuests().size(); i++) {
                builder.append("\"").append(escape(account.getActiveQuests().get(i))).append("\"");
                if (i < account.getActiveQuests().size() - 1) {
                    builder.append(",");
                }
            }
            builder.append("],\"completed\":[");
            for (int i = 0; i < account.getCompletedQuests().size(); i++) {
                builder.append("\"").append(escape(account.getCompletedQuests().get(i))).append("\"");
                if (i < account.getCompletedQuests().size() - 1) {
                    builder.append(",");
                }
            }
            builder.append("]}");
            respondJson(exchange, 200, builder.toString());
        }
    }

    private class InventoryHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            PlayerAccount account = getAuthorizedAccount(exchange);
            if (account == null) {
                respondJson(exchange, 401, "{\"error\":\"Unauthorized\"}");
                return;
            }

            GameService.InventoryData inventory = gameService.getInventory(account);
            StringBuilder builder = new StringBuilder();
            builder.append("{\"potions\":[");
            for (int i = 0; i < inventory.getPotions().size(); i++) {
                String potion = inventory.getPotions().get(i);
                builder.append("\"").append(escape(potion)).append("\"");
                if (i < inventory.getPotions().size() - 1) {
                    builder.append(",");
                }
            }
            builder.append("],\"ingredients\":[");
            for (int i = 0; i < inventory.getIngredients().size(); i++) {
                String ingredient = inventory.getIngredients().get(i);
                builder.append("\"").append(escape(ingredient)).append("\"");
                if (i < inventory.getIngredients().size() - 1) {
                    builder.append(",");
                }
            }
            builder.append("]}");
            respondJson(exchange, 200, builder.toString());
        }
    }

    private class IngredientsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            PlayerAccount account = getAuthorizedAccount(exchange);
            if (account == null) {
                respondJson(exchange, 401, "{\"error\":\"Unauthorized\"}");
                return;
            }

            GameService.InventoryData inventory = gameService.getInventory(account);
            StringBuilder builder = new StringBuilder();
            builder.append("{\"ingredients\":[");
            for (int i = 0; i < inventory.getIngredients().size(); i++) {
                String ingredient = inventory.getIngredients().get(i);
                builder.append("\"").append(escape(ingredient)).append("\"");
                if (i < inventory.getIngredients().size() - 1) {
                    builder.append(",");
                }
            }
            builder.append("]}");
            respondJson(exchange, 200, builder.toString());
        }
    }

    private class StatsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            PlayerAccount account = getAuthorizedAccount(exchange);
            if (account == null) {
                respondJson(exchange, 401, "{\"error\":\"Unauthorized\"}");
                return;
            }

            GameService.StatsData stats = gameService.getStats(account);
            String json = "{" +
                "\"level\":" + stats.getLevel() + "," +
                "\"gameLevel\":" + stats.getGameLevel() + "," +
                "\"experience\":" + stats.getExperience() + "," +
                "\"credits\":" + stats.getCredits() + "," +
                "\"health\":" + stats.getHealth() + "," +
                "\"defeatedMonsters\":" + stats.getDefeatedMonsters() + "," +
                "\"potionsCount\":" + stats.getPotionsCount() +
                "}";
            respondJson(exchange, 200, json);
        }
    }

    private class CombatSummaryHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            PlayerAccount account = getAuthorizedAccount(exchange);
            if (account == null) {
                respondJson(exchange, 401, "{\"error\":\"Unauthorized\"}");
                return;
            }

            GameService.CombatSummaryData summary = gameService.getCombatSummary(account);
            String json = "{" +
                "\"defeatedMonsters\":" + summary.getDefeatedMonsters() + "," +
                "\"gameLevel\":" + summary.getGameLevel() + "," +
                "\"health\":" + summary.getHealth() + "," +
                "\"credits\":" + summary.getCredits() +
                "}";
            respondJson(exchange, 200, json);
        }
    }

    private class CraftHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleCors(exchange)) {
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                respondJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            PlayerAccount account = getAuthorizedAccount(exchange);
            if (account == null) {
                respondJson(exchange, 401, "{\"error\":\"Unauthorized\"}");
                return;
            }

            String message = gameService.craft(account, "brew");
            respondJson(exchange, 501, "{\"error\":\"" + escape(message) + "\"}");
        }
    }

    private PlayerAccount getAuthorizedAccount(HttpExchange exchange) {
        Session session = getAuthorizedSession(exchange);
        if (session == null) {
            return null;
        }
        try {
            return accountManager.loadAccount(session.username);
        } catch (IOException e) {
            return null;
        }
    }

    private Session getAuthorizedSession(HttpExchange exchange) {
        String auth = exchange.getRequestHeaders().getFirst("Authorization");
        if (auth == null || !auth.startsWith("Bearer ")) {
            return null;
        }
        String token = auth.substring("Bearer ".length()).trim();
        Session session = sessions.get(token);
        if (session == null) {
            return null;
        }
        if (session.expiresAt <= System.currentTimeMillis()) {
            sessions.remove(token);
            return null;
        }
        return session;
    }

    private Session createSession(String username) {
        Session session = new Session(UUID.randomUUID().toString(), username, System.currentTimeMillis() + TOKEN_TTL_MS);
        sessions.put(session.token, session);
        return session;
    }

    private boolean handleCors(HttpExchange exchange) throws IOException {
        Headers headers = exchange.getResponseHeaders();
        headers.add("Access-Control-Allow-Origin", "*");
        headers.add("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        headers.add("Access-Control-Allow-Headers", "Content-Type, Authorization");

        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return true;
        }
        return false;
    }

    private String readBody(InputStream inputStream) throws IOException {
        byte[] bytes = inputStream.readAllBytes();
        return new String(bytes, StandardCharsets.UTF_8);
    }

    private void respondJson(HttpExchange exchange, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream outputStream = exchange.getResponseBody()) {
            outputStream.write(bytes);
        }
    }

    private Map<String, String> parseJsonObject(String body) {
        Map<String, String> result = new HashMap<>();
        if (body == null) {
            return result;
        }
        String trimmed = body.trim();
        if (!trimmed.startsWith("{") || !trimmed.endsWith("}")) {
            return result;
        }
        String content = trimmed.substring(1, trimmed.length() - 1).trim();
        if (content.isEmpty()) {
            return result;
        }
        String[] pairs = content.split(",");
        for (String pair : pairs) {
            String[] parts = pair.split(":", 2);
            if (parts.length != 2) {
                continue;
            }
            String key = stripQuotes(parts[0].trim());
            String value = stripQuotes(parts[1].trim());
            result.put(key, value);
        }
        return result;
    }

    private String stripQuotes(String value) {
        String trimmed = value.trim();
        if (trimmed.startsWith("\"") && trimmed.endsWith("\"")) {
            return trimmed.substring(1, trimmed.length() - 1);
        }
        return trimmed;
    }

    private String escape(String value) {
        if (value == null) {
            return "";
        }
        return value.replace("\\", "\\\\").replace("\"", "\\\"");
    }

    private static class Session {
        private final String token;
        private final String username;
        private final long expiresAt;

        private Session(String token, String username, long expiresAt) {
            this.token = token;
            this.username = username;
            this.expiresAt = expiresAt;
        }
    }
}

package springboot.service;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class SessionManager {
    private static final long TOKEN_TTL_MS = 2L * 60L * 60L * 1000L;

    private final Map<String, Session> sessions = new ConcurrentHashMap<>();

    public Session createSession(String username) {
        Session session = new Session(UUID.randomUUID().toString(), username, System.currentTimeMillis() + TOKEN_TTL_MS);
        sessions.put(session.token(), session);
        return session;
    }

    public Session getAuthorizedSession(String token) {
        if (token == null || token.isBlank()) {
            return null;
        }
        Session session = sessions.get(token);
        if (session == null) {
            return null;
        }
        if (session.expiresAt() <= System.currentTimeMillis()) {
            sessions.remove(token);
            return null;
        }
        return session;
    }

    public void removeSession(String token) {
        if (token != null) {
            sessions.remove(token);
        }
    }

    public record Session(String token, String username, long expiresAt) {
    }
}

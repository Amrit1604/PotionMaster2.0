package springboot.service;

import game.GameService;
import main.account.AccountManager;
import main.account.PlayerAccount;
import org.springframework.stereotype.Service;

import java.io.IOException;

@Service
public class LegacyGameFacade {
    private final AccountManager accountManager = new AccountManager();
    private final GameService gameService = new GameService();

    public AccountManager getAccountManager() {
        return accountManager;
    }

    public GameService getGameService() {
        return gameService;
    }

    public PlayerAccount loadAccount(String username) throws IOException {
        return accountManager.loadAccount(username);
    }

    public void saveAccount(PlayerAccount account) throws IOException {
        accountManager.saveAccount(account);
    }
}

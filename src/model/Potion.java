package model;

import java.util.List;
import java.util.ArrayList;

/**
 * Represents a potion that can be brewed and used in the game.
 */
public class Potion {
    private String name;
    private List<String> requiredIngredients;
    private int difficulty;
    private int damage;
    private String effect; // Field to store potion effect description
    
    /**
     * Creates a simple potion with just name and damage
     * 
     * @param name The name of the potion
     * @param damage The damage/healing amount when used
     */
    public Potion(String name, int damage) {
        this.name = name;
        this.damage = damage;
        this.effect = "Basic effect";  // Default effect
        this.difficulty = 1;  // Default difficulty
        this.requiredIngredients = new ArrayList<>();  // Empty list
    }
    
    /**
     * Creates a potion with name, effect, and damage
     * 
     * @param name The name of the potion
     * @param effect The description of the potion's effect
     * @param damage The damage/healing amount when used
     */
    public Potion(String name, String effect, int damage) {
        this.name = name;
        this.effect = effect;  // Using effect instead of description
        this.damage = damage;
        this.difficulty = 1;  // Default difficulty
        this.requiredIngredients = new ArrayList<>();  // Empty list
    }
    
    /**
     * Creates a new potion with a specified effect
     * 
     * @param name The name of the potion
     * @param requiredIngredients List of ingredients needed to brew this potion
     * @param difficulty The brewing difficulty rating (1-10)
     * @param damage The damage/healing amount when used
     * @param effect The description of the potion's effect
     */
    public Potion(String name, List<String> requiredIngredients, int difficulty, int damage, String effect) {
        this.name = name;
        this.requiredIngredients = requiredIngredients;
        this.difficulty = difficulty;
        this.damage = damage;
        this.effect = effect;
    }

    public String getName() {
        return name;
    }

    public List<String> getRequiredIngredients() {
        return requiredIngredients;
    }

    public int getDifficulty() {
        return difficulty;
    }

    public boolean matchesRecipe(List<String> ingredientsUsed) {
        // Null check to prevent NullPointerException
        if (requiredIngredients == null) {
            return false;
        }
        return requiredIngredients.equals(ingredientsUsed);
    }

    public int getDamage() {
        return damage;
    }
    
    /**
     * Gets the effect description of this potion
     * 
     * @return The potion's effect description
     */
    public String getEffect() {
        return effect;
    }
    
    /**
     * Sets the effect description for this potion
     * 
     * @param effect The new effect description
     */
    public void setEffect(String effect) {
        this.effect = effect;
    }

    @Override
    public String toString() {
        String difficultyText = difficulty > 0 ? "Difficulty: " + difficulty + ", " : "";
        String effectText = effect != null ? "Effect: " + effect : "";
        return name + " (" + difficultyText + effectText + ") - DMG: " + damage;
    }
}
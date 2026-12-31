@smoke
Feature: Command palette
  The command palette focuses its search field, locks page scroll while open,
  closes on Escape, the backdrop and a mousedown outside it, and restores no
  focus when it closes.

  Scenario: The command palette opens on its search field, locks page scroll, and lets Tab leave
    Given I open the command palette demo
    When I open the command palette
    Then focus is on the palette search field
    And page scrolling is locked
    And the palette emitted "vk-open"
    When I press the "Tab" key
    Then the Tab key was left to the page
    And focus left the command palette

  Scenario: Escape closes the palette without reaching the page or restoring focus
    Given I open the command palette demo
    When I open the command palette
    When I type "o" in the palette search
    When I press the "Escape" key
    Then the command palette is closed
    And the Escape key was kept from the page
    And focus is not on the command palette opener
    And page scrolling is unlocked
    And the palette emitted "vk-open, vk-search, vk-close"
    And the palette shows recents again

  Scenario: Typing filters the palette and the arrow keys wrap the highlight
    Given I open the command palette demo
    When I open the command palette
    And I type "o" in the palette search
    Then the palette results are "Go home, Open settings" with "Go home" active
    When I press the "ArrowUp" key
    Then the active palette item is "Open settings"
    When I press the "ArrowDown" key
    Then the active palette item is "Go home"
    When I press the "Enter" key
    Then the palette selected "home" and closed with events "vk-open, vk-search, vk-select, vk-close"

  Scenario: The palette reports a debounced search and selects a clicked item
    Given I open the command palette demo
    When I open the command palette
    And I type "he" in the palette search
    Then the palette emitted a debounced search for "he"
    And the palette results are "Help"
    When I click the palette item "Help"
    Then the palette selected "help" and closed with events "vk-open, vk-search, vk-select, vk-close"
    And page scrolling is unlocked

  Scenario: The palette stays open on an inside mousedown and closes on its backdrop
    Given I open the command palette demo
    When I open the command palette
    And I press the mouse inside the palette panel
    Then the command palette is still open
    When I click the palette backdrop
    Then the command palette is closed
    And the palette emitted "vk-open, vk-close"
    And page scrolling is unlocked

  Scenario: A mousedown outside the palette closes it
    Given I open the command palette demo
    When I open the command palette
    When I press the mouse outside the palette
    Then the command palette is closed
    And the palette emitted "vk-open, vk-close"
    And page scrolling is unlocked

  Scenario: A palette connected with open set opens on its search field
    Given I open the command palette demo
    When a palette connects with open set
    Then the new palette search field is focused
    And the new palette emitted "vk-open"
    And page scrolling is locked

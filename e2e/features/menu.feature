@smoke
Feature: Menu
  vk-menu styles the items the page puts in it, whether each item has the
  items slot itself or one wrapper holds them all. A page's own styles win.

  Scenario Outline: Menu items look like menu items
    Given I open the menu demo
    Then the first item of the <menu> menu has padding and a pointer cursor
    And the Delete item of the <menu> menu has the danger colour
    And the <menu> menu has a line between its items

    Examples:
      | menu    |
      | wrapped |
      | direct  |

  Scenario: A page can restyle an item
    Given I open the menu demo
    Then the page's own colour is on the item it styles

  Scenario: A click opens the menu, picks an item and closes it
    Given I open the menu demo
    When I click the trigger of the wrapped menu
    Then the wrapped menu is closed
    When I click the trigger of the wrapped menu
    Then the wrapped menu is open
    When I click the Delete item of the wrapped menu
    Then the wrapped menu is closed

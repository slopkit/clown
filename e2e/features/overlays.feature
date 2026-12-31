@smoke
Feature: Overlays
  Modal and confirmation dialogs share one focus trap and page scroll lock:
  the open dialog keeps Tab inside it, locks the page from scrolling, closes on
  Escape and gives scrolling back.

  Scenario: A modal dialog traps Tab inside it and wraps at both ends
    Given I open the overlays demo
    When I open the modal
    Then focus is on the modal close button
    When I press the "Shift+Tab" key
    Then focus is on the modal Save button
    When I press the "Tab" key
    Then focus is on the modal close button
    When I press the "Escape" key
    Then the modal is closed

  Scenario: A modal dialog locks page scroll while open and releases it on close
    Given I open the overlays demo
    When I open the modal
    Then page scrolling is locked
    When I press the "Escape" key
    Then the modal is closed
    And page scrolling is unlocked

  Scenario: A drawer traps Tab inside it, locks page scroll and closes on Escape
    Given I open the drawer demo
    When I open the drawer
    Then focus is on the drawer close button
    And page scrolling is locked
    When I press the "Shift+Tab" key
    Then focus is on the drawer Apply button
    When I press the "Tab" key
    Then focus is on the drawer close button
    When I press the "Escape" key
    Then the drawer is closed
    And page scrolling is unlocked

  Scenario: A confirmation dialog traps focus among its own buttons
    Given I open the overlays demo
    When I open the confirmation dialog
    Then page scrolling is locked
    And focus is on the confirmation dialog Delete button
    When I press the "Tab" key
    Then focus is on the confirmation dialog Keep button
    When I press the "Escape" key
    Then the confirmation dialog is closed
    And page scrolling is unlocked

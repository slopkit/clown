Feature: Drawer sidebar
  A sidebar opens over the page with a focus trap and page scroll lock, closes
  on Escape, its backdrop or its close button without a closing animation, and
  leaves the page unlocked in push mode.

  Scenario: An overlay sidebar traps Tab, locks page scroll, and closes on Escape
    Given I open the sidebar demo
    When I open the overlay sidebar
    Then focus is on the sidebar close button
    And page scrolling is locked
    When I press the "Shift+Tab" key
    Then focus is on the sidebar settings link
    When I press the "Tab" key
    Then focus is on the sidebar close button
    When I press the "Escape" key
    Then the Escape key was kept from the page
    And the overlay sidebar is closed
    And page scrolling is unlocked
    And focus is on the sidebar opener
    And the overlay sidebar emitted "vk-open, vk-close"

  Scenario: An overlay sidebar closes from its backdrop and its close button
    Given I open the sidebar demo
    When I open the overlay sidebar
    And I click the sidebar backdrop
    Then the overlay sidebar is closed
    And page scrolling is unlocked
    When I open the overlay sidebar
    And I click the overlay sidebar close button
    Then the overlay sidebar is closed
    And page scrolling is unlocked
    And the overlay sidebar emitted "vk-open, vk-close, vk-open, vk-close"

  Scenario: A push sidebar leaves page scroll unlocked and Escape still closes it
    Given I open the sidebar demo
    When I open the push sidebar
    Then page scrolling is unlocked
    And focus is on the push sidebar opener
    When I press the "Escape" key
    Then the Escape key was kept from the page
    And the push sidebar is closed
    And page scrolling is unlocked
    And the push sidebar emitted "vk-open, vk-close"

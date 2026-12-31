Feature: Dock
  A dock floats over the page with a focus trap and page scroll lock, closes on
  Escape, its backdrop or its close button without a closing animation, refuses
  Escape and backdrop clicks when not dismissible, and follows pin and mode
  changes while open.

  Scenario: An overlay dock locks page scroll and closes on Escape
    Given I open the dock demo
    When I open the overlay dock
    Then focus is on the dock action button
    And page scrolling is locked
    When I press the "Escape" key
    Then the Escape key was kept from the page
    And the overlay dock is closed
    And page scrolling is unlocked
    And focus is on the dock opener
    And the overlay dock emitted "vk-open, vk-close"

  Scenario: A non-dismissible dock stays open on Escape and backdrop clicks
    Given I open the dock demo
    When I open the non-dismissible dock
    Then page scrolling is locked
    When I press the "Escape" key
    Then the Escape key reached the page
    And the non-dismissible dock is open
    And page scrolling is locked
    When I click the non-dismissible dock backdrop
    Then the non-dismissible dock is open
    When I click the non-dismissible dock close button
    Then the non-dismissible dock is closed
    And page scrolling is unlocked
    And the non-dismissible dock emitted "vk-open, vk-close"

  Scenario: Pinning an open overlay dock unlocks page scroll and unpinning locks it again
    Given I open the dock demo
    When I open the overlay dock
    Then page scrolling is locked
    When I click the overlay dock pin button
    Then the overlay dock is pinned
    And page scrolling is unlocked
    And the dock pushes the page
    And the overlay dock is open
    When I click the overlay dock pin button
    Then the overlay dock is unpinned
    And page scrolling is locked
    And the dock does not push the page
    And the overlay dock is open
    When I press the "Escape" key
    Then the overlay dock is closed
    And page scrolling is unlocked

  Scenario: A dock contained by the content column leaves page scroll unlocked
    Given I open the dock demo
    When I open the contained dock
    Then page scrolling is unlocked
    And the contained dock covers the content column
    When I click the contained dock pin button
    Then the contained dock is pinned
    And the contained dock covers the content column
    And the contained dock pushes the content column
    When I click the contained dock close button
    Then the contained dock is closed

Feature: Lightbox
  A lightbox opens onto its current photo, keeps the page locked behind it,
  moves between photos with the arrow keys or its navigation buttons, and
  closes on Escape, its close button, or its backdrop, emitting vk-close and
  never vk-open.

  Scenario: Arrow keys move between photos and Escape closes the lightbox
    Given I open the lightbox demo
    When I open the lightbox
    Then focus is on the lightbox close button
    When I press the "ArrowRight" key
    Then the lightbox shows the "Second photo" slide
    When I press the "Escape" key
    Then the lightbox is closed
    And page scrolling is unlocked
    And focus is on the lightbox opener
    And the lightbox emitted "vk-change, vk-close"

  Scenario: The navigation buttons move between photos and the close button closes the lightbox
    Given I open the lightbox demo
    When I open the lightbox
    And I click the lightbox next button
    Then the lightbox shows the "Second photo" slide
    And the lightbox is open
    When I click the lightbox close button
    Then the lightbox is closed
    And page scrolling is unlocked
    And the lightbox emitted "vk-change, vk-close"

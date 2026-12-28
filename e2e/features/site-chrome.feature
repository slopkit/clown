@smoke
Feature: Shared site chrome
  The site header and footer wrap SlopKit UI pages: the header switches the
  global theme from its picker and the footer links to the site sections.
  Theme names come from presets and saved themes, and are shown as text even
  when they contain quotes or markup.

  Scenario: The header picker shows a saved theme name as plain text and applies its colours
    Given I open the site chrome demo
    Then the site header links to the site sections
    When I open the theme picker
    Then the theme picker lists 31 themes
    And the theme picker shows the saved theme "Ada's \"Night\" <b>bold</b>"
    When I choose the saved theme "Ada's \"Night\" <b>bold</b>"
    Then the page uses the primary colour "#2255aa"

  Scenario: The footer links to the site sections under the base path
    Given I open the site chrome demo
    Then the footer links to the site sections

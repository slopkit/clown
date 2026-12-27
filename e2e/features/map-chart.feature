@smoke
Feature: Map chart
  vk-chart-map draws a country choropleth from the shared chart design tokens,
  describes itself to assistive technology, and follows its height attribute.

  Scenario: The country map chart draws with an accessible summary
    Given I open the map demo
    Then the country map is drawn
    And the country map is labelled "Map of France, 2 regions with data, 1 marker"

  Scenario: The country map chart takes its height from the height attribute
    Given I open the map demo
    Then the country map drawing area is 260 pixels tall
    When I resize the country map to 320 pixels
    Then the country map drawing area is 320 pixels tall

@smoke @metric
Feature: Metric cards
  vk-metric shows a number from an address that says what the number means.

  Scenario: One address shows as a tile, a row and a chart
    Given I open the metric demo
    Then the "tile" metric says "Visitors"
    And the "tile" metric says "143 people"
    And the "row" metric says "more than the day before"
    And the "chart" metric says "Deploy 41"
    And the "chart" metric draws its chart

  Scenario: An address that knows no data says so, and a broken one offers another try
    Given I open the metric demo
    Then the "missing" metric says "No data yet"
    And the "broken" metric says "Not available"
    And the "broken" metric says "Try again"

@smoke
Feature: Charts
  vk-chart and vk-radar share one ECharts element. Both draw charts on the
  page, describe themselves to assistive technology, follow their height
  attribute and redraw when the page theme changes.

  Scenario: The bar and radar charts draw with accessible summaries
    Given I open the charts demo
    Then the bar chart is drawn
    And the bar chart is labelled "bar chart showing Sales, Cost across 4 categories: Q1, Q2, Q3, Q4"
    And the radar chart is drawn
    And the radar chart is labelled "radar chart comparing protector, guardian across 4 axes: Safety, Coverage, Latency, Uptime"

  Scenario: A chart takes its height from the height attribute
    Given I open the charts demo
    Then the bar chart is 260 pixels tall
    When I resize the bar chart to 320 pixels
    Then the bar chart is 320 pixels tall

  Scenario: Charts redraw when the page switches to the dark theme
    Given I open the charts demo
    When I switch the page to the dark theme
    Then the bar chart is drawn
    And the radar chart is drawn
    And the bar chart is labelled "bar chart showing Sales, Cost across 4 categories: Q1, Q2, Q3, Q4"
    And the radar chart is labelled "radar chart comparing protector, guardian across 4 axes: Safety, Coverage, Latency, Uptime"

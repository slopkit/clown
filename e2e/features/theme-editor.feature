@smoke
Feature: Theme editor
  The theme editor module loads from the public entry in the browser, applies a
  preset's tokens and config flags to the editor page and its preview iframe,
  and exports the same theme as CSS.

  Scenario: A preset restyles the editor page and its preview
    Given I open the theme editor demo
    Then the preset picker lists 30 themes
    When I apply the "Narc" preset
    Then the editor page uses the primary colour "#bb1e1e"
    And the editor page uses sharp corners
    And the preview uses the primary colour "#bb1e1e"
    And the exported CSS names the "Narc" theme

  Scenario: The preview follows the dark theme block of the applied theme
    Given I open the theme editor demo
    When I apply the "Narc" preset
    And I switch the preview to the dark theme
    Then the preview uses the primary colour "#e24e4e"
    And the exported CSS includes light, dark, and system dark blocks

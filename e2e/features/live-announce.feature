@smoke
Feature: Live announcements
  Vote, score, chip picker and sortable list share one live-region announcer:
  each clears its live region and writes the message on the next frame, so
  the same message is spoken again.

  Scenario: A vote and a score announce the result of the change
    Given I open the live announcements demo
    And the vote has announced nothing
    When I vote on the suggestion
    Then the vote announces "1 vote"
    When I vote on the suggestion again
    Then the vote announces "0 votes"
    When I vote up on the comment
    Then the score announces "score 1, voted up"
    When I vote down on the comment
    Then the score announces "score −1, voted down"

  Scenario: A chip picker announces the same limit message again
    Given I open the live announcements demo
    When I pick the "Clown" chip
    Then the chip picker announces "Clown selected. 1 selected."
    When I pick the "Pot" chip
    Then the chip picker announces "You can pick up to 1."
    When I pick the "Pot" chip again
    Then the chip picker clears its live region before announcing "You can pick up to 1."

  Scenario: A sortable list announces a keyboard move and drop
    Given I open the live announcements demo
    When I pick up the "Clown" project with the keyboard
    Then the sortable list announces "Clown picked up, position 1 of 2. Use the arrow keys to move, Space to drop, Escape to cancel."
    When I move the "Clown" project down
    Then the sortable list announces "Clown, position 2 of 2."
    When I drop the "Clown" project
    Then the sortable list announces "Moved Clown to position 2 of 2."

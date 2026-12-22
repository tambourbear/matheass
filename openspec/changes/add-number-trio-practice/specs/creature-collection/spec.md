# Spec Delta

## Purpose

Makes remembered facts visible to the child as a collection of creatures, so that the reward is the learning itself.

## ADDED Requirements

### Requirement: Every trio has its own creature
The system SHALL give each of the 25 trios a different creature with four stages: egg, cracking, hatched, and grown. A trio that has not been answered correctly yet SHALL be an egg.

#### Scenario: First use
- **WHEN** the app is opened for the first time
- **THEN** the collection shows 25 eggs

### Requirement: Eggs crack with the first success
The system SHALL move a creature from egg to cracking when any fact of its trio is answered correctly on the first tap, regardless of speed.

#### Scenario: Slow first success
- **WHEN** the child answers 2 + 7 correctly after 10 seconds and the trio 2-7-9 is an egg
- **THEN** the egg of trio 2-7-9 starts cracking

### Requirement: Creatures hatch when a trio is known
The system SHALL hatch a creature when every fact of its trio has been recalled quickly at least once and the latest first tap for each of those facts was correct.

#### Scenario: Last missing fact
- **WHEN** 2 + 7, 7 + 2 and 9 - 7 meet the condition and the child recalls 9 - 2 quickly
- **THEN** the creature of trio 2-7-9 hatches

#### Scenario: Subtraction is still missing
- **WHEN** both additions of a trio have been recalled quickly but one subtraction has not
- **THEN** the creature stays in the cracking stage

### Requirement: Creatures grow when a trio is still known later
The system SHALL move a hatched creature to grown when every fact of its trio has been recalled quickly again at least 3 calendar days after the day it hatched.

#### Scenario: Remembered days later
- **WHEN** a creature hatched on Monday and every fact of its trio is recalled quickly on Thursday or later
- **THEN** the creature is grown

#### Scenario: Practised again too early
- **WHEN** a creature hatched on Monday and its facts are recalled quickly on Tuesday
- **THEN** the creature stays hatched

### Requirement: Progress never goes backwards
The system SHALL NOT move a creature to an earlier stage or remove it, whatever the child answers and however long the app is unused.

#### Scenario: Forgotten fact
- **WHEN** a fact of a grown creature is answered wrongly
- **THEN** the creature stays grown and the fact is practised more often

### Requirement: The child can see the collection
The system SHALL show all 25 creatures with their stages and their trio numbers, together with how many have hatched out of 25. Grown creatures SHALL count as hatched.

#### Scenario: Viewing progress
- **WHEN** 6 creatures are hatched and 3 are grown
- **THEN** the collection shows 9 of 25

### Requirement: Sessions end with visible progress
The closing screen SHALL show every creature that changed stage during the session. If none changed, it SHALL show a creature that was practised, with an encouraging message.

#### Scenario: A creature hatched
- **WHEN** a creature hatched during the session
- **THEN** the closing screen celebrates that creature

#### Scenario: No stage changed
- **WHEN** no creature changed stage during the session
- **THEN** the closing screen shows a practised creature and does not suggest that the child failed

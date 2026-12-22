# Spec Delta

## Purpose

Helps a child move basic addition and subtraction facts up to 10 from working them out to recalling them, in short sessions that stay pleasant.

## ADDED Requirements

### Requirement: Facts are organised as number trios
The system SHALL practise the 25 number trios made of two numbers from 1 to 9 and their sum, where the sum is at most 10. Each trio SHALL cover every addition and subtraction fact that its numbers form.

#### Scenario: Trio with different numbers
- **WHEN** the trio 2-7-9 is practised
- **THEN** its facts are 2 + 7, 7 + 2, 9 - 2 and 9 - 7

#### Scenario: Trio with a double
- **WHEN** the trio 4-4-8 is practised
- **THEN** its facts are 4 + 4 and 8 - 4

### Requirement: Answers are given with one tap
The system SHALL show one fact at a time with answer buttons for every number from 0 to 10, and SHALL treat the first tap as the answer.

#### Scenario: Answering a question
- **WHEN** 9 - 2 is shown and the child taps 7
- **THEN** the answer is accepted as correct without a further confirmation

### Requirement: Sessions are short and have a clear end
The system SHALL end a session after about 3 minutes of active practice by finishing the current question, asking one fact the child is likely to know, and showing a closing screen. Time while the app is in the background SHALL NOT count.

#### Scenario: Time is reached during a question
- **WHEN** 3 minutes of active practice pass while a question is open
- **THEN** the child can finish that question, gets one final easy question, and then sees the closing screen

#### Scenario: App is left during a session
- **WHEN** the child leaves the app during a session
- **THEN** all answers given so far still count towards progress

#### Scenario: Playing again
- **WHEN** the closing screen has been shown
- **THEN** the child returns to the start screen and can choose to begin another session

### Requirement: Sessions begin with easy questions
The system SHALL begin each session with two facts the child has already recalled quickly. If there are too few, it SHALL use facts from the easiest trios in practice.

#### Scenario: Very first session
- **WHEN** a session starts and no fact has been recalled quickly yet
- **THEN** the first two questions come from the easiest trios

### Requirement: New trios arrive gradually
The system SHALL introduce trios from easier to harder and SHALL keep at most 4 introduced trios unhatched at any time.

#### Scenario: Four trios are still being learned
- **WHEN** 4 introduced trios have not hatched
- **THEN** no new trio is introduced

#### Scenario: A trio hatches
- **WHEN** one of the 4 trios being learned hatches and trios remain
- **THEN** the next easiest trio can be introduced

### Requirement: Subtraction builds on addition
The system SHALL show a new trio with its numbers and matching dots before its first question, and SHALL ask one of its additions before any of its subtractions.

#### Scenario: Introducing a trio
- **WHEN** the trio 2-7-9 is introduced
- **THEN** the child sees the trio with groups of 2 and 7 dots, and 2 + 7 or 7 + 2 is asked before 9 - 2 or 9 - 7

### Requirement: Practice adapts to what is remembered
The system SHALL ask facts that were answered wrongly or slowly more often than facts that were recalled quickly, SHALL keep including known facts for review, and SHALL NOT ask the same fact twice in a row.

#### Scenario: One fact is hard
- **WHEN** 9 - 2 was last answered wrongly and 1 + 1 was last recalled quickly
- **THEN** 9 - 2 is more likely to be asked than 1 + 1

#### Scenario: Everything is known
- **WHEN** all 25 trios are fully grown
- **THEN** sessions continue with a mix of all facts

### Requirement: Mistakes are harmless
After a wrong answer, the system SHALL show the trio with dots and the correct answer, and SHALL continue once the child taps the correct number. It SHALL NOT remove progress or use failure signals such as red crosses or lost lives.

#### Scenario: Wrong answer
- **WHEN** 9 - 2 is shown and the child taps 6
- **THEN** the trio 2-7-9 is shown with dots and the number 7, and practice continues after the child taps 7

### Requirement: Missed facts come back
The system SHALL ask a wrongly answered fact again after 2 to 4 other questions if the session is still running.

#### Scenario: Retry in the same session
- **WHEN** 9 - 2 is answered wrongly and enough session time remains
- **THEN** 9 - 2 is asked again after 2 to 4 other questions

### Requirement: Quick recall is recognised
The system SHALL count an answer as quick recall when the first tap is correct and comes within 3 seconds of the fact appearing. A fact answered wrongly SHALL NOT count as quick recall again until a later session.

#### Scenario: Correct but slow
- **WHEN** the child answers correctly after 8 seconds
- **THEN** the answer is treated as correct but not as quick recall

#### Scenario: Correct shortly after help
- **WHEN** a fact was answered wrongly and is answered quickly later in the same session
- **THEN** the answer is treated as correct but not as quick recall

### Requirement: Speed is never shown to the child
The system SHALL NOT show a timer, countdown, answer time, or message about being slow.

#### Scenario: Slow correct answer
- **WHEN** the child answers correctly after a long pause
- **THEN** the feedback is as friendly as for any other correct answer and does not mention speed

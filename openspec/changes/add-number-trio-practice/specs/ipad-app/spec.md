# Spec Delta

## Purpose

Lets a child open and use the app on an iPad like any other app, without an account, a constant internet connection, or data leaving the device.

## ADDED Requirements

### Requirement: The app fits an iPad
The system SHALL be fully usable by touch in portrait and landscape on an iPad without scrolling during a question. Answer buttons SHALL be at least 60 by 60 points.

#### Scenario: Rotating the iPad
- **WHEN** the iPad is rotated during a question
- **THEN** the same question stays open and all answer buttons remain visible

### Requirement: The app can be added to the Home Screen
The system SHALL provide a name and icon for the Home Screen and SHALL open full screen from there.

#### Scenario: Opening from the Home Screen
- **WHEN** the app was added to the Home Screen and its icon is tapped
- **THEN** it opens without browser controls

### Requirement: The app works offline
After it has been opened once with an internet connection, the system SHALL support complete sessions without one.

#### Scenario: No connection
- **WHEN** the app has been opened online before and the iPad is now offline
- **THEN** the child can open the app, complete a session, and keep the progress

### Requirement: Updates do not interrupt practice
The system SHALL NOT reload or change version during a session, and SHALL keep saved progress when a new version is used.

#### Scenario: Update during a session
- **WHEN** a new version becomes available during a session
- **THEN** the session continues unchanged and the new version is used at a later start

### Requirement: Progress is saved on the device
The system SHALL save progress on the device after every answer and restore it when the app is opened again.

#### Scenario: Reopening the app
- **WHEN** the app is closed right after an answer and opened again
- **THEN** that answer is reflected in the progress

#### Scenario: Progress cannot be saved
- **WHEN** the device does not allow progress to be saved
- **THEN** the child can still practise and a short notice for adults appears on the start screen

#### Scenario: Saved progress cannot be read
- **WHEN** saved progress is damaged
- **THEN** the app still starts, and the unreadable data is kept separately instead of being deleted

### Requirement: The app needs little reading and uses German
The system SHALL show all text in German and SHALL let the child start a session, answer, and finish without having to read a sentence.

#### Scenario: Starting without reading
- **WHEN** the start screen is shown
- **THEN** one large, clearly recognisable button starts a session

### Requirement: The app keeps data private
The system SHALL NOT ask for a name or account, SHALL NOT send practice data anywhere, and SHALL NOT include advertising, tracking, or links that lead a child out of the app.

#### Scenario: Practising online
- **WHEN** a session is played with an internet connection
- **THEN** the app contacts only its own web address, and only to load or update the app

# flood-story Specification

## Purpose

Guide first-time visitors from reconstructed flood reports to a diagnosis they can review and a scenario they can change.

## Requirements

### Requirement: Replay first
The English cover SHALL prioritise one replay link, illustrate the reconstructed incident with its limitations and keep the lab and heat exercise reachable.

#### Scenario: First visit
- **WHEN** a visitor opens the cover on a phone or laptop
- **THEN** the replay is visible without scrolling and the visitor can explore the incident and follow the autoplay link

### Requirement: Findings before detail
The Ops Room SHALL show the diagnosis ahead of detailed findings after playback and retain the map, report input, plan and trace.

#### Scenario: Recorded playback
- **WHEN** the replay finishes
- **THEN** the visitor sees the suspected fault and can explore the ranked findings and response

### Requirement: Simple scenario controls
The lab SHALL expose presets and simulation actions before optional parameter tables.

#### Scenario: Exploring storms
- **WHEN** the visitor changes a preset
- **THEN** the engine updates and advanced controls remain accessible on demand

# demo-tour Specification

## Purpose

A guided, offline, cross-page presentation of the flood story for judges.

## Requirements

### Requirement: Guided offline demo tour
The site SHALL provide a cross-page demo tour, started from `?tour=<step>` with `demo=1`, that walks Home, Ops replay, diagnosis, response plan, Scenario Lab, Heat Recovery and an end card using only recorded fixtures.

#### Scenario: Presenter starts the tour
- **WHEN** the presenter opens `/?demo=1&tour=0`
- **THEN** a presenter bar shows step 1 of 7 with title, caption, Prev, Play, Next and Exit, and no live network request is made

#### Scenario: Manual advance across pages
- **WHEN** the presenter presses Next or ArrowRight on each step
- **THEN** the tour navigates through every page in order, waits for each page's completion signal before highlighting results, and ends on the end card

### Requirement: Auto mode
The tour SHALL advance by itself when `auto=1` is set or Play is pressed, moving on only after the current page signals completion plus a dwell time.

#### Scenario: Unattended run
- **WHEN** a visitor opens `/?demo=1&tour=0&auto=1` and touches nothing
- **THEN** the tour reaches the end card without errors

### Requirement: Safe controls
The tour SHALL support Prev, Exit, keyboard and clicker keys without breaking page state.

#### Scenario: Exit mid-tour
- **WHEN** the presenter presses Escape or Exit
- **THEN** the bar disappears, the tour parameters leave the URL and the page stays usable in demo mode

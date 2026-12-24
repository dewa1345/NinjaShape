# Requirements

|                      |                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Product overview** | Shape Ninja                                                                                                 |
| **Target date**      | Jan 16, 2027                                                                                                |
| **Document status**  | DRAFT                                                                                                       |
| **Team members**     | A.Dewa Fortuna Mogot, Michele Stevany Venda Dati                                                            |
| **Quick links**      | <https://github.com/dewa1345/NinjaShape>                                                                    |
| **Designs**          | <https://www.figma.com/design/efanSyyOG7c7s9oB9367g2/ShapeNinja_Wireframe?node-id=0-1&t=5eStq3F3B0JKypiI-1> |
| **Loom demo**        |                                                                                                             |
| **Work tracker**     | <https://klpkhepi.atlassian.net/jira/software/projects/SN/boards/34/backlog>                                |

## Objective

ShapeNinja is a game where players slice flying geometric shapes while avoiding red pentagons that act as bombs. Instead of using a mouse or touchscreen, players control the game through hand movements that are going to be detected by a webcam or built-in camera on the desktop. The objective of this project is to deliver a new UX that introduces the possibility of utilizing hand gestures that are recognized by a webcam as a motion capture. Through gesture-based interaction, players can perform slicing actions directly with their hands.

## Success metrics

| Goal                                          | Metric                                                                                                                                                 |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hand gestures are detected in a well-lit room | At least 18 out of 20 slicing attempts result in the cut being registered.                                                                             |
| Enable motion-based directional slicing       | At least 18 out of 20 slicing attempts result in shapes being sliced according to the direction of the player’s hand movement.                         |
| Reasonable delay                              | The delay between the hand swipe gesture and the cut to be registered on the screen should be under 500 ms                                             |
| Maintain gameplay performance                 | The game maintains an average of at least 30 FPS during gameplay                                                                                       |
| Provide a new gaming experience               | At least 80% of players agree that gesture-based interaction provides a different user experience compared to mouse or touch-screen-based interaction. |

## Assumptions

| Assumption                                                                                         | Type      |
| -------------------------------------------------------------------------------------------------- | --------- |
| A user using a laptop or desktop with a built-in camera or had an external webcam                  | Technical |
| Players play the game in a well-lit room                                                           | User      |
| Only one player is in front of the camera at a time                                                | User      |
| Players are willing to allow the camera access to play the game                                    | User      |
| Players have enough space to move their hands freely in front of the camera                        | User      |
| Players keep their hands within the camera’s field of view during gameplay                         | User      |
| The system can track both hands simultaneously during gameplay                                     | Technical |
| The position of the player’s hands can be mapped to the corresponding positions on the game screen | Technical |
| The player’s device can handle both hand tracking and 3D rendering at the same time                | Technical |

## Milestones

Jira Timeline URL:

<https://klpkhepi.atlassian.net/jira/software/projects/SN/boards/34/timeline>

## Requirements

| Requirement                | User Story                                                                                                                                   | Importance | Jira Key | Notes(MosCow) |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | -------- | ------------- |
| Webcam hand tracking       | As a player, I want the game to be able to track my hand through the camera so I can play without a mouse                                    | HIGH       | SN-10    | Must          |
| Swipe to register a slice  | As a player, I want when I do a hand-slice gesture, it registers as a slice so that cutting feels natural                                    | HIGH       | SN-11    | Must          |
| Directional slicing        | As a player, I want shapes to be cut according to the direction of my hand swipe so that the cut matches my hand movement                    | HIGH       | SN-12    | Must          |
| Flying shapes              | As a player, I want geometric shapes to appear so that I have a target to slice                                                              | HIGH       | SN-13    | Must          |
| Red pentagon bombs         | As a player, I want some shape to act as a bomb so that I have to watch what I should cut instead of swiping randomly.                       | MEDIUM     | SN-14    | Must          |
| Gameplay tutorial          | As a first-time player, I want to learn how to slice shapes and activate power-ups before starting the game so that I understand how to play | MEDIUM     | SN-15    | Should        |
| Score                      | As a player, I want to earn points for every shape I slice so that I can see I am improving                                                  | MEDIUM     | SN-16    | Should        |
| Game over and restart      | As a player, I want a game-over screen with my score and a restart button option so that I can play again quickly.                           | MEDIUM     | SN-17    | Should        |
| Hand trail                 | As a player, I want to see a trail that follows my hand so that I know where my slice lands and I can reposition it                          | MEDIUM     | SN-18    | Should        |
| Live camera preview        | As a player, I want a small camera window at the corner of my screen so I can see if I swipe my hand out of the screen or not                | MEDIUM     | SN-19    | Should        |
| Multiple HP                | As a player, I want multiple health so I don't die at one mistake and the game doesn't end too fast                                          | MEDIUM     | SN-20    | Should        |
| Hand sign recognition      | As a player, I want the game to recognize three different hand signs so that I can perform three different abilities                         | LOW        | SN-21    | Should        |
| Power-up cooldown          | As a player, I want each power-up to have a cooldown so that I need to consider when to use my abilities                                     | LOW        | SN-22    | Should        |
| Power-up status indicator  | As a player, I want to see which power-ups are available and how much cooldown time remains so that I can know when I can use them again     | LOW        | SN-23    | Should        |
| Power-up visual feedback   | As a player, I want to see a visual effect when a power-up is activated so that I know my hand sign has been registered                      | LOW        | SN-24    | Should        |
| Hand tracking status       | As a player, I want to see my hand tracking status on the screen so that I know when to reposition my hands in front of the camera           | LOW        | SN-25    | Should        |
| Camera access notification | As a player, I want to be notified when the game cannot access my camera so that I know what to do before starting the game                  | MEDIUM     | SN-26    | Should        |

## Out of Scope

The following features are excluded from the current project scope and may be considered for future development:

- Mobile version
- Multiplayer
- User accounts and leaderboard
- Countdown-based gameplay
- Pause and resume functionality
- Best score tracking

## Design

Figma URL:

<https://www.figma.com/design/efanSyyOG7c7s9oB9367g2/ShapeNinja_Wireframe?node-id=0-1&t=5eStq3F3B0JKypiI-1>

## Non Functional Requirements

| NFR         | Measurable target                                                                                                             | How it is tested                                                                                         |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Frame rate  | The game keeps an average 30 FPS while tracking both hands and rendering 3D shapes                                            | Play one complete game session using one of the team’s development laptop while recording the frame rate |
| Usability   | At least 4 out of 5 players can slice a shape and activate at least one power-up without assistance from the development team | Ask five first-time players to complete both actions after following in-game tutorial                    |
| Slice delay | Delay between 20 handswipe and the cut on screen is averaging under 500 ms                                                    | Team do internal testing by making 20 handswipe and the average delay will be measured                   |

## Open questions

| Question                                                                           | Answer                                                                                                                                                                                                                                             | Date Answered |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| How do we count a registered cut when testing 20 slicing attempts?                 | A cut counts when the shape splits on screen within 500 ms. and we will add testing mode where the development team can see the delay                                                                                                              | Dec 20, 2026  |
| How long player should hold the hand sign for it to activate the designated skill? | The instant the camera detect specific hand sign the skill should be activated immediately                                                                                                                                                         | Dec 20, 2026  |
| How many players do we survey for the 80% experience metric?                       | At least five players will rate whether gesture-based interaction provides a different gaming experience compared to mouse or touchscreen interaction on a scale of 1–5. Ratings of 4 and 5 count as agreement. At least 80% of players must agree | Dec 20, 2026  |

## Reference Links

- Github: [dewa1345/NinjaShape](https://github.com/dewa1345/NinjaShape)
- Jira: [ShapeNinja - Backlog - Jira](https://klpkhepi.atlassian.net/jira/software/projects/SN/boards/34/backlog)

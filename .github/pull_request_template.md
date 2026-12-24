<!-- Pull request template. No SN ticket assigned. -->
## Jira issue
<!-- PR title must start with a Jira key, e.g. SN-10: Webcam hand tracking -->
- Issue: https://klpkhepi.atlassian.net/browse/SN-___
- Requirement / acceptance criteria:

## Summary of changes
<!-- Explain what changed and why. -->
-

## Testing and evidence
<!-- Run the commands inside the JS folder. Include the actual results. -->
- Commands run: `npm run format:check`, `npm run lint`, `npm test`, `npm run build`
- Manual tests:
- CI result:

### Gameplay check (if applicable)
<!-- Test in a well-lit room. Write N/A if this PR does not affect gameplay. -->
- Laptop and webcam used:
- Slices registered (target: at least 18 of 20):
- Slice delay (target: under 500 ms):
- Average FPS (target: at least 30):

## Screenshots / recording
<!-- Before/after screenshots or a short gameplay clip when applicable. -->
- Screenshots / demo:

## Risk and rollback
- Risk / potential side effects:
- Rollback plan:

## Review checklist — Definition of Done
- [ ] PR is linked to exactly one primary Jira story/task.
- [ ] Changes meet the Jira acceptance criteria.
- [ ] No credentials, secret values, or camera images/recordings of people committed without their consent.
- [ ] CI checks are green (or any skipped checks are explained).
- [ ] Unit/integration tests added or updated where appropriate.
- [ ] Game works with the webcam and shows a clear message when the camera is unavailable (if applicable).
- [ ] Relevant screenshot/demo and documentation updated.
- [ ] A teammate has substantively reviewed the PR.
- [ ] Release note or traceability record updated when applicable.
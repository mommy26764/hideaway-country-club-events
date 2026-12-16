# Hideaway Country Club events

This separate repository hosts the public Events Board feed. Only put announcements intended for every visitor here.

## Edit events

Sign in to GitHub using an account with write access to this event repository. Open **Actions → Manage and publish events → Run workflow**, and select **main**. On a phone, use your browser's **Desktop site** option if it hides the Actions controls.

- **Add** creates an event using a new ID, such as `summer-dance`.
- **Edit** replaces an event by ID. Re-enter all details, including those staying the same.
- **Delete** only requires the event ID. The current IDs are in [the event feed](public/events.txt).
- **Show weekly Opry** and **Hide weekly Opry** control the original recurring listing.

Enter Eastern local time in 24-hour format. For example, enter `20:00` for 8 PM. The event date determines EST or EDT. On the fall-back night, an ambiguous time uses standard time. The board drops an event from the display at its scheduled end time.

Wait for the green **Publish public event feed** step. VRChat checks the feed every two minutes after connecting. GitHub and VRChat cache delays can briefly affect when visitors see an update.

## Owner setup

In repository **Settings → Pages**, choose **GitHub Actions** as the source, then use the workflow to make the first change and deploy. Grant repository write access only to event editors. No Unity files, staff lists, or credentials belong in this repository.

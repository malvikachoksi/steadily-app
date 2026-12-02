# Complete App Flow & AI Implementation Plan

Based on your requirements, I would structure this as a Daily Life Management App — an app where users can manage their complete day, track routines, record personal experiences, monitor their mood and expenses, and communicate privately with selected people.

The main concept is:

Plan your day → Follow your routine → Track your activities → Record what happened → Review your day → Improve tomorrow.

This should not feel like a normal To-Do app. It should feel like a personal daily-life diary combined with a habit tracker, expense tracker, and private social space.

I will break this into modules, user flows, UI/UX design, database structure, technology, and an implementation prompt that you can give directly to your AI coding agent.

# 1. Overall application structure

I recommend these main modules:

Daily Life Management

Main concept

Your personal space to organize and understand everyday life.

My Day

Daily routine and checklist

Habits

Recurring daily activities

My Journal

Notes, memories and photos

Expenses

Daily spending and categories

Mood Tracker

Emotional daily check-in

Private Groups

Personal group conversations

Insights

Progress and weekly reports

AI Assistant

Daily summaries and suggestions

## 2. Main navigation design

Keep the bottom navigation simple. Don't put every module in the bottom bar.

# Good morning ☀️

Friday, October 30

Your day

4 of 8 done

# 50%

You're making progress. Keep going!

My Day

Journal

Expenses

Groups

Profile

Today's routine

Wake up

7:00 – 8:00 AM

Completed

Breakfast

9:00 AM

Completed

Detox water

10:00 AM – 1:00 PM

Completed

Lunch

1:00 – 2:00 PM

Upcoming

Tea time

3:00 PM

Upcoming

Illustrative home screen concept

Recommended bottom navigation:

1. My Day
2. Journal
3. Expenses
4. Groups
5. Profile

Habits, Insights, Calendar, Notifications, and AI Assistant can be accessed from the Home screen or their respective sections.

# 3. Module-wise complete functionality

## Module 1: Daily Routine & My Day

Most important module

This is the core of your application.

Users should be able to create their daily routine once and reuse it every day. They should not have to create the same checklist repeatedly.

### A. Create daily routine

For example:

| Activity     | Scheduled time |
| ------------ | -------------- |
| Wake up      | 7–8 AM         |
| Breakfast    | 9 AM           |
| Detox water  | 10 AM–1 PM     |
| Lunch        | 1–2 PM         |
| Tea time     | 3 PM           |
| Snacks       | 5 PM           |
| Dinner       | 8 PM           |
| Kitchen work | 8–9 PM         |
| Family time  | 9–10 PM        |
| Daily update | Flexible       |

Every activity should have:

- Activity title
- Description (optional)
- Start time
- End time
- Category
- Repeat frequency
- Reminder
- Icon and color
- Notes enabled/disabled
- Photo attachment enabled/disabled

### B. Daily checklist functionality

Each activity should support these statuses:

Breakfast

Completed

9:00 AM

Completed

My notes

Had breakfast with family today.

2 photos attached

Available activity statuses

Completed

Missed

Rescheduled

Skipped

Pending

Important: Do not automatically mark an activity as missed just because its scheduled time has passed. Give the user an opportunity to complete it late, reschedule it, or mark it missed.

### C. Complete activity with additional details

When the user taps an activity, open a detail screen or bottom sheet.

For example, when marking Lunch as completed:

- Completion time
- Add personal notes
- Add multiple photos
- Add optional location
- Add expense related to this activity
- Save completion

This should be available for any activity, not only meals.

### D. Missed activity tracking

This is an important part of your application.

If someone misses an activity, don't simply show an incomplete checkbox.

Ask:

Why did you miss this activity?

Suggested reasons:

- Forgot about it
- Busy with work
- Not feeling well
- Time management issue
- Unexpected work
- Not interested today
- Other reason

Allow a custom explanation.

Example:

Activity: Morning Walk

Status: Missed

Reason: Woke up late.

Additional note: I slept late last night.

The missed reason should be saved in the daily activity record, so it can be reviewed later.

### E. Activities that are not part of the routine

You also mentioned that some activities happen on different days and should not be part of the regular checklist.

Add an Add Today's Activity option.

For example:

- Went shopping
- Visited a friend
- Doctor appointment
- Went to a restaurant
- Special family event
- Unexpected work

These activities should be added only to the selected date, without changing the user's recurring routine.

### F. Daily routine management

Users should be able to:

- Create routines.
- Edit routines.
- Delete routines.
- Pause routines temporarily.
- Set weekday-specific routines.
- Set different weekend routines.
- Add one-time activities.
- Reorder activities.
- Set flexible time ranges.
- Copy a routine from another day.

Important technical logic: Keep routine templates separate from actual daily activity records. Changes to tomorrow's routine must not overwrite yesterday's completion history.

## Module 2: Daily Mood Tracker

At the end of the day, or whenever the user wants, they can record their mood.

How was your day?

Select the mood that best describes your day.

# 😄

Great

# 😊

Good

# 😐

Okay

# 😔

Low

# 😣

Bad

What made you feel this way?

Write something about your day...

Additional feelings

Happy

Relaxed

Stressed

Productive

Tired

Motivated

Functionalities:

- One primary mood per day.
- Optional multiple emotions.
- Mood description.
- Photos.
- Mood history.
- Weekly and monthly mood charts.
- Correlation with daily routine completion.

AI can generate observations such as:

"You recorded a positive mood on most days when you completed your morning routine."

These should be observations, not medical diagnoses.

## Module 3: Daily Journal & Personal Updates

This module is for writing everything that happened during the day.

It should not be limited to predefined checklist activities.

### Daily journal sections

1. What happened today?
2. What was the best part of the day?
3. What did I learn?
4. What could have been better?
5. What am I grateful for?
6. Any personal notes?

Features:

- Rich-text or simple text editor.
- Multiple photos.
- Date-wise journal.
- Draft saving.
- Edit and delete entries.
- Search journal history.
- Private by default.

Example:

"Today I completed most of my routine. I went shopping with my family and spent some quality time together. I was unable to finish my kitchen work on time."

Also allow users to create additional journal entries throughout the day.

## Module 4: Daily Expense Tracker

Track every expense against a particular date.

Example:

| Expense   | Amount |
| --------- | ------ |
| Breakfast | ₹80    |
| Tea       | ₹30    |
| Snacks    | ₹50    |
| Lunch     | ₹150   |
| Shopping  | ₹500   |
| Dinner    | ₹200   |
| Total     | ₹1,010 |

Functionalities:

- Add expense.
- Expense category.
- Amount and currency.
- Payment method.
- Date and time.
- Notes.
- Receipt/photo attachment.
- Link expense to a daily activity.
- Edit/delete expense.
- Daily, weekly, monthly reports.

Suggested categories:

- Food
- Shopping
- Travel
- Household
- Health
- Entertainment
- Bills
- Other

Important: An activity completion and an expense should be separate records. A user might complete lunch without spending anything, or record an expense without having a corresponding routine activity.

## Module 5: Private Groups & Personal Chat

Additional social module

You specifically want users to create private groups inside the app.

The purpose is personal communication, not public social networking.

My Groups

Private

Family Group

4 members · Last message: Good morning!

9:30 AM

Close Friends

3 members · Last message: See you soon

Yesterday

Create New Private Group

### Group creation flow

1. Tap Create Group.
2. Enter group name.
3. Select group image.
4. Add group description.
5. Select people from app contacts or search by username.
6. Send invitations.
7. Group becomes active after members join.

### Chat functionality

- One-to-one personal chat.
- Private group chat.
- Text messages.
- Images and videos.
- Voice messages (optional).
- Message replies.
- Reactions.
- Message deletion.
- Read receipts (optional).
- Group admin and member management.
- Leave group.
- Block/report users.
- Mute notifications.

### Privacy requirements

- Groups must be private by default.
- Only invited and accepted members can access messages.
- Only admins can change group settings and manage membership.
- Use secure authentication and authorization.
- Never expose personal journal entries, moods, expenses, or routines to group members automatically.
- If end-to-end encryption is a requirement, plan it separately rather than claiming ordinary server-side message storage is encrypted end-to-end.

I recommend keeping the private groups independent of the daily routine system in the first release.

## Module 6: Calendar & Daily History

Users should be able to go back to any previous day and see exactly what happened.

[Habittr | Habit Tracker & Daily Planner](https://images.openai.com/static-rsc-4/_1XReH1XnmopsL89GeIPmOh_FQtpe4Lksg5nlFtlLxefmEzAp2xZFDRAXdUtUjnzNqpYfs-oCvpaSLukVnAqorQkCBO7MjZf8_fdBqKRXwMB58D5maaXLDXyDnio_ebptD2VCtB2YA5q0cqNYcCEddJZnBzuoupbY05JnfmfcCo?purpose=inline)

[【Habit Tracker】每日習慣養成，目標自律打卡APP](https://images.openai.com/static-rsc-4/ChA1ENIju7_aJZ0oQmOzRb65bzyTBVRY-kJMNKkAHU32KuGu0ZG3GCy0RCw5hbCbkKTw60gcpCdBszexhoaam-G4rk3qe0qVGoET5w2Eutleu0J4_VBzjO4CVZMbemKjrRKJm3II2sWJ5Lln2XFIXTkAPqHbUMHicePa84BT0Ms?purpose=inline)

[Minimal Journal App - Concept by RK Naidu K on Dribbble](https://images.openai.com/static-rsc-4/qHRkca1FE-MaNHftWBzUReiury_hCoacQ6hNvptuQdu-i3QKW63GXvvLPl5F6ogSVLFKBUV5hBPCQq6JI8Ppy3IPFoIhcY3OxR1dprtjpYWDSLtuRF2KI4znOcbE3bwc0GOS4BRvNi5wYdW-_VRX4lEx8MgLSpuigj7VmTSvME8?purpose=inline)

8

Calendar functionality:

- Monthly calendar.
- Daily completion indicators.
- Mood indicators.
- Expense indicators.
- Missed activity indicators.
- Journal entry indicators.
- Navigate to previous and upcoming days.
- Review any date's complete details.

When a user selects October 29, for example, show:

- All scheduled activities.
- Completed activities.
- Missed activities and their reasons.
- Additional activities.
- Mood.
- Expenses.
- Journal.
- Photos.

This becomes the user's personal history.

## Module 7: Daily Review & Insights

At the end of the day, show a complete report.

# Your day in review

Friday, October 30

Activities completed

# 7/10

Daily expenses

# ₹1,010

Missed activities

# 2

Today's mood

# 😊 Good

Today's highlights

- Completed the morning routine.
- Spent time with family.
- Recorded all expenses.
- Missed the evening walk.

  Daily reflection

  What went well today? What can you improve tomorrow?

The user can complete this review manually or allow the AI assistant to prepare a draft.

## Module 8: AI Personal Assistant

This is where you can make your application more valuable than a standard habit tracker.

AI should understand the user's recorded daily information and help them reflect on their life.

### AI features

| Feature                  | Functionality                                        |
| ------------------------ | ---------------------------------------------------- |
| Daily summary            | Summarize the user's day                             |
| Missed activity analysis | Identify user-provided reasons for missed activities |
| Routine suggestions      | Suggest better scheduling                            |
| Mood insights            | Identify mood patterns                               |
| Expense summary          | Explain daily spending                               |
| Journal assistant        | Turn notes into readable journal entries             |
| Weekly report            | Summarize the entire week                            |
| Tomorrow planning        | Suggest a routine based on unfinished activities     |

### Example AI-generated daily summary

"Today was a productive day. You completed 7 out of 10 activities. Your morning routine went well, and you spent quality time with your family.

You missed your evening walk because of unexpected work. Your total spending was ₹1,010, mostly on food and shopping.

Suggestion: Try moving your evening walk to 6:00 PM tomorrow."

### AI implementation rules

- AI must use actual saved records, not invent activities or expenses.
- It must not automatically mark activities completed.
- It must not change a recurring routine without user approval.
- Personal data must only be sent to the AI service with appropriate user consent.
- Provide the option to regenerate, edit, and save an AI summary.
- Keep AI-generated suggestions distinguishable from user-written notes.

# 4. Theme-wise UI/UX design

Since you have already created the design, I would not recommend replacing your existing design.

Instead, ask your AI developer to perform a design audit and extend your existing design system to cover the new modules.

The design should be consistent across all screens.

### Suggested design direction

[Claude Design gives you a prototype. Then what? - DEV Community](https://images.openai.com/static-rsc-4/TF_kA7a10F0zW81c0qPI8PNsSDCf6fmLeSjwFAjInvoiznlKqxSAJrcrq9tUxx9W-01HaexF_p30EuC8zijUpf6O5hG3pUzfGjyTWd494k3e_vleOh9_Oek3FXhwZwmwId9bu_GXA9GY3NrZU4uS-4F0-Tnr7BN4JEOh-N6Z7Ng?purpose=inline)

Warm minimal

Soft cream, warm white, subtle accents.

[Habit & Routine Tracker Mobile App UI Kit by UI Workshop on Dribbble](https://images.openai.com/static-rsc-4/DtsJZhrZI1m8bTur4XBaiukJPc-LHBMhV-g96vj9dPS6Ano4gaCfkTUkeQH-RFa2rgSe2HLF8IlqKoyU7y-bmyJ3H8F1eJ7dQwX9CrN54ZV321mmRCK5TnsVOmmPdRpp0n_TP4JuWZHv46xa68z4sV9hYjFGJ9ScMhcz5ourfo0?purpose=inline)

Soft lavender

Lavender, muted purple, light backgrounds.

[Habit Bloom - Small steps today, big changes tomorrow by Mateusz Wasielewski on Dribbble](https://images.openai.com/static-rsc-4/UtIncC0_Lnq5kuDgw5Sa78OW2yTJYuE8FSAe7jho4C0K9lUQEN_RFkWf3AnjiQFXD29v_I4tHH9DtckReHdx8OjlMPkY_YUNP33fArYM1nWM9K7xECGhI-eA3hypfj6TwpnPeGmGkYGG7mM0xgOwskc_1IoLO5LNe-a5uKeRp9M?purpose=inline)

Natural wellness

Sage green, off-white, earthy colors.

[🧭 Discover What You Can Do with the New Moleskine Journal App | by Moleskine Everyday | Medium](https://images.openai.com/static-rsc-4/TWaFF-pyHoP_QGSJdJZAz-yMxab-xCNWcnMTuAom2KfO47Q5S9abkozMj7rpWHQp9CCqNcGhfh4dANXDBi4pzJFl7KRLTmHh54slrxPblFxsMzuDlzghkRmq6stO-ytlf6foJwzBzswHDRJS6A8lHt24mVEatygvUh9TwJVf5Os?purpose=inline)

Premium dark

Charcoal, dark surfaces, subtle highlights.

### Theme settings

Give users the ability to select:

- Light theme.
- Dark theme.
- System default.
- Accent color.
- Font size (standard and larger).
- Rounded or compact card appearance, if supported by your existing design language.

### Design rules for all modules

1. Use the same spacing system throughout the app.
2. Reuse existing buttons, cards, inputs, and bottom sheets.
3. Use consistent icons and typography.
4. Use colors to communicate activity status.
5. Avoid excessive gradients and unnecessary decorations.
6. Use skeleton loading states.
7. Add empty states with meaningful illustrations.
8. Make photo uploads and activity completion easy with minimal taps.
9. Use accessible touch targets.
10. Ensure both light and dark themes work on every screen.

### Screens that need to be included in the design audit

| Module   | Screens                                                  |
| -------- | -------------------------------------------------------- |
| My Day   | Dashboard, activity list, activity details, add activity |
| Routine  | Routine list, create, edit, repeat settings              |
| Journal  | Journal list, editor, entry details                      |
| Mood     | Mood selection, mood history                             |
| Expenses | Expense list, add expense, expense details, reports      |
| Calendar | Monthly view, daily history                              |
| Groups   | Group list, create group, members, chat                  |
| Insights | Daily review, weekly report, monthly report              |
| AI       | Assistant chat, summary, suggestions                     |
| Profile  | Profile, preferences, theme settings, privacy            |

# 5. Complete daily user journey

This is the most important flow to implement correctly.

## One complete day

1. Morning – Start the day

   User opens the app, sees today's activities, progress, and upcoming reminders.
2. During the day – Complete activities

   User checks breakfast, detox water, lunch, and other scheduled activities.
3. Record experiences

   Add notes, photos, and optional expenses when completing activities.
4. Handle missed activities

   Select missed, skipped, or rescheduled and record a reason where applicable.
5. Add unscheduled activities

   Record unexpected events and other activities that were not in the original routine.
6. Evening – Mood check-in

   Record mood, emotions, and a personal reflection.
7. Daily journal

   Write about what happened and attach photos.
8. Daily review

   Review completed activities, missed activities, expenses, and mood.
9. AI summary

   Generate a daily summary and suggestions for tomorrow.

### Example: What happens if a user misses lunch?

1. Lunch was scheduled for 1 PM.
2. User does not complete it.
3. The activity remains pending until the user updates it.
4. Later, the user marks it missed.
5. The app asks why.
6. User enters: "Had an unexpected meeting."
7. The reason is saved.
8. The daily report includes this missed activity.
9. Weekly insights can show repeated missed activities, without making assumptions about why.

This is the kind of tracking logic that makes the application genuinely useful.

# 6. Technical architecture and technology stack

Based on the earlier development plan for your Daily Life Management App, I would continue with React Native and Expo rather than introducing another mobile framework.&#x20;

## Recommended technology

| Layer          | Technology                                 |
| -------------- | ------------------------------------------ |
| Mobile app     | React Native + Expo                        |
| Language       | TypeScript                                 |
| Navigation     | Expo Router                                |
| UI             | Existing design system + custom components |
| Server state   | TanStack Query                             |
| Local state    | Zustand                                    |
| Backend        | Node.js + Express or NestJS                |
| Database       | PostgreSQL                                 |
| ORM            | Prisma                                     |
| Authentication | Firebase Authentication                    |
| Image storage  | Cloudinary or S3-compatible storage        |
| Notifications  | Expo Notifications                         |
| AI             | Gemini API or OpenAI API                   |
| Chat real-time | Socket.IO                                  |
| Local storage  | SQLite + Expo SecureStore                  |
| Charts         | React Native chart library                 |

These are recommended choices from the earlier architecture, not a claim that every service is already configured in your project.

### System architecture

\#chatgpt-mermaid-\_r_368\_{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;fill:rgb(237, 237, 237);}@keyframes edge-animation-frame{from{stroke-dashoffset:0;}}@keyframes dash{to{stroke-dashoffset:0;}}#chatgpt-mermaid-\_r_368\_ .edge-animation-slow{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 50s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-\_r_368\_ .edge-animation-fast{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 20s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-\_r_368\_ .error-icon{fill:rgb(48, 48, 48);}#chatgpt-mermaid-\_r_368\_ .error-text{fill:rgb(237, 237, 237);stroke:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_368\_ .edge-thickness-normal{stroke-width:1px;}#chatgpt-mermaid-\_r_368\_ .edge-thickness-thick{stroke-width:3.5px;}#chatgpt-mermaid-\_r_368\_ .edge-pattern-solid{stroke-dasharray:0;}#chatgpt-mermaid-\_r_368\_ .edge-thickness-invisible{stroke-width:0;fill:none;}#chatgpt-mermaid-\_r_368\_ .edge-pattern-dashed{stroke-dasharray:3;}#chatgpt-mermaid-\_r_368\_ .edge-pattern-dotted{stroke-dasharray:2;}#chatgpt-mermaid-\_r_368\_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-\_r_368\_ .marker.cross{stroke:rgb(175, 175, 175);}#chatgpt-mermaid-\_r_368\_ svg{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;}#chatgpt-mermaid-\_r_368\_ p{margin:0;}#chatgpt-mermaid-\_r_368\_ .label{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";color:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_368\_ .cluster-label text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_368\_ .cluster-label span{color:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_368\_ .cluster-label span p{background-color:transparent;}#chatgpt-mermaid-\_r_368\_ .label text,#chatgpt-mermaid-\_r_368\_ span{fill:rgb(237, 237, 237);color:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_368\_ .node rect,#chatgpt-mermaid-\_r_368\_ .node circle,#chatgpt-mermaid-\_r_368\_ .node ellipse,#chatgpt-mermaid-\_r_368\_ .node polygon,#chatgpt-mermaid-\_r_368\_ .node path{fill:rgb(9, 23, 44);stroke:rgb(31, 78, 148);stroke-width:1px;}#chatgpt-mermaid-\_r_368\_ .rough-node .label text,#chatgpt-mermaid-\_r_368\_ .node .label text,#chatgpt-mermaid-\_r_368\_ .image-shape .label,#chatgpt-mermaid-\_r_368\_ .icon-shape .label{text-anchor:middle;}#chatgpt-mermaid-\_r_368\_ .node .katex path{fill:#000;stroke:#000;stroke-width:1px;}#chatgpt-mermaid-\_r_368\_ .rough-node .label,#chatgpt-mermaid-\_r_368\_ .node .label,#chatgpt-mermaid-\_r_368\_ .image-shape .label,#chatgpt-mermaid-\_r_368\_ .icon-shape .label{text-align:center;}#chatgpt-mermaid-\_r_368\_ .node.clickable{cursor:pointer;}#chatgpt-mermaid-\_r_368\_ .root .anchor path{fill:rgb(175, 175, 175)!important;stroke-width:0;stroke:rgb(175, 175, 175);}#chatgpt-mermaid-\_r_368\_ .arrowheadPath{fill:rgb(175, 175, 175);}#chatgpt-mermaid-\_r_368\_ .edgePath .path{stroke:rgb(175, 175, 175);stroke-width:1px;}#chatgpt-mermaid-\_r_368\_ .flowchart-link{stroke:rgb(175, 175, 175);fill:none;}#chatgpt-mermaid-\_r_368\_ .edgeLabel{background-color:rgb(0, 0, 0);text-align:center;}#chatgpt-mermaid-\_r_368\_ .edgeLabel p{background-color:rgb(0, 0, 0);}#chatgpt-mermaid-\_r_368\_ .edgeLabel rect{opacity:0.5;background-color:rgb(0, 0, 0);fill:rgb(0, 0, 0);}#chatgpt-mermaid-\_r_368\_ .labelBkg{background-color:rgba(0, 0, 0, 0.5);}#chatgpt-mermaid-\_r_368\_ .cluster rect{fill:rgb(48, 48, 48);stroke:rgba(255, 255, 255, 0.15);stroke-width:1px;}#chatgpt-mermaid-\_r_368\_ .cluster text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_368\_ .cluster span{color:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_368\_ div.mermaidTooltip{position:absolute;text-align:center;max-width:200px;padding:2px;font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:12px;background:rgb(48, 48, 48);border:1px solid rgba(255, 255, 255, 0.15);border-radius:2px;pointer-events:none;z-index:100;}#chatgpt-mermaid-\_r_368\_ .flowchartTitleText{text-anchor:middle;font-size:18px;fill:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_368\_ rect.text{fill:none;stroke-width:0;}#chatgpt-mermaid-\_r_368\_ .icon-shape,#chatgpt-mermaid-\_r_368\_ .image-shape{background-color:rgb(0, 0, 0);text-align:center;}#chatgpt-mermaid-\_r_368\_ .icon-shape p,#chatgpt-mermaid-\_r_368\_ .image-shape p{background-color:rgb(0, 0, 0);padding:2px;}#chatgpt-mermaid-\_r_368\_ .icon-shape .label rect,#chatgpt-mermaid-\_r_368\_ .image-shape .label rect{opacity:0.5;background-color:rgb(0, 0, 0);fill:rgb(0, 0, 0);}#chatgpt-mermaid-\_r_368\_ .label-icon{display:inline-block;height:1em;overflow:visible;vertical-align:-0.125em;}#chatgpt-mermaid-\_r_368\_ .node .label-icon path{fill:currentColor;stroke:revert;stroke-width:revert;}#chatgpt-mermaid-\_r_368\_ .node .neo-node{stroke:rgb(31, 78, 148);}#chatgpt-mermaid-\_r_368\_ [data-look="neo"].node rect,#chatgpt-mermaid-\_r_368\_ [data-look="neo"].cluster rect,#chatgpt-mermaid-\_r_368\_ [data-look="neo"].node polygon{stroke:url(#chatgpt-mermaid-\_r_368\_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_368\_ [data-look="neo"].swimlane.cluster rect{filter:none;}#chatgpt-mermaid-\_r_368\_ [data-look="neo"].node path{stroke:url(#chatgpt-mermaid-\_r_368\_-gradient);stroke-width:1px;}#chatgpt-mermaid-\_r_368\_ [data-look="neo"].node .outer-path{filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_368\_ [data-look="neo"].node .neo-line path{stroke:rgb(31, 78, 148);filter:none;}#chatgpt-mermaid-\_r_368\_ [data-look="neo"].node circle{stroke:url(#chatgpt-mermaid-\_r_368\_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_368\_ [data-look="neo"].node circle .state-start{fill:#000000;}#chatgpt-mermaid-\_r_368\_ [data-look="neo"].icon-shape .icon{fill:url(#chatgpt-mermaid-\_r_368\_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_368\_ [data-look="neo"].icon-shape .icon-neo path{stroke:url(#chatgpt-mermaid-\_r_368\_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_368\_ .node text{font-size:14px;font-weight:600;letter-spacing:normal;fill:rgb(153, 206, 255);}#chatgpt-mermaid-\_r_368\_ .edgeLabels text{font-size:13px;font-weight:600;letter-spacing:-0.08px;fill:rgb(153, 206, 255);}#chatgpt-mermaid-\_r_368\_ .node tspan[font-weight="normal"],#chatgpt-mermaid-\_r_368\_ .edgeLabels tspan[font-weight="normal"]{font-weight:600;}#chatgpt-mermaid-\_r_368\_ .edgeLabel .label rect{opacity:1;rx:13px;ry:13px;fill:rgb(0, 14, 26);stroke:rgb(26, 62, 95);stroke-width:1px;}#chatgpt-mermaid-\_r_368\_ .node rect,#chatgpt-mermaid-\_r_368\_ .node circle,#chatgpt-mermaid-\_r_368\_ .node ellipse,#chatgpt-mermaid-\_r_368\_ .node polygon,#chatgpt-mermaid-\_r_368\_ .node path{fill:rgb(0, 40, 77);stroke:rgba(255, 255, 255, 0.1);stroke-width:1px;}#chatgpt-mermaid-\_r_368\_ .node rect{rx:16px;ry:16px;}#chatgpt-mermaid-\_r_368\_ .mermaid-decision .label-container{fill:rgb(0, 14, 26);stroke:rgb(26, 62, 95);stroke-dasharray:2,2;}#chatgpt-mermaid-\_r_368\_ .edgePaths .flowchart-link{stroke:rgb(175, 175, 175);stroke-width:1px;stroke-linecap:round;stroke-linejoin:round;}#chatgpt-mermaid-\_r_368\_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-\_r_368\_ :root{--mermaid-font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";}React Native Expo AppAPI BackendLocal SQLite StoragePush NotificationsAuthenticationPostgreSQL DatabaseImage StorageAI ServiceSocket.IO Chat

### Why this architecture?

- PostgreSQL provides reliable relationships between users, routines, daily records, expenses, and groups.
- Prisma makes database queries and migrations easier to manage.
- Socket.IO supports real-time messaging.
- SQLite can support offline activity recording.
- TanStack Query manages API data and caching.
- Expo Notifications handles reminders.
- AI requests should go through the backend so API credentials are not exposed in the mobile app.

## 7. Database modules and entities

Keep the database modular. Don't store all daily information in one large JSON field.

Recommended entities:

| Module           | Database entities                             |
| ---------------- | --------------------------------------------- |
| Users            | User, UserSettings                            |
| Routines         | Routine, RoutineActivity                      |
| Daily activities | DailyActivity, ActivityCompletion             |
| Activity details | ActivityNote, ActivityPhoto                   |
| Mood             | DailyMood, MoodEmotion                        |
| Journal          | JournalEntry, JournalPhoto                    |
| Expenses         | Expense, ExpenseCategory                      |
| Groups           | ChatGroup, GroupMember, GroupInvitation       |
| Chat             | Message, MessageAttachment, MessageReaction   |
| Calendar         | DailySummary                                  |
| Notifications    | Notification, Reminder                        |
| AI               | AIConversation, AIMessage, AIGeneratedSummary |

### Important database relationship

\#chatgpt-mermaid-\_r_36f\_{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;fill:rgb(237, 237, 237);}@keyframes edge-animation-frame{from{stroke-dashoffset:0;}}@keyframes dash{to{stroke-dashoffset:0;}}#chatgpt-mermaid-\_r_36f\_ .edge-animation-slow{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 50s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-\_r_36f\_ .edge-animation-fast{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 20s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-\_r_36f\_ .error-icon{fill:rgb(48, 48, 48);}#chatgpt-mermaid-\_r_36f\_ .error-text{fill:rgb(237, 237, 237);stroke:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_36f\_ .edge-thickness-normal{stroke-width:1px;}#chatgpt-mermaid-\_r_36f\_ .edge-thickness-thick{stroke-width:3.5px;}#chatgpt-mermaid-\_r_36f\_ .edge-pattern-solid{stroke-dasharray:0;}#chatgpt-mermaid-\_r_36f\_ .edge-thickness-invisible{stroke-width:0;fill:none;}#chatgpt-mermaid-\_r_36f\_ .edge-pattern-dashed{stroke-dasharray:3;}#chatgpt-mermaid-\_r_36f\_ .edge-pattern-dotted{stroke-dasharray:2;}#chatgpt-mermaid-\_r_36f\_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-\_r_36f\_ .marker.cross{stroke:rgb(175, 175, 175);}#chatgpt-mermaid-\_r_36f\_ svg{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;}#chatgpt-mermaid-\_r_36f\_ p{margin:0;}#chatgpt-mermaid-\_r_36f\_ .entityBox{fill:rgb(9, 23, 44);stroke:rgb(31, 78, 148);}#chatgpt-mermaid-\_r_36f\_ .relationshipLabelBox{fill:rgb(48, 48, 48);opacity:0.7;background-color:rgb(48, 48, 48);}#chatgpt-mermaid-\_r_36f\_ .relationshipLabelBox rect{opacity:0.5;}#chatgpt-mermaid-\_r_36f\_ .labelBkg{background-color:rgba(48, 48, 48, 0.5);}#chatgpt-mermaid-\_r_36f\_ .edgeLabel{background-color:rgb(0, 0, 0);}#chatgpt-mermaid-\_r_36f\_ .edgeLabel .label rect{fill:rgb(0, 0, 0);}#chatgpt-mermaid-\_r_36f\_ .edgeLabel .label text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_36f\_ .edgeLabel .label{fill:rgb(31, 78, 148);font-size:14px;}#chatgpt-mermaid-\_r_36f\_ .label{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";color:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_36f\_ .edge-pattern-dashed{stroke-dasharray:8,8;}#chatgpt-mermaid-\_r_36f\_ .node rect,#chatgpt-mermaid-\_r_36f\_ .node circle,#chatgpt-mermaid-\_r_36f\_ .node ellipse,#chatgpt-mermaid-\_r_36f\_ .node polygon{fill:rgb(9, 23, 44);stroke:rgb(31, 78, 148);stroke-width:1px;}#chatgpt-mermaid-\_r_36f\_ .relationshipLine{stroke:rgb(175, 175, 175);stroke-width:1px;fill:none;}#chatgpt-mermaid-\_r_36f\_ .marker{fill:none!important;stroke:rgb(175, 175, 175)!important;stroke-width:1;}#chatgpt-mermaid-\_r_36f\_ [data-look=neo].labelBkg{background-color:rgba(48, 48, 48, 0.5);}#chatgpt-mermaid-\_r_36f\_ .node .neo-node{stroke:rgb(31, 78, 148);}#chatgpt-mermaid-\_r_36f\_ [data-look="neo"].node rect,#chatgpt-mermaid-\_r_36f\_ [data-look="neo"].cluster rect,#chatgpt-mermaid-\_r_36f\_ [data-look="neo"].node polygon{stroke:url(#chatgpt-mermaid-\_r_36f\_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_36f\_ [data-look="neo"].swimlane.cluster rect{filter:none;}#chatgpt-mermaid-\_r_36f\_ [data-look="neo"].node path{stroke:url(#chatgpt-mermaid-\_r_36f\_-gradient);stroke-width:1px;}#chatgpt-mermaid-\_r_36f\_ [data-look="neo"].node .outer-path{filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_36f\_ [data-look="neo"].node .neo-line path{stroke:rgb(31, 78, 148);filter:none;}#chatgpt-mermaid-\_r_36f\_ [data-look="neo"].node circle{stroke:url(#chatgpt-mermaid-\_r_36f\_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_36f\_ [data-look="neo"].node circle .state-start{fill:#000000;}#chatgpt-mermaid-\_r_36f\_ [data-look="neo"].icon-shape .icon{fill:url(#chatgpt-mermaid-\_r_36f\_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_36f\_ [data-look="neo"].icon-shape .icon-neo path{stroke:url(#chatgpt-mermaid-\_r_36f\_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_36f\_ :root{--mermaid-font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";}USERROUTINEROUTINE_ACTIVITYDAILY_ACTIVITYACTIVITY_COMPLETIONACTIVITY_NOTEACTIVITY_PHOTODAILY_MOODJOURNAL_ENTRYEXPENSECHAT_GROUPGROUP_MEMBERMESSAGEcreatescontainsownsgeneratestrackshashasrecordswritesrecordscreatescontainscontains

### Critical data rules

1. A routine is a reusable template.
2. A daily activity is a date-specific instance.
3. Completion history must never be overwritten when a routine changes.
4. Each activity must have an independent status.
5. A missed reason must be stored with the specific activity and date.
6. Journal, mood, and expenses should be independently editable.
7. Photos should be stored in external object storage, not directly in PostgreSQL.
8. Each private group's membership must be checked on every protected chat operation.
9. Use the user's timezone to generate daily activity instances and calculate reminders.
10. Store timestamps consistently and preserve the user's local activity date.

# 8. Backend API module planning

Keep your API routes organized by feature.

| Module         | Suggested API routes                                     |
| -------------- | -------------------------------------------------------- |
| Authentication | `/auth/register`, `/auth/login`, `/auth/logout`          |
| Routines       | `/routines`, `/routines/:id`, `/routines/:id/activities` |
| My Day         | `/daily-activities/:date`                                |
| Completion     | `/activities/:id/complete`, `/activities/:id/miss`       |
| Notes/photos   | `/activities/:id/notes`, `/activities/:id/photos`        |
| Journal        | `/journal`, `/journal/:id`                               |
| Mood           | `/moods`, `/moods/history`                               |
| Expenses       | `/expenses`, `/expenses/reports`                         |
| Calendar       | `/calendar/:month`                                       |
| Daily Review   | `/daily-review/:date`                                    |
| Groups         | `/groups`, `/groups/:id/members`                         |
| Chat           | `/groups/:id/messages`                                   |
| AI             | `/ai/daily-summary`, `/ai/weekly-insights`               |
| Settings       | `/settings`, `/settings/theme`                           |

Use WebSockets for real-time chat messages rather than repeatedly polling the messages API.

# 9. Implementation roadmap

I would not build all these features simultaneously. Build them in phases so your AI coding agent can maintain the existing application without breaking existing screens.

Phase 1 – Foundation

Priority 1

- Review existing codebase and designs.
- Set up reusable theme system.
- Finalize navigation.
- Authentication and user profile.
- Database schema and API foundation.\


  Phase 2 – Daily Routine
- Create recurring routines.
- Generate daily activity records.
- Complete and miss activities.
- Record missed reasons.
- Add activity notes and photos.
- Add one-time activities.
- Notifications and reminders.\


  Phase 3 – Personal Tracking
- Mood tracking.
- Journal.
- Daily expenses.
- Calendar and history.
- Daily review.\


  Phase 4 – Social Features
- Create private groups.
- Invite and manage members.
- Real-time personal chat.
- Image and attachment sharing.
- Group privacy and permissions.\


  Phase 5 – AI & Insights
- AI daily summary.
- Weekly and monthly insights.
- Missed routine analysis.
- Expense insights.
- Tomorrow's suggestions.\


  Phase 6 – Finalization
- Offline support and synchronization.
- Light/dark theme testing.
- Performance optimization.
- Security and privacy testing.
- Android and iOS testing.

# 10. Full AI development prompt

This is the prompt I recommend giving to your AI coding agent (Cursor, Antigravity, Claude Code, or another coding assistant).

It instructs the AI to inspect your existing application and extend it instead of unnecessarily rebuilding everything.

# Project: Daily Life Management App – Complete Feature Implementation

## 1. Project Objective

I am developing a Daily Life Management application using React Native, Expo, and TypeScript.

The primary objective is to allow users to manage their everyday activities, recurring routines, habits, mood, personal journal, expenses, and private group conversations.

This is not a simple To-Do application. It should work as a complete personal daily-life tracking system.

The application should help users understand:

- What they planned to do.
- What they actually completed.
- What they missed.
- Why they missed particular activities.
- How they felt during the day.
- How much money they spent.
- What happened throughout the day.
- How they can improve their next day.

## 2. Important Development Instructions

Before making any changes:

1. Inspect the complete existing project structure.
2. Understand the current mobile framework, backend, database, navigation, API services, and authentication.
3. Review all existing screens and designs.
4. Identify reusable components.
5. Understand existing theme colors, typography, spacing, and design conventions.
6. Identify incomplete modules and existing bugs.
7. Prepare a module-wise implementation plan.

IMPORTANT:

- Do not rebuild the application from scratch.
- Do not replace existing designs unnecessarily.
- Preserve existing working functionality.
- Follow the current project's actual technology stack.
- Reuse existing components and API services.
- Do not introduce unnecessary dependencies.
- Do not use mock data as production functionality.
- Never modify production backend configuration without reviewing the impact.

## 3. Core Modules

### Module A: Daily Routine Management

Implement reusable daily routine templates.

Users should be able to:

- Create daily activities.
- Edit and delete activities.
- Set activity start and end times.
- Configure recurring schedules.
- Set weekday-specific routines.
- Set weekend routines.
- Add reminders.
- Add activity categories.
- Configure activity icons and colors.
- Reorder activities.
- Pause or resume routines.

Example routine:

- Wake up: 7–8 AM
- Breakfast: 9 AM
- Detox water: 10 AM–1 PM
- Lunch: 1–2 PM
- Tea time: 3 PM
- Snacks: 5 PM
- Dinner: 8 PM
- Kitchen work: 8–9 PM
- Family time: 9–10 PM
- Daily update: Flexible

### Module B: Daily Activity Tracking

Generate date-specific activity records from routine templates.

Each daily activity must support:

- Pending
- Completed
- Missed
- Skipped
- Rescheduled

Allow users to complete activities even after their scheduled time.

Do not automatically mark an activity as missed simply because its scheduled time has passed.

When completing an activity, support:

- Actual completion time.
- Personal notes.
- Multiple photo attachments.
- Optional location.
- Related expense.
- Additional details.

When an activity is missed, ask for a reason.

Suggested reasons:

- Forgot.
- Busy with work.
- Not feeling well.
- Unexpected work.
- Time management issue.
- Other.

Allow custom explanations.

Maintain a complete historical record.

### Module C: Additional Daily Activities

Allow users to add activities that are not part of their recurring routines.

Examples:

- Shopping.
- Meeting friends.
- Family visits.
- Doctor appointments.
- Special events.

These activities should only be added to their selected dates and must not automatically change recurring routines.

### Module D: Mood Tracker

Implement daily mood tracking.

Mood options:

- Great.
- Good.
- Okay.
- Low.
- Bad.

Allow additional emotion tags, descriptions, and photos.

Provide mood history, calendar indicators, and weekly/monthly mood charts.

### Module E: Journal

Implement a personal journal.

Features:

- Create journal entries.
- Edit and delete entries.
- Attach multiple photos.
- Save drafts.
- Search previous entries.
- Organize entries by date.
- Add daily reflections.
- Support multiple entries per day.

Suggested sections:

- What happened today?
- Best part of the day.
- What did I learn?
- What could be better?
- What am I grateful for?

Journal entries must remain private by default.

### Module F: Expense Tracking

Implement a complete expense tracker.

Fields:

- Expense title.
- Amount.
- Currency.
- Category.
- Payment method.
- Date.
- Time.
- Notes.
- Receipt attachment.
- Related daily activity.

Categories:

- Food.
- Shopping.
- Travel.
- Household.
- Health.
- Entertainment.
- Bills.
- Other.

Provide daily, weekly, and monthly expense reports.

Do not force an expense to be connected to an activity.

### Module G: Calendar and Daily History

Implement a monthly calendar.

Show indicators for:

- Completed activities.
- Missed activities.
- Mood.
- Expenses.
- Journal entries.

When a user selects a date, display the complete daily record.

Allow users to navigate between previous and upcoming dates.

### Module H: Daily Review

Create a daily summary screen.

Show:

- Total scheduled activities.
- Completed activities.
- Missed activities.
- Skipped activities.
- Pending activities.
- Total expenses.
- Daily mood.
- Journal summary.
- Additional activities.

Allow users to write their daily reflection.

### Module I: Private Groups and Chat

Implement private personal groups.

Group functionality:

- Create group.
- Edit group name and description.
- Upload group image.
- Invite users.
- Accept or reject invitations.
- Manage members.
- Assign group administrators.
- Remove members.
- Leave groups.
- Delete groups.

Chat functionality:

- Real-time text messages.
- Image attachments.
- Video attachments.
- Message replies.
- Reactions.
- Message deletion.
- Read receipts.
- Group notifications.

All groups must be private by default.

Only authorized group members can access messages.

Do not automatically share personal routines, expenses, moods, or journal entries with groups.

Implement proper authorization and secure attachment access.

### Module J: AI Personal Assistant

Integrate an AI assistant through the backend.

AI functionality:

- Generate daily summaries.
- Generate weekly summaries.
- Generate monthly insights.
- Identify recurring missed activities.
- Suggest routine improvements.
- Summarize expenses.
- Assist with journal writing.
- Suggest tomorrow's schedule.

AI must only use actual user records.

Never invent missing information or automatically modify user routines.

Require user approval before applying suggestions.

## 4. UI/UX and Theme Requirements

The application already has an existing design.

First inspect and understand that design before implementing new screens.

Maintain a consistent visual language across all modules.

Requirements:

- Reusable UI components.
- Consistent typography.
- Consistent spacing.
- Consistent border radius.
- Consistent icons.
- Light theme.
- Dark theme.
- System theme.
- Configurable accent color.
- Responsive layouts.
- Accessible touch targets.
- Skeleton loading.
- Empty states.
- Error states.
- Confirmation dialogs.
- Bottom sheets for quick actions.

Avoid redesigning existing screens without a functional or UX reason.

Make the daily activity completion process extremely simple.

## 5. Technical Requirements

Follow the existing project architecture.

Preferred architecture:

- React Native.
- Expo.
- TypeScript.
- Expo Router.
- TanStack Query.
- Zustand where necessary.
- Node.js backend.
- PostgreSQL.
- Prisma ORM.
- Firebase Authentication or the existing authentication system.
- Expo Notifications.
- Socket.IO for real-time chat.
- Secure external image storage.
- Gemini or OpenAI through a secure backend integration.

Do not expose AI API keys or other secret credentials in the mobile application.

## 6. Database Requirements

Keep modules logically separated.

Create appropriate entities for:

- Users.
- User settings.
- Routines.
- Routine activities.
- Daily activities.
- Activity completions.
- Activity notes.
- Activity photos.
- Daily moods.
- Mood emotions.
- Journal entries.
- Journal photos.
- Expenses.
- Expense categories.
- Chat groups.
- Group members.
- Group invitations.
- Messages.
- Message attachments.
- Message reactions.
- Notifications.
- AI conversations.
- AI summaries.

Maintain correct relationships and historical data.

Routine changes must not overwrite previously completed activities.

Use proper date and timezone handling.

## 7. API Requirements

Organize backend routes by module.

Provide:

- Authentication APIs.
- Routine APIs.
- Daily activity APIs.
- Activity completion APIs.
- Activity notes and photos APIs.
- Mood APIs.
- Journal APIs.
- Expense APIs.
- Calendar APIs.
- Daily review APIs.
- Group APIs.
- Chat APIs.
- AI APIs.
- User settings APIs.

Validate incoming data and enforce authorization on every protected operation.

## 8. Offline Functionality

Where practical, allow users to:

- View today's activities offline.
- Complete activities offline.
- Save notes offline.
- Record expenses offline.
- Synchronize changes when connectivity returns.

Handle duplicate requests and synchronization conflicts safely.

## 9. Development Process

Implement the project in phases.

Phase 1: Audit the current codebase and finalize architecture.

Phase 2: Theme foundation, navigation, and daily routine management.

Phase 3: Daily activity tracking, completion, missed reasons, notes, and photos.

Phase 4: Mood, journal, and expenses.

Phase 5: Calendar, daily history, and reports.

Phase 6: Private groups and real-time chat.

Phase 7: AI assistant and insights.

Phase 8: Offline synchronization, testing, security, and optimization.

For each phase:

- Explain the implementation.
- List modified and new files.
- Create or update database migrations.
- Implement backend APIs.
- Connect frontend screens to real APIs.
- Add loading, empty, and error states.
- Test the complete user flow.
- Report any incomplete functionality.

Do not implement all modules in one uncontrolled change.

## 10. Final Acceptance Criteria

The application should allow a user to:

1. Create a recurring daily routine.
2. Automatically see their scheduled activities every day.
3. Complete an activity with notes and photos.
4. Mark an activity missed and record why.
5. Add activities outside their normal routine.
6. Track daily mood.
7. Maintain a personal journal.
8. Track every day's expenses.
9. Review previous days through a calendar.
10. Generate a daily report.
11. Create private groups and communicate with invited members.
12. Receive AI-generated daily and weekly insights.
13. Use the application in light and dark themes.
14. Access and record supported information offline.

Start by auditing the existing application and presenting a detailed implementation plan. Do not make destructive changes before the audit is complete.

# 11. My recommendation: What should you build first?

The biggest mistake would be starting with the chat and AI modules. Your main product value is the ability to record and understand everyday life.

I would prioritize the modules this way:

| Priority | Module                               | Reason                         |
| -------- | ------------------------------------ | ------------------------------ |
| 1        | Daily Routine                        | Core application functionality |
| 2        | Activity Completion & Missed Reasons | Main differentiator            |
| 3        | Journal & Photos                     | Personal daily memories        |
| 4        | Mood Tracker                         | Daily emotional reflection     |
| 5        | Expenses                             | Financial tracking             |
| 6        | Calendar & Reports                   | Historical insights            |
| 7        | Private Groups                       | Social functionality           |
| 8        | AI Assistant                         | Intelligent daily analysis     |

One important product decision: Treat each day as an independent personal record. A user should be able to open any previous date and reconstruct their day from their activities, notes, photos, mood, and expenses.

That is what will make this application more than a checklist app.

My suggested product identity is NURI – Your little world. It fits the personal, private, lifestyle-focused experience you are building.
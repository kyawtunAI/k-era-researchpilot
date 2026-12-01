# SUS Usability Test — Simple Guide

This is the **only** part that needs real people. Everything else is done.
Plan for about **15 minutes per person, 5 people** (3 is the minimum if you're short on time).

---

## What you need
- 5 people (classmates, friends, anyone who hasn't used the app before).
- A computer with the app running and logged in.
- The 2 sheets: `results/sheets/sus_questionnaire.csv` and `results/sheets/usability_tasks.csv`.

## Do this for EACH person (one at a time)

### 1. Give them a task (read it out, then stay quiet)
> "Please do this on your own: create a project, upload 2 PDF papers, generate the summaries,
> run research-gap detection, and open the report."

**Do not help them.** Struggling is part of what we measure. Just watch.

### 2. Time them
- Start a timer when they begin, stop when they finish.
- Write the minutes in `usability_tasks.csv` (the `task_completion_time_min` column, their row).

### 3. Give them the 10 SUS questions
They rate each from **1 = Strongly disagree** to **5 = Strongly agree**:

1. I think that I would like to use this system frequently
2. I found the system unnecessarily complex
3. I thought the system was easy to use
4. I think I would need the support of a technical person to use this system
5. I found the various functions in this system were well integrated
6. I thought there was too much inconsistency in this system
7. I would imagine most people would learn to use this system very quickly
8. I found the system very cumbersome to use
9. I felt very confident using the system
10. I needed to learn a lot of things before I could get going

Put their 10 numbers in `sus_questionnaire.csv`, in their column (`user_1`, `user_2`, …).
(The odd/even wording is intentional — you don't need to worry about it, the scorer handles it.)

### 4. Ask satisfaction
"Overall, how satisfied are you, 1 to 5?" → write it in `usability_tasks.csv`
(`satisfaction(1-5)` column).

---

## After all 5 people are done
Run one command:
```
cd backend
venv\Scripts\activate
python ../docs/eval/aggregate_human.py
```
It prints and saves the **SUS score (0–100)**, the mean task time, and mean satisfaction.

Then send me the result (or the filled CSVs) and I add it to the paper.

## How to read the SUS score (for context)
- **68 = average.** Above 68 is good; 80+ is excellent; below 68 means usability needs work.

## Tips
- One person at a time, quiet room.
- Same task for everyone.
- It's fine if someone can't finish — note where they got stuck; that's useful data too.

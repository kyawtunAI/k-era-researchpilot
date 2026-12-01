"""Objective, reproducible auto-grader: an answer is correct if it contains any of the
question's answer_key terms (case-insensitive substring). Used for the model comparison so
all models are graded the same way, with no human in the loop.
"""


def is_correct(answer: str, answer_key: list) -> bool:
    a = (answer or "").lower()
    return any(k.lower() in a for k in (answer_key or []))


def grade_answers(questions, answers_by_q):
    """questions: benchmark questions with answer_key; answers_by_q: {q_text: answer}.
    Returns (correct, total, per_question)."""
    correct, per = 0, []
    for it in questions:
        ans = answers_by_q.get(it["q"], "")
        ok = is_correct(ans, it.get("answer_key"))
        correct += ok
        per.append({"q": it["q"], "correct": ok})
    return correct, len(questions), per

import json
import unittest
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]


class RutaPracticeContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.script = (ROOT / "script.js").read_text(encoding="utf-8")
        cls.html = (ROOT / "index.html").read_text(encoding="utf-8")
        bank_source = (ROOT / "question-bank.js").read_text(encoding="utf-8-sig")
        bank_json = bank_source[bank_source.index("["):].rstrip(";\r\n ")
        cls.bank = json.loads(bank_json)

    def test_practice_can_filter_all_five_lesson_categories(self):
        self.assertIn('id="practice-category"', self.html)
        self.assertIn("categories.map((category)", self.script)
        self.assertEqual(
            Counter(item["category"] for item in self.bank),
            Counter({
                "Traffic rules": 13,
                "Right of way": 4,
                "Laws and penalties": 26,
                "Defensive driving": 11,
                "Road signs": 17,
            }),
        )

    def test_practice_and_exam_share_multiple_choice_question_generation(self):
        self.assertIn("createQuizQuestions(bank.filter", self.script)
        self.assertIn("questions: createQuizQuestions(bank, 60)", self.script)
        self.assertIn("function questionPrompt(item)", self.script)

    def test_practice_reveals_feedback_after_answer_and_has_no_timer(self):
        self.assertIn('role="status"', self.script)
        self.assertIn("question.selected = Number(button.dataset.answerIndex)", self.script)
        self.assertIn("practiceState.index += 1", self.script)
        self.assertIn('data-i18n="noTimer"', self.html)
        self.assertNotIn("createScenarioState", self.script)


if __name__ == "__main__":
    unittest.main()

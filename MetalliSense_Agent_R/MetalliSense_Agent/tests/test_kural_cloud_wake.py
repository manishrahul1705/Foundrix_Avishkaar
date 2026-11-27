import unittest

from app.copilot import wake_rules as t


class WakeRulesTests(unittest.TestCase):
    def test_first_word_rule(self):
        for text in ['குரல்','“குரல்,” அடுத்து','...KURAL!','குறள்.']:self.assertTrue(t.first_word_wake(text))
        for text in ['...இவ்வளவு குரல்','குரங்கு','coral','kuralish','']:self.assertFalse(t.first_word_wake(text))

    def test_unicode_matching(self):
        for text in ['குரல்','குறள்','KURAL!','say kural']:self.assertTrue(t.wake(text))
        for text in ['குரங்கு','coral','']:self.assertFalse(t.wake(text))

    def test_payload_fields(self):
        original = dict(t.FIELDS)
        self.assertEqual(t.payload_fields("v2"), original)
        self.assertIn("keyterms", original)
        self.assertEqual(t.payload_fields("v3"), {k: v for k, v in original.items() if k != "keyterms"})

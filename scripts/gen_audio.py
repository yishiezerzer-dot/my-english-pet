"""Generate the app's recorded voice clips with BlueTTS (fallback: Microsoft neural voices via edge-tts).

Usage (from the project folder):
    python -m venv .venv
    .venv\\Scripts\\python -m pip install edge-tts
    .venv\\Scripts\\python scripts\\gen_audio.py            # only new/changed lines
    .venv\\Scripts\\python scripts\\gen_audio.py --force    # regenerate everything

It scans src/ for Hebrew lines and English words, writes MP3s to public/audio/
(he/<key>.mp3, words/<slug>.mp3, letters/<l>.mp3) and public/audio/manifest.json.
Files in public/audio/phonemes/ are never touched: record those yourself (see README).
"""
import asyncio, json, os, re, subprocess, sys, tempfile
from pathlib import Path

import edge_tts

# BlueTTS (https://github.com/maxmelichov/BlueTTS) is used when its folder exists: Hebrew "maya", English "noa".
# Without it, the edge-tts voices below. Set BLUETTS_DIR if BlueTTS is not next to this project.
BLUETTS = Path(os.environ.get('BLUETTS_DIR', Path(__file__).resolve().parents[2] / 'BlueTTS'))
BLUE = {'he': ('maya', 1.0), 'en': ('noa', 0.9), 'letter': ('noa', 0.8)}  # voice, speed
HE_VOICE, HE_RATE = 'he-IL-HilaNeural', '-8%'
EN_VOICE, EN_RATE = 'en-US-AvaNeural', '-12%'
LETTER_RATE = '-20%'

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'src', ROOT / 'public' / 'audio'
HEB = re.compile(r'[֐-׿]')
STR = re.compile(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`")
EMOJI = re.compile(r'[\U0001F000-\U0001FFFF☀-➿️‍]')

# Pronunciation fixes: key text (exactly as in the code) -> what the voice should say.
NUM_M = {2: 'שניים', 3: 'שלושה', 4: 'ארבעה', 5: 'חמישה', 6: 'שישה', 7: 'שבעה', 8: 'שמונה', 9: 'תשעה', 10: 'עשרה',
         11: 'אחד עשר', 12: 'שנים עשר', 13: 'שלושה עשר', 14: 'ארבעה עשר', 15: 'חמישה עשר', 16: 'שישה עשר',
         17: 'שבעה עשר', 18: 'שמונה עשר', 19: 'תשעה עשר', 20: 'עשרים'}
SPOKEN: dict[str, str] = {}

# --- Hebrew pronunciation overrides (BlueTTS / RenikudPlus) ---
# The voice gets plain letters and guesses the vowels itself; it misreads these lines (e.g. אָדֹם as "adam",
# תִּלְמַד as "telamed"). Key: the line exactly as shown (with niqqud); value: a plain spelling it reads right
# (ktiv male, or a near-synonym where no spelling works). Each value was checked with the G2P.
SPOKEN.update({
    '(מִלַּת יָחִיד)': '(מילת יחיד)',
    'אֲנִי אוֹהֶבֶת רִבָּה.': 'אני אוהבת ריבה.',
    'אֲנִי מְלֻכְלֶכֶת. תִּרְחֲצִי אוֹתִי, בְּבַקָּשָׁה!': 'אני מלוכלכת. תרחצי אותי, בבקשה!',
    'אֲנִי רוֹאָה שׁוּעָל וְתַרְנְגֹלֶת.': 'אני רואה שועל ותרנגולת.',
    'אֲנִי שְׂבֵעָה. תּוֹדָה!': 'אני כבר לא רעבה. תודה!',
    'אֵיזוֹ מִלָּה נִגְמֶרֶת בַּצְּלִיל הַזֶּה?': 'איזו מילה נגמרת בצליל הזה?',
    'אָדֹם': 'אדום',
    'אָזְנַיִם': 'אוזניים',
    'אֹזֶן': 'אוזן',
    'אֹכֶל': 'אוכל',
    'בֶּלָה': 'בלה.',
    'בַּגִּנָּה קוֹטְפִים. הַקְשִׁיבִי כַּמָּה וּבְאֵיזֶה צֶבַע!': 'בגינה קוטפים. הקשיבי כמה ובאיזה צבע!',
    'בַּרְוָז': 'ברווז',
    'בֹּץ': 'בוץ',
    'בֹּקֶר טוֹב!': 'בוקר טוב!',
    'בֻּבָּה': 'בובה',
    'בּוֹאִי נְצַיֵּר אֶת הָאוֹת! הַתְחִילִי בַּנְּקֻדָּה הַיְּרֻקָּה וּלְכִי לְפִי הַחִצִּים.': 'בואי נצייר את האות! התחילי בנקדה הירוקה ולכי לפי החצים.',
    'בּוֹאִי נִקְרָא סִפּוּר! לַחֲצִי עַל מִלָּה כְּדֵי לִשְׁמֹעַ אוֹתָהּ.': 'בואי נקרא ספור! לחצי על מילה כדי לשמוע אותה.',
    'בּוֹאִי נָשִׁיר אֶת הָאָלֶף־בֵּית בְּאַנְגְּלִית! הַקְשִׁיבִי וְהִסְתַּכְּלִי.': 'בואי נשיר את האלף בית, באנגלית! הקשיבי והסתכלי.',
    'גְּלִימָה כְּתֻמָּה': 'גלימה כתומה',
    'גְּלִימָה כְּתֻמָּה!': 'גלימה כתומה!',
    'גִּנָּה': 'גינה',
    'גַּרְבַּיִם': 'גרביים',
    'דֶּלֶת': 'הדלת',
    'דֻּבִּי': 'דובי',
    'הִגִּיעַ זְמַן מְסִבָּה!': 'הגיע זמן מסיבה!',
    'הִיא אוֹהֶבֶת לִקְפֹּץ.': 'היא אוהבת לקפוץ.',
    'הִנֵּה אוֹת חֲדָשָׁה! לַחֲצִי עַל כָּל חֵלֶק כְּדֵי לִשְׁמֹעַ אוֹתוֹ.': 'הנה אות חדשה! לחצי על כל חלק כדי לשמוע אותו.',
    'הַגְדָּרוֹת (לְהַחֲזִיק 2 שְׁנִיּוֹת)': 'הגדרות (להחזיק שתי שניות)',
    'הַחְלָפַת יַלְדָּה': 'החלפה של ילדה',
    'הַחֲזִיר אוֹהֵב אֶת הַבֹּץ.': 'החזיר אוהב את הבוץ.',
    'הַחֲזִיר בַּבֹּץ.': 'החזיר בבוץ.',
    'הַכּוֹבַע שֶׁלִּי אָדֹם.': 'הכובע שלי אדום.',
    'הַמִּלָּה': 'המילה',
    'הַנְּמָלִים אוֹהֲבוֹת רִבָּה.': 'הנמלים אוהבות ריבה.',
    'הַפְּרִיט הַזֶּה נִפְתָּח בְּשָׁלָב גָּבוֹהַּ יוֹתֵר. כָּל שִׁעוּר מְקַדֵּם אוֹתָךְ!': 'הדבר הזה נפתח בשלב גבוה יותר. כל שיעור מקדם אותך!',
    'הַפְכִי שְׁנֵי קְלָפִים, וּמִצְאִי מִלָּה וּתְמוּנָה שֶׁמַּתְאִימוֹת!': 'הפכי שני קלפים, ותמצאי מילה ותמונה שמתאימות!',
    'הַשִּׁעוּר שֶׁל הַיּוֹם': 'השיעור של היום',
    'הַשּׁוּעָל וְהַתַּרְנְגֹלֶת': 'השועל והתרנגולת',
    'הַשּׁוּעָל עָצוּב. הַתַּרְנְגֹלֶת לֹא.': 'השועל עצוב. התרנגולת לא.',
    'הַתַּרְנְגֹלֶת בַּלּוּל.': 'התרנגולת בלול.',
    'הַתַּרְנְגֹלֶת יְכוֹלָה לָרוּץ!': 'התרנגולת יכולה לרוץ!',
    'הָאוֹטוֹבּוּס גָּדוֹל וְאָדֹם.': 'האוטובוס גדול ואדום.',
    'הָאוֹטוֹבּוּס הָאָדֹם': 'האוטובוס האדום',
    'הָרִבָּה בְּתוֹךְ סִיר.': 'הריבא בתוך סיר.',
    'וַאוּ! שְׁלוֹשָׁה כּוֹכָבִים! סִיַּמְתְּ אֶת הַשִּׁעוּר!': 'וואו! שלושה כוכבים! סימת את השיעור!',
    'וָרֹד': 'ורוד',
    'זְרוֹעַ': 'הזרוע',
    'זִכָּרוֹן מִלִּים': 'זיכרון מלים',
    'זֶה אָדֹם.': 'זה אדום.',
    'זֶה בַּקֻּפְסָה.': 'זה בקופסה.',
    'זוֹ הָאַרְנָבוֹנֶת שֶׁלָּךְ! הִיא תִּלְמַד אִתָּךְ אַנְגְּלִית. בַּחֲרִי לָהּ צֶבַע וְשֵׁם.': 'זו הארנבונת שלך! היא תלמד איתך אנגלית. בחרי לה צבע ושם.',
    'זוֹ חַיַּת הַמַּחְמָד שֶׁלִּי.': 'זו חיית המחמד שלי.',
    'זוֹ מִלָּה שֶׁזּוֹכְרִים בְּעַל פֶּה. הִסְתַּכְּלִי עָלֶיהָ טוֹב!': 'זו מילה שזוכרים בעל פה. הסתכלי עליה טוב!',
    'זוֹ קֻפְסָה.': 'זו קופסה.',
    'חֶרֶק': 'חרק קטן',
    'חַבְּרִי כָּל אוֹת גְּדוֹלָה לָאוֹת הַקְּטַנָּה שֶׁלָּהּ.': 'תחברי כל אות גדולה לאות הקטנה שלה.',
    'חֻלְדָּה': 'חולדה',
    'חֻלְצָה': 'חולצה',
    'חֻלְצָה יְרֻקָּה': 'חולצה ירוקה',
    'חֻלְצָה יְרֻקָּה!': 'חולצה ירוקה!',
    'חוּם': 'צבע חום',
    'יֵשׁ לִי עֵט וְתִיק.': 'יש לי עט וגם תיק.',
    'יֵשׁ לָהּ כּוֹבַע אָדֹם.': 'יש לה כובע אדום.',
    'יָרֹק': 'ירוק',
    'יוֹ-יוֹ': 'יו יו',
    'כְּמוֹ אִ קְצָרָה': 'כמו אי קצרה',
    'כְּמוֹ אֶ': 'כמו בתחילת אגוז',
    'כְּמוֹ ו׳ עִם שְׂפָתַיִם עֲגֻלּוֹת': 'כמו ו׳ עם שפתיים עגולות',
    'כְּמוֹ פ': 'כמו ף',
    'כְּמוֹ קְס, בְּסוֹף הַמִּלָּה': 'כמו קס, בסוף המילה',
    'כִּמְעַט! אֵיזוֹ מִלָּה בָּאָה עַכְשָׁו?': 'כמעט! איזו מילה באה עכשו?',
    'כִּמְעַט! אֶפְשָׁר לַחֲזֹר לַסִּפּוּר וּלְחַפֵּשׂ.': 'כמעט! אפשר לחזור לסיפור, ולחפש.',
    'כָּחֹל': 'כחול',
    'כָּל הַכָּבוֹד! סִיַּמְתְּ אֶת הַשִּׁעוּר שֶׁל הַיּוֹם. רוֹצָה לְשַׂחֵק אִתִּי?': 'כל הכבוד! סימת את השיעור של היום. רוצה לשחק אתי?',
    'כָּל הַכָּבוֹד! סִיַּמְתְּ אֶת הַשִּׁעוּר!': 'כל הכבוד! סימת את השיעור!',
    'כָּתֹם': 'כתום',
    'כּוֹבַע אָדֹם': 'כובע אדום',
    'כּוֹבַע אָדֹם!': 'כובע אדום!',
    'לְכִי לִישֹׁן.': 'לכי לישון.',
    'לְסַדֵּר': 'לקשט',
    'לִישֹׁן': 'לישון',
    'לִמְחֹא כַּפַּיִם': 'למחוא כפיים',
    'לִקְפֹּץ': 'לקפוץ',
    'לִקְרֹא': 'לקרוא',
    'לִרְחֹץ': 'לרחוץ',
    'לִרְקֹד': 'לרקוד',
    'לִשְׁמֹעַ שׁוּב': 'לשמוע שוב',
    'לֵךְ לִישֹׁן, חֲזִיר גָּדוֹל!': 'לך לישון, חזיר גדול!',
    'לֵךְ לִישֹׁן, חֲזַרְזִיר.': 'לך לישון, חזרזיר.',
    'לֶאֱכֹל': 'לאכול',
    'לַחֲצִי עַל הָאוֹת שֶׁעוֹשָׂה אֶת הַצְּלִיל הַזֶּה.': 'לחצי על האות שיוצרת את הצליל הזה.',
    'לַחֲצִי עַל הָאוֹתִיּוֹת לְפִי הַסֵּדֶר שֶׁל הָאָלֶף־בֵּית.': 'לחצי על האותיות לפי הסדר של האלף בית.',
    'לָלֶכֶת / לִנְסֹעַ': 'ללכת / לנסוע',
    'לָצֵאת מֵהַשִּׁעוּר? הַכּוֹכָבִים שֶׁל הַשִּׁעוּר הַזֶּה לֹא יִשָּׁמְרוּ.': 'לצאת מהשיעור? הכוכבים של השיעור הזה לא יישמרו.',
    'מְאַוְרֵר': 'מאוורר',
    'מְלֻכְלֶכֶת': 'מלוכלכת',
    'מְצֻיָּן!': 'מצוין!',
    'מִטָּה': 'מיטה',
    'מִימִי': 'מימי!',
    'מִשְׁקָפַיִם': 'משקפיים',
    'מִשְׁקָפַיִם סְגֻלִּים': 'משקפיים סגולים',
    'מִשְׁקָפַיִם סְגֻלִּים!': 'משקפיים סגולים!',
    'מִשְׂחָקִים': 'מישחקים',
    'מַפָּה': 'מפא',
    'מֹתֶן': 'מותן',
    'מֻשְׁלָם!': 'מושלם!',
    'נַסִּי לָלֶכֶת עַל הַקַּו הַמְּנֻקָּד, מֵהַנְּקֻדָּה הַיְּרֻקָּה.': 'נסי ללכת על הקו המנוקד, מהנקדה הירוקה.',
    'נַעֲלַיִם': 'נעליים',
    'נוּקִי': 'נו קי',
    'סִיַּמְתְּ אֶת הַשִּׁעוּר שֶׁל הַיּוֹם!': 'סימת את השיעור של היום!',
    'סִכָּה': 'סיכה',
    'סִפּוּרִים': 'סיפורים',
    'סָגֹל': 'סגול',
    'סֻכָּרִיָּה': 'סוכריה',
    'עֲיֵפָה': 'עייפה',
    'עִזְרִי לָאַרְנָבוֹנֶת לִקְפֹּץ לְפִי סֵדֶר הָאוֹתִיּוֹת. לַחֲצִי עַל הָאוֹת הַבָּאָה!': 'עזרי לארנבונת לקפוץ לפי סדר האותיות. לחצי על האות הבאה!',
    'עֶרְכָּה': 'ערכה.',
    'עַכְשָׁו הָאוֹת הַגְּדוֹלָה! הַתְחִילִי בַּנְּקֻדָּה הַיְּרֻקָּה וּלְכִי לְפִי הַחִצִּים.': 'עכשו האות הגדולה! התחילי בנקדה הירוקה ולכי לפי החצים.',
    'עַמּוּד קוֹדֵם': 'העמוד הקודם',
    'פְּעֻלּוֹת': 'פעולות',
    'פֶּה': 'הפה',
    'פַּפְּיוֹן וָרֹד': 'פפיון ורוד',
    'פַּפְּיוֹן וָרֹד!': 'פפיון ורוד!',
    'פָּנִים': 'פרצוף',
    'פּוֹפִּי': 'פופי!',
    'צַוָּאר': 'צוואר',
    'צָהֹב': 'צהוב',
    'צָעִיף כָּחֹל': 'צעיף כחול',
    'צָעִיף כָּחֹל!': 'צעיף כחול!',
    'צָרִיךְ עוֹד מַטְבְּעוֹת. אֶפְשָׁר לְהַרְוִיחַ בַּמִּשְׂחָקִים וּבַשִּׁעוּרִים!': 'צריך עוד מטבעות. אפשר להרוויח במשחקים ובשיעורים!',
    'קְפִיצוֹת בָּאָלֶף־בֵּית': 'קפיצות באלף בית',
    'קִרְאִי אֶת הַמִּלָּה וּבַחֲרִי אֶת הַתְּמוּנָה הַנְּכוֹנָה.': 'קראי את המילה ובחרי את התמונה הנכונה.',
    'קָצֶה': 'קצה.',
    'קֹדֶם נְסַיֵּם אֶת הַשִּׁעוּרִים שֶׁלִּפְנֵי זֶה, וְאָז נַגִּיעַ לְכָאן!': 'קדם נסיים את השיעורים שלפני זה, ואז נגיע לכאן!',
    'קֻפְסָה': 'קופסה',
    'קוֹף': 'הקוף',
    'קוֹרָל': 'קוראל',
    'קוּקִי': 'קוקי.',
    'רִבָּה': 'ריבה',
    'רוֹאָה': 'אני רואה',
    'שְׁתַּיִם': 'שתיים',
    'שְׂמֵחָה': 'אני שמחה',
    'שִׁיר הָאָלֶף־בֵּית': 'השיר של האלף בית',
    'שִׁמְעִי אֶת הַמִּלָּה וְלַחֲצִי עָלֶיהָ.': 'שמעי את המילה ולחצי עליה.',
    'שִׁמְעִי אֶת הַמִּלָּה וּבְנִי אוֹתָהּ מֵהָאוֹתִיּוֹת.': 'שמעי את המילה ובני אותה מהאותיות.',
    'שִׂימִי עָלַי אֶת הַגְּלִימָה הַכְּתֻמָּה!': 'שימי עלי את הגלימה הכתומה!',
    'שִׂימִי עָלַי אֶת הַחֻלְצָה הַיְּרֻקָּה!': 'שימי עלי את החולצה הירוקה!',
    'שִׂימִי עָלַי אֶת הַכּוֹבַע הָאָדֹם!': 'שימי עלי את הכובע האדום!',
    'שִׂימִי עָלַי אֶת הַמִּשְׁקָפַיִם הַסְּגֻלִּים!': 'שימי עלי את המשקפיים הסגולים!',
    'שִׂימִי עָלַי אֶת הַפַּפְּיוֹן הַוָּרֹד!': 'שימי עלי את הפפיון הוורוד!',
    'שִׂימִי עָלַי אֶת הַצָּעִיף הַכָּחֹל!': 'שימי עלי את הצעיף הכחול!',
    'שִׂימִי עָלַי אֶת הַשִּׂמְלָה הַצְּהֻבָּה!': 'שימי עלי את השמלה הצהובה!',
    'שִׂימִי עָלַי אֶת זֵר הַפְּרָחִים!': 'שימי עלי את הפרחים!',
    'שִׂמְלָה צְהֻבָּה': 'שמלה צהובה',
    'שִׂמְלָה צְהֻבָּה!': 'שמלה צהובה!',
    'שֵׂעָר': 'שיער',
    'שָׁחֹר': 'שחור',
    'שָׁלוֹם! אֲנִי בֶּלָה. בּוֹאִי נִלְמַד יַחַד!': 'שלום! קוראים לי בלה. בואי נלמד יחד!',
    'שָׁלוֹם! אֲנִי נוּקִי. בּוֹאִי נִלְמַד יַחַד!': 'שלום! אני נו קי. בואי נלמד יחד!',
    'שָׁלוֹם! אֲנִי סֻכָּרִיָּה. בּוֹאִי נִלְמַד יַחַד!': 'שלום! אני סוכריה. בואי נלמד יחד!',
    'שׁוּעָל רוֹאֶה אֶת הַתַּרְנְגֹלֶת.': 'שועל רואה את התרנגולת.',
    'תְּנִי לִי אֶת הַדֻּבִּי!': 'תני לי את הדובי!',
    'תְּנַגְּנִי בַּתֹּף!': 'תנגני בתוף!',
    'תִּקְטְפִי אַרְבָּעָה פְּרָחִים אֲדֻמִּים!': 'תקטפי ארבעה פרחים אדומים!',
    'תִּקְטְפִי אַרְבָּעָה פְּרָחִים וְרֻדִּים!': 'תקטפי ארבעה פרחים ורודים!',
    'תִּקְטְפִי אַרְבָּעָה פְּרָחִים כְּחֻלִּים!': 'תקטפי ארבעה פרחים כחולים!',
    'תִּקְטְפִי אַרְבָּעָה פְּרָחִים צְהֻבִּים!': 'תקטפי ארבעה פרחים צהובים!',
    'תִּקְטְפִי שְׁלוֹשָׁה פְּרָחִים אֲדֻמִּים!': 'תקטפי שלושה פרחים אדומים!',
    'תִּקְטְפִי שְׁלוֹשָׁה פְּרָחִים וְרֻדִּים!': 'תקטפי שלושה פרחים ורודים!',
    'תִּקְטְפִי שְׁלוֹשָׁה פְּרָחִים כְּחֻלִּים!': 'תקטפי שלושה פרחים כחולים!',
    'תִּקְטְפִי שְׁלוֹשָׁה פְּרָחִים סְגֻלִּים!': 'תקטפי שלושה פרחים סגולים!',
    'תִּקְטְפִי שְׁלוֹשָׁה פְּרָחִים צְהֻבִּים!': 'תקטפי שלושה פרחים צהובים!',
    'תִּקְטְפִי שְׁנֵי פְּרָחִים אֲדֻמִּים!': 'תקטפי שני פרחים אדומים!',
    'תִּקְטְפִי שְׁנֵי פְּרָחִים וְרֻדִּים!': 'תקטפי שני פרחים ורודים!',
    'תִּקְטְפִי שְׁנֵי פְּרָחִים כְּחֻלִּים!': 'תקטפי שני פרחים כחולים!',
    'תִּקְטְפִי שְׁנֵי פְּרָחִים סְגֻלִּים!': 'תקטפי שני פרחים סגולים!',
    'תִּקְטְפִי שְׁנֵי פְּרָחִים צְהֻבִּים!': 'תקטפי שני פרחים צהובים!',
    'תִּרְאִי אֶת הָאוֹטוֹבּוּס הָאָדֹם הַגָּדוֹל!': 'תראי את האוטובוס האדום הגדול!',
    'תִּרְחֲצִי אֶת הַיָּדַיִם שֶׁלִּי!': 'תרחצי את הידיים שלי!',
    'תִּרְחֲצִי אֶת הָאָזְנַיִם שֶׁלִּי!': 'תרחצי את האוזניים שלי!',
    'תִּרְחֲצִי אֶת כַּפּוֹת הָרַגְלַיִם שֶׁלִּי!': 'תרחצי את כפות הרגליים שלי!',
    'תַּרְנְגֹלֶת': 'תרנגולת',
    'תֹּף': 'תוף.',
})


def norm(t: str) -> str:
    return re.sub(r'\s+', ' ', t.strip())


# Exact pronunciations (IPA, as BlueTTS's Hebrew G2P writes it) for lines no spelling makes the voice read right.
# A SPOKEN value starting with 'ipa:' is sent to the voice as phonemes (see scripts/blue.py).
SPOKEN.update({k: 'ipa:' + v for k, v in {
    # letter-sound hints: the sound alone, not the letter with a vowel
    'כְּמוֹ בּ': 'kmˈo b', 'כְּמוֹ ג': 'kmˈo ɡ', 'כְּמוֹ ג׳': 'kmˈo dʒ', 'כְּמוֹ ד': 'kmˈo d', 'כְּמוֹ ה': 'kmˈo h',
    'כְּמוֹ ו': 'kmˈo v', 'כְּמוֹ ז': 'kmˈo z', 'כְּמוֹ ט': 'kmˈo t', 'כְּמוֹ י': 'kmˈo j', 'כְּמוֹ ל': 'kmˈo l',
    'כְּמוֹ מ': 'kmˈo m', 'כְּמוֹ נ': 'kmˈo n', 'כְּמוֹ ס': 'kmˈo s', 'כְּמוֹ פ': 'kmˈo f', 'כְּמוֹ פּ': 'kmˈo p',
    'כְּמוֹ ק': 'kmˈo k',
    'כְּמוֹ ו׳ עִם שְׂפָתַיִם עֲגֻלּוֹת': 'kmˈo w, ʔim sfatˈajim ʔaɡulˈot',
    'כְּמוֹ ק וְו׳ בְּיַחַד': 'kmˈo kw',
    'כְּמוֹ קְס, בְּסוֹף הַמִּלָּה': 'kmˈo ks, besˈof hamilˈa',
    'כְּמוֹ אֶ': 'kmˈo ʔe', 'כְּמוֹ אֶ פְּתוּחָה': 'kmˈo ʔe ptuχˈa', 'כְּמוֹ אִ קְצָרָה': 'kmˈo ʔi ktsaʁˈa',
    # words the G2P misreads in every spelling
    'קוּקִי': 'kˈuki', 'שָׁלוֹם! אֲנִי קוּקִי. בּוֹאִי נִלְמַד יַחַד!': 'ʃalˈom! ʔanˈi kˈuki. bˈoʔi nilmˈad jˈaχad!',
    'קוּרֵי עַכָּבִישׁ': 'kuʁˈej ʔakavˈiʃ', 'עֲטַלֵּף': 'ʔatalˈef', 'תְּמָנוּן': 'tmanˈun', 'מֹתֶן': 'mˈoten',
    'רִבָּה': 'ʁibˈa', 'הָרִבָּה בְּתוֹךְ סִיר.': 'haʁibˈa betˈoχ sˈiʁ.', 'בְּ / לְיַד': 'be, lejˈad',
}.items()})


NIQQUD = re.compile(r'[֑-ׇ]')


def he_key(t: str) -> str:  # must match heKey() in src/audio.ts: niqqud is ignored, so the voice can read the pointed text
    h = 0x811C9DC5
    for b in norm(NIQQUD.sub('', t)).encode('utf-8'):
        h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return f'{h:08x}'


def slug(t: str) -> str:  # must match enPart() in src/audio.ts
    return re.sub(r'[^a-z]+', '-', t.lower())


def sources() -> str:
    return '\n'.join(p.read_text(encoding='utf-8') for p in sorted(SRC.rglob('*.ts*')))


def str_list(code: str, name: str) -> list[str]:
    m = re.search(rf'export const {name}\b[^=]*=\s*\[(.*?)\]', code, re.S)
    return [a or b for a, b in re.findall(r"'([^']*)'|\"([^\"]*)\"", m.group(1))] if m else []


def hebrew_lines(code: str) -> set[str]:
    lines = set()
    for m in STR.finditer(code):
        s = next(g for g in m.groups() if g is not None)
        if HEB.search(s) and '${' not in s:
            lines.add(norm(s))
    # template lines built at runtime: a line whose only placeholders are the bunny's name is recorded for every name
    names = CONTENT['names']
    for m in re.finditer(r'sayHe\(`([^`]*\$\{[^`]*)`', code):
        t = m.group(1)
        holes = re.findall(r'\$\{([^}]*)\}', t)
        if all('name' in h.lower() for h in holes):
            for n in names:
                lines.add(norm(re.sub(r'\$\{[^}]*\}', n, t)))
        else:
            print('  ! dynamic Hebrew line not pre-recorded (uses device voice):', t)
    return {l for l in lines if len(EMOJI.sub('', l).strip()) > 1}


def english_lines(code: str) -> set[str]:
    out = set(CONTENT['en'])  # everything in src/content.ts
    for m in re.finditer(r"sayEn\(\s*(?:'([^'\n]+)'|\"([^\"\n]+)\")", code):  # plus literal lines in the screens
        out.add(m.group(1) or m.group(2))
    words = set()
    for t in out:  # sentence games let the child tap single words
        if ' ' in t:
            words.update(w for w in re.sub(r'[.!?,]', '', t).split())
    out |= words
    return {t for t in out if re.fullmatch(r"[A-Za-z][A-Za-z '.,!?-]*", t) and slug(t).strip('-')}


def letters(code: str) -> dict[str, str]:
    return CONTENT['letters']


# English words, letter names and bunny names straight from src/content.ts (Node runs the TypeScript directly)
CONTENT = json.loads(subprocess.run(['node', '--experimental-strip-types', '--no-warnings', str(ROOT / 'scripts' / 'dump_content.ts')],
                                    capture_output=True, text=True, encoding='utf-8', check=True, cwd=ROOT).stdout)


async def tts(text: str, voice: str, rate: str, path: Path, sem: asyncio.Semaphore):
    async with sem:
        for attempt in range(4):
            try:
                tmp = path.with_suffix('.tmp')
                await edge_tts.Communicate(text, voice, rate=rate).save(str(tmp))
                tmp.replace(path)
                return
            except Exception as e:  # network hiccups: retry
                if attempt == 3:
                    print('  ! failed:', path.name, text, e)
                await asyncio.sleep(1.5 * (attempt + 1))


async def main(force: bool, force_he: bool, force_en: bool):
    code = sources()
    jobs: list[tuple[str, str, Path]] = []  # (kind, text, path); kind is a key of BLUE
    want: dict[str, set[str]] = {'he': set(), 'words': set(), 'letters': set()}
    best: dict[str, str] = {}  # one clip per key: prefer the pointed (niqqud) spelling, the voice reads it more accurately
    for line in sorted(hebrew_lines(code)):
        k = he_key(line)
        if k not in best or (NIQQUD.search(line) and not NIQQUD.search(best[k])):
            best[k] = line
    for k, line in sorted(best.items()):
        f = f'{k}.mp3'; want['he'].add(f)
        jobs.append(('he', EMOJI.sub('', SPOKEN.get(line, line)).strip(), OUT / 'he' / f))
    for t in sorted(english_lines(code)):
        f = f'{slug(t)}.mp3'
        if f in want['words']:
            continue
        want['words'].add(f)
        jobs.append(('en', t, OUT / 'words' / f))
    for l, name in letters(code).items():
        f = f'{l}.mp3'; want['letters'].add(f)
        jobs.append(('letter', name, OUT / 'letters' / f))

    for d in want:
        (OUT / d).mkdir(parents=True, exist_ok=True)
        for old in (OUT / d).glob('*.mp3'):
            if old.name not in want[d]:
                old.unlink()  # line was removed/reworded in the code
    todo = [j for j in jobs if force or (force_he and j[0] == 'he') or (force_en and j[0] != 'he') or not j[2].exists()]
    print(f'{len(want["he"])} Hebrew lines, {len(want["words"])} English words, {len(want["letters"])} letter names; generating {len(todo)}')
    if (BLUETTS / 'bluev3_onnx').is_dir():
        if todo:
            with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8') as f:
                json.dump([[t, str(p), BLUE[k][0], 'he' if k == 'he' else 'en', BLUE[k][1]] for k, t, p in todo], f, ensure_ascii=False)
            subprocess.run(['uv', 'run', '--project', str(BLUETTS), 'python', str(ROOT / 'scripts' / 'blue.py'),
                            str(BLUETTS / 'bluev3_onnx'), f.name], check=True, cwd=BLUETTS)
            os.unlink(f.name)
    else:
        print('  BlueTTS not found: using edge-tts voices', HE_VOICE, EN_VOICE)
        edge = {'he': (HE_VOICE, HE_RATE), 'en': (EN_VOICE, EN_RATE), 'letter': (EN_VOICE, LETTER_RATE)}
        sem = asyncio.Semaphore(6)
        await asyncio.gather(*(tts(t, *edge[k], p, sem) for k, t, p in todo))

    files = [f'{d}/{p.name}' for d in ('he', 'words', 'letters', 'phonemes') for p in sorted((OUT / d).glob('*.mp3'))]
    (OUT / 'manifest.json').write_text(json.dumps(files, separators=(',', ':')), encoding='utf-8')
    size = sum((OUT / f).stat().st_size for f in files)
    print(f'manifest: {len(files)} clips, {size / 1e6:.1f} MB')


if __name__ == '__main__':
    asyncio.run(main('--force' in sys.argv, '--force-he' in sys.argv, '--force-en' in sys.argv))

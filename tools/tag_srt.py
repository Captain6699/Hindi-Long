import json, re
cues = json.load(open('public/subtitles_raw.cues.json'))
RULES = [  # (substring, speaker)
 ('काका, अब इसे म्यूज़ियम','beta'),('दे दूँगा, चिरागिया','tauji'),('पता है, काका के अहमदाबाद','techie'),('तीन? और ये स्कूटर','beta'),
 ('कंजूस हैं। किसी को','techie'),('एंजियोप्लास्टी','doctor'),('इतनी रात, चिराग','dadi'),('काका, चाय नहीं','beta'),
 ('भाई साहब कैसे हैं','tauji'),('तीन-तीन फ़्लैट। और आप','beta'),('मैडम, इतना ही हो पाया','beta'),('किस मरीज़ के लिए','bahu'),
 ('हसमुख शाह','beta'),('उनका तो पूरा जमा','bahu'),('किसने?','beta'),('एक बुज़ुर्ग थे। नक़द','bahu'),
 ('काका… आप रात एक बजे','beta'),('आपने बताया क्यों नहीं','beta'),('मेरे नाम? काका','beta'),('मैंने आपको कंजूस कहा था','beta'),
 ('काका, ये अट्ठावन','beta'),('आपके पीछे बैठकर','beta'),
]
out = []
for i, c in enumerate(cues):
    sp = 'NARRATOR'
    if c['quote']:
        sp = 'tauji'
        for k, v in RULES:
            if k in c['text']: sp = v; break
    c['speaker'] = sp
    c['clean'] = c['text'].strip('“”')
def fmt(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'
with open('public/subtitles.srt', 'w', encoding='utf-8') as f:
    for i, c in enumerate(cues, 1):
        tag = '' if c['speaker'] == 'NARRATOR' else f"[{c['speaker']}]: "
        f.write(f"{i}\n{fmt(c['start'])} --> {fmt(c['end'])}\n{tag}{c['clean']}\n\n")
from collections import Counter
print(Counter(c['speaker'] for c in cues))

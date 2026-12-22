# Where the text comes from

- **Sanskrit and English:** Annie Besant, *Bhagavad-Gita*, 4th edition (1922), as transcribed on [Wikisource](https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)). `tools/parse_besant.py` turned the pages into `tools/besant-1922.json`.
- **Checking:** each verse was compared by program with two other digital copies of the Sanskrit (the one in the earlier version of this app, and the vedicscriptures collection). No text was copied from either.
- **Numbering:** 701 verses. Chapter 13 opens with Arjuna's question, so its later numbers are one higher than in 700-verse editions.
- **Other scripts:** the same Sanskrit, converted by `tools/build-text.mjs`. The spelling habits of each script are in `HABIT` there. No native reader has checked them.
- **Chapter names:** the traditional names. The short English glosses are ours, not Besant's.
- **Interface words** in `strings.js`: every language except English is a draft that needs a native reader.

## Readings changed from the transcription

Each of these is a typing slip, or a place where the other two copies agree against this one. Someone who knows the text should confirm them.

| Verse | Transcription | Used here |
|---|---|---|
| 2.3 | क्लैव्यं | क्लैब्यं |
| 2.3 | त्तिष्ट | त्तिष्ठ |
| 2.6 | जिजीविषाम: | जिजीविषामः |
| 2.26 | नैनं | नैवं |
| 2.41 | व्ययसा | व्यवसा |
| 2.64 | क्तैस्तुं | क्तैस्तु |
| 3.8 | प्रसिध्ये | प्रसिद्ध्ये |
| 3.43 | बुध्वा | बुद्ध्वा |
| 4.6 | धिष्टाय | धिष्ठाय |
| 4.14 | बद्ध्यते | बध्यते |
| 4.29 | रुध्वा | रुद्ध्वा |
| 5.8 | गच्छन्श्वसन्स्वपन् | गच्छन्स्वपञ्श्वसन् |
| 5.8 | पश्यन्शृ | पश्यञ्शृ |
| 6.11 | चेलाजिन | चैलाजिन |
| 6.24 | प्रभावान् | प्रभवान् |
| 7.11 | बलवतामस्मि | बलवतां चाहं |
| 11.23 | लोका प्र | लोकाः प्र |
| 11.34 | युद्ध्यस्व | युध्यस्व |
| 11.43 | प्रभावः | प्रभाव |
| 12.14 | र्यो मे भक्तः | र्यो मद्भक्तः |
| 12.18 | मानपमान | मानापमान |
| 13.18 | धिष्ठितम् | विष्ठितम् |
| 13.33 | तथाऽऽमा | तथाऽऽत्मा |
| 15.8 | गृहित्वै | गृहीत्वै |
| 15.20 | बुध्वा | बुद्ध्वा |
| 16.9 | एतव | एतां |
| 18.51 | नियस्य | नियम्य |
| 18.66 | त्वां | त्वा |
| 18.68 | संशयम् | संशयः |
| 18.72 | प्रणष्ट | प्रनष्ट |
| 18.73 | स्मूति | स्मृति |

The speaker lines at 6.33 ("Arjuna said") and 11.32 ("The Blessed Lord said") are missing from the English transcription and were added.

## Kept as printed

Besant's readings differ from the common ones here, and were kept: 2.9 परन्तपः, 17.6 कर्शयन्तः, 18.68 इदं.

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

## Under each verse: older published texts

All five are in `tools/more/`, and `npm run build` packs them into `data/more-1.json` to `more-18.json`. They are free to use because of their age: every one was published before 1931, so it is in the public domain in the United States.

| Text | Book | Scan |
|---|---|---|
| Word meanings | Annie Besant and Bhagavan Das, *The Bhagavad-Gita, with Samskrit text, free translation into English, a word-for-word translation*, 1905 | archive.org `bhagavadgitawith00londiala`, with `bhagavadgitawith00bhag` and `wg1100` for comparison |
| Commentary and chapter outlines | Shankara, translated by Alladi Mahadeva Sastri, 1901 | archive.org `bhagavadgitawith00maharich`, with the 1918 edition `ksu.r3383.bhagavadgitathir0000amah` for comparison |
| Hindi | Lakshman Narayan Garde, *Saral Gita*, 1912 | archive.org `in.ernet.dli.2015.404397`, with the 1923 edition `in.ernet.dli.2015.540270` for comparison |
| Telugu | Taduri Lakshminarasimha Raya, *Andhra Bhagavad Gita*, 1911 | [Telugu Wikisource](https://te.wikisource.org/wiki/ఆంధ్ర_భగవద్గీత) |
| Tamil | Subramania Bharati (died 1921), prose | [Tamil Wikisource](https://ta.wikisource.org/wiki/பாரதியாரின்_பகவத்_கீதை_மொழிபெயர்ப்பு), the same in all 701 verses as [Project Madurai](https://projectmadurai.org/pm_etexts/utf8/pmuni0529.html) |

We did not find the year Bharati's translation was first printed, so the app says "before 1921". The two copies may come from one source. The chapter introductions printed with it are left out, because it is not certain who wrote them.

In other countries it depends on when the author died: Besant 1933, Das 1958, Sastri 1926, Garde 1960. We did not find when Raya died. Reprints of the commentary by Samata Books and the Chinmaya Mission's Telugu translation are not used.

### What was done to them

- **Word meanings.** The English was compared across five scans and the best supported spelling kept. The Sanskrit words were matched to the verse, so that joined together again they give the verse as printed. Spellings were also compared with the word list of the earlier version of this app; its English was not used. A few words the scans had lost were added by hand from the verse. The Sanskrit analysis of compounds and the footnotes were left out.
- **Commentary.** Cut into verses and corrected against the 1918 edition. Then compared line by line with a second text copy of the 1901 book, which restored about 20 lines that the first copy had skipped at page turns. Accents on Sanskrit words were dropped. Footnotes, Sanskrit quotations in Devanagari and Sastri's own translation of the verses were left out. There is no commentary before 2.10, and none was found for 3.32, 7.30, 9.32, 10.16, 10.17, 10.25, 10.38, 10.42, 11.10, 11.32, 11.51, 11.53, 16.10, 16.15, 17.12, 17.19 and 18.44.
- **Hindi.** Broken letters and missing dots were restored from the page. Footnotes and the explanatory paragraphs between verses were left out. Garde does not number Arjuna's question at 13.1, so his chapter 13 numbers are one lower and 13.1 has no Hindi.
- **Telugu.** Four lines a verse, as printed, with the old spelling and the half-nasal sign kept.

- **Tamil.** Copied as it is, with the bracketed notes inside the verses.

Corrected in 3.2.0: word meanings at 2.10 and 18.33 (words left joined, so later meanings sat beside the wrong word), 6.15, 7.21, 13.27 and 15.11 (where the book prints "thus" for a word it gives as "this" in the same verse). Commentary: the lost opening at 13.3 was put back from the book. Openings that began in the middle of a sentence were repaired at 5.16, 6.8, 6.14, 11.23, 15.10, 16.24, 17.8, 17.17 and 18.66, and about 16 scanning slips elsewhere.

No reader of Hindi, Telugu or Tamil has checked these copies yet.

## Explore

`tools/deep.mjs` holds what was put together by hand. `npm run build` makes `data/deep.json`, `data/words.json` and `data/poem.json`.

| Part | Source |
|---|---|
| Three teachers on 2.12, 13.3, 15.7, 18.66 | Shankara as above. Ramanuja: A. Govindacharya, *Sri Bhagavad Gita with Sri Ramanujacharya's Visishtadvaita Commentary*, 1898, pp. 34, 400-402, 470-471, 563-565. Madhva's school: S. Subba Rau, 1906, pp. 13-14, 245, 275, 313-314; its preface says it follows Madhva through Raghavendra and is not a direct translation. Read on photos of the pages. |
| Upanishad matches | George C. O. Haas, *Recurrent and Parallel Passages*, 1922, [archive.org](https://archive.org/details/jstor-593610). English by Max Müller, *Sacred Books of the East* 1 and 15. |
| Repeated lines | Found by comparing quarters of the Sanskrit in this app. |
| Rhythm | Worked out from the Roman letters. 646 verses in quarters of 8 syllables and 55 in quarters of 11. 2.6, 2.29, 8.10, 11.1 and 15.3 have a quarter with one syllable more. |
| Words | The word list of Besant and Das, 1905. |
| Names | Verses from the same word list. Gudakesha, Hrishikesha, Keshava, Janardana, Govinda, Madhava and Achyuta were compared with Monier-Williams. The others are plain compounds or family names. |
| Poem | Edwin Arnold, *The Song Celestial*, 1885: Wikisource compared with [Project Gutenberg](https://www.gutenberg.org/ebooks/2388), 20 or so slips corrected. |
| Who is who, history | Written for this app. History entries link to their sources. |

Looked at and left out: Gandhi's Gujarati (the copy online is a later, edited edition with many typing faults), the Marathi Jnaneshwari (chapter 7 is missing from the copy online), Tilak's Marathi (scans only), and Bhattadeva's Assamese (no verse numbers). Emerson's "magnificent day" quotation is not used, because we could not find it in the printed journals.

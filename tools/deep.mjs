// The studies that go across the whole Gita: teachers side by side, Upanishad matches, names, people and history.
// Every quotation was checked against the printed book or the source named here. Sources are described in docs/TEXT.md.
export const BOOKS = {
  shankara: ['Shankara', 'The Self is one. There is no second.', 'Translated by Alladi Mahadeva Sastri, 1901'],
  ramanuja: ['Ramanuja', 'Souls are many and real. They live in God as a body lives in its soul.', 'Translated by A. Govindacharya, 1898'],
  madhva: ['Madhva', 'God and each soul are different for ever, and the soul depends on God.', 'S. Subba Rau, 1906. This book follows Madhva’s two works through Raghavendra’s explanation; it is not a word for word translation.'],
};
// One question on each verse, then each teacher's own words. "…" marks words left out.
export const TEACHERS = {
  '2.12': ['Krishna says “I”, “you” and “these kings”. Are we one Self or many?', {
    shankara: ['Never did I cease to exist; on the other hand, I always did exist… As the Self, the Atman, we are eternal in all the three periods of time (past, present and future).', 'The plural ‘us’ is used with reference to the bodies that are different; it does not mean that there are more than one Self.'],
    ramanuja: ['As indubitably ever-existent am I,—the Universal Lord (Sarvesvara),—the Supreme Spirit (Paramatma), so also should you all, the matter-informing souls, be understood as ever-existent.', 'It is thus evident that (1) the fact of the soul being distinct from Bhagavan Sarvesvara (God), and (2) the fact of the multiety of souls, have been declared (in this verse) by Bhagavan Himself.'],
    madhva: ['I did exist; thou didst exist, these princes also did exist; you and I, we all indeed shall exist in the future.', 'The former does not come into the state of being limited by a material body which is subject to birth and death, while the souls suffer the pains arising from birth and death affecting their bodies.'],
  }],
  '13.3': ['“Know me as the knower in every field.” Is the knower in me God himself?', {
    shankara: ['Do thou also know the Kshetrajna, described above, to be Myself, to be the Supreme Lord, not a being of the world (samsara).', 'The Kshetrajna who is in all Kshetras, and who is differentiated by the manifold upadhis or Kshetras, from Brahma down to a clump of grass, is, you should understand, really devoid of all the various upadhis (conditions).'],
    ramanuja: ['Know that the Kshetrajna (soul) who in the capacity of cognizer abides in (or vivifies) all the tenements, such as those of deva, man etc, is Mine, or is that which is ensouled by Me.'],
    madhva: ['By the expression ‘in all Kshetras’ this is implied; viz., that the Avyakta and its modifications spoken of as Sarira are also called Kshetra because the Almighty Lord dwells in them.'],
  }],
  '15.7': ['The living soul is “a portion of myself”. Can God have parts?', {
    shankara: ['He is like the sun reflected in water; the reflected sun is but a portion of the real sun; and on the removal of water the reflected sun returns to the original sun and remains as that very sun.', 'It is a portion as it were, an imaginary portion.'],
    ramanuja: ['This (atma) of the aforesaid nature, ancient (=eternal), constituting a portion of Myself, yet becomes enmeshed in the immemorial nescience of karma, and becomes a life-entity in the world of life (=conditioned existence).'],
    madhva: ['The souls are all the Amsas separate and are so called because of their bearing some reduced similitude to the Lord.', 'Then if it be supposed that the Jivas have no power to do anything whatever, it is not so. They are endowed with some power to act.'],
  }],
  '18.66': ['“Give up all duties and come to me alone.” What is to be given up?', {
    shankara: ['So, the passage means “renouncing all works.” Me alone: the Isvara, the Self of all, dwelling the same in all.', 'I shall liberate thee from all sins, from all bonds of dharma and a-dharma, by manifesting Myself as thy own Self.'],
    ramanuja: ['The practising of these Means as Modes of My worship, and in love; but entirely renouncing or relinquishing… (1) the fruit thereof (2) the personal ownership of act, and (3) personal authorship of act.'],
    madhva: ['It would be inconsistent to say that all duties should be absolutely abandoned. In fact Sri Krishna could not then urge Arjuna to fight.', 'So the expression means two things: (1) Having abandoned the fruits of the duties performed; (2) having abandoned all the duties that are not meant for the delight of the Lord.'],
  }],
};
// Verses that Haas (1922) sets beside an Upanishad verse. English by Max Müller, 1879 and 1884.
export const UPANISHADS = {
  '2.19': ['Katha 2.19', 'If the killer thinks that he kills, if the killed thinks that he is killed, they do not understand; for this one does not kill, nor is that one killed.'],
  '2.20': ['Katha 2.18', 'The knowing (Self) is not born, it dies not; it sprang from nothing, nothing sprang from it. The Ancient is unborn, eternal, everlasting; he is not killed, though the body is killed.'],
  '2.29': ['Katha 2.7', 'He (the Self) of whom many are not even able to hear, whom many, even when they hear of him, do not comprehend; wonderful is a man, when found, who is able to teach him (the Self); wonderful is he who comprehends him, when taught by an able teacher.'],
  '3.42': ['Katha 3.10', 'Beyond the senses there are the objects, beyond the objects there is the mind, beyond the mind there is the intellect, the Great Self is beyond the intellect.'],
  '6.29': ['Isha 6', 'And he who beholds all beings in the Self, and the Self in all beings, he never turns away from it.'],
  '8.11': ['Katha 2.15', 'That word (or place) which all the Vedas record, which all penances proclaim, which men desire when they live as religious students, that word I tell thee briefly, it is Om.'],
  '9.21': ['Mundaka 1.2.10', 'Considering sacrifice and good works as the best, these fools know no higher good, and having enjoyed (their reward) on the height of heaven, gained by good works, they enter again this world or a lower one.'],
  '13.16': ['Isha 5', 'It stirs and it stirs not; it is far, and likewise near. It is inside of all this, and it is outside of all this.'],
  '15.1': ['Katha 6.1', 'There is that ancient tree, whose roots grow upward and whose branches grow downward; — that indeed is called the Bright, that is called Brahman, that alone is called the Immortal.'],
  '15.6': ['Katha 5.15', 'The sun does not shine there, nor the moon and the stars, nor these lightnings, and much less this fire. When he shines, everything shines after him; by his light all this is lighted.'],
};
// [Devanagari, Roman, meaning, how to find it in the word list, a verse where that word means something else]. The verses are found by the build.
export const NAMES = {
  krishna: [
    ['कृष्ण', 'kṛṣṇa', 'the dark one', '^kṛṣṇ(a|āt|aḥ|am)$', '8.25'], ['केशव', 'keśava', 'with long, handsome hair', '^keśav'], ['जनार्दन', 'janārdana', 'he who stirs people', '^janārdana'],
    ['मधुसूदन', 'madhusūdana', 'destroyer of the demon Madhu', '^madhusūdana'], ['हृषीकेश', 'hṛṣīkeśa', 'lord of the senses, as tradition explains it', '^hṛṣīkeś'], ['गोविन्द', 'govinda', 'chief of the cowherds', '^govinda'],
    ['अच्युत', 'acyuta', 'he who never falls', '^acyut'], ['माधव', 'mādhava', 'born in the line of Madhu', '^mādhava'], ['वार्ष्णेय', 'vārṣṇeya', 'of the Vrishni clan', '^vārṣṇeya'],
    ['वासुदेव', 'vāsudeva', 'son of Vasudeva', '^vāsudev'], ['पुरुषोत्तम', 'puruṣottama', 'the highest Person', '^puruṣottama'], ['योगेश्वर', 'yogeśvara', 'lord of yoga', '^yogeśvar'], ['जगन्निवास', 'jagannivāsa', 'home of the worlds', '^jagannivāsa'],
  ],
  arjuna: [
    ['अर्जुन', 'arjuna', 'the bright one', '^arjun'], ['पार्थ', 'pārtha', 'son of Pritha, another name of Kunti', '^pārtha(ḥ|sya|m|āya)?$'], ['कौन्तेय', 'kaunteya', 'son of Kunti', '^kaunteya'], ['भारत', 'bhārata', 'descendant of Bharata. Sanjaya also calls the king this.', '^bhārata$'],
    ['धनञ्जय', 'dhanañjaya', 'winner of wealth', '^dhanañjaya'], ['परन्तप', 'parantapa', 'he who scorches the foe', '^parantapa'], ['पाण्डव', 'pāṇḍava', 'son of Pandu', '^pāṇḍava(ḥ|m)?$'], ['गुडाकेश', 'guḍākeśa', 'lord of sleep, as tradition explains it. Monier-Williams gives “thick-haired”.', '^guḍākeśa'],
    ['महाबाहु', 'mahābāhu', 'mighty-armed. Arjuna uses it for Krishna too.', '^mahābāho$'], ['सव्यसाची', 'savyasācin', 'he who shoots with the left hand as well', '^savyasācin'], ['अनघ', 'anagha', 'sinless one', '^anagha'], ['किरीटी', 'kirīṭin', 'he who wears a crown', '^kirīṭī$'], ['कपिध्वज', 'kapidhvaja', 'he whose flag shows a monkey', '^kapidhvaja'],
  ],
};
// [Roman name as we write it, who they are, verses]. Family ties are as told in the Mahabharata.
export const PEOPLE = {
  tellers: [['Dhritarashtra', 'The blind king and father of the Kauravas. The first verse is his only one.', '1.1'], ['Sanjaya', 'The king’s charioteer and adviser, who tells him everything that happens.', '1.2 11.9 18.74 18.78'], ['Vyasa', 'The sage to whom tradition gives the Mahabharata. His grace let Sanjaya hear.', '10.13 18.75']],
  pandavas: [
    ['Yudhishthira', 'The eldest of the five brothers.', '1.16'], ['Bhima', 'The second brother, famous for his strength.', '1.4 1.10 1.15'], ['Arjuna', 'The third brother, the archer who asks the questions.', '1.4 1.21 1.47'], ['Nakula and Sahadeva', 'The twins, youngest of the five.', '1.16'],
    ['Dhrishtadyumna', 'Son of Drupada, who arranged the Pandava army and leads it.', '1.3 1.17'], ['Drupada', 'King of Panchala and father of Draupadi.', '1.4 1.18'], ['Virata', 'The king in whose court the brothers hid for a year.', '1.4 1.17'], ['Satyaki, also called Yuyudhana', 'A warrior of Krishna’s own clan.', '1.4 1.17'],
    ['Abhimanyu, son of Subhadra', 'Arjuna’s young son.', '1.6 1.18'], ['The sons of Draupadi', 'Five sons, one by each brother.', '1.6 1.18'], ['Shikhandi', 'Drupada’s child, whom Bhishma would not fight.', '1.17'], ['Kuntibhoja', 'The king who brought up Kunti.', '1.5'],
  ],
  kauravas: [
    ['Duryodhana', 'The eldest of the hundred Kauravas. He speaks first on the field.', '1.2 1.23'], ['Bhishma', 'The grandsire of both sides, who leads the Kaurava army.', '1.8 1.10 1.12 2.4 11.34'], ['Drona', 'He taught both sides to fight.', '1.2 1.25 2.4 11.34'], ['Karna', 'Kunti’s first son, though Arjuna does not know it yet.', '1.8 11.34'],
    ['Kripa', 'A teacher of the royal family.', '1.8'], ['Ashvatthaman', 'Drona’s son.', '1.8'], ['Vikarna', 'A younger brother of Duryodhana.', '1.8'], ['The son of Somadatta', 'Bhurishravas, an ally of the Kauravas.', '1.8'], ['Jayadratha', 'King of Sindhu.', '11.34'],
  ],
  conches: [['Panchajanya', 'Krishna', '1.15'], ['Devadatta', 'Arjuna', '1.15'], ['Paundra', 'Bhima', '1.15'], ['Anantavijaya', 'Yudhishthira', '1.16'], ['Sughosha', 'Nakula', '1.16'], ['Manipushpaka', 'Sahadeva', '1.16']],
};
const wiki = 'https://en.wikipedia.org/wiki/';
// [when, title, what happened, source name, link]
export const HISTORY = [
  ['About 200 BCE to 200 CE', 'The song is composed', 'Scholars do not agree on a date. Many say the second or first century BCE, and some say later. It has come down to us inside the Mahabharata.', 'Wikipedia, Bhagavad Gita', wiki + 'Bhagavad_Gita'],
  ['8th century', 'Shankara explains it', 'His is the oldest commentary that we still have in full. You can read it under every verse he wrote on.', 'Wikipedia, Adi Shankara', wiki + 'Adi_Shankara'],
  ['About 1000', 'Abhinavagupta in Kashmir', 'The philosopher and critic wrote on the text as it was known in Kashmir, where some verses read differently.', 'Wikipedia, Abhinavagupta', wiki + 'Abhinavagupta'],
  ['11th to 13th century', 'Ramanuja, then Madhva', 'Two teachers of the south read the same verses and reached different answers about God and the soul.', 'Wikipedia, Ramanuja', wiki + 'Ramanuja'],
  ['1290', 'Jnaneshwar sings it in Marathi', 'He was still in his teens. His Jnaneshwari is among the oldest works of Marathi literature.', 'Wikipedia, Dnyaneshwari', wiki + 'Dnyaneshwari'],
  ['1785', 'The first English Gita', 'Charles Wilkins’s translation was printed in London. Warren Hastings wrote that such works “will survive when the British dominion in India shall have long ceased to exist”.', 'Thoreau quotes the letter in A Week on the Concord and Merrimack Rivers', 'https://www.gutenberg.org/ebooks/4232'],
  ['1823', 'A Latin Gita', 'August Wilhelm von Schlegel published the Sanskrit text with a Latin translation.', 'Scan of the 1823 book', 'https://archive.org/details/bhagavadgitaide00schlgoog'],
  ['1854', 'Thoreau at Walden Pond', '“In the morning I bathe my intellect in the stupendous and cosmogonal philosophy of the Bhagvat Geeta.”', 'Walden, “The Pond in Winter”', 'https://www.gutenberg.org/ebooks/205'],
  ['1885', 'Edwin Arnold’s poem', 'The Song Celestial turned the Gita into English verse. All 18 chapters are in this app.', 'The Song Celestial', 'https://www.gutenberg.org/ebooks/2388'],
  ['About 1890', 'Gandhi reads it for the first time', 'He was a student in England. Two brothers who were reading Arnold’s poem asked him to join them. The lines on 2.62 and 2.63 “made a deep impression on my mind, and they still ring in my ears”.', 'Gandhi’s autobiography, part 1, chapter 20', 'https://en.wikisource.org/wiki/The_Story_of_My_Experiments_with_Truth/Volume_1/Part_1/Chapter_20'],
  ['1910 to 1915', 'Tilak writes in prison', 'Bal Gangadhar Tilak drafted his Gita Rahasya in Mandalay jail in the winter of 1910 to 1911. It argues that the Gita teaches action. It was printed in 1915.', 'Tilak’s preface', 'https://www.wisdomlib.org/hinduism/book/bhagavad-gita-rahasya/d/doc1129048.html'],
  ['Before 1921', 'Bharati’s Tamil', 'The poet Subramania Bharati put the whole Gita into Tamil prose. It is in this app, under each verse.', 'Tamil Wikisource', 'https://ta.wikisource.org/wiki/%E0%AE%AA%E0%AE%BE%E0%AE%B0%E0%AE%A4%E0%AE%BF%E0%AE%AF%E0%AE%BE%E0%AE%B0%E0%AE%BF%E0%AE%A9%E0%AF%8D_%E0%AE%AA%E0%AE%95%E0%AE%B5%E0%AE%A4%E0%AF%8D_%E0%AE%95%E0%AF%80%E0%AE%A4%E0%AF%88_%E0%AE%AE%E0%AF%8A%E0%AE%B4%E0%AE%BF%E0%AE%AA%E0%AF%86%E0%AE%AF%E0%AE%B0%E0%AF%8D%E0%AE%AA%E0%AF%8D%E0%AE%AA%E0%AF%81'],
  ['12 March 1930', 'A Gita on the day of the Salt March', 'Gandhi’s Gujarati translation came out on the day he set off for Dandi to make salt.', 'Preface to Anasaktiyoga, Gujarati Wikisource', 'https://gu.wikisource.org/wiki/%E0%AA%85%E0%AA%A8%E0%AA%BE%E0%AA%B8%E0%AA%95%E0%AB%8D%E0%AA%A4%E0%AA%BF%E0%AA%AF%E0%AB%8B%E0%AA%97'],
  ['1965', '“Now I am become Death”', 'Robert Oppenheimer, who led the making of the atomic bomb, quoted 11.32 in a television film. The Sanskrit word is kala, and Besant translates it as “Time am I”.', 'Open Culture, with the film', 'https://www.openculture.com/2020/09/j-robert-oppenheimer-explains-how-he-recited-a-line-from-bhagavad-gita.html'],
];

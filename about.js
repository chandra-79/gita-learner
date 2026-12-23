// Longer pages, in English for now: the story of the Gita, and how the app works.
const v = (id, words = id) => `<a href="#${id}">${words}</a>`;
export const GITA = `
  <p>The Bhagavad Gita, “the song of the Lord”, is a conversation between Krishna and Arjuna on a battlefield. It has 18 chapters and is part of the Mahabharata, in the book called Bhishma Parva.</p>
  <h2>Where and when</h2>
  <p>The armies of the Pandavas and the Kauravas face each other at ${v('1.1', 'Kurukshetra')}, in today’s Haryana. Tradition places the war about 5,000 years ago, at the turn from the Dvapara to the Kali age. Scholars usually date the text itself much later, to the last centuries BCE or soon after.</p>
  <h2>Who speaks</h2>
  <p>Krishna is Arjuna’s friend and charioteer, and he is the teacher. Arjuna asks the questions. Sanjaya sees it all from afar and tells it to the blind king Dhritarashtra, whose question opens the first verse.</p>
  <h2>Why it is spoken</h2>
  <p>Arjuna sees his teachers, cousins and friends on both sides. ${v('1.29', 'His body shakes')}, ${v('1.47', 'he puts down his bow')}, and he ${v('2.7', 'asks Krishna to teach him')}.</p>
  <h2>What is taught</h2>
  <p>Who am I? What is my duty? How can I act without being bound by what I do? Who is God, and how do I reach him? Krishna answers through action, devotion and knowledge.</p>
  <h2>How it ends</h2>
  <p>Arjuna says ${v('18.73', 'his doubt is gone and he will act')}. Sanjaya closes with ${v('18.78', 'the last verse')}: where Krishna and Arjuna are, there is victory.</p>
  <h2>Three groups of six chapters</h2>
  <p>Teachers often read the 18 chapters in three parts.</p>
  <ul class="plain"><li><b>Chapters 1 to 6, action.</b> Arjuna’s grief, the undying Self, work without attachment, and meditation.</li>
  <li><b>Chapters 7 to 12, devotion.</b> Krishna’s nature, his glories, the vision of his universal form, and the devotee who is dear to him.</li>
  <li><b>Chapters 13 to 18, knowledge.</b> The field and its knower, the three gunas, the supreme Person, and freedom.</li></ul>
  <p><a class="main-act" href="#1.1">Begin with 1.1</a></p>`;
export const TOUR = [
  ['Welcome', 'All 701 verses of the Gita, one at a time, with English by Annie Besant. This short tour takes less than a minute.'],
  ['Today', 'A verse of the day, your reading plans, a quiz, and a record of what you have read. Further down, Explore has the words, the rhythm, the people and the story of the Gita.'],
  ['Read', 'Tap the chapter and verse at the top to see every chapter. Swipe or use the arrow keys to move on. Save a verse, write a note, or make a picture to share.'],
  ['Recite and Review', '“Learn this verse” covers a few more words at each step. Verses you have learnt come back on later days, so they stay with you.'],
  ['Search', 'Look for an English word, a Sanskrit word in Roman letters or in your script, or a number such as 2.47.'],
  ['Make it yours', '“Aa” changes the language, the script, the text size and the day or night look. Everything you save stays on this device.'],
];
// Verses that speak to each other.
export const ALSO = Object.fromEntries('2.11:2.13,2.22 2.20:2.19,2.23,15.7 2.47:3.19,12.12,18.66 2.62:2.63,3.37 3.19:2.47,18.66 3.27:13.30,18.17 3.35:18.47 4.7:4.8,9.7 4.8:4.7 4.24:9.27,18.65 6.5:6.6 6.6:6.5 6.19:2.53,6.26 7.7:9.4,10.20 8.5:8.7,8.14 8.7:8.5,8.14 9.22:12.6,12.7,18.66 9.27:4.24,18.65 9.34:18.65,18.66 10.8:7.7,9.4 10.20:7.7,15.15 11.33:2.19,18.17 12.2:12.6,12.8 12.6:9.22,18.65,18.66 13.2:13.34,7.4 15.1:15.15 15.15:10.20,18.61 17.3:7.21 18.61:15.15,10.20 18.65:9.34,9.27,18.66 18.66:9.22,2.47,12.6'.split(' ').map(x => { const [a, b] = x.split(':'); return [a, b.split(',')]; }));

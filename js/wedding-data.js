/**
 * Central Configuration for the Royal Shahi Bangla Wedding Invitation.
 * Palette: Royal Sapphire Blue · Obsidian Black · Burnished Gold
 */
export const WEDDING_CONFIG = {
  brand: {
    studioName: "Zari & Sapphire Atelier",
    edition: "Royal Blue · Obsidian · Burnished Gold",
  },
  couple: {
    brideFirst: "Alizeh",
    brideFull: "Alizeh Mansoor",
    brideLineage: "Beloved Daughter of Mr. & Mrs. Mansoor Hayat",
    groomFirst: "Shehryar",
    groomFull: "Shehryar Qureshi",
    groomLineage: "Beloved Son of Mr. & Mrs. Waqar Qureshi",
    monogram: "A & S",
    weddingDateDisplay: "January 22 – 24, 2027",
    city: "Islamabad, Pakistan",
  },
  gateJourney: {
    roadEyebrow: "A Royal Journey Begins",
    roadTitle: "The Shahi Bangla Awaits",
    roadSubtitle:
      "Step forward down the lantern-lit royal boulevard toward the sovereign estate of Alizeh & Shehryar.",
    walkButtonLabel: "Walk to the Royal Door",
    doorEyebrow: "Shahi Darwaza · Main Entrance",
    doorTitle: "Alizeh & Shehryar",
    doorSubtitle: "Tap below to swing open the royal palace doors amidst celebratory skies.",
    openButtonLabel: "Open the Royal Door",
  },
  hero: {
    bismillahArabic: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ",
    bismillahTranslation: "In the Name of Allah, the Most Gracious, the Most Merciful",
    eyebrow: "With the Blessings of Almighty Allah",
    announcementPrefix: "Joyfully Announcing the Wedding Union of",
    tagline:
      "Two hearts intertwined in royal grace—united forever beneath starlit palace skies.",
    nextPrompt: "Families & Invitation",
  },
  invitation: {
    heading: "Sacred Union & Families",
    poeticVerse:
      "“And among His signs is that He created for you mates from among yourselves, that you may dwell in tranquility with them, and He has put love and mercy between your hearts.”",
    verseRef: "Surah Ar-Rum · 30:21",
    bodyLines: [
      "With grateful hearts and immense joy, our families invite you to celebrate the sacred union of",
      "Alizeh Mansoor & Shehryar Qureshi",
      "Your warm duas and gracious company will honor every evening of this royal celebration.",
    ],
  },
  audio: {
    trackTitle: "Saiyaan Dil Mein Aana · Royal Mix",
    src: "./assets/audio/saiyaan-dil-mein-aana.mp3",
    defaultVolume: 0.85,
  },
  events: [
    {
      id: "mehndi",
      orderLabel: "Event 01 · Day One",
      title: "Mehndi",
      scriptSubtitle: "Rasm-e-Hina & Folk Soiree",
      date: "Friday, 22 January 2027",
      time: "7:30 PM Onwards",
      venueName: "Serena Hotel — Sheesh Mahal Courtyard",
      venueAddress: "Khayaban-e-Suhrawardy, Sector G-5/1, Islamabad",
      dressCode: "Royal Sapphire, Marigold & Burnished Gold",
      highlights: "Brass Lantern Courtyard · Dholki Rhythms · Traditional Feast",
      image: "./assets/images/event-mehndi.jpg",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Islamabad+Serena+Hotel+Khayaban-e-Suhrawardy+Islamabad",
      calendarStart: "20270122T193000",
      calendarEnd: "20270122T233000",
    },
    {
      id: "nikah",
      orderLabel: "Event 02 · Day Two Afternoon",
      title: "Nikah",
      scriptSubtitle: "The Sacred Covenant & Dua-e-Khair",
      date: "Saturday, 23 January 2027",
      time: "3:30 PM Sharp",
      venueName: "Islamabad Club — Royal Chinar Lawn",
      venueAddress: "Murree Road, Sector G-5, Islamabad",
      dressCode: "Ivory Silk, Midnight Black & Antique Gold",
      highlights: "Sacred Nikah Sermon · Jasmine Canopy · Traditional Refreshments",
      image: "./assets/images/event-nikah.svg",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Islamabad+Club+Murree+Road+Islamabad",
      calendarStart: "20270123T153000",
      calendarEnd: "20270123T180000",
    },
    {
      id: "baraat",
      orderLabel: "Event 03 · Day Two Evening",
      title: "Baraat",
      scriptSubtitle: "The Grand Royal Reception",
      date: "Saturday, 23 January 2027",
      time: "7:30 PM Arrival · 9:00 PM Royal Dinner",
      venueName: "Serena Hotel — Shamadan Grand Ballroom",
      venueAddress: "Khayaban-e-Suhrawardy, Sector G-5/1, Islamabad",
      dressCode: "Royal Blue Velvet, Obsidian & Metallic Gold",
      highlights: "Royal Baraat Reception · Chandelier Aisle · Banquet & Rukhsati",
      image: "./assets/images/event-baraat.jpg",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Shamadan+Hall+Islamabad+Serena+Hotel",
      calendarStart: "20270123T193000",
      calendarEnd: "20270123T235900",
    },
    {
      id: "walima",
      orderLabel: "Event 04 · Day Three",
      title: "Walima",
      scriptSubtitle: "Sovereign Starlight Banquet",
      date: "Sunday, 24 January 2027",
      time: "8:00 PM Onwards",
      venueName: "Islamabad Marriott Hotel — Crystal Ballroom",
      venueAddress: "Aga Khan Road, Shalimar 5, Islamabad",
      dressCode: "Midnight Black, Royal Sapphire & Champagne Gold",
      highlights: "Candlelit Banquet · Acoustic Evening · Family Portraits",
      image: "./assets/images/event-walima.jpg",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Islamabad+Marriott+Hotel+Aga+Khan+Road",
      calendarStart: "20270124T200000",
      calendarEnd: "20270124T235900",
    },
  ],
  families: {
    brideSide: {
      label: "Bride's Family",
      hosts: "Mr. & Mrs. Mansoor Hayat",
      members: [
        "Gen. (R) & Mrs. Jamshed Hayat",
        "Dr. & Mrs. Farhan Mansoor",
        "Mr. & Mrs. Saad Hayat",
        "Ms. Mishal Mansoor",
      ],
    },
    groomSide: {
      label: "Groom's Family",
      hosts: "Mr. & Mrs. Waqar Qureshi",
      members: [
        "Mr. & Mrs. Haider Waqar",
        "Mr. & Mrs. Adeel Qureshi",
        "Mr. & Mrs. Salman Qureshi",
        "Ms. Rania Waqar",
      ],
    },
    hospitalityNote:
      "Complimentary royal valet service awaits at every venue portico. Your heartfelt prayers are the finest gift we could ask for.",
  },
  finale: {
    eyebrow: "Bound in Prayers & Light",
    heading: "Duas for Forever",
    arabicDua: "بَارَكَ اللّٰهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
    urduBlessing: "دعاؤں کی عاجزانہ التماس · محبت، سکون اور برکتوں کا حسین سفر",
    closingNote:
      "May Allah illuminate the path of Alizeh & Shehryar with endless mercy, serenity, and laughter. Thank you for celebrating every chapter with us.",
    signature: "With Eternal Gratitude, Alizeh & Shehryar",
    fireworksButtonLabel: "✦ Launch Royal Fireworks",
  },
};

export interface LittleSmileItem {
  id: string;
  title: string;
  caption: string;
  tag: string;
  imageSrc: string;
  imageAlt: string;
  imagePosition: string;
  tone: 'peach' | 'sky' | 'sage' | 'rose';
  kind: 'photo' | 'video';
  videoSrc?: string;
  posterSrc?: string;
  duration?: string;
}

/**
 * Authentic pediatric patient moments from Satya Hospital & Pathology, Prayagraj.
 * Two exact duplicate files present across the two source folders were removed via SHA-256 comparison,
 * leaving 15 unique photographs plus 1 short Junior Doctor check-up video.
 */
export const littleSmileVideo: LittleSmileItem = {
  id: 'ls-video-junior-doctor',
  title: 'Junior doctor check-up',
  caption: 'A young visitor in surgical cap and stethoscope checks Dr. Ajeet Singh’s heartbeat right at the consultation desk.',
  tag: 'OPD moment · Video',
  imageSrc: '/images/dr-ajit-singh.jpg',
  imageAlt: 'Dr. Ajeet Singh smiling with a young child dressed as a junior doctor at Satya Hospital',
  imagePosition: '50% 22%',
  tone: 'sky',
  kind: 'video',
  videoSrc: '/images/little-smiles/junior-doctor-moment.mp4',
  posterSrc: '/images/dr-ajit-singh.jpg',
  duration: '0:08',
};

export const littleSmilePhotos: LittleSmileItem[] = [
  {
    id: 'ls-05',
    title: 'Warm smiles with Dr. Ajeet Singh',
    caption: 'A happy little visitor relaxing in Dr. Ajeet Singh’s arms inside the pediatric consultation chamber.',
    tag: 'Dr. Ajeet Singh · OPD',
    imageSrc: '/images/little-smiles/little-smile-05.jpg',
    imageAlt: 'Dr. Ajeet Singh smiling warmly while holding a young child in a green sweatshirt at Satya Hospital',
    imagePosition: 'center 24%',
    tone: 'sage',
    kind: 'photo',
  },
  {
    id: 'ls-07',
    title: 'Giggles on the baby scale',
    caption: 'Routine growth check made joyful with a colourful toy on our calibrated digital baby weighing scale.',
    tag: 'Growth check · Infant',
    imageSrc: '/images/little-smiles/little-smile-07.jpg',
    imageAlt: 'Smiling baby in a pink knit cap holding a colourful toy on the digital baby weighing scale',
    imagePosition: 'center 34%',
    tone: 'peach',
    kind: 'photo',
  },
  {
    id: 'ls-10',
    title: 'Playtime at the consultation desk',
    caption: 'Helping young children feel right at home with a gentle smile and a favourite toy beside the exam desk.',
    tag: 'Child-friendly OPD',
    imageSrc: '/images/little-smiles/little-smile-10.jpg',
    imageAlt: 'Dr. Ajeet Singh smiling and offering a toy to a toddler sitting on the consultation desk',
    imagePosition: 'center 30%',
    tone: 'sky',
    kind: 'photo',
  },
  {
    id: 'ls-15',
    title: 'Safe in mother’s arms',
    caption: 'Bright eyes and a big smile during a calm wellness check in our outpatient room.',
    tag: 'Wellness visit',
    imageSrc: '/images/little-smiles/little-smile-15.jpg',
    imageAlt: 'Smiling baby in a beige knit cap held closely by mother at Satya Hospital',
    imagePosition: 'center 38%',
    tone: 'rose',
    kind: 'photo',
  },
  {
    id: 'ls-12',
    title: 'A sweet namaste before heading home',
    caption: 'One of the cutest goodbyes after a smooth pediatric check-up at Satya Hospital.',
    tag: 'Little visitor',
    imageSrc: '/images/little-smiles/little-smile-12.jpg',
    imageAlt: 'Smiling young girl in a peach frock joining her hands in a namaste at the clinic',
    imagePosition: 'center 32%',
    tone: 'peach',
    kind: 'photo',
  },
  {
    id: 'ls-11',
    title: 'Curious hands on the stethoscope',
    caption: 'Getting comfortable with Dr. Ajeet Singh’s stethoscope before a gentle chest examination.',
    tag: 'Dr. Ajeet Singh · OPD',
    imageSrc: '/images/little-smiles/little-smile-11.jpg',
    imageAlt: 'Dr. Ajeet Singh smiling beside a toddler holding his stethoscope inside the pediatric chamber',
    imagePosition: 'center 22%',
    tone: 'sage',
    kind: 'photo',
  },
  {
    id: 'ls-03',
    title: 'Reaching out for a hello',
    caption: 'Cozy winter visit with a cheerful smile and mother watching proudly right behind.',
    tag: 'Pediatric OPD',
    imageSrc: '/images/little-smiles/little-smile-03.jpg',
    imageAlt: 'Smiling baby in an orange knit cap and yellow fleece jacket reaching toward the camera with mother behind',
    imagePosition: 'center 32%',
    tone: 'peach',
    kind: 'photo',
  },
  {
    id: 'ls-13',
    title: 'Brave smile during recovery',
    caption: 'Joyful progress in our care ward — supported gently by our nursing team.',
    tag: 'Recovery milestone',
    imageSrc: '/images/little-smiles/little-smile-13.jpg',
    imageAlt: 'Smiling infant supported happily on a hospital care bed during recovery at Satya Hospital',
    imagePosition: 'center 28%',
    tone: 'sky',
    kind: 'photo',
  },
  {
    id: 'ls-08',
    title: 'Happy cheers during weighing',
    caption: 'Every growth milestone tracked carefully while keeping little ones relaxed and laughing.',
    tag: 'Growth check · Infant',
    imageSrc: '/images/little-smiles/little-smile-08.jpg',
    imageAlt: 'Happy baby laughing while sitting on the digital baby weighing scale at Satya Hospital',
    imagePosition: 'center 34%',
    tone: 'rose',
    kind: 'photo',
  },
  {
    id: 'ls-04',
    title: 'All smiles for the camera',
    caption: 'Relaxed and curious during a morning outpatient visit in Dr. Ajeet Singh’s chamber.',
    tag: 'OPD check-up',
    imageSrc: '/images/little-smiles/little-smile-04.jpg',
    imageAlt: 'Bright-eyed baby in a blue bear vest smiling calmly in the pediatric OPD room',
    imagePosition: 'center 40%',
    tone: 'sky',
    kind: 'photo',
  },
  {
    id: 'ls-01',
    title: 'Wide-eyed wonder',
    caption: 'Bundled up warmly in a parent’s arms while exploring every corner of the consultation room.',
    tag: 'Little visitor',
    imageSrc: '/images/little-smiles/little-smile-01.jpg',
    imageAlt: 'Baby wearing a black pom-pom cap and fluffy blue-and-white jacket held by a parent',
    imagePosition: 'center 36%',
    tone: 'sage',
    kind: 'photo',
  },
  {
    id: 'ls-09',
    title: 'Cheerful check-up day',
    caption: 'A playful toddler brightening up the consultation wing with a tiny toy in hand.',
    tag: 'Pediatric OPD',
    imageSrc: '/images/little-smiles/little-smile-09.jpg',
    imageAlt: 'Smiling toddler in a pink t-shirt holding a yellow toy pen during a visit to Satya Hospital',
    imagePosition: 'center 38%',
    tone: 'rose',
    kind: 'photo',
  },
  {
    id: 'ls-06',
    title: 'Calm & cozy visit',
    caption: 'Soft lighting and unhurried care help even the youngest babies stay peaceful during check-ups.',
    tag: 'Infant care',
    imageSrc: '/images/little-smiles/little-smile-06.jpg',
    imageAlt: 'Infant wearing a soft pink knit cap and red-cream sweater looking up gently',
    imagePosition: 'center 32%',
    tone: 'peach',
    kind: 'photo',
  },
  {
    id: 'ls-02',
    title: 'Curious little explorer',
    caption: 'Bright and attentive during a routine pediatric consultation.',
    tag: 'OPD check-up',
    imageSrc: '/images/little-smiles/little-smile-02.jpg',
    imageAlt: 'Curious baby wearing a blue hooded vest looking around inside the consultation room',
    imagePosition: 'center 38%',
    tone: 'sky',
    kind: 'photo',
  },
  {
    id: 'ls-14',
    title: 'Winter smiles in the OPD wing',
    caption: 'Warmly dressed and ready to head home after a reassuring check-up with the family.',
    tag: 'Little visitor',
    imageSrc: '/images/little-smiles/little-smile-14.jpg',
    imageAlt: 'Young toddler wearing a pink bear knit cap and patterned winter poncho inside Satya Hospital',
    imagePosition: 'center 34%',
    tone: 'rose',
    kind: 'photo',
  },
];

export const allLittleSmilesItems: LittleSmileItem[] = [littleSmileVideo, ...littleSmilePhotos];
